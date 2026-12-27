(function () {
  'use strict';

  const synth = window.speechSynthesis || null;
  const Utterance = window.SpeechSynthesisUtterance || null;
  const statusEl = document.getElementById('speech-status');
  const voiceSelect = document.getElementById('voice-select');
  const readAllBtn = document.getElementById('read-all');
  const readStopBtn = document.getElementById('read-stop');
  const fontSizeSelect = document.getElementById('font-size-select');
  const sentenceButtons = Array.from(document.querySelectorAll('.speak-btn'));
  const passageEl = document.querySelector('.passage');
  const audioDir = passageEl ? (passageEl.dataset.audioDir || '') : '';
  const naturalMode = Boolean(audioDir);

  const NATURAL_VOICES = [
    { id: 'sonia', label: '英音女声 · Sonia', lang: 'en-GB' },
    { id: 'ryan', label: '英音男声 · Ryan', lang: 'en-GB' },
    { id: 'ava', label: '美音女声 · Ava', lang: 'en-US' },
    { id: 'andrew', label: '美音男声 · Andrew', lang: 'en-US' },
  ];

  const savedNatural = localStorage.getItem('readcoach-natural-voice');
  let selectedNaturalVoice = NATURAL_VOICES.find((voice) => voice.id === savedNatural) || NATURAL_VOICES[0];
  let selectedBrowserVoice = null;
  let browserVoices = [];
  let currentAudio = null;
  let runId = 0;

  // 复用同一个 Audio 元素，避免每次点击都重新请求/解码造成卡顿
  const audioCache = new Map();
  let preloadGeneration = 0;

  function setStatus(text) {
    if (statusEl) statusEl.textContent = text || '';
  }

  function applyReadingScale(value) {
    const scale = Number(value);
    if (!Number.isFinite(scale) || scale <= 0) return;
    document.documentElement.style.setProperty('--reading-scale', String(scale));
  }

  function initReadingScale() {
    if (!fontSizeSelect) return;
    const saved = localStorage.getItem('readcoach-reading-scale');
    if (saved && Array.from(fontSizeSelect.options).some((option) => option.value === saved)) {
      fontSizeSelect.value = saved;
    }
    applyReadingScale(fontSizeSelect.value || '1');
    fontSizeSelect.addEventListener('change', () => {
      applyReadingScale(fontSizeSelect.value);
      localStorage.setItem('readcoach-reading-scale', fontSizeSelect.value);
    });
  }

  function englishVoices() {
    if (!synth || typeof synth.getVoices !== 'function') return [];
    return synth.getVoices().filter((voice) => /^en([-_]|$)/i.test(voice.lang || ''));
  }

  function voiceScore(voice) {
    let score = 0;
    if (/natural/i.test(voice.name)) score += 4;
    if (/google/i.test(voice.name)) score += 3;
    if (/online/i.test(voice.name)) score += 1;
    if (voice.default) score += 1;
    if (/^en[-_]US/i.test(voice.lang || '')) score += 1;
    return score;
  }

  function bestVoice(voices, preferredLang) {
    if (!voices.length) return null;
    const sameLang = preferredLang
      ? voices.filter((voice) => (voice.lang || '').toLowerCase().replace('_', '-').startsWith(preferredLang.toLowerCase()))
      : [];
    const candidates = sameLang.length ? sameLang : voices;
    return candidates.slice().sort((a, b) => voiceScore(b) - voiceScore(a))[0] || null;
  }

  function audioUrl(groupNumber, sentenceNumber, voiceId) {
    if (!audioDir || !Number.isFinite(groupNumber) || !Number.isFinite(sentenceNumber)) return null;
    const group = String(groupNumber).padStart(2, '0');
    return audioDir + '/' + voiceId + '/g' + group + '-s' + sentenceNumber + '.mp3';
  }

  function getAudio(url) {
    let audio = audioCache.get(url);
    if (!audio) {
      audio = new Audio();
      audio.preload = 'auto';
      audio.src = url;
      audioCache.set(url, audio);
      try { audio.load(); } catch (err) { /* ignore */ }
    }
    return audio;
  }

  function populateVoiceSelect() {
    if (!voiceSelect) return;
    voiceSelect.replaceChildren();

    if (naturalMode) {
      NATURAL_VOICES.forEach((voice) => {
        const option = document.createElement('option');
        option.value = voice.id;
        option.textContent = voice.label;
        voiceSelect.appendChild(option);
      });
      voiceSelect.value = selectedNaturalVoice.id;
      voiceSelect.hidden = false;
      browserVoices = englishVoices();
      selectedBrowserVoice = bestVoice(browserVoices, selectedNaturalVoice.lang);
      return;
    }

    browserVoices = englishVoices();
    browserVoices.forEach((voice) => {
      const option = document.createElement('option');
      option.value = voice.name;
      option.textContent = voice.name + ' (' + voice.lang + ')';
      voiceSelect.appendChild(option);
    });
    voiceSelect.hidden = browserVoices.length === 0;
    const saved = localStorage.getItem('readcoach-voice');
    selectedBrowserVoice = browserVoices.find((voice) => voice.name === saved) || bestVoice(browserVoices);
    if (selectedBrowserVoice) voiceSelect.value = selectedBrowserVoice.name;
  }

  function refreshBrowserVoices() {
    browserVoices = englishVoices();
    if (naturalMode) {
      selectedBrowserVoice = bestVoice(browserVoices, selectedNaturalVoice.lang);
    } else {
      const currentName = selectedBrowserVoice ? selectedBrowserVoice.name : null;
      selectedBrowserVoice = browserVoices.find((voice) => voice.name === currentName) || bestVoice(browserVoices);
    }
  }

  if (voiceSelect) {
    voiceSelect.addEventListener('change', () => {
      if (naturalMode) {
        selectedNaturalVoice = NATURAL_VOICES.find((voice) => voice.id === voiceSelect.value) || selectedNaturalVoice;
        localStorage.setItem('readcoach-natural-voice', selectedNaturalVoice.id);
        selectedBrowserVoice = bestVoice(browserVoices, selectedNaturalVoice.lang);
        stopAll();
        setStatus('已切换声音：' + selectedNaturalVoice.label);
        preloadAll();
      } else {
        selectedBrowserVoice = browserVoices.find((voice) => voice.name === voiceSelect.value) || null;
        if (selectedBrowserVoice) {
          localStorage.setItem('readcoach-voice', selectedBrowserVoice.name);
          stopAll();
          setStatus('已切换声音：' + selectedBrowserVoice.name);
        }
      }
    });
  }

  if (synth) {
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', refreshBrowserVoices);
    } else {
      synth.onvoiceschanged = refreshBrowserVoices;
    }
  }

  populateVoiceSelect();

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

  function makeUtterance(text) {
    if (!Utterance) return null;
    const utterance = new Utterance(text);
    const voice = selectedBrowserVoice || bestVoice(englishVoices(), naturalMode ? selectedNaturalVoice.lang : '');
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = naturalMode ? selectedNaturalVoice.lang : 'en-US';
    }
    utterance.rate = 0.92;
    utterance.pitch = 1;
    return utterance;
  }

  function stopCurrentAudio() {
    if (!currentAudio) return;
    const audio = currentAudio;
    currentAudio = null;
    audio.onended = null;
    audio.onerror = null;
    try {
      audio.pause();
      audio.currentTime = 0;
    } catch (err) {
      // ignore
    }
  }

  function stopAll() {
    runId += 1;
    if (synth) synth.cancel();
    stopCurrentAudio();
  }

  function speakBrowser(text, token, done, onFail) {
    if (!synth || !Utterance) {
      if (onFail) onFail('browser speech is unavailable');
      return;
    }
    const utterance = makeUtterance(text);
    if (!utterance) {
      if (onFail) onFail('browser speech is unavailable');
      return;
    }
    utterance.onend = () => {
      if (token === runId) done();
    };
    utterance.onerror = (event) => {
      if (event.error === 'interrupted' || event.error === 'canceled') return;
      if (onFail) onFail(event.error || 'unknown error');
    };
    synth.speak(utterance);
  }

  function clearPlaying() {
    if (!passageEl) return;
    passageEl.querySelectorAll('.snt.now').forEach((el) => el.classList.remove('now'));
  }

  function playItem(item, token, done) {
    const url = naturalMode ? audioUrl(item.group, item.sentence, selectedNaturalVoice.id) : null;

    if (url) {
      const audio = getAudio(url);
      currentAudio = audio;
      let settled = false;

      const finish = () => {
        if (settled) return;
        settled = true;
        if (currentAudio === audio) currentAudio = null;
        if (token === runId) done();
      };

      const fail = () => {
        if (settled) return;
        settled = true;
        audio.onended = null;
        audio.onerror = null;
        if (currentAudio === audio) currentAudio = null;
        if (audioCache.get(url) === audio) audioCache.delete(url);
        if (token !== runId) return;
        setStatus('自然语音文件不可用，改用浏览器语音…');
        speakBrowser(item.text, token, done, (err) => {
          if (token === runId) setStatus('朗读失败：' + err);
        });
      };

      audio.onended = finish;
      audio.onerror = fail;
      try { audio.currentTime = 0; } catch (err) { /* ignore */ }
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') playPromise.catch(fail);
      return;
    }

    speakBrowser(item.text, token, done, (err) => {
      if (token === runId) setStatus('朗读失败：' + err);
    });
  }

  function collectPassageItems() {
    const items = [];
    const passage = document.querySelector('.passage');
    if (!passage) return items;

    const paragraphEls = Array.from(passage.querySelectorAll('.para'));
    Array.from(passage.querySelectorAll('.sg')).forEach((sg, groupIndex) => {
      const mark = sg.querySelector('.gmark');
      const markNumber = mark ? parseInt(mark.textContent.trim(), 10) : NaN;
      const groupNumber = Number.isFinite(markNumber) ? markNumber : groupIndex + 1;

      const para = sg.closest('.para');
      const labelEl = para ? para.querySelector('.para-label') : null;
      const label = labelEl
        ? labelEl.textContent.trim()
        : '段落 ' + (para ? paragraphEls.indexOf(para) + 1 : groupNumber);

      const clone = sg.cloneNode(true);
      clone.querySelectorAll('.gmark, button').forEach((el) => el.remove());
      const text = clone.textContent.replace(/\s+/g, ' ').trim();

      splitSentences(text).forEach((sentence, sentenceIndex) => {
        items.push({
          text: sentence,
          label: label + ' · 组 ' + groupNumber + ' · 句 ' + (sentenceIndex + 1),
          group: groupNumber,
          sentence: sentenceIndex + 1,
        });
      });
    });

    return items;
  }

  // 预加载当前声音的全部句子，播放时几乎不再等网络
  function preloadAll() {
    if (!naturalMode) return;
    const generation = ++preloadGeneration;
    const urls = collectPassageItems()
      .map((item) => audioUrl(item.group, item.sentence, selectedNaturalVoice.id))
      .filter(Boolean);
    let index = 0;
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 50));
    const step = () => {
      if (generation !== preloadGeneration) return;
      const started = Date.now();
      let count = 0;
      while (index < urls.length && count < 6 && Date.now() - started < 40) {
        getAudio(urls[index]);
        index += 1;
        count += 1;
      }
      if (index < urls.length) idle(step, { timeout: 600 });
    };
    idle(step, { timeout: 600 });
  }

  function playSequence(items, doneLabel) {
    stopAll();
    clearPlaying();
    const token = runId;
    if (!items.length) return;
    let index = 0;

    const next = () => {
      if (token !== runId) return;
      if (index >= items.length) {
        setStatus(doneLabel || '朗读结束');
        return;
      }
      const item = items[index];
      index += 1;
      setStatus('朗读中：' + item.label);
      playItem(item, token, next);
    };

    next();
  }

  // 原文里每句独立成块：点句子读这一句，点角标数字连读整组
  function decoratePassage() {
    if (!passageEl) return;
    passageEl.querySelectorAll('.sg').forEach((sg) => {
      const mark = sg.querySelector('.gmark');
      const groupNumber = mark ? parseInt(mark.textContent.trim(), 10) : NaN;
      const clone = sg.cloneNode(true);
      clone.querySelectorAll('.gmark').forEach((el) => el.remove());
      const text = clone.textContent.replace(/\s+/g, ' ').trim();
      const sentences = splitSentences(text);
      if (!sentences.length) return;

      const frag = document.createDocumentFragment();
      if (mark && Number.isFinite(groupNumber)) {
        const playGroup = document.createElement('button');
        playGroup.type = 'button';
        playGroup.className = 'gmark gplay';
        playGroup.textContent = mark.textContent.trim();
        playGroup.title = '点数字：连读第 ' + groupNumber + ' 组';
        playGroup.setAttribute('aria-label', '朗读第 ' + groupNumber + ' 组');
        playGroup.dataset.group = String(groupNumber);
        frag.appendChild(playGroup);
      }

      sentences.forEach((sentence, index) => {
        const span = document.createElement('span');
        span.className = 'snt';
        span.textContent = sentence;
        span.title = '点一下读这一句';
        span.setAttribute('role', 'button');
        span.tabIndex = 0;
        if (Number.isFinite(groupNumber)) span.dataset.group = String(groupNumber);
        span.dataset.sentence = String(index + 1);
        frag.appendChild(span);
        if (index < sentences.length - 1) frag.appendChild(document.createTextNode(' '));
      });

      sg.replaceChildren(frag);
    });

    if (passageEl.dataset.speechBound === '1') return;
    passageEl.dataset.speechBound = '1';

    const activate = (target) => {
      if (!target) return false;
      const sentenceEl = target.closest && target.closest('.snt');
      if (sentenceEl) {
        const group = parseInt(sentenceEl.dataset.group, 10);
        const sentence = parseInt(sentenceEl.dataset.sentence, 10);
        stopAll();
        clearPlaying();
        sentenceEl.classList.add('now');
        const token = runId;
        setStatus('朗读中：第 ' + (Number.isFinite(group) ? group : '?') + ' 组 · 句 ' + sentence);
        playItem({ text: sentenceEl.textContent.trim(), group, sentence }, token, () => {
          clearPlaying();
          setStatus('这一句读完，可以跟读一遍。');
        });
        return true;
      }

      const groupBtn = target.closest && target.closest('.gplay');
      if (groupBtn) {
        const sg = groupBtn.closest('.sg');
        const group = parseInt(groupBtn.dataset.group, 10);
        const spans = sg ? Array.from(sg.querySelectorAll('.snt')) : [];
        const items = spans.map((span, index) => ({
          text: span.textContent.trim(),
          label: (Number.isFinite(group) ? '第 ' + group + ' 组' : '') + ' · 句 ' + (index + 1),
          group,
          sentence: index + 1,
        }));
        playSequence(items, '第 ' + group + ' 组读完');
        return true;
      }
      return false;
    };

    passageEl.addEventListener('click', (event) => {
      activate(event.target);
    });

    passageEl.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      const target = event.target;
      if (target && (target.classList.contains('snt') || target.classList.contains('gplay'))) {
        event.preventDefault();
        activate(target);
      }
    });
  }

  if (readAllBtn) {
    readAllBtn.addEventListener('click', () => {
      const items = collectPassageItems();
      if (!items.length) {
        setStatus('这一页没有可朗读的原文。');
        return;
      }
      playSequence(items, '朗读结束');
    });
  }

  if (readStopBtn) {
    readStopBtn.addEventListener('click', () => {
      stopAll();
      clearPlaying();
      setStatus('已停止');
    });
  }

  sentenceButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const sentenceEl = button.closest('.sentence');
      if (!sentenceEl) return;
      const textEl = sentenceEl.querySelector('.sentence-text');
      const text = textEl ? textEl.textContent.trim() : '';
      if (!text) return;

      const groupEl = sentenceEl.closest('.group');
      let groupNumber = NaN;
      if (groupEl) {
        if (groupEl.dataset.group) groupNumber = parseInt(groupEl.dataset.group, 10);
        if (!Number.isFinite(groupNumber)) {
          const titleEl = groupEl.querySelector('.g-title');
          const match = titleEl && titleEl.textContent.match(/第\s*(\d+)\s*组/);
          if (match) groupNumber = Number(match[1]);
        }
      }

      if (Number.isFinite(groupNumber)) {
        const sentenceEls = Array.from(groupEl.querySelectorAll('.sentence'));
        const sentenceIndex = sentenceEls.indexOf(sentenceEl);
        if (sentenceIndex >= 0) {
          const item = {
            text,
            group: groupNumber,
            sentence: sentenceIndex + 1,
            label: '组 ' + groupNumber + ' · 句 ' + (sentenceIndex + 1),
          };
          stopAll();
          const token = runId;
          setStatus('朗读中：' + item.label);
          playItem(item, token, () => setStatus('这一句读完，可以跟读一遍。'));
          return;
        }
      }

      stopAll();
      const token = runId;
      setStatus('朗读这一句…');
      playItem({ text, group: NaN, sentence: NaN }, token, () => setStatus('这一句读完，可以跟读一遍。'));
    });
  });

  initReadingScale();
  decoratePassage();
  preloadAll();

  window.addEventListener('beforeunload', () => {
    stopAll();
  });
})();
