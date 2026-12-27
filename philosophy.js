for (const lesson of courses.philosophy.lessons) {
  const study = philosophyStudy[lesson.id];
  lesson.study = study;
  study.searchText = [...study.rows.flat(), ...study.cards.flat(), study.lead]
    .join(" ").toLowerCase().replace(/ё/g, "е");
  lesson.quiz.push([study.question, { accept: study.answers }, study.feedback]);
}

const philosophyModes = { notes: "Конспект", review: "Повторение", speech: "Устный ответ" };
let philosophyMode = "notes";

function renderPhilosophy(lesson) {
  const { lead, columns, rows, analysis, example, conclusion, recap, cards } = lesson.study;
  const terms = cards.map(([term]) => term.toLowerCase());
  const pattern = terms.map(term => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  const matcher = new RegExp(`(?<![\\p{L}])(${pattern})(?![\\p{L}])`, "giu");
  function highlight(text) {
    const parts = text.split(matcher);
    return parts.map((part, i) => i % 2 ? `<strong>${escapeHtml(part)}</strong>` : escapeHtml(part)).join("");
  }
  const paragraphs = texts => texts.map(text => `<p>${highlight(text)}</p>`).join("");
  const speech = [...lesson.sections.flatMap(section => section.slice(1)), analysis, example, conclusion];
  const modes = Object.entries(philosophyModes).map(([id, title]) =>
    `<button type="button" aria-controls="ph-${id}" data-mode="${id}" aria-pressed="${philosophyMode === id}">${title}</button>`).join("");
  const panel = id => `id="ph-${id}" data-panel="${id}" ${philosophyMode === id ? "" : "hidden"}`;
  return `<div class="ph-study">
    <div class="ph-modes" role="group" aria-label="Режим изучения">${modes}</div>
    <div class="ph-lead">${paragraphs([lead])}</div>
    <div ${panel("notes")}>
      ${lesson.sections.map(([title, ...texts]) =>
        `<section class="study-section"><h2>${escapeHtml(title)}</h2>${paragraphs(texts)}</section>`).join("")}
      <section class="study-section">
        <h2>${lesson.id === 1 ? "Периодизация европейской философии" : escapeHtml(columns[1])}</h2>
        <table class="ph-table">
          <thead><tr><th scope="col">${escapeHtml(columns[0])}</th><th scope="col">${lesson.id === 1 ? escapeHtml(columns[1]) : "Основные положения"}</th></tr></thead>
          <tbody>${rows.map(([name, text]) => `<tr><th scope="row">${escapeHtml(name)}</th><td>${highlight(text)}</td></tr>`).join("")}</tbody>
        </table>
      </section>
      <section class="study-section ph-example"><h2>Разбор примера</h2>${paragraphs([example])}</section>
      <section class="study-section"><h2>Главный вывод</h2>${paragraphs([conclusion])}</section>
    </div>
    <section ${panel("review")} class="study-section">
      <h2>Что запомнить</h2>
      <ol class="ph-recap">${[...recap, conclusion].map(t => `<li>${highlight(t)}</li>`).join("")}</ol>
    </section>
    <section ${panel("speech")} class="study-section ph-speech" aria-label="Устный ответ">
      ${paragraphs(speech)}
    </section>
    <section class="study-section ph-terms" ${philosophyMode === "speech" ? "hidden" : ""}>
      <h2>Ключевые понятия</h2>
      <div class="ph-card-tools"><span>Вспомните определение и откройте карточку.</span>
        <button type="button">Раскрыть все</button></div>
      <div class="ph-cards">${cards.map(([term, definition]) =>
        `<details><summary>${escapeHtml(term)}</summary><div>${escapeHtml(definition)}</div></details>`).join("")}</div>
    </section>
  </div>`;
}

function bindPhilosophy() {
  const root = document.querySelector(".ph-study");
  const cards = [...root.querySelectorAll("details")];
  const toggle = root.querySelector(".ph-card-tools button");
  const update = () => {
    toggle.textContent = cards.every(card => card.open) ? "Свернуть все" : "Раскрыть все";
  };
  cards.forEach(card => card.addEventListener("toggle", update));
  toggle.addEventListener("click", () => {
    const open = !cards.every(card => card.open);
    cards.forEach(card => { card.open = open; });
    update();
  });
  const buttons = root.querySelectorAll("[data-mode]");
  buttons.forEach(button => button.addEventListener("click", () => {
    if (philosophyMode === button.dataset.mode) return;
    philosophyMode = button.dataset.mode;
    buttons.forEach(item => item.setAttribute("aria-pressed", String(item === button)));
    root.querySelectorAll("[data-panel]").forEach(panel => {
      panel.hidden = panel.dataset.panel !== philosophyMode;
    });
    root.querySelector(".ph-terms").hidden = philosophyMode === "speech";
    if (philosophyMode === "review") cards.forEach(card => { card.open = false; });
  }));
}
