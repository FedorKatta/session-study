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
  const questions = course === "philosophy" ? philosophyExamQuestions : geographyExamQuestions;
  return questions[lesson.id - 1] ?? lesson.title;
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
      <div class="hero-copy">
        <p class="eyebrow">Учебные материалы</p>
        <h1 id="home-title">Подготовка<br>к экзаменам<span class="brand-period">.</span></h1>
        <p>Разбирайте экзаменационные вопросы, проверяйте себя и отмечайте изученные темы.</p>
        <a class="button button-primary" href="#subjects">Выбрать предмет</a>
      </div>
      <div class="hero-art"><img src="assets/study-cover.webp" alt="" width="1200" height="800"></div>
    </section>
    <section class="subjects" id="subjects" aria-labelledby="subjects-title" tabindex="-1">
      <div class="section-title"><h2 id="subjects-title">Предметы</h2><span>${Object.keys(courses).length} дисциплины</span></div>
      <div class="course-grid">${Object.entries(courses).map(([course, data]) => {
        const total = data.lessons.length;
        const done = countCompleted(course);
        const last = data.lessons.find(lesson => lesson.id === progress[course]?.last);
        return `
          <article class="course-card accent-${course}">
            <div class="course-card-top">
              <span class="subject-icon">${icon(data.icon)}</span>
              <span class="course-tag">${total ? lessonCount(total) : escapeHtml(data.status)}</span>
            </div>
            <h3>${escapeHtml(data.name)}</h3>
            <p>${escapeHtml(data.description)}</p>
            <div class="card-bottom">
              ${total ? `<div class="card-progress"><progress value="${done}" max="${total}" aria-label="Прогресс по предмету"></progress><span>${done} / ${total}</span></div>` : ""}
              <a class="button button-card" href="${route(course, last?.id)}" aria-label="${last ? "Продолжить" : "Открыть предмет"} — ${escapeHtml(data.name)}">${last ? "Продолжить" : "Открыть предмет"}</a>
            </div>
          </article>`;
      }).join("")}</div>
    </section>`;
}

function placeholder(course, data) {
  return `
    <div class="breadcrumb"><a href="#">Предметы</a><span aria-hidden="true">/</span><span>${escapeHtml(data.name)}</span></div>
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

function optionOrder(lessonId, questionIndex, length) {
  const indices = Array.from({ length }, (_, index) => index);
  let seed = lessonId * 667 + questionIndex * 823;
  for (let index = length - 1; index > 0; index--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const other = seed % (index + 1);
    [indices[index], indices[other]] = [indices[other], indices[index]];
  }
  return indices;
}

function renderQuiz(lesson) {
  return `
    <section class="quiz" aria-labelledby="quiz-title">
      <div class="quiz-heading">
        <span class="subject-icon">${icon("check")}</span>
        <div><h2 id="quiz-title">Проверьте себя</h2><p>Выберите по одному ответу. После проверки появится разбор.</p></div>
      </div>
      <form id="quiz-form">
        ${lesson.quiz.map(([prompt, choices], index) => `
          <fieldset class="quiz-question" data-question="${index}">
            <legend><span class="question-index">${index + 1}.</span> ${escapeHtml(prompt)}</legend>
            ${optionOrder(lesson.id, index, choices.length).map(choice => `
              <label class="quiz-option">
                <input type="radio" name="question-${index}" value="${choice}" required>
                <span>${escapeHtml(choices[choice])}</span>
              </label>`).join("")}
            <p class="question-feedback" hidden></p>
          </fieldset>`).join("")}
        <div class="quiz-actions">
          <button type="submit" class="button button-primary">Проверить ответы</button>
          <button type="reset" class="button button-quiet" hidden>Пройти ещё раз</button>
          <p id="quiz-result" tabindex="-1" aria-live="polite"></p>
        </div>
      </form>
      <div class="oral">
        <h3>Устный ответ</h3>
        <p>${escapeHtml(lesson.oral[0])}</p>
        <details><summary>Показать план ответа</summary><p>${escapeHtml(lesson.oral[1])}</p></details>
      </div>
    </section>`;
}

