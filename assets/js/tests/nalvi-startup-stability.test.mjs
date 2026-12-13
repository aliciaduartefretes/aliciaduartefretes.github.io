import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import test from "node:test";
import { gzipSync } from "node:zlib";

const index = readFileSync(new URL("../../../index.html", import.meta.url), "utf8");
const loader = readFileSync(new URL("../nalvi-3d-loader.js", import.meta.url), "utf8");
const runtime = readFileSync(new URL("../nalvi-course-runtime.js", import.meta.url), "utf8");
const ui = readFileSync(new URL("../nalvi-ui.js", import.meta.url), "utf8");

test("the fictitious payment course is no longer mounted in the public app", () => {
  assert.doesNotMatch(index, /nalvi-one-time-course\.(?:js|css)/);
});

test("the initial document stays compact and defers the heavy 3D engine", () => {
  assert.ok(gzipSync(index).length < 300_000);
  assert.ok(gzipSync(runtime).length < 200_000);
  assert.ok(!index.includes('<div class="hero-art" hidden'));
  assert.match(index, /<img class="kids-hero-picture" loading="lazy"[^>]*src="carpincho-paraguayo-mascota\.png"/);
  assert.match(index, /nalvi-3d-loader\.js/);
  assert.doesNotMatch(index, /three-r152\.min\.js/);
  assert.match(loader, /ensureGame/);
  assert.match(loader, /nalvi-children-3d\.js/);
});

test("legacy pronunciation files are requested only for playback", () => {
  const scripts = runtime.match(/^const PRONUNCIATIONS=(\[[\s\S]*?\]);$/m);
  assert.ok(scripts);
  const pronunciations = JSON.parse(scripts[1]);
  assert.equal(pronunciations.length, 27);
  for (const { file } of pronunciations) {
    assert.match(file, /^\/assets\/audio\/guarani\/legacy-pronunciations\/[^/]+\.m4a$/);
    assert.ok(statSync(new URL(`../../..${file}`, import.meta.url)).size > 0);
  }
  assert.ok(!runtime.includes("data:audio/mp4;base64,"));
  assert.match(runtime, /wordAudio\.src=item\.file;\s*wordAudio\.play\(\)/);
});

test("boot does not wait for Firebase modules, authentication or academic roles", () => {
  assert.match(index, /import\("https:\/\/www\.gstatic\.com\/firebasejs\/[^/]+\/firebase-app\.js"\)/);
  assert.ok(!/^import[^\n]*www\.gstatic\.com\/firebasejs/m.test(index));
  assert.doesNotMatch(ui, /waitForMinimumIdentity|nalvi:auth-known|nalvi:role-known/);
  assert.match(ui, /finally\s*{\s*markApplicationReady\(\)/);
});

test("general lessons recover if an intervention never replaces the hidden answer button", () => {
  assert.match(index, /lesson_watchdog_recovered/);
  assert.match(index, /exerciseStage!=="reinforcement-loading"/);
  assert.match(index, /exerciseStage="reinforcement-timeout"/);
  assert.match(index, /\$\("#nalviExerciseRetry"\)\.onclick=\(\)=>\{\s*if\(phase!=="quiz"\)return;\s*renderQuiz\(\)/);
});
