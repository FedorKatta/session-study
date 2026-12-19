function codes(list) {
  return list.split(" ");
}

const atlasRegions = {
  "Northern Europe": "Северная Европа", "Western Europe": "Западная Европа",
  "Eastern Europe": "Восточная Европа", "Southern Europe": "Южная Европа",
  "Central Asia": "Центральная Азия", "Eastern Asia": "Восточная Азия",
  "Western Asia": "Западная Азия", "Southern Asia": "Южная Азия", "South-Eastern Asia": "Юго-Восточная Азия",
  "Northern Africa": "Северная Африка", "Western Africa": "Западная Африка",
  "Central Africa": "Центральная Африка", "Middle Africa": "Центральная Африка",
  "Eastern Africa": "Восточная Африка", "Southern Africa": "Южная Африка",
  "Northern America": "Северная Америка", "Central America": "Центральная Америка",
  "Caribbean": "Карибский бассейн", "South America": "Южная Америка",
  "Australia and New Zealand": "Австралия и Новая Зеландия", "Micronesia": "Микронезия",
  "Melanesia": "Меланезия", "Polynesia": "Полинезия", "Seven seas (open ocean)": "Острова открытого океана",
};

const westEurope = codes("DNK ISL NOR FIN SWE AUT BEL GBR DEU IRL LIE LUX NLD FRA CHE AND VAT GRC ESP ITA MLT MCO PRT SMR");
const centralEastEurope = codes("EST LVA LTU POL CZE SVK HUN ROU BGR SRB MNE SVN HRV BIH MKD ALB");
const eastAsia = codes("CHN JPN MNG PRK KOR");
const southAsiaCourse = codes("IND PAK NPL BGD LKA BTN MDV");
const centralAsia = codes("KAZ KGZ TJK TKM UZB");
const mena = codes("DZA BHR DJI EGY IRN IRQ ISR JOR KWT LBN LBY MRT MAR OMN PSE QAT SAU SDN SYR TUN TUR ARE YEM");
const africaSouth = codes("AGO BEN BWA BFA BDI CPV CMR CAF TCD COM COG COD CIV DJI GNQ ERI SWZ ETH GAB GMB GHA GIN GNB KEN LSO LBR MDG MWI MLI MRT MUS MOZ NAM NER NGA RWA STP SEN SYC SLE SOM ZAF SSD TZA TGO UGA ZMB ZWE");
const oceania = codes("AUS NZL FJI PNG SLB VUT FSM KIR MHL NRU PLW WSM TON TUV");
const americanStates = codes("CAN USA MEX BLZ GTM HND SLV NIC CRI PAN BHS CUB HTI DOM JAM ATG BRB DMA GRD KNA LCA VCT TTO ARG BOL BRA CHL COL ECU GUY PRY PER SUR URY VEN");

const atlasGroups = {
  "ССМК": codes("USA MEX CAN"),
  "ЕС": codes("AUT BEL BGR HRV CYP CZE DNK EST FIN FRA DEU GRC HUN IRL ITA LVA LTU LUX MLT NLD POL PRT ROU SVK SVN ESP SWE"),
  "НАТО": codes("ALB BEL BGR CAN HRV CZE DNK EST FIN FRA DEU GRC HUN ISL ITA LVA LTU LUX MNE NLD MKD NOR POL PRT ROU SVK SVN ESP SWE TUR GBR USA"),
  "СНГ": codes("AZE ARM BLR KAZ KGZ MDA RUS TJK UZB"),
  "ЕАЭС": codes("ARM BLR KAZ KGZ RUS"),
  "ЗСТ СНГ": codes("ARM BLR KAZ KGZ MDA RUS TJK UKR UZB"),
  "ШОС": codes("BLR IND IRN KAZ CHN KGZ PAK RUS TJK UZB"),
  "БРИКС": codes("BRA RUS IND CHN ZAF EGY ETH IRN IDN SAU ARE"),
  "АСЕАН": codes("BRN KHM IDN LAO MYS MMR PHL SGP THA TLS VNM"),
  "АТЭС": codes("AUS BRN CAN CHL CHN HKG IDN JPN KOR MYS MEX NZL PNG PER PHL RUS SGP TWN THA USA VNM"),
  "ОПЕК": codes("DZA COG GNQ GAB IRN IRQ KWT LBY NGA SAU VEN"),
  "ЛАГ": codes("DZA BHR COM DJI EGY IRQ JOR KWT LBN LBY MRT MAR OMN PSE QAT SAU SOM SDN SYR TUN ARE YEM"),
  "СААРК": ["AFG", ...southAsiaCourse],
  "ОАГ": americanStates.filter(code => code !== "NIC"),
  "АС": [...africaSouth, ...codes("DZA EGY LBY MAR SDN TUN ESH")],
  "ЛАИ": codes("ARG BOL BRA CHL COL CUB ECU MEX PAN PRY PER URY VEN"),
  "МЕРКОСУР": codes("ARG BOL BRA PRY URY"),
  "ССАГПЗ": codes("BHR KWT OMN QAT SAU ARE"),
  "ВРЭП": codes("AUS BRN KHM CHN IDN JPN KOR LAO MYS MMR NZL PHL SGP THA VNM"),
  "ОДКБ": codes("ARM BLR KAZ KGZ RUS TJK"),
  "G20": codes("ARG AUS BRA CAN CHN FRA DEU IND IDN ITA JPN MEX RUS SAU ZAF KOR TUR GBR USA"),
  "САДК": codes("AGO BWA COM COD SWZ LSO MDG MWI MUS MOZ NAM SYC ZAF TZA ZMB ZWE"),
  "Восточноафриканское сообщество": codes("BDI COD KEN RWA SOM SSD TZA UGA"),
  "СЕЛАК": americanStates.filter(code => code !== "CAN" && code !== "USA"),
  "КАРИКОМ": codes("ATG BHS BRB BLZ DMA GRD GUY HTI JAM MSR KNA LCA VCT SUR TTO"),
  "Форум тихоокеанских островов": [...oceania, ...codes("COK NIU NCL PYF")],
};

