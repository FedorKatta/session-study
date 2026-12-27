"use strict";

const main = document.querySelector("#main");
const storageKey = "session-study-v1";
const progress = readProgress();

function readProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && typeof saved === "object" && !Array.isArray(saved)) return saved;
  } catch {
    // The site also works when storage is disabled.
  }
  return {};
}

function saveProgress() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}

function completed(course, id) {
  return progress[course]?.done?.[id] === true;
}

function progressFor(course) {
  return (progress[course] ??= { done: {} });
}

function countCompleted(course) {
  return courses[course].lessons.filter(lesson => completed(course, lesson.id)).length;
}

function icon(name) {
  return `<span class="icon icon-${name}" aria-hidden="true"></span>`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}

function route(course, id) {
  return `#${course}${id ? `/${id}` : ""}`;
}

function examTitle(course, lesson) {
  if (course === "philosophy") return philosophyExamQuestions[lesson.id - 1] ?? lesson.title;
  if (course === "geography") return geographyExamQuestions[lesson.id - 1] ?? lesson.title;
  return lesson.question ?? lesson.title;
}

function plural(number, singular, few, many) {
  if (number % 100 >= 11 && number % 100 <= 14) return many;
  if (number % 10 === 1) return singular;
  if (number % 10 >= 2 && number % 10 <= 4) return few;
  return many;
}

function lessonCount(number) {
  return `${number} ${plural(number, "тема", "темы", "тем")}`;
}

function updateHeader(isHome) {
  const count = Object.keys(courses).reduce((sum, course) => sum + countCompleted(course), 0);
  document.querySelector("#header-progress").textContent =
    `${count} ${plural(count, "изученная тема", "изученные темы", "изученных тем")}`;
  const subjectsLink = document.querySelector("#subjects-link");
  if (isHome) subjectsLink.setAttribute("aria-current", "page");
  else subjectsLink.removeAttribute("aria-current");
}

function home() {
  return `
    <section class="hero" aria-labelledby="home-title">
      <h1 id="home-title">Подготовка <em>к экзаменам</em></h1>
      <p>Выберите предмет, чтобы открыть конспекты и проверить себя по вопросам экзамена.</p>
    </section>
    <section class="subjects" id="subjects" aria-labelledby="subjects-title" tabindex="-1">
      <div class="section-title"><h2 id="subjects-title">Мои предметы</h2></div>
      <div class="course-grid">${Object.entries(courses).map(([course, data]) => {
        const total = data.lessons.length;
        const done = countCompleted(course);
        const last = data.lessons.find(lesson => lesson.id === progress[course]?.last);
        return `
          <article class="course-card accent-${course}">
            <a class="book-cover" href="${route(course, last?.id)}" aria-label="${last ? "Продолжить" : "Открыть предмет"} — ${escapeHtml(data.name)}">
              <span class="cover-meta">${course === "hindi" ? "Словарь и уроки" : total ? lessonCount(total) : escapeHtml(data.status)}</span>
              <img src="assets/cover-${course === "linear-algebra" ? "algebra" : course}.${course === "hindi" ? "svg" : "webp"}" width="840" height="392" alt="">
              <h3>${escapeHtml(data.name)}</h3>
            </a>
            <p>${escapeHtml(data.description)}</p>
            ${course === "geography" ? '<a class="org-shortcut" href="#geography/theory/26">Международные организации →</a>' : ""}
            ${total ? `<div class="card-progress"><progress value="${done}" max="${total}" aria-label="Прогресс по предмету"></progress><span>Изучено ${done} из ${total}</span></div>` : ""}
          </article>`;
      }).join("")}</div>
    </section>`;
}

function placeholder(course, data) {
  return `
    <div class="breadcrumb"><a href="#">Предметы</a><span aria-hidden="true">/</span><span>${escapeHtml(data.name)}</span>
    </div>
    <section class="placeholder accent-${course}">
      <span class="subject-icon">${icon(data.icon)}</span>
      <h1>${escapeHtml(data.name)}</h1>
      <p>${escapeHtml(data.description)}</p>
      <a class="button button-primary" href="#">К предметам</a>
    </section>`;
}

