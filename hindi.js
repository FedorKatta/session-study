"use strict";

const hindiLessons = courses.hindi.lessons;
const hindiEntries = new Map();
for (const { words, id } of hindiLessons) {
  for (const word of words) {
    if (!hindiEntries.has(word.key)) hindiEntries.set(word.key, { ...word, lessons: [] });
    hindiEntries.get(word.key).lessons.push(id);
  }
}
const hindiDictionary = [...hindiEntries.values()].sort((a, b) => a.hi.localeCompare(b.hi, "hi"));
const hindiNormalize = str => str.normalize("NFD").toLowerCase().replace(/[\u093c\u0308]/g, "")
  .replace(/ँ/g, "ं").replace(/न्(?=[तद])/g, "ं").replace(/म्(?=[भब])/g, "ं").trim();

function hindiQueue(pool, records, round, review) {
  const available = pool.filter(w => (records[w.key]?.correct || -3) + 2 < round);
  // Сначала ещё не встречавшиеся вопросы, затем те, что дольше всего не повторялись.
  const ordered = shuffled(available).sort((a, b) =>
    (records[a.key]?.seen || 0) - (records[b.key]?.seen || 0));
  const size = review ? 10 : Math.min(10, Math.max(1, Math.floor(pool.length / 3)));
  return ordered.slice(0, size);
}

function hindiChoices(word, records, round) {
  const meanings = w => hindiNormalize(w.ru).replace(/\s*\([^)]*\)/g, "").split(/,\s*/);
  const choices = [word];
  const candidates = shuffled(hindiDictionary.filter(w =>
    (records[w.key]?.correct || -3) + 2 < round && w.phrase === word.phrase));
  const rank = w => (w.lesson === word.lesson ? 2 : 0) + (w.tag === word.tag ? 1 : 0);
  for (const w of candidates.sort((a, b) => rank(b) - rank(a))) {
    if (choices.some(other => other.hi === w.hi || meanings(other).some(m => meanings(w).includes(m)))) continue;
    choices.push(w);
    if (choices.length === 4) break;
  }
  return shuffled(choices);
}

