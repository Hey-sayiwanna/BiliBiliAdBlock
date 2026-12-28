/*
 * HeyBiliBili！底栏 / 顶部布局 + 「我的 → Hey BILIBILI」设置页 v1.5.7（引擎 jsc）
 *
 * 布局的做法和各个按钮的资料来自 Biliverse/Enhanced v0.6.4（Apache-2.0，感谢薯薯），只取底栏和顶部这两块：
 *   /x/resource/show/tab/v2   底栏、首页顶部标签、顶栏左右两边的按钮，按保存的设置换掉
 *   /x/v2/account/mine        「我的」页「设置」后面加一行「Hey BILIBILI」，别的一项不动
 *   /heybili/                 设置页，脚本本地直接返回，不连 B站
 *
 * 谁都没设置过：一个字不改，原样放行。以前用过哔哩万象（Enhanced）的，直接接着用那边存的布局。
 * 任何一步看不懂、出错，都原样放行，不会让 App 打不开。
 */
const KEY = "HeyBili_layout";
const ICON = "https://biliverse.github.io/settings/assets/Biliverse_subject.png";
const ENTRY = { id: 129515499, title: "Hey BILIBILI", icon: ICON, uri: "bilibili://web/general?url=https%3A%2F%2Fapp.bilibili.com%2Fheybili%2F", common_op_item: {} };
// 各个按钮的资料（Biliverse/Enhanced v0.6.4）
const BOTTOM = [
  {"id":"home","icon":"http://i0.hdslb.com/bfs/archive/63d7ee88d471786c1af45af86e8cb7f607edf91b.png","icon_selected":"http://i0.hdslb.com/bfs/archive/e5106aa688dc729e7f0eafcbb80317feb54a43bd.png","name":"首页","uri":"bilibili://main/home/","tab_id":"home"},
  {"id":"channel","icon":"http://i0.hdslb.com/bfs/archive/b4f621f268c1f9eda501805135f132aa9498b0ba.png","icon_selected":"http://i0.hdslb.com/bfs/archive/94539249e59621214f7dc1226cf38a2b8fe4c64f.png","name":"频道","uri":"bilibili://pegasus/channel/","tab_id":"频道Bottom"},
  {"id":"dynamic","icon":"http://i0.hdslb.com/bfs/archive/86dfbe5fa32f11a8588b9ae0fccb77d3c27cedf6.png","icon_selected":"http://i0.hdslb.com/bfs/archive/25b658e1f6b6da57eecba328556101dbdcb4b53f.png","name":"动态","uri":"bilibili://following/home/","tab_id":"dynamic"},
  {"id":"publish","icon":"http://i0.hdslb.com/bfs/feed-admin/c25cabacb40e9df2ccf54c327350e1afc4ae2f8c.png","name":"发布","uri":"bilibili://uper/center_plus?relation_from=center_plus&tab_index=2","tab_id":"publish","dialog_items":[{"id":"live_streaming","name":"开直播","icon":"http://i0.hdslb.com/bfs/feed-admin/01f9b3f8ed61a4e59af693da9fcd38fc342ee7e5.png","uri":"activity://liveStreaming/home?source_event=14"},{"id":"shoot","name":"拍摄","icon":"http://i0.hdslb.com/bfs/feed-admin/30636aa60e594550ec47422e3875b4345e7d6017.png","uri":"bilibili://uper/user_center/add_archive/?from=1&is_new_ui=1&relation_from=center_plus"},{"id":"upload","name":"上传","icon":"http://i0.hdslb.com/bfs/feed-admin/55c3c112f4885adc6cce0b4b94149409fd1c147b.png","uri":"bilibili://uper/user_center/add_archive/?from=0&is_new_ui=1&relation_from=center_plus"},{"id":"template","name":"模板创作","icon":"http://i0.hdslb.com/bfs/feed-admin/4e5188d8390754655dee0fdfd90c1088da3cdf90.png","uri":"bilibili://uper/user_center/add_archive/?from=2&is_new_ui=1&relation_from=center_plus"}],"type":3},
  {"id":"ogv","icon":"http://i0.hdslb.com/bfs/feed-admin/68b1625cef3a8315d6fe3fbfd2a8b06c905f323a.png","icon_selected":"http://i0.hdslb.com/bfs/feed-admin/1903c6f1dc881ed4c459ab337767fd8436cda159.png","name":"节目","uri":"bilibili://following/home_bottom_tab_activity_tab/168312","tab_id":"ogv","type":4},
  {"id":"mall","icon":"http://i0.hdslb.com/bfs/archive/6090d5fa7ece2a94de839e7cce4f1e774dae7779.png","icon_selected":"http://i0.hdslb.com/bfs/archive/eeaf83fb7157000776dd93f61702a049f56801d3.png","name":"会员购","uri":"bilibili://mall/home","tab_id":"会员购Bottom"},
  {"id":"messages","icon":"http://i0.hdslb.com/bfs/archive/93dae0f0fb2c9887effb2840800d5b639be69351.png","icon_selected":"http://i0.hdslb.com/bfs/archive/f96bfd9ffea2e51443aed44dba6d76b7b34891c8.png","name":"消息","uri":"bilibili://im/home_tab","tab_id":"消息Bottom"},
  {"id":"mine","icon":"http://i0.hdslb.com/bfs/archive/4b0b2c49ffeb4f0c2e6a4cceebeef0aab1c53fe1.png","icon_selected":"http://i0.hdslb.com/bfs/archive/a54a8009116cb896e64ef14dcf50e5cade401e00.png","name":"我的","uri":"bilibili://user_center/","tab_id":"我的Bottom"}
];
const TOP = [
  {"id":"game_center","icon":"http://i0.hdslb.com/bfs/archive/734a3b610a953df398bbe6d787944514dcd94a46.png","name":"游戏中心","uri":"bilibili://game_center/home","tab_id":"游戏中心Top"},
  {"id":"mall","icon":"http://i0.hdslb.com/bfs/archive/9d1c0985b9d0e2da2c2f919cc2ee0e36ea41fd90.png","name":"会员购","uri":"bilibili://mall/home","tab_id":"会员购Top"},
  {"id":"messages","icon":"http://i0.hdslb.com/bfs/archive/d43047538e72c9ed8fd8e4e34415fbe3a4f632cb.png","name":"消息","uri":"bilibili://link/im_home","tab_id":"消息Top"}
];
const MORE = [
  {"id":"categories","icon":"http://i0.hdslb.com/bfs/feed-admin/f95dfa31c793c857af6e7b65b5387a05f30d31ba.png","name":"更多分区","uri":"bilibili://main/top_category","tab_id":"更多分区TopMore"},
  {"id":"search","icon":"http://i0.hdslb.com/bfs/feed-admin/38beac42189ad4d838d20259a5b2cdfd302fef40.png","name":"搜索","uri":"bilibili://search","tab_id":"搜索TopMore"}
];
const LEFT = {
  "mine": {"exp":0,"head_tag":"","url":"bilibili://user_center/","goto":1,"story_background_image":"","story_foreground_image":"","listen_background_image":"","listen_foreground_image":""},
  "videoshortcut": {"exp":1,"head_tag":"https://i0.hdslb.com/bfs/app/92e7b36c3bd10c850e8a2ba85d19566937751540.png","url":"bilibili://videoshortcut?user_reg_state=0","goto":2,"story_background_image":"http://i0.hdslb.com/bfs/app/7391267ec11cfe99823a8cfd80532a7bc6eca390.png","story_foreground_image":"http://i0.hdslb.com/bfs/app/98098cfd9349b7500c233216169d768cd536d305.png","listen_background_image":"http://i0.hdslb.com/bfs/app/365848675f453e32b42567ba9e249a347a5df061.png","listen_foreground_image":"http://i0.hdslb.com/bfs/app/986ee5e963237d511802c4084c83c2f228e97369.png"}
};
const TAB = [
  {"id":"2036","name":"直播","uri":"bilibili://live/home","tab_id":"直播tab"},
  {"id":"2037","name":"推荐","uri":"bilibili://pegasus/promo","tab_id":"推荐tab"},
  {"id":"780","name":"热门","uri":"bilibili://pegasus/hottopic","tab_id":"hottopic"},
  {"id":"545","name":"追番","uri":"bilibili://pgc/home","tab_id":"bangumi"},
  {"id":"151","name":"影视","uri":"bilibili://pgc/cinema-tab","tab_id":"film"},
  {"id":"13","name":"番剧","uri":"bilibili://pgc/partition_page?page_name=bangumi-operation&title=%E7%95%AA%E5%89%A7&select_id=1","tab_id":"13"},
  {"id":"167","name":"国创","uri":"bilibili://pgc/partition_page?page_name=gc-operation&title=%E5%9B%BD%E5%88%9B&select_id=1","tab_id":"167"},
  {"id":"23","name":"电影","uri":"bilibili://pgc/page/operation_list?page_id=movie-operation&title=%E7%94%B5%E5%BD%B1","tab_id":"23"},
  {"id":"11","name":"电视剧","uri":"bilibili://pgc/partition_page?page_name=tv-operation&title=%E7%94%B5%E8%A7%86%E5%89%A7&select_id=1","tab_id":"11"},
  {"id":"177","name":"纪录片","uri":"bilibili://pgc/partition_page?page_name=documentary-operation&title=%E7%BA%AA%E5%BD%95%E7%89%87&select_id=1","tab_id":"177"},
  {"id":"774","name":"动画（港澳台）","uri":"bilibili://following/home_activity_tab/6544","tab_id":"anime"},
  {"id":"801","name":"韩综（港澳台）","uri":"bilibili://following/home_activity_tab/95636","tab_id":"koreavtw"},
  {"id":"65552","name":"全区排行榜","uri":"bilibili://rank/","tab_id":"65552"},
  {"id":"65563","name":"新歌热榜","uri":"https://music.bilibili.com/h5/music-center?-Abrowser=live&is_live_webview=1&hybrid_set_header=2","tab_id":"65563"},
  {"id":"65549","name":"工房集市","uri":"https://mall.bilibili.com/neul-next/index.html?page=mall-up_market&noTitleBar=1&msource=js_subarea","tab_id":"65549"},
  {"id":"65551","name":"小黑屋","uri":"https://www.bilibili.com/blackroom","tab_id":"65551"},
  {"id":"65539","name":"游戏中心","uri":"bilibili://game_center?from=category","tab_id":"65539"},
  {"id":"65550","name":"游戏赛事","uri":"https://www.bilibili.com/h5/match/data/home?navhide=1","tab_id":"65550"},
  {"id":"65555","name":"漫画","uri":"bilibili://comic/home?from=manga_channel","tab_id":"65555"},
  {"id":"65560","name":"课堂","uri":"https://m.bilibili.com/cheese/home?navhide=1&native.theme=1&night=0&spm_id_from=traffic.channel-square-category.0.0&csource=Channel_class","tab_id":"65560"},
  {"id":"65541","name":"专栏","uri":"bilibili://article/category/","tab_id":"65541"},
  {"id":"65565","name":"超高清专区","uri":"https://www.bilibili.com/blackboard/era/LqwJ5qsaKiEE0yj8.html?auto_media_playback=1","tab_id":"65565"},
  {"id":"2280","name":"校园","uri":"bilibili://campus/home_tab","tab_id":"school"},
  {"id":"136117","name":"新征程","uri":"bilibili://following/home_activity_tab/136117","tab_id":"165","color":"#DD1225"},
  {"id":"884","name":"节目","uri":"bilibili://following/home_bottom_tab_activity_tab/168312","tab_id":"ogv"},
  {"id":"1028","name":"我的NFT","uri":"https://www.bilibili.com/h5/pangu/gat?navhide=1","tab_id":"1028"},
  {"id":"65545","name":"放映厅","uri":"bilibili://pgc/cinema","tab_id":"65545"},
  {"id":"1001","name":"影视","uri":"bilibili://main/regionv2/detail/1001","tab_id":"1001"},
  {"id":"1002","name":"娱乐","uri":"bilibili://main/regionv2/detail/1002","tab_id":"1002"},
  {"id":"1003","name":"音乐","uri":"bilibili://main/regionv2/detail/1003","tab_id":"1003"},
  {"id":"1004","name":"舞蹈","uri":"bilibili://main/regionv2/detail/1004","tab_id":"1004"},
  {"id":"1005","name":"动画","uri":"bilibili://main/regionv2/detail/1005","tab_id":"1005"},
  {"id":"1006","name":"绘画","uri":"bilibili://main/regionv2/detail/1006","tab_id":"1006"},
  {"id":"1007","name":"鬼畜","uri":"bilibili://main/regionv2/detail/1007","tab_id":"1007"},
  {"id":"1008","name":"游戏","uri":"bilibili://main/regionv2/detail/1008","tab_id":"1008"},
  {"id":"1009","name":"资讯","uri":"bilibili://main/regionv2/detail/1009","tab_id":"1009"},
  {"id":"1010","name":"知识","uri":"bilibili://main/regionv2/detail/1010","tab_id":"1010"},
  {"id":"1011","name":"人工智能","uri":"bilibili://main/regionv2/detail/1011","tab_id":"1011"},
  {"id":"1012","name":"科技数码","uri":"bilibili://main/regionv2/detail/1012","tab_id":"1012"},
  {"id":"1013","name":"汽车","uri":"bilibili://main/regionv2/detail/1013","tab_id":"1013"},
  {"id":"1014","name":"时尚美妆","uri":"bilibili://main/regionv2/detail/1014","tab_id":"1014"},
  {"id":"1015","name":"家装房产","uri":"bilibili://main/regionv2/detail/1015","tab_id":"1015"},
  {"id":"1016","name":"户外潮流","uri":"bilibili://main/regionv2/detail/1016","tab_id":"1016"},
  {"id":"1017","name":"健身","uri":"bilibili://main/regionv2/detail/1017","tab_id":"1017"},
  {"id":"1018","name":"体育运动","uri":"bilibili://main/regionv2/detail/1018","tab_id":"1018"},
  {"id":"1019","name":"手工","uri":"bilibili://main/regionv2/detail/1019","tab_id":"1019"},
  {"id":"1020","name":"美食","uri":"bilibili://main/regionv2/detail/1020","tab_id":"1020"},
  {"id":"1021","name":"小剧场","uri":"bilibili://main/regionv2/detail/1021","tab_id":"1021"},
  {"id":"1022","name":"旅游出行","uri":"bilibili://main/regionv2/detail/1022","tab_id":"1022"},
  {"id":"1023","name":"三农","uri":"bilibili://main/regionv2/detail/1023","tab_id":"1023"},
  {"id":"1024","name":"动物","uri":"bilibili://main/regionv2/detail/1024","tab_id":"1024"},
  {"id":"1025","name":"亲子","uri":"bilibili://main/regionv2/detail/1025","tab_id":"1025"},
  {"id":"1026","name":"健康","uri":"bilibili://main/regionv2/detail/1026","tab_id":"1026"},
  {"id":"1027","name":"情感","uri":"bilibili://main/regionv2/detail/1027","tab_id":"1027"},
  {"id":"1029","name":"vlog","uri":"bilibili://main/regionv2/detail/1029","tab_id":"1029"},
  {"id":"1030","name":"生活兴趣","uri":"bilibili://main/regionv2/detail/1030","tab_id":"1030"},
  {"id":"1031","name":"生活经验","uri":"bilibili://main/regionv2/detail/1031","tab_id":"1031"}
];
const NEAR = ["2036","2037","780","545","151","13","167","23","11","177","774","801"]; // 设置页里直接摆出来的分区，其余收在「更多分区」
const PAGE = `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Hey BILIBILI</title><style>
:root{--bg:#f2f2f7;--card:#fff;--fg:#1c1c1e;--sub:#6e6e73;--line:#e5e5ea;--acc:#fb7299;--btn:#d6336c}
@media(prefers-color-scheme:dark){:root{--bg:#000;--card:#1c1c1e;--fg:#f2f2f7;--sub:#98989f;--line:#38383a}}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
body{margin:0;background:var(--bg);color:var(--fg);font:16px -apple-system,"PingFang SC",sans-serif;padding:12px 16px calc(96px + env(safe-area-inset-bottom))}
h2{font-size:13px;font-weight:600;color:var(--sub);margin:22px 4px 8px}
.card{background:var(--card);border-radius:12px;overflow:hidden}
.row{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:50px;padding:9px 16px;border-top:1px solid var(--line)}
.row:first-child{border-top:0}.row.lock{opacity:.55}
.d{font-size:12px;color:var(--sub);margin-top:3px;line-height:1.45}
.sw{position:relative;width:51px;height:31px;flex:none}.sw input{position:absolute;opacity:0;width:100%;height:100%;margin:0;z-index:1}
.sw i{position:absolute;inset:0;border-radius:31px;background:var(--line)}
.sw i:after{content:"";position:absolute;left:2px;top:2px;width:27px;height:27px;border-radius:50%;background:#fff;box-shadow:0 2px 4px rgba(0,0,0,.2);transition:transform .15s}
.sw input:checked+i{background:#34c759}.sw input:checked+i:after{transform:translateX(20px)}
.sw input:focus-visible+i{outline:2px solid var(--acc);outline-offset:2px}
.pv{padding:12px 12px 8px}.pt{display:flex;align-items:center;gap:10px;font-size:14px}
.pt .av{width:26px;height:26px;border-radius:50%;background:var(--line);flex:none}.pt .sb{flex:1;height:28px;border-radius:14px;background:var(--bg)}
.pt span{font-size:12px;color:var(--sub);white-space:nowrap}
.pg{display:flex;align-items:center;gap:16px;overflow-x:auto;white-space:nowrap;padding:12px 2px 8px;font-size:15px;color:var(--sub);scrollbar-width:none}
.pg::-webkit-scrollbar{display:none}.pg b{color:var(--acc);border-bottom:2px solid var(--acc);padding-bottom:3px}.pg em{margin-left:auto;font-style:normal;font-size:12px}
.pb{display:flex;border-top:1px solid var(--line);padding-top:8px;margin-top:6px}.pb div{flex:1;text-align:center;font-size:11px;color:var(--sub);min-width:0}
.pb img{display:block;width:24px;height:24px;margin:0 auto 3px}.pb div:first-child{color:var(--acc)}
.seg{display:flex;flex-wrap:wrap;gap:8px;padding:12px 16px}.seg button{min-height:36px;padding:0 14px;border:0;border-radius:18px;background:var(--bg);color:var(--fg);font-size:14px}
.seg button[aria-pressed=true]{background:var(--btn);color:#fff;font-weight:600}
.more{width:100%;min-height:46px;border:0;border-top:1px solid var(--line);background:none;color:var(--fg);font-size:15px}
.off{opacity:.4;pointer-events:none}
.note{font-size:12px;color:var(--sub);margin:8px 4px;line-height:1.55}
.bar{position:fixed;left:0;right:0;bottom:0;display:flex;gap:10px;padding:10px 16px calc(10px + env(safe-area-inset-bottom));background:var(--bg)}
.bar button{flex:1;height:46px;border:0;border-radius:12px;font-size:16px;font-weight:600;white-space:nowrap}
.save{background:var(--btn);color:#fff}.reset{background:var(--card);color:var(--fg)}
#toast{position:fixed;left:50%;top:40%;transform:translateX(-50%);max-width:80%;background:rgba(0,0,0,.85);color:#fff;padding:10px 18px;border-radius:10px;font-size:14px;text-align:center;display:none}
</style></head><body>
<div class="card" id="master"></div><div class="note" id="src"></div>
<div id="all">
<h2>改完大概这样</h2><div class="card pv" id="pv"></div>
<h2>底栏（最多 5 个）</h2><div class="card" id="bottom"></div><div class="note">「首页」和「我的」固定留着，不然就进不来这个页面了。</div>
<h2>首页顶部标签</h2><div class="card" id="tab"></div><div class="note">先打开的排前面；想换顺序，关掉再按想要的顺序打开。</div>
<h2>打开 App 先看哪个</h2><div class="card seg" id="def"></div>
<h2>顶栏右上角</h2><div class="card" id="top"></div>
<h2>标签右边</h2><div class="card" id="more"></div>
<h2>顶栏左上角</h2><div class="card seg" id="left"></div>
</div>
<div class="note">保存后把 B站 从后台划掉重新打开；没变就再划掉开一次。这里只改底栏和顶部，去广告一直开着。</div>
<div class="bar"><button class="reset" id="reset">B站原样</button><button class="save" id="save">保存</button></div><div id="toast" role="status"></div>
<script>
var D=/*DATA*/null;var V=D.cur;var open=false;
function $(i){return document.getElementById(i)}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function toast(m){var t=$("toast");t.textContent=m;t.style.display="block";clearTimeout(toast.t);toast.t=setTimeout(function(){t.style.display="none"},2000)}
function row(name,desc,on,cb,lock){var r=el("label","row"+(lock?" lock":"")),t=el("div",0,name);if(desc)t.appendChild(el("div","d",desc));r.appendChild(t);
var l=el("span","sw"),c=el("input");c.type="checkbox";c.checked=on;c.disabled=!!lock;c.setAttribute("aria-label",name);c.onchange=function(){if(cb(c.checked)===false){c.checked=!c.checked;return}draw()};l.appendChild(c);l.appendChild(el("i"));r.appendChild(l);return r}
function put(id,nodes){var b=$(id);b.textContent="";nodes.forEach(function(n){b.appendChild(n)})}
function flip(k,id,on,table){var a=V[k].filter(function(x){return x!==id});if(on)a.push(id);if(table)a=D[k].map(function(x){return x.id}).filter(function(x){return a.indexOf(x)>=0});V[k]=a}
function name(k,id){var r=id;D[k].forEach(function(x){if(x.id===id)r=x.n});return r}
function list(k,max){return D[k].map(function(it){var on=V[k].indexOf(it.id)>=0;return row(it.n,it.d,on,function(v){if(v&&max&&V[k].length>=max){toast("最多 "+max+" 个，先关掉一个");return false}flip(k,it.id,v,true)},it.lock)})}
function tabs(){var r=[],hid=0;D.tab.forEach(function(it){var on=V.tab.indexOf(it.id)>=0;if(it.far&&!open&&!on){hid++;return}r.push(row(it.n,it.d,on,function(v){if(!v&&V.tab.length<2){toast("至少留一个");return false}flip("tab",it.id,v,false);if(V.tab.indexOf(V.def)<0)V.def=V.tab[0]}))});
if(hid||open){var b=el("button","more",open?"收起":"更多分区（"+hid+" 个）");b.onclick=function(){open=!open;draw()};r.push(b)}return r}
function seg(items,cur,cb){return items.map(function(x){var b=el("button",0,x.n);b.type="button";b.setAttribute("aria-pressed",x.id===cur?"true":"false");b.onclick=function(){cb(x.id);draw()};return b})}
function preview(){var p=$("pv");p.textContent="";var t=el("div","pt");if(V.left==="mine")t.appendChild(el("div","av"));else t.appendChild(el("span",0,"竖屏"));t.appendChild(el("div","sb"));V.top.forEach(function(x){t.appendChild(el("span",0,name("top",x)))});p.appendChild(t);
var g=el("div","pg");V.tab.forEach(function(x){g.appendChild(el(x===V.def?"b":"span",0,name("tab",x)))});if(V.more.length)g.appendChild(el("em",0,V.more.map(function(x){return name("more",x)}).join(" · ")));p.appendChild(g);
var b=el("div","pb");V.bottom.forEach(function(x){var d=el("div");D.bottom.forEach(function(y){if(y.id===x){var i=el("img");i.alt="";i.src=y.i;d.appendChild(i)}});d.appendChild(document.createTextNode(name("bottom",x)));b.appendChild(d)});p.appendChild(b)}
function draw(){put("master",[row("用我自己的布局","关掉就是 B站原样",!!V.on,function(v){V.on=v?1:0})]);$("all").className=V.on?"":"off";
put("bottom",list("bottom",5));put("tab",tabs());put("top",list("top"));put("more",list("more"));
put("def",seg(V.tab.map(function(x){return{id:x,n:name("tab",x)}}),V.def,function(x){V.def=x}));put("left",seg(D.left,V.left,function(x){V.left=x}));preview()}
$("src").textContent={own:"当前用的是这里保存过的设置",old:"已经接过你在哔哩万象里的布局，点一次「保存」就归这里管",none:"还没设置过，现在是 B站原样"}[D.from];
function send(v,ok){fetch("/heybili/save?d="+encodeURIComponent(JSON.stringify(v))+"&_t="+Date.now(),{method:"POST"}).then(function(r){return r.json()}).then(function(j){if(!j||!j.ok)throw 0;V=j.cur;$("src").textContent="当前用的是这里保存过的设置";draw();toast(ok)}).catch(function(){toast("没存上，再点一次试试")})}
$("save").onclick=function(){send(V,V.on?"已保存，划掉 B站 重开生效":"已保存，现在是 B站原样")};
$("reset").onclick=function(){var v=JSON.parse(JSON.stringify(V));v.on=0;send(v,"已恢复 B站原样，重开生效")};
draw();
</script></body></html>`;

