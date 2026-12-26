// 鄂城 · 第二回。选择留下首稿，允许日后据实补写。稿件与武功奖励分别结算。
const crew = [
  ['余小满', '木工', '只要收工时间写对，我自己去谈钱。'],
  ['许长河', '场务', '夜里收掉最后一根麻绳。'],
  ['曲小灯', '灯工', '总有人把我的名写成“小丁”。'],
  ['马奔', '装卸', '那一份加牛肉的热干面给我过生日。'],
  ['叶春', '服装', '替九个人的袖口缝过暗扣。'],
  ['贺松', '电工', '电闸是我关的，灯笼还亮着。'],
  ['刘燕', '绘景', '黄鹤楼那片云彩，里头藏了只橘猫。'],
  ['丁九', '道具', '姓丁的在这里，可我不会扎灯。'],
  ['胡来喜', '鼓师', '我最后那一槌谁都没听见。台子太响了。']
];
Object.assign(story, {
  watchStart: [
    ['陶二响', '“本店专治走得慢的表，走得快的人。你是哪种？”'],
    ['沈砚', '我看他头顶那卷头发，琢磨起了另一种病。他把闹钟摆在我俩中间。'],
    ['陶二响', '“嗐，洗完头要抢时间。来，听两长、一空、一短。要紧的是空着那拍。找准了，一根指头就能让它停。”']
  ],
  watchWon: [
    ['陶二响', '他把一枚螺丝放在我指肚上。“点到为止。真把游丝戳断了，我就得给你讲价了。”'],
    ['沈砚', '“要是那天晚上，江汉关的钟也停了呢？”'],
    ['陶二响', '“停了七分半。工友们还在拆台。我看着手表记的，你拿去对时间。”']
  ],
  lanternStart: [
    ['曲小灯', '“小侠，你上得去不？”她指着檐角。我一提气，头顶已经多了一把糨糊刷子。'],
    ['沈砚', '“不是叫我去救人？”'],
    [
      '曲小灯',
      '“我在上面挂了半天，胳膊都快断了，还不叫救人？去晒衣巷找印铺讨张废样，再去戏台听一下开锣的拍子。咱俩把这盏灯补了。”'
    ]
  ],
  lanternDone: [
    ['曲小灯', '灯转起来。纸上的两条腿一前一后，火苗窜到鞋底下，也跟着踢。'],
    ['沈砚', '“这一腿叫什么？”　“赔上个月摔碎的六个罩子。”'],
    ['曲小灯', '她翻过灯纸。“看清了？曲小灯。姓曲，灯火的灯。别把我跟隔壁丁九算成一个人。”']
  ],
  riderAsk: [
    ['阿旗', '“不瞒你讲，江湖上有三样东西接不得。没盖严的藕汤，没扎好的卤菜，还有我姐借出去的漫画。”'],
    ['沈砚', '“第四样呢？”'],
    ['阿旗', '“别人替你接的订单。想帮我？你亲自送到一碗，再让我们给你送一碗。咱俩换个位置，挑挑毛病。”']
  ],
  riderMakeup: [
    ['阿旗', '“袋子我认得。那瓶豆浆是留着跑晚班喝的。你拿去的时候，我怕得手都是麻的。”'],
    ['沈砚', '我把五块钱压在车铃底下。“豆浆我赔。那天吓到你了。对不住。”'],
    ['阿旗', '“行。下回别隔着头盔猜我是谁，停了车我自己摘。”']
  ],
  riderFinish: [
    ['阿旗', '“你送到一碗，我送到一碗。你说头盔底下是什么？”'],
    ['沈砚', '“一个……人？”　“一个被辣椒油熏得流眼泪、还不敢摸眼睛的人。”'],
    ['阿旗', '他把驾驶手套挂在后视镜上。“听好了。叮叮两声，我就往你手上抛。别用拳接。真别。”']
  ],
  beforeFilm: [
    ['邱喜鹊', '“我这儿有两种照，一种把人修瘦，一种把人修没了。第二种我不接。”'],
    ['沈砚', '她用夹子吊起一排湿底片。“等码头那个姑娘把名单排出来，咱们再见光。”']
  ],
  negative: [
    ['邱喜鹊', '她关掉门前的灯箱，暗房里浮起一张纸。九个空白手印，上头印着一句“工钱已结清”。'],
    ['沈砚', '“他们按过手印？”　“没有。你看旁边的窗子。”'],
    ['邱喜鹊', '玻璃里，台上的灯架还没装好。“开工之前就印好了收条。照片只能说明这一点，别替我往下编。”'],
    ['邱喜鹊', '“找阿南看完片尾，到黄鹤楼核一次名字。还有，你这张免冠照在我柜台搁了俩月，哪天拿？”']
  ],
  reverse: [
    ['黄鹤楼 · 底片套', '透过片尾的雪花点，合照里两个看似叠在一块的影子分开了。一个扛灯，一个抱着纸扎的马。'],
    ['沈砚', '“曲小灯。丁九。两个名字，两份工。”'],
    ['小满', '电话里她在跟人吵。听见这两句，她忽然笑了一下。“你把照片带来。收条上的字，归我们写。”']
  ],
  question: [
    ['小满', '“他们答应先付七个人的钱，让我把这句‘全部结清’念进录音机。剩下两个，等下回演出再说。”'],
    ['沈砚', '河那头，金面人正扬起剪子。我的右手一阵发热。小满递来的录音机，却只够我用一只手拿。'],
    ['小满', '“我们商量好了，谁到账谁各签各的。你愿意帮忙就留一句。只说你能作证的事。”']
  ],
  inkWitness: [
    ['沈砚', '“我看过底片，架子还没搭起来，收条就先印好了。曲小灯和丁九，是两个人。至于谁拿过钱，得问他们自己。”'],
    ['小满', '她把那张纸裁成九条。七人核到款，签了七条。小灯和丁九各接过一条空白的，写上了数目和日期。'],
    ['曲小灯', '“现在这张条子上，装得下我的名字了。”']
  ],
  inkPause: [
    ['沈砚', '“我没看见他们发钱。我……能听听大家怎么说吗？”'],
    ['小满', '按键咔哒一声。有人怯场，有人笑，录到一半，老许开始报菜名。重录第三遍，每个人才把话说完。'],
    ['老许', '“你空的这两秒，倒是我听过最好用的开头。”　七个人的款核到了，还有两个人在等。']
  ],
  inkMask: [
    ['沈砚', '“是金面人干的！他就站在江对面。我替你们讨回来。”'],
    ['小满', '“金面人叫什么？谁让他干的？你都不知道。”她把我这段单独收好，换了卷空带。'],
    ['沈砚', '他们自己核完了七份。剩下那两张纸被风吹起来。我追了两步，手还紧紧攥着。']
  ],
  daylight: [
    ['邱喜鹊', '三天后，邱师傅打来电话。“小灯和丁九刚来补拍了张照。俩人一人捏一张到账条子，笑得我快门都没按稳。”'],
    ['小满', '她寄来一张叠了六折的纸。展开，六道折痕从同一个点散开，第三折藏着一张车次表。'],
    [
      '沈砚',
      '最早的一班去山城。我的姓名早印在乘客栏里。紧挨着它的，还有一行我认得的字。“路上要是又听不清，给我打电话。姐。”'
    ]
  ],
  rest: [
    ['沈砚', '我拿起电话，跟小满说我改天再来。'],
    ['小满', '“行。楼前照片和片尾你看仔细。就算你第一次没讲对，磁带还有另一面。”']
  ],
  mend: [
    ['沈砚', '“那天我只顾说自己的了。你们愿意的话，我留一句能核实的。”'],
    ['小满', '“你原来那句也给你留着。哪天你想知道自己是怎么一路走过来的，两面都听听。”']
  ]
});
function newVisitor(k) {
  if (k === 'watch') {
    if (flag('watchWon'))
      simple(
        '陶二响 · 钟停一拍',
        '“记准，七分半。那时候的钟停过，工友们的手可没停。”',
        btn('重听', 'review:watchWon') + btn('换武学', 'load')
      );
    else {
      mark('watchSeen');
      write();
      talk('watchStart', watchQuiz);
    }
    return true;
  }
  if (k === 'lantern') {
    if (flag('lanternDone'))
      schoolTeacherPoint(1,
        '灯影里的人',
        '“曲小灯和丁九，两个名字。灯亮了，谁也别漏。”',
        btn('再看灯影', 'review:lanternDone') + btn('查看武学', 'load')
      );
    else if (flag('print') && db.scores.includes('stage')) {
      mark('lanternDone');
      grant('wheelFire');
      afterStory('lanternDone', '学会赤轮穿云腿，跳起按 L。再向曲小灯请教翻身的脚步。');
    } else if (!flag('lampAsk')) {
      mark('lampAsk');
      afterStory('lanternStart', '调查晒衣巷印铺，在戏台对出鼓点，再来找曲小灯。');
    } else
      simple(
        '曲小灯 · 一盏走马灯',
        '印铺废样　' +
          (flag('print') ? '已取' : '去晒衣巷调查') +
          '<br>开锣鼓点　' +
          (db.scores.includes('stage') ? '已听' : '在右侧戏台对出鼓点'),
        btn('去晒衣巷', 'go:alley') + btn('看散谱', 'scores')
      );
    return true;
  }
  if (k === 'riderTalk') {
    if (flag('riderBag') && !flag('bagPaid')) {
      simple(
        '阿旗 · 车筐少了一袋',
        '“阿砚，那天你动手的时候，我车上还有一碗别人的面。你晓得我骑回去换了几次？”<br>可以拿 5 元宝赔补给，也可等赚到钱再来。',
        btn('赔 5 元宝并道歉', 'bagPay', 'primary', db.coins < 5 ? 'disabled' : '')
      );
    } else if (flag('riderFriend'))
      simple('阿旗 · 叮叮两声', '“以后我喊你接餐，你可别再抱拳还礼了。两只手都是要用的！”', btn('手机点餐', 'phone'));
    else if (db.delivered > 0 && db.times.some(Boolean)) {
      mark('riderFriend');
      settle('互换一班', 0, 28, 1);
      boost(5);
      afterStory('riderFinish', '互换一班　·　轻功 +1、元宝 +16');
    } else if (!flag('riderAsk')) {
      mark('riderAsk');
      afterStory('riderAsk', '亲自送一碗，手机收一份，再见阿旗。');
    } else
      simple(
        '阿旗 · 互换一班',
        '周记送面　' +
          (db.times.some(Boolean) ? '已送' : '向周姨接单') +
          '<br>手机叫餐　' +
          (db.delivered ? '已收' : '按 P 点餐'),
        btn('手机点餐', 'phone')
      );
    return true;
  }
  return false;
}
function watchQuiz(bad = false) {
  panel = 'watch';
  modal(
    '陶二响 · 哪一拍该收手？',
    '<p class="info">' +
      (bad ? '钟又快了半拍。再来。' : '陶二响在桌边敲了个样。') +
      '　长　长　空　短</p><div class="row">' +
      [1, 2, 3, 4].map((n) => btn('第 ' + n + ' 拍', 'beat:' + n)).join('') +
      btn('再听一次', 'againBeat') +
      '</div>'
  );
  tone(432, 0.25);
  tone(432, 0.25, 'sine', 0.1, 432, 0.36);
  tone(635, 0.09, 'sine', 0.12, 635, 1.08);
}
const replyTitles = { inkWitness: '两张空条', inkPause: '一小段空白', inkMask: '隔江金面' };
function studioScene() {
  if (!db.reunited) return afterStory('beforeFilm', '先找齐三张凭据和原带，在江汉关交给小满。');
  if (!flag('negative')) {
    mark('negative');
    settle('取回底片', 0, 18);
    return afterStory('negative', '收好底片　·　去漫画屋二楼看完录像片尾，再往黄鹤楼');
  }
  return simple(
    '邱喜鹊 · 见光',
    flag('daylight')
      ? '柜台上多了一张两人举着到账凭据的照片。'
      : '“照相机只拍下镜头里的事。把你看到的、听人说的，分开写。”',
    btn('再看底片', 'review:negative') + btn('去黄鹤楼', 'go:tower', 'primary')
  );
}
function photoScene() {
  mark('seenAlbum');
  write();
  if (db.reunited && flag('reel') && flag('negative')) {
    if (!flag('reverse')) {
      mark('reverse');
      settle('核对旧照', 0, 22);
      return afterStory('reverse', '名单对上了　·　到江汉关找小满留话');
    }
    return simple(
      '第十张船票',
      '底片背面的水印露出了一角。',
      btn('看背面', 'review:epilogue') + btn('核对名单', 'crew') + btn('回江汉关', 'go:pier', 'primary')
    );
  }
  if (db.reunited && flag('reel')) return afterStory('epilogue', '黎黄陂路找邱师傅取底片，再回这里核对。');
  return afterStory('photo', '上漫画屋二楼看看练功带的片尾。');
}
function chapterGoal() {
  return flag('daylight')
    ? '鄂城　·　九份回单'
    : !flag('negative')
      ? '黎黄陂路　·　取底片'
      : !flag('reel')
        ? '录像厅　·　看片尾'
        : !flag('reverse')
          ? '黄鹤楼　·　核旧照'
          : db.reply
            ? '江汉关　·　可补录'
            : '江汉关　·　留一句';
}
function secondAct() {
  const buttons = btn('重听第一回', 'replay') + btn('九人册', 'crew');
  if (flag('daylight'))
    return simple(
      '小满 · 九份回单',
      '“车票给你拿着。出远门之前，记得给你姐回个电话。”<br>鄂城篇已完结，可继续游历和挑战。',
      buttons + btn('听补录', 'review:inkWitness') + btn('读来信', 'review:daylight')
    );
  const txt = !flag('negative')
    ? '“邱师傅说有张合影她不敢冲洗。她在黎黄陂路等你。”'
    : !flag('reel')
      ? '“阿南把当天收工的录像塞在了练功带尾巴。”'
      : !flag('reverse')
        ? '“你带上底片和录像，去黄鹤楼比比那两张脸。”'
        : '“底片你看过了。准备好了吗？”';
  const next = !flag('negative') ? 'red' : !flag('reel') ? 'street' : !flag('reverse') ? 'tower' : 'pier';
  if (db.reply && flag('reverse'))
    return simple(
      '小满 · 磁带另一面',
      '第一面是「' + replyTitles[db.reply] + '」。可以把核实过的事补录到另一面，原声会保留。',
      btn('重听首稿', 'review:' + db.reply) + btn('补录证言', 'mend', 'primary') + buttons
    );
  return simple(
    '第二回 · 收条空一格',
    txt + '<br>也可以先留话，之后回来补录。',
    buttons +
      (next !== 'pier' ? btn('去' + world[next].name, 'go:' + next) : '') +
      btn(db.reply ? '听首稿' : '留句话', db.reply ? 'review:' + db.reply : 'giveVoice', 'primary')
  );
}
function chooseVoice() {
  panel = 'voice';
  modal(
    '录音机 · 红灯亮了',
    '<p class="info">小满等你开口。第一遍会留在 A 面，想补说的话可以留在 B 面。</p><div class="grid one">' +
      card(
        '“我看过底片。”',
        '分清曲小灯和丁九，讲自己亲眼看见的部分。',
        flag('reverse') ? btn('据实记录', 'voice:0', 'primary') : '<span class="note">先去核照片</span>'
      ) +
      card('“听大家说。”', '让出录音机，自己暂不作证。', btn('留一点空白', 'voice:1')) +
      card('“我看见金面人！”', '讲出沈砚眼里的那一幕。', btn('指向对岸', 'voice:2')) +
      '</div>',
    'back',
    '先等等'
  );
}
function finishTape() {
  if (!flag('daylight')) {
    mark('daylight');
    grant('sixRay');
    settle('九份回单', 0, 72, 2);
    write();
  }
  afterStory('daylight', '鄂城后记　·　六路剑气已装备，长按 L 松手施展　／　元宝 +32');
}
function showCrew() {
  panel = 'names';
  modal(
    '蛇山夜戏 · 工友九人册',
    '<p class="info">' +
      (db.reunited ? '小满把录音摊成了九行字。' : '沈砚在寻找这九个名字。') +
      '</p><div class="grid">' +
      crew.map(([n, job, line], i) => card('0' + (i + 1) + '　' + n + '　' + job, '“' + line + '”', '')).join('') +
      '</div>'
  );
}
function chapterCards(tag) {
  const first = db.reply ? replyTitles[db.reply] : '尚未留声';
  return (
    (db.reunited
      ? card(
          '第二回 · 收条空一格',
          '黎黄陂路取底片、录像厅看片尾、黄鹤楼核旧照，回江汉关找小满。A 面「' +
            first +
            '」。' +
            (flag('daylight') ? '两人都收到了尾款。' : '可随时先留话，核照后补录。'),
          tag('回单', flag('daylight'))
        )
      : '') +
    card(
      '录音回放 · 九人册',
      '翻阅工友名单，重听已看过的段落。',
      btn('听录音', 'listScenes') + btn('九人册', 'crew')
    ) +
    card('钟停一拍', '江汉关找陶二响，找准收手的空拍，学特殊技「截脉手」。', tag('问钟', flag('watchWon'))) +
    card(
      '灯影里的人',
      '晒衣巷查印铺，在户部巷戏台对出鼓点，再找巷内曲小灯学「赤轮穿云腿」。',
      tag('补灯', flag('lanternDone'))
    ) +
    card(
      '阿旗 · 互换一班',
      '过早街找骑手。亲自完成一次周记送面，再用手机收一次餐。' +
        (flag('riderBag') && !flag('bagPaid') ? '先赔 5 元宝并道歉。' : '回报轻功 +1 和元宝。'),
      tag('跑腿', flag('riderFriend'))
    )
  );
}
function replayList() {
  const list = {
    opening: '开场 · 踩住的鞋带',
    ledger: '一份牛肉',
    print: '套色的戏报',
    ticket: '五毛的船票',
    record: '原带另一面',
    done: '第一回 · 后半句话',
    reel: '练功带片尾',
    negative: '暗房',
    reverse: '两个名字',
    inkWitness: replyTitles.inkWitness,
    inkPause: replyTitles.inkPause,
    inkMask: replyTitles.inkMask,
    mend: '补录',
    daylight: '车次表',
    watchWon: '陶二响的表',
    lanternDone: '灯影里的人',
    riderMakeup: '摘下头盔',
    riderFinish: '互换一班'
  };
  const visible = (k) =>
    k === 'opening' ||
    (k === 'done' && db.reunited) ||
    k === db.reply ||
    (k === 'inkWitness' && flag('daylight')) ||
    (k === 'riderMakeup' && flag('bagPaid')) ||
    (k === 'riderFinish' && flag('riderFriend')) ||
    flag(k);
  panel = 'archive';
  modal(
    '阿南的录音架',
    '<div class="grid buttons">' +
      Object.entries(list)
        .filter(([k]) => visible(k))
        .map(([k, t]) => btn(t, 'review:' + k))
        .join('') +
      '</div>'
  );
}
function chapterAction(v, i, s) {
  if (v === 'listScenes') {
    replayList();
    return true;
  }
  if (v === 'crew') {
    showCrew();
    return true;
  }
  if (v === 'review' && Object.hasOwn(story, s)) {
    const back = panel === 'archive';
    talk(s, back ? replayList : resume);
    return true;
  }
  if (v === 'beat' && panel === 'watch' && zone === 'pier' && !flag('watchWon')) {
    if (i === 3) {
      mark('watchWon');
      grant('still');
      afterStory('watchWon', '习得截脉手　·　换到按住气后贴身打断');
    } else watchQuiz(true);
    return true;
  }
  if (v === 'againBeat' && panel === 'watch') {
    watchQuiz();
    return true;
  }
  if (v === 'bagPay' && zone === 'street' && db.coins >= 5 && flag('riderBag') && !flag('bagPaid')) {
    charge('补给赔付', 5);
    mark('bagPaid');
    afterStory('riderMakeup', '赔补给 5 元宝。再和阿旗说说话。');
    return true;
  }
  if (zone !== 'pier' || !db.reunited) return false;
  if (v === 'giveVoice' && !db.reply) {
    talk('question', chooseVoice);
    return true;
  }
  if (v === 'voice' && panel === 'voice' && [0, 1, 2].includes(i) && !db.reply && (i || flag('reverse'))) {
    db.reply = ['inkWitness', 'inkPause', 'inkMask'][i];
    write();
    if (i === 0) {
      finishPrompt();
    } else afterStory(db.reply, '首稿已留在 A 面。核过照片后，在江汉关可以补录。');
    return true;
  }
  if (v === 'mend' && flag('reverse') && db.reply && !flag('daylight')) {
    mark('mend');
    write();
    talk('mend', finishPrompt);
    return true;
  }
  return false;
}
function finishPrompt() {
  talk('inkWitness', finishTape);
}