function lessonGroups(course, data, selected) {
  const chapters = data.chapters ?? [[data.lessons[0].id, "Темы"]];
  return chapters.map(([first, title], index) => {
    const end = chapters[index + 1]?.[0] ?? Infinity;
    const lessons = data.lessons.filter(lesson => lesson.id >= first && lesson.id < end);
    return `
      <section class="topic-group">
        <h3>${escapeHtml(title)}</h3>
        <ul>${lessons.map(lesson => `
          <li data-topic="${lesson.id}" data-search="${escapeHtml(`${lesson.title} ${examTitle(course, lesson)}`)}">
            <a class="topic-link" href="${route(course, lesson.id)}" ${selected.id === lesson.id ? 'aria-current="page"' : ""}>
              <span class="topic-index">${String(lesson.id).padStart(2, "0")}</span>
              <span>${escapeHtml(lesson.title)}</span>
              <span class="topic-status" data-status="${lesson.id}" ${completed(course, lesson.id) ? "" : "hidden"} aria-label="Изучена">${icon("check")}</span>
            </a>
          </li>`).join("")}</ul>
      </section>`;
  }).join("");
}

function shuffled(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const other = Math.floor(Math.random() * (i + 1));
    [result[i], result[other]] = [result[other], result[i]];
  }
  return result;
}

function renderQuiz(lesson) {
  return `
    <section class="quiz" aria-labelledby="quiz-title">
      <div class="quiz-heading">
        <span class="subject-icon">${icon("check")}</span>
        <h2 id="quiz-title">Проверьте себя</h2>
      </div>
      <div id="quiz-step"></div>
      <div class="oral">
        <h3>${lesson.study ? "Дополнительный вопрос" : "Устный ответ"}</h3>
        <p>${escapeHtml(lesson.oral[0])}</p>
        <details><summary>Показать план ответа</summary><p>${escapeHtml(lesson.oral[1])}</p></details>
      </div>
    </section>`;
}

function algebraText(value) {
  // Double braces enclose a matrix. Commas separate entries and semicolons separate rows.
  const text = escapeHtml(value).replace(/_\{([^{}]+)\}/g, "<sub>$1</sub>");
  return text.replace(/\{\{([^{}]+)\}\}/g, (_, contents) => {
    const rows = contents.split(";").map(row => row.split(",").map(entry => entry.trim()));
    return `<math class="algebra-matrix"><mrow><mo>(</mo><mtable>${rows.map(row =>
      `<mtr>${row.map(entry => `<mtd><mtext>${entry}</mtext></mtd>`).join("")}</mtr>`
    ).join("")}</mtable><mo>)</mo></mrow></math>`;
  });
}

function renderFormulas(formulas) {
  return `<section class="formula-sheet" aria-labelledby="formulas-title">
    <h2 id="formulas-title" tabindex="-1">Главные формулы и примеры</h2>
    ${formulas.map(([label, expression, example]) => `<div class="formula-item">
      <h3>${escapeHtml(label)}</h3>
      <p class="formula-expression">${algebraText(expression)}</p>
      <p class="formula-example"><strong>Пример.</strong> ${algebraText(example)}</p>
    </div>`).join("")}
  </section>`;
}

