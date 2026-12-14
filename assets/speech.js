(function () {
  'use strict';

  const synth = window.speechSynthesis || null;
  const Utterance = window.SpeechSynthesisUtterance || null;
  const statusEl = document.getElementById('speech-status');
  const voiceSelect = document.getElementById('voice-select');
  const readAllBtn = document.getElementById('read-all');
  const readStopBtn = document.getElementById('read-stop');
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

  function setStatus(text) {
    if (statusEl) statusEl.textContent = text || '';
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
    currentAudio.onended = null;
    currentAudio.onerror = null;
    try {
      currentAudio.pause();
      currentAudio.removeAttribute('src');
      currentAudio.load();
    } catch (err) {
      // ignore
    }
    currentAudio = null;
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

  function playItem(item, token, done) {
    const url = naturalMode ? audioUrl(item.group, item.sentence, selectedNaturalVoice.id) : null;

    if (url) {
      const audio = new Audio(url);
      currentAudio = audio;
      let settled = false;

      const clearAudio = () => {
        if (currentAudio === audio) currentAudio = null;
      };

      const finish = () => {
        if (settled) return;
        settled = true;
        clearAudio();
        if (token === runId) done();
      };

      const fail = () => {
        if (settled) return;
        settled = true;
        clearAudio();
        if (token !== runId) return;
        setStatus('自然语音文件不可用，改用浏览器语音…');
        speakBrowser(item.text, token, done, (err) => {
          if (token === runId) setStatus('朗读失败：' + err);
        });
      };

      audio.onended = finish;
      audio.onerror = fail;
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

  function playSequence(items, doneLabel) {
    stopAll();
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
      playItem(item, token, () => setTimeout(next, 220));
    };

    next();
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

  window.addEventListener('beforeunload', () => {
    stopAll();
  });
})();
