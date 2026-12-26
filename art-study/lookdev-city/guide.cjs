// A separate, printable first walk. It contains no game engine or storage.
const fs=require('node:fs'),path=require('node:path');
const page=(title,desc,...shots)=>'<section><div><h2>'+title+'</h2><p>'+desc+'</p></div><div class="shots">'+
  shots.map(([id,label])=>'<figure><img alt="'+label+'" src="data:image/webp;base64,'+
    fs.readFileSync(path.join(__dirname,'screens',id+'.webp')).toString('base64')+'"><figcaption>'+label+'</figcaption></figure>').join('')+
  '</div></section>';
const guide=`<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>街头百味 · 试玩小引</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#142c2b;font:18px/1.8 "Microsoft YaHei",sans-serif;color:#36291e}
main{max-width:1150px;margin:auto;background:linear-gradient(94deg,#ebd5a8,#fff2d5 28%,#f8e9cb 85%,#edd7ac);padding:clamp(14px,4.5vw,70px);border-inline:6px double #977844}
header,footer{border-block:3px double #966e39;padding-block:1.4em;position:relative}
h1,h2,figcaption,.seal,b,a{font-family:KaiTi,STKaiti,serif}
h1,h2{line-height:1.25;margin:.32em 0;color:#203b34}h1{font-size:clamp(46px,7vw,82px);letter-spacing:.04em}
h2{font-size:clamp(26px,4vw,38px)}b{color:#943427;font-size:1.17em}
small{font-weight:bold;color:#66412e;letter-spacing:.19em}.seal{font-size:.55em;display:inline-grid;place-content:center;letter-spacing:.02em;background:#9d3525;color:#ffefcb;padding:.3em .18em;vertical-align:.22em;outline:1px solid #f6ca91;outline-offset:-.1em;transform:rotate(-5deg)}
a{display:inline-block;text-decoration:none;padding:.35em 1.65em;border:1px solid #c3985c;background:#153c35;color:#fff1ca;font-size:1.3em;font-weight:700}
a:hover,a:focus{background:#9c2d23}
p{margin:.54em 0 1.1em}
kbd{font:700 .9em Georgia,serif;background:#fcedcf;border:1px solid #926f41;box-shadow:0 1px #926f41;padding:.05em .39em;border-radius:3px;white-space:nowrap}
section{margin:2.2em 0;break-inside:avoid}
.shots{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1.25em}
figure{margin:0;background:#173634;color:#f9e2b6;border:1px solid #927044;padding:3px}
img{width:100%;display:block;aspect-ratio:16/9}figcaption{padding:.22em .5em;text-align:center;font-weight:bold}
table{width:100%;border-collapse:collapse;margin:1em 0 2em}
td{padding:.44em .32em;border-bottom:1px solid #95714870}td:first-child{width:31%;font-weight:bold;color:#912f20}
@media(max-width:680px){.shots{grid-template-columns:1fr}body{font-size:16px}}
@media print{body{background:#fff;font-size:11pt}main{padding:4mm;background:#fff;border:none}a{display:none}header,footer,table{break-inside:avoid}}
</style>
<main>
<header><small>拳过九渡 · 鄂城篇　／　试玩小引</small>
<h1>街头百味 <span class="seal">鄂</span></h1>
<p>开场就在过早街。右手边戴黄头盔的阿旗有件事想托付给你。<br>想先打架，直接按 <kbd>J</kbd>。想先买书，往右走两步看木匾。</p>
<a href="echeng-city.html">进过早街　›</a>
</header>
<table>
<tr><td>WASD</td><td>走动。同一方向连按两次，第二下按住急跑，松开停步。可斜跑，出招或受击会收步。街心 W 往上，S 往下。A 往左，D 往右。原路返回按相反方向。招牌前 W 进店，S 出门。</td></tr>
<tr><td>E　·　K / Esc</td><td>靠近按 E 交互，按 K 退一层。方向键或 WASD 选择，E 确认。地面与地图都不会点一下就移动。</td></tr>
<tr><td>M</td><td>暂停并开合画册。A / D 翻页。头像旁的金箭头表示升级，去人物页分配根基点。设置内可查操作、调音量、减少动效和手动记下行程。</td></tr>
</table>
${page('壹　把面带到江边','和阿旗说好后，左走到红招牌，按 <kbd>W</kbd> 进周记。按 <kbd>E</kbd> 取面。出门回到街心，按 <kbd>S</kbd> 去江汉关。找蓝衣小满递面，到街心按 <kbd>W</kbd> 回过早街给阿旗回话。取、送、回话都<b>只按一次 E</b>。别忘了周姨还留了碗面，领完找阿旗学穿巷步。',['street','看招牌认门，看底栏认人'],['river','送完面，再聊聊录音机'])}
${page('贰　用第一笔盘缠','再找周姨可以堂食或打包。<b>吃到嘴里才算首尝</b>，三味和六味各有一次奖励。晚饭从过早街向右到户部巷，按 W 上司门口找桂嫂。按 M 看根基，新得的点数可以先试着分，E 落定，K 放弃。首尝长的根基会一直留着。',['meal','吃一碗热干面，体魄长一点'],['hero','先试加点，再确认分配'])}
${page('叁　挑一本漫画','过早街右边的漫画屋里，找阿梨先试后买。<b>试招免费</b>，按 R 归位，E 回书页。想练录像里的招，沿右边楼梯上二楼借带，然后去街上实战。M → 武学查进度，M → 鄂城志看去路。',['comic','看封面，试完这一招再付钱'],['map','选一处地名，E 看走法和当地线索'])}
${page('肆　把人摔进后景','在过早街按 <kbd>J</kbd> 约战。贴身<b>轻按 L</b> 抓头。WASD 拖行，J 打一至三下，按住 W 再按 K，嵌入后景后走近按 J 破墙。左右两边用 A / D 配合 K。晒衣巷的教头先用 K 正踢破势，见「破」再抓。',['pin','墙边摔出，松开方向再走近补击'],['duel','铁杆教头的破绽只有 1.5 秒'])}
<table>
<tr><td>J　K　空格</td><td>拳、腿、跳。已经抓住人时，空格松手。</td></tr>
<tr><td>L + 空格</td><td>闪身。长按 L 用当前气招，开局装备气功波。</td></tr>
<tr><td>L + J / K</td><td>拳或腿必杀。跳起按 L 用空中必杀。开局有 100 气。</td></tr>
<tr><td>画册内看招</td><td>空格暂停，J 和 L 逐帧前后看，R 切换半速。选试招后可以自己打。</td></tr>
</table>
${page('伍　打完再走一遍','教头退让后，看看左边的印铺。想打个痛快，从江汉关按 D 走到最右，去<b>汉阳桥埠</b>。击倒三人就能找货仓的竹棍。按 A 往左回江汉关，或从街心按 W 去户部巷。想打首领，从司门口中间上黄鹤楼，到右边落羽处按 E。鹤影不可擒，可以把小兵摔向她。',['shop','印铺复业，战帖可以约人单练'],['night','守楼鹤影登场，按 J 可跳过'])}
<footer><h2>收工前，记下这一趟</h2>
<p><b>M → 设置 → 记下行程</b>，下次打开同一份游戏再选「续上行程」。仅在当前浏览器这个入口保存一份试映记录。敌人、没捡的掉落和精确位置不保存。刷新默认回到清晨，正式存档和主线不变。</p>
<a href="echeng-city.html">进过早街　›</a></footer>
</main></html>`;
const folder=path.resolve(__dirname,'../../dist');
fs.mkdirSync(folder,{recursive:true});
fs.writeFileSync(path.join(folder,'echeng-city-guide.html'),guide);
console.log('Offline illustrated guide',Buffer.byteLength(guide));
