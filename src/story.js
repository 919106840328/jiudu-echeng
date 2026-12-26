// The chapter jacket and silent cuts are part of the sequence. Only spoken lines go into the exported dialogue.
const openingShots = [
    {id:'cover',duration:2.45},
    {id:'walk',duration:3.85,fx:[[.24,'dawn'],...[.5,.87,1.24,1.61,1.98,2.35,2.72,3.09,3.46].map(t=>[t,'step'])]},
    {id:'driver',who:'沈砚',face:0,text:'下车时，我问司机过早街怎么走。\n他看了我一眼。“你昨天不才问过？”'},
    {id:'vow',who:'沈砚',face:0,text:'下山第一天。这句开场白，我在车上练了四个钟头。\n咳。路见不平，拔——',fx:[[.65,'bowl']]},
    {id:'call',who:'周姨',text:'蓝褂子！帮我拦一哈——',fx:[[.05,'bowl'],[1.17,'horn']]},
    {id:'stop',duration:1.55,fx:[[.01,'horn'],[.33,'step'],[.54,'step'],[.72,'run'],[.88,'step'],[1.08,'skid'],[1.28,'snap']]},
    {id:'white',who:'沈砚',text:'喇叭一响，后半句没了。水洼里闪过一张白脸。\n我伸手，拦住了跑得最快的那个。'},
    {id:'palm',who:'沈砚',text:'站住！\n……周姨，给您拦住了！',fx:[[.01,'palm']]},
    {id:'hero',who:'余小满',face:3,text:'大侠。',fx:[[.55,'bird']]},
    {id:'shoe',who:'余小满',text:'你踩着我鞋带了。',delay:.67,fx:[[.13,'taut'],[.54,'drip']]},
    {id:'oops',who:'沈砚',face:1,text:'……对不住！\n头一回行侠，脚比脑子快。',fx:[[.03,'lift']]},
    {id:'noodle',who:'周姨',text:'红头巾！我叫她拦的是送面的！\n人家少提了一碗，你倒给我拦了个木匠！',fx:[[.08,'bowl'],[1.86,'bowl']]},
    {id:'extra',who:'周姨',text:'周姨把第二碗面塞进小满手里。\n“两碗的钱，只提一碗走。还有一碗，给你旁边那个苕！”'},
    {id:'lace',duration:1.3,fx:[[.08,'cloth'],[.45,'wind'],[.99,'paper']]},
    {id:'gust',duration:3.85,fx:[[.02,'gust'],[.22,'paper'],[.49,'flutter'],[.93,'paper'],[1.47,'flutter'],[2.26,'paper'],[3.22,'wind']]},
    {id:'nine',who:'余小满',face:4,text:'九张！一张都不能少！\n我们九个搭台子的，工钱全记在上头。',fx:[[.03,'wind']]},
    {id:'masks',who:'沈砚',face:2,text:'我刚松手，巷子里又探出三张一模一样的白脸。\n小满这回也在往后退。'},
    {id:'split',who:'余小满',text:'巷子里那几张我去追。\n水洼边那张，劳你帮我压住！',fx:[[.16,'paper']]},
    {id:'rise',duration:2.88,fx:[[.07,'flutter'],[.9,'drip'],[1.32,'paper'],[1.77,'fold'],[2.22,'mask']]},
    {id:'legs',who:'沈砚',face:2,text:'这回我听全了，拦纸。\n……周姨，你们这儿的纸还会扎马步？'},
    {id:'start',duration:1.04,fx:[[.01,'run'],[.47,'fold']]}
];
const story = {
  opening: openingShots.filter(s => s.text).map(s => [s.who, s.text]),
  ledger: [
    ['周姨', '“都说没见过那九个人。那我这九碗面、九双筷子，还能自己跑到江对岸去？”'],
    ['沈砚', '捞面笊篱底下压了一张复写纸。九碗，卤牛肉只加了一份。写着“给扛灯架的那个，他今天过生”。']
  ],
  print: [
    ['晒衣巷 · 印铺', '套色机的滚筒上粘着半张《蛇山夜戏》。背后的朱砂小字写着“装台九人，末班船后收工”。'],
    ['沈砚', '纸角缺了一块。斜着对光看，隐约是个歪歪扭扭的“砚”字。']
  ],
  ticket: [
    [
      '江汉关 · 存根箱',
      '售票员从窗缝递出九张连号的过江船票。她数到第九张，手停了。“那天还有个小伙子，说走桥不花钱。”'
    ],
    ['沈砚', '“他走过去了？”　“没。大家凑了五毛，叫他回来。”']
  ],
  cat: [
    ['晒衣巷 · 橘子', '猫尾巴向下一扫，掉下一枚铜铃。铜铃很轻，里头裹着一截旧纸。'],
    ['沈砚', '“翻页漫画屋，借书请摇铃。”　背后还有小小的一句，“别再挂猫脖子上，吵得它睡不着。”']
  ],
  bell: [
    ['阿梨', '“原来在那儿！我找了三天。”　她把铃挂回门把手，递过来一根红绳。'],
    ['阿梨', '“你系着这个。送饭的小哥是我弟，跟他说一声，跑腿的钱记我的。”']
  ],
  reel: [
    ['阿南', '“练功带最值钱的是片尾。你得一直等，等黑屏过去。”'],
    [
      '录像厅 · 雪花点',
      '九个人蹲在路沿吃早饭，冲镜头报自己的名字。第十个人只伸进来一只手，把落地的筷子换了。手腕上的白布，结打在里头。'
    ],
    ['沈砚', '我把自己的袖子往下拉了拉。']
  ],
  record: [
    ['老许', '“工头说一个人都没请过。你听，这个轻的是小满的钉锤，那个慢的，是我。我们搭台子，敲锤也能敲成一支曲。”'],
    ['录音 · 另一面', '“收工啦！”　九声答应。又有人说，“你们先走，我去还那五毛。”　老许按了暂停。'],
    ['老许', '“原带你拿着。送到江汉关，叫小满把名字写全。等她把话讲完。”']
  ],
  done: [
    ['小满', '票根按顺序摊开，录音机响了九次。小满每听见一声“到”，就在纸上写一个名字。最后一笔写完，她把笔推给我。'],
    ['小满', '“接着早上的话。拦住那几张纸，别去拦人。上回你也没听全。”'],
    ['沈砚', '“上回？我今天才下山。”　小满拧紧笔帽，把复写纸翻过来。背面是我自己的字。'],
    ['鄂城 · 第一回', '“沈砚，明早来过早街。听她说完。”　九个人把签好名的单子送去核账。小满把第十张船票留给了我。']
  ],
  win: [
    ['沈砚', '满地白纸。掌心里哪有剪刀，只有一页被雨水泡软的工钱簿。'],
    ['巷里的人', '“这位小哥，你一个人对着墙打什么？”　我抬头去看，墙上贴着张旧戏报。那副金面具，原来画在上面。']
  ],
  tower: [
    ['漫画 · 第十格', '九个人，九格画。翻到本该空白的那一面，纸上月色淌下来，湖水漫过脚背。'],
    ['守楼人', '“记住这九张脸。等风过去，看看还剩几个。”']
  ],
  heaven: [
    ['守楼人', '散落的纸片拼回一张合照。最后一排，沈砚正踮着脚往人堆里挤。可那时，他还没有下山。'],
    ['沈砚', '一根金羽落在我手里。沿着羽梗，有人写了我的名字。']
  ],
  soupStory: [
    ['桂嫂', '“老许守着琴台那卷带子，一天没吃了。他嫌我店里太远。你拿手机叫一份排骨藕汤，送到了给他捎去。”'],
    ['桂嫂', '“跟他说，汤里没放姜。”　她顿了顿。“上回他一口没喝出来。”']
  ],
  feed: [
    ['老许', '“没放姜吧？”　老许低头喝了一口，抬起头来，眼睛有点红。'],
    ['老许', '“哎，她还记得。以前我们演到半夜，台下最后一盏灯，就是她推车上的那盏。”']
  ],
  photo: [['黄鹤楼 · 旧照', '九个人挤在楼前石灯下。最右边有半截白袖子，像有什么人刚从照片里走出去。']],
  epilogue: [
    ['黄鹤楼 · 旧照', '背面写着“第十张票，在你自己口袋里”。沈砚摸到一张揉皱的纸。'],
    ['沈砚', '是下山的长途车票。出发站那一栏，印的也是汉口。']
  ]
};
function givePage() {
  if (db.pages >= 3) return;
  db.pages++;
  chime();
  note('找回工钱凭据　' + db.pages + ' / 3' + (db.pages === 3 ? '　·　找老许听录音，或去晒衣巷会裁纸客' : ''), 3.2);
}
function afterStory(name, line) {
  write();
  talk(name, () => {
    resume();
    if (line) note(line, 4);
  });
}
function simple(title, txt, buttons = '') {
  panel = 'point';
  modal(title, '<p class="info">' + txt + '</p><div class="row">' + buttons + '</div>', 'back', '离开');
}
function visitPoint(k) {
  if (['ledger', 'print', 'ticket'].includes(k)) {
    let first = !flag(k),
      before = db.pages;
    if (first) {
      mark(k);
      settle('走访凭据', 0, 14);
      givePage();
    }
    return afterStory(
      k,
      k === 'print' && first && !schoolTeacherKnown(0)
        ? '查过印铺了。到右边木人桩，读一读铁杆教头的留字。'
        : db.pages > before
        ? '新凭据　' + db.pages + ' / 3　·　按 N 看江城志'
        : first
          ? '这处记载和已找回的凭据对上了。'
          : '已经誊进江城志。'
    );
  }
  if (k === 'cat') {
    const first = !flag(k);
    mark(k);
    return afterStory(k, first ? '拾到铜铃　·　带去翻页漫画屋还给阿梨' : '橘子又睡着了。');
  }
  if (k === 'bell') {
    if (!flag('cat'))
      return simple('阿梨的寻物启事', '漫画屋的铜铃不见了。晒衣巷的墙头有只橘猫，它睡过的地方，常会留下点什么。');
    if (flag('bell')) return simple('一声铃响', '铜铃挂回了门上。佩戴「铜铃绳」点外卖，免跑腿费，提前 3 秒送到。');
    mark(k);
    own(8);
    settle('归还铜铃', 0, 25);
    chime();
    return afterStory(k, '获得饰品「铜铃绳」　·　佩戴后外卖免跑腿费、早到 3 秒');
  }
  if (k === 'reel') {
    const first = !flag(k);
    if (first) {
      mark(k);
      settle('街坊的回谢', 10, 16);
    }
    return afterStory(k, first ? '阿南退回押金 10 元宝　·　去黄鹤楼看看合照' : '那只手还在。');
  }
  if (k === 'xu') {
    if (!flag('record')) {
      mark('record');
      settle('老许的原带', 0, 16);
      return afterStory('record', db.scores.includes('boat') && !schoolTeacherKnown(2)
        ? '原带收好了。再找老许，问问船号的回声。'
        : '得到老许的原带　·　带齐三张凭据到江汉关找小满');
    }
    let soup = flag('freshSoup') && db.food[5] > 0 && !flag('feed');
    return schoolTeacherPoint(2,
      '月湖 · 老许',
      flag('feed')
        ? '“汤喝完了。下回我跟你一道去看桂嫂。”'
        : '“要是能喝上司门口桂嫂的排骨藕汤，就好了。”　用手机订一份藕汤，送到后留一份给老许。',
      btn('重听原带', 'record') + (soup ? btn('送出藕汤 × 1', 'feed', 'primary') : '')
    );
  }
  if (k === 'soupStory') return afterStory(k);
  if (k === 'man') {
    if (db.reunited) return secondAct();
    if (db.pages === 3 && flag('record')) {
      db.reunited = true;
      settle('后半句话', 26, 56, 1);
      chime();
      return afterStory('done', '第一回 · 后半句话　完成　／　42 元宝　·　去黎黄陂路取底片');
    }
    return simple(
      '小满 · 九个人的名字',
      '“我要找能证明我们上过台的东西。面馆有账，巷子有印版，码头有票。还差一卷老许的原带。”<br><br>凭据　' +
        db.pages +
        ' / 3　·　原带　' +
        (flag('record') ? '已拿到' : '古琴台找老许取'),
      btn('江城志', 'quest') + btn('去古琴台', 'go:qin', 'primary')
    );
  }
  if (k === 'post') {
    if (dojo) {
      stopDojo();
      return;
    }
    if (phase === 'boss')
      return schoolTeacherPoint(0, '裁纸客', '金面人就在巷里。可以随时离开，再回来继续交手。', btn('先试招', 'dojo'));
    return schoolTeacherPoint(0,
      '小巷 · 桩前留字',
      '“打够两拳，把脚接上。听得见木头响第三声，才算一整招。”<br>两拳一腿挑空，起跳接两拳一腿。试招内可以另练闪身反击。借桩调息回复一格必杀气，每次进巷限一次。' +
        (db.pages < 3 ? '<br>另有一张戏报，集齐三张凭据会显出裁纸客。' : '<br>金面人就在印铺背后，随时可以约战。'),
      btn('试招 · 练浮空', 'dojo', 'primary') +
        btn('借桩调息', 'practice', '', scene.used ? 'disabled' : '') +
        (db.pages >= 3 ? btn(db.victory ? '再会裁纸客' : '会裁纸客', 'cutter', 'primary') : '')
    );
  }
  if (k === 'strings' || k === 'tiles') return miniGuide(k);
  if (k === 'photo') return photoScene();
  if (k === 'seal') return towerGate();
}

