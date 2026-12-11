const courses = {
  philosophy: {
    name: "Философия",
    icon: "book",
    description: "История философии, ключевые понятия и аргументы — от первых школ до вопросов о сознании и ИИ.",
    chapters: [
      [1, "Введение и древние традиции"],
      [4, "Античная философия"],
      [21, "Средневековая философия"],
      [27, "Возрождение и Реформация"],
      [31, "Новое время и XIX век"],
      [40, "XX век и современные вопросы"],
    ],
    lessons: [],
  },
  geography: {
    name: "География",
    icon: "globe",
    description: "Теория по лекциям и конспектам курса. Отдельный блок для практики по политической карте.",
    chapters: [
      [1, "Теория · политическая география"],
      [4, "Теория · природные ресурсы"],
      [8, "Теория · население"],
      [11, "Теория · мировое хозяйство"],
      [13, "Теория · регионы и страны"],
      [26, "Карта · международные объединения"],
      [46, "Карта · регионы мира"],
      [55, "Карта · тематические задания"],
    ],
    lessons: [],
  },
  "linear-algebra": {
    name: "Линейная алгебра",
    icon: "matrix",
    description: "От систем уравнений до квадратичных форм. В каждой теме — разбор задачи по шагам и формулы с числовыми примерами.",
    chapters: [
      [1, "Векторы, системы и базисы"],
      [7, "Линейные отображения"],
      [11, "Длины, углы и проекции"],
      [16, "Квадратичные формы"],
    ],
    lessons: [],
  },
};

function addLessons(course, lessons) {
  for (const [id, title, sections, sources, quiz, oral, map] of lessons) {
    courses[course].lessons.push({ id, title, sections, sources, quiz, oral, map });
  }
}

function addAlgebraLessons(lessons) {
  for (const lesson of lessons) {
    courses["linear-algebra"].lessons.push({
      ...lesson,
      sources: [
        [`Подробный разбор · с. ${lesson.page} (PDF)`, `Linal_Podrobnyi_Razbor%20(1).pdf#page=${lesson.page}`],
        ["Все формулы на листе А3 (PDF)", "Linal_Formuly_A3%20(1).pdf"],
      ],
    });
  }
}
