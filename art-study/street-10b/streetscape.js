// Scene-bound clues. Marks use the native perspective; no indicators above portraits.
const street10Art=(()=>{
  function arrive(f){
    f.scroll10={x:f.x,y:f.y,start:live,mirror:f.enter10%2?1:-1};
  }
  // Fly a tapering stroke from the ink figure on the silk down to its waiting footprint.
  // This is presentation only. Initial attack timing and the fixed dive destination stay unchanged.
  function unfurl(f,t){
    const a=f.scroll10;
    if(!a||softMotion||t-a.start>.52)return;
    const u=clamp((t-a.start)/.52,0,1);
    const sx=368-cam+a.mirror*14,sy=sightY(237);
    const ex=proj(a.x,a.y),ey=sightY(a.y)-4;
    const end=Math.min(1,u*1.75),tail=Math.max(0,u*1.6-.6);
    function tip(q,slip){
      return [mix(sx,ex,q)+Math.sin(q*6.28)*18*a.mirror,
        mix(sy,ey,q)+Math.sin(q*Math.PI)*(-60+slip)+Math.sin(q*6.28)*17*a.mirror];
    }
    c.save();c.lineCap='round';c.lineJoin='round';c.globalAlpha*=Math.min(1,2.45*(1-u));
    for(const [bend,wide,color] of [[0,11,'#16161ddf'],[-4,2,'#bfb79cbb'],[7,2,'#271e17c2']]){
      let [px,py]=tip(tail,bend);
      for(let i=1;i<=17;i++){
        const [x,y]=tip(mix(tail,end,i/17),bend);
        line(px,py,x,y,color,wide*(i/17)*(.89+Math.sin(i*.81)*.11));
        px=x;py=y;
      }
    }
    for(let i=0;i<9;i++){
      const q=i/9,[x,y]=tip(mix(tail,end,q),14*Math.sin(i*101));
      const spin=13*i+u*6;
      c.save();c.translate(x,y);c.rotate(spin);
      rect(-3,-1,4+Math.cos(spin)*3,2+i%4,i%3?'#2b191bec':'#ffebbe');
      c.restore();
    }
    if(u>.43){
      const r=(u-.43)/.57;
      ellipse(ex,ey,7+28*r,2+7*r,'#2119289b');
      ellipse(ex,ey,13+39*r,3+10*r,'#d9c89cce',false,1.6);
    }
    c.restore();
  }
  function scroll(t,state){
    c.save();
    c.translate(368-cam,sightY(167));c.rotate(-.016);c.scale(.79,1.06);
    c.shadowColor='#1d0c09c4';c.shadowBlur=5;c.shadowOffsetY=4;
    rect(-55,0,110,113,'#55351a');
    c.shadowColor='transparent';
    const pat=c.createLinearGradient(-53,0,52,112);
    ['#917245','#ead3a2','#f4dfb4','#af8d5a'].forEach((col,i)=>pat.addColorStop(i/3,col));
    rect(-52,2,104,109,pat);
    for(let i=0;i<5;i++){
      const x=13*i-40,y=35+9*Math.sin(7*i);
      c.save();c.globalAlpha=.08;
      c.beginPath();c.moveTo(x-20,87);c.lineTo(x,y);c.lineTo(x+31,87);c.fillStyle='#304537';c.fill();c.restore();
    }
    for(const y of [0,112]){
      rect(-60,y-3,120,7,'#39221b');rect(-58,y-2,116,2,'#a26c36');
      for(const x of [-55,52])rect(x,y-3,3,6,'#c79849');
    }
    for(const [x,dir,row] of [[-19,1,2],[20,-1,6]]){
      c.save();c.translate(x,87);c.globalAlpha=state==='fight'?.19:.82;
      c.filter='grayscale(1) sepia(.6) brightness(.6)';
      stamp('masks',row,.16,dir,1);
      c.restore();
    }
    c.fillStyle='#482a1c';c.font='bold 14px KaiTi,serif';c.textAlign='center';c.textBaseline='middle';c.fillText('演 武 圖',0,18);
    rect(34,14,8,12,'#a3311d');rect(36,16,4,1,'#efcea2');rect(36,20,4,1,'#efcea2');
    line(-41,92,38,91,'#4627156b',1);
    if(!softMotion){
      const r=(t*.62)%1;
      c.globalAlpha=.7*(1-r*.6);
      ellipse(9,112+35*r*r,1.7,2.4+r*2,'#0e181b');
      ellipse(9,149,4+r*13,1.8+r,'#191d19',false,1.4);
    }
    c.restore();
  }
  function ring(no,t){
    c.save();const y=403; c.translate(proj(583,y),sightY(y));
    c.scale(1,.267);
    for(let k=0;k<42;k++){
      c.strokeStyle=k%4?'#f4e1ac39':'#58483929';
      c.beginPath();const a=k*2.399;
      c.ellipse(0,0,272+Math.sin(k)*6,276+Math.cos(k)*7,0,a,a+.13+(k%6)*.063);
      c.lineWidth=k%5+1.4;c.stroke();
    }
    for(let d of [-1,1])for(let i=0;i<4;i++)line(99*d+i*2,-42+i*4,102*d+i*2,45-i*4,'#e4cc8d55',2.5);
    c.restore();
  }
  function paint(n,state,round){
    if(n===2){scroll(ambient,state);for(const f of foes)if(f.scroll10)unfurl(f,live);}
    if(n>=3)ring(n,ambient);
  }
  function panel(cv,i){
    const g=cv.getContext('2d'),w=cv.width,h=cv.height;
    const im=images[['','street','alley','wharf','wharf'][i]];
    const y=[0,.23,.27,.107,.13][i];
    const x=[0,.114,.21,.18,.025][i];
    const cover=i===4?.34:.66;
    g.drawImage(im,x*im.width,y*im.height,im.width*cover,im.width*cover*h/w,0,0,w,h);
    if(i===4){
      g.fillStyle='#10151275';g.fillRect(0,0,w,h);
      g.drawImage(images.ironTrainer,372,2,338,230,73,0,199,136);
    }
    const dust=g.createLinearGradient(0,0,0,h);
    dust.addColorStop(0,'#1c1a1396');dust.addColorStop(.26,'#ad7a2510');
    dust.addColorStop(.77,'#67452110');dust.addColorStop(1,'#1b1915a6');
    g.fillStyle=dust;g.fillRect(0,0,w,h);
  }
  return {arrive,paint,panel};
})();
