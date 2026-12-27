/*
 * HeyBiliBili！播放页 / 评论区轻量脚本 v1.5.6（引擎 jsc）
 *
 * v1.5.6：修好 v1.5.5 全部原样放行（流量告急、播放器下方广告、云视听小电视又冒出来）。
 *   原因：$utils.ungzip 读的是 Uint8Array 背后的整块内存，不认 subarray 的起点，
 *   直接把「去掉 5 字节帧头的那一段」递过去，它会从帧头开始读，解压必然失败。现在先 slice 复制一份再解压，
 *   并核对解压后的长度；对不上就用脚本自带的解压，不再静默放行。
 *
 * 为什么有它：原来播放页和评论区每个接口都要先加载 1.09 MB 的整包再解析，点开一个视频要同时跑 6 个，
 * 只能排队，播放地址、简介、评论都被拖慢。这里直接在 protobuf 二进制上删广告字段：
 * 没有广告就原样放行（不重新编码），有广告才改，改的内容和整包（Biliverse/ADBlock v0.7.5）一致。
 *
 * 处理的接口：
 *   Reply/MainList              评论广告卡、置顶带货、带货跳转链接
 *   viewunite View/*            简介区广告、推荐里的广告卡、推广模块、暂停页 / 结束页广告、播放中推广素材
 *   playerunite PlayViewUnite   播放器推广提示条、广告片段
 *   view.v1 TFInfo              办卡免流提示
 *   DM/DmView                   左上角「云视听小电视」图标（投票等互动弹幕保留）
 *
 * 请求阶段（只有装了「评论预加载」测试模块才会用到）：
 *   ViewProgress 发出时顺手把这个视频的第一页评论取回来存着；点「评论」时本地直接给，用一次就删。
 *   取不到、不是第一页、换了排序、超过 3 分钟，都照常走网络。
 */
