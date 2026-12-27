// Append only. Indices 0..39 in the original six catalogues retain their keys.
const scrollsC = [
 [0,'hundred','百步连环拳','百步入巷',14,'点 J 快打两拳，向前贴身。再接 J、K 可挑空。','过早街 · 翻页漫画屋',[.048,.25,78,27,11]],
 [1,'lowSlide','贴地铲','青石路',18,'首脚压低身形铲近，避开高位打击。提防扫腿与砸地。','过早街 · 翻页漫画屋',[.079,.32,84,29,13]],
 [2,'uproot','倒拔垂杨柳','柳下提袍',-2,'下潜抱腰，翻身向后重摔。贴近出手，教头要先破架。','晒衣巷 · 铁杆教头传授',[.12,.73,82,32,40]],
 [2,'ramgate','撞城门','城门开',-2,'抱住敌人向前冲撞，带倒同伴。贴墙可接追击。','晒衣巷 · 横棍首胜',[.12,.77,94,34,36]],
 [3,'windmill','风车破阵腿','风车阵',-2,'单手撑地轮扫前后，收腿将人挑起。','录像厅 · 学完天台飞脚',[.105,.62,115,41,33]],
 [4,'cloudkick','穿云连环踢','云中三步',-2,'凌空连续追踢，带人横移，末脚将对手送远。','户部巷 · 曲小灯传授',[.06,.54,106,38,34]],
 [5,'echocharge','隔岸听雷','雨后听潮',-2,'掌劲入身，稍后再震起。赶在雷响前追上。','古琴台 · 老许传授',[.105,.39,0,34,16],42],
 [5,'skimwave','贴水行舟','一叶渡',-2,'气浪沿地而走，专攻下盘，打不到腾空的对手。','街头奇遇 · 周记面铺',[.095,.34,0,31,22],32]
];
for(const row of scrollsC){
 const [s,id,title,book,price,desc,from,params,cost]=row;
 if(moveKeys[s].includes(id))throw Error('重复招式 '+id);
 moveKeys[s].push(id);bookNames[s].push(book);books[s][2].push([title,price,desc]);
 if(price===-2)manuals.push([s,id,title,book,desc,from]);
 data[id]=params;
 if(s===1||s===3||s===4)legSet.push(id);
 if(cost){qiCost[id]=cost;costs.push(cost);rangedKeys.push(id);shotCd[id]=id==='echocharge'?.84:.68}
}
