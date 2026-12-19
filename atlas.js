"use strict";

const atlasViews = {
  world: ["Весь мир", -180, 180, -60, 83],
  europe: ["Европа", -26, 48, 32, 73],
  northern: ["Северная Атлантика", -165, 47, 21, 86],
  eurasia: ["Европа и Азия", -25, 190, 11, 84],
  central: ["Центральная Азия", 42, 94, 31, 57],
  east: ["Восточная Азия", 73, 153, 13, 57],
  south: ["Южная Азия", 57, 101, 0, 40],
  southeast: ["Юго-Восточная Азия", 92, 143, -13, 31],
  mena: ["Средний Восток и Северная Африка", -20, 66, 3, 45],
  arabLeague: ["Север Африки, Аравия и Коморы", -20, 64, -16, 40],
  gulf: ["Персидский залив", 43, 61, 21, 34],
  africa: ["Африка", -29, 66, -38, 39],
  zambia: ["Замбия и соседи", 13, 42, -27, -2],
  americas: ["Северная и Южная Америка", -133, -29, -57, 78],
  centralAmerica: ["Средняя Америка и Карибы", -120, -58, 5, 33],
  southAmerica: ["Южная Америка", -86, -31, -57, 14],
  pacific: ["Тихоокеанский регион", 95, 301, -51, 65],
};

let atlasDataset;
let atlasObserver;
let atlasDrawVersion = 0;

function unbindAtlas() {
  atlasObserver?.disconnect();
  atlasObserver = undefined;
  atlasDrawVersion++;
}

function loadAtlasDataset() {
  if (!atlasDataset) {
    atlasDataset = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "assets/atlas-shapes.js";
      script.onload = () => resolve(atlasShapes);
      script.onerror = () => {
        script.remove();
        reject(new Error("Map data unavailable"));
      };
      document.head.append(script);
    }).catch(error => {
      atlasDataset = undefined;
      throw error;
    });
  }
  return atlasDataset;
}

function quizPoint(code) {
  return atlasPlaces[code]?.slice(2, 4) ?? straits[code].slice(1, 3);
}

function quizCoordinates(code) {
  const [lon, lat] = quizPoint(code);
  const format = value => Math.abs(value).toLocaleString("ru", { maximumFractionDigits: 1 });
  return `${format(lat)}° ${lat < 0 ? "ю. ш." : "с. ш."}, ${format(lon)}° ${lon < 0 ? "з. д." : "в. д."}`;
}

