const geographySources = {
  america: ["Лекция «Латинская Америка», включая Южную Америку и раздел об Океании"],
  politics: ["Лекция по социально-экономической географии от 10.09.2026"],
  politicsSeminar: ["Семинар от 12.09.2026 — подготовка к ответам по политической карте"],
  resources: ["Лекция по социально-экономической географии от 24.09.2026"],
  resourcesSeminar: ["Практикум «Природные ресурсы № 2»"],
  population: ["Лекция по социально-экономической географии от 08.10.2026"],
  populationSeminar: ["Практикум № 3 «Население» от 10.10.2026"],
  europe: ["Лекция «Зарубежная Европа» от 22.10.2026"],
  asiaMapSeminar: ["Семинар от 24.10.2026 — проливы, острова и организации Азии"],
  asia: ["Лекция по социально-экономической географии от 05.11.2026"],
  southeastAsia: ["Семинар от 07.11.2026 — показатели населения ЮВА"],
  africa: ["Конспект «Африка южнее Сахары» со схемами лекции"],
  usa: ["Лекция о США от 19.11.2026 со схемой макрорегионов"],
  m49: ["ООН — статистическое районирование M49", "https://unstats.un.org/unsd/methodology/m49/"],
  populationUn: ["ООН — World Population Prospects 2024", "https://population.un.org/wpp/"],
  water: ["ФАО — AQUASTAT", "https://www.fao.org/aquastat/en/"],
  land: ["ФАО — FAOSTAT", "https://www.fao.org/faostat/en/#data/RL"],
  worldBank: ["Всемирный банк — World Development Indicators", "https://databank.worldbank.org/source/world-development-indicators"],
  un: ["ООН — государства-члены", "https://www.un.org/en/about-us/member-states"],
};

function addGeography(lessons) {
  addLessons("geography", lessons.map(([id, title, sections, sources, quiz, oral, map]) => [
    id, title, sections, sources.map(source => typeof source === "string" ? geographySources[source] : source),
    quiz, oral, map,
  ]));
}
