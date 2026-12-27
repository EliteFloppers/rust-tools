import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  Plus,
  Minus,
  Scan,
  Network,
  List,
  Maximize,
  X,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Unplug,
  Trash2,
  Cable,
  Settings2,
  Focus,
} from "lucide-react";
import { img, Modal, Step } from "./main";
import { addPart, removePart, socketError, wire, fittings } from "./wiring";
import { layout } from "./layout";

const color = (n) =>
  n.source || n.kind === "combiner"
    ? "orange"
    : n.kind === "battery"
      ? "green"
      : n.load
        ? n.powered
          ? "blue"
          : "red"
        : "purple";
const wireColor = (c, e) =>
  !e.watts
    ? "muted"
    : c.byId[e.to].kind === "battery" || c.byId[e.to].kind === "combiner"
      ? "orange"
      : c.byId[e.to].load
        ? "blue"
        : "green";
function brief(n, s) {
  if (n.source) return n.available[0] + " Вт";
  if (n.load)
    return n.powered
      ? "Расход " + n.usage + " Вт"
      : n.incoming + " из " + n.watts + " Вт";
  if (n.kind === "battery")
    return +s.pct.toFixed(2) + "%  ·  " + n.available[0] + " Вт";
  if (n.kind === "switch") return n.on ? "Включён" : "Выключен";
  if (n.kind === "branch") return "Branch Out: " + n.setting + " Вт";
  return n.english;
}
const fullTitle = (n, side, i) => n.title + " · " + n[side][i];
const equal = (a, b) =>
  a && b && a.id === b.id && a.side === b.side && a.i === b.i;
