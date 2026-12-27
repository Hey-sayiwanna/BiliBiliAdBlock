import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import vm from "node:vm";
import { gzipSync } from "node:zlib";
import { MainListReply } from "@biliverse/protobuf/bilibili/main/community/reply/v1/reply.js";
import { runSurge, surgeUngzip } from "./surge-runtime.mjs";

const moduleText = fs.readFileSync(new URL("../bilibiliADBLOCk", import.meta.url), "utf8");
const source = fs.readFileSync(new URL(`../${moduleText.match(/bilibili-fast-ad = .*script-path=\S+\/main\/(\S+)/)[1]}`, import.meta.url), "utf8");
const MAIN = "https://grpc.biliapi.net/bilibili.main.community.reply.v1.Reply/MainList";
const PROGRESS = "https://grpc.biliapi.net/bilibili.app.viewunite.v1.View/ViewProgress";
const frame = (msg, zip) => { const d = zip ? gzipSync(msg) : Buffer.from(msg), h = Buffer.alloc(5); h[0] = zip ? 1 : 0; h.writeUInt32BE(d.length, 1); return Uint8Array.from(Buffer.concat([h, d])); };
const field = name => MainListReply.fields.find(f => f.localName === name).T();
const list = o => MainListReply.toBinary(MainListReply.create({ cursor: field("cursor").create({ next: 2n }), ...o }));
const response = body => ({ status: 200, headers: { "content-type": "application/grpc" }, body });
const reply = message => { const R = field("replies"), C = R.fields.find(f => f.localName === "content").T(); return R.create({ id: 1n, content: C.create({ message }) }); };

test("comments without ads pass through untouched", async () => {
  const body = frame(list({ replies: [reply("普通评论 https://b23.tv/abc")] }), true);
  const result = await runSurge(MAIN, response(body), { requestHeaders: { "x-bili-moss-engine-type": "0" } });
  assert.deepEqual(result.body, body);
});

test("comment ad card and promoted top reply are removed, normal replies stay", async () => {
  const body = frame(list({ replies: [reply("普通")], topReplies: [reply("买它 https://b23.tv/cm-x"), reply("置顶")], cm: field("cm").create({}) }), true);
  const result = await runSurge(MAIN, response(body));
  const out = MainListReply.fromBinary(result.body.subarray(5));
  assert.equal(out.cm, undefined);
  assert.deepEqual(out.topReplies.map(r => r.content.message), ["置顶"]);
  assert.deepEqual(out.replies.map(r => r.content.message), ["普通"]);
});

function request(url, msg, store, net) {
  return new Promise(resolve => vm.runInNewContext(source, {
    console, $utils: { ungzip: surgeUngzip },
    $persistentStore: { read: k => store[k] ?? null, write: (v, k) => { store[k] = v; return true; } },
    $httpClient: { post: net }, $request: { url, method: "POST", headers: {}, body: frame(Uint8Array.from(msg), true) }, $done: r => resolve(r ?? {}),
  }));
}
const progress = [8, 0xc7, 0xb4, 0x84, 0xf8, 0xfe, 0xe5, 0x1a, 16, 1];
const first = [8, 0xc7, 0xb4, 0x84, 0xf8, 0xfe, 0xe5, 0x1a, 16, 1, 82, 2, 8, 20, 98, 0];

test("preloaded comments are served once, refresh and next page use the network", async () => {
  const store = {}, body = frame(list({ replies: [reply("a")] }), true);
  const net = (o, cb) => cb(null, { status: 200, headers: {} }, body);
  await request(PROGRESS, progress, store, net);
  assert.equal((await request(MAIN, first.concat([26, 2, 24, 2]), { ...store }, net)).response, undefined);
  const hit = await request(MAIN, first, store, net);
  assert.deepEqual(Buffer.from(hit.response.body), Buffer.from(body));
  assert.equal(hit.response.trailers["grpc-status"], "0");
  assert.equal((await request(MAIN, first, store, net)).response, undefined);
});

test("failed preload falls back to the network", async () => {
  const store = {}, net = (o, cb) => cb("timeout");
  await request(PROGRESS, progress, store, net);
  assert.equal((await request(MAIN, first, store, net)).response, undefined);
});

test("compressed ads are removed even when the native ungzip gives nothing back", async () => {
  const body = frame(list({ replies: [reply("普通")], cm: field("cm").create({}) }), true);
  for (const ungzip of [surgeUngzip, () => undefined, () => new Uint8Array(3)]) {
    const out = await new Promise(resolve => vm.runInNewContext(source, {
      console, $utils: { ungzip }, $request: { url: MAIN, headers: {} }, $response: response(body), $done: r => resolve(r ?? {}),
    }));
    assert.equal(MainListReply.fromBinary(out.body.subarray(5)).cm, undefined);
  }
});