function renderLesson(course, data, lesson) {
  const position = data.lessons.indexOf(lesson);
  const previous = data.lessons[position - 1];
  const next = data.lessons[position + 1];
  const total = data.lessons.length;
  const done = countCompleted(course);
  return `
    <div class="breadcrumb"><a href="#">Предметы</a><span aria-hidden="true">/</span><span>${escapeHtml(data.name)}</span></div>
    <div class="lesson-layout accent-${course}">
      <aside class="sidebar" aria-label="Оглавление">
        <div class="sidebar-header">
          <div class="sidebar-subject"><span class="subject-icon">${icon(data.icon)}</span><strong>${escapeHtml(data.name)}</strong></div>
          <div class="sidebar-progress"><span>Изучено</span><span id="course-count">${done} из ${total}</span></div>
          <progress id="course-progress" aria-label="Прогресс по предмету" value="${done}" max="${total}"></progress>
        </div>
        <details class="topic-drawer" open>
          <summary>Темы предмета</summary>
          <div class="topic-search">
            <label for="topic-search">Найти тему</label>
            <div class="search-input">${icon("search")}<input type="search" id="topic-search" placeholder="Название или номер"></div>
          </div>
          <nav class="topic-list" aria-label="Темы предмета">${lessonGroups(course, data, lesson)}
            <p class="empty-search" hidden>По вашему запросу тем нет.</p>
          </nav>
        </details>
      </aside>
      <article class="lesson">
        <header class="lesson-hero">
          <p class="eyebrow">Тема ${position + 1} из ${total}</p>
          <h1 id="lesson-title" tabindex="-1">${escapeHtml(lesson.title)}</h1>
          <p class="exam-question">${escapeHtml(examTitle(course, lesson))}</p>
          <button type="button" class="button button-study" id="study-toggle" aria-pressed="${completed(course, lesson.id)}"></button>
          <p id="storage-status" aria-live="polite"></p>
        </header>
        <div class="lesson-body">
          ${lesson.map ? renderAtlas(lesson.map) : ""}
          ${lesson.sections.map(([title, ...paragraphs]) => `<section class="study-section">
            <h2>${escapeHtml(title)}</h2>
            ${paragraphs.map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join("")}
          </section>`).join("")}
          <details class="sources">
            <summary>Источники и чтение</summary>
            <ul>${lesson.sources.map(([label, url]) => url
              ? `<li><a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a></li>`
              : `<li>${escapeHtml(label)}</li>`).join("")}</ul>
          </details>
          ${renderQuiz(lesson)}
          <nav class="lesson-pagination" aria-label="Переход между темами">
            ${previous ? `<a href="${route(course, previous.id)}"><span>Предыдущая тема</span><strong>${escapeHtml(previous.title)}</strong></a>` : ""}
            ${next ? `<a class="next-lesson" href="${route(course, next.id)}"><span>Следующая тема</span><strong>${escapeHtml(next.title)}</strong></a>` : ""}
          </nav>
        </div>
      </article>
    </div>`;
}

function bindLesson(course, data, lesson, previousList) {
  const search = document.querySelector("#topic-search");
  const topicList = document.querySelector(".topic-list");
  const drawer = document.querySelector(".topic-drawer");
  const mobile = matchMedia("(max-width: 820px)");
  drawer.open = !mobile.matches;
  const matches = text => text.toLowerCase().replace(/ё/g, "е");

  function filterTopics() {
    const query = matches(search.value.trim());
    const numberOnly = /^\d+$/.test(query);
    let visible = 0;
    for (const group of topicList.querySelectorAll(".topic-group")) {
      let groupCount = 0;
      for (const item of group.querySelectorAll("[data-search]")) {
        item.hidden = numberOnly ? Number(item.dataset.topic) !== Number(query)
          : !matches(item.dataset.search).includes(query);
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
  if (drawer.open && selectedTopic && !selectedTopic.closest("[hidden]")) {
    const list = topicList.getBoundingClientRect();
    const active = selectedTopic.getBoundingClientRect();
    if (active.top < list.top || active.bottom > list.bottom) {
      topicList.scrollTop += active.top - list.top - topicList.clientHeight / 3;
    }
  }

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
  bindQuiz(lesson);
  if (lesson.map) bindAtlas(lesson.map);
}

function bindQuiz(lesson) {
  const form = document.querySelector("#quiz-form");
  const result = document.querySelector("#quiz-result");
  const fields = [...form.querySelectorAll("fieldset")];
  const submit = form.querySelector('[type="submit"]');
  const reset = form.querySelector('[type="reset"]');

  form.addEventListener("submit", event => {
    event.preventDefault();
    if (submit.hidden) return;
    let score = 0;
    fields.forEach((field, index) => {
      const selected = field.querySelector("input:checked");
      const correct = selected.value === "0";
      if (correct) score++;
      for (const input of field.querySelectorAll("input")) {
        input.closest("label").classList.toggle("option-correct", input.value === "0");
        input.closest("label").classList.toggle("option-incorrect", input.checked && !correct);
        input.disabled = true;
      }
      const feedback = field.querySelector(".question-feedback");
      const [, choices, explanation] = lesson.quiz[index];
      feedback.textContent = correct ? `Верно. ${explanation}` : `Правильный ответ — «${choices[0]}». ${explanation}`;
      feedback.hidden = false;
    });
    result.textContent = `Результат — ${score} из ${fields.length}.`;
    submit.hidden = true;
    reset.hidden = false;
    result.focus();
  });

  form.addEventListener("reset", () => {
    for (const field of fields) {
      for (const input of field.querySelectorAll("input")) {
        input.disabled = false;
        input.closest("label").classList.remove("option-correct", "option-incorrect");
      }
      field.querySelector(".question-feedback").hidden = true;
    }
    result.textContent = "";
    submit.hidden = false;
    reset.hidden = true;
    fields[0].querySelector("input").focus();
  });
}

let activeCourse;

function showRoute({ initial = false } = {}) {
  const hash = location.hash.slice(1);
  if (hash === "main" && main.firstElementChild) {
    main.focus();
    return;
  }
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
  if (!data.lessons.length) {
    main.innerHTML = placeholder(course, data);
    document.title = `${data.name} — Сессия`;
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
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
