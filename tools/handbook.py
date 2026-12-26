"""Build the illustrated, bookmarked Chinese reading edition with ReportLab.
Run tests/live.cjs, touch.cjs, advanced.cjs, screens.cjs, atlas.cjs, books.cjs, posters.cjs
and web.cjs first to generate the QA stills. See docs/QA.md.
"""
from pathlib import Path
import json,os,re,sys,math
from functools import lru_cache
from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfbase import pdfmetrics
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import ImageReader
from reportlab import rl_config
rl_config.useA85=0
root=Path(__file__).resolve().parents[1]
qa=root/'qa'
dest=(root.parents[1]/'outputs') if '--workspace' in sys.argv else root/'dist'
dest.mkdir(exist_ok=True,parents=True)
out=dest/'echeng-v07-handbook.pdf'
read=lambda f:json.loads((root/f).read_text(encoding='utf-8'))
book=read('data/catalog.json')
budget=read('data/budget.json')
reel=read('data/finale.json')
perf=read('qa/perf.json')
for key,f in [('ms','msyh.ttc'),('bd','msyhbd.ttc'),('kai','simkai.ttf')]:
    pdfmetrics.registerFont(TTFont(key,os.environ.get('JIUDU_FONT_'+key.upper(),'C:/Windows/Fonts/'+f),subfontIndex=0))
W,H=950,656
L,R=43,907
c=Canvas(str(out),pagesize=(W,H),pageCompression=1)
c.setTitle('拳过九渡 · 鄂城篇　街坊版图文手册')
c.setSubject('自由穿街、拳脚连段、养成和金钱、街坊支线、剧情提案与工程移交')
c.setCreator('拳过九渡　街坊版 0.7.0')
c.setAuthor('拳过九渡')
c.showOutline()
navy='#102630';deep='#081b25';wood='#392e25';green='#176653';sea='#24766a';gold='#f2c573';red='#a4402d'
paper='#faf5e9';parch='#f3ecdb';ivory='#fffcf2';light='#c0d6d5';teal='#8edec5';ink='#20343a';muted='#526566';rule='#d9d2be'
num=0;pages=[];issues=[]
def color(s):return HexColor(s)
def box(x,y,w,h,col,alpha=1):
    c.saveState()
    if alpha<1:c.setFillAlpha(alpha)
    c.setFillColor(color(col));c.rect(x,H-y-h,w,h,fill=1,stroke=0);c.restoreState()
def line(x,y,r,b,col=rule,lw=.8):
    c.setStrokeColor(color(col));c.setLineWidth(lw);c.line(x,H-y,r,H-b)
@lru_cache(100000)
def width(s,size,face):return pdfmetrics.stringWidth(s,face,size)
def txt(x,y,s,size=14,face='ms',co=navy,align='l',maxw=None):
    s=str(s)
    if maxw is not None:
        mw=width(s,size,face)
        if mw>maxw:
            new=size*maxw/mw
            if new<min(9,size*.78):issues.append((num,'small',s[:30],round(new,1)))
            size=new
    tw=width(s,size,face)
    if (align=='l' and x+tw>W-8) or (align=='r' and x-tw<8):issues.append((num,'wide',s[:30]))
    c.setFont(face,size);c.setFillColor(color(co));{'l':c.drawString,'r':c.drawRightString,'c':c.drawCentredString}[align](x,H-y,s)
    return tw
def split(s,w,sz,face):
    out=[];cur=''
    for atom in re.findall(r'\n|[a-zA-Z0-9.]+(?:[/+_-][a-zA-Z0-9.]+)*|.',s):
        if atom=='\n':out.append(cur);cur='';continue
        if cur and width(cur+atom,sz,face)>w:
            if atom in '，。！、？：）》《」“”％.,)…' and len(cur)>1:
                out.append(cur[:-1].rstrip());cur=cur[-1]+atom;continue
            if cur[-1] in '「（《“' and len(cur)>1:
                out.append(cur[:-1].rstrip());cur=cur[-1]+atom;continue
            out.append(cur.rstrip());cur=atom.lstrip()
        else:cur+=atom
    if cur:out.append(cur.strip())
    return out
def para(x,y,w,s,sz=14,lead=23,co=ink,face='ms',cap=598):
    for text in split(s,w,sz,face):
        txt(x,y,text,sz,face,co);y+=lead
    if y-lead>cap+.2:issues.append((num,'overflow',s[:18],y-lead,cap))
    return y
def picture(name,x,y,w,h=None,mode='fit',ax=.5,ay=.5,border=False):
    p=root/(name[1:]+'.png') if name.startswith('@') else qa/(name+'.png')
    if not p.exists():raise ValueError('Missing still %s'%p)
    cached=qa/'book-images'/(p.stem+'.jpg')
    if cached.exists() and cached.stat().st_mtime>=p.stat().st_mtime and '--lossless' not in sys.argv:p=cached
    reader=ImageReader(str(p));iw,ih=reader.getSize()
    if h is None:h=w*ih/iw
    ratio=max(w/iw,h/ih) if mode=='cut' else min(w/iw,h/ih)
    dw,dh=iw*ratio,ih*ratio;xx=x+(w-dw)*ax;yy=y+(h-dh)*ay
    c.saveState()
    clip=c.beginPath();clip.rect(x,H-y-h,w,h);c.clipPath(clip,stroke=0,fill=0)
    c.drawImage(str(p),xx,H-yy-dh,dw,dh,mask='auto')
    c.restoreState()
    if border:
        for a,b,d,e in [(x,y,x+w,y),(x,y,x,y+h),(x+w,y,x+w,y+h),(x,y+h,x+w,y+h)]:line(a,b,d,e,'#ac9a7b',.65)
    return y+h
def link(rect,to):
    x,y,w,h=rect;c.linkRect('',to,(x,H-y-h,x+w,H-y),relative=0,thickness=0)