const pass = () => $done({});
const read = (k) => { try { return JSON.parse($persistentStore.read(k) || "null"); } catch (_) { return null; } };
const ids = (t) => t.map((x) => x.id);
const pick = (list, table) => { const all = ids(table); return Array.isArray(list) ? list.map(String).filter((x, i, a) => all.includes(x) && a.indexOf(x) === i) : null; };
const inOrder = (list, table) => ids(table).filter((x) => list.includes(x));

// 没设置过时，设置页里先摆好的样子（不保存就不生效）
const DEFAULTS = { on: 0, left: "mine", top: ["messages"], more: ["categories", "search"], tab: ["2037", "780", "545", "151"], def: "2037", bottom: ["home", "dynamic", "publish", "messages", "mine"] };
// 把任何来路的设置整理成能直接用的样子：不认识的丢掉，首页和我的必须在
function tidy(o) {
  const c = {};
  c.on = Number(o.on) ? 1 : 0;
  c.left = LEFT[o.left] ? o.left : DEFAULTS.left;
  c.top = inOrder(pick(o.top, TOP) || DEFAULTS.top, TOP);
  c.more = inOrder(pick(o.more, MORE) || DEFAULTS.more, MORE);
  c.tab = pick(o.tab, TAB) || [];
  if (!c.tab.length) c.tab = DEFAULTS.tab.slice();
  c.def = c.tab.includes(String(o.def)) ? String(o.def) : c.tab[0];
  const b = pick(o.bottom, BOTTOM) || DEFAULTS.bottom;
  c.bottom = inOrder(["home", "mine"].concat(b), BOTTOM);
  return c;
}
// 哔哩万象（Enhanced）存在 Surge 里的布局：值可能是数组，也可能是数组转成的文字
function fromEnhanced() {
  const un = (v) => { for (let i = 0; i < 2 && typeof v === "string"; i++) { try { v = JSON.parse(v); } catch (_) { break; } } return v; };
  const arr = (v, d) => { v = un(v); if (v === undefined || v === null) return d; return Array.isArray(v) ? v : v === "" ? [] : String(v).split(","); };
  const st = un((un((un(read("Biliverse")) || {}).Enhanced) || {}).Settings);
  if (!st || typeof st !== "object") return null;
  const h = un(st.Home) || {};
  if (typeof h !== "object" || (h.Tab === undefined && h.Top === undefined && st.Bottom === undefined)) return null;
  return tidy({ on: String(un(h.Switch)) === "false" ? 0 : 1, left: un(h.Top_left) || "mine", top: arr(h.Top, ["messages"]), more: arr(h.Top_more, ["categories", "search"]),
    tab: arr(h.Tab, ["2036", "2037", "780", "545", "151"]), def: h.Tab_default === undefined ? "545" : un(h.Tab_default), bottom: arr(st.Bottom, ["home", "dynamic", "ogv", "mall", "mine"]) });
}
function current() {
  const own = read(KEY);
  if (own && typeof own === "object" && !Array.isArray(own)) return { from: "own", cfg: tidy(own) };
  const old = fromEnhanced();
  return old ? { from: "old", cfg: old } : { from: "none", cfg: tidy(DEFAULTS) };
}

