import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const moduleText = fs.readFileSync(new URL("../bilibiliADBLOCk", import.meta.url), "utf8");
const prefix = "https://raw.githubusercontent.com/Hey-sayiwanna/bilibiliAdBlock/main/";
const paths = [...moduleText.matchAll(/script-path=([^,\n]+)/g)].map(match => match[1]);

test("every runtime script uses this repository and exists locally", () => {
  assert.ok(paths.length > 0);
  for (const path of paths) {
    assert.ok(path.startsWith(prefix), path);
    assert.ok(fs.existsSync(new URL(`../${path.slice(prefix.length)}`, import.meta.url)), path);
  }
});

test("bottom bar and 我的 page go to the layout script only", () => {
  const rules = moduleText.split("\n").filter(line => line.includes("type=http-response"));
  for (const path of ["/x/v2/account/mine", "/x/v2/account/mine/ipad", "/x/resource/show/tab/v2"]) {
    const hit = rules.filter(line => new RegExp(line.match(/pattern=([^,\n]+)/)[1]).test(`https://app.bilibili.com${path}?a=1`));
    assert.equal(hit.length, 1, path);
    assert.ok(hit[0].startsWith("bilibili-layout ="), path);
  }
});

test("published local JSON artifact matches its maintained source", () => {
  assert.equal(fs.readFileSync(new URL("../scripts/bilibili-json.v1.5.4.js", import.meta.url), "utf8"),
    fs.readFileSync(new URL("../scripts/bilibili-json.js", import.meta.url), "utf8"));
});

test("binary response rules: video page capped at 512KB, all others unlimited", () => {
  for (const line of moduleText.split("\n").filter(line => line.includes("type=http-response") && line.includes("binary-body-mode=1"))) {
    assert.match(line, /requires-body=true/);
    if (["Bili.Player.AdPatch =", "bilibili-fast-ad =", "bilibili-search-result-ad =", "bilibili-dynamic-ad ="].some(p => line.startsWith(p))) {
      assert.match(line, /max-size=524288/);
    } else {
      assert.match(line, /max-size=-1/);
    }
  }
});

test("default search words are untouched while search advertising is still filtered", () => {
  assert.ok(moduleText.split("\n").every(line => line.startsWith("#") || !line.includes("Search/DefaultWords")));
  assert.ok(moduleText.includes("bilibili-search-result-ad ="));
  assert.ok(moduleText.includes("Search.AD=true"));
  assert.ok(moduleText.includes("search/square"));
});

test("every script gives up after 10 seconds instead of 60", () => {
  for (const line of moduleText.split("\n").filter(line => line.includes("script-path="))) {
    assert.match(line, /timeout=10(?:,|$)/, line);
  }
});
