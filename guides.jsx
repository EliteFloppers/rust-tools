import React, { useState } from "react";
import { Plus, Trash2, ArrowRight, Clock3 } from "lucide-react";
import { Modal, Step, img } from "./main";
import { cross } from "./model";
import { teas, teaRecipe, levelsTea, stepsFor } from "./tea.js";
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
function recipe([title, id, items, a, b, d], pie, tier) {
  if (!pie) return teaRecipe(id, tier);
  const t = tier;
  let ingredients = {},
    effect;
  {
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
  }
  const time = b[t];
  return {
    title,
    id: "pie." + id,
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
  const levels = pie ? ["Обычный", "Сливочный"] : levelsTea;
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
          : "Слева направо показаны слоты последнего этапа. Открой рецепт, чтобы пройти все этапы от ягод."}{" "}
        Ингредиенты на {n} шт.
      </p>
      <div className="cards">
        {(pie ? pies : teas).map((row) => {
          if (!pie && tier >= row[4].length) return null;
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
              {!pie && (
                <button
                  className="slot-preview"
                  onClick={() => open(r)}
                  aria-label={"Слоты · " + r.title}
                >
                  <span>Слоты 1–4</span>
                  {r.steps.at(-1).slots.map(([id, name], i) => (
                    <span key={i} title={name}>
                      {img(id, 34)}
                    </span>
                  ))}
                  <span>× {n}</span>
                </button>
              )}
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
      {!pie && tier > 2 && (
        <p>
          У чая для крафта нет молочной и сливочной версий. Выбери «Чистый»,
          чтобы посмотреть его рецепт.
        </p>
      )}
      {active && (
        <Modal title={active.title} close={() => open(null)}>
          {!pie && (
            <select
              className="modal-tier"
              value={active.t}
              aria-label="Вариант чая"
              onChange={(e) => open(teaRecipe(active.base, +e.target.value))}
            >
              {levelsTea.slice(0, active.limit).map((label, i) => (
                <option key={i} value={i}>
                  {label}
                </option>
              ))}
            </select>
          )}
          <div className="row craft-effect">
            {img(active.id, 68)}
            <b className="green">
              {active.effect} · {active.time}
            </b>
            <Step n={n} min={1} set={set} />
          </div>
          {!pie ? (
            <>
              <TeaSteps tea={active} n={n} />
            </>
          ) : (
            <p>
              {tier
                ? "+100 калорий · +19 воды · +3 HP"
                : "+80 калорий · +15 воды · +2 HP"}{" "}
              за порцию
            </p>
          )}
          {!pie && <div className="label">ВСЕ РЕСУРСЫ НА {n} ШТ.</div>}
          {Object.entries(active.ingredients).map(([k, v]) => (
            <p className="row" key={k}>
              {k}
              <b>{v * n} шт.</b>
            </p>
          ))}
          {!pie && (
            <div className="sources">
              <a
                target="_blank"
                rel="noreferrer"
                href={"https://wiki.facepunch.com/rust/item/" + active.basic}
              >
                Ягоды · Facepunch ↗
              </a>
              <a target="_blank" rel="noreferrer" href={active.url}>
                Рецепт · Rust Potato ↗
              </a>
            </div>
          )}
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
function TeaSteps({ tea, n }) {
  const steps = stepsFor(tea, n);
  const total = steps.reduce((sum, step) => sum + step.duration, 0);
  return (
    <>
      <div className="brew-heading">
        <Clock3 />{" "}
        {Math.floor(total / 60) > 0 ? Math.floor(total / 60) + " мин " : ""}
        {total % 60 ? (total % 60) + " с" : ""} · Один стол
      </div>
      <p className="brew-hint">
        Стол для смешивания или кухонный верстак. Заполняй слоты 1–4 слева
        направо. Каждый этап запускай отдельно.
      </p>
      {steps.map((step, i) => (
        <div className="brew-step" key={i}>
          <div className="row">
            <b>
              {i + 1}. {step.output} × {step.runs}
            </b>
            <small>{step.seconds} с / шт.</small>
          </div>
          <div className="brew-slots">
            {step.slots.map(([id, name], j) => (
              <div key={j}>
                <span>{j + 1}</span>
                {img(id, 37)}
                <strong>×{step.runs}</strong>
                <small>{name.replace(" ягода", "")}</small>
              </div>
            ))}
          </div>
          {step.split && (
            <small>
              Раздели на партии. В каждый слот по {step.portions} шт. за
              несколько запусков.
            </small>
          )}
        </div>
      ))}
    </>
  );
}