const absoluteMonarchies = codes("SAU OMN QAT BRN SWZ VAT");
const limitedMonarchies = codes("GBR NOR SWE DNK NLD BEL LUX ESP AND LIE MCO JPN THA KHM MYS BTN JOR MAR BHR KWT LSO TON CAN AUS NZL PNG SLB TUV ATG BHS BLZ GRD JAM KNA LCA VCT");
const federations = codes("ARG AUS AUT BEL BIH BRA CAN CHE COM DEU ETH FSM IND IRQ KNA MEX MYS NPL NGA PAK RUS SOM ARE USA VEN");
const socialistRepublics = codes("CHN CUB LAO PRK VNM");
const statusDetails = {
  AFG: ["Де-факто исламский эмират", "Провинции"],
  ARE: ["Федерация наследственных эмиратов", "Федерация"],
  BIH: ["Республика с коллективным президиумом", "Сложное устройство двух энтитетов и округа Брчко"],
  CHE: ["Федеративная республика", "Федерация, несмотря на историческое название «Конфедерация»"],
  COK: ["Самоуправляющееся государство в свободной ассоциации с Новой Зеландией", "Островное устройство"],
  CYN: ["Самопровозглашённая республика", "Север острова Кипр"],
  ESH: ["Спорная несамоуправляющаяся территория по перечню ООН", "САДР — член Африканского союза"],
  HKG: ["Специальный административный район КНР", "Участник АТЭС как отдельная экономика"],
  KOS: ["Частично признанная республика", "Унитарное устройство"],
  LBY: ["Республика с конкурирующими властями", "Переходное устройство"],
  MAC: ["Специальный административный район КНР", "Специальный статус"],
  MMR: ["Республика, значительная роль военных", "Регионы, штаты и территории с особым статусом"],
  NIU: ["Самоуправляющееся государство в свободной ассоциации с Новой Зеландией", "Островное устройство"],
  PSE: ["Государство-наблюдатель при ООН", "Западный берег и сектор Газа"],
  PLW: ["Республика в свободной ассоциации с США", "16 штатов с собственными конституциями"],
  SDN: ["Республика, переходное управление", "Децентрализованная система штатов"],
  SOL: ["Самопровозглашённая республика", "Северо-западная часть Сомали"],
  SSD: ["Республика, переходное управление", "Децентрализованная система штатов"],
  SYR: ["Республика, переходное управление", "Мухафазы"],
  TWN: ["Самоуправляемая республика со спорным международным статусом", "Унитарное устройство"],
  VAT: ["Абсолютная выборная теократическая монархия", "Унитарное город-государство"],
  XAB: ["Частично признанная республика", "Де-факто управление; ООН рассматривает территорию как часть Грузии"],
  XSO: ["Частично признанная республика", "Де-факто управление; ООН рассматривает территорию как часть Грузии"],
  XTR: ["Самопровозглашённая республика", "Де-факто управление на международно признанной территории Молдовы"],
  YEM: ["Республика с разделённым контролем", "Мухафазы"],
};

function atlasCountryInfo(code) {
  if (statusDetails[code]) return statusDetails[code];
  if (!countriesOfAtlas.has(code)) return ["Особый или зависимый статус", "См. разбор задания"];
  const form = absoluteMonarchies.includes(code) ? "Абсолютная монархия"
    : limitedMonarchies.includes(code) ? "Ограниченная монархия"
    : socialistRepublics.includes(code) ? "Социалистическая республика"
    : code === "IRN" ? "Исламская республика" : "Республика";
  return [form, federations.includes(code) ? "Федерация" : "Унитарное государство"];
}