def ext(x,y,w,txt1,url):
    txt(x,y,txt1,11.6,'bd',green,'l',w);c.linkURL(url,(x,H-y-3,x+w,H-y+16),relative=0,thickness=0)
def start(ch,title,sub='',dark=False,key=None):
    global num
    if num:c.showPage()
    num+=1;pages.append(title)
    destid=key or 'p'+str(num)
    c.bookmarkPage(destid);c.addOutlineEntry('%02d  %s'%(num,title),destid,0,False)
    if not ch:return
    bg=deep if dark else paper
    box(0,0,W,H,bg);box(0,0,W,6,red if not dark else gold)
    fg=ivory if dark else navy;aux=gold if dark else green
    txt(L,34,ch,12,'bd',aux)
    txt(R,34,'拳过九渡    /    鄂城篇    ·    街坊版  0.7',11,'bd',light if dark else muted,'r')
    txt(L-1,83,title,32,'bd',fg,'l',837)
    if sub:txt(L,112,sub,13,'ms',light if dark else muted,'l',860)
    line(L,615,R,615,'#374956' if dark else rule)
    txt(L,636,'回目录',10.5,'bd',aux);link((L,620,60,23),'p2')
    txt(114,636,'实机取景与数值样例    /    鄂城街坊版  v0.7.0',10,'ms',light if dark else muted)
    txt(R,637,'%02d'%num,15,'bd',aux,'r')
def cap(x,y,s,w=410,dark=False):
    txt(x,y,s,11.4,'ms',light if dark else muted,'l',w)
def head(x,y,s,dark=False,sz=18,w=400):
    txt(x,y,s,sz,'bd',gold if dark else green,'l',w)
def note(x,y,w,title,s,dark=False,h=77):
    box(x,y,w,h,'#152f39' if dark else '#ede6d4')
    box(x,y,4,h,gold if dark else red)
    txt(x+18,y+25,title,14,'bd',gold if dark else red)
    para(x+18,y+49,w-36,s,13,19,ivory if dark else ink,cap=y+h-7)
def flow(x,y,w,parts,end=591,sz=13.8,lead=22):
    for n,(title,copy) in enumerate(parts):
        head(x,y,title,False,17,w)
        y=para(x,y+26,w,copy,sz,lead,cap=end)
        if n<len(parts)-1:line(x,y-3,x+w,y-3);y+=26
    return y
def table(x,y,colw,rows,rh=29,sz=12.6,hi=(),dark=False,pad=10):
    for i,row in enumerate(rows):
        if len(row)!=len(colw):raise ValueError('table columns '+str(row))
        h=rh if isinstance(rh,(int,float)) else rh[i]
        fill=navy if not i else ('#dbe8dd' if i in hi else (parch if i%2 else ivory))
        if dark:fill='#244049' if not i else ('#1f4b46' if i in hi else '#152e3a' if i%2 else '#102733')
        box(x,y,sum(colw),h,fill)
        xx=x
        for j,t in enumerate(row):
            cc=gold if not i else (teal if j==0 else ivory) if dark else (green if j==0 else ink)
            txt(xx+pad,y+h/2+sz*.34,str(t),sz,'bd' if not i or j==0 else 'ms',cc,'l',colw[j]-1.85*pad)
            xx+=colw[j]
        y+=h
    if y>607:issues.append((num,'table bottom',y))
    return y
def scenic(title,sub,ch,still,parts,caption,msg,foot='动手试试'):
    start(ch,title,sub)
    picture(still,L,139,536)
    cap(L,458,caption,536)
    flow(604,156,302,parts,493,13.5,21.4)
    note(L,509,864,foot,msg,h=83)
def dual(ch,title,sub,a,b):
    start(ch,title,sub)
    for x,(pic,q,p) in zip((L,486),(a,b)):
        picture(pic,x,140,420)
        head(x,414,q,False,18.5)
        para(x,445,420,p,14.2,24,cap=596)

# 01  Cover
start(None,'拳过九渡 · 鄂城街坊版')
box(0,0,W,H,deep)
picture('@art/cover',0,0,W,535,'cut',.5,.5)

txt(50,83,'鄂 城 篇      /      街 坊 版',16,'bd',gold)
txt(43,202,'拳过九渡',78,'kai',ivory)
line(50,231,328,231,gold,1.4)
txt(50,282,'半句话，一碗面，九张脸。',22,'bd',ivory)
txt(50,323,'初出江湖，先学会听人把话说完。',15,'ms',ivory)
box(0,534,W,122,deep);box(0,534,W,4,red)
txt(46,581,'试玩与制作手册',25,'bd',ivory)
txt(46,617,'自由穿街    /    战斗演示    /    RPG 养成    /    小店与街坊    /    双结局    /    工程交接',13,'ms',light)
txt(900,586,'0.7',37,'bd',gold,'r')
txt(900,617,'鄂城 · 单人网页原型',11,'ms',light,'r')

# 02
start('开卷    /    使用说明','怎么读这本手册','点页码跳转。除扉页和特别说明外，画面来自本版游戏、行脚册及画报导出。部分战斗使用测试队形。')
chap=[(3,'先在过早街走一趟','开局、门口、按键与双气槽'),(6,'打出一套有分量的拳脚','挑空、借风、书页、40 招图录'),(12,'把三点用在自己喜欢的打法上','六维、首尝、录像、饰品与心法'),(15,'两种钱都花到哪儿','奖励、预算、三条模拟路线与委托'),(19,'先替街坊办件事','送面、交通、拌面、拼图、侠报、古琴与戏台'),(25,'接下来含有剧透','两回主线、试映分支与后续城市'),(30,'继续做这一版','下一轮计划、技术交接与验证记录')]
for j,(to,t,d) in enumerate(chap):
    y=154+j*61
    txt(L,y+7,'%02d'%to,20,'bd',red);txt(98,y+6,t,16,'bd',navy)
    txt(98,y+27,d,12,'ms',muted);line(L,y+43,468,y+43)
    link((L,y-14,419,57),'p'+str(to))
