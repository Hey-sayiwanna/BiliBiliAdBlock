import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import vm from "node:vm";

const source = fs.readFileSync(new URL("../scripts/bilibili-layout.v1.5.8.js", import.meta.url), "utf8");
const TAB = "https://app.bilibili.com/x/resource/show/tab/v2?build=87600100";
const MINE = "https://app.bilibili.com/x/v2/account/mine?build=87600100";
function run(url, body, store = {}) {
  let result, calls = 0;
  vm.runInNewContext(source, {
    $request: { url, headers: {} }, ...(body === undefined ? {} : { $response: { body: typeof body === "string" ? body : JSON.stringify(body) } }),
    $persistentStore: { read: k => store[k] ?? null, write: (v, k) => { store[k] = v; return true; } },
    $done: r => { calls++; result = r; },
  });
  assert.equal(calls, 1);
  return result;
}
const plain = o => JSON.parse(JSON.stringify(o));
const server = () => ({ code: 0, data: { tab: [{ id: 1, name: "直播", pos: 1 }], top: [], bottom: [{ id: 2, name: "首页", pos: 1 }, { id: 3, name: "会员购", pos: 2 }], other: 7 } });
const save = (store, value) => JSON.parse(run(`https://app.bilibili.com/heybili/save?d=${encodeURIComponent(JSON.stringify(value))}&_t=1`, undefined, store).response.body);

test("nothing saved: B站原样", () => assert.deepEqual(plain(run(TAB, server())), {}));

test("saved layout is applied, 首页 and 我的 always stay", () => {
  const store = {};
  assert.equal(save(store, { on: 1, tab: ["545", "2037", "bad"], def: "2037", bottom: ["mall"], top: ["messages"], more: ["search"], left: "mine" }).ok, true);
  const out = JSON.parse(run(TAB, server(), store).body).data;
  assert.deepEqual(out.tab.map(x => [x.id, x.pos, x.default_selected ?? 0]), [[545, 1, 0], [2037, 2, 1]]);
  assert.deepEqual(out.bottom.map(x => [x.name, x.pos]), [["首页", 1], ["会员购", 2], ["我的", 3]]);
  assert.equal(out.other, 7);
});

test("layout saved in Enhanced is taken over until the user decides here", () => {
  const store = { Biliverse: JSON.stringify({ Enhanced: { Settings: { Home: { Tab: ["2037"], Tab_default: "2037" }, Bottom: "[\"home\",\"dynamic\",\"mine\"]" } } }) };
  assert.deepEqual(JSON.parse(run(TAB, server(), store).body).data.bottom.map(x => x.id), ["home", "dynamic", "mine"]);
  save(store, { on: 0 });
  assert.deepEqual(plain(run(TAB, server(), store)), {});
});

test("我的 page gets exactly one entry after 设置", () => {
  const page = { code: 0, data: { sections_v2: [{ title: "更多服务", items: [{ id: 1, title: "设置", uri: "bilibili://user_center/setting" }, { id: 2, title: "其他", uri: "x" }] }] } };
  const store = { HeyBili_layout: "{\"on\":0,\"mine\":0}" };
  const once = run(MINE, page, store).body;
  assert.deepEqual(JSON.parse(once).data.sections_v2[0].items.map(x => x.title), ["设置", "Hey BILIBILI", "其他"]);
  assert.equal(run(MINE, once, store).body, once);
});

test("我的 page is slimmed by name or link, whatever the ids are", () => {
  const item = (id, title, uri = "x") => ({ id, title, uri });
  const data = { live_tip: { text: "年报" }, vip: { type: 1 }, sections_v2: [
    { items: [item(396, "离线缓存"), item(397, "历史", "bilibili://user_center/history")] },
    { title: "创作中心", items: [item(171, "创作中心"), item(174, "有奖活动")] },
    { title: "我的服务", items: [item(404, "我的钱包"), item(3046, "必火推广")] },
    { title: "更多服务", items: [item(812, "听视频"), item(410, "设置", "bilibili://user_center/setting")] },
  ] };
  const out = JSON.parse(run(MINE, { code: 0, data }).body).data;
  assert.deepEqual(out.sections_v2.map(s => s.items.map(x => x.title)), [["离线缓存", "历史"], ["我的钱包"], ["设置", "Hey BILIBILI"]]);
  assert.equal(out.live_tip, undefined); assert.deepEqual(out.vip, { type: 1 });
});

test("without a recognisable 设置 nothing is removed", () => {
  const out = JSON.parse(run(MINE, { code: 0, data: { sections_v2: [{ title: "新版", items: [{ title: "必火推广", uri: "y" }] }] } }).body).data;
  assert.deepEqual(out.sections_v2[0].items.map(x => x.title), ["必火推广", "Hey BILIBILI"]);
});

test("unknown or broken answers pass through", () => {
  for (const body of ["", "x".repeat(40), "{\"code\":-101,\"message\":\"未登录\"}", "{\"code\":0,\"data\":null,\"message\":\"0\"}", "{\"code\":0,\"data\":{\"sections_v2\":null}}"])
    for (const url of [TAB, MINE]) assert.deepEqual(plain(run(url, body, { HeyBili_layout: "{\"on\":1}" })), {});
});
