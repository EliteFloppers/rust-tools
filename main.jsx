import React, { useState as state, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Zap,
  Coffee,
  Dna,
  Bomb,
  BookOpen,
  Plus,
  Minus,
  Settings2,
  BatteryCharging,
  PlugZap,
  Clock3,
  Activity,
  RotateCcw,
  ChevronDown,
  Trash2,
  X,
  Save,
  Check,
  ArrowRight,
  FolderOpen,
} from "lucide-react";
import "@fontsource-variable/golos-text";
import "@fontsource/oswald/700.css";
import "@fontsource/oswald/cyrillic-700.css";
import "./style.css";
import { Raids } from "./Raids.jsx";
import { initial, devices, batteries, calc } from "./model";
import { Graph } from "./Graph";
import {
  blank,
  freshCharge,
  chargePct,
  workshop,
  fittings,
  resizeGroup,
} from "./wiring";
import { Recipes, Genes } from "./guides";
export const img = (id, sz = 44) => (
  <img
    alt=""
    draggable="false"
    width={sz}
    height={sz}
    src={"./items/" + id + ".png"}
  />
);
const tabs = ["Электрика", "Чаи и пироги", "Генетика", "Рейды"];
const routes = ["electric", "craft", "genes", "raids"];
const repo = "https://github.com/EliteFloppers/rust-tools";
function App() {
  const current = () => location.hash.slice(1);

  const [route, set] = state(current),
    [help, open] = state(false);
  const [root, section] = route.split("/");
  const page = Math.max(0, routes.indexOf(root)),
    mode = section === "melee" ? 1 : section === "hammer" ? 2 : 0;
  useEffect(() => {
    window.onhashchange = () => set(current());
  }, []);
  return (
    <>
      <header>
        <div className="wrap row">
          <a className="logo" href="#electric">
            <i>
              <Zap size={26} fill="currentColor" />
            </i>
            RUST<span>LAB</span>
          </a>
          <nav>
            {tabs.map((t, i) => {
              let Icon = [Zap, Coffee, Dna, Bomb][i];
              return (
                <a
                  key={t}
                  className={page === i ? "active" : ""}
                  href={"#" + routes[i]}
                >
                  <Icon />
                  {t}
                </a>
              );
            })}
          </nav>
          <button className="help" onClick={() => open(true)}>
            <BookOpen />
            Справка
          </button>
        </div>
      </header>
      <main className="wrap">
        <div hidden={page !== 0}>
          <Power />
        </div>
        <div hidden={page !== 1}>
          <Recipes />
        </div>
        <div hidden={page !== 2}>
          <Genes />
        </div>
        {page === 3 && <Raids key={mode} mode={mode} />}
      </main>
      {help && (
        <Modal title="Справка и источники" close={() => open(false)}>
          <p>
            Нажми на устройство, чтобы увидеть разъёмы и настройки. Перетаскивай
            поле или блоки, крути колесо для масштаба. Сохранённая схема
            доступна в этом браузере.
          </p>
          <p>
            В «Авто» каждый прибор получает свой провод. Кнопка «+» добавляет
            компоненты для ручной разводки. Сохраняется один план. «Монтаж»
            показывает порядок подключения, номера выходов и настройки Branch
            Out. В ручном режиме нажми на свободный OUT и затем на IN. Чтобы
            снять провод, нажми на его мощность или занятый разъём.
          </p>
          <p>
            Планировщик рассчитывает силовую проводку с одним АКБ. Напрямую к
            его Power Output подключается один провод. Fully Charged и другие
            сигнальные и управляющие контакты перечислены в карточках, их логика
            не моделируется.
          </p>
          <p>
            Цифры на проводах показывают доступную мощность. В расход входят
            работающие приборы. Делитель распределяет мощность между
            подключёнными выходами, остаток идёт первым по номеру. Ответвитель
            резервирует заданное значение, даже если Branch Out свободен.
          </p>
          <p>
            Баланс = вход АКБ × 0,8 − расход. Вход ограничен четырьмя номиналами
            выхода. Расчёт предполагает постоянную мощность, в игре ветер
            меняется, а ночью панели отключаются.
          </p>
          <p>
            Рецепты для обычных серверов. Эффекты указаны на одну порцию.
            Модификации и обновления могут менять значения.
          </p>
          {Object.entries({
            "Facepunch · Выходы аккумулятора":
              "https://wiki.facepunch.com/rust/item/electric.battery.rechargable.large",
            "Facepunch · Делитель":
              "https://wiki.facepunch.com/rust/item/electric.splitter",
            "Facepunch · Электропечь":
              "https://wiki.facepunch.com/rust/item/electric.furnace",
            "Rustrician · Электрика": "https://rustrician.io/handbook/",
            "Facepunch · Молоко и сливки":
              "https://rust.facepunch.com/news/livestock",
            "Rust Potato · Слоты сливочного чая":
              "https://rustpotato.com/wiki/items/food/creamy-pure-ore-tea/",
            "Rust Wiki · Рецепты и эффекты": "https://rust.wiki/teas",
            "Facepunch · Смешивание":
              "https://wiki.facepunch.com/rust/item/mixingtable",
            "Facepunch · Растения": "https://wiki.facepunch.com/rust/Farming",
            "Rust Wiki · Скрещивание":
              "https://rust.mygames.wiki/calculators/genetics",
            "GitHub · Исходный код": repo,
          }).map(([t, url]) => (
            <a
              className="link"
              key={t}
              href={url}
              target="_blank"
              rel="noreferrer"
            >
              {t} ↗
            </a>
          ))}
          <small>
            Фанатский проект. Rust и изображения предметов © Facepunch Studios.
            Иконки из RustClash Wiki.
          </small>
        </Modal>
      )}
    </>
  );
}
export function Modal({ title, close, children }) {
  useEffect(() => {
    let key = (e) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  return (
    <div
      className="shade"
      onMouseDown={(e) => e.target === e.currentTarget && close()}
    >
      <section className="modal">
        <div className="row">
          <h2>{title}</h2>
          <button onClick={close} aria-label="Закрыть">
            <X />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}
export function Step({ n, set, min = 0, max = 99 }) {
  const [blank, setBlank] = state(false);
  return (
    <div className="step">
      <button
        aria-label="Уменьшить"
        disabled={n <= min}
        onClick={() => set(n - 1)}
      >
        <Minus />
      </button>
      <input
        aria-label="Количество"
        type="number"
        value={blank ? "" : n}
        onBlur={() => setBlank(false)}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.target.blur();
        }}
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          const empty = e.target.value === "";
          setBlank(empty);
          if (!empty)
            set(Math.min(max, Math.max(min, Math.floor(+e.target.value))));
        }}
      />
      <button
        aria-label="Увеличить"
        disabled={n >= max}
        onClick={() => set(n + 1)}
      >
        <Plus />
      </button>
    </div>
  );
}
function time(minutes) {
  if (!Number.isFinite(minutes)) return "—";
  const seconds = Math.round(minutes * 60);
  if (seconds < 3600)
    return [
      Math.floor(seconds / 60) ? Math.floor(seconds / 60) + " мин" : "",
      seconds % 60 || seconds === 0 ? (seconds % 60) + " с" : "",
    ]
      .filter(Boolean)
      .join(" ");
  const rounded = Math.round(minutes);
  return Math.floor(rounded / 60) + " ч " + (rounded % 60) + " мин";
}
const key = "rustlab.plan2";
function readSave() {
  const saved = localStorage.getItem(key);
  if (saved) return JSON.parse(saved);
  const old = JSON.parse(localStorage.getItem("rustlab.plan1") || "null");
  return old ? { ...old, pos: {} } : null;
}
function Power() {
  const [s, set] = state(blank);
  const [tab, show] = state(0),
    [menu, toggle] = state(""),
    [saved, save] = state(false),
    [version, reset] = state(0);
  const c = calc(s),
    bat = batteries[s.b],
    change = (o) => {
      set({ ...s, ...o });
      save(false);
    };
  function count(i, n) {
    change({
      qty: s.qty.map((x, j) => (j === i ? n : x)),
      manual: s.manual ? resizeGroup(s.manual, i, n) : null,
      pos: {},
    });
  }
  const stat = [
    [Zap, "Генерация", c.gen, "orange"],
    [PlugZap, "Потребление", c.use, "blue"],
    [
      Activity,
      "Баланс АКБ",
      c.cycling ? "Перебои" : (c.net > 0 ? "+" : "") + c.net,
      c.net < 0 || c.cycling ? "red" : "green",
    ],
    [
      Clock3,
      c.net < 0 ? "До разрядки" : "До полной зарядки",
      c.cycling
        ? "—"
        : c.net === 0 && c.stored === c.cap
          ? "Заряжен"
          : time(c.net < 0 ? c.empty : c.full),
      "purple",
    ],
  ];
  const load = (v) => {
    set(v);
    save(false);
    reset(version + 1);
    toggle("");
    show(0);
  };
  return (
    <>
      <div className="heading row">
        <h1>Планировщик электрики</h1>
        <div className="actions">
          <button onClick={() => toggle("Схемы")}>
            <FolderOpen />
            Схемы
            <ChevronDown />
          </button>
          <button title="Сбросить" onClick={() => toggle("Сбросить схему?")}>
            <RotateCcw />
          </button>
          <button
            className="primary"
            onClick={() => {
              localStorage.setItem(key, JSON.stringify(s));
              save(true);
            }}
          >
            {saved ? <Check /> : <Save />}
            {saved ? "Сохранено" : "Сохранить"}
          </button>
        </div>
      </div>
      <div className="stats">
        {stat.map(([Icon, t, v, k], i) => (
          <section key={i} className={k}>
            <div className="symbol">
              <Icon />
            </div>
            <div>
              <small>{t}</small>
              <strong>
                {v}{" "}
                {(i !== 3 && typeof v !== "string") ||
                (i === 2 && !c.cycling) ? (
                  <em>Вт</em>
                ) : null}
              </strong>
            </div>
          </section>
        ))}
      </div>
      <div className="workspace">
        <Graph key={version} {...{ s, c, show, change, count, toggle }} />
        <section className="side">
          <div className="bar">
            <Settings2 />
            Настройки схемы
          </div>
          <div className="switch">
            {["Нагрузка", "Источники", "АКБ"].map((t, i) => (
              <button
                key={i}
                onClick={() => show(i)}
                className={tab === i ? "on" : ""}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="pad">
            {tab === 2 ? (
              <>
                <label>Тип аккумулятора</label>
                <select
                  value={s.b}
                  onChange={(e) => {
                    const b = +e.target.value;
                    change(
                      s.stored === freshCharge[s.b]
                        ? {
                            b,
                            stored: freshCharge[b],
                            pct: chargePct(b, freshCharge[b]),
                          }
                        : { b, stored: undefined },
                    );
                  }}
                >
                  {batteries.map(([n, , w], i) => (
                    <option key={i} value={i}>
                      {n} · {w} Вт
                    </option>
                  ))}
                </select>
                <Slider
                  title="Текущий заряд"
                  unit="%"
                  value={+s.pct.toFixed(2)}
                  max={100}
                  set={(pct) => change({ pct, stored: undefined })}
                />
                <label className="row stored">
                  Запас, Вт·мин
                  <input
                    type="number"
                    min="0"
                    max={c.cap}
                    value={Math.round(c.stored)}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => {
                      const stored = Math.min(
                        c.cap,
                        Math.max(0, Math.floor(+e.target.value)),
                      );
                      change({ stored, pct: chargePct(s.b, stored) });
                    }}
                  />
                </label>
                <div className="battery-presets">
                  {[0, freshCharge[s.b], c.cap].map((stored, i) => (
                    <button
                      key={stored}
                      onClick={() =>
                        change({ stored, pct: chargePct(s.b, stored) })
                      }
                    >
                      {["Пустой", "Новый", "Полный"][i]}
                    </button>
                  ))}
                </div>
                <p>Ёмкость {c.cap} Вт·мин · КПД 80%</p>
                <p>
                  Без генерации хватит на {c.cycling ? "—" : time(c.backup)}
                </p>
              </>
            ) : (
              <>
                <div className="row label">
                  {tab ? "ИСТОЧНИКИ ЭНЕРГИИ" : "ПОТРЕБИТЕЛИ"}
                  <span>{tab ? c.gen : c.use} Вт</span>
                </div>
                {devices.map(
                  ([n, id, w], i) =>
                    (tab ? i < 3 : i >= 3 && s.qty[i] > 0) && (
                      <div className="device" key={i}>
                        {img(id)}
                        <div>
                          {n}
                          <small>{c.rates[i]} Вт / шт.</small>
                        </div>
                        <Step n={s.qty[i]} set={(x) => count(i, x)} />
                        {!tab && (
                          <button
                            className="bare"
                            title="Удалить"
                            onClick={() => count(i, 0)}
                          >
                            <Trash2 />
                          </button>
                        )}
                      </div>
                    ),
                )}
                {!tab ? (
                  <>
                    <button
                      className="add"
                      onClick={() => toggle("Добавить устройство")}
                    >
                      <Plus />
                      Добавить устройство
                    </button>
                    {!s.manual && (
                      <div className="disconnect">
                        <label>
                          <input
                            type="checkbox"
                            checked={s.mainSwitch != null}
                            onChange={(e) =>
                              change({
                                mainSwitch: e.target.checked ? true : null,
                                pos: {},
                              })
                            }
                          />
                          Общий выключатель
                        </label>
                        {s.mainSwitch != null && (
                          <button
                            className={s.mainSwitch ? "green" : ""}
                            onClick={() =>
                              change({ mainSwitch: !s.mainSwitch })
                            }
                          >
                            {s.mainSwitch ? "Вкл" : "Выкл"}
                          </button>
                        )}
                      </div>
                    )}
                    {Object.keys(fittings).some((k) => c.counts[k]) && (
                      <div className="kit">
                        <div className="label">
                          {s.manual ? "КОМПОНЕНТЫ" : "АВТОРАЗВОДКА"}
                        </div>
                        {Object.entries(fittings).map(([k, [ru, id, en]]) =>
                          c.counts[k] ? (
                            <div className="row" key={k}>
                              {img(id, 32)}
                              <div>
                                {ru} <small>{en}</small>
                              </div>
                              <b>× {c.counts[k]}</b>
                            </div>
                          ) : null,
                        )}
                      </div>
                    )}
                    {!s.manual &&
                      c.counts.split === 1 &&
                      c.nodes.filter((n) => n.load).length === 3 &&
                      c.counts[5] === 3 && (
                        <small className="hint">
                          Три выхода делителя идут к трём печам. Каждая берёт 3
                          Вт из доступной мощности.
                        </small>
                      )}
                    {s.manual && (
                      <small className="hint">
                        В ручном режиме новые устройства нужно соединить
                        проводами.
                      </small>
                    )}
                  </>
                ) : (
                  <>
                    {[
                      ["wind", "Ветер", 150],
                      ["sun", "Солнце", 20],
                    ].map(([k, n, m]) => (
                      <Slider
                        key={k}
                        title={n + " на 1 шт."}
                        value={s[k]}
                        max={m}
                        set={(v) => change({ [k]: v })}
                      />
                    ))}
                  </>
                )}
              </>
            )}
          </div>
          <div className="summary">
            <div className="row">
              <b>
                <BatteryCharging />
                {bat[0]}
              </b>
              <b className="green">{+s.pct.toFixed(2)}%</b>
            </div>
            <div className="meter">
              <div style={{ width: s.pct + "%" }} />
            </div>
            <div className="battery-math">
              <div className="row">
                Вход АКБ <b>{c.input} Вт</b>
              </div>
              <div className="row">
                После КПД 80% <b>{c.accepted} Вт</b>
              </div>
              <div className="row">
                Запас{" "}
                <b>
                  {Math.round(c.stored)} / {c.cap} Вт·мин
                </b>
              </div>
            </div>
            <div className="row">
              Нагрузка АКБ{" "}
              <b>
                {c.use} / {c.limit} Вт
              </b>
            </div>
            <div className="row">
              Автономность <b>{c.cycling ? "—" : time(c.backup)}</b>
            </div>
            <div className="row">
              Генераторы по 40 Вт <b>{c.over ? "—" : c.need + " шт."}</b>
            </div>
            <small className={c.over || c.extra ? "red" : ""}>
              {!c.demand
                ? "Добавь потребители для расчёта автономности."
                : c.over
                  ? "Всем устройствам нужно " +
                    c.demand +
                    " Вт. Выход АКБ ограничен " +
                    c.limit +
                    " Вт. Ещё один генератор не увеличит этот предел."
                  : c.extra
                    ? "Для полной нагрузки добавь генераторов на вход АКБ: " +
                      c.extra
                    : "Минимум для всех приборов без ветра и солнца с учётом КПД 80%."}
            </small>
            {c.surplus > 0 && (
              <small className="green">
                АКБ заполнен. Избыток после КПД: {c.surplus} Вт.
              </small>
            )}
            {c.demand > c.use && (
              <small>
                На все устройства нужно {c.demand} Вт. Сейчас расходуется{" "}
                {c.use} Вт.
              </small>
            )}
            {c.feed !== c.gen && (
              <small className="red">
                До АКБ доходит {c.feed} из {c.gen} Вт. Проверь соединения
                источников.
              </small>
            )}
            {c.input < c.feed && (
              <small>Заряд ограничен входом {c.input} Вт.</small>
            )}
            {c.cycling && (
              <small className="red">
                Разряженный АКБ будет включаться с перебоями. Указан расход при
                включении.
              </small>
            )}
          </div>
        </section>
      </div>
      {menu && (
        <Modal title={menu} close={() => toggle("")}>
          {menu === "Схемы" ? (
            <>
              {[
                ["Три электропечи", workshop],
                ["Пример · База", initial],
                [
                  "Печи и турель",
                  {
                    ...workshop,
                    qty: workshop.qty.map((x, i) => (i === 3 ? 1 : x)),
                    mainSwitch: true,
                  },
                ],
                [
                  "Ферма",
                  { ...initial, qty: [1, 0, 0, 0, 8, 0, 0, 2, 2, 0, 0, 0, 0] },
                ],
                [
                  "Защита периметра",
                  { ...initial, qty: [1, 0, 1, 6, 0, 0, 1, 0, 0, 1, 0, 1, 0] },
                ],
                ["Пустая схема", blank],
                ["Моя сохранённая схема", readSave()],
              ].map(([t, v]) => (
                <button
                  className="choice"
                  key={t}
                  disabled={!v}
                  onClick={() => load(v)}
                >
                  {t}
                  <ArrowRight />
                </button>
              ))}
            </>
          ) : menu.includes("?") ? (
            <>
              <p>
                Оставить только большой АКБ? Несохранённые изменения будут
                потеряны.
              </p>
              <button className="primary" onClick={() => load(blank)}>
                Сбросить
              </button>
            </>
          ) : (
            devices.map(
              ([n, id, w], i) =>
                (menu === "Добавить источник" ? i < 3 : i >= 3) && (
                  <button
                    className="choice"
                    key={i}
                    onClick={() => {
                      count(i, Math.min(99, s.qty[i] + 1));
                      toggle("");
                    }}
                  >
                    {img(id, 36)}
                    {n}
                    <small>{c.rates[i]} Вт</small>
                    <Plus />
                  </button>
                ),
            )
          )}
        </Modal>
      )}
    </>
  );
}
function Slider({ title, value, set, max, unit = " Вт" }) {
  return (
    <label>
      <div className="row">
        {title}
        <b>
          {value}
          {unit}
        </b>
      </div>
      <input
        type="range"
        min="0"
        max={max}
        value={value}
        onChange={(e) => set(+e.target.value)}
      />
    </label>
  );
}

createRoot(document.getElementById("root")).render(<App />);