picture('atlas-intro',501,137,406)
head(501,400,'先玩，还是先挑一招？')
para(501,429,402,'双击 echeng-v07.html 进城。想先看看哪本书值得买，打开 echeng-v07-atlas.html，进「武学」按书名查。行脚册不读写存档，试算只留在本页。',13.5,22)
note(501,516,406,'想接手开发','打开解压后含 README.md 的目录。从第 30 页看验证计划。',h=78)

# 03
scenic('下山第一天，先认一家面馆','穿过陌生城市的第一分钟，玩家可以动拳、进店，或直接走向江边。','上篇    /    01　进城','street',[
('先往左看','周记门口有热气。走到招牌下，持续按 W 进店。靠近周姨才按 E。看过菜单，手机就能叫这家的外卖。'),
('再听一次车声','往前景走，对齐路面「往江汉关」的字样，按 S 下去。路上有车时，横着跑不如往前后让开一排。'),
('想动手就往右','迎着纸影打一记升龙。右手边的漫画屋可以买不同起手，楼上还有旧录像。敌人再多也不锁街。')],'实机 · 出生点前方是通向晒衣巷的石阶，右边站着骑手阿旗。','开 B 吃掉背包里的三样早餐。跨街打架、做委托和出门逛街都能成长。只吃过一次的品种会在菜单中留下记录。','第一件小事')

# 04
start('上篇    /    02　路线','九处外景，四个能走进去的房间','街名取材于武汉。鄂城是虚构城市，路线按街机游玩距离重排。行脚册可查全部 169 组起终点。')
picture('map',L,138,425)
cap(L,395,'G 可转到室外。跑单中快速转场会先询问是否撤单。',426)
head(L,437,'从漫画屋去黄鹤楼')
para(L,466,418,'下楼，出门，沿过早街向右。到司门口看石阶边的木牌，往上走。只想打夜擂，也可以从漫画屋末页直接入画。',14,23)
table(491,138,[105,89,89,131],[['所在街','A 左','D 右','S 向前景']]+[[z['name']]+[next(q['name'] for q in book['zones'] if q['id']==z[d]) for d in ('left','right','down')] for z in book['zones'][:9]],rh=31,sz=12.4)
head(491,489,'四扇店门')
para(491,516,409,'过早街的周记、翻页漫画屋与楼上录像厅，加上司门口的桂嫂藕汤。室内向下走，或从左右边缘离开。',13.6,22)
cap(L,584,'门面、巷口、地面的褪色油漆都能指路。默认不在上面叠加任务箭头。',850)

# 05
start('上篇    /    03　操作','一双拳脚，一条气槽','轻按 L 抓头，按住 L 发气招。三门心法共用按键，改变衔接与收尾。')
table(L,137,[133,335],[['键位','用途'],['W A S D','进深、横移，双按同方向急跑'],['E','与人说话、检查物件、接单'],['J / K / 空格','拳、腿、跳。按住拳或腿可连打'],['L + J / L + K','地面必杀，跳起后按 L 出空中气招'],['L / L + 空格','轻按抓头，长按气招 / 闪身'],['B / M / H / N','人物 / 武学 / 心法 / 鄂城志'],['P / G / Esc','手机 / 行脚图 / 暂停及设置'],['W A S D / E / K','菜单移动 / 确认 / 返回']],rh=34,sz=13.1)
head(543,155,'拳脚攒气')
para(543,185,355,'上限 200，开场 100。普通拳命中基础回 12，腿回 16。挨打按实伤的两倍回气，最多回 20。一次必杀通常耗 100，九渡归鹤要 200。',13.6,22)
head(543,298,'气功引路')
para(543,328,355,'开局就会气功波。按住 L 至少 0.2 秒再松手，耗 55 气。回澜运功时，命中后三秒内按 J 追掌。按 H 可查看、试用和更换心法。',13.6,22)
picture('844-street',L,461,284,130,'fit')
head(351,482,'抓头以后')
para(351,512,551,'用 WASD 拖走对手，按 J 最多打三下。A、D 或 W 配合 K 可把人摔向左墙、右墙或后景。对手嵌墙时走近按 J 破墙补击。首领抓不住。',13.5,22)
# 06
start('上篇    /    04　浮空','把人挑起来，再跟上去','同一记炉火升龙的三个时点。先有碰撞，再出火弧，最后看脚下影子和实际落点。',True)
for j,(a,b,d) in enumerate([('hero-forge8','01　拳先到','第一下确认命中，动作短暂停住。'),('hero-forge18','02　随拳离地','追击窗口打开，趁同排时出空中拳。'),('hero-forge30','03　想好收尾','可以落地，也能再花一格气出空招。')]):
    x=L+293*j;picture(a,x,144,278)
    head(x,333,b,True,17,260);cap(x,358,d,277,True)
line(L,389,R,389,'#41555b')
head(L,426,'不用一格气的连云六式',True)
txt(L,469,'J   →   J   →   K   →   跳   →   J   →   J   →   K',23,'bd',ivory)
para(L,510,476,'先按两拳，腿命中挑空后跟跳。前两次普通空击能把杂兵再托住，第三下送走。初始木人桩六段合计 79。若在街上失手，先看两人脚下的纵深是否相近。',14,23,light)
head(575,426,'停顿的轻重',True)
table(575,447,[156,172],[['动作','基础停顿'],['普通拳 / 腿','32 / 41 毫秒'],['挑空 / 重击','约 52～57 / 71 毫秒'],['借风 / 群倒','至少 78 / 95 毫秒']],rh=32,sz=12.4,dark=True)
cap(575,597,'按 60 Hz 物理步取整，可单独关震屏。',330,True)