const pin = (id, side, i) => ({ id, side, i });
function port(n, side, i, v) {
  const input = side === "inputs",
    sign = input ? -1 : 1;
  const count = n[side].length;
  const offset = (i - (count - 1) / 2) * (v ? 54 : 34);
  return v ? [offset, 72 * sign] : [88 * sign, offset - (count > 1 ? 16 : 10)];
}
function Block({ n, s, x, y, vertical, start, select, selected, inspect }) {
  const split = n.kind === "split" || n.kind === "branch";
  const photo = vertical ? 56 : split ? 64 : 73;
  return (
    <g
      transform={"translate(" + x + " " + y + ")"}
      className={"node " + color(n)}
      data-node={n.id}
      onPointerDown={(e) => start(e, n.id)}
      role="button"
      tabIndex="0"
      aria-label={n.title}
      onKeyDown={(e) => {
        if (e.target === e.currentTarget && e.key === "Enter") inspect(n);
      }}
    >
      <rect
        x="-88"
        y="-72"
        width="176"
        height="144"
        rx="12"
        fill="#1e2229"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <image
        href={"./items/" + n.img + ".png"}
        x={-photo / 2 - (split && !vertical ? 5 : 0)}
        y={vertical ? -51 : -64}
        width={photo}
        height={photo}
      />
      {n.number && (
        <text x="-60" y="-49" className="ordinal">
          {n.number}
        </text>
      )}
      <text
        y={vertical ? 23 : 31}
        className="node-title"
        fontSize={n.name.length > 16 ? 14 : 16}
      >
        {n.name}
      </text>
      <text
        y={vertical ? 43 : 54}
        fill="currentColor"
        fontSize="15"
        fontWeight="600"
      >
        {brief(n, s)}
      </text>
      {["inputs", "outputs"].flatMap((side) =>
        n[side].map((name, i) => {
          const input = side === "inputs",
            p = pin(n.id, side, i);
          const [px, py] = port(n, side, i, vertical);
          const edge = (input ? n.ins : n.outs)[i];
          const label = input
            ? "IN"
            : n.kind === "branch" && i === 0
              ? "BR"
              : name === "Passthrough"
                ? "PASS"
                : "OUT";
          const num =
            n[side].length > 1 && n.kind !== "branch" ? " " + (i + 1) : "";
          const picked = equal(selected, p);
          return (
            <g
              key={side + i}
              className={"socket " + (picked ? "picked" : "")}
              data-pin={n.id + ":" + side + ":" + i}
              transform={"translate(" + px + " " + py + ")"}
              onPointerDown={(e) => {
                e.stopPropagation();
                start(e, null, p);
              }}
              role="button"
              aria-label={fullTitle(n, side, i)}
              tabIndex="0"
              onKeyDown={(e) => {
                if (e.key === "Enter") select(p);
              }}
            >
              <title>
                {name} · {edge ? edge.watts + " Вт" : "свободно"}
              </title>
              <text
                dy={vertical ? (input ? 15 : -9) : 4}
                dx={vertical ? 0 : input ? 12 : -12}
                textAnchor={vertical ? "middle" : input ? "start" : "end"}
              >
                {label + num}
              </text>
              <circle r="14" fill="transparent" />
              <circle
                r="7"
                fill="#14171d"
                stroke="currentColor"
                strokeWidth="2.2"
              />
              {edge && <circle r="3.4" fill="currentColor" />}
            </g>
          );
        }),
      )}
    </g>
  );
}
function Connection({ c, e, coords, vertical, open }) {
  const from = c.byId[e.from],
    to = c.byId[e.to];
  const endpoint = (n, side, i) =>
    port(n, side, i, vertical).map((d, j) => d + coords[n.id][j]);
  const [x, y] = endpoint(from, "outputs", e.out),
    [u, v] = endpoint(to, "inputs", e.inlet);
  const m = (x + u) / 2,
    h = (y + v) / 2,
    dx = Math.max(40, Math.abs(u - x) * 0.62),
    dy = Math.max(40, Math.abs(v - y) * 0.62);
  const path = vertical
    ? "M" +
      x +
      "," +
      y +
      " C" +
      x +
      "," +
      (y + dy) +
      " " +
      u +
      "," +
      (v - dy) +
      " " +
      u +
      "," +
      v
    : "M" +
      x +
      "," +
      y +
      " C" +
      (x + dx) +
      "," +
      y +
      " " +
      (u - dx) +
      "," +
      v +
      " " +
      u +
      "," +
      v;
  return (
    <g
      className={"wire " + wireColor(c, e)}
      onPointerDown={(ev) => ev.stopPropagation()}
      onClick={() => open(e)}
      role="button"
      tabIndex="0"
      aria-label={
        fullTitle(from, "outputs", e.out) +
        " → " +
        fullTitle(to, "inputs", e.inlet)
      }
      onKeyDown={(ev) => {
        if (ev.key === "Enter") open(e);
      }}
    >
      <title>
        {from.outputs[e.out]} → {to.inputs[e.inlet]} · {e.watts} Вт
      </title>
      <path d={path} stroke="transparent" strokeWidth="14" fill="none" />
      <path
        d={path}
        stroke="currentColor"
        strokeWidth="2.5"
        strokeDasharray={e.watts ? undefined : "6 4"}
        fill="none"
      />
      <g transform={"translate(" + m + " " + h + ")"}>
        <rect
          x="-34"
          y="-13"
          rx="6"
          width="68"
          height="26"
          fill="#191e25"
          stroke="currentColor"
          strokeOpacity=".65"
        />
        <text
          x={vertical ? 0 : -4}
          y="5"
          fontSize="14"
          fontWeight="600"
          fill="currentColor"
        >
          {e.watts} Вт
        </text>
        {!vertical && (
          <path
            d="M21 -4 L26 0 L21 4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          />
        )}
      </g>
    </g>
  );
}
function CableRow({ c, e, index, open }) {
  const a = c.byId[e.from],
    b = c.byId[e.to];
  return (
    <button className="cable-row" onClick={() => open(e)}>
      {index != null && <small>{index + 1}</small>}
      <span>
        {a.title}
        <b className={color(a)}>
          {a.outputs[e.out]}
          {a.kind === "branch" && e.out === 0 ? " · " + a.setting + " Вт" : ""}
        </b>
      </span>
      <ArrowRight />
      <span>
        {b.title}
        <b className={color(b)}>{b.inputs[e.inlet]}</b>
      </span>
      <b className={wireColor(c, e)}>{e.watts} Вт</b>
    </button>
  );
}

