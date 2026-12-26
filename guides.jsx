import React, { useState } from "react";
import { Plus, Trash2, ArrowRight, Clock3 } from "lucide-react";
import { Modal, Step, img } from "./main";
import { cross } from "./model";
const teas = [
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
const pies = [
  [
    "Медвежий",
    "bear",
    { Яйцо: 2, Гриб: 2, "Готовая медвежатина": 3 },
    ["Сила чая ×1,5", "Сила чая ×1,75"],
    [15, 15],
  ],
  [
    "Тыквенный",
    "pumpkin",
    { Тыква: 1 },
    ["Максимум HP +10%", "Максимум HP +15%"],
    [10, 10],
  ],
  [
    "Куриный",
    "chicken",
    { Кукуруза: 3, "Готовая курица": 3 },
    ["Шанс лучших генов +52%", "Шанс лучших генов +65%"],
    [10, 10],
  ],
  [
    "Охотничий",
    "hunters",
    { Гриб: 1, Картофель: 2, "Готовая оленина": 2 },
    ["Свёртываемость +90%", "Свёртываемость +100%"],
    [30, 30],
  ],
  [
    "Рыбный",
    "fish",
    { Гриб: 1, Картофель: 2, "Готовая рыба": 1 },
    ["Комфорт +100%"],
    [20, 25],
  ],
  [
    "Свиной",
    "pork",
    { "Готовая свинина": 2 },
    ["Метаболизм ×2", "Метаболизм ×2,5"],
    [30, 30],
  ],
  [
    "Яблочный",
    "apple",
    { Яблоко: 1, "Банка мёда": 2 },
    ["Ясность зрения"],
    [15, 20],
  ],
  [
    "Говяжий",
    "beef",
    { "Готовая говядина": 3 },
    ["Запас сытости +75%", "Запас сытости +100%"],
    [120, 120],
  ],
  [
    "Из большой кошки",
    "bigcat",
    { "Готовое мясо большой кошки": 2 },
    ["Зрение охотника"],
    [30, 40],
  ],
  [
    "Крокодиловый",
    "crocodile",
    { "Готовое мясо крокодила": 2 },
    ["Отпугивание животных"],
    [30, 40],
  ],
  [
    "Пастуший",
    "mutton",
    { "Готовая баранина": 2, Картофель: 1 },
    ["Уход за скотом", "Уход за скотом ×1,5"],
    [15, 15],
  ],
];
const berries = {
  Y: ["yellow", "Жёлтая ягода"],
  W: ["white", "Белая ягода"],
  R: ["red", "Красная ягода"],
  B: ["blue", "Синяя ягода"],
  G: ["green", "Зелёная ягода"],
};
function recipe([title, id, items, a, b, d], pie, tier) {
  const t = pie ? tier : Math.min(tier, b.length - 1);
  let ingredients = {},
    effect;
  if (pie) {
    ingredients = {
      Пшеница: 3,
      ...(id === "apple" ? {} : { Яйцо: 3 }),
      ...items,
    };
    if (t) {
      ingredients["Сливки"] = ingredients["Гриб"] === 1 ? 6 : 4;
      if (ingredients["Гриб"] === 1) delete ingredients["Гриб"];
      if (title === "Пастуший") delete ingredients["Картофель"];
    }
    effect = a[t] || a[0];
  } else {
    for (const k of items) {
      const name = berries[k][1];
      ingredients[name] = (ingredients[name] || 0) + [1, 4, 16, 16, 16][t];
    }
    if (t > 2) ingredients[t === 3 ? "Сливки" : "Молоко"] = 3;
    effect = a + " " + (typeof b[t] === "number" ? "+" + b[t] + "%" : b[t]);
  }
  const time = pie ? b[t] : d[t];
  return {
    title,
    id: pie ? "pie." + id : id,
    ingredients,
    effect,
    time: typeof time === "number" ? time + " мин" : time,
    t,
    items,
  };
}
export function Recipes() {
  const [pie, mode] = useState(false),
    [tier, choose] = useState(2),
    [active, open] = useState(null),
    [n, set] = useState(1);
  const levels = pie
    ? ["Обычный", "Сливочный"]
    : ["Базовый", "Продвинутый", "Чистый", "Сливочный", "Молочный"];
  return (
    <>
      <div className="row heading">
        <h1>Чаи и пироги</h1>
        <Step n={n} min={1} set={set} />
      </div>
      <div className="filters">
        {["Чаи", "Пироги"].map((name, i) => (
          <button
            key={i}
            className={pie === !!i ? "primary" : ""}
            onClick={() => {
              mode(!!i);
              choose(i ? 0 : 2);
            }}
          >
            {name}
          </button>
        ))}
        <select
          aria-label="Качество"
          value={tier}
          onChange={(e) => choose(+e.target.value)}
        >
          {levels.map((t, i) => (
            <option key={t} value={i}>
              {t}
            </option>
          ))}
        </select>
      </div>
      <p>
        {pie
          ? "Кухонный верстак · 30 секунд на пирог. Мясо и рыбу предварительно приготовь."
          : "Стол для смешивания или кухонный верстак. Открой рецепт, чтобы увидеть порядок ягод."}{" "}
        Ингредиенты на {n} шт.
      </p>
      <div className="cards">
        {(pie ? pies : teas).map((row) => {
          const r = recipe(row, pie, tier);
          return (
            <section key={r.title}>
              <button className="recipe" onClick={() => open(r)}>
                {img(r.id, 80)}
                <div>
                  <small>
                    {levels[r.t]} · {r.time}
                  </small>
                  <h2>{r.title}</h2>
                  <b className="green">{r.effect}</b>
                </div>
                <ArrowRight />
              </button>
              <div className="ingredients">
                {Object.entries(r.ingredients).map(([k, v]) => (
                  <span key={k}>
                    {v * n} × {k}
                  </span>
                ))}
              </div>
            </section>
          );
        })}
      </div>
      {active && (
        <Modal title={active.title} close={() => open(null)}>
          <div className="row">
            {img(active.id, 96)}
            <b className="green">
              {active.effect} · {active.time}
            </b>
            <Step n={n} min={1} set={set} />
          </div>
          {!pie ? (
            <>
              <p>Слоты стола слева направо</p>
              <div className="filters">
                {[...active.items].map((k, i) => (
                  <span key={i} title={berries[k][1]}>
                    {img(berries[k][0] + ".berry")}
                  </span>
                ))}
              </div>
              <p>
                Смешай {[1, 4, 16, 16, 16][active.t] * n} базовых чаёв.
                {active.t > 0 && " Из каждых четырёх получи один продвинутый."}
                {active.t > 1 && " По четыре продвинутых на каждый чистый."}
                {active.t > 2 &&
                  " К каждому чистому добавь 3 ед. " +
                    (active.t === 3 ? "сливок." : "молока.")}
              </p>
            </>
          ) : (
            <p>
              {tier
                ? "+100 калорий · +19 воды · +3 HP"
                : "+80 калорий · +15 воды · +2 HP"}{" "}
              за порцию
            </p>
          )}
          {Object.entries(active.ingredients).map(([k, v]) => (
            <p className="row" key={k}>
              {k}
              <b>{v * n} шт.</b>
            </p>
          ))}
        </Modal>
      )}
    </>
  );
}
const genes = {
  G: "Скорость роста",
  Y: "Урожайность",
  H: "Выносливость",
  W: "Расход воды",
  X: "Пустой ген",
};
function Sequence({ seq }) {
  return (
    <div className="sequence">
      {[...seq].map((x, i) => (
        <b key={i} className={"WX".includes(x) ? "red" : "green"}>
          {x}
        </b>
      ))}
    </div>
  );
}
export function Genes() {
  const [plants, set] = useState(["GGXYWH", "YGYYGG", "GGYYGG"]);
  const ok = plants.every((p) => p.length === 6);
  return (
    <>
      <div className="heading">
        <h1>Генетика растений</h1>
      </div>
      <div className="genes">
        <section>
          <h2>Скрещивание</h2>
          <p>
            Впиши 6 букв G, Y, H, W или X для каждого растения одного вида.
            Соседей укажи в порядке посадки.
          </p>
          {plants.map((p, i) => (
            <div key={i} className="plant">
              {img("clone.hemp")}
              <label>
                {i ? "Сосед " + i : "Центр"}
                <input
                  aria-label={i ? "Сосед " + i : "Центр"}
                  value={p}
                  placeholder="GGGYYY"
                  onChange={(e) =>
                    set(
                      plants.map((v, j) =>
                        i === j
                          ? e.target.value
                              .toUpperCase()
                              .replace(/[^GYHWX]/g, "")
                              .slice(0, 6)
                          : v,
                      ),
                    )
                  }
                />
              </label>
              <Sequence seq={p} />
              {i > 0 && (
                <button
                  title="Удалить"
                  onClick={() => set(plants.filter((_, j) => j !== i))}
                >
                  <Trash2 />
                </button>
              )}
            </div>
          ))}
          <button
            className="add"
            disabled={plants.length >= 9}
            onClick={() => set([...plants, ""])}
          >
            <Plus />
            Добавить соседа
          </button>
        </section>
        <section>
          <h2>Результат</h2>
          {ok ? (
            <Sequence seq={cross(plants)} />
          ) : (
            <p>Заполни все шесть генов в каждой строке.</p>
          )}
          {Object.entries(genes).map(([g, t]) => (
            <p className="row" key={g}>
              <b className={"WX".includes(g) ? "red" : "green"}>{g}</b>
              {t}
            </p>
          ))}
          <p>
            В каждой позиции одинаковые гены соседей складываются. Вес зелёного
            гена 0,6, красного 1. Для замены нужно превысить вес гена центра.
            При равенстве соседей расчёт отдаёт приоритет первому, кто набрал
            сумму.
          </p>
          <small>
            Посади центр раньше соседей, чтобы он первым перешёл к скрещиванию.
            Для урожая и скорости стремись к трём G и трём Y.
          </small>
        </section>
      </div>
    </>
  );
}
