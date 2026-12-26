(function () {
  "use strict";

  var WORDS = window.SEDIMENT_WORDS || [];
  var DETAILS = window.SEDIMENT_DETAILS || {};
  var STORE_KEY = "readcoach-sediment-quiz-v1";
  var $ = function (id) { return document.getElementById(id); };

  var setup = $("quiz-setup");
  var play = $("quiz-play");
  var result = $("quiz-result");
  var countSelect = $("quiz-count");
  var startBtn = $("quiz-start");
  var quitBtn = $("quiz-quit");
  var bankCountEl = $("bank-count");
  var activeCountEl = $("active-count");
  var masteredCountEl = $("mastered-count");
  var starSummaryEl = $("star-count");
  var localStatusEl = $("quiz-local-status");
  var exportBtn = $("quiz-export");
  var resetLocalBtn = $("quiz-reset-local");
  var positionEl = $("quiz-position");
  var answeredEl = $("quiz-answered");
  var correctEl = $("quiz-correct");
  var progressEl = $("quiz-progress");
  var quizStarCountEl = $("quiz-star-count");
  var wordEl = $("quiz-word");
  var inlineIpaEl = $("quiz-inline-ipa");
  var revealWrap = $("quiz-reveal");
  var revealBtn = $("quiz-reveal-btn");
  var optionsEl = $("quiz-options");
  var feedbackEl = $("quiz-feedback");
  var knowledgeEl = $("quiz-knowledge");
  var markEl = $("quiz-mark");
  var markStatusEl = $("quiz-mark-status");
  var cutBtn = $("quiz-cut");
  var starBtn = $("quiz-star");
  var nextBtn = $("quiz-next");
  var scoreBig = $("quiz-score-big");
  var scoreNote = $("quiz-score-note");
  var missedEl = $("quiz-missed");
  var marksWrap = $("quiz-marks-wrap");
  var marksEl = $("quiz-marks");
  var againBtn = $("quiz-again");
  var redoWrongBtn = $("quiz-redo-wrong");
  var changeCountBtn = $("quiz-change-count");

  var kEls = {
    ipa: $("quiz-k-ipa"),
    en: $("quiz-k-en"),
    ex: $("quiz-k-ex"),
    root: $("quiz-k-root"),
    hook: $("quiz-k-hook"),
    note: $("quiz-k-note"),
    ctx: $("quiz-k-ctx")
  };

  var round = null;
  var lastCount = "20";
  var progress = loadProgress();

  function loadProgress() {
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      var p = raw ? JSON.parse(raw) : {};
      return {
        removed: p && p.removed && typeof p.removed === "object" ? p.removed : {},
        stars: p && p.stars && typeof p.stars === "object" ? p.stars : {}
      };
    } catch (e) {
      return { removed: {}, stars: {} };
    }
  }

  function saveProgress() {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(progress));
    } catch (e) {
      /* 浏览器禁用 localStorage 时仍允许本轮练习，只是不持久化 */
    }
  }

  function activeWords() {
    return WORDS.filter(function (w) { return !progress.removed[w.w]; });
  }

  function totalStarMarks() {
    return Object.keys(progress.stars).reduce(function (sum, key) {
      return sum + (parseInt(progress.stars[key], 10) || 0);
    }, 0);
  }

  function scrollTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }

  function setOnly(section) {
    setup.hidden = section !== setup;
    play.hidden = section !== play;
    result.hidden = section !== result;
  }

  function updatePoolInfo() {
    if (bankCountEl) bankCountEl.textContent = String(WORDS.length);
    if (activeCountEl) activeCountEl.textContent = String(activeWords().length);
    if (masteredCountEl) masteredCountEl.textContent = String(Object.keys(progress.removed).length);
    if (starSummaryEl) starSummaryEl.textContent = String(totalStarMarks());
    if (startBtn) startBtn.disabled = activeWords().length === 0;
  }

  function optionButton(letter, text, option) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "quiz-option";
    var letterEl = document.createElement("span");
    letterEl.className = "opt-letter";
    letterEl.textContent = letter;
    var textEl = document.createElement("span");
    textEl.textContent = text;
    btn.appendChild(letterEl);
    btn.appendChild(textEl);
    btn.addEventListener("click", function () { handleAnswer(option, btn); });
    return btn;
  }

  function buildOptions(item) {
    var others = WORDS.filter(function (o) {
      if (o.w === item.w) return false;
      if (o.m === item.m) return false;
      if (item.syn && o.syn === item.syn) return false;
      return true;
    });
    var selected = [];
    var pool = shuffle(others);
    for (var i = 0; i < pool.length && selected.length < 3; i++) {
      var o = pool[i];
      var duplicateMeaning = selected.some(function (x) { return x.m === o.m; });
      if (!duplicateMeaning) selected.push(o);
    }
    if (selected.length < 3) {
      for (var j = 0; j < pool.length && selected.length < 3; j++) {
        if (selected.indexOf(pool[j]) === -1) selected.push(pool[j]);
      }
    }
    var options = [{ text: item.m, correct: true }];
    selected.forEach(function (o) { options.push({ text: o.m, correct: false }); });
    return shuffle(options);
  }

  function renderKnowledge(item) {
    var d = DETAILS[item.w] || {};
    var fields = ["ipa", "en", "ex", "root", "hook", "note", "ctx"];
    fields.forEach(function (field) {
      if (kEls[field]) kEls[field].textContent = d[field] || "—";
    });
    knowledgeEl.hidden = false;
  }

  function renderCurrent() {
    if (!round) return;
    var item = round.items[round.index];
    if (!item) { showResult(); return; }

    answeredEl.textContent = String(round.answered);
    correctEl.textContent = String(round.correct);
    positionEl.textContent = "第 " + (round.index + 1) + " / " + round.total + " 题";
    progressEl.style.width = ((round.index + (round.answered > round.index ? 1 : 0)) / round.total * 100) + "%";
    wordEl.textContent = item.w;
    inlineIpaEl.textContent = "";
    inlineIpaEl.hidden = true;
    optionsEl.hidden = true;
    revealWrap.hidden = false;
    revealBtn.disabled = false;

    var starCount = parseInt(progress.stars[item.w], 10) || 0;
    if (starCount > 0) {
      quizStarCountEl.textContent = "本机已记星 ×" + starCount;
      quizStarCountEl.hidden = false;
    } else {
      quizStarCountEl.hidden = true;
    }

    optionsEl.textContent = "";
    feedbackEl.textContent = "";
    feedbackEl.className = "quiz-feedback";
    knowledgeEl.hidden = true;
    markEl.hidden = true;
    markStatusEl.textContent = "";
    round.currentMarked = false;
    cutBtn.disabled = false;
    starBtn.disabled = false;
    nextBtn.hidden = true;
    nextBtn.disabled = false;
    nextBtn.textContent = "下一题";

    var opts = buildOptions(item);
    var letters = ["A", "B", "C", "D"];
    opts.forEach(function (option, i) {
      optionsEl.appendChild(optionButton(letters[i], option.text, option));
    });
  }

  function revealCurrent() {
    if (!round) return;
    if (round.answered > round.index) return;
    var item = round.items[round.index];
    if (!item) return;
    var d = DETAILS[item.w] || {};
    inlineIpaEl.textContent = d.ipa || "—";
    inlineIpaEl.hidden = false;
    revealWrap.hidden = true;
    optionsEl.hidden = false;
    revealBtn.disabled = true;
  }

  function handleAnswer(option, btn) {
    if (!round) return;
    if (optionsEl.hidden) return;
    var item = round.items[round.index];
    if (round.answered > round.index) return;

    round.answered += 1;
    var buttons = Array.prototype.slice.call(optionsEl.querySelectorAll("button"));
    buttons.forEach(function (b) {
      b.disabled = true;
      if (b !== btn) b.classList.add("dim");
    });

    if (option.correct) {
      round.correct += 1;
      btn.classList.add("correct");
      btn.classList.remove("dim");
      feedbackEl.textContent = "✅ 答对：" + item.w + " = " + item.m;
      feedbackEl.classList.add("ok");
    } else {
      round.wrong.push(item);
      btn.classList.add("wrong");
      btn.classList.remove("dim");
      buttons.forEach(function (b) {
        var text = b.querySelector("span:last-child");
        if (text && text.textContent === item.m) {
          b.classList.remove("dim");
          b.classList.add("correct");
        }
      });
      feedbackEl.textContent = "❌ 答错。你选了「" + option.text + "」；正确：" + item.m;
      feedbackEl.classList.add("bad");
    }

    answeredEl.textContent = String(round.answered);
    correctEl.textContent = String(round.correct);
    progressEl.style.width = ((round.index + 1) / round.total * 100) + "%";

    renderKnowledge(item);
    markEl.hidden = false;
    nextBtn.hidden = false;
    nextBtn.disabled = false;
    nextBtn.textContent = (round.index + 1 === round.total) ? "看成绩" : "下一题";
  }

  function markWord(status) {
    if (!round || round.currentMarked) return;
    if (round.answered <= round.index) return;
    var item = round.items[round.index];
    if (!item) return;

    round.currentMarked = true;
    cutBtn.disabled = true;
    starBtn.disabled = true;

    if (status === "cut") {
      progress.removed[item.w] = new Date().toISOString();
      delete progress.stars[item.w];
      saveProgress();
      round.marks.push({ word: item.w, status: "cut" });
      markStatusEl.textContent = "已斩：移出本机题目库，下一轮不再出现。";
    } else {
      progress.stars[item.w] = (parseInt(progress.stars[item.w], 10) || 0) + 1;
      saveProgress();
      round.marks.push({ word: item.w, status: "star", count: progress.stars[item.w] });
      markStatusEl.textContent = "已记星 ×" + progress.stars[item.w] + "：仍保留在题目库里，之后还会出现。";
      quizStarCountEl.textContent = "本机已记星 ×" + progress.stars[item.w];
      quizStarCountEl.hidden = false;
    }
    updatePoolInfo();
    if (localStatusEl) localStatusEl.textContent = "本机记录已保存";
  }

  function nextQuestion() {
    if (!round) return;
    if (round.index + 1 >= round.total) {
      showResult();
      return;
    }
    round.index += 1;
    renderCurrent();
  }

  function showResult() {
    setOnly(result);
    scrollTop();
    scoreBig.textContent = round.correct + " / " + round.total;
    scoreNote.textContent = "已答 " + round.answered + " 题；错误 " + round.wrong.length + " 个。";
    missedEl.textContent = "";

    if (round.wrong.length === 0) {
      var empty = document.createElement("li");
      empty.className = "quiz-empty";
      empty.textContent = "本轮没有错题。";
      missedEl.appendChild(empty);
    } else {
      round.wrong.forEach(function (item) {
        var li = document.createElement("li");
        var w = document.createElement("span");
        w.className = "m-word";
        w.textContent = item.w;
        var m = document.createElement("span");
        m.className = "m-meaning";
        m.textContent = "— " + item.m;
        li.appendChild(w);
        li.appendChild(m);
        missedEl.appendChild(li);
      });
    }

    marksEl.textContent = "";
    if (round.marks.length) {
      marksWrap.hidden = false;
      round.marks.forEach(function (mark) {
        var li = document.createElement("li");
        var w = document.createElement("span");
        w.className = "m-word";
        w.textContent = mark.word;
        var s = document.createElement("span");
        s.className = "m-meaning";
        s.textContent = mark.status === "cut" ? "— 已斩（移出本机沉淀库）" : "— 记星 ×" + mark.count;
        li.appendChild(w);
        li.appendChild(s);
        marksEl.appendChild(li);
      });
    } else {
      marksWrap.hidden = true;
    }

    var redoItems = round.wrong.filter(function (item) {
      return !progress.removed[item.w];
    });
    redoWrongBtn.hidden = redoItems.length === 0;
    redoWrongBtn.dataset.count = String(redoItems.length);
  }

  function startRound(items) {
    if (!items || !items.length) return;
    round = {
      items: shuffle(items.slice()),
      total: items.length,
      index: 0,
      answered: 0,
      correct: 0,
      wrong: [],
      marks: [],
      currentMarked: false
    };
    setOnly(play);
    scrollTop();
    renderCurrent();
  }

  function startFromBank(count) {
    var pool = activeWords();
    if (!pool.length) {
      setOnly(setup);
      updatePoolInfo();
      if (localStatusEl) localStatusEl.textContent = "本机已无题目；可以清除本机记录恢复全部。";
      return;
    }
    var n = count === "all" ? pool.length : parseInt(count, 10);
    if (isNaN(n) || n <= 0) n = 20;
    if (n > pool.length) n = pool.length;
    startRound(shuffle(pool).slice(0, n));
  }

  function exportProgress() {
    var payload = {
      exportedAt: new Date().toISOString(),
      removed: progress.removed,
      stars: progress.stars
    };
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "readcoach-sediment-progress.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    if (localStatusEl) localStatusEl.textContent = "已下载本机记录";
  }

  if (bankCountEl) bankCountEl.textContent = String(WORDS.length);
  updatePoolInfo();

  startBtn.addEventListener("click", function () {
    lastCount = countSelect.value;
    startFromBank(lastCount);
  });

  quitBtn.addEventListener("click", function () {
    setOnly(setup);
    scrollTop();
  });

  nextBtn.addEventListener("click", function () {
    if (nextBtn.disabled) return;
    nextBtn.disabled = true;
    nextQuestion();
  });

  revealBtn.addEventListener("click", revealCurrent);

  cutBtn.addEventListener("click", function () { markWord("cut"); });
  starBtn.addEventListener("click", function () { markWord("star"); });

  againBtn.addEventListener("click", function () {
    startFromBank(lastCount);
  });

  redoWrongBtn.addEventListener("click", function () {
    var wrong = round ? round.wrong.filter(function (item) {
      return !progress.removed[item.w];
    }) : [];
    if (!wrong.length) return;
    startRound(wrong);
  });

  changeCountBtn.addEventListener("click", function () {
    setOnly(setup);
    scrollTop();
  });

  exportBtn.addEventListener("click", exportProgress);

  resetLocalBtn.addEventListener("click", function () {
    if (!window.confirm("清除本机全部“斩/星”记录？只影响本机浏览器，不修改 GitHub 上的词表。")) return;
    progress = { removed: {}, stars: {} };
    saveProgress();
    updatePoolInfo();
    if (localStatusEl) localStatusEl.textContent = "本机斩/星记录已清除";
    setOnly(setup);
  });

  document.addEventListener("keydown", function (e) {
    if (play.hidden || !round) return;
    if (e.key === "Enter" && !nextBtn.hidden) {
      e.preventDefault();
      if (!nextBtn.disabled) {
        nextBtn.disabled = true;
        nextQuestion();
      }
    }
  });

  setOnly(setup);
})();