const build = (list, table) => list.map((id, i) => Object.assign({}, table.find((x) => x.id === id), { pos: i + 1 }));
function layout(d, c) {
  d.top_left = Object.assign({}, LEFT[c.left]);
  d.top = build(c.top, TOP);
  d.top_more = build(c.more, MORE);
  d.bottom = build(c.bottom, BOTTOM);
  d.tab = c.tab.map((id, i) => {
    const t = TAB.find((x) => x.id === id);
    const o = { id: Number(id), name: t.name, uri: t.uri, tab_id: t.tab_id };
    if (t.color) o.color = t.color;
    if (id === c.def) o.default_selected = 1;
    o.pos = i + 1;
    return o;
  });
}
// 「我的」页：放在「设置」后面；找不到「设置」就放最后一组末尾；还是没有就不加
function entry(d) {
  const isSet = (x) => x && typeof x.uri === "string" && x.uri.indexOf("user_center/setting") >= 0;
  const add = (list, item) => {
    if (!Array.isArray(list)) return false;
    if (list.some((x) => x && x.uri === ENTRY.uri)) return true;
    const i = list.findIndex(isSet);
    if (i < 0) return false;
    list.splice(i + 1, 0, item);
    return true;
  };
  let ok = false;
  const groups = Array.isArray(d.sections_v2) ? d.sections_v2.filter((s) => s && Array.isArray(s.items)) : [];
  for (const s of groups) if (add(s.items, ENTRY)) { ok = true; break; }
  const pad = Object.assign({}, ENTRY, { mng_resource: { icon_id: 0, icon: "" } });
  for (const k of ["ipad_more_sections", "ipad_recommend_sections"]) if (add(d[k], pad)) { ok = true; break; }
  if (ok) return true;
  if (groups.length) { groups[groups.length - 1].items.push(ENTRY); return true; }
  if (Array.isArray(d.ipad_more_sections)) { d.ipad_more_sections.push(pad); return true; }
  return false;
}