# 07
dual('上篇    /    05　闪身','快挨到棍子的时候，才轮到你动','晒衣巷对木人桩按 E 试招，T 切换课程。练习不掉血，R 可重置站位。',
('wind-cue','看棍尖，按 L + 空格','普通闪身和地面穿巷步都可以借风。只在原本会被近身攻击打中的前九帧内触发。成功可回气。早了也能避开，却没有回击奖励。来车、羽弹、长冲和震地都不算。'),
('wind-return','移身后，拳穿心，腿挑月','衣带亮起后约 0.14 秒可以接招。机会约 0.74 秒。J 穿心的基础伤害 26，K 挑月为 22，可接跳追击。首次完成这堂课得 15 经验。想把 U 换成防反、擒首摔或照影回身，到 M 中翻书。'))

# 08
scenic('先翻书，再把 32 元宝交给阿梨','漫画屋和武学页都能翻看。试读不会推进计时、扣气、改配装或发练功奖励。','上篇    /    06　漫画','flip',[
('摸到书脊','选「翻看」，找出招帧、消耗和这页打出的总数。点「命中」停住，前后翻一格，看肩头究竟走了多远。'),
('拿现在的拳比一比','开局就会炉火升龙拳。贴山靠能把人撞开。想接空中连击，升龙拳可能更顺手。两本都能随时切回。'),
('算好下一笔','手里 46 元宝，买贴山靠余 14 元宝，初读筋骨加一。再买长江一线缺 4 元宝，实战换招六连正好补齐。')],'《铁肩担月》· 图上是固定站位的棍手。伤害会因距离、命中段数和加点改变。','每招用游戏自己的物理和碰撞演示。40 招各 50 格，原速每秒 30 格。书中弹道与冲击使用简化笔触，真想试手可以去木人桩换上它。','书页怎么做')

# 09–10  Complete move register
all_moves=book['skills']
def move_origin(m):
    if m['price']:return str(m['price'])+' 元宝'
    if m.get('teacher'):return '访师 · '+m['teacher']
    if m['method']=='tape':return '录像 · '+next(t[0] for t in book['records'] if t[3:5]==[m['s'],m['j']])
    return m['source']
def move_cost(m):return str(m['qi'])+' 气' if m['qi'] else str(m['sp'])+' 气' if m['sp'] else '—'
for part in range(2):
    chunk=all_moves[part*20:part*20+20]
    start('上篇    /    07　四十招图录   ·   '+('上' if not part else '下'),'一格气用在什么地方' if not part else '远招、身法与普通拳腿','收费项目在过早街漫画屋。起手按基础毫秒，首段取动作表的基础值。连段总量、身法反击和近身加值请看演示。')
    rows=[['位置','招名','出法','消耗','起手','首段','来源 / 书价']]
    for m in chunk:
        rows.append([m['slotName'],m['name'],m['keys'],move_cost(m),round(m['windup']*1000),m['base'] or '—',move_origin(m)])
    table(L,131,[78,181,131,91,75,75,233],rows,rh=21.3,sz=11.3,hi=[i+1 for i,m in enumerate(chunk) if m['selected']],pad=8)
    cap(L,599,'浅绿底是开局装备。完整判定宽度、持续时间与具体效果在 GDD 第四节、data/moves.csv 与行脚册。',860)

# 11
start('上篇    /    08　配装','三个打法，先学一招，再考虑整套','M 换六个出招位置。存三卷，每卷还会记住两件饰品与一门心法。读取时保留当前的自由点与冷却。')
picture('wardrobe',L,140,446)
cap(L,411,'同一个人可以留三种身手，不用为换流派重开档。',445)
flow(523,153,382,[('寸劲　·　贴身重摔','急跑按 J 冲肩，接 L 抓头，打满三下再按 K。贴山靠可把人撞上墙，配旧拳缠和铜钱结。'),('飞燕　·　空中换侧','J J K 挑空，再按 J 追击。小成可以反方向加 K 换侧，大成时在空中按 S + L 收成空摔。'),('回澜　·　远近交替','气功波打中后三秒内按 J 追掌。换烈阳指试试散兵，配汉水珠、引潮环。')],end=585,sz=14.1,lead=23)
note(L,449,449,'怎样省下第一笔钱','去木人桩试所有尚未学会的招，离开会把配装和气量还原。先确定哪一招能接上自己惯用的收尾。',h=112)

# 12
start('中篇    /    09　成长','每一级给三点，第一碗面另算','开场 110 生命、46 金和 3 点。升一级恢复 22 生命。每一项自由投入至多 10 点，永久奖励另记。')
table(L,140,[85,339],[['属性','每一点改变什么']]+[[v[0],v[1]] for v in book['attributes']],rh=34,sz=13)
head(L,419,'洗点以后还留下什么')
para(L,450,416,'免费返还所有自由点。早餐、读书、录像、任务、小游戏和修行送的永久点都会保留。返还体魄也会扣回它带来的当前生命，至少留 1 点。',13.7,21.8)
head(L,548,'满级以后')
para(L,575,417,'每多得 160 经验折成 6 金，余数留到下一次。',13.2,20)
table(491,140,[72,108,133,104],[['等级','累计经验','到下级所需','总自由点']]+[[str(r['current']),r['cumulative'],r['required'] or '已满',r['points']] for r in book['levels']],rh=31.2,sz=12.7,hi=[1,6,12])
cap(491,575,'第六级起上调经验需求，完整公式见 GDD 第六节。',415)

