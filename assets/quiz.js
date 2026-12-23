(function () {
  "use strict";

  var WORDS = window.SEDIMENT_WORDS || [];
  var $ = function (id) { return document.getElementById(id); };

  var setup = $("quiz-setup");
  var play = $("quiz-play");
  var result = $("quiz-result");
  var countSelect = $("quiz-count");
  var startBtn = $("quiz-start");
  var quitBtn = $("quiz-quit");
  var positionEl = $("quiz-position");
  var answeredEl = $("quiz-answered");
  var correctEl = $("quiz-correct");
  var progressEl = $("quiz-progress");
  var sourceEl = $("quiz-source");
  var wordEl = $("quiz-word");
  var optionsEl = $("quiz-options");
  var feedbackEl = $("quiz-feedback");
  var nextBtn = $("quiz-next");
  var scoreBig = $("quiz-score-big");
  var scoreNote = $("quiz-score-note");
  var missedEl = $("quiz-missed");
  var againBtn = $("quiz-again");
  var redoWrongBtn = $("quiz-redo-wrong");
  var changeCountBtn = $("quiz-change-count");
  var bankCountEl = $("bank-count");

  var round = null;
  var lastCount = "20";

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

  function optionButton(letter, text, option, opts) {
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
    btn.addEventListener("click", function () {
      handleAnswer(option, btn, opts);
    });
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
    selected.forEach(function (o) {
      options.push({ text: o.m, correct: false });
    });
    return shuffle(options);
  }

  function renderCurrent() {
    if (!round) return;
    var item = round.items[round.index];
    if (!item) { showResult(); return; }

    answeredEl.textContent = String(round.answered);
    correctEl.textContent = String(round.correct);
    positionEl.textContent = "第 " + (round.index + 1) + " / " + round.total + " 题";
    progressEl.style.width = ((round.index + (round.answered > round.index ? 1 : 0)) / round.total * 100) + "%";
    sourceEl.textContent = item.src ? "出自：" + item.src : "";
    wordEl.textContent = item.w;
    optionsEl.textContent = "";
    feedbackEl.textContent = "";
    feedbackEl.className = "quiz-feedback";
    nextBtn.hidden = true;
    nextBtn.disabled = false;
    nextBtn.textContent = "下一题";

    var opts = buildOptions(item);
    var letters = ["A", "B", "C", "D"];
    opts.forEach(function (option, i) {
      optionsEl.appendChild(optionButton(letters[i], option.text, option, opts));
    });
  }

  function handleAnswer(option, btn, opts) {
    if (!round) return;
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
    nextBtn.hidden = false;
    nextBtn.disabled = false;
    nextBtn.textContent = (round.index + 1 === round.total) ? "看成绩" : "下一题";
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
    redoWrongBtn.hidden = round.wrong.length === 0;
  }

  function startRound(items) {
    if (!items || !items.length) return;
    round = {
      items: shuffle(items.slice()),
      total: items.length,
      index: 0,
      answered: 0,
      correct: 0,
      wrong: []
    };
    setOnly(play);
    scrollTop();
    renderCurrent();
  }

  function startFromBank(count) {
    var n = count === "all" ? WORDS.length : parseInt(count, 10);
    if (isNaN(n) || n <= 0) n = 20;
    if (n > WORDS.length) n = WORDS.length;
    startRound(shuffle(WORDS).slice(0, n));
  }

  function startAgain() {
    startFromBank(lastCount);
  }

  if (bankCountEl) bankCountEl.textContent = String(WORDS.length);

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

  againBtn.addEventListener("click", startAgain);

  redoWrongBtn.addEventListener("click", function () {
    var wrong = round ? round.wrong.slice() : [];
    if (!wrong.length) return;
    startRound(wrong);
  });

  changeCountBtn.addEventListener("click", function () {
    setOnly(setup);
    scrollTop();
  });

  document.addEventListener("keydown", function (e) {
    if (play.hidden || !round) return;
    if (e.key === "Enter" && !nextBtn.hidden) {
      e.preventDefault();
      nextQuestion();
    }
  });

  setOnly(setup);
})();