function renderLesson(course, data, lesson) {
  const position = data.lessons.indexOf(lesson);
  const previous = data.lessons[position - 1];
  const next = data.lessons[position + 1];
  const total = data.lessons.length;
  const done = countCompleted(course);
  const paragraphText = lesson.formulas ? algebraText : escapeHtml;
  return `
    <div class="breadcrumb"><a href="#">Предметы</a><span aria-hidden="true">/</span><span>${escapeHtml(data.name)}</span>
      ${course === "geography" ? geographyTabs(false, lesson.id) : ""}
    </div>
    <div class="lesson-layout accent-${course}">
      <aside class="sidebar" aria-label="Оглавление">
        <button id="topics-toggle" type="button" aria-controls="topics-panel" aria-expanded="true">
          <span class="toggle-label">Темы предмета</span><span class="toggle-arrow" aria-hidden="true"></span>
        </button>
        <div id="topics-panel">
          <div class="sidebar-header">
            <div class="sidebar-subject"><span class="subject-icon">${icon(data.icon)}</span><strong>${escapeHtml(data.name)}</strong></div>
            <div class="sidebar-progress"><span>Изучено</span><span id="course-count">${done} из ${total}</span></div>
            <progress id="course-progress" aria-label="Прогресс по предмету" value="${done}" max="${total}"></progress>
          </div>
          <div class="topic-search">
            <label for="topic-search">Найти тему</label>
            <div class="search-input">${icon("search")}<input type="search" id="topic-search" placeholder="${course === "geography" ? "Слово или номер" : "Название или номер"}"></div>
          </div>
          <nav class="topic-list" aria-label="Темы предмета">${lessonGroups(course, data, lesson)}
            <p class="empty-search" hidden>По вашему запросу тем нет.</p>
          </nav>
        </div>
      </aside>
      <article class="lesson">
        <header class="lesson-hero">
          <p class="eyebrow">Тема ${position + 1} из ${total}</p>
          <h1 id="lesson-title" tabindex="-1">${escapeHtml(lesson.title)}</h1>
          <p class="exam-question">${escapeHtml(examTitle(course, lesson))}</p>
          <button type="button" class="button button-study" id="study-toggle" aria-pressed="${completed(course, lesson.id)}"></button>
          ${lesson.notes ? '<button type="button" class="geo-jump">К подробному конспекту ↓</button>' : ""}
          ${lesson.formulas ? '<button type="button" id="formula-jump">К формулам и примерам</button>' : ""}
          <p id="storage-status" aria-live="polite"></p>
        </header>
        <div class="lesson-body">
          ${lesson.map ? renderAtlas(lesson.map) : ""}
          ${lesson.study ? renderPhilosophy(lesson) : lesson.sections.map(([title, ...paragraphs]) => `<section class="study-section">
            <h2>${escapeHtml(title)}</h2>
            ${paragraphs.map(paragraph => `<p>${paragraphText(paragraph)}</p>`).join("")}
          </section>`).join("")}
          ${course === "geography" ? renderLectureNotes(lesson) : ""}
          <details class="sources">
            <summary>Источники и чтение</summary>
            <ul>${lesson.sources.map(([label, url]) => url
              ? `<li><a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a></li>`
              : `<li>${escapeHtml(label)}</li>`).join("")}</ul>
          </details>
          ${lesson.quiz?.length ? renderQuiz(lesson) : ""}
          ${lesson.formulas ? renderFormulas(lesson.formulas) : ""}
          <nav class="lesson-pagination" aria-label="Переход между темами">
            ${previous ? `<a href="${route(course, previous.id)}"><span>Предыдущая тема</span><strong>${escapeHtml(previous.title)}</strong></a>` : ""}
            ${next ? `<a class="next-lesson" href="${route(course, next.id)}"><span>Следующая тема</span><strong>${escapeHtml(next.title)}</strong></a>` : ""}
          </nav>
        </div>
      </article>
    </div>`;
}

function bindLesson(course, data, lesson, previousList) {
  if (lesson.study) bindPhilosophy();
  document.querySelector(".geo-jump")?.addEventListener("click", () => {
    const notes = document.querySelector(".geo-notes");
    notes.querySelector("summary").focus({ preventScroll: true });
    notes.scrollIntoView();
  });
  const search = document.querySelector("#topic-search");
  const topicList = document.querySelector(".topic-list");
  const topicsToggle = document.querySelector("#topics-toggle");
  const panel = document.querySelector("#topics-panel");
  let mobileExpanded = false;

  function updatePanel() {
    const expanded = narrowScreen.matches ? mobileExpanded : desktopExpanded;
    panel.hidden = !expanded;
    topicsToggle.setAttribute("aria-expanded", String(expanded));
    topicsToggle.title = expanded ? "Свернуть темы" : "Развернуть темы";
    topicsToggle.setAttribute("aria-label", topicsToggle.title);
    if (expanded) revealSelectedTopic();
  }
  topicsToggle.addEventListener("click", () => {
    if (narrowScreen.matches) mobileExpanded = !mobileExpanded;
    else {
      desktopExpanded = !desktopExpanded;
      try { localStorage.setItem("topics-expanded", String(desktopExpanded)); } catch {}
    }
    updatePanel();
  });
  narrowScreen.onchange = updatePanel;
  const matches = text => text.toLowerCase().replace(/ё/g, "е");

  function filterTopics() {
    const query = matches(search.value.trim());
    const numberOnly = /^\d+$/.test(query);
    let visible = 0;
    for (const group of topicList.querySelectorAll(".topic-group")) {
      let groupCount = 0;
      for (const item of group.querySelectorAll("[data-search]")) {
        item.hidden = numberOnly ? Number(item.dataset.topic) !== Number(query)
          : !matches(item.dataset.search).includes(query) &&
            !(course === "geography" && geographyLesson(Number(item.dataset.topic)).searchText.includes(query)) &&
            !(course === "philosophy" && philosophyStudy[item.dataset.topic].searchText.includes(query));
        if (!item.hidden) groupCount++;
      }
      group.hidden = groupCount === 0;
      visible += groupCount;
    }
    topicList.querySelector(".empty-search").hidden = visible > 0;
  }

  search.addEventListener("input", filterTopics);
  const selectedTopic = topicList.querySelector('[aria-current="page"]');
  if (previousList) {
    search.value = previousList.search;
    filterTopics();
    if (selectedTopic?.closest("[hidden]")) {
      search.value = "";
      filterTopics();
    }
    topicList.scrollTop = previousList.scroll;
  }
  function revealSelectedTopic() {
    if (!selectedTopic || selectedTopic.closest("[hidden]")) return;
    const list = topicList.getBoundingClientRect();
    const active = selectedTopic.getBoundingClientRect();
    if (active.top < list.top || active.bottom > list.bottom) {
      topicList.scrollTop += active.top - list.top - topicList.clientHeight / 3;
    }
  }

  updatePanel();

  const toggle = document.querySelector("#study-toggle");
  function updateToggle() {
    const done = completed(course, lesson.id);
    toggle.setAttribute("aria-pressed", String(done));
    toggle.innerHTML = `${icon("check")} ${done ? "Тема изучена" : "Отметить как изученную"}`;
  }
  toggle.addEventListener("click", () => {
    const status = !completed(course, lesson.id);
    progressFor(course).done[lesson.id] = status;
    const saved = saveProgress();
    updateToggle();
    document.querySelector("[data-status='" + lesson.id + "']").hidden = !status;
    const count = countCompleted(course);
    document.querySelector("#course-count").textContent = `${count} из ${data.lessons.length}`;
    document.querySelector("#course-progress").value = count;
    document.querySelector("#storage-status").textContent = saved ? "" : "Браузер заблокировал сохранение прогресса.";
    updateHeader(false);
  });
  updateToggle();
  if (lesson.quiz?.length) bindQuiz(lesson);
  document.querySelector("#formula-jump")?.addEventListener("click", () => {
    const title = document.querySelector("#formulas-title");
    title.focus({ preventScroll: true });
    title.scrollIntoView({ block: "start" });
  });
  if (lesson.map) bindAtlas(lesson.map);
}