function Guide({ c, open, inspect }) {
  const steps = c.order.flatMap((n) => n.outs.filter(Boolean));
  return (
    <div className="guide">
      <div className="row">
        <h2>Порядок подключения</h2>
        <span>{steps.length} соед.</span>
      </div>
      <p>
        Выбери Wire Tool. В каждой строке сначала подключи левый разъём, затем
        правый. Справа указана доступная мощность.
      </p>
      {c.order
        .filter((n) => n.kind === "branch")
        .map((n) => (
          <button className="branch-set" key={n.id} onClick={() => inspect(n)}>
            <Settings2 />
            {n.title} · E → Branch Out = {n.setting} Вт
          </button>
        ))}
      {steps.map((e, i) => (
        <CableRow c={c} e={e} index={i} key={i} open={open} />
      ))}
      {!steps.length && (
        <p>Соединений пока нет. Добавь устройства или выбери готовую схему.</p>
      )}
      {c.offline.length > 0 && (
        <p className="red">
          Без питания: {c.offline.map((n) => n.title).join(", ")}
        </p>
      )}
    </div>
  );
}
function PartInfo({ n, c, s, modify, remove, select, open, show, close }) {
  const descriptions = {
    battery:
      "Для питания устройств есть один Power Output. Fully Charged — отдельный сигнал. АКБ расходует только мощность работающих приборов.",
    combiner:
      "Складывает мощность двух входов. Для следующего источника добавь ещё один сумматор.",
    split:
      "Делит мощность между подключёнными выходами поровну. Лишние ватты получают первые по номеру выходы. Сам делитель расходует 0 Вт.",
    branch:
      "Зажми E и задай мощность Branch Out. Остаток поступает в Power Out. Настройка резерва не увеличивает расход АКБ сама по себе.",
    switch:
      "Подаёт всю входную мощность на выход, если включён. Собственный расход 0 Вт.",
    5: "У электропечи только силовой вход. Для трёх печей подключи каждую к отдельному выходу делителя.",
  };
  return (
    <>
      <div className="part-head">
        {img(n.img, 68)}
        <div>
          <b className={color(n)}>{n.english || n.name}</b>
          <small>
            {n.load
              ? "Доступно " +
                n.incoming +
                " Вт · Нужно " +
                n.watts +
                " Вт · Расход " +
                n.usage +
                " Вт"
              : n.source
                ? "Выработка " + n.available[0] + " Вт"
                : "На входе " + n.incoming + " Вт"}
          </small>
        </div>
      </div>
      <p>
        {descriptions[n.kind] ||
          (n.source
            ? "Подключи к АКБ или к одному из двух входов сумматора."
            : n.outputs.length
              ? "Оставшаяся мощность доступна следующему устройству."
              : "Силового выхода нет.")}
      </p>
      {n.kind === "branch" && (
        <div className="row pin-setting">
          Branch Out, Вт{" "}
          <Step
            min={1}
            max={100}
            n={n.setting}
            set={(setting) => modify(n, { setting })}
          />
        </div>
      )}
      {n.kind === "switch" && (
        <button
          className={n.on ? "green" : ""}
          onClick={() => modify(n, { on: !n.on })}
        >
          {n.on ? "Выключить" : "Включить"}
        </button>
      )}
      {["inputs", "outputs"].map(
        (side) =>
          n[side].length > 0 && (
            <div key={side} className="pin-section">
              <div className="label">
                {side === "inputs" ? "ВХОДЫ · IN" : "ВЫХОДЫ · OUT"}
              </div>
              {n[side].map((label, i) => {
                const input = side === "inputs",
                  e = (input ? n.ins : n.outs)[i];
                const peer = e ? c.byId[input ? e.from : e.to] : null;
                return (
                  <button
                    className="pin-row"
                    key={label}
                    onClick={() => (e ? open(e) : select(pin(n.id, side, i)))}
                  >
                    <span>
                      {label}
                      <small>
                        {peer
                          ? peer.title +
                            " · " +
                            (input ? peer.outputs[e.out] : peer.inputs[e.inlet])
                          : "Свободно · подключить"}
                      </small>
                    </span>
                    <b>{input ? e?.watts || 0 : n.available[i]} Вт</b>
                    {e ? <Cable /> : <Plus />}
                  </button>
                );
              })}
            </div>
          ),
      )}
      {n.other.length > 0 && (
        <>
          <p>Сигналы и управление · только справочно</p>
          {n.other.map((t) => (
            <small key={t}>{t}</small>
          ))}
        </>
      )}
      <div className="row part-actions">
        {(n.source || n.load || n.kind === "battery") && (
          <button
            onClick={() => {
              show(n.source ? 1 : n.load ? 0 : 2);
              close();
            }}
          >
            Настройки
          </button>
        )}
        {n.kind !== "battery" && (
          <button className="red" onClick={() => remove(n)}>
            <Trash2 />
            Убрать
          </button>
        )}
      </div>
    </>
  );
}