# 13
start('中篇    /    10　首尝','把六个属性藏进六种小吃','第一次实际吃下时加点，买到手先放背包。第一次满血也能吃，之后没有恢复需求时不会白白吃掉。')
picture('earlyShop',L,143,424)
picture('growth',483,143,424)
cap(L,403,'周姨的菜单 · 第一次吃热干面，体魄永久加一。',415)
cap(483,403,'属性页把修炼点和永久奖励分开记。',420)
for k in range(2):
    rows=[['店名','食物','价格','补给','首尝']]
    for a in book['food'][k*3:k*3+3]: rows.append([a['store'],a['name'],str(a['price'])+' 金',str(a['hp'])+' 生命' if a['hp'] else str(a['qi'])+' 气',a['first']+' +1'])
    table([L,483][k],425,[104,93,62,82,83],rows,30,12.3,pad=8)
txt(L,582,'尝遍三味',13.5,'bd',red);txt(127,582,'6 金、20 经验',13.4)
txt(355,582,'尝遍六味',13.5,'bd',red);txt(440,582,'22 金、44 经验、2 枚鹤纹币',13.4)

# 14
start('中篇    /    11　修行','三门心诀，入城自选一门','另两门找漫画屋二楼阿南免费试一式。街斗三人一阵，首领按场结算。过阵基础 1 点，加技巧与初战最多 3 点。')
table(L,137,[81,100,438,130,115],[['方向','心法','运功效果','入门 / 小成 / 大成','大成永久点']]+[[x['path'],x['talent'],x['effect'],' / '.join(map(str,x['thresholds'])),x['perk']+' +1'] for x in book['school']],34,12.4)
cap(L,295,'按 H 查看心法，R 试招，E 运功，J 寻师。开门炮、燕子翻身剪、回雁灯由三位师傅另授，任意心法都可学。',825)
picture('school',L,324,435)
head(508,349,'借一盘录像，带着任务上街')
for i,t in enumerate(book['records']):
    y=387+i*54
    txt(508,y,t[0],15,'bd',navy)
    learned=next(m for m in all_moves if m['s']==t[3] and m['j']==t[4])['name']
    txt(508,y+23,t[1]+'  ·  '+learned,12.4,'ms',muted,'l',390)
para(508,559,390,'首盘任选免费，余下各 10 元宝。上街完成一次得招式、24 经验、对应属性一点，原配装保留。',13.3,21)

# 15
start('中篇    /    12　奖励','一个强敌可以换招，三个对手可以一起放倒','两种奖可以同时拿。连击按不同动作编号计算，群倒按一次出手实际放倒的对手结算。',True)
picture('hero-craneKick61',L,138,501)
cap(L,440,'一招掀起四个人。收招、取消或最后一枚弹道消失才结清。',502,True)
table(567,138,[121,218],[['触发','奖励'],['6 连、2 招','4 金、6 经验、8 气'],['12 连、3 招','另加 8 金、12 经验、15 气'],['3 人倒地','10 金、14 经验、面窝'],['4 人倒地','20 金、16 经验、热干面'],['5 人或更多','30 金、双份热干面']],rh=36,sz=12,dark=True)
para(568,385,335,'群倒另给一枚鹤纹币和冰豆浆，五人以上豆浆双份，经验按人数算。普通人倒地即可，首领要真正击破。',13,20,ivory)
note(L,482,864,'打架之外怎么拿奖励','第一次走过三处、六处、九处不同外景，各有一档奖励。探索、吃过早、演奏或帮街坊，都可以挣到鹤纹币。遇见首领时认真打自己的连招，不用等杂兵凑人数。',True,96)

# 16
start('中篇    /    13　预算','下一笔钱先花在哪儿','B 进收支簿，按「配装预算」选择想练的一套。清单按实际持有的书、饰品与精修进度扣减，不会自动付款。')
picture('planner',L,136,428)
picture('budgetBook',479,136,428)
cap(L,394,'周姨的算盘 · 点一份计划看当前缺钱和下一件。',427)
cap(479,394,'收支簿 · 最近 26 笔，余额与终身收支分开。',425)
table(L,421,[125,138,126],[['整套清单','合计','单位']]+[[r['title'],r['yuan'],'元宝'] for r in book['receipts']],rh=32,sz=12.8)
head(465,441,'两种钱，不能反向买回')
para(465,473,438,'元宝可以买饭、书、录像与饰品，也可留给精修、演出和画报。旧鹤纹币按每枚 16 元宝自动入账。先试试心法和免费借带，再决定买哪本书。',13.5,21.4)
cap(466,580,'回环拳与贴山靠两本共 48 金。',432)

# 17
start('中篇    /    14　数值实证','不靠打怪，也能让戏台亮起来','这是三份固定行为脚本。时间标签用于分段对比，不能当作真人通关时长。每一格余额都按收入和支出复核。')
rows=[['路线','节点','等级','击倒','经验','收入','支出','余金','余币','戏台']]
for r in budget:
    rows.append([r['route'],str(r['minute'])+' 分',r['level'],r['kos'],r['xp'],r['earn'],r['spend'],r['coins'],r['medals'],str(r['stage'])+' / 3'])
table(L,140,[95,90,75,80,98,87,88,86,75,90],rows,rh=29.7,sz=12.8,hi=(3,6,9))
for x,title,copy in [(L,'走访线原来差一金','前两折搭完只剩 143 金。四卷拼齐多给 24 金展费和 20 经验，同一份样例交完第三折后余 23 金。'),(340,'混合线原来过早满级','上调第六级起所需经验，52 次击倒的样例从满级回到 11 级。余钱够再练一套不同打法。'),(638,'街斗线保留消费选择','满级后保留经验余力。三套付费画报共 340 金、7 鹤纹，可自行收藏。表内没有替玩家假定这项支出。')]:
    head(x,477,title,False,16.4,269)
    para(x,506,265,copy,13.2,21.4)