async function drawQuizMap(canvas, code) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const shapes = await loadAtlasDataset();
  if (!canvas.isConnected) return;
  const [lon, lat] = quizPoint(code);
  const { width, height } = canvas;
  const scaleY = height / 35;
  const scaleX = scaleY * Math.cos(lat * Math.PI / 180);
  const halfSpan = width / (2 * scaleX);
  ctx.fillStyle = "#dcebe8";
  ctx.fillRect(0, 0, width, height);
  ctx.lineWidth = 1.15;
  for (const [country, rings, bounds] of prepareAtlasShapes(shapes)) {
    if (bounds[2] > lat + 18 || bounds[3] < lat - 18) continue;
    for (const shift of [-360, 0, 360]) {
      if (bounds[0] + shift > lon + halfSpan || bounds[1] + shift < lon - halfSpan) continue;
      ctx.beginPath();
      for (const ring of rings) {
        ring.forEach(([x, y], i) => {
          const px = width / 2 + (x + shift - lon) * scaleX;
          const py = height / 2 - (y - lat) * scaleY;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.closePath();
      }
      ctx.fillStyle = country === code ? "#a5c4af" : "#fcf9eb";
      ctx.fill("evenodd");
      ctx.strokeStyle = "#849586";
      ctx.stroke();
    }
  }
  ctx.beginPath();
  ctx.arc(width / 2, height / 2, 6, 0, 2 * Math.PI);
  ctx.fillStyle = "#823b2f";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "white";
  ctx.stroke();
  canvas.hidden = false;
}

function renderAtlas({ places, view, markers, theory, labels = {} }) {
  const taggedPlaces = places.map(code => [code, atlasPlaces[code]]);
  const placesTable = theory ? `<div class="member-list">${places.map(code =>
    `<button type="button" class="atlas-locate" data-locate="${code}">${escapeHtml(labels[code] || atlasName(code))}</button>`
  ).join("")}</div>` : taggedPlaces.length ? `
    <div class="table-wrap" tabindex="0" role="region" aria-label="Справочная таблица по объектам">
      <table class="atlas-table">
        <caption>Список объектов и справочные сведения</caption>
        <thead><tr><th>Объект</th><th>Справочный подрегион</th><th>ФП и АТУ</th><th>Членство по темам курса</th></tr></thead>
        <tbody>${taggedPlaces.map(([code, [name, region]]) => {
          const [form, division] = atlasCountryInfo(code);
          const memberships = Object.entries(atlasGroups).filter(([, members]) => members.includes(code)).map(([key]) => key);
          return `<tr><th scope="row"><button type="button" class="atlas-locate" data-locate="${code}">${escapeHtml(name)}</button></th>
            <td>${escapeHtml(atlasRegions[region] ?? region)}</td><td>${escapeHtml(form)}<br>${escapeHtml(division)}</td>
            <td>${escapeHtml(memberships.join(", ") || "—")}</td></tr>`;
        }).join("")}</tbody>
      </table>
    </div>` : "";
  const markersList = markers.length ? `<ul class="atlas-markers">
    ${markers.map(code => `<li><button type="button" class="atlas-locate" data-locate="${code}">${escapeHtml(straits[code][0])}</button><span>${escapeHtml(straits[code][3])}</span></li>`).join("")}
    </ul>` : "";
  return `
    <section class="atlas" aria-labelledby="atlas-heading">
      <div class="atlas-heading">
        <h2 id="atlas-heading">${theory ? "Участники на карте" : "Контурная карта"}</h2>
        <label for="atlas-view">Область карты</label>
        <select id="atlas-view">${Object.entries(atlasViews).map(([key, [title]]) =>
          `<option value="${key}" ${key === view ? "selected" : ""}>${escapeHtml(title)}</option>`).join("")}</select>
        <button type="button" class="atlas-locate atlas-reset" hidden>Вернуть обзор</button>
      </div>
      <canvas class="atlas-canvas" width="720" height="360" aria-label="Контуры стран. Список объектов доступен в ответе ниже.">Контурная карта и список ответов приведены в этой теме.</canvas>
      <p class="atlas-status" aria-live="polite"></p>
      ${theory ? "" : `<label class="atlas-highlight"><input type="checkbox" checked autocomplete="off"> Подсветить объекты билета</label>`}
      <details class="atlas-answer" ${theory ? "open" : ""}><summary>${theory ? "Список и подсветка участников · " + places.length : "Список объектов и пояснения"}</summary>
        <p>Выберите название в списке, чтобы выделить объект.</p>
        ${markersList}${placesTable}
      </details>
      <p class="atlas-credit">Контуры <a href="https://www.naturalearthdata.com/about/terms-of-use/" target="_blank" rel="noopener noreferrer">Natural Earth</a>. Статусы спорных территорий указаны в разборе.</p>
    </section>`;
}

function bindAtlas({ places, markers, theory, labels = {} }) {
  const version = atlasDrawVersion;
  const canvas = document.querySelector(".atlas-canvas");
  const context = canvas.getContext("2d");
  const view = document.querySelector("#atlas-view");
  const reset = document.querySelector(".atlas-reset");
  const answer = document.querySelector(".atlas-answer");
  const highlight = document.querySelector(".atlas-highlight input");
  const status = document.querySelector(".atlas-status");
  const answerCountries = new Set(places);
  let selected = "";
  let units = [];
  let projected = [];
  let pointTargets = [];
  let focusedExtent;

  if (!context) {
    status.textContent = "Откройте список ответа под картой.";
    return;
  }

  function draw() {
    const showAnswer = theory ? answer.open : highlight.checked;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height || !canvas.isConnected) return;
    const density = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * density;
    canvas.height = height * density;
    context.setTransform(density, 0, 0, density, 0, 0);
    context.clearRect(0, 0, width, height);
    const [, west, east, south, north] = focusedExtent ?? atlasViews[view.value];
    const middle = (east + west) / 2;
    const longitudeScale = Math.max(.56, Math.cos(((north + south) / 2) * Math.PI / 180));
    const scale = Math.min((width - 16) / ((east - west) * longitudeScale), (height - 16) / (north - south));
    const project = ([longitude, latitude]) => [
      width / 2 + (longitude - middle) * scale * longitudeScale,
      height / 2 + ((north + south) / 2 - latitude) * scale,
    ];
    const shownLongitude = longitude => middle + ((longitude - middle + 540) % 360) - 180;
    const clip = [west - 18, east + 18, south - 15, north + 15];
    projected = [];
    pointTargets = [];

    if (south < 0 && north > 0) {
      const [, y] = project([0, 0]);
      context.strokeStyle = "#bfdfd9";
      context.setLineDash([5, 4]);
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(width, y);
      context.stroke();
      context.setLineDash([]);
    }

    const largeShapes = new Set();
    for (const [code, rings, bbox] of units) {
      if (bbox[3] < clip[2] || bbox[2] > clip[3]) continue;
      for (const shift of [-360, 0, 360]) {
        if (bbox[1] + shift < clip[0] || bbox[0] + shift > clip[1]) continue;
        const path = new Path2D();
        for (const ring of rings) {
          ring.forEach(([longitude, latitude], index) => {
            const [x, y] = project([longitude + shift, latitude]);
            if (index === 0) path.moveTo(x, y);
            else path.lineTo(x, y);
          });
          path.closePath();
        }
        const highlighted = showAnswer && answerCountries.has(code);
        if (highlighted && Math.max((bbox[1] - bbox[0]) * longitudeScale, bbox[3] - bbox[2]) * scale >= 8) {
          largeShapes.add(code);
        }
        context.fillStyle = code === selected ? "#115348" : highlighted ? "#44af91" : "#f7f8ed";
        context.strokeStyle = code === selected ? "#073c33" : highlighted ? "#186652" : "#9baea6";
        context.lineWidth = code === selected ? 1.1 : highlighted ? .9 : .55;
        context.fill(path, "evenodd");
        context.stroke(path);
        projected.push([code, path]);
      }
    }

    const activePoints = showAnswer ? markers : [];
    const smallAreas = showAnswer ? places.filter(code => theory || !largeShapes.has(code)) : [];
    const visiblePoints = [...new Set([...activePoints, ...smallAreas, ...(selected ? [selected] : [])])];
    for (const code of visiblePoints) {
      const location = atlasPlaces[code] ? atlasPlaces[code].slice(2) : straits[code].slice(1, 3);
      const [x, y] = project([shownLongitude(location[0]), location[1]]);
      if (x < 0 || x > width || y < 0 || y > height) continue;
      context.beginPath();
      context.arc(x, y, code === selected ? 5 : 3.5, 0, Math.PI * 2);
      context.fillStyle = code === selected ? "#bc4725" : "#14624d";
      context.strokeStyle = "#fff";
      context.lineWidth = 1.3;
      context.fill();
      context.stroke();
      pointTargets.push([code, x, y]);
    }
  }

  function select(code, center = false) {
    selected = code;
    if (center) {
      const [lon, lat] = atlasPlaces[code] ? atlasPlaces[code].slice(2) : straits[code].slice(1, 3);
      focusedExtent = ["", lon - 22, lon + 22, lat - 15, lat + 15];
      reset.hidden = false;
    }
    const detail = theory ? (answerCountries.has(code) ? "В списке участников" : "Вне списка участников")
      : straits[code]?.[3] ?? (answerCountries.has(code) ? "Есть в ответе к теме" : "");
    status.textContent = [labels[code] || atlasName(code), detail].filter(Boolean).join(" · ");
    draw();
  }

  function resetView() {
    selected = "";
    focusedExtent = undefined;
    status.textContent = "";
    reset.hidden = true;
    draw();
  }
  view.addEventListener("change", resetView);
  reset.addEventListener("click", () => {
    resetView();
    view.focus();
  });
  highlight?.addEventListener("change", resetView);
  if (theory) answer.addEventListener("toggle", () => {
    if (answer.open) draw();
    else resetView();
  });
  answer.addEventListener("click", event => {
    const button = event.target.closest("[data-locate]");
    if (button) {
      select(button.dataset.locate, true);
      canvas.scrollIntoView({ block: "nearest" });
    }
  });
  canvas.addEventListener("click", event => {
    if (!units.length) return;
    const { left, top } = canvas.getBoundingClientRect();
    const x = event.clientX - left;
    const y = event.clientY - top;
    const distance = ([, px, py]) => Math.hypot(x - px, y - py);
    const point = pointTargets.filter(p => distance(p) < 8).sort((a, b) => distance(a) - distance(b))[0];
    if (point) {
      select(point[0]);
      return;
    }
    const density = Math.min(window.devicePixelRatio || 1, 2);
    const chosen = projected.findLast(([code, path]) => atlasPlaces[code] &&
      context.isPointInPath(path, x * density, y * density, "evenodd"));
    if (chosen) select(chosen[0]);
  });
  loadAtlasDataset().then(shapes => {
    if (version !== atlasDrawVersion || !canvas.isConnected) return;
    units = prepareAtlasShapes(shapes);
    atlasObserver = new ResizeObserver(draw);
    atlasObserver.observe(canvas);
    draw();
  }).catch(() => {
    if (canvas.isConnected) status.textContent = "Карта недоступна. Список ответа можно открыть ниже.";
  });
}

let preparedAtlas;

function prepareAtlasShapes(shapes) {
  if (preparedAtlas) return preparedAtlas;
  preparedAtlas = shapes.map(([code, rings]) => {
    const bounds = [180, -180, 90, -90];
    for (const ring of rings) {
      for (const [lon, lat] of ring) {
        bounds[0] = Math.min(bounds[0], lon);
        bounds[1] = Math.max(bounds[1], lon);
        bounds[2] = Math.min(bounds[2], lat);
        bounds[3] = Math.max(bounds[3], lat);
      }
    }
    return [code, rings, bounds];
  });
  return preparedAtlas;
}
