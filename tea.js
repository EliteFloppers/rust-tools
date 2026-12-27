export const teas = [
  [
    "Рудный чай",
    "oretea.pure",
    "YBYB",
    "Добыча руды",
    [20, 30, 40, 50, 40],
    [30, 30, 30, 24, 45],
  ],
  [
    "Древесный чай",
    "woodtea.pure",
    "RBRB",
    "Добыча дерева",
    [50, 100, 150, 200, 150],
    [30, 30, 30, 24, 45],
  ],
  [
    "Чай на скрап",
    "scraptea.pure",
    "YWYW",
    "Скрап из бочек",
    [100, 200, 300, 400, 300],
    [30, 45, 60, 48, 90],
  ],
  [
    "Чай на здоровье",
    "maxhealthtea.pure",
    "RRRY",
    "Максимум HP",
    [5, 10, 15, 20, 15],
    [20, 20, 20, 16, 30],
  ],
  [
    "Лечебный чай",
    "healingtea.pure",
    "RRRR",
    "HP сразу и постепенно",
    ["0 + 30", "5 + 50", "10 + 75", "18 + 97", "10 + 100"],
    ["30 с", "30 с", "30 с", "20 с", "45 с"],
  ],
  [
    "Чай для разделки",
    "pureharvestingtea",
    "YGGG",
    "Добыча с туш",
    [35, 45, 55, 65, 55],
    [20, 20, 20, 16, 30],
  ],
  [
    "Антирадиационный чай",
    "radiationresisttea.pure",
    "RRGG",
    "Защита от радиации",
    [15, 25, 35, 45, 35],
    [30, 30, 30, 24, 45],
  ],
  [
    "Согревающий чай",
    "purewarmingtea",
    "WWYY",
    "Согревание",
    ["5", "9", "13", "17", "13"],
    [20, 45, 60, 48, 90],
  ],
  [
    "Охлаждающий чай",
    "purecoolingtea",
    "WWBB",
    "Охлаждение",
    ["10", "14", "18", "22", "18"],
    [20, 45, 60, 48, 90],
  ],
  [
    "Чай для крафта",
    "purecraftingtea_quality",
    "GGGW",
    "Качество крафта",
    [50, 75, 85],
    ["200 с", 5, "400 с"],
  ],
];
export const berries = {
  Y: ["yellow", "Жёлтая ягода"],
  W: ["white", "Белая ягода"],
  R: ["red", "Красная ягода"],
  B: ["blue", "Синяя ягода"],
  G: ["green", "Зелёная ягода"],
};

export const levelsTea = [
  "Базовый",
  "Продвинутый",
  "Чистый",
  "Сливочный",
  "Молочный",
];
// Rust item shortnames are irregular, especially for the newer teas.
const variants = {
  "oretea.pure": ["oretea", "oretea.advanced", "ore"],
  "woodtea.pure": ["woodtea", "woodtea.advanced", "wood"],
  "scraptea.pure": ["scraptea", "scraptea.advanced", "scrap"],
  "maxhealthtea.pure": ["maxhealthtea", "maxhealthtea.advanced", "max-health"],
  "healingtea.pure": ["healingtea", "healingtea.advanced", "healing"],
  pureharvestingtea: ["harvestingtea", "advanceharvestingtea", "harvesting"],
  "radiationresisttea.pure": [
    "radiationresisttea",
    "radiationresisttea.advanced",
    "anti-rad",
  ],
  purewarmingtea: ["warmingtea", "advancedwarmingtea", "warming"],
  purecoolingtea: ["coolingtea", "advancedcoolingtea", "cooling"],
  purecraftingtea_quality: [
    "craftingtea_quality",
    "advancedcraftingtea_quality",
    "crafting-quality",
  ],
};
export function teaRecipe(base, t) {
  const [title, , items, label, values, times] = teas.find(
    (row) => row[1] === base,
  );
  if (!Number.isInteger(t) || t < 0 || t >= values.length)
    throw RangeError("Такого варианта чая нет");
  const [basic, advanced, slug] = variants[base];
  const ids = [basic, advanced, base, base + ".creamy", base + ".milky"];
  const value = values[t];
  const effect =
    base === "healingtea.pure"
      ? value.replace(/^0 \+ /, "") +
        " HP" +
        (t ? " (сразу и за время)" : " за время")
      : label + " +" + value + (typeof value === "number" ? "%" : "");
  const time = typeof times[t] === "number" ? times[t] + " мин" : times[t];
  const url =
    "https://rustpotato.com/wiki/items/food/" +
    ["basic", "advanced", "pure", "creamy-pure", "milky-pure"][t] +
    "-" +
    slug +
    "-tea/";
  const berrySlots = [...items].map((k) => [
    berries[k][0] + ".berry",
    berries[k][1],
  ]);
  const steps = [
    {
      slots: berrySlots,
      output: levelsTea[0],
      qty: [1, 4, 16, 16, 16][t],
      seconds: 5,
    },
  ];
  for (let i = 1; i <= Math.min(t, 2); i++) {
    steps.push({
      slots: Array(4).fill([ids[i - 1], levelsTea[i - 1]]),
      output: levelsTea[i],
      qty: 4 ** (Math.min(t, 2) - i),
      seconds: 5,
    });
  }
  if (t >= 3) {
    const add = t === 3 ? ["cream", "Сливки"] : ["milk", "Молоко"];
    steps.push({
      slots: [[base, levelsTea[2]], add, add, add],
      output: levelsTea[t],
      qty: 1,
      seconds: 15,
    });
  }
  const ingredients = {};
  for (const step of steps)
    for (const [id, name] of step.slots) {
      if (!ids.includes(id))
        ingredients[name] = (ingredients[name] || 0) + step.qty;
    }
  return {
    base,
    basic,
    t,
    title,
    id: ids[t],
    time,
    effect,
    steps,
    ingredients,
    url,
    limit: values.length,
  };
}
export function stepsFor(tea, n) {
  return tea.steps.map((step, i) => {
    const runs = step.qty * n;
    const capacity = i === 0 ? 20 : 10;
    const batches = Math.floor(runs / capacity),
      tail = runs % capacity;
    const portions = [
      batches ? batches + " × " + capacity : "",
      tail ? String(tail) : "",
    ]
      .filter(Boolean)
      .join(" + ");
    return {
      ...step,
      runs,
      portions,
      split: runs > capacity,
      duration: runs * step.seconds,
    };
  });
}