function page(url) {
  const reply = (status, type, body) => $done({ response: { status, headers: { "Content-Type": type, "Cache-Control": "no-store, no-cache, must-revalidate" }, body } });
  if (/\/heybili\/save(?:\?|$)/.test(url)) {
    let c = null;
    try { const m = url.match(/[?&]d=([^&]*)/); const o = m && JSON.parse(decodeURIComponent(m[1])); if (o && typeof o === "object" && !Array.isArray(o)) c = tidy(o); } catch (_) {}
    if (!c) return reply(400, "application/json", '{"ok":false}');
    const text = JSON.stringify(c);
    $persistentStore.write(text, KEY);
    return reply(200, "application/json", JSON.stringify({ ok: $persistentStore.read(KEY) === text, cur: c }));
  }
  const now = current();
  const https = (u) => u.replace(/^http:/, "https:");
  const show = (t) => t.map((x) => ({ id: x.id, n: x.name }));
  const data = { from: now.from, cur: now.cfg, top: show(TOP), more: show(MORE),
    bottom: BOTTOM.map((x) => ({ id: x.id, n: x.name, i: https(x.icon), lock: x.id === "home" || x.id === "mine" })),
    tab: TAB.map((x) => ({ id: x.id, n: x.id === "1001" ? "影视（分区）" : x.name, far: !NEAR.includes(x.id) })), left: [{ id: "mine", n: "头像" }, { id: "videoshortcut", n: "竖屏视频" }] };
  return reply(200, "text/html; charset=utf-8", PAGE.replace("/*DATA*/null", () => JSON.stringify(data).replace(/</g, "\\u003c")));
}

function main() {
  const url = $request.url;
  if (typeof $response === "undefined") return /^https?:\/\/app\.bilibili\.com\/heybili\//.test(url) ? page(url) : pass();
  const body = $response.body;
  if (typeof body !== "string" || body.length < 20) return pass();
  if (/\/x\/resource\/show\/tab\/v2(?:\?|$)/.test(url)) {
    const now = current();
    if (!now.cfg.on) return pass();
    const o = JSON.parse(body);
    if (!o || o.code !== 0 || !o.data || !Array.isArray(o.data.tab) || !Array.isArray(o.data.bottom)) return pass();
    layout(o.data, now.cfg);
    return $done({ body: JSON.stringify(o) });
  }
  if (/\/x\/v2\/account\/mine(?:\/ipad)?(?:\?|$)/.test(url)) {
    const o = JSON.parse(body);
    if (!o || o.code !== 0 || !o.data || !entry(o.data)) return pass();
    return $done({ body: JSON.stringify(o) });
  }
  return pass();
}
try { main(); } catch (_) { pass(); }
