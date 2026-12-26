'use strict';
// Dialogue is a tree of short exchanges. State belongs only to this play session.
// Each line can branch, continue, or return to the previous set of answers.
const streetBook=(()=>{
  const cast={
    shen:['沈砚','#902818','quiet',0], yu:['余小满','#215469','quiet',3],
    zhou:['周姨','#885424','locals',0], qi:['阿旗','#396052','locals',3]
  };
  const places={street:'过早街',noodle:'周记热干面',pier:'江汉关'};
  const tasks=['找阿旗聊聊','去周记找周姨取面','去江汉关，给小满送面','回过早街，给阿旗捎句话','已送到 · 阿旗收了回话'];
  // Resolve both the footer and the actual action from the current delivery step.
  const handoffs=[
    null,
    {id:'zhou',label:'向周姨取面',reply:'提红绳，别烫着手。'},
    {id:'yu',label:'给小满送面',reply:'还热着呢，替我谢谢阿旗！'},
    {id:'qi',label:'给阿旗回话',reply:'谢了！周姨给你留了面。'},
    {id:'zhou',label:'领阿旗留的面',reply:'靠窗那碗，趁热吃。'}
  ];
  function handoff(s,id){
    const pending=handoffs[s.job];
    return !s.served&&pending?.id===id?pending:null;
  }
  function deliver(s,id){
    const step=handoff(s,id);
    if(!step)return;
    if(s.job===4)s.served=true;
    else s.job++;
    return step.reply;
  }
  const foodNotes=[
    '芝麻酱沉在碗底。筷子插到底，趁热往上挑。',
    '中间薄，边上厚。爱吃脆的，就从中间那圈下口。',
    '瓶子搁在井水里镇过。拿稳，外头一层水。'
  ];
  const line=(who,face,text,next=null)=>({who,face,text,next});
  const answers=(...list)=>list.map(([title,next,action])=>({title,next,action}));
  const shen=(...a)=>line('shen',...a),yu=(...a)=>line('yu',...a);
  const qi=(...a)=>line('qi',...a),zhou=(...a)=>line('zhou',...a);
  const leave=['先走了','exit'];
  function rider(s){
    const smallTalk=['车怎么了？',qi(1,'车没事。我妈给车铃套了个毛线套。',
      shen(1,'那还响吗？',qi(2,'不响。所以我一路都得自己喊。')))];
    switch(s.job){
      case 0:return qi(0,'沈砚，往江边走吗？\n江汉关那份面，能帮我捎一趟不？',answers(
        ['行，我顺路',qi(1,'上周记找周姨，报小满的名字。\n她在江汉关录船笛，耳机一戴，叫都叫不应。','exit'),'accept'],
        smallTalk,['这趟不顺路','exit']));
      case 1:return qi(1,'面还在锅里。就那边挂红布招牌的周记。',answers(
        ['谁的面来着？',qi(0,'余小满的。她说葱要多，萝卜丁另外装。')],smallTalk,leave));
      case 2:return qi(1,'江汉关，靠水的栏杆边上。她穿件蓝褂子。',answers(
        ['怎么走？',qi(0,'街心往下走就到江边。别上台阶，那边是巷子。')],leave));
      case 3:return qi(0,'你先顾着眼前，等下回街上再细说。','exit');
      default:return qi(2,'你那碗面吃了没？周姨说，凉了可不管。',answers(
        ['你先忙',shen(2,'回头见。','exit')],smallTalk));
    }
  }
  function shop(s){
    const main=[['看菜单','food'],['跟周姨聊两句',zhou(2,'隔壁那只橘猫，又蹲在书摊前头。',shen(1,'它看得懂？',
      zhou(1,'看得懂袋子。装面窝的袋子。')))],leave];
    return zhou(0,s.served?'吃饱了？碗放着，我来收。':'来得巧，头一锅刚好。想吃点么事？',answers(...main));
  }
  function river(s){
    const recorder=yu(1,'嘘，听。',yu(1,'我想录一声船笛。录了三遍，\n每一遍都有人在边上喊「船来了」。',
      answers(['我替你挡一挡',shen(0,'我站台阶上，有人过来就打个手势。',
          yu(0,'好。你站我看得见的地方。','exit')),'guard'],
        ['把那一声也留下',shen(1,'要不，一道留着？',
          yu(2,'也是。光听船笛，哪儿知道是哪个码头。','exit')),'keep'],
        ['我先不打扰你','exit'])));
    recorder.sound='ferry';
    if(s.take)return yu(s.take==='keep'?2:0,s.take==='keep'?'后来又录进去一声「慢点儿」。我没剪。':'刚才那遍真干净。谢了，沈砚。',
      answers(['再听一遍',recorder],leave));
    return recorder;
  }
  function start(id,s){
    if(id==='qi')return rider(s);
    if(id==='zhou')return shop(s);
    if(id==='yu')return river(s);
    if(id==='cat')return shen(3,'你也在等开门？',answers(
      ['伸手打招呼',shen(2,'好，给你让个位子。','exit'),'pet'],['让它晒太阳','exit']));
    return shen(1,'书摊上压着张旧船票。\n背面有人用铅笔写了「江汉关，听船笛」。','exit');
  }
  function change(s,key){
    if(key==='accept'&&s.job===0)s.job=1;
    if(key==='keep'||key==='guard')s.take=key;
    if(key==='pet')s.pet=true;
  }
  return {cast,places,tasks,foodNotes,start,change,handoff,deliver,preview:i=>zhou(1,foodNotes[i])};
})();
