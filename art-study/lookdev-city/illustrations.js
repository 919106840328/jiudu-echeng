'use strict';
// Native-size crops are shared by the food ticket, inventory and meal close-up.
const woodcuts=(()=>{
  function fit(p,img,a,x,y,w,h,cover=false){
    const [l,t,r,b]=a,u=r-l,v=b-t,s=(cover?Math.max:Math.min)(w/u,h/v);
    p.save();p.beginPath();p.rect(x,y,w,h);p.clip();
    p.drawImage(img,l,t,u,v,x+(w-u*s)/2,y+(h-v*s)/2,u*s,v*s);
    p.restore();
  }
  function dish(p,i,x,y,w,h){
    const img=i<3?images.dishes:images.dinner;
    const cuts=i<3?[2,723,1450,2170]:[0,749,1440,2172],j=i%3;
    fit(p,img,[cuts[j],i<3?0:30,cuts[j+1],i<3?723:674],x,y,w,h);
  }
  function cover(p,i,x,y,w,h){
    const pic=images.covers,u=pic.width/4,v=pic.height/4;
    p.drawImage(pic,(i%4)*u+3,Math.floor(i/4)*v+3,u-6,v-6,x,y,w,h);
    const binding=p.createLinearGradient(x,y,x+w*.125,y);
    for(const [n,col] of [[0,'#241403cc'],[.17,'#8960345c'],[.35,'#ffeeae5e'],[.65,'#301e0f9a'],[1,'#2c241400']])
      binding.addColorStop(n,col);
    p.fillStyle=binding;p.fillRect(x,y,w*.126,h);
    p.fillStyle='#241a1792';p.fillRect(x,y+h-2,w,2);
  }
  function portrait(p,who,x,y,w,h){
    const [,,sheet,id]=streetBook.cast[who],left=(id%3)*512,top=id<3?0:512;
    fit(p,images[sheet],[left+2,top+1,left+510,top+504],x,y,w,h);
  }
  function art(canvas,kind,id){
    const p=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
    p.clearRect(0,0,w,h);p.imageSmoothingQuality='high';
    if(kind==='dish')dish(p,+id,0,0,w,h);
    else if(kind==='cover')cover(p,+id,0,0,w,h);
    else if(kind==='keeper')portrait(p,id,0,0,w,h);
    else if(kind==='hero'){
      const im=images.heroArt;
      p.drawImage(im,0,0,im.width,im.height,0,0,w,h);
    }else if(kind==='place'){
      const im=images[id]||images.rooms,k=world[id]?.room;
      const x=k%2?im.width/2:0,y=k>1?im.height/2:0;
      fit(p,im,k==null?[0,0,im.width,im.height]:[x+3,y+4,x+im.width/2-3,y+im.height/2-5],0,0,w,h,true);
    }else if(kind==='map')map(p,w,h,id);
    else if(rects[kind]?.[+id])fit(p,images[kind],rects[kind][+id],1,1,w-2,h-2);
  }
  function words(p,text,x,y,size,fill='#2b271f',align='center',font=menuFont){
    p.fillStyle=fill;p.textAlign=align;p.textBaseline='middle';p.font='bold '+size+'px '+font;
    p.fillText(text,x,y);
  }
  function stroke(p,points,width,color){
    p.strokeStyle=color;p.lineWidth=width;p.beginPath();
    for(let i=0;i<points.length;i++){
      const [x,y]=points[i];if(!i)p.moveTo(x,y);else p.lineTo(x,y);
    }
    p.stroke();
  }
  // A schematic of the playable lanes, not geographic distances.
  function map(p,w,h,id){
    const dots={};
    wards.grid.forEach((row,r)=>row.forEach((key,col)=>{
      if(key)dots[key]=[147+col*313,76+r*126];
    }));
    const main=k=>wards.roomBack[k]?main(wards.roomBack[k]):k;
    const goal=main(id),current=main(city.place);
    p.save();p.scale(w/930,h/506);p.lineJoin='round';p.lineCap='round';
    // The same graph drives this ink diagram, the walking thresholds and the
    // written itinerary. Interiors share the vignette of their home street.
    for(let j=0;j<21;j++){
      const points=Array.from({length:76},(_,i)=>{
        const t=i/75;return [t*990-25,317-172*t+94*Math.sin(t*5.8)+36*Math.sin(t*14.2)+j*2+Math.sin(i*.54+j)*1.8];
      });
      stroke(p,points,j===0||j===20?3:2.3,j%4?'#32625d19':'#42787348');
    }
    // Small ink compass in the blank margin. Its keys match the drawing axes.
    p.save();p.translate(145,137);
    p.strokeStyle='#74563888';p.lineWidth=2;
    p.beginPath();p.arc(0,0,54,0,Math.PI*2);p.stroke();
    for(let i=0;i<4;i++){
      p.rotate(i?Math.PI/2:0);
      p.fillStyle=i?'#584632aa':'#982d20';
      p.beginPath();p.moveTo(0,-60);p.lineTo(10,0);p.lineTo(-10,0);p.closePath();p.fill();
    }
    p.restore();
    for(const [k,x,y] of [['W',145,63],['S',145,231],['A',67,147],['D',223,147]]){
      words(p,k,x,y,28,k==='W'?'#982d20':'#584632','center',digitFont);
    }
    const seen=new Set();
    p.setLineDash([6,6]);
    for(const a of districts)for(const link of wards.links(a)){
      const b=main(link.to),route=[a,b].sort().join('.');
      if(a===b||seen.has(route))continue;
      stroke(p,[dots[a],dots[b]],3.15,'#87633e94');
      seen.add(route);
    }
    p.setLineDash([]);
    const path=[current,...wards.route(city.place,id).map(q=>main(q.to))];
    stroke(p,path.map(n=>dots[n]),9,'#fff2cca8');
    stroke(p,path.map(n=>dots[n]),5.5,'#ac3a27');
    for(const [key,[x,y]] of Object.entries(dots)){
      const selected=key===goal,here=key===current,visited=db.visits.includes(key);
      const color=selected?'#922d1e':here?'#143e39':'#483929';
      const i=['street','alley','pier','red','wharf','qin','market','foodlane','tower'].indexOf(key);
      const r=Math.floor(i/3),big=here||selected;
      const sourceX=[10,516,1025],sourceY=[0,350,673],br=[343,668,1018];
      const sx=sourceX[i%3],sy=sourceY[r],sw=494,sh=br[r]-sy;
      const width=big?104:90,ht=width*sh/sw;
      p.save();p.globalAlpha=big||visited?1:.79;
      p.drawImage(images.landmarks,sx,sy,sw,sh,x-width*.5,y-ht+4,width,ht);
      p.restore();
      const title=world[key].name,wide=title.length*29+24;
      const start=x-wide/2;
      p.fillStyle=big?color:'#f5e5c2fa';p.fillRect(start,y+4,wide,38);
      p.strokeStyle=big?'#f5cf88':'#a6763c77';p.lineWidth=1.5;p.strokeRect(start+2,y+6,wide-4,34);
      words(p,title,x,y+24,28,big?'#ffefc4':color);
      if(here){
        p.fillStyle='#153b35';p.fillRect(start-31,y+4,30,38);
        words(p,'在',start-16,y+24,22,'#ffe9ad');
      }
    }
    p.restore();
  }
  const paper=(p,x,y,w,h)=>{
    p.save();p.translate(x,y);
    p.shadowColor='#130e09bf';p.shadowBlur=32;p.shadowOffsetY=14;
    const hue=p.createRadialGradient(.5*w,.4*h,0,.5*w,.4*h,w*.54);
    hue.addColorStop(0,'#fff3d5');hue.addColorStop(.7,'#f3e1b9');hue.addColorStop(1,'#d1a86f');
    p.fillStyle=hue;p.fillRect(0,0,w,h);p.shadowColor='transparent';
    p.strokeStyle='#8c693e96';p.lineWidth=2;p.strokeRect(12,12,w-24,h-24);
    p.lineWidth=1;p.strokeRect(17,17,w-34,h-34);
    for(let i=0;i<620;i++){
      p.fillStyle='#9d733d16';p.fillRect(randomH(i+62)*w,randomH(i+700)*h,3+randomH(i+6)*6,1);
    }
    p.restore();
  };
  function seal(p,words2,x,y,r,t){
    p.save();p.translate(x,y);p.rotate(-.12);
    const k=softMotion?1:1+Math.max(0,1-t*6)**2*.52;
    p.scale(k,k);
    p.fillStyle='#982f22';p.fillRect(-r,-r,r*2,r*2);
    p.strokeStyle='#ffedcb';p.lineWidth=2;p.strokeRect(-r+4,-r+4,r*2-8,r*2-8);
    words(p,words2,1,0,r*.79,'#fff0cd','center',faceFont);p.restore();
  }
  function celebrate(movie){
    const p=$('cutIn').getContext('2d'),t=softMotion?1.26:movie.t,info=movie.result;
    const book=!!info.move,packed=info.how==='pack',fresh=info.fresh;
    const reach=t=>1-(1-clamp(t,0,1))**3;
    const u=reach(t/.18);
    p.clearRect(0,0,1440,810);
    p.save();p.globalAlpha=u;p.translate(0,42*(1-u));
    paper(p,133,128,1174,552);
    p.save();p.beginPath();p.rect(146,0,604,665);p.clip();
    const k=reach(t/.38);
    if(book){
      const v=info.move;
      p.save();p.translate(418,400);p.rotate(-.063-.16*(1-k));
      p.shadowColor='#1e0d08b0';p.shadowBlur=32;p.shadowOffsetX=13;p.shadowOffsetY=13;
      cover(p,v.cover,-176,-235,352,470);p.shadowColor='transparent';
      p.fillStyle='#f5e7bfe8';p.fillRect(81,-226,72,315);
      for(const [i,ch] of Array.from(v.title).entries())words(p,ch,118,-180+i*53,47,'#322517','center',faceFont);
      p.restore();
    }else if(packed){
      dish(p,info.food,194+30*k,173,449,451);
    }else{
      const i=info.food%3,f=t<.3?0:t<.81?1:2;
      const pic=info.food<3?images.breakfast:images.supper;
      const hop=Math.sin(clamp(t/.81,0,1)*Math.PI)*8;
      if(info.food===0&&t<1.07)p.drawImage(images.noodles,f*724+4,3,711,707,150-(1-k)*40,83+hop,582,582);
      else p.drawImage(pic,418*f+3,418*i+5,411,407,150-(1-k)*40,83+hop,582,582);
    }
    p.restore();
    const left=787;
    words(p,book?'翻 页 漫 画 屋':info.food<3?'过 早 街　·　周 记':'司 门 口　·　桂 嫂',left,232,26,'#84542f','left');
    stroke(p,[[left,269],[1215,269]],2,'#9a693b93');
    const name=book?info.move.name:menuFood[info.food][0];
    words(p,name,left,337,book&&name.length>6?51:64,'#8d281e','left',faceFont);
    words(p,book?info.move.keys+'　·　已装备':packed?'收入行囊　× '+db.food[info.food]:
      info.recovery||'趁热吃',left,417,35,'#163f39','left');
    const extra=book?info.plus||'下一场就能用上':fresh?'首尝　'+attrs[info.bonus][0]+' +1':packed?'按 M 到行囊里取用':'这一口，舒坦。';
    words(p,extra,left,481,31,'#523525','left');
    if(t>.56||packed)seal(p,book?'习得':packed?'带走':fresh?'初尝':info.food>=3?'夜宵':'过早',1171,551,47,packed?t:t-.56);
    if(info.markText){
      const [pay,upgrade]=info.markText.replace(/^　／　/,'').split('　升至 ');
      words(p,pay,left,573,25,'#942e1f','left');
      if(upgrade)words(p,'升至 '+upgrade,left,609,24,'#942e1f','left');
    }
    p.restore();
  }
  return {art,celebrate,seal};
})();