# 18
start('中篇    /    15　饰品与委托','两个饰品位置，留一个给想试的变化','全城 14 件饰品，8 件可在司门口精修。一级 34 金和 1 鹤纹，二级另付 72 金和 2 鹤纹。两级共 106 金和 3 鹤纹。')
table(L,141,[115,190,559],[['饰品','来处','未精修时的用途']]+[[v['name']+(' ＊' if v['up1'] else ''),v['source']+(('    '+str(v['gold'])+' 金') if v['gold'] else '')+((' + '+str(v['seals'])+' 币') if v['seals'] else ''),v['description']] for v in book['accessories']],rh=25.5,sz=12.2)
head(L,557,'＊ 可精修',False,14.2)
para(161,556,743,'N 里有九项街坊委托，完成后再去领也可以。把钱留给真正用得上的下一件，精修后的效果跟装备走。洗点不会拆掉精修。',13,21)


# 19
start('中篇    /    16　外卖','自己跑三单，也能请阿旗扔一袋','看过菜单才能点那家店的外卖。亲自送一碗面要从周记接单。两种玩法分开结算。')
picture('run',L,141,423);picture('toss2',484,141,423)
cap(L,401,'接单后出店开表。挨打一次多算 1.5 秒，到人身边按 E。',418)
cap(484,401,'P 点餐，约 10 秒送达。跳起接袋另有 2 金与 4 经验。',421)
table(L,430,[164,153,129],[['送往','甲 / 乙 / 限时（秒）','复跑工钱']]+[[x['where'],' / '.join(str(x[i]) for i in ['s','a','limit']),' / '.join(map(str,x['repeatPay']))] for x in book['travelRuns']],rh=35,sz=12.5)
head(516,447,'首单学过江双飞腿')
para(516,477,387,'第一次按地址给 24 / 16 / 9 金与 30 经验。任一甲等或两地至少乙等，再学穿巷步。复跑提档补最好成绩差价。回头客三个地址轮一遍再奖 12 金和 1 鹤纹。',13.4,21)
cap(L,591,'送货骑手从身边抛袋，餐品自动进包。铜铃绳可省 2 金配送费并缩短等待。',852)

# 20
start('中篇    /    17　街头','两排车道，四种让法','过早街、司门口、江汉关、黎黄陂路都有车。车灯、地面投光与不同音色给出预警。')
picture('pier',L,141,464)
cap(L,423,'江汉关 · 先看路面车灯，听不同的来车声。',460)
flow(538,159,363,[('出租车会等一会儿','车头前有地面行人时会减速，短停约 1.14 秒。利用这点时间离开原车道。'),('公交车不会让人','也会把敌人带走。等车逼近，轻功跃起避让，或向上、下换排。过早起跳，落下时仍可能擦到车身。'),('警车快，外卖车窄','警车听响先避。普通骑手可受击一次，给少量补给。主动点单来的小哥专门配送，与道路上的冲撞骑手分开。')],end=434,sz=13.1,lead=20)
vs=book['vehicles']
rows=[['车辆','基础速度','基础伤害','跳过高度','预警（秒）','纵深容差']]
for q in vs:rows.append([q['name'],q['v'],q['damage'],q['clear'],q['warn'],q['lane']])
table(L,450,[155,143,140,144,143,139],rows,rh=29,sz=12.4)

# 21
dual('中篇    /    18　街坊的手艺','一双手，拌好一碗面，拼回一张底片','两种小游戏都从店里的人物对白进入。一个讲节奏，一个可以慢慢想。',
('wok','周记 · 一筷定乾坤','掸面、焯水、淋油、拌酱、撒葱。J、空格或点一下。绿色一分，金线两分。五步拿到六分，首次得 16 金、32 经验和热干面，以后生命类食品多回 5 点。可选慢速，同样领奖。'),
('film','南光照相馆 · 九格底片','选两格互换，按 J 确认，或直接点击。不限时。首卷给 22 金、40 经验和定影镜。另三卷初次各有 12 金和 24 经验。八步内完成一卷另奖一枚鹤纹币。四卷都好后，去领街坊展费。主线底片只要和邱师傅交谈。'))

# 22
start('中篇    /    19　印一张自己的封面','《鄂城侠报》把成绩摆回老街','四张封面都从游戏里的照相馆导出。画面使用展示档的姓名、等级、成绩与招式。当前冒险会印出自己的纪录。',True)
for i,ed in enumerate(book['editions']):
    x=L+i*219
    picture('edition'+str(i),x,142,207)
    head(x,458,ed[0],True,17,205)
    txt(x,485,('赠刊' if not ed[3] else str(ed[3])+' 金  +  '+str(ed[4])+' 鹤纹币'),12.5,'bd',teal)
    para(x,513,202,ed[2],12.8,19,ivory,cap=554)
line(L,565,R,565,'#46565c')
txt(L,591,'底版只付一次。任选已经会的那一招，改版、重印和撤展都免费。自愿收藏不改属性或结局。',13.5,'ms',ivory,'l',856)

# 23
dual('中篇    /    20　琴台','三折琴谱之后，还有月湖的三拍','D、F、J、K 对应四弦。点弦也能演奏。先做听江练习，再合奏完整的《高山流水》。',
('qin','访谱 · 从唱片摊到戏台','黎黄陂路听低沉散音，汉阳桥埠认船号的长、短、短，户部巷在回音落下后再接。三折齐后回琴台。合奏 26 音取 16 分，初次给知音破阵曲、42 经验和一枚鹤纹币。失手不丢谱。'),
('lakeJump','月湖回声 · 看水圈，不看箭头','还过铜铃又合奏成功，在琴桌选「再听一拍」。水里的影子会还你最近三个普通动作。水圈停住后移开、跳起或闪身。单拍可以重来。首次避过三招给 20 金、48 经验、一枚鹤纹币和可以装在 U 上的照影回身。'))