const AD_LINK = /https?:\/\/(?:b23\.tv\/(?:cm|mall)|cm\.bilibili\.com\/ad-showcase-h5\/?#\/goods-select)/i;
const DROP = null;

// ---------- protobuf 二进制小工具 ----------
// 逐个字段走一遍；cb(字段号, 类型, 字段起点, 值起点, 值终点)
function walk(b, s, e, cb) {
  let i = s;
  while (i < e) {
    const at = i;
    let tag = 0, m = 1, x;
    do { if (i >= e) throw Error("tag"); x = b[i++]; tag += (x & 127) * m; m *= 128; } while (x > 127);
    const no = Math.floor(tag / 8), wt = tag % 8;
    let vs = i;
    if (wt === 0) { do { if (i >= e) throw Error("varint"); } while (b[i++] > 127); }
    else if (wt === 2) {
      let n = 0; m = 1;
      do { if (i >= e) throw Error("len"); x = b[i++]; n += (x & 127) * m; m *= 128; } while (x > 127);
      vs = i; i += n;
    } else if (wt === 5) i += 4;
    else if (wt === 1) i += 8;
    else throw Error("wire " + wt);
    if (i > e || no === 0) throw Error("range");
    cb(no, wt, at, vs, i);
  }
}
function num(b, s, e) { let v = 0, m = 1; for (let i = s; i < e; i++) { v += (b[i] & 127) * m; m *= 128; } return v; }
function varint(n) { const o = []; while (n > 127) { o.push((n % 128) | 128); n = Math.floor(n / 128); } o.push(n); return o; }
function ascii(b, s, e) {
  let t = "";
  for (let i = s; i < e; i += 8192) t += String.fromCharCode.apply(null, b.subarray(i, Math.min(e, i + 8192)));
  return t;
}
// 改写一段消息：fn 返回 undefined = 不动，DROP = 删掉这个字段，Uint8Array = 换成新内容。整段没变就返回 undefined
function edit(b, s, e, fn) {
  const parts = [];
  let from = s, size = 0;
  const push = (p) => { if (p.length) { parts.push(p); size += p.length; } };
  let changed = false;
  walk(b, s, e, (no, wt, at, vs, ve) => {
    const r = fn(no, wt, vs, ve);
    if (r === undefined) return;
    changed = true;
    push(b.subarray(from, at));
    from = ve;
    if (r !== DROP) { push(Uint8Array.from(varint(no * 8 + 2).concat(varint(r.length)))); push(r); }
  });
  if (!changed) return undefined;
  push(b.subarray(from, e));
  const out = new Uint8Array(size);
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}

// ---------- 评论 ----------
function contentIsAd(b, s, e) {
  let ad = false;
  walk(b, s, e, (no, wt, at, vs, ve) => {
    if (ad || wt !== 2) return;
    if (no === 1) ad = AD_LINK.test(ascii(b, vs, ve));
    else if (no === 5) ad = urlEntryIsAd(b, vs, ve);
  });
  return ad;
}
function urlEntryIsAd(b, s, e) {
  let ad = false;
  walk(b, s, e, (no, wt, at, vs, ve) => {
    if (ad || wt !== 2) return;
    if (no === 1) ad = AD_LINK.test(ascii(b, vs, ve));
    else if (no === 2) walk(b, vs, ve, (n2, w2, a2, s2, e2) => { if (w2 === 2 && (n2 === 4 || n2 === 13) && AD_LINK.test(ascii(b, s2, e2))) ad = true; });
  });
  return ad;
}
function replyIsAd(b, s, e) {
  let ad = false;
  walk(b, s, e, (no, wt, at, vs, ve) => { if (no === 12 && wt === 2 && contentIsAd(b, vs, ve)) ad = true; });
  return ad;
}
// 普通评论只去掉带货跳转，文字保留；楼中楼一起处理
function cleanReply(b, s, e) {
  return edit(b, s, e, (no, wt, vs, ve) => {
    if (wt !== 2) return undefined;
    if (no === 1) return cleanReply(b, vs, ve);
    if (no === 12) return edit(b, vs, ve, (n2, w2, s2, e2) => (n2 === 5 && w2 === 2 && urlEntryIsAd(b, s2, e2) ? DROP : undefined));
    return undefined;
  });
}
function mainList(b) {
  const links = AD_LINK.test(ascii(b, 0, b.length));
  return edit(b, 0, b.length, (no, wt, vs, ve) => {
    if (no === 11) return DROP;
    if (wt !== 2) return undefined;
    if (no === 28) return hasNum(b, vs, ve, 1, [3]) ? DROP : undefined;
    if (!links) return undefined;
    if ((no === 14 || no === 4 || no === 5 || no === 6) && replyIsAd(b, vs, ve)) return DROP;
    if (no === 2 || no === 14 || no === 4 || no === 5 || no === 6) return cleanReply(b, vs, ve);
    return undefined;
  });
}

// ---------- 播放页 ----------
function hasNum(b, s, e, field, list) {
  let v = 0;
  walk(b, s, e, (no, wt, at, vs, ve) => { if (no === field && wt === 0) v = num(b, vs, ve); });
  return list.includes(v);
}
function cardIsAd(b, s, e) {
  let type = 0, ad = false;
  walk(b, s, e, (no, wt, at, vs, ve) => {
    if (no === 1 && wt === 0) type = num(b, vs, ve);
    else if (no === 11) ad = true;
    else if (no === 12 && wt === 2) walk(b, vs, ve, (n2, w2, a2, s2, e2) => { if (n2 === 6 && w2 === 2 && e2 > s2) ad = true; });
  });
  return ad || type === 4 || type === 5 || type === 11;
}
const dropAdCards = (b, s, e) => edit(b, s, e, (no, wt, vs, ve) => (no === 1 && wt === 2 && cardIsAd(b, vs, ve) ? DROP : undefined));
function modules(b, s, e, field, labels) {
  return edit(b, s, e, (no, wt, vs, ve) => {
    if (no !== field || wt !== 2) return undefined;
    if (labels && hasNum(b, vs, ve, 1, [18, 29, 55])) return DROP;
    if (!hasNum(b, vs, ve, 1, [28])) return undefined;
    return edit(b, vs, ve, (n2, w2, s2, e2) => (n2 === 22 && w2 === 2 ? dropAdCards(b, s2, e2) : undefined));
  });
}
function viewUnite(b) {
  return edit(b, 0, b.length, (no, wt, vs, ve) => {
    if (no === 7) return DROP;
    if (no !== 5 || wt !== 2) return undefined;
    let first = true;
    return edit(b, vs, ve, (n2, w2, s2, e2) => {
      if (n2 !== 1 || w2 !== 2 || !first) return undefined;
      first = false;
      return edit(b, s2, e2, (n3, w3, s3, e3) => (n3 === 2 && w3 === 2 ? modules(b, s3, e3, 2, true) : undefined));
    });
  });
}
function aiRelate(b) {
  return edit(b, 0, b.length, (no, wt, vs, ve) => (no === 1 ? DROP : no === 2 && wt === 2 ? modules(b, vs, ve, 1, false) : undefined));
}
function viewProgress(b) {
  return edit(b, 0, b.length, (no, wt, vs, ve) => (no === 1 && wt === 2 ? edit(b, vs, ve, (n2) => (n2 === 1 ? DROP : undefined)) : undefined));
}
function playViewUnite(b) {
  return edit(b, 0, b.length, (no, wt, vs, ve) => {
    if (wt !== 2) return undefined;
    if (no === 9) return edit(b, vs, ve, (n2) => (n2 === 2 ? DROP : undefined));
    if (no === 10) return edit(b, vs, ve, (n2, w2, s2, e2) => {
      if (n2 !== 1 || w2 !== 2) return undefined;
      let ad = false;
      walk(b, s2, e2, (n3, w3, a3, s3, e3) => { if (n3 === 1 && w3 === 2) ad = hasNum(b, s3, e3, 3, [1]); });
      return ad ? DROP : undefined;
    });
    return undefined;
  });
}
const tfInfo = (b) => edit(b, 0, b.length, (no) => (no === 2 || no === 3 ? DROP : undefined));
const dmView = (b) => edit(b, 0, b.length, (no) => (no === 18 ? DROP : undefined));

const HANDLERS = {
  "bilibili.main.community.reply.v1.Reply/MainList": mainList,
  "bilibili.app.viewunite.v1.View/View": viewUnite,
  "bilibili.app.viewunite.v1.View/RelatesFeed": (b) => dropAdCards(b, 0, b.length),
  "bilibili.app.viewunite.v1.View/AIRelateAsync": aiRelate,
  "bilibili.app.viewunite.v1.View/ViewProgress": viewProgress,
  "bilibili.app.viewunite.v1.View/PlayPause": () => new Uint8Array(0),
  "bilibili.app.viewunite.v1.View/ViewEndPage": () => new Uint8Array(0),
  "bilibili.app.playerunite.v1.Player/PlayViewUnite": playViewUnite,
  "bilibili.app.view.v1.View/TFInfo": tfInfo,
  "bilibili.community.service.dm.v1.DM/DmView": dmView,
};

// ---------- gRPC 帧 ----------
const bytes = (x) => (x instanceof Uint8Array ? x : x && x.byteLength !== undefined ? new Uint8Array(x.buffer || x, x.byteOffset || 0, x.byteLength) : new Uint8Array(0));
// 交给 Surge 原生接口的数据一律先复制成独立的一份（见文件头 v1.5.6）
function gunzip(view) {
  const z = view.slice(), n = z.length;
  if (n < 18 || z[0] !== 31 || z[1] !== 139) throw Error("gzip");
  const size = z[n - 4] + z[n - 3] * 256 + z[n - 2] * 65536 + z[n - 1] * 16777216;
  if (size > 8388608) throw Error("size");
  let out = null;
  try { out = bytes($utils.ungzip(z)); } catch (_) { out = null; }
  return out && out.length === size ? out : inflate(z, size);
}
// 备用解压：原生接口给不出正确结果时才用
const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DX = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
function huff(len) {
  const count = new Uint16Array(16), at = new Uint16Array(16), sym = new Uint16Array(len.length);
  for (const l of len) count[l]++;
  count[0] = 0;
  for (let i = 1; i < 16; i++) at[i] = at[i - 1] + count[i - 1];
  for (let i = 0; i < len.length; i++) if (len[i]) sym[at[len[i]]++] = i;
  return { count, sym };
}
function inflate(z, size) {
  const out = new Uint8Array(size), flag = z[3];
  let p = 10, o = 0, bit = 0, have = 0;
  if (flag & 4) p += 2 + z[p] + z[p + 1] * 256;
  if (flag & 8) while (z[p++]);
  if (flag & 16) while (z[p++]);
  if (flag & 2) p += 2;
  const bits = (n) => {
    while (have < n) { if (p >= z.length) throw Error("eof"); bit |= z[p++] << have; have += 8; }
    const v = bit & ((1 << n) - 1); bit >>>= n; have -= n; return v;
  };
  const sym = (h) => {
    let code = 0, first = 0, idx = 0;
    for (let l = 1; l < 16; l++) {
      code |= bits(1);
      const c = h.count[l];
      if (code - c < first) return h.sym[idx + (code - first)];
      idx += c; first = (first + c) << 1; code <<= 1;
    }
    throw Error("huff");
  };
  let last = 0;
  while (!last) {
    last = bits(1);
    const type = bits(2);
    if (type === 0) {
      bit = 0; have = 0;
      const n = z[p] + z[p + 1] * 256; p += 4;
      if (p + n > z.length || o + n > size) throw Error("stored");
      out.set(z.subarray(p, p + n), o); p += n; o += n;
      continue;
    }
    if (type === 3) throw Error("block");
    let lit, dist;
    if (type === 1) {
      const l = new Uint8Array(288).fill(8, 0, 144).fill(9, 144, 256).fill(7, 256, 280).fill(8, 280, 288);
      lit = huff(l); dist = huff(new Uint8Array(30).fill(5));
    } else {
      const nl = bits(5) + 257, nd = bits(5) + 1, nc = bits(4) + 4, cl = new Uint8Array(19), order = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
      for (let i = 0; i < nc; i++) cl[order[i]] = bits(3);
      const hc = huff(cl), all = new Uint8Array(nl + nd);
      for (let i = 0; i < nl + nd;) {
        const s = sym(hc);
        if (s < 16) { all[i++] = s; continue; }
        const prev = s === 16 ? all[i - 1] : 0;
        let rep = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : 11 + bits(7);
        while (rep-- && i < nl + nd) all[i++] = prev;
      }
      lit = huff(all.subarray(0, nl)); dist = huff(all.subarray(nl));
    }
    for (;;) {
      const s = sym(lit);
      if (s < 256) { if (o >= size) throw Error("over"); out[o++] = s; continue; }
      if (s === 256) break;
      const len = LB[s - 257] + bits(LX[s - 257]), ds = sym(dist), d = DB[ds] + bits(DX[ds]);
      if (!(d <= o) || !(o + len <= size)) throw Error("copy");
      for (let i = 0; i < len; i++, o++) out[o] = out[o - d];
    }
  }
  if (o !== size) throw Error("short");
  return out;
}
function unpack(raw) {
  if (raw.length < 5 || raw[0] > 1) return null;
  const n = raw[1] * 16777216 + raw[2] * 65536 + raw[3] * 256 + raw[4];
  if (n !== raw.length - 5) return null; // 不是完整的一帧就不碰
  const body = raw.subarray(5);
  return raw[0] ? gunzip(body) : body;
}
// gRPC-Web：完成状态放在最后一帧里（新版 App 不用，留着兼容）
function unpackWeb(raw) {
  let i = 0, body = null;
  const trailers = {};
  while (i + 5 <= raw.length) {
    const n = raw[i + 1] * 16777216 + raw[i + 2] * 65536 + raw[i + 3] * 256 + raw[i + 4], end = i + 5 + n;
    if (end > raw.length) return null;
    if (raw[i] & 128) ascii(raw, i + 5, end).split("\r\n").forEach((l) => { const c = l.indexOf(":"); if (c > 0) trailers[l.slice(0, c).trim().toLowerCase()] = l.slice(c + 1).trim(); });
    else if (body) return null;
    else body = unpack(raw.subarray(i, end));
    i = end;
  }
  return i === raw.length && body ? { body, trailers } : null;
}
function pack(msg) {
  const out = new Uint8Array(msg.length + 5), n = msg.length;
  out[1] = (n >>> 24) & 255; out[2] = (n >>> 16) & 255; out[3] = (n >>> 8) & 255; out[4] = n & 255;
  out.set(msg, 5);
  return out;
}
const lower = (h) => { const o = {}; for (const k in h || {}) o[k.toLowerCase()] = h[k]; return o; };
const pathOf = (url) => { const m = /\/(bilibili\.[\w.]+\/\w+)(?:\?|$)/.exec(url); return m ? m[1] : ""; };
// 和原来一样补完成状态：iPad / 海外版的 Moss 引擎缺了会一直转圈，白版不能有
function statusFix(req, res) {
  const ua = String(req["user-agent"] || "");
  if (/bili-(?:universal|hd2|overseas)\//.test(ua)) return String(req["x-bili-moss-engine-type"]) === "1" && res["grpc-status"] === undefined ? "add" : "";
  if (/(?:^|\s)bili-hd\//.test(ua)) return String(req["x-bili-moss-engine-type"]) === "1" && res["grpc-status"] === undefined ? "add" : "";
  if (ua.includes("bili-inter/")) return res["grpc-status"] === "0" ? "del" : "";
  if (ua.includes("bili-blue/")) return res["grpc-status"] === undefined ? "add" : "";
  return "";
}

function onResponse() {
  const status = Number($response.status || 200), head = lower($response.headers);
  const type = String(head["content-type"] || "").split(";")[0].trim();
  const code = head["grpc-status"];
  const web = type === "application/grpc-web";
  if (status < 200 || status > 299 || (type !== "application/grpc" && type !== "application/grpc+proto" && !web) || (code !== undefined && String(code).trim() !== "0")) return $done({});
  const handler = HANDLERS[pathOf($request.url)];
  if (!handler) return $done({});
  let msg;
  const raw = bytes($response.bodyBytes || $response.body);
  if (web) {
    const w = unpackWeb(raw);
    if (!w || (w.trailers["grpc-status"] !== undefined && w.trailers["grpc-status"] !== "0")) return $done({});
    msg = handler(w.body);
    if (msg === undefined) return $done({});
    Object.assign(head, w.trailers, { "content-type": "application/grpc" });
  } else if (raw.length) {
    const body = unpack(raw);
    if (body) msg = handler(body);
  }
  const fix = statusFix(lower($request.headers), head);
  if (msg === undefined && !fix) return $done({});
  const out = {};
  if (fix === "add") head["grpc-status"] = "0";
  if (fix === "del") delete head["grpc-status"];
  out.headers = head;
  if (msg !== undefined) out.body = pack(msg);
  if ($response.trailers) out.trailers = $response.trailers;
  $done(out);
}

// ---------- 评论预加载（测试模块才会走到） ----------
const KEY = "HeyBili_reply_preload", KEEP_MS = 180000;
const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function toB64(b) {
  if (typeof btoa === "function") return btoa(ascii(b, 0, b.length));
  let o = "", i = 0;
  for (; i + 2 < b.length; i += 3) o += B64[b[i] >> 2] + B64[((b[i] & 3) << 4) | (b[i + 1] >> 4)] + B64[((b[i + 1] & 15) << 2) | (b[i + 2] >> 6)] + B64[b[i + 2] & 63];
  if (i < b.length) { const y = i + 1 < b.length ? b[i + 1] : 0; o += B64[b[i] >> 2] + B64[((b[i] & 3) << 4) | (y >> 4)] + (i + 1 < b.length ? B64[(y & 15) << 2] : "=") + "="; }
  return o;
}
function fromB64(s) {
  if (typeof atob === "function") { const t = atob(s), o = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) o[i] = t.charCodeAt(i); return o; }
  const map = {}; for (let i = 0; i < 64; i++) map[B64[i]] = i;
  const n = s.length, pad = s[n - 2] === "=" ? 2 : s[n - 1] === "=" ? 1 : 0, o = new Uint8Array((n / 4) * 3 - pad);
  for (let i = 0, p = 0; i < n; i += 4) {
    const v = (map[s[i]] << 18) | (map[s[i + 1]] << 12) | ((map[s[i + 2]] || 0) << 6) | (map[s[i + 3]] || 0);
    if (p < o.length) o[p++] = v >> 16; if (p < o.length) o[p++] = (v >> 8) & 255; if (p < o.length) o[p++] = v & 255;
  }
  return o;
}
// 稿件编号超过 2^53 时数字会失真，一律按原始字节比
const hex = (b, s, e) => { let t = ""; for (let i = s; i < e; i++) t += (b[i] < 16 ? "0" : "") + b[i].toString(16); return t; };
function loadPre() { try { return JSON.parse($persistentStore.read(KEY) || "null"); } catch (_) { return null; } }

// 只认「刚点开评论」这一种请求：这个稿件、第一页、默认排序，别的都走网络
function firstPageOid(b) {
  let oid = "", ok = true, type = 0;
  walk(b, 0, b.length, (no, wt, at, vs, ve) => {
    if (no === 1 && wt === 0) oid = hex(b, vs, ve);
    else if (no === 2 && wt === 0) type = num(b, vs, ve);
    else if (no === 4 || no === 5) return;
    else if (no === 10 && wt === 2) { if (hex(b, vs, ve) !== "0814") ok = false; }
    else if (ve > vs) ok = false;
  });
  return ok && type === 1 ? oid : "";
}
function serveReply(body) {
  const oid = firstPageOid(body);
  if (!oid) return $done({});
  const pre = loadPre(), now = Date.now();
  const hit = pre && pre.b && pre.a === oid && now >= pre.t && now - pre.t < KEEP_MS;
  const data = hit ? fromB64(pre.b) : null;
  // 不管用没用上都记一笔「这个视频的评论已经打开过」：存的只用一次，还在路上的预加载回来也不再存，下拉刷新永远拿新的
  if (!$persistentStore.write(JSON.stringify({ s: oid, t: now }), KEY) || !hit) return $done({});
  const req = lower($request.headers), headers = { "content-type": "application/grpc", "grpc-encoding": "gzip" };
  if (statusFix(req, headers) === "add") headers["grpc-status"] = "0";
  $done({ response: { status: 200, headers, body: data, trailers: { "grpc-status": "0" } } });
}
function preload(body) {
  let oid = "", at0 = 0, at1 = 0;
  walk(body, 0, body.length, (no, wt, at, vs, ve) => { if (no === 1 && wt === 0) { oid = hex(body, vs, ve); at0 = vs; at1 = ve; } });
  const old = loadPre();
  if (!oid || (old && old.a === oid && old.b && Date.now() - old.t < KEEP_MS)) return $done({});
  const msg = [8].concat(Array.from(body.subarray(at0, at1)), [16, 1, 82, 2, 8, 20, 98, 0]);
  const begin = Date.now(), headers = {}, src = lower($request.headers);
  for (const k in src) if (k[0] !== ":" && !/^(?:host|content-length|connection|accept-encoding|transfer-encoding)$/.test(k)) headers[k] = src[k];
  headers["content-type"] = "application/grpc";
  headers["grpc-encoding"] = "identity";
  const hosts = ["app.bilibili.com", "grpc.biliapi.net"];
  const go = (i) => {
    if (i >= hosts.length) return $done({});
    $httpClient.post({ url: "https://" + hosts[i] + "/bilibili.main.community.reply.v1.Reply/MainList", headers, body: pack(Uint8Array.from(msg)), "binary-mode": true, timeout: 2 }, (err, res, data) => {
      try {
        const h = lower(res && res.headers), raw = bytes(data);
        const good = !err && res && Number(res.status || res.statusCode) === 200 && (h["grpc-status"] === undefined || String(h["grpc-status"]) === "0") && raw.length > 5;
        const plain = good ? unpack(raw) : null;
        let hasCursor = false;
        if (plain) walk(plain, 0, plain.length, (no) => { if (no === 1) hasCursor = true; });
        if (!hasCursor) return go(i + 1);
        const cur = loadPre();
        if (cur && cur.s === oid && cur.t >= begin) return $done({}); // 等的时候评论已经自己打开了
        const cut = mainList(plain);
        $persistentStore.write(JSON.stringify({ a: oid, t: Date.now(), b: toB64(cut === undefined ? raw : pack(cut)) }), KEY);
        $done({});
      } catch (_) { go(i + 1); }
    });
  };
  go(0);
}
function onRequest() {
  const path = pathOf($request.url), raw = bytes($request.body), body = raw.length ? unpack(raw) : null;
  if (body && path.endsWith("Reply/MainList")) return serveReply(body);
  if (body && path.endsWith("viewunite.v1.View/ViewProgress")) return preload(body);
  $done({});
}

try {
  if (typeof $response !== "undefined" && $response) onResponse();
  else onRequest();
} catch (e) {
  console.log("[HeyBiliBili] " + e);
  $done({});
}
