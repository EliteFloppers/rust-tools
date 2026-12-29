import React, { useState } from "react";
import {
  Bomb,
  Pickaxe,
  Hammer,
  Search,
  BookOpen,
  ExternalLink,
  ChevronRight,
  Info,
  X,
} from "lucide-react";
import { Step, Modal } from "./main";
import {
  targets,
  categories,
  walls,
  methods,
  melee,
  doorCost,
  cost,
  duration,
} from "./raidModel.js";
import "./raids.css";

const fmt = (n) => n.toLocaleString("ru-RU");
const modes = [
  ["Взрывчатка", Bomb, "#raids"],
  ["Мягкая сторона", Pickaxe, "#raids/melee"],
  ["Молотки на двери", Hammer, "#raids/hammer"],
];
const image = (id, size = 40) => (
  <img alt="" width={size} height={size} src={"./raid/" + id + ".png"} />
);
const normalize = (s) =>
  s.toLowerCase().replaceAll("ё", "е").replaceAll("-", " ");
const headings = ["Ветки", "Дерево", "Камень", "Металл", "МВК"];
function Item({ item, open }) {
  return (
    <th scope="row">
      <button className="raid-item" onClick={() => open(item)}>
        {image(item.image || item.id)}
        <span>
          {item.name}
          <small>{item.hp ? fmt(item.hp) + " HP" : item.en}</small>
        </span>
        <ChevronRight />
      </button>
    </th>
  );
}
function Results({ mode, rows, n, soft, detail, open }) {
  return (
    <div className="raid-scroll" tabIndex={0}>
      <table className={"raid-table mode-" + mode} aria-label={modes[mode][0]}>
        <thead>
          <tr>
            <th>
              {mode === 1 ? "Инструмент" : "Цель"}
              <small>
                {mode === 1 ? "Удары вплотную" : "Полная прочность"}
              </small>
            </th>
            {mode === 0 ? (
              methods.map((m) => (
                <th key={m.id}>
                  {image(m.id, 38)}
                  {m.name}
                </th>
              ))
            ) : mode === 1 ? (
              walls.map((w, i) => (
                <th key={w.slug}>
                  {image(w.image, 36)}
                  {headings[i]} <small>{w.hp} HP</small>
                </th>
              ))
            ) : (
              <>
                <th>{image("hammer.salvaged", 38)}Молотки</th>
                <th>Удары</th>
                <th>Время соло</th>
                <th>Фрагменты металла</th>
                <th>Трубы</th>
              </>
            )}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => {
            const h = mode === 2 && doorCost(r, n, soft);
            return (
              <React.Fragment key={r.slug || r.en}>
                {mode !== 1 && r.group !== rows[i - 1]?.group && (
                  <tr className="raid-divider">
                    <th scope="row">{categories[r.group]}</th>
                    <td colSpan={mode === 0 ? 8 : 5}></td>
                  </tr>
                )}
                <tr>
                  <Item item={r} open={open} />
                  {mode === 0 ? (
                    methods.map((m, j) => {
                      const c = cost(r, j, n, soft);
                      return (
                        <td key={m.id}>
                          {c ? (
                            <>
                              <b>
                                {j === 7 && r.hp > 10 ? "≈" : ""}
                                {fmt(c.total)}
                              </b>
                              {detail && (
                                <small className="sulfur">
                                  {fmt(c.sulfur)} S
                                </small>
                              )}
                            </>
                          ) : (
                            <span
                              className="no-dmg"
                              aria-label="Не наносит урона"
                            >
                              —
                            </span>
                          )}
                        </td>
                      );
                    })
                  ) : mode === 1 ? (
                    r.stats.map(([qty, seconds], j) => (
                      <td key={j}>
                        <b>
                          {r.en.includes("Refill") && j > 2 ? "≈" : ""}
                          {fmt(qty * n)}
                        </b>
                        {detail && <small>{duration(n * seconds)}</small>}
                      </td>
                    ))
                  ) : (
                    <>
                      <td>
                        <b className="orange">{fmt(h.tools)}</b>
                      </td>
                      <td>{fmt(h.hits)}</td>
                      <td>{duration(h.seconds)}</td>
                      <td>{fmt(h.metal)}</td>
                      <td>{fmt(h.pipes)}</td>
                    </>
                  )}
                </tr>
              </React.Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
function Notes({ mode }) {
  return (
    <>
      {mode === 0 && (
        <>
          <p>
            В каждом столбце указан отдельный способ на полную прочность цели.
            Разрывные патроны 5,56 рассчитаны для АК. Бобовка и F1 учитываются
            при прикреплении к цели. Для огня результат приблизительный.
          </p>
          <p>
            S — игровая сера на крафт с нуля. Разрывные патроны крафтятся
            парами, поэтому на 63 выстрела считаем крафт 64 патронов. Прочерк
            означает, что метод не подходит.
          </p>
        </>
      )}
      {mode === 1 && (
        <>
          <p>
            Бей по внутренней, мягкой стороне строительного блока. У обычной
            каменной стены она гладкая. Внешние ограды в эту таблицу не входят.
          </p>
          <p>
            Числа показывают количество целых инструментов с полной прочностью.
            Для отбойника доступны две строки. Первая учитывает бесплатную
            заправку на верстаке с потерей максимальной прочности, вторая —
            смену инструмента без заправки.
          </p>
        </>
      )}
      {mode === 2 && (
        <>
          <p>
            Здесь учтены удары самодельным молотком (Salvaged Hammer). Обычная
            строительная киянка для этого не подходит. Для каждого нового
            молотка нужно 50 фрагментов металла и одна труба.
          </p>
          <p>
            У обычных дверей сторона не меняет результат. В таблице есть и
            бронированные люки, у которых значения для двух сторон различаются.
          </p>
        </>
      )}
      <p>
        Время приблизительное, для одного игрока без пауз. На несколько целей
        закладываем новый набор инструментов на каждую, без ремонта и переноса
        остатка прочности.
      </p>
      <p>
        Данные для стандартной версии Rust на ПК. Нажми на название в таблице
        для подробностей и ссылок на исходные таблицы прочности.
      </p>
      <a
        className="link"
        href="https://wiki.rustclash.com/building/stone-wall"
        target="_blank"
        rel="noreferrer"
      >
        RustClash Wiki · Прочность стен ↗
      </a>
      <a
        className="link"
        href="https://wiki.facepunch.com/rust/item/hammer.salvaged"
        target="_blank"
        rel="noreferrer"
      >
        Facepunch · Самодельный молоток ↗
      </a>
      <a
        className="link"
        href="https://rust.mgame.gg/tools/raid-calculator"
        target="_blank"
        rel="noreferrer"
      >
        Rust MGame · Сравнение способов ↗
      </a>
    </>
  );
}
function Details({ mode, item, n, soft }) {
  const h = mode === 2 && doorCost(item, n, soft);
  return (
    <>
      <div className="raid-detail">
        {image(item.image || item.id, 78)}
        <div>
          <b>{modes[mode][0]}</b>
          <small>
            {item.hp ? fmt(item.hp) + " HP · " : ""}Целей: {n}
          </small>
        </div>
      </div>
      {mode === 0 &&
        methods.map((m, i) => {
          const c = cost(item, i, n, soft);
          return (
            <div className="raid-line" key={m.id}>
              {image(m.id, 32)}
              {m.name}
              <b>{c ? fmt(c.total) + " шт." : "—"}</b>
              <small>{c ? fmt(c.sulfur) + " S" : ""}</small>
            </div>
          );
        })}
      {mode === 1 &&
        walls.map((w, i) => (
          <a
            key={w.slug}
            className="raid-line"
            href={w.url}
            target="_blank"
            rel="noreferrer"
          >
            {image(w.image, 32)}
            {headings[i]}
            <b>{fmt(item.stats[i][0] * n)} шт.</b>
            <small>{duration(item.stats[i][1] * n)}</small>
            <ExternalLink />
          </a>
        ))}
      {mode === 2 && (
        <>
          <p>
            Самодельные молотки × {fmt(h.tools)} · {fmt(h.hits)} ударов ·{" "}
            {duration(h.seconds)}
          </p>
          <p>
            На крафт уйдёт {fmt(h.metal)} фрагментов металла и {fmt(h.pipes)}{" "}
            шт. металлических труб.
          </p>
          {item.inner && (
            <p>
              Твёрдая сторона — {item.hammer[0]} молотков на люк, мягкая —{" "}
              {item.inner[0]}.
            </p>
          )}
        </>
      )}
      {item.url && (
        <a className="link" href={item.url} target="_blank" rel="noreferrer">
          Таблица прочности RustClash ↗
        </a>
      )}
    </>
  );
}
export function Raids({ mode }) {
  const [query, find] = useState(""),
    [group, filter] = useState(-1),
    [n, set] = useState(1),
    [soft, side] = useState(false),
    [detail, toggle] = useState(true),
    [modal, open] = useState(null);
  const rows = (mode === 1 ? melee : targets).filter((r) => {
    if (mode === 2 && ![1, 2, 4].includes(r.group)) return false;
    if (group !== -1 && group !== r.group) return false;
    const words = normalize(
      r.name +
        " " +
        (r.slug || r.en) +
        (r.slug?.includes("metal")
          ? " металл железо металлическая железная"
          : "") +
        (r.name.includes("МВК") ? " броня бронированная" : ""),
    );
    return normalize(query.trim())
      .split(/\s+/)
      .every((word) => words.includes(word));
  });
  return (
    <div className="raids">
      <div className="heading row">
        <h1>Таблицы рейдов</h1>
        <button onClick={() => open("info")}>
          <BookOpen />
          Как читать
        </button>
      </div>
      <div className="raid-modes">
        {modes.map(([name, Icon, path], i) => (
          <a
            key={path}
            href={path}
            aria-current={mode === i ? "page" : undefined}
          >
            <Icon />
            {name}
          </a>
        ))}
      </div>
      <section className="raid-panel">
        <div className="raid-controls">
          <div className="raid-search">
            <Search />
            <input
              placeholder={mode === 1 ? "Найти инструмент" : "Найти цель"}
              aria-label="Поиск по таблице"
              value={query}
              onChange={(e) => find(e.target.value)}
            />
            {query && (
              <button aria-label="Очистить поиск" onClick={() => find("")}>
                <X />
              </button>
            )}
          </div>
          {mode !== 1 && (
            <select
              aria-label="Категория целей"
              value={group}
              onChange={(e) => filter(+e.target.value)}
            >
              <option value={-1}>Все цели</option>
              {categories.map(
                (name, i) =>
                  (mode !== 2 || [1, 2, 4].includes(i)) && (
                    <option key={i} value={i}>
                      {name}
                    </option>
                  ),
              )}
            </select>
          )}
          {mode !== 1 && (
            <select
              aria-label="Сторона"
              value={+soft}
              onChange={(e) => side(!!+e.target.value)}
            >
              <option value="0">
                {mode === 0 ? "Твёрдая сторона" : "Люки · твёрдая"}
              </option>
              <option value="1">
                {mode === 0 ? "Мягкая сторона" : "Люки · мягкая"}
              </option>
            </select>
          )}
          {mode !== 2 && (
            <label>
              <input
                type="checkbox"
                checked={detail}
                onChange={(e) => toggle(e.target.checked)}
              />
              {mode === 0 ? "Показать серу" : "Время соло"}
            </label>
          )}
          <div className="target-count">
            Кол-во целей <Step n={n} min={1} set={set} />
          </div>
        </div>
        <div className="raid-note">
          <Info />
          {
            [
              "Каждый столбец — отдельный способ. S — сера на крафт. Разрывные патроны рассчитаны для АК.",
              "Количество инструментов полной прочности для мягкой стороны. Время указано для одного игрока.",
              "Удары самодельным молотком (Salvaged Hammer). Сторона влияет только на бронированные люки.",
            ][mode]
          }
        </div>
        {rows.length ? (
          <Results {...{ mode, rows, n, soft, detail, open }} />
        ) : (
          <div className="raid-empty">
            Ничего не найдено
            <button
              onClick={() => {
                find("");
                filter(-1);
              }}
            >
              Сбросить фильтры
            </button>
          </div>
        )}
      </section>
      {modal && (
        <Modal
          title={modal === "info" ? "Как читать таблицу" : modal.name}
          close={() => open(null)}
        >
          {modal === "info" ? (
            <Notes mode={mode} />
          ) : (
            <Details {...{ mode, item: modal, n, soft }} />
          )}
        </Modal>
      )}
    </div>
  );
}