# 24
dual('中篇    /    21　山门与夜市','两处夜景，一处比武，一处把人请回来','黄鹤楼一直能去。夜擂和戏台都是自愿参加，不要求把街上的敌人打空。',
('tower','黄鹤楼 · 踏墨与夜擂','楼前瓦片可以踏墨寻鹤。16 秒走 18 格，至少对 14 格，踩白瓦扣 2 秒。初次轻功加一。去楼前夜擂，或在漫画屋翻到《江城九人图》最后一页，连续挑战两组对手与守楼鹤影，胜后得饰品鹤羽。'),
('parade','户部巷 · 九人一台戏','先在戏台辨出知音谱。挂灯花 42 金，便当多留两次。开锣花 88 金加 1 鹤纹，换招六连多回 8 灵气。复演花 144 金加 2 鹤纹。点亮整条街，学两格气的九渡归鹤。出资只管新演出，工钱由欠薪的人偿付。'))

# 25 
start('下篇    /    22　剧情草案　·　含剧透','周姨只喊出来半句话','“帮我拦一哈——”公交车压过井盖。沈砚一出手，踩住了全街跑得最快的姑娘的鞋带。',True)
picture('prologue',L,140,506)
cap(L,446,'沈砚下山的第一天，余小满有九张工钱凭据要追回。',503,True)
head(576,158,'第一回　后半句话',True)
para(576,193,326,'看周记的赊账簿、晒衣巷的印铺和江汉关的票根。顺序自由。也可以通过打倒纸面人找回凭据。',14,23,ivory)
para(576,301,326,'古琴台老许手里有一卷原带。凭据和带子都到手，再去江汉关找小满。拿到的是 26 金、56 经验和一枚鹤纹币。',14,23,ivory)
para(576,419,326,'另有一封战书在晒衣巷。想约金面裁纸客就回木人桩，不约也能交单。',14,23,ivory)
note(L,508,864,'小满把笔推过来','她每听一声，在票根上写一个名字。第九笔落下，推来一支没盖笔帽的笔。沈砚问“还有谁？”小满说“你自己”。',True,85)

# 26
scenic('录音带有两面，第一句说错了还能补','第二回　收条空一格。照相馆、录像厅、黄鹤楼与江汉关，这一趟要查原件。','下篇    /    23　主线　·　含剧透','print-street',[
('黎黄陂路 · 取底片','向邱师傅问话。可以拼照片，也能直接取回主线底片。到漫画屋楼上看完那段被误以为是空白的片尾。'),
('黄鹤楼 · 核合照','有了底片和录像，再看楼前合照。核对曲小灯和丁九。他们是两个人，收条却只给他们留了一格。'),
('江汉关 · 还名字','核照后可据实录音。先前选留白或金面故事的玩家，可以补 B 面。首稿照旧留档。完成得六路剑气、72 经验、2 鹤纹币。')],'照相馆门前的画架会保留你选的封面。拼图与制版都可以跳过。','欠薪有真实凭据。沈砚看见的纸面和黑影里，有一部分来自他当时的感受。承认自己需要帮助，仍然可以把证据和发言权交回给工友。','两条线索都要收回')

# 27
dual('下篇    /    24　终章试映　·　含剧透','如果有人再喊一声“帮我拦一哈”','在暂停菜单或录像厅打开「终章试映」。可按当前支线重看，也能选齐全部回声。两条都不会改动冒险进度。',
('nightStill','假结局 · 天下皆妖','沈砚追了过去。周姨已经说完，他还在给下一个人套上面具。真正的姓名被一个更大的红字压住。红布幌子翻过去，车轮又压上同一块井盖。画面写着“下一关”，他一直没能走出第一天。'),
('dawnStill','真结局 · 面要趁热拌','他折回去听完，“他把车票掉了”。沈砚承认自己正在生病，给姐姐打电话，愿意有人陪着去复诊。窗上的影子还在。小满问，坐过来，还是我坐过去？他说“坐过来吧”。二人分掉了剩下的半碗面。'))

# 28
start('下篇    /    25　尾声　·　含剧透','七件小事，改变最后一分钟','哪怕同样选了听完，回忆里出现的声音也不同。表中节录的是已经可以试映的分支。')
checks=['周姨三碗待用面','A 面之后做过补录','和阿旗互换一班','完成知音合奏','归还漫画屋铜铃','复原照相馆第一卷','戏台完成复演']
for i,(r,key) in enumerate(zip(reel['echoes'],checks)):
    y=135+i*57.2
    box(L,y,864,55,parch if i%2==0 else ivory)
    txt(L+14,y+23,'0'+str(i+1),13,'bd',red);txt(L+56,y+22,r['name'],14.2,'bd',navy)
    txt(L+56,y+42,key,11.2,'ms',muted,'l',172)
    para(289,y+22,595,r['good'],12.3,18.4,ink,cap=y+47)
cap(L,573,'未完成的另一种演出、触发条件与完整口白见剧情稿和 data/finale.json。两条主结局以最后一次选择为准。',861)
cap(L,594,'这些片段可以一个个看。当前的车票与试映用于讨论下一章，正式的终章战和跨城剧情尚未接入。',861)

# 29
start('下篇    /    26　远行提案','下一站的街道，先改变一种打法','三座城市只有车票、人物和关卡构想。当前网页实际可走动的城市仍然是鄂城。')
picture('future',L,144,453)
picture('paris',511,144,396,255,'fit')
cap(L,420,'三张票可在试映相关页面翻看。',421)
cap(511,420,'巴黎 · 先讨论旧书摊与招式来历。',390)
for i,(n,ss) in enumerate([('重庆 · 两个一层','用坡坎、挑担和索道串起两处地面。先做一栋能从上下两侧进出的楼，练借墙再踏。'),('巴黎 · 谁写的书','塞纳河旧书箱里出现两种署名。雨廊里学翻页反手，时机合适就能把抛射物拨回去。'),('纽约 · 别剪掉这一秒','高架车轰响盖住出拳的声音。看橱窗倒影找先兆，在夜班录音棚追回少掉的一秒。')]):
    x=L+i*294;head(x,464,n,False,17.4,271)
    para(x,494,264,ss,13.4,22)


