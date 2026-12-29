import { chromium } from "playwright";
import assert from "node:assert/strict";
import { preview } from "vite";
const local = process.argv[2]
  ? null
  : await preview({ preview: { port: 4180 } });
const b = await chromium.launch({ channel: "chrome" });
try {
  for (const width of [1440, 390]) {
    const p = await b.newPage({ viewport: { width, height: 950 } });
    const issues = [];
    p.on("pageerror", (e) => issues.push(e.message));
    p.on("response", (r) => {
      if (r.status() >= 400) issues.push(r.url() + ": " + r.status());
    });
    p.setDefaultTimeout(8000);
    const el = (t) => p.locator(t);
    const click = (t) => p.getByText(t, { exact: true }).first().click();
    const pin = (t) => el('[data-pin="' + t + '"]');
    const load = async (t) => {
      await click("Схемы");
      await click(t);
    };
    const snapshot = async (t) => {
      assert.equal(
        await p.evaluate(() => document.documentElement.scrollWidth),
        width,
        t,
      );
      if (process.env.SCREENSHOTS)
        await p.screenshot({ path: t + width + ".tmp.png", fullPage: true });
    };
    await p.goto(process.argv[2] || local.resolvedUrls.local[0], {
      waitUntil: "networkidle",
    });
    await snapshot("start");
    assert.equal(await el(".node").count(), 1);
    assert.equal(await el(".wire").count(), 0);
    await el(".start-wire.supply").click();
    assert.equal(await el(".modal .choice").count(), 3);
    await p.keyboard.press("Escape");
    await load("Три электропечи");
    assert.equal(await el(".node").count(), 6);
    assert.equal(await el(".wire").count(), 5);
    await click("Монтаж");
    assert.equal(await el(".guide .cable-row").count(), 5);
    assert((await el(".guide").innerText()).includes("Power Out 3"));
    await snapshot("guide");
    await click("Схема");
    await pin("split-1:outputs:1").click();
    await click("Снять провод");
    assert((await el(".stats").innerText()).includes("6 Вт"));
    await snapshot("loose");
    await pin("5-2:inputs:0").click();
    await pin("battery:outputs:0").click();
    assert((await el(".connect-tip").innerText()).includes("занят"));
    await pin("split-1:outputs:1").click();
    assert((await el(".stats").innerText()).includes("9 Вт"));
    await pin("5-1:inputs:0").click();
    await click("Снять провод");
    await pin("split-1:outputs:0").dragTo(pin("5-1:inputs:0"));
    assert((await el(".stats").innerText()).includes("9 Вт"));
    await click("Сохранить");
    await p.reload({ waitUntil: "networkidle" });
    assert.equal(await el(".node").count(), 1);
    await load("Моя сохранённая схема");
    assert((await el(".mode").innerText()).includes("Вручную"));
    await el(".plus-el").click();
    await el(".modal .choice").nth(2).click();
    assert.equal(await el(".node").count(), 7);
    await el(".mode").click();
    await click("Собрать автоматически");
    await el(".disconnect input").click();
    await click("Вкл");
    assert((await el(".stats strong").nth(1).innerText()).includes("0 Вт"));
    await load("Печи и турель");
    await snapshot("mixed");
    await el('[data-node="branch-1"]').click();
    await el(".modal .step input").fill("94");
    assert((await el(".stats strong").nth(1).innerText()).includes("10 Вт"));
    await p.keyboard.press("Escape");
    await load("Пустая схема");
    await click("Добавить устройство");
    await el(".modal .choice").nth(2).click();
    await el(".device .step button").last().click();
    await el(".device .step button").last().click();
    assert.equal(await el(".node").count(), 5);
    assert.equal(await el(".wire").count(), 4);
    await load("Пример · База");
    await snapshot("base");
    await click("Чаи и пироги");
    await snapshot("tea");
    await click("Рудный чай");
    assert.equal(await el(".brew-step").count(), 3);
    assert.equal(await el(".brew-slots img").count(), 12);
    await el(".modal-tier").selectOption("3");
    await snapshot("cream");
    assert.equal(await el(".brew-step").count(), 4);
    await el(".modal .step input").fill("3");
    assert((await el(".modal").innerText()).includes("96 шт."));
    await p.keyboard.press("Escape");
    for (const tier of [0, 1, 2, 3, 4]) {
      await el(".filters select").selectOption(String(tier));
      assert.equal(await el(".recipe").count(), tier < 3 ? 10 : 9);
      await el(".cards img").evaluateAll((imgs) =>
        Promise.all(imgs.map((i) => i.decode())),
      );
    }
    await click("Пироги");
    await click("Рыбный");
    await p.keyboard.press("Escape");
    await click("Рейды");
    await el(".mode-0").waitFor();
    assert.equal(await el(".raid-item").count(), 22);
    await el(".raid-search input").fill("каменная");
    await el(".raid-controls select").first().selectOption("0");
    assert.equal(await el(".raid-item").count(), 1);
    await el(".raid-controls select").last().selectOption("1");
    assert((await el(".raid-table").innerText()).includes("167"));
    await click("Мягкая сторона");
    await el(".mode-1").waitFor();
    assert.equal(await el(".raid-item").count(), 34);
    await el(".raid-item").first().click();
    await el(".modal").waitFor();
    await p.keyboard.press("Escape");
    await click("Молотки на двери");
    await el(".mode-2").waitFor();
    assert.equal(await el(".raid-item").count(), 15);
    await el(".raid-search input").fill("гараж");
    await el(".target-count input").fill("2");
    assert.equal(await el(".raid-table td b").first().innerText(), "108");
    await snapshot("hammer");
    console.log(width, issues);
    assert.equal(issues.length, 0);
    await p.close();
  }
} finally {
  await b.close();
  await local?.close();
}
