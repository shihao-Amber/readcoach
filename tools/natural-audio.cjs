#!/usr/bin/env node
/* Generate per-sentence natural audio for passage pages.
 *
 * Requires the npm package "node-edge-tts" (and its dependencies). It can be
 * installed in tools/tts/node_modules or resolved through NODE_PATH.
 *
 * Usage:
 *   node tools/natural-audio.cjs
 *   node tools/natural-audio.cjs --voices=sonia,ava
 *   node tools/natural-audio.cjs --slug=how-to-spot-a-liar
 *   node tools/natural-audio.cjs --dry-run
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const AUDIO_ROOT = path.join(ROOT, 'audio', 'natural');
const RATE = '-5%';
const OUTPUT_FORMAT = 'audio-24khz-48kbitrate-mono-mp3';

function discoverPages() {
  const pagesDir = path.join(ROOT, 'passages');
  return fs.readdirSync(pagesDir)
    .filter((name) => name.toLowerCase().endsWith('.html'))
    .sort()
    .map((name) => ({ slug: name.slice(0, -5), file: path.join(pagesDir, name) }));
}

const VOICES = [
  { id: 'sonia', label: '英音女声 · Sonia', voice: 'en-GB-SoniaNeural', lang: 'en-GB' },
  { id: 'ryan', label: '英音男声 · Ryan', voice: 'en-GB-RyanNeural', lang: 'en-GB' },
  { id: 'ava', label: '美音女声 · Ava', voice: 'en-US-AvaNeural', lang: 'en-US' },
  { id: 'andrew', label: '美音男声 · Andrew', voice: 'en-US-AndrewNeural', lang: 'en-US' },
];

function loadEdgeTTS() {
  const candidates = [
    'node-edge-tts',
    path.join(ROOT, 'tools', 'tts', 'node_modules', 'node-edge-tts'),
    path.join(ROOT, '..', '.tools', 'tts-edge', 'node_modules', 'node-edge-tts'),
  ];
  for (const candidate of candidates) {
    try {
      return require(candidate).EdgeTTS;
    } catch (err) {
      // try the next candidate
    }
  }
  throw new Error('找不到 node-edge-tts。请先在 tools/tts 里安装它，或把它的路径加入 NODE_PATH。');
}

function splitSentences(text) {
  const sentences = [];
  const boundary = /[.!?]+["'”’)\]]*\s+/g;
  let start = 0;
  let match;
  while ((match = boundary.exec(text)) !== null) {
    const next = match.index + match[0].length;
    if (!/[A-Z0-9"“'‘(\[]/.test(text.charAt(next))) continue;
    const before = text.slice(start, match.index + 1).trimEnd();
    if (/\b[A-Z][a-z]+ [A-Z]\.$/.test(before) && /^[A-Z][a-z]/.test(text.slice(next))) continue;
    if (/\b(?:Mr|Mrs|Ms|Dr|Prof|St|Jr|Sr|vs|etc|e\.g|i\.e|No|Nos|Fig|U\.S)\.$/i.test(before)) continue;
    sentences.push(text.slice(start, next).trim());
    start = next;
  }
  const tail = text.slice(start).trim();
  if (tail) sentences.push(tail);
  return sentences;
}

function stripTags(html) {
  return html
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

function extractPage(page) {
  const html = fs.readFileSync(page.file, 'utf8');
  const groups = [];
  const re = /<span class="sg"><sup class="gmark">(\d+)<\/sup>([\s\S]*?)<\/span>/g;
  let match;
  while ((match = re.exec(html)) !== null) {
    const groupNumber = Number(match[1]);
    const text = stripTags(match[2]).replace(/\s+/g, ' ').trim();
    if (!text) continue;
    groups.push({ groupNumber, text, sentences: splitSentences(text) });
  }
  return { ...page, groups };
}

function parseArgs(argv) {
  const args = { dryRun: false, voices: null, slug: null, concurrency: 4 };
  for (const arg of argv.slice(2)) {
    if (arg === '--dry-run') args.dryRun = true;
    else if (arg.startsWith('--voices=')) args.voices = arg.slice('--voices='.length).split(',').filter(Boolean);
    else if (arg.startsWith('--slug=')) args.slug = arg.slice('--slug='.length);
    else if (arg.startsWith('--concurrency=')) {
      const value = Number(arg.slice('--concurrency='.length));
      args.concurrency = Number.isInteger(value) && value > 0 ? Math.min(value, 8) : 4;
    } else {
      console.error('Unknown argument: ' + arg);
      process.exit(2);
    }
  }
  return args;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function synthesize(tts, text, outFile) {
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      await tts.ttsPromise(text, outFile);
      if (fs.existsSync(outFile) && fs.statSync(outFile).size > 1000) return;
      throw new Error('output file was empty');
    } catch (err) {
      if (fs.existsSync(outFile)) {
        try { fs.unlinkSync(outFile); } catch (unlinkErr) {}
      }
      if (attempt === 3) throw err;
      await sleep(1200 * attempt);
    }
  }
}

(async () => {
  const args = parseArgs(process.argv);
  const pages = discoverPages().filter((page) => !args.slug || page.slug === args.slug).map(extractPage);
  if (!pages.length) {
    console.error('没有匹配的页面。');
    process.exit(2);
  }

  const voices = VOICES.filter((voice) => !args.voices || args.voices.includes(voice.id));
  if (!voices.length) {
    console.error('没有匹配的声音。可用：' + VOICES.map((voice) => voice.id).join(', '));
    process.exit(2);
  }

  let totalSentences = 0;
  for (const page of pages) {
    const count = page.groups.reduce((sum, group) => sum + group.sentences.length, 0);
    totalSentences += count;
    console.log(`${page.slug}: ${page.groups.length} groups, ${count} sentences`);
  }
  console.log(`voices: ${voices.map((voice) => voice.id).join(', ')}; target files: ${totalSentences * voices.length}`);

  if (args.dryRun) return;

  const EdgeTTS = loadEdgeTTS();
  let written = 0;
  let skipped = 0;
  let failed = 0;
  const jobs = [];

  for (const voice of voices) {
    for (const page of pages) {
      for (const group of page.groups) {
        const groupDir = path.join(AUDIO_ROOT, page.slug, voice.id);
        fs.mkdirSync(groupDir, { recursive: true });
        for (let i = 0; i < group.sentences.length; i += 1) {
          const sentenceNo = i + 1;
          const fileName = `g${String(group.groupNumber).padStart(2, '0')}-s${sentenceNo}.mp3`;
          const outFile = path.join(groupDir, fileName);
          if (fs.existsSync(outFile) && fs.statSync(outFile).size > 1000) {
            skipped += 1;
            continue;
          }
          jobs.push({
            voice,
            pageSlug: page.slug,
            fileName,
            outFile,
            text: group.sentences[i],
          });
        }
      }
    }
  }

  console.log(`pending: ${jobs.length}, skipped: ${skipped}, concurrency: ${args.concurrency}`);
  let nextJob = 0;

  async function worker() {
    while (true) {
      const job = jobs[nextJob];
      nextJob += 1;
      if (!job) return;
      const tts = new EdgeTTS({
        voice: job.voice.voice,
        lang: job.voice.lang,
        rate: RATE,
        outputFormat: OUTPUT_FORMAT,
        timeout: 30000,
      });
      try {
        await synthesize(tts, job.text, job.outFile);
        written += 1;
        console.log(`wrote ${job.pageSlug}/${job.voice.id}/${job.fileName}`);
      } catch (err) {
        failed += 1;
        console.error(`FAILED ${job.pageSlug}/${job.voice.id}/${job.fileName}: ${err.message}`);
      }
    }
  }

  await Promise.all(Array.from({ length: args.concurrency }, () => worker()));
  console.log(`done: written=${written}, skipped=${skipped}, failed=${failed}`);
  if (failed > 0) process.exitCode = 1;
})().catch((err) => {
  console.error('ERR', err.message);
  process.exit(1);
});