export function Graph({ s, c, change, show, count, toggle }) {
  const [list, view] = useState(false),
    [full, expand] = useState(false),
    [dialog, setDialog] = useState(null);
  const [selected, pick] = useState(null),
    [notice, notify] = useState(""),
    [preview, previewWire] = useState(null);
  const [width, resize] = useState(window.innerWidth),
    [cam, setCam] = useState({ z: 1, x: 0, y: 0 });
  const svg = useRef(),
    drag = useRef();
  const vertical = width < 600;
  const frame = useMemo(() => layout(c, vertical), [c, vertical]);
  const { z, x, y } = cam;
  const { width: W, height: H, coords: points } = frame;
  const coords = {};
  for (const [id, [u, v]] of Object.entries(points)) {
    const [dx, dy] = s.pos?.[(vertical ? "v" : "h") + id] || [0, 0];
    coords[id] = [
      u + dx + (W - frame.actualWidth) / 2,
      v + dy + (H - frame.actualHeight) / 2,
    ];
  }
  const close = () => setDialog(null);
  const cancel = () => {
    pick(null);
    notify("");
    previewWire(null);
  };
  const fit = () => setCam({ z: 1, x: 0, y: 0 });
  const signature = c.nodes.map((n) => n.id).join();
  useEffect(() => {
    cancel();
    fit();
    close();
  }, [signature, vertical]);
  useEffect(() => {
    const handler = () => resize(window.innerWidth);
    const esc = (e) => {
      if (e.key === "Escape") {
        if (dialog) close();
        else if (selected || notice) cancel();
        else expand(false);
      }
    };
    window.addEventListener("resize", handler);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("resize", handler);
      window.removeEventListener("keydown", esc);
    };
  }, [dialog, selected, notice]);
  function zoom(factor, px = 0, py = 0) {
    setCam((old) => {
      const next = Math.max(
          0.4,
          Math.min(Math.max(5, H / 240, W / 500), old.z * factor),
        ),
        r = next / old.z;
      return { z: next, x: px - (px - old.x) * r, y: py - (py - old.y) * r };
    });
  }
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    function wheel(e) {
      e.preventDefault();
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(
        el.getScreenCTM().inverse(),
      );
      zoom(e.deltaY < 0 ? 1.16 : 1 / 1.16, p.x - W / 2, p.y - H / 2);
    }
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, [list, W, H]);
  const inspect = (n) => setDialog({ id: n.id });
  const open = (e) => setDialog({ index: e.index });
  function manual(plan, reset = false) {
    const qty = Array(s.qty.length).fill(0);
    for (const n of plan.parts) if (typeof n.kind === "number") qty[n.kind]++;
    change({ manual: plan, qty, ...(reset ? { pos: {} } : {}) });
  }
  function remove(n) {
    if (!s.manual && (n.load || n.source)) count(n.kind, s.qty[n.kind] - 1);
    else if (!s.manual && n.kind === "switch")
      change({ mainSwitch: null, pos: {} });
    else manual(removePart(c.plan, n.id), true);
    close();
    cancel();
  }
  function modify(n, props) {
    if (n.kind === "switch" && !s.manual) change({ mainSwitch: props.on });
    else
      manual({
        ...c.plan,
        parts: c.plan.parts.map((a) =>
          a.id === n.id ? { ...a, ...props } : a,
        ),
      });
  }
  function select(p, base = selected) {
    close();
    view(false);
    if (equal(p, base)) {
      cancel();
      return;
    }
    const n = c.byId[p.id];
    if (!n) return;
    const edge = (p.side === "outputs" ? n.outs : n.ins)[p.i];
    if (!base) {
      if (edge) {
        open(edge);
        return;
      }
      pick(p);
      notify("");
      return;
    }
    if (p.side === base.side) {
      pick(base);
      notify("Выбери разъём на другой стороне: OUT → IN.");
      return;
    }
    const [a, b] = p.side === "inputs" ? [base, p] : [p, base];
    const link = wire(a.id, b.id, a.i, b.i);
    const error = socketError(c.plan, link);
    if (error) {
      pick(base);
      notify(error);
      return;
    }
    manual({ ...c.plan, wires: [...c.plan.wires, link] });
    cancel();
    fit();
  }
  function start(e, id, p) {
    e.stopPropagation();
    if (e.button !== 0) return;
    const el = svg.current;
    el.setPointerCapture(e.pointerId);
    const key = (vertical ? "v" : "h") + id;
    const unit = el.getScreenCTM().a;
    drag.current = {
      id,
      p,
      key,
      x: e.clientX,
      y: e.clientY,
      unit,
      origin: id ? s.pos?.[key] || [0, 0] : [x, y],
    };
  }
  function move(e) {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x,
      dy = e.clientY - d.y;
    if (Math.hypot(dx, dy) < 4 && !d.moved) return;
    d.moved = true;
    if (d.p) {
      const el = svg.current;
      const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(
        el.firstElementChild.getScreenCTM().inverse(),
      );
      const { id, side, i } = d.p;
      const [a, b] = port(c.byId[id], side, i, vertical);
      previewWire([a + coords[id][0], b + coords[id][1], pt.x, pt.y]);
    } else if (d.id) {
      change({
        pos: {
          ...s.pos,
          [d.key]: [
            d.origin[0] + dx / d.unit / z,
            d.origin[1] + dy / d.unit / z,
          ],
        },
      });
    } else
      setCam({ z, x: d.origin[0] + dx / d.unit, y: d.origin[1] + dy / d.unit });
  }
  function finish(e) {
    const d = drag.current;
    drag.current = null;
    previewWire(null);
    if (!d) return;
    if (d.p && d.moved) {
      const target = document
        .elementFromPoint(e.clientX, e.clientY)
        ?.closest("[data-pin]");
      if (!target) return;
      const [id, side, i] = target.dataset.pin.split(":");
      if (
        (d.p.side === "inputs" ? c.byId[d.p.id].ins : c.byId[d.p.id].outs)[
          d.p.i
        ]
      ) {
        notify("Разъём занят. Нажми на провод, чтобы снять его.");
        return;
      }
      select(pin(id, side, +i), d.p);
    } else if (!d.moved) {
      if (d.p) select(d.p);
      else if (d.id) inspect(c.byId[d.id]);
      else cancel();
    }
  }
  const active = dialog?.id && c.byId[dialog.id];
  const connection = c.links[dialog?.index];
  const loads = c.nodes.filter((n) => n.load);
  const failed = c.offline.length;
  const focus = () => {
    const k = Math.max(
      1,
      W / (vertical ? 490 : 1050),
      H / (vertical ? 960 : 590),
    );
    const [u, v] = coords.battery;
    setCam({ z: k, x: (W / 2 - u) * k, y: (H / 2 - v) * k });
  };
  return (
    <section className={"graph circuit " + (full ? "full" : "")}>
      <div className="bar">
        <button className={!list ? "selected" : ""} onClick={() => view(false)}>
          <Network />
          Схема
        </button>
        <button
          className={list ? "selected" : ""}
          onClick={() => {
            cancel();
            view(true);
          }}
        >
          <List />
          Монтаж
        </button>
        <button
          className="mode"
          title={
            s.manual ? "Вернуться в авторазводку" : "Перейти в ручной режим"
          }
          onClick={() => {
            if (s.manual) setDialog({ auto: true });
            else {
              manual(c.plan);
              view(false);
            }
          }}
        >
          <Cable />
          {s.manual ? "Вручную" : "Авто"}
        </button>
        {
          <button
            className="plus-el"
            aria-label="Добавить компонент"
            title="Добавить компонент"
            onClick={() => setDialog({ add: true })}
          >
            <Plus />
          </button>
        }
        <button
          className="bare end"
          aria-label="На весь экран"
          title="На весь экран"
          onClick={() => expand(!full)}
        >
          {full ? <X /> : <Maximize />}
        </button>
      </div>
      {list ? (
        <Guide {...{ c, open, inspect }} />
      ) : (
        <div className="canvas">
          <svg
            className="plane"
            ref={svg}
            viewBox={"0 0 " + W + " " + H}
            onPointerDown={(e) => start(e)}
            onPointerMove={move}
            onPointerCancel={() => {
              drag.current = null;
              previewWire(null);
            }}
            onPointerUp={finish}
          >
            <g
              transform={
                "translate(" +
                (W / 2 + x) +
                " " +
                (H / 2 + y) +
                ") scale(" +
                z +
                ") translate(" +
                -W / 2 +
                " " +
                -H / 2 +
                ")"
              }
            >
              {c.links.map((e) => (
                <Connection
                  key={e.index}
                  {...{ c, e, coords, vertical, open }}
                />
              ))}
              {c.nodes.map((n) => (
                <Block
                  key={n.id}
                  x={coords[n.id][0]}
                  y={coords[n.id][1]}
                  {...{ n, s, vertical, selected, select, start, inspect }}
                />
              ))}
              {preview && (
                <line
                  x1={preview[0]}
                  y1={preview[1]}
                  x2={preview[2]}
                  y2={preview[3]}
                  stroke="#ff8a42"
                  strokeWidth={3}
                  strokeDasharray="7 4"
                  pointerEvents="none"
                />
              )}
            </g>
          </svg>
          {(notice || (selected && c.byId[selected.id])) && (
            <button className="connect-tip" onClick={cancel}>
              {notice ||
                fullTitle(c.byId[selected.id], selected.side, selected.i) +
                  " → выбери " +
                  (selected.side === "inputs" ? "OUT" : "IN")}{" "}
              <X />
            </button>
          )}
          {c.nodes.length === 1 &&
            !selected &&
            !s.manual &&
            z === 1 &&
            x === 0 &&
            y === 0 &&
            !s.pos?.hbattery &&
            !s.pos?.vbattery && (
              <>
                <button
                  className="start-wire supply"
                  onClick={() => toggle("Добавить источник")}
                >
                  <Plus />
                  Источник
                </button>
                <button
                  className="start-wire sink"
                  onClick={() => toggle("Добавить устройство")}
                >
                  <Plus />
                  Нагрузка
                </button>
                <div className="start-label">
                  Подключи питание и потребители
                </div>
              </>
            )}
          <div className="zoom">
            <button title="Отдалить" onClick={() => zoom(0.8)}>
              <Minus />
            </button>
            {Math.round(z * 100)}%
            <button title="Приблизить" onClick={() => zoom(1.25)}>
              <Plus />
            </button>
            {c.nodes.length > 7 && (
              <button title="К аккумулятору" onClick={focus}>
                <Focus />
              </button>
            )}
            <button
              title="Центрировать"
              onClick={() => {
                fit();
                change({ pos: {} });
              }}
            >
              <Scan />
            </button>
          </div>
        </div>
      )}
      <div className="legend">
        <span className={failed || c.cycling ? "red" : "green"}>
          {failed || c.cycling ? <AlertTriangle /> : <CheckCircle2 />}
          {c.cycling
            ? "Перебои"
            : failed
              ? "Без питания: " + failed
              : !loads.length
                ? "Нет нагрузки"
                : "Под питанием: " + loads.length + " / " + loads.length}
        </span>
        <span>
          {list
            ? "Нажми на соединение для деталей"
            : s.manual
              ? "Свободный OUT → IN · «+» для компонентов"
              : c.nodes.length === 1
                ? "Готовые примеры в меню «Схемы»"
                : "На проводах указана доступная мощность"}
        </span>
      </div>
      {active && (
        <Modal title={active.title} close={close}>
          <PartInfo
            n={active}
            {...{ c, s, modify, remove, select, open, show, close }}
          />
        </Modal>
      )}
      {connection && (
        <Modal title="Подключение" close={close}>
          <CableRow
            c={c}
            e={connection}
            open={(e) => inspect(c.byId[e.from])}
          />
          <p>
            Доступно {connection.watts} Вт.
            {c.byId[connection.to].load
              ? " Потребление устройства: " +
                c.byId[connection.to].usage +
                " Вт."
              : ""}
          </p>
          {!s.manual && (
            <p>При снятии провода схема перейдёт в ручной режим.</p>
          )}
          <button
            className="red"
            onClick={() => {
              manual({
                ...c.plan,
                wires: c.plan.wires.filter((_, i) => i !== connection.index),
              });
              close();
              cancel();
              view(false);
              fit();
            }}
          >
            <Unplug />
            Снять провод
          </button>
        </Modal>
      )}
      {dialog?.auto && (
        <Modal title="Вернуться в авторазводку?" close={close}>
          <p>
            Сохранятся выбранные источники, АКБ и потребители. Ручные соединения
            и настройки распределения заменятся автоматическими.
          </p>
          <button
            className="primary"
            onClick={() => {
              change({ manual: null, pos: {}, mainSwitch: null });
              cancel();
              close();
              fit();
            }}
          >
            Собрать автоматически
          </button>
        </Modal>
      )}
      {dialog?.add && (
        <Modal title="Добавить компонент" close={close}>
          {!s.manual && (
            <p>При добавлении компонента схема перейдёт в ручной режим.</p>
          )}
          <p>
            Для подключения выбери свободный выход и вход на схеме. Провод можно
            также перетащить между разъёмами.
          </p>
          {Object.entries(fittings).map(([kind, [title, id, en]]) => (
            <button
              className="choice"
              key={kind}
              onClick={() => {
                manual(addPart(c.plan, kind), true);
                close();
                view(false);
              }}
            >
              {img(id, 34)}
              {title}
              <small>{en}</small>
              <Plus />
            </button>
          ))}
        </Modal>
      )}
    </section>
  );
}