function normalizeQuizAnswer(value) {
  const text = value.normalize("NFC").toLocaleLowerCase("ru").replace(/ё/g, "е")
    .replace(/\u0301/g, "").replace(/[«»„“”"]/g, "").replace(/[‐‑–—]/g, "-")
    .replace(/\s*([,:%‰/])\s*/g, "$1").replace(/\s+/g, " ").trim().replace(/[.!?]+$/, "");
  if (/^[+-]?\d+(?:[,.]\d+)?$/.test(text)) return String(Number(text.replace(",", ".")));
  return text;
}

function bindQuiz(lesson) {
  const step = document.querySelector("#quiz-step");
  let questions, mistakes, position;
  function start(bank, focus) {
    questions = shuffled(bank);
    mistakes = [];
    position = 0;
    showQuestion(focus);
  }

  function showResult() {
    step.innerHTML = `<h3 id="quiz-result" tabindex="-1">Верных ответов — ${questions.length - mistakes.length} из ${questions.length}</h3>
      ${mistakes.length ? '<button type="button" class="button button-primary" id="quiz-errors">Повторить ошибки</button>' : ""}
      <button type="button" class="button button-study" id="quiz-restart">Весь тест заново</button>`;
    step.querySelector("#quiz-result").focus();
    step.querySelector("#quiz-errors")?.addEventListener("click", () => start(mistakes, true));
    step.querySelector("#quiz-restart").addEventListener("click", () => start(lesson.quiz, true));
  }

  function showQuestion(focus) {
    const question = questions[position];
    const [prompt, choices, explanation, mapPoint] = question;
    const typed = !Array.isArray(choices);
    const last = position + 1 === questions.length;
    const answer = typed ? choices.accept[0] : choices[0];
    step.innerHTML = `
      <p class="question-index">Вопрос ${position + 1} из ${questions.length}</p>
      <h3 class="quiz-prompt" id="quiz-prompt" tabindex="-1">${escapeHtml(prompt)}</h3>
      ${mapPoint ? `<canvas class="quiz-map" width="800" height="360" hidden aria-label="Контуры стран вокруг отметки. Координаты приведены под картой." role="img"></canvas>
        <p class="quiz-coordinates">Координаты отметки — ${quizCoordinates(mapPoint)}.</p>` : ""}
      ${typed ? `<form class="quiz-entry">
        <input aria-labelledby="quiz-prompt" placeholder="Ваш ответ" autocomplete="off" required>
        <button class="button button-primary" type="submit">Проверить</button>
        <button class="quiz-reveal" type="button">Не помню</button>
      </form>` : `<div class="quiz-options">${shuffled(choices.keys()).map(index => `
        <button type="button" class="quiz-option" data-choice="${index}">${escapeHtml(choices[index])}</button>`).join("")}</div>`}
      <p class="question-feedback" role="status"></p>
      <button type="button" class="button button-primary quiz-next" hidden>${last ? "Показать результат" : "Следующий вопрос"}</button>`;
    if (mapPoint) {
      drawQuizMap(step.querySelector(".quiz-map"), mapPoint).catch(() => {
        // Coordinates remain available without the map layer.
      });
    }
    if (focus) step.querySelector(".quiz-prompt").focus();
    const next = step.querySelector(".quiz-next");

    function check(correct, revealed = false) {
      if (!next.hidden) return;
      if (!correct) mistakes.push(question);
      const verdict = correct ? "Верно." : (revealed ? `Ответ — «${answer}».` : `Неверно. Правильный ответ — «${answer}».`);
      step.querySelector(".question-feedback").textContent = `${verdict} ${explanation}`;
      next.hidden = false;
      next.focus({ preventScroll: true });
    }

    if (typed) {
      const form = step.querySelector(".quiz-entry");
      const input = form.querySelector("input");
      function finish(revealed) {
        const value = normalizeQuizAnswer(input.value);
        if (!revealed && !value) {
          input.focus();
          return;
        }
        for (const control of form.elements) control.disabled = true;
        check(!revealed && choices.accept.some(item => normalizeQuizAnswer(item) === value), revealed);
      }
      form.addEventListener("submit", event => {
        event.preventDefault();
        finish(false);
      });
      form.querySelector(".quiz-reveal").addEventListener("click", () => finish(true));
    } else {
      const options = step.querySelector(".quiz-options");
      options.addEventListener("click", event => {
        const selected = event.target.closest("[data-choice]");
        if (!selected || selected.disabled) return;
        for (const button of options.children) {
          button.disabled = true;
          if (button.dataset.choice === "0") button.classList.add("option-correct");
          else if (button === selected) button.classList.add("option-incorrect");
        }
        check(selected.dataset.choice === "0");
      });
    }
    next.addEventListener("click", () => {
      if (last) showResult();
      else {
        position++;
        showQuestion(true);
      }
    });
  }
  start(lesson.quiz, false);
}

const narrowScreen = matchMedia("(max-width: 820px)");
let desktopExpanded = true;
try { desktopExpanded = localStorage.getItem("topics-expanded") !== "false"; } catch {}
let activeCourse;

function showRoute({ initial = false } = {}) {
  const hash = location.hash.slice(1);
  if (hash === "main" && main.firstElementChild) {
    main.focus();
    return;
  }
  narrowScreen.onchange = null;
  unbindAtlas();
  const [course, topicId] = hash.split("/");
  const data = Object.hasOwn(courses, course) ? courses[course] : undefined;
  if (!data) {
    if (activeCourse || !main.querySelector(".hero")) main.innerHTML = home();
    activeCourse = undefined;
    document.title = "Сессия — подготовка к экзаменам";
    updateHeader(true);
    if (hash === "subjects") {
      const subjects = document.querySelector("#subjects");
      subjects.focus({ preventScroll: true });
      subjects.scrollIntoView();
    } else if (!initial) {
      window.scrollTo(0, 0);
      main.focus({ preventScroll: true });
    }
    return;
  }

  const previousList = activeCourse === course && document.querySelector(".topic-list")
    ? { search: document.querySelector("#topic-search").value, scroll: document.querySelector(".topic-list").scrollTop }
    : undefined;
  activeCourse = course;
  updateHeader(false);
  if (course === "hindi") {
    showHindi(topicId);
    return;
  }
  if (!data.lessons.length) {
    main.innerHTML = placeholder(course, data);
    document.title = `${data.name} — Сессия`;
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
    return;
  }

  if (course === "geography" && topicId === "theory") {
    showOrganizations(Number(hash.split("/")[2]), progress[course]?.last, initial);
    return;
  }
  const requested = topicId ? Number(topicId) : progress[course]?.last;
  const lesson = data.lessons.find(item => item.id === requested) ?? data.lessons[0];
  if (hash !== `${course}/${lesson.id}`) history.replaceState(null, "", route(course, lesson.id));
  progressFor(course).last = lesson.id;
  saveProgress();
  main.innerHTML = renderLesson(course, data, lesson);
  bindLesson(course, data, lesson, previousList);
  document.title = `${lesson.title} — ${data.name} — Сессия`;
  window.scrollTo(0, 0);
  if (!initial) document.querySelector("#lesson-title").focus({ preventScroll: true });
}

document.querySelector(".skip-link").addEventListener("click", event => {
  event.preventDefault();
  main.focus();
  main.scrollIntoView();
});
window.addEventListener("hashchange", () => showRoute());
showRoute({ initial: true });