const countriesOfAtlas = new Set([
  ...westEurope, ...centralEastEurope, ...eastAsia, ...southAsiaCourse, ...centralAsia,
  ...mena, ...africaSouth, ...oceania, ...americanStates, ...atlasGroups["АСЕАН"],
  ...codes("AFG ARM AZE BLR CYP GEO RUS UKR MDA"),
]);

const straits = {
  gibraltar: ["Гибралтар", -5.61, 35.99, "Атлантика и Средиземное море; Испания и Марокко"],
  bosporus: ["Босфор", 29.08, 41.12, "Чёрное и Мраморное моря; Турция"],
  dardanelles: ["Дарданеллы", 26.36, 40.14, "Мраморное и Эгейское моря; Турция"],
  suez: ["Суэцкий канал", 32.34, 30.39, "Средиземное и Красное моря; Египет"],
  bab: ["Баб-эль-Мандеб", 43.33, 12.59, "Красное море и Аденский залив"],
  hormuz: ["Ормузский пролив", 56.53, 26.59, "Персидский и Оманский заливы; Иран и Оман"],
  tiran: ["Тиранский пролив", 34.48, 28.00, "Красное море и залив Акаба"],
  malacca: ["Малаккский пролив", 101.00, 3.13, "Андаманское море и маршрут к Южно-Китайскому морю"],
  singapore: ["Сингапурский пролив", 104.00, 1.15, "Между Сингапуром и островами Индонезии"],
  sunda: ["Зондский пролив", 105.75, -5.94, "Между Суматрой и Явой"],
  lombok: ["Ломбокский пролив", 115.70, -8.54, "Между Бали и Ломбоком"],
  taiwan: ["Тайваньский пролив", 119.25, 24.36, "Между Тайванем и материковым Китаем"],
  korea: ["Корейский пролив", 129.69, 34.76, "Между Корейским полуостровом и Японскими островами"],
  laPerouse: ["Пролив Лаперуза", 142.09, 45.71, "Между Сахалином и Хоккайдо"],
  bering: ["Берингов пролив", -168.9, 65.8, "Между Чукоткой и Аляской"],
  channel: ["Ла-Манш", -1.50, 50.03, "Между Великобританией и Францией"],
  dover: ["Па-де-Кале", 1.56, 51.00, "Самая узкая часть Ла-Манша"],
  oresund: ["Эресунн", 12.64, 55.82, "Между Данией и Швецией"],
  kiel: ["Кильский канал", 9.84, 54.31, "Северное и Балтийское моря; Германия"],
  panama: ["Панамский канал", -79.65, 9.1, "Карибское море и Тихий океан; Панама"],
  magellan: ["Магелланов пролив", -71.75, -53.38, "Между материком и Огненной Землёй"],
  drake: ["Пролив Дрейка", -64.0, -57.0, "Между Южной Америкой и Антарктидой"],
  florida: ["Флоридский пролив", -80.15, 24.05, "Между Флоридой и Кубой"],
  yucatan: ["Юкатанский пролив", -85.65, 21.85, "Между Юкатаном и Кубой"],
  mozambique: ["Мозамбикский пролив", 41.37, -17.08, "Между Мадагаскаром и Восточной Африкой"],
  torres: ["Торресов пролив", 142.4, -10.6, "Между Австралией и Новой Гвинеей"],
  etorofu: ["Итуруп", 147.8, 45.07, "Южные Курильские острова"],
  kunashir: ["Кунашир", 145.93, 44.06, "Южные Курильские острова"],
  shikotan: ["Шикотан", 146.73, 43.79, "Малая Курильская гряда"],
  habomai: ["Хабомаи", 146.20, 43.44, "Группа островов Малой Курильской гряды"],
  kaliningrad: ["Калининградская область", 21.01, 54.70, "Россия; между Польшей, Литвой и Балтийским морем"],
  nakhchivan: ["Нахичевань", 45.45, 39.21, "Азербайджан; отделена территорией Армении"],
  cabinda: ["Кабинда", 12.2, -5.23, "Ангола; к северу от приморского участка ДР Конго"],
  musandam: ["Мусандам", 56.29, 26.10, "Оман; отделён территорией ОАЭ, выходит к Ормузу"],
  alaska: ["Аляска", -150, 64.0, "США; основную территорию отделяет Канада"],
  ocussi: ["Окуси", 124.3, -9.29, "Тимор-Лешти; отделена индонезийской частью Тимора"],
  llivia: ["Льивия", 1.98, 42.46, "Испания; анклав на территории Франции"],
  baarle: ["Барле-Хертог", 4.93, 51.44, "Бельгийские участки в Нидерландах, с нидерландскими контранклавами"],
  campione: ["Кампьоне-д’Италия", 8.97, 45.97, "Италия; анклав в Швейцарии"],
  buesingen: ["Бюзинген", 8.69, 47.70, "Германия; анклав в Швейцарии"],
};
