import React, { useState as state, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Zap,
  Coffee,
  Dna,
  BookOpen,
  Plus,
  Minus,
  Maximize,
  Scan,
  Network,
  List,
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
  Box,
  Sun,
  ArrowRight,
  Info,
  Expand,
  Wind,
  Menu,
  FolderOpen,
  ChartNoAxesColumn,
} from "lucide-react";
import "@fontsource-variable/golos-text";
import "@fontsource/oswald/700.css";
import "@fontsource/oswald/cyrillic-700.css";
import "./style.css";
import { initial, devices, batteries, calc } from "./model";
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
const tabs = ["Электрика", "Чаи и пироги", "Генетика"];
const routes = ["electric", "craft", "genes"];
const repo = "https://github.com/EliteFloppers/rust-tools";
function App() {
  const current = () => Math.max(0, routes.indexOf(location.hash.slice(1)));
  const [page, set] = state(current),
    [help, open] = state(false);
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
              let Icon = [Zap, Coffee, Dna][i];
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
      </main>
      {help && (
        <Modal title="Справка и источники" close={() => open(false)}>
          <p>
            Клик по блоку открывает его настройки. Перетаскивай поле или блоки,
            крути колесо для масштаба. Сохранённая схема доступна в этом
            браузере.
          </p>
          <p>
            Схема показывает баланс одной батареи. Одинаковые устройства
            сгруппированы. Разводка выходов через ветвители и проходные разъёмы
            условная. Для нескольких источников нужно на один сумматор меньше,
            чем источников.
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
            "Rustrician · Электрика": "https://rustrician.io/handbook/",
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
        value={n}
        onFocus={(e) => e.target.select()}
        onChange={(e) =>
          set(Math.min(max, Math.max(min, Math.floor(+e.target.value))))
        }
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
const time = (m) =>
  !isFinite(m)
    ? "—"
    : Math.ceil(m) >= 60
      ? Math.floor(Math.ceil(m) / 60) + " ч " + (Math.ceil(m) % 60) + " мин"
      : Math.ceil(m) + " мин";
const key = "rustlab.plan1";
function Power() {
  const [s, set] = state(
    () => JSON.parse(localStorage.getItem(key) || "null") || initial,
  );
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
    change({ qty: s.qty.map((x, j) => (j === i ? n : x)) });
  }
  const stat = [
    [Zap, "Генерация", c.gen, "orange"],
    [PlugZap, "Потребление", c.use, "blue"],
    [
      Activity,
      "Баланс АКБ",
      c.over ? "Перегрузка" : (c.net > 0 ? "+" : "") + c.net,
      c.net < 0 || c.over ? "red" : "green",
    ],
    [
      Clock3,
      c.net < 0 ? "До разрядки" : "До полной зарядки",
      c.over ? "—" : time(c.net < 0 ? c.empty : c.full),
      "purple",
    ],
  ];
  const load = (v) => {
    change(v);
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
                {(i !== 3 && typeof v !== "string") || (i === 2 && !c.over) ? (
                  <em>Вт</em>
                ) : null}
              </strong>
            </div>
          </section>
        ))}
      </div>
      <div className="workspace">
        <Graph key={version} {...{ s, c, show, count, change }} />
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
                  onChange={(e) => change({ b: +e.target.value })}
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
                  value={s.pct}
                  max={100}
                  set={(pct) => change({ pct })}
                />
                <p>Ёмкость {c.cap} Вт·мин · КПД 80%</p>
                <p>Без генерации хватит на {c.over ? "—" : time(c.backup)}</p>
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
                  <button
                    className="add"
                    onClick={() => toggle("Добавить устройство")}
                  >
                    <Plus />
                    Добавить устройство
                  </button>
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
              <b className="green">{s.pct}%</b>
            </div>
            <div className="meter">
              <div style={{ width: s.pct + "%" }} />
            </div>
            <div className="row">
              Нагрузка АКБ{" "}
              <b>
                {c.use} / {c.limit} Вт
              </b>
            </div>
            <div className="row">
              Автономность <b>{c.over ? "—" : time(c.backup)}</b>
            </div>
            <div className="row">
              Генераторы по 40 Вт <b>{c.need} шт.</b>
            </div>
            <small className={c.over || c.extra ? "red" : ""}>
              {c.over
                ? "Превышен выход АКБ. Уменьши нагрузку или выбери более мощную батарею."
                : c.extra
                  ? "Для баланса добавь генераторов: " + c.extra
                  : "Указан минимум без ветра и солнца с учётом КПД 80%."}
            </small>
          </div>
        </section>
      </div>
      {menu && (
        <Modal title={menu} close={() => toggle("")}>
          {menu === "Схемы" ? (
            <>
              {[
                ["Пример · База", initial],
                [
                  "Ферма",
                  { ...initial, qty: [1, 0, 0, 0, 8, 0, 0, 2, 2, 0, 0, 0, 0] },
                ],
                [
                  "Защита периметра",
                  { ...initial, qty: [1, 0, 1, 6, 0, 0, 1, 0, 0, 1, 0, 1, 0] },
                ],
                ["Пустая схема", { ...initial, qty: initial.qty.map(() => 0) }],
                [
                  "Моя сохранённая схема",
                  JSON.parse(localStorage.getItem(key) || "null"),
                ],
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
                Вернуть исходный пример? Несохранённые изменения будут потеряны.
              </p>
              <button className="primary" onClick={() => load(initial)}>
                Сбросить
              </button>
            </>
          ) : (
            devices.map(
              ([n, id, w], i) =>
                i >= 3 && (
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
                    <small>{w} Вт</small>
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

function Graph({ s, c, show, count, change }) {
  const [list, view] = state(false),
    [full, expand] = state(false),
    [z, zoom] = state(1),
    pos = s.pos || {},
    move = (pos) => change({ pos }),
    drag = useRef(),
    svg = useRef();
  useEffect(() => {
    let esc = (e) => e.key === "Escape" && expand(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);
  const fit = () => {
    zoom(1);
    move({});
  };
  const scale = (n) => zoom(Math.max(0.4, Math.min(3, n)));
  useEffect(() => {
    let el = svg.current;
    if (!el) return;
    let wheel = (e) => {
      e.preventDefault();
      scale(z * (e.deltaY < 0 ? 1.12 : 1 / 1.12));
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, [z, list]);
  const ids = s.qty.map((n, i) => (n ? i : -1)).filter((i) => i >= 0),
    src = ids.filter((i) => i < 3),
    out = ids.filter((i) => i >= 3);
  const [width, resize] = state(window.innerWidth);
  useEffect(() => {
    const handler = () => resize(window.innerWidth);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);
  const narrow = width < 600 && out.length <= 3;
  const H = narrow ? 960 : Math.max(570, out.length * 178),
    W = narrow ? 590 : 1000,
    mid = H / 2;
  const nodes = [],
    links = [];
  function add(k, x, y, title, id, n, label, color, tab) {
    if (narrow) {
      const group = k < 3 ? src : out;
      x =
        typeof k === "number"
          ? 295 + (group.indexOf(k) - (group.length - 1) / 2) * 192
          : 295;
      y = k === "j" ? 325 : k === "b" ? 553 : k < 3 ? 100 : 780;
    }
    let [dx, dy] = pos[k] || [0, 0];
    const node = { k, x: x + dx, y: y + dy, title, id, n, label, color, tab };
    nodes.push(node);
    return node;
  }
  const total = src.reduce((a, i) => a + s.qty[i], 0);
  let join =
    total > 1 &&
    add(
      "j",
      365,
      mid,
      "Сумматор",
      "electrical.combiner",
      total - 1,
      c.gen + " Вт",
      "orange",
      1,
    );
  const bat = add(
    "b",
    620,
    mid,
    batteries[s.b][0],
    "electric.battery.rechargable." + batteries[s.b][1],
    1,
    s.pct + "%",
    c.over ? "red" : "green",
    2,
  );
  if (join) links.push([join, bat, c.gen, "orange"]);
  for (let group of [src, out])
    group.forEach((i, j) => {
      let source = i < 3,
        [t, id] = devices[i],
        y =
          mid + (j - (group.length - 1) / 2) * (group.length === 2 ? 240 : 178);
      let node = add(
        i,
        source ? (join ? 110 : 250) : 886,
        y,
        t,
        id,
        s.qty[i],
        c.values[i] + " Вт",
        source ? "orange" : "blue",
        source ? 1 : 0,
      );
      links.push(
        source
          ? [node, join || bat, c.values[i], "orange"]
          : [bat, node, c.values[i], c.over ? "red" : "blue"],
      );
    });
  function start(e, k) {
    e.stopPropagation();
    svg.current.setPointerCapture(e.pointerId);
    drag.current = {
      k,
      x: e.clientX,
      y: e.clientY,
      origin: pos[k] || [0, 0],
      unit: svg.current.getScreenCTM().a * z,
    };
  }
  function update(e) {
    let d = drag.current;
    if (!d) return;
    const x = e.clientX - d.x,
      y = e.clientY - d.y;
    if (Math.abs(x) + Math.abs(y) > 4) d.moved = true;
    if (d.moved)
      move({
        ...pos,
        [d.k]: [d.origin[0] + x / d.unit, d.origin[1] + y / d.unit],
      });
  }
  const [x, y] = pos.pan || [0, 0];
  return (
    <section className={"graph " + (full ? "full" : "")}>
      <div className="bar">
        <button className={!list ? "selected" : ""} onClick={() => view(false)}>
          <Network />
          Схема
        </button>
        <button className={list ? "selected" : ""} onClick={() => view(true)}>
          <List />
          Список
        </button>
        <button
          className="bare end"
          title="На весь экран"
          onClick={() => expand(!full)}
        >
          {full ? <X /> : <Maximize />}
        </button>
      </div>
      {list ? (
        <div className="table">
          {nodes.map((a) => (
            <div key={a.k} className="device">
              {img(a.id)}
              <div>{a.title}</div>
              {typeof a.k === "number" ? (
                <Step n={a.n} set={(n) => count(a.k, n)} />
              ) : (
                a.n + " шт."
              )}
              <b className={a.color}>{a.label}</b>
            </div>
          ))}
        </div>
      ) : (
        <div className="canvas">
          <svg
            ref={svg}
            className="plane"
            viewBox={"0 0 " + W + " " + H}
            onPointerDown={(e) => start(e, "pan")}
            onPointerMove={update}
            onPointerCancel={() => (drag.current = null)}
            onPointerUp={() => {
              let d = drag.current;
              drag.current = null;
              if (d && !d.moved && d.k !== "pan") {
                show(nodes.find((n) => n.k === d.k).tab);
                expand(false);
              }
            }}
          >
            <g
              transform={
                "translate(" +
                W / 2 +
                " " +
                mid +
                ") scale(" +
                z +
                ") translate(" +
                (x - W / 2) +
                " " +
                (y - mid) +
                ")"
              }
            >
              {links.map(([a, b, v, k], i) => {
                const l = a.x + 82,
                  r = b.x - 82,
                  m = (l + r) / 2,
                  h = (a.y + b.y) / 2;
                return (
                  <g key={i} className={k}>
                    <path
                      d={
                        narrow
                          ? `M${a.x},${a.y + 72} C${a.x},${h + 16} ${b.x},${h - 16} ${b.x},${b.y - 72}`
                          : `M${l},${a.y} C${m + 20},${a.y} ${m - 20},${b.y} ${r},${b.y}`
                      }
                      stroke="currentColor"
                      strokeWidth="2.4"
                      fill="none"
                    />
                    <rect
                      x={m - 30}
                      y={h - 12}
                      rx="6"
                      width="60"
                      height="24"
                      fill="#1b2026"
                      stroke="currentColor"
                      strokeOpacity=".45"
                    />
                    <text
                      x={m}
                      y={h + 5}
                      fontSize="14"
                      fontWeight="600"
                      fill="currentColor"
                    >
                      {v} Вт
                    </text>
                  </g>
                );
              })}
              {nodes.map(({ k, x, y, title, id, n, label, color }) => (
                <g
                  key={k}
                  className={"node " + color}
                  transform={"translate(" + x + " " + y + ")"}
                  onPointerDown={(e) => start(e, k)}
                >
                  <rect
                    x="-82"
                    y="-72"
                    width="164"
                    height="144"
                    rx="11"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    fill="#20242a"
                  />
                  <image
                    href={"./items/" + id + ".png"}
                    x="-40"
                    y="-67"
                    width="80"
                    height="80"
                  />
                  {n > 1 && (
                    <>
                      <rect
                        x="39"
                        y="-63"
                        rx="5"
                        width="34"
                        height="23"
                        fill="#363c44"
                      />
                      <text x="56" y="-47" fontSize="14" fill="white">
                        ×{n}
                      </text>
                    </>
                  )}
                  <text fill="#f3f4f7" fontWeight="600" fontSize="15" y="33">
                    {title}
                  </text>
                  <text
                    fill="currentColor"
                    fontSize="16"
                    fontWeight="700"
                    y="56"
                  >
                    {label}
                  </text>
                  {[-1, 1].map(
                    (sign) =>
                      links.some(
                        (link) => link[sign === 1 ? 0 : 1].k === k,
                      ) && (
                        <circle
                          key={sign}
                          cx={narrow ? 0 : sign * 82}
                          cy={narrow ? sign * 72 : 0}
                          r="6"
                          fill="#15171c"
                          stroke={
                            k === "b"
                              ? sign === 1
                                ? "var(--blue)"
                                : "var(--orange)"
                              : "currentColor"
                          }
                          strokeWidth="3"
                        />
                      ),
                  )}
                </g>
              ))}
            </g>
          </svg>
          <div className="zoom">
            <button aria-label="Отдалить" onClick={() => scale(z - 0.1)}>
              <Minus />
            </button>
            {Math.round(z * 100)}%
            <button aria-label="Приблизить" onClick={() => scale(z + 0.1)}>
              <Plus />
            </button>
            <button title="Центрировать" onClick={fit}>
              <Scan />
            </button>
          </div>
        </div>
      )}
      <div className="legend">
        {["Источники", "Аккумулятор", "Потребители"].map((t, i) => (
          <span key={t}>
            <i className={["orange", "green", "blue"][i]} />
            {t}
          </span>
        ))}
      </div>
    </section>
  );
}
createRoot(document.getElementById("root")).render(<App />);