function showHindi(page) {
  const state = progressFor("hindi");
  const records = state.records ??= {};
  state.round ??= 0;
  const lesson = hindiLessons.find(l => l.id === Number(page));
  const dictionary = page === "dictionary";
  const review = page === "errors";
  const errors = () => hindiDictionary.filter(w => records[w.key]?.error);
  const list = review ? errors() : lesson?.words || hindiDictionary;
  const title = dictionary ? "Словарь" : review ? "Мои ошибки" : lesson ? lesson.title : "Хинди";
  document.title = title + " · Хинди — Сессия";
  main.innerHTML = `
    <div class="breadcrumb"><a href="#">Предметы</a> / <a href="#hindi">Хинди</a></div>
    <section class="hindi accent-hindi">
      <nav aria-label="Хинди">${[["lessons", "Уроки"], ["dictionary", "Словарь"], ["errors", "Мои ошибки"]]
        .map(([id, name]) => `<a href="#hindi/${id}" ${id === (dictionary || review ? page : "lessons") ? 'aria-current="page"' : ""}>${name}${id === "errors" ? ' <span id="hi-errors"></span>' : ""}</a>`).join("")}</nav>
      <header><div>${lesson ? `<p>Урок ${lesson.id} · с. ${lesson.pages}</p>` : ""}
        <h1>${title}</h1></div><span lang="hi" aria-hidden="true">हिन्दी</span></header>
      <p role="status" id="hi-warning"></p>
      <div id="hi-content"></div>
    </section>`;
  const content = main.querySelector("#hi-content");
  function counts() {
    main.querySelector("#hi-errors").textContent = errors().length;
  }
  function save() {
    if (!saveProgress()) main.querySelector("#hi-warning").textContent = "Браузер не сохранил прогресс. Он доступен до перезагрузки.";
    counts();
  }
  counts();
  window.scrollTo(0, 0);
  main.focus({ preventScroll: true });

  if (!lesson && !dictionary && !review) {
    content.innerHTML = `<div class="hi-lessons">${hindiLessons.map(l => {
      const known = l.words.filter(w => records[w.key]?.correct && !records[w.key].error).length;
      return `<a href="#hindi/${l.id}"><small>Урок ${l.id} · с. ${l.pages}</small>
        <h2>${l.title}</h2><p>Слова · ${l.words.filter(w => !w.phrase).length} &nbsp; Выражения · ${l.words.filter(w => w.phrase).length}</p>
        <progress value="${known}" max="${l.words.length}"></progress>
        <span>Верно ${known} из ${l.words.length} →</span></a>`;
    }).join("")}</div>`;
    return;
  }
  if (review && !list.length) {
    content.innerHTML = '<p>Ошибок пока нет. Здесь появятся слова и выражения, в которых вы ошибётесь.</p><a class="button button-primary" href="#hindi/lessons">К урокам</a>';
    return;
  }

  content.innerHTML = `
    ${review ? "<p>После верного ответа слово исчезнет из этого списка.</p>" : ""}
    ${dictionary ? "" : `<div class="hi-practice">
      <div><h2>${review ? "Повторить ошибки" : "Тест на перевод"}</h2>
      <p id="hi-size"></p></div>
      <select aria-label="Направление перевода" id="hi-mode"><option value="hi">Хинди → Русский</option><option value="ru">Русский → Хинди</option></select>
      <button class="button button-primary" id="hi-start">Начать тест</button></div>`}
    <div class="hi-tools">
      <input type="search" placeholder="Поиск на хинди или русском" aria-label="Поиск на хинди или русском">
      ${lesson ? "" : `<select aria-label="Урок" id="hi-lesson"><option value="">Все уроки</option>${hindiLessons.map(l => `<option value="${l.id}">Урок ${l.id}</option>`).join("")}</select>`}
      <select id="hi-kind" aria-label="Тип записи"><option value="">Слова и выражения</option><option value="words">Слова</option><option value="phrases">Выражения</option></select>
    </div>
    <p id="hi-total" aria-live="polite"></p><div id="hi-list"></div>`;
  const input = content.querySelector("input");
  const kind = content.querySelector("#hi-kind");
  const filter = content.querySelector("#hi-lesson");
  const start = content.querySelector("#hi-start");
  const mode = content.querySelector("#hi-mode");
  if (mode) mode.value = state.mode || "hi";
  let pool;
  function refresh() {
    pool = list.filter(w => (!kind.value || w.phrase === (kind.value === "phrases")) &&
      (!filter?.value || w.lessons.includes(Number(filter.value))));
    const query = hindiNormalize(input.value);
    const matches = pool.filter(w => hindiNormalize([w.hi, w.ru, w.tag].join(" ")).includes(query));
    content.querySelector("#hi-total").textContent = matches.length ? "Записей · " + matches.length : "По этому запросу ничего не найдено";
    content.querySelector("#hi-list").innerHTML = matches.map(w => `<div class="hi-entry">
      <strong lang="hi">${w.hi}</strong><span>${w.ru}</span><small>${w.tag}</small>
      ${lesson ? (records[w.key]?.error ? "<small>Повторить</small>" : "") :
        w.lessons.map(id => `<a href="#hindi/${id}">Урок ${id}</a>`).join(" ")}
      </div>`).join("");
    if (start) {
      const n = hindiQueue(pool, records, state.round + 1, review).length;
      start.disabled = !n;
      content.querySelector("#hi-size").textContent = n ?
        `${n} ${plural(n, "вопрос", "вопроса", "вопросов")} · Знакомые слова не повторятся в двух следующих тестах.` :
        pool.length ? "Эти слова на паузе. Выберите другой набор." : "В этом наборе нет слов.";
    }
  }
  input.oninput = kind.onchange = refresh;
  if (filter) filter.onchange = refresh;
  refresh();
  if (start) start.onclick = () => {
    state.mode = mode.value;
    state.kind = kind.value;
    run();
  };
  if (state.kind && !dictionary && !review) { kind.value = state.kind; refresh(); }

  function run() {
    const round = state.round + 1;
    const queue = hindiQueue(pool, records, round, review);
    if (!queue.length) return showHindi(page);
    const from = state.mode;
    const to = from === "hi" ? "ru" : "hi";
    let index = 0;
    const missed = [];
    function focusPanel() {
      content.querySelector("h2").focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
    function question() {
      const word = queue[index];
      const choices = hindiChoices(word, records, round);
      content.innerHTML = `<article class="hi-test">
        <p>Вопрос ${index + 1} из ${queue.length} · ${from === "hi" ? "Хинди → Русский" : "Русский → Хинди"}</p>
        <progress value="${index}" max="${queue.length}"></progress>
        <h2 tabindex="-1" lang="${from}">${word[from]}</h2><p>${word.tag}</p>
        <div class="hi-answers">${choices.map(w => `<button lang="${to}">${w[to]}</button>`).join("")}</div>
        <div class="hi-feedback" role="status"></div><button hidden class="button button-primary" id="hi-next">${index + 1 === queue.length ? "Результат" : "Дальше →"}</button>
        <button class="hi-back">Выйти из теста</button></article>`;
      focusPanel();
      content.querySelector(".hi-back").onclick = () => showHindi(page);
      const buttons = content.querySelectorAll(".hi-answers button");
      buttons.forEach((button, i) => button.onclick = () => {
        if (button.disabled) return;
        const right = choices[i] === word;
        // Открытие формы без ответа не расходует попытку.
        state.round = round;
        records[word.key] = { seen: round, correct: right ? round : 0, error: !right };
        if (!right) missed.push(word);
        for (const l of hindiLessons) {
          state.done[l.id] = l.words.every(w => records[w.key]?.correct > 0);
        }
        save();
        updateHeader(false);
        buttons.forEach(b => b.disabled = true);
        buttons[choices.indexOf(word)].classList.add("hi-right");
        if (!right) button.classList.add("hi-wrong");
        content.querySelector("progress").value = index + 1;
        content.querySelector(".hi-feedback").innerHTML =
          `<b>${right ? "Верно!" : "Ошибка. Повторите перевод."}</b> <span lang="hi">${word.hi}</span> — ${word.ru} · ${word.tag}`;
        const next = content.querySelector("#hi-next");
        next.hidden = false;
        next.focus();
        next.onclick = () => ++index < queue.length ? question() : finish();
      });
    }
    function finish() {
      if (review) pool = pool.filter(w => records[w.key]?.error);
      const more = hindiQueue(pool, records, state.round + 1, review).length;
      content.innerHTML = `<article class="hi-test"><h2 tabindex="-1">Верно ${queue.length - missed.length} из ${queue.length}</h2>
        ${missed.map(w => `<p><strong lang="hi">${w.hi}</strong> — ${w.ru} · ${w.tag}</p>`).join("")}
        <div class="hi-tools">
        ${more ? '<button class="button button-primary" id="hi-again">Ещё один тест</button>' : ""}
        ${errors().length && !review ? '<a href="#hindi/errors">Повторить ошибки →</a>' : ""}
        <button class="hi-back">${review ? "К списку ошибок" : "К уроку"}</button></div></article>`;
      focusPanel();
      content.querySelector(".hi-back").onclick = () => showHindi(page);
      if (more) content.querySelector("#hi-again").onclick = run;
    }
    question();
  }
}
