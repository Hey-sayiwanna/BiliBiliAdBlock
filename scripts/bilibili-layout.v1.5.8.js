/*
 * HeyBiliBili！底栏 / 顶部布局 + 精简「我的」页 + 「我的 → Hey BILIBILI」设置页 v1.5.8（引擎 jsc）
 *
 * v1.5.8：「我的」页默认精简，只留离线缓存 / 历史 / 收藏 / 稍后再看、课程 / 装扮 / 钱包 / 游戏中心、联系客服 / 设置（和以前开着 Enhanced 时一样），
 *         创作中心、年度报告这类活动横幅和其余服务去掉，设置页里一个开关就能放回来。每个账号的编号不一样（离线缓存有 396 也有 494），所以按名字和链接认；
 *         设置页重做成一屏横排，点了自动保存；左上角头像不再放进设置页，保持原来的选择。
 *
 * 布局的做法和各个按钮的资料来自 Biliverse/Enhanced v0.6.4（Apache-2.0，感谢薯薯），只取底栏和顶部这两块：
 *   /x/resource/show/tab/v2   底栏、首页顶部标签、顶栏左右两边的按钮，按保存的设置换掉
 *   /x/v2/account/mine        「我的」页精简，「设置」后面加一行「Hey BILIBILI」
 *   /heybili/                 设置页，脚本本地直接返回，不连 B站
 *
 * 谁都没设置过：底栏和顶部一个字不改。以前用过哔哩万象（Enhanced）的，直接接着用那边存的布局。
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
const NEAR = ["2036","2037","780","545","151"]; // 设置页里直接摆出来的分区，其余收在「更多」
const PAGE = `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Hey BILIBILI</title><style>
:root{--bg:#f1f2f3;--card:#fff;--fg:#18191c;--sub:#61666d;--dim:#747a82;--line:#e9eaec;--fill:#f4f5f7;--pink:#f25d8e;--pt:#c92f66;--tint:#ffeef4;--seg:#fff}
@media(prefers-color-scheme:dark){:root{--bg:#101012;--card:#1b1c1f;--fg:#e7e8ea;--sub:#a2a7ae;--dim:#8f949c;--line:#2a2c30;--fill:#26282c;--pink:#e0588a;--pt:#ff85ad;--tint:#3a2230;--seg:#3a3d43}}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.4 -apple-system,"PingFang SC",sans-serif;padding:8px 12px calc(8px + env(safe-area-inset-bottom));-webkit-user-select:none;user-select:none}
button{font:inherit;color:inherit;border:0;background:none;padding:0;margin:0}
svg{display:block;width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.card{background:var(--card);border-radius:14px;padding:11px 12px 12px;margin-bottom:8px}
.h{display:flex;align-items:baseline;justify-content:space-between;margin:0 2px 9px;font-size:13px;font-weight:600}.h span,.h button{font-weight:400;font-size:12px;color:var(--dim)}.h b{font-weight:600}.h b span{margin-left:8px}.h button{margin:-10px -6px;padding:10px 6px;color:var(--sub)}
.grid{display:grid;gap:6px}
.t{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;height:56px;border-radius:11px;background:var(--fill);color:var(--dim);font-size:11px;white-space:nowrap}
.t[aria-pressed=true],.c[aria-pressed=true]{background:var(--tint);color:var(--pt);font-weight:600}
.w{display:flex;flex-wrap:wrap;gap:8px 7px}
.c{height:34px;padding:0 14px;border-radius:17px;background:var(--fill);color:var(--sub);font-size:14px;white-space:nowrap}
.first{display:flex;align-items:center;gap:12px;margin-top:11px;padding-top:11px;border-top:1px solid var(--line);font-size:13px;color:var(--sub);white-space:nowrap}
.seg{display:flex;flex:1;min-width:0;overflow-x:auto;border-radius:10px;background:var(--fill);padding:2px;scrollbar-width:none}.seg::-webkit-scrollbar{display:none}
.seg button{flex:1 0 auto;min-width:46px;height:32px;padding:0 9px;border-radius:8px;font-size:13px;color:var(--sub)}
.seg button[aria-pressed=true]{background:var(--seg);color:var(--pt);font-weight:600;box-shadow:0 1px 3px rgba(0,0,0,.14)}
.row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 14px;font-size:14px}.row small{display:block;font-size:12px;color:var(--dim);margin-top:2px}
.sw{position:relative;flex:none;width:48px;height:29px}.sw input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;z-index:1}
.sw i{position:absolute;inset:0;border-radius:15px;background:var(--line)}.sw i:after{content:"";position:absolute;left:2px;top:2px;width:25px;height:25px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .15s}
.sw input:checked+i{background:var(--pink)}.sw input:checked+i:after{transform:translateX(19px)}
button:focus-visible,.sw input:focus-visible+i{outline:2px solid var(--pink);outline-offset:2px}
.pv{padding:12px 12px 8px;position:relative}.pv svg{width:20px;height:20px}
.a{display:flex;align-items:center;gap:11px;color:var(--sub)}.av{width:27px;height:27px;border-radius:50%;background:var(--tint);color:var(--pt);display:flex;align-items:center;justify-content:center;flex:none}.av svg{width:17px;height:17px}
.s{flex:1;height:28px;border-radius:14px;background:var(--fill);color:var(--dim);display:flex;align-items:center;padding-left:9px}.s svg{width:14px;height:14px}
.b{display:flex;align-items:center;gap:12px;margin:11px 0 9px;color:var(--sub)}.g{flex:1;min-width:0;display:flex;gap:17px;overflow-x:auto;white-space:nowrap;font-size:14px;scrollbar-width:none}.g::-webkit-scrollbar{display:none}
.g b{color:var(--pt);position:relative;padding-bottom:5px}.g b:after{content:"";position:absolute;left:50%;bottom:0;width:18px;height:2.5px;margin-left:-9px;border-radius:2px;background:var(--pink)}
.k{display:grid;grid-template-columns:1fr 1fr;gap:7px}.k i{height:26px;border-radius:8px;background:var(--fill)}
.n{display:flex;margin-top:9px;padding-top:8px;border-top:1px solid var(--line);color:var(--sub)}.n div{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:3px;font-size:10px;white-space:nowrap}.n div:first-child{color:var(--pt)}
.p{width:32px;height:32px;margin-top:2px;border-radius:9px;background:var(--pink);color:#fff;display:flex;align-items:center;justify-content:center}
.raw>*{opacity:.28}.raw:after{content:"现在是 B站原样，点下面任意一项就开始改";position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:14px;color:var(--fg)}
.f{display:flex;align-items:center;justify-content:space-between;padding:0 14px;font-size:12px;color:var(--dim);white-space:nowrap}.f button{height:40px;margin:0 -8px;padding:0 8px;font-size:12px;color:var(--sub)}
#toast{position:fixed;left:50%;bottom:calc(28px + env(safe-area-inset-bottom));transform:translateX(-50%);max-width:84%;padding:10px 18px;border-radius:20px;background:var(--fg);color:var(--bg);font-size:13px;white-space:nowrap;display:none}
</style></head><body>
<div class="card pv" id="pv"></div>
<div class="card"><div class="h">底栏<span>首页、我的固定，再选 3 个</span></div><div class="grid" id="bottom" style="grid-template-columns:repeat(6,1fr)"></div></div>
<div class="card"><div class="h"><b>顶部标签<span>先点亮的排前面</span></b><button type="button" id="far"></button></div><div class="w" id="tab"></div><div class="first">打开先看<div class="seg" id="def"></div></div></div>
<div class="card"><div class="h">顶栏右边</div><div class="grid" id="right" style="grid-template-columns:repeat(5,1fr)"></div></div>
<label class="card row"><span>精简「我的」页<small>去掉创作中心、活动横幅和用不上的服务</small></span><span class="sw"><input type="checkbox" id="mine" aria-label="精简我的页"><i></i></span></label>
<div class="f"><span>改完自动保存，划掉 B站重开生效</span><button type="button" id="reset">恢复原样</button></div>
<div id="toast" role="status"></div>
<script>
var D=/*DATA*/null;var V=D.cur,OK=JSON.stringify(V),open=false,line=Promise.resolve();
var I={home:"M4 10.500 12 4l8 6.500V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM9.500 20v-5h5v5",channel:"M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17zM15.500 8.500l-2.200 4.800-4.800 2.200 2.200-4.800z",dynamic:"M12 12V4a4 4 0 0 1 0 8zM12 12h8a4 4 0 0 1-8 0zM12 12v8a4 4 0 0 1 0-8zM12 12H4a4 4 0 0 1 8 0z",publish:"M8 4h8a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4zM12 8.500v7M8.500 12h7",ogv:"M6 6h12a2.500 2.500 0 0 1 2.500 2.500v7A2.500 2.500 0 0 1 18 18H6a2.500 2.500 0 0 1-2.500-2.500v-7A2.500 2.500 0 0 1 6 6zM10.500 9.500v5l4-2.500z",mall:"M5.500 8h13l-1 11.500h-11zM9 8V7a3 3 0 0 1 6 0v1",messages:"M12 4.500c4.700 0 8.500 3.100 8.500 7s-3.800 7-8.500 7c-1 0-2-.1-2.900-.4L5 20l.9-3.200c-1.500-1.300-2.400-3.200-2.400-5.300 0-3.900 3.800-7 8.500-7zM8.500 11.500h.01M12 11.500h.01M15.500 11.500h.01",mine:"M12 4.800a3.700 3.700 0 1 0 0 7.400 3.700 3.700 0 0 0 0-7.400zM4.800 19.500c.9-3.500 3.700-5 7.200-5s6.300 1.500 7.200 5",mail:"M6 5.500h12A2.500 2.500 0 0 1 20.500 8v8a2.500 2.500 0 0 1-2.500 2.500H6A2.500 2.500 0 0 1 3.500 16V8A2.500 2.500 0 0 1 6 5.500zM4.500 7.500l7.500 5.500 7.500-5.500",game_center:"M7 7.500h10a4.500 4.500 0 0 1 4.400 5.400l-.5 2.600a2.300 2.300 0 0 1-4 1.100L15.500 15h-7l-1.400 1.600a2.300 2.300 0 0 1-4-1.100l-.5-2.600A4.500 4.500 0 0 1 7 7.500zM8.200 9.900v2.800M6.800 11.300h2.800M16 11.300h.01",categories:"M4.500 7h15M4.500 12h15M4.500 17h15",search:"M10.500 4.500a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM15 15l4.500 4.500",play:"M8.500 6v12l9-6z",plus:"M12 6v12M6 12h12"};
function $(i){return document.getElementById(i)}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function ico(n){var s=document.createElementNS("http://www.w3.org/2000/svg","svg"),p=document.createElementNS("http://www.w3.org/2000/svg","path");s.setAttribute("viewBox","0 0 24 24");s.setAttribute("aria-hidden","true");p.setAttribute("d",I[n]||I.play);s.appendChild(p);return s}
function put(id,a){var b=$(id);b.textContent="";a.forEach(function(n){b.appendChild(n)})}
function toast(m){var t=$("toast");t.textContent=m;t.style.display="block";clearTimeout(toast.t);toast.t=setTimeout(function(){t.style.display="none"},1500)}
function has(k,id){return V[k].indexOf(id)>=0}
function nm(k,id){var r="";D[k].forEach(function(x){if(x.id===id)r=x.n});return r}
function btn(c,on,cb){var b=el("button",c);b.type="button";b.setAttribute("aria-pressed",on?"true":"false");b.onclick=cb;return b}
function flip(k,id,sort){var on=!has(k,id),a=V[k].filter(function(x){return x!==id});if(on)a.push(id);if(sort)a=D[k].map(function(x){return x.id}).filter(function(x){return a.indexOf(x)>=0});V[k]=a}
function send(){var body=JSON.stringify(V);draw();line=line.then(function(){return fetch("/heybili/save?d="+encodeURIComponent(body)+"&_t="+Date.now(),{method:"POST"})}).then(function(r){return r.json()}).then(function(j){if(!j||!j.ok)throw 0;OK=body;toast("已保存")}).catch(function(){V=JSON.parse(OK);draw();toast("没存上，再点一次")})}
function layout(){V.on=1;send()}
function tile(k,it,icon,max){var b=btn("t",V.on&&has(k,it.id),function(){var add=!has(k,it.id);if(add&&max&&V[k].length>=max){toast("最多选 3 个，先去掉一个");if(V.on)return}else if(V.on||add)flip(k,it.id,true);layout()});b.appendChild(ico(icon));b.appendChild(el("span",0,it.n));return b}
function draw(){
put("bottom",D.bottom.filter(function(x){return x.id!=="home"&&x.id!=="mine"}).map(function(x){return tile("bottom",x,x.id,5)}));
put("right",D.top.slice().reverse().map(function(x){return tile("top",x,x.id==="messages"?"mail":x.id)}).concat(D.more.map(function(x){return tile("more",x,x.id)})));
var hid=0,c=[];D.tab.forEach(function(x){var on=V.on&&has("tab",x.id);if(x.far&&!open&&!on){hid++;return}var b=btn("c",on,function(){if(V.on){if(on&&V.tab.length<2){toast("至少留一个");return}flip("tab",x.id);if(!has("tab",V.def))V.def=V.tab[0]}else if(!has("tab",x.id))flip("tab",x.id);layout()});b.textContent=x.n;c.push(b)});
put("tab",c);$("far").textContent=open?"收起":"更多 "+hid+" 个";
put("def",V.tab.map(function(x){var b=btn(0,V.on&&x===V.def,function(){V.def=x;layout()});b.textContent=nm("tab",x);return b}));
$("mine").checked=!!V.mine;view()}
function view(){var p=$("pv");p.className="card pv"+(V.on?"":" raw");p.textContent="";
var a=el("div","a"),v=el("div","av"),s=el("div","s");v.appendChild(ico(V.left==="mine"?"mine":"play"));s.appendChild(ico("search"));a.appendChild(v);a.appendChild(s);V.top.forEach(function(x){a.appendChild(ico(x==="messages"?"mail":x))});p.appendChild(a);
var b=el("div","b"),g=el("div","g");V.tab.forEach(function(x){g.appendChild(el(x===V.def?"b":"span",0,nm("tab",x)))});b.appendChild(g);V.more.forEach(function(x){b.appendChild(ico(x))});p.appendChild(b);
var k=el("div","k");k.appendChild(el("i"));k.appendChild(el("i"));p.appendChild(k);
var n=el("div","n");V.bottom.forEach(function(x){var d=el("div");if(x==="publish"){var q=el("span","p");q.appendChild(ico("plus"));d.appendChild(q)}else{d.appendChild(ico(x));d.appendChild(el("span",0,nm("bottom",x)))}n.appendChild(d)});p.appendChild(n)}
$("far").onclick=function(){open=!open;draw()};
$("mine").onchange=function(){V.mine=this.checked?1:0;send()};
var sure=0;$("reset").onclick=function(){var b=this;if(!sure){sure=setTimeout(function(){sure=0;b.textContent="恢复原样"},2500);b.textContent="再点确认";return}clearTimeout(sure);sure=0;b.textContent="恢复原样";V.on=0;V.mine=0;send()};
draw();
</script></body></html>`;

const pass = () => $done({});
const read = (k) => { try { return JSON.parse($persistentStore.read(k) || "null"); } catch (_) { return null; } };
const ids = (t) => t.map((x) => x.id);
const pick = (list, table) => { const all = ids(table); return Array.isArray(list) ? list.map(String).filter((x, i, a) => all.includes(x) && a.indexOf(x) === i) : null; };
const inOrder = (list, table) => ids(table).filter((x) => list.includes(x));

// 没设置过时，设置页里先摆好的样子（不保存就不生效）
const DEFAULTS = { on: 0, mine: 1, left: "mine", top: ["messages"], more: ["categories", "search"], tab: ["2037", "780", "545", "151"], def: "2037", bottom: ["home", "dynamic", "publish", "messages", "mine"] };
// 把任何来路的设置整理成能直接用的样子：不认识的丢掉，首页和我的必须在
function tidy(o) {
  const c = {};
  c.on = Number(o.on) ? 1 : 0;
  c.mine = o.mine === undefined ? DEFAULTS.mine : Number(o.mine) ? 1 : 0;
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
// 精简「我的」页：按名字或链接认要留的，其余删掉；认不出「设置」就整页不动，免得把入口删没了
const KEEP = ["离线缓存", "历史记录", "我的收藏", "稍后再看", "我的课程", "个性装扮", "我的钱包", "游戏中心", "联系客服", "设置"];
const KEEP_URI = /^bilibili:\/\/(?:user_center\/(?:download|history|favourite|watch_later|setting|feedback)|bilipay\/mine_wallet|game_center\/user)/;
const KEEP_PAD = KEEP.concat(["我的关注", "我的消息", "大会员", "我的游戏", "我的客服"]);
function slim(d) {
  const keep = (x) => x && (KEEP.includes(x.title) || KEEP_URI.test(x.uri || ""));
  const found = (list) => Array.isArray(list) && list.some((x) => x && /user_center\/setting/.test(x.uri || ""));
  if (Array.isArray(d.sections_v2) && d.sections_v2.some((s) => s && found(s.items))) {
    d.sections_v2 = d.sections_v2.filter((s) => {
      if (!s || !Array.isArray(s.items)) return true;
      s.items = s.items.filter(keep);
      return s.items.length > 0;
    });
    delete d.live_tip; // 「你的年报上线啦」这条横幅
  }
  // iPad 版的三组列表，留的项和 Enhanced 默认一样
  if (found(d.ipad_more_sections)) for (const k of ["ipad_upper_sections", "ipad_recommend_sections", "ipad_more_sections"])
    if (Array.isArray(d[k])) d[k] = d[k].filter((x) => x && (KEEP_PAD.includes(x.title) || KEEP_URI.test(x.uri || "")));
}
// 「我的」页入口：放在「设置」后面；找不到「设置」就放最后一组末尾；还是没有就不加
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
  const show = (t) => t.map((x) => ({ id: x.id, n: x.name }));
  const data = { cur: now.cfg, top: show(TOP), more: show(MORE), bottom: show(BOTTOM),
    tab: TAB.map((x) => ({ id: x.id, n: x.id === "1001" ? "影视（分区）" : x.name, far: !NEAR.includes(x.id) })) };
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
    if (!o || o.code !== 0 || !o.data) return pass();
    if (current().cfg.mine) slim(o.data);
    if (!entry(o.data)) return pass();
    return $done({ body: JSON.stringify(o) });
  }
  return pass();
}
try { main(); } catch (_) { pass(); }