# 30
start('制作附录    /    27　改进计划','先看玩家在哪儿停下，再改下一处','已经加入一键对照武学、精修前后数值、四份预算和走访补贴。下一轮要验证玩家自己能不能发现和用好它们。')
rows=[['阶段','怎样测','看到什么再动手'],['P0　找门','5 人各自玩 12 分钟，不指路','至少 3 人错过面馆，先调整门内灯光和台阶纵深'],['P0　挑空','记录挑空后的首次跳跃输入','至少 3 人提早按，独立比较 295 与 340 毫秒缓冲'],['P1　花钱','两场 25 分钟，分开比较先约拳与先跑腿','手握 200 金却无目标，回看预算与漫画对照入口'],['P1　设备','同一群攻各录 60 秒，查最慢帧与漏看的起手','先减发光和粒子，碰撞步数、停顿时长不动'],['P2　下一城','一栋楼、两处地面、一个送担人','不看地图能从两侧返回，再画重庆下一条街']]
table(L,145,[124,329,411],rows,rh=43,sz=12.6)
head(L,454,'怎样避免把脚本当成玩家')
para(L,486,420,'方向键步进可以证明每个门都走得通。它不说明第一次路过看不看得懂招牌。预算样例可以证明钱会结清。它不代表玩家会愿意花。',13.5,22)
head(506,454,'怎样知道手感真的好了')
para(506,486,394,'保留相同敌群和输入顺序，分别比较接跳早了几帧、看漏几次起手、落地前是否还能修正。试玩结束再问玩家哪一次失手最想重打。',13.5,22)
cap(L,591,'这些是下一轮测试计划。尚未邀请真人、登录第三方账户或向外部平台上传项目。',851)

# 31
start('制作附录    /    28　源码','把整条街交给下一台电脑','原生 HTML、Canvas 2D、JavaScript 与 Web Audio。固定 60 次物理更新。发行文件离线打开，源码按模块重建。')
table(L,137,[245,619],[['打开哪儿','能做什么'],['index.html  /  guide.html','解压完整目录后，试玩原图开发入口或阅读行脚册'],['README.md  /  AGENTS.md','给开发者和项目助手看的入口。在 Grok Build、Cursor 中打开整个目录'],['docs  /  art-notes.md','愿景、GDD、剧本、交接、实测范围和图集提示'],['src  /  modules.cjs','31 个模块。出手、路口、账簿、试读、画报和试映都能分别调整'],['art  /  pack','29 张原始 PNG 和同尺寸的发行缓存。校验失败时用原图'],['data  /  guide','终章、演武姿态、对白、数值快照、CSV 和离线图鉴源码'],['tools  /  tests','从正式脚本导表。复测经济、操作、门口、存档、浏览器与截图']],rh=32.5,sz=12.9)
box(L,426,404,157,navy);txt(L+18,455,'Node.js 18 或更新版本',14,'bd',gold)
for j,command in enumerate(['node tools/catalog.cjs','node tests/run.cjs --details','node build.cjs','node tools/atlas.cjs']):
    txt(L+18,485+23*j,command,13.3,'ms',ivory)
head(477,451,'存档跟着人走')
para(477,481,425,'游戏暂停后先导出 JSON。在新文件标题上或暂停菜单里选存档迁移，预览后确认。兼容有效旧档。本版本地键为 jiudu.echeng.07。文件上限 128 KiB。避免同时开两个会写进度的标签页。',13.5,22)

# 32
start('制作附录    /    29　验收','哪些已经核过，哪些还得下一回看','实机截图包含预设站位和测试档。录屏经剪辑和慢放。代码检查、自动输入和预算回归都不等同于真人盲玩。')
table(L,139,[161,702],[
['复核方式','这次实际检查的内容'],
['15 组逻辑场景','成长与收支、首奖防重、两次出手、借风、灯会、画报、存档、方向通行和预算等'],
['导表与对照','40 招、14 件饰品、12 级、13 地点、9 个预算点和 GDD 内的 13 份自动表格'],
['桌面网页','按键、连段确认、贴墙、试招、存档导入导出、分支试映。开发入口与独立发行版都能存图'],
['触屏模拟','844 × 390 与 390 × 844 操作。行脚册四种宽度，逐对查 169 条路线，含同地点'],
['画报与漫画','演武 2,000 格逐格回放，核对购买金额与首读点。四期画报本机输出 1080 × 1500'],
['两次本机载入','轻量版约 %.2f / %.2f 秒，原图版约 %.2f / %.2f 秒。单机抽样，不能推算所有设备'%(perf[1]['ms']/1000,perf[3]['ms']/1000,perf[0]['ms']/1000,perf[2]['ms']/1000)]
],rh=37,sz=12.7)
note(L,426,864,'明确保留的空白','手机真机、低功耗安卓、不同浏览器内核、长期存档使用与新手盲玩仍待验证。其他城市和完整终章战属于提案。项目没有经过商店发行或联机服务测试。',h=89)
ext(L,550,414,'机制研究  ·  Arc System Works《热血三国志》游戏系统','https://www.kuniokun.jp/3594saga/game/')
ext(486,550,411,'机制研究  ·  Xbox Wire《双截龙外传》开发者文章','https://news.xbox.com/en-us/2023/05/03/double-dragon-gaiden-announce/')
cap(L,585,'参考用于讨论分配属性、学招、装备与连招奖励。角色、美术、叙事、经济曲线与数值均为本项目设计。',854)
if num!=32:raise ValueError('Page count mismatch: '+str(num))
c.save()
(qa/'handbook-pages.json').write_text(json.dumps(pages,ensure_ascii=False,indent=2),encoding='utf-8')
print('PDF',num,'pages,',out.stat().st_size,'bytes. QA',json.dumps(issues,ensure_ascii=False))