function objective() {
  if (dojo) return '试招　·　气不限';
  if (phase === 'boss') return '晒衣巷　·　裁纸客';
  if (phase === 'test' || phase === 'last')
    return '画中夜擂　·　' + (phase === 'last' ? '守楼鹤影' : '纸影 ' + tSpawn + ' / 2');
  if (db.reunited) return chapterGoal();
  return db.pages < 3
    ? '工钱凭据　' + db.pages + ' / 3'
    : !flag('record')
      ? '古琴台　·　找老许'
      : '江汉关　·　找小满';
}
function journal() {
  let tag = (s, done) => '<span class="' + (done ? 'mint' : 'gold') + '">' + (done ? '已完成' : s) + '</span>';
  let clues = [
    ['ledger', '周记账簿'],
    ['print', '晒衣巷印铺'],
    ['ticket', '江汉关票根']
  ]
    .map(([k, v]) => (flag(k) ? '✓ ' : '') + v)
    .join('　');
  return (
    '<p class="info">' +
    (db.reunited ? '第二回　收条空一格' : '第一回　后半句话') +
    '　·　' +
    objective() +
    '</p><div class="grid one">' +
    chapterCards(tag) +
    schoolTeachers.map((t, i) => card(
      t.teacher + '　·　' + manuals.find(m => m[1] === t.id)[2],
      t.route + '。',
      tag(t.ready() ? '可请教' : '访师', schoolTeacherKnown(i))
    )).join('') +
    card(
      '九人一台戏　' + db.showLevel + ' / 3',
      '在户部巷戏台对出鼓点，帮街坊挂灯、开锣和复演。最后悟得两格气的九渡归鹤。',
      tag('筹备中', db.showLevel === 3),
      db.showLevel === 3
    ) +
    card(
      '邱师傅的样片',
      '黎黄陂路帮忙拼底片，第一次拼回散场照送定影镜。',
      db.playhouse.film[0] ? btn('看底片', 'photoAlbum') : '<span class="gold">未复原</span>'
    ) +
    card(
      '过早五式',
      '在周记找周姨学拌面。合格后吃生命类食物多回 5 点。',
      tag(db.playhouse.wok + ' / 10', flag('sauce'))
    ) +
    card(
      '九个名字　' + db.pages + ' / 3',
      clues + '。查访一处或每亲手击退三个街头敌人，都能补一张凭据。集齐后带上古琴台老许的原带，在江汉关交给小满。',
      tag(flag('record') ? '原带在手' : '缺原带', db.reunited),
      db.reunited
    ) +
    card(
      '连云六式',
      '晒衣巷木人桩选「试招」，两拳一腿接跳跃，再追三击，首次获16 元宝。',
      tag('练招', flag('six'))
    ) +
    card('金面人', '三张凭据到手后，在晒衣巷的木人桩约战裁纸客。', tag('支线', db.victory)) +
    card(
      '漫画第十格',
      '翻页漫画屋的《江城九人图》能通往画中夜擂。也可从司门口直接登楼。胜者得到鹤羽。',
      tag('擂台', db.feather)
    ) +
    card(
      '三碗挂面　' + db.hung + ' / 3',
      '在周记看菜单，替晚归的工友挂三碗面，得16 元宝。',
      tag('周记', db.hung === 3)
    ) +
    card(
      '橘子的铃铛',
      flag('cat') ? '把铜铃带回翻页漫画屋。铜铃绳能让骑手早到且免跑腿费。' : '晒衣巷里，墙头那只橘猫好像藏着什么。',
      tag('寻物', flag('bell'))
    ) +
    card(
      '留灯的人',
      '进司门口桂嫂藕汤看菜单。手机订一份排骨藕汤，留在行囊，听完原带后再找老许。回礼为 18 元宝和筋骨 +1。',
      tag('送汤', flag('feed'))
    ) +
    card(
      '录像片尾',
      '在漫画屋上楼，倒带看片尾。把单子交给小满后，去黄鹤楼核对旧照。',
      tag('旧照', flag('reel') && db.reunited)
    ) +
    card(
      '周记 · 趁热走',
      '进周记看菜单，接送面单。准时得过江双飞腿，任一甲等或两条路线达到乙等可学穿巷步。',
      tag(db.times.filter(Boolean).length + ' / 3', known(4, moveKeys[4].indexOf('twin')))
    ) +
    card(
      '伯牙与子期　' + db.scores.length + ' / 3',
      '找齐三折琴谱，在古琴台合奏。命中 16 音习得远程秘籍「知音破阵曲」。',
      btn(known(5, moveKeys[5].indexOf('chord')) ? '已学 · 查看' : '查散谱', 'scores')
    ) +
    (flag('bell') || flag('fullWin')
      ? card('月湖回声', '归还铜铃，完成琴台合奏。在琴桌前多听一拍。', tag('旧镜', flag('mirrorWon')))
      : '') +
    card('半篙横江', '进汉阳桥埠的货仓，找石师傅学竹棍平刺和劈棍。', tag('访师', known(2, moveKeys[2].indexOf('staff')))) +
    card(
      '听江　·　' + db.qinBest + ' / 20',
      '古琴台弹琴，奏准 12 音首次永久加 1 点内息。',
      tag('琴台', flag('qinWin'))
    ) +
    card(
      '踏墨寻鹤　·　' + db.inkBest + ' / 18',
      '黄鹤楼试步，在时限内踏过 14 格，首次永久加 1 点轻功。',
      tag('楼前', flag('inkWin'))
    ) +
    card(
      '凌波过街　' + db.jumped.length + ' / 4',
      vehicles.map((v, i) => (db.jumped.includes(i) ? '✓ ' : '') + v.name).join('　') +
        '。全部跳过可得汉口车票和 16 元宝。',
      tag('试身手', db.jumped.length === 4)
    ) +
    '</div><p class="note">已到访 ' +
    db.visits.length +
    ' / 13 处　·　本趟击退 ' +
    dead +
    ' 人　·　外卖已送达 ' +
    db.delivered +
    ' 份</p>'
  );
}
function towerGate() {
  if (phase === 'test' || phase === 'last')
    return simple('画中夜擂', '已在擂台中，走下山或打开地图可随时离开。', btn('离开擂台', 'leaveTest'));
  return simple(
    '画中夜擂',
    '两阵纸影，随后一位守楼人。胜者得到鹤羽。进入时生命回满，至少保有一格气。随时可从地图或两侧离开，离场将重置本次擂台。',
    btn('入画迎战', 'challenge', 'primary')
  );
}
function plotAction(v) {
  if (v === 'dojo' && zone === 'alley') {
    startDojo();
    return true;
  }
  if (v === 'leaveDojo' && dojo) {
    stopDojo();
    return true;
  }
  if (v === 'resetDojo' && dojo) {
    setPair();
    return true;
  }
  if (v === 'page' && zone === 'comic') {
    db.secret = true;
    write();
    towerGate();
    return true;
  }
  if (v === 'challenge' && (zone === 'comic' || zone === 'tower')) {
    travel('tower');
    schoolReset();
    phase = 'test';
    nextSpawn = 0.88;
    player.hp = maxHp();
    player.qi = Math.max(100, player.qi);
    talk('tower', resume);
    return true;
  }
  if (v === 'leaveTest') {
    travel('tower');
    return true;
  }
  if (v === 'record') {
    afterStory('record');
    return true;
  }
  if (v === 'replay') {
    afterStory('done');
    return true;
  }
  if (v === 'feed' && zone === 'qin' && db.food[5] && flag('freshSoup') && !flag('feed')) {
    db.food[5]--;
    settle('藕汤送远客', 18, 25);
    mark('feed');
    boost(3);
    chime();
    afterStory('feed', '受老许指点　·　筋骨 +1　／　回礼 18 元宝');
    return true;
  }
  if (v === 'cutter' && zone === 'alley' && phase !== 'boss' && db.pages >= 3) {
    schoolReset();
    phase = 'boss';
    spawn('cutter', player.x < 560 ? 887 : 259, 395);
    nextSpawn = live + 8;
    player.guard = 1;
    resume();
    note('金面 · 裁纸客　／　红圈跳开，仍可自由离场', 3.3);
    return true;
  }
  if (v === 'practice' && zone === 'alley' && !scene.used) {
    scene.used = true;
    gain(100);
    resume();
    note('借桩调息　·　必杀气 +100');
    return true;
  }
  return false;
}
