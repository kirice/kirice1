import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const read = (name) => readFileSync(join(root, name), "utf8");
const html = read("index.html");
const css = read("style.css");
const js = read("script.js");

test("main document has Russian language and mobile viewport", () => {
  assert.match(html, /<html[^>]*lang="ru"/);
  assert.match(html, /name="viewport"[^>]*width=device-width/);
});

test("all local anchor links point to existing IDs", () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(ids).size, ids.length, "HTML contains duplicate IDs");
  const idSet = new Set(ids);
  const missing = [...html.matchAll(/href="#([^"]+)"/g)]
    .map((match) => match[1])
    .filter((id) => !idSet.has(id));
  assert.deepEqual(missing, [], "Some in-page links have no target");
});

test("every ID selector used by JavaScript exists in the document", () => {
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));
  const selectors = [...js.matchAll(/querySelector(?:All)?\(\s*["']#([A-Za-z][\w-]*)["']/g)]
    .map((match) => match[1]);
  const missing = [...new Set(selectors)].filter((id) => !ids.has(id));
  assert.deepEqual(missing, [], "JavaScript refers to missing HTML IDs");
});

test("all buttons declare an explicit button type", () => {
  const buttons = [...html.matchAll(/<button\b[^>]*>/gi)].map((match) => match[0]);
  assert.ok(buttons.length > 0, "No buttons found");
  for (const button of buttons) {
    assert.match(button, /\btype="button"/i, `Button is missing type="button": ${button}`);
  }
});

test("progressive enhancement keeps content visible without JavaScript", () => {
  assert.match(css, /\.reveal\s*\{[^}]*opacity:\s*1/s);
  assert.match(css, /\.js\s+\.reveal\s*\{[^}]*opacity:\s*0/s);
  assert.match(js, /document\.documentElement\.classList\.add\(["']js["']\)/);
});

test("mobile layout and reduced-motion support are present", () => {
  assert.match(css, /@media\s*\(max-width:\s*640px\)/);
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
});

test("required static assets and custom 404 page exist", () => {
  for (const file of ["favicon.svg", "404.html", "robots.txt"]) {
    assert.ok(existsSync(join(root, file)), `Missing ${file}`);
  }
  assert.match(html, /href="\.\/style\.css"/);
  assert.match(html, /src="\.\/script\.js"/);
});


test("theme toggle is accessible and has persistent-theme support", () => {
  assert.match(html, /id="themeToggle"[^>]*aria-pressed="false"/);
  assert.match(js, /localStorage\.getItem\(["']greeting-card-theme["']\)/);
  assert.match(js, /localStorage\.setItem\(["']greeting-card-theme["']/);
  assert.match(js, /themeToggle\?\.addEventListener\(["']click["']/);
  assert.match(css, /html\[data-theme="light"\]/);
});


test("the hidden star is keyboard-accessible and reveals its message", () => {
  assert.match(html, /id="secretButton"[^>]*aria-label="Найти маленький секрет"/);
  assert.match(html, /id="secretNote"[^>]*aria-live="polite"/);
  assert.match(html, /id="secretNote"[^>]*hidden/);
  assert.match(js, /secretButton\?\.addEventListener\(["']click["']/);
  assert.match(js, /secretNote\.hidden=false/);
  assert.match(css, /\.secret-star:focus-visible/);
});

test("personal card creator is present and safely handles shareable content", () => {
  const creator = read("create.html");
  const creatorJs = read("create.js");
  const creatorCss = read("create.css");
  assert.ok(existsSync(join(root, "create.html")));
  assert.ok(existsSync(join(root, "create.js")));
  assert.ok(existsSync(join(root, "create.css")));
  assert.match(html, /href="\.\/create\.html"/);
  assert.match(creator, /maxlength="240"/);
  assert.match(creator, /name="mood" value="warm"/);
  assert.match(creator, /id="cardResult"[^>]*hidden/);
  assert.match(creatorJs, /searchParams\.set\("message"/);
  assert.match(creatorJs, /searchParams\.set\("mood"/);
  assert.match(creatorJs, /resultMessage\.textContent=safeMessage/);
  assert.match(creatorJs, /slice\(0,maxLength\)/);
  assert.match(creatorJs, /Object\.hasOwn\(moodInfo,value\)/);
  assert.doesNotMatch(creatorJs, /innerHTML\s*=/);
  assert.match(creatorCss, /@media\(max-width:640px\)/);
});
