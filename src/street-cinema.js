'use strict';
// The river, animation cells and cues are the originals from the approved UI and opening studies.
// The adventure owns the canvas, time, audio, actors and save. No separate battle or save is created.
const streetCinema = (() => {
  let streetStill = null, capturing = false;
  const firstBook = { get crew() { return crew.map(row => row[0]); } };
  const riverScene = (() => {
    const g = c;
    const pi=Math.PI,sin=Math.sin,cos=Math.cos,cap=(v,l=0,h=1)=>Math.min(h,Math.max(l,v));
    const ease=x=>(x=cap(x),x*x*(3-2*x));
    const unit=n=>{let v=sin(n*871.9)*928.17;return v-Math.floor(v)};
    function streak(x,y,l,h,col){g.fillStyle=col;g.fillRect(x,y,l,h)}
    function oval(x,y,w,h,col){
      g.beginPath();g.ellipse(x,y,w,h,0,0,pi*2);g.fillStyle=col;g.fill();
    }
    function glow(x,y,w,h,col,amt){
      g.save();g.translate(x,y);g.scale(w,h);
      const gradient=g.createRadialGradient(0,0,0,0,0,1);
      gradient.addColorStop(0,col);gradient.addColorStop(1,'transparent');
      g.globalAlpha*=cap(amt);g.fillStyle=gradient;g.fillRect(-1,-1,2,2);g.restore();
    }
    const maple=typeof Path2D==='undefined'?null:new Path2D('M0 10L-1 4L-9 5L-7 2L-15 -4L-10 -4L-11 -9L-4 -5L-5 -12L-2 -10L1 -19L4 -9L7 -11L6 -3L13 -7L12 -3L17 -2L8 3L10 6L1 4L1 10Z');
    function leaves(t,street){
      for(let i=0;i<24;i++){
        const n=unit(i+27),u=(unit(i+3)+t*(.047+.062*n))%1;
        const x=street?unit(i+5)*1010+u*360:1050+unit(i+5)*806-u*740;
        const y=u*(street?825:1020)-44;
        const size=.21+n*n*.83;
        g.save();g.translate(x+sin(i+10*u)*82,y+29*sin(15*u+i));
        g.scale(size,size*(.68+.46*sin(i+t*2)));g.rotate(5*n+u*8);
        g.globalAlpha*=cap(Math.min(u,1-u)*7)*.87;
        g.fillStyle=street?['#b4481a','#e39b2b','#ffca53'][i%3]:['#aa2c16','#da3717','#f47929'][i%3];
        g.fill(maple);g.restore();
      }
    }
    function steam(x,y,t,k,scale){
      for(let i=0;i<9;i++){
        const u=(t*.29+i/9)%1;
        glow(x+scale*(21*sin(6*u+k)+8*sin(10*u-2*t)+u*30),y-u*125*scale,scale*(9+25*u),scale*(17+22*u),'#fff4dd',.34*sin(u*pi));
      }
    }
    function river(t){
      g.drawImage(images.cineRiver,0,0,1672,941);
      g.save();g.globalCompositeOperation='screen';
      glow(872,382,146,101,'#ffc03a',.22+.075*sin(t));
      for(let i=0;i<142;i++){
        const u=unit(i+65),a=sin(t*(1+u*2)+i*13);
        let x=871+(unit(i+8)-.5)*(94+u*453),y=532+u*171;
        if(x<715&&y>602)continue;
        g.globalAlpha=(.36+a*.3)*(1-u*.6);
        streak(x+7*sin(t+.83*i),y,4+unit(i)*28*(a+1)*.5,1.3+u,'#ffe9a8');
      }
      g.globalAlpha=1;
      [[969,712],[1034,739],[1254,601],[1562,553]].forEach(([x,y],i)=>glow(x,y,45,63,'#ff912a',.45+.23*sin(t*2+i)));
      g.restore();
      steam(1126,606,t,1,.95);steam(1210,547,t,2,.81);
      for(let i=0;i<6;i++)glow(405+138*i+sin(i+t*.22)*66,462+sin(i*1.6+t*.36)*51,273,33,'#fff5dd',.19);
      // A distant passenger launch passes below the bridge.
      const lane=(t/63+.23)%1;
      g.save();g.translate(1084-630*lane,550+13*lane+.7*sin(t*2.5));
      g.globalAlpha=cap(Math.min(lane,1-lane)*7)*.64;
      streak(18,-1,36+6*sin(3*t),1.2,'#fff3cc');
      streak(24,2,47+4*sin(2*t),1,'#fff9d6');
      g.fillStyle='#665048';g.beginPath();g.moveTo(-26,-6);g.lineTo(22,-6);g.lineTo(17,0);g.lineTo(-18,0);g.fill();
      streak(-13,-12,28,6,'#856855');streak(-16,-13,34,2,'#5b4940');streak(6,-18,3,6,'#644535');
      for(let i=0;i<6;i++)streak(-11+i*4,-10,2,3,'#ffdea2');
      g.globalAlpha*=.25;streak(-15,2,34,2,'#754a30');streak(-12+sin(4*t)*3,6,25,2,'#754a30');g.restore();
      // Herons fly in staggered formation. Wings articulate about shoulder and wrist.
      for(let i=0;i<7;i++){
        const q=(t*.035+.24)%1,x=279+1170*q-i*40,y=238-138*q+sin(q*14)*21+sin(i*2)*22+i%2*17;
        g.save();g.translate(x,y);g.scale(.94-.08*i,.94-.08*i);
        g.globalAlpha=cap(Math.min(q,1-q)*6)*cap((x-762)/85)*.86;
        g.strokeStyle='#35312b';g.lineCap='round';g.lineWidth=2;
        const flap=sin(t*4.6-.81*i),tip=sin(t*4.6-.81*i-.75);
        g.beginPath();g.moveTo(-14,-10*tip);g.quadraticCurveTo(-8,-9*flap,0,0);
        g.quadraticCurveTo(6,-11*flap,14,-10*tip);g.stroke();
        oval(0,0,4.2,1.7,'#33271d');streak(2,-1,10,1.5,'#352f23');g.restore();
      }
      leaves(t,false);
    }
    return river;
  })();
  const firstLens=(()=>{
    const g=c,W=1600,H=900;
    const {PI,sin,cos,min,max}=Math;
    const cap=v=>clamp(v,0,1),ease=x=>(x=cap(x),x*x*(3-2*x));
    const noise=i=>{const n=sin(i*45.876+.42)*3166;return n-Math.floor(n)};
    const kai='KaiTi,STKaiti,"Kaiti SC",serif',brush='STXingkai,"Xingkai SC",'+kai;
    const wrap=fn=>{g.save();fn();g.restore()};
    function alpha(v,fn){if(v>0)wrap(()=>{g.globalAlpha*=cap(v);fn()})}
    function box(x,y,w,h,tint){g.fillStyle=tint;g.fillRect(x,y,w,h)}
    function oval(x,y,a,b,tint){
      g.beginPath();g.ellipse(x,y,a,b,0,0,2*PI);g.fillStyle=tint;g.fill();
    }
    function line(x,y,r,b,pen,color){
      g.beginPath();g.moveTo(x,y);g.lineTo(r,b);g.strokeStyle=color;g.lineWidth=pen;g.stroke();
    }
    function label(msg,x,y,size,color,face=kai,align='left',bold=false){
      g.fillStyle=color;g.textAlign=align;g.textBaseline='middle';
      g.font=(bold?'bold ':'')+size+'px '+face;g.fillText(msg,x,y);
    }
    function haze(x,y,rx,ry,col){
      wrap(()=>{
        g.translate(x,y);g.scale(rx,ry);
        const l=g.createRadialGradient(0,0,.03,0,0,1);
        l.addColorStop(0,col);l.addColorStop(1,'transparent');box(-1,-1,2,2,l);
      });
    }
    function shade(x,y,r,b,colors){
      const l=g.createLinearGradient(x,y,r,b);
      colors.forEach((v,i)=>l.addColorStop(i/(colors.length-1),v));box(0,0,W,H,l);
    }
    function wash(x,y,w,h,col){
      g.beginPath();
      for(let i=0;i<34;i++)g.lineTo(x+i*w/33,y+noise(i)*4-2);
      for(let i=0;i<=24;i++)g.lineTo(x+w+noise(i+55)*19,y+h*i/24);
      for(let i=33;i>=0;i--)g.lineTo(x+i*w/33,y+h+noise(i-50)*5);
      for(let i=24;i>=0;i--)g.lineTo(x-noise(i+99)*20,y+h*i/24);
      g.closePath();g.fillStyle=col;g.fill();
    }
    function steam(x,y,s,t){
      for(let i=0;i<10;i++){
        const v=(t*.32+.1*i)%1;
        alpha(sin(v*PI)*.36,()=>haze(x+s*(v*35+sin(7*v-t)*21),y-v*160*s,s*(17+22*v),s*(30+24*v),'#fff4dc'));
      }
    }
    function air(t,wind=0,jacket=false){
      const end=jacket?20:wind?60:29;
      for(let i=0;i<end;i++){
        const u=noise(12+i),p=(u+.021*t*(1+u*2))%1;
        const x=wind?((noise(i+27)*1800+t*(410+u*380))%1800)-80:noise(44+i)*1690+sin(p*9+i)*80-p*160;
        if(jacket&&x<750)continue;
        const y=wind?(noise(i)*900+sin(t*3+i*56)*98):p*990-50;
        wrap(()=>{
          g.translate(x,y);g.rotate(i+sin(t*(1+u))*1.13+t*(wind?2:.4));
          g.scale((.35+.8*u)*(wind?1.32:.95),.83+cos(t*3+i)*.4);
          g.beginPath();g.moveTo(-14,-4);g.quadraticCurveTo(-3,-8,13,0);g.quadraticCurveTo(5,10,-14,-4);
          g.fillStyle=['#e89626','#ffc241','#c35b18','#e2a939'][i%4];g.fill();
          line(-13,-3,15,2,1.3,'#9b4b17aa');
        });
      }
      for(let i=0;i<34;i++){
        const x=noise(i+33)*W+42*sin(t*.65+i);
        if(!jacket||x>732)oval(x,((noise(i)+t*.048)%1)*780,2,1.6,'#ffe9a8b8');
      }
    }
    function setup(x,y,zoom){g.translate(800,450);g.scale(zoom,zoom);g.translate(-x,-y)}
    function art(sheet,id,x,y,height,dir=1){
      const [l,t,r,b,a=(l+r)/2]=rects[sheet][id],s=height/(b-t);
      wrap(()=>{g.translate(x,y);g.scale(dir*s,s);g.drawImage(images[sheet],l,t,r-l,b-t,l-a,t-b,r-l,b-t)});
    }
    function shadow(x,y,h){oval(x,y,h*.34,h*.052,'#16161a48');oval(x,y,h*.26,h*.031,'#130f1054')}
    function shen(x,y,step=0,running=false){
      shadow(x,y,195);
      const id=Math.floor(step);
      if(running)art('tech',[8,9,10,9][id%4],x,y+3-7*sin(step*PI)**2,192);
      else art('hero',step?1+id%2:0,x,y+3-5*sin(step*PI)**2,199);
    }
    function yu(x,y,id){
      const run=id<3,hop=(id===0||id===2)?11:0;
      shadow(x,y,188);
      const w=run?199:207;
      const inset=id===4?0:3;
      g.drawImage(images.cineSteps,id%3*512+3,Math.floor(id/3)*512+inset,504,504,
        x-w/2,y-w+4-hop,w,w);
    }
    function street(t){
      g.drawImage(images.street,0,0,W,H);
      steam(195,393,1.12,t);haze(570,305,96,98,'#ffb45155');
      haze(250,110,409,460,'#ffda7c20');
      shadow(1374,552,126);art('neighbors',1,1374,552,135);
      shadow(1274,588,75);art('neighbors',7,1274,588+2*sin(3*t),80);
      for(let i=0;i<34;i++){
        const y=585+noise(i+17)*300;
        alpha(.11+.26*sin(t*2+i),()=>box(122+noise(i+62)*1260,y,5+18*noise(i),1.6,'#ffe9b0'));
      }
    }
    function firstWalk(t,a){
      const p=cap((t-.18)/3.43),u=ease(t/3.75);
      wrap(()=>{
        const z=softMotion?1:1.55-.42*u;
        setup(525+190*u,367+65*u,z);street(a);
        shen(6+521*p,661,p===1?0:9*p);
        air(a);
      });
      alpha(ease((t-.42)/.55)*(1-ease((t-2.95)/.67)),()=>{
        shade(1240,0,W,0,['#19211a00','#1718109f']);
        wash(1356,96,79,323,'#f9e7bcf2');
        for(const [i,c] of [...'过早街'].entries())label(c,1395,158+90*i,74,'#242419',brush,'center');
        box(1297,109,42,110,'#992916');
        label('鄂',1318,139,32,'#ffeac7',kai,'center',true);
        label('城',1318,189,32,'#ffeac7',kai,'center',true);
        line(1396,438,1396,523,1.6,'#ffe2a2');
      });
      alpha(1-ease(t/.48),()=>box(0,0,W,H,'#ffefd2'));
    }
    function closeup(id,t,a){
      const n={call:0,noodle:0,palm:1,shoe:2,gust:3,nine:3}[id];
      const pan=softMotion?0:ease(t/4),jolt=softMotion?0:1-ease(t/.32);
      let z=1.02+.055*pan,x=800,y=450;
      if(id==='noodle'){z=1.19-.11*pan;x=735;y=419}
      if(id==='palm'){z=1.02+.17*jolt+.032*pan;x=800}
      if(id==='shoe'){z=1.17-.065*jolt+.015*pan;y=536}
      if(n===3){z=1.04+.14*(1-pan);y=450+48*(1-pan)}
      if(id==='nine'){z=1.57-.06*pan;x=551;y=474}
      wrap(()=>{
        setup(x,y,z);
        g.drawImage(images.cineShots,n%2?840:2,n>=2?474:2,830,464,0,0,W,H);
        if(!n)steam(279,659,2.38,a);
        if(n===1)air(a);
        if(n===2){
          alpha(1-ease((t-.32)/.88),()=>{
            for(let i=0;i<12;i++){
              const v=cap(t-.1),u=noise(i);
              oval(646+v*(u-.5)*311,642-510*v*noise(4+i)+630*v*v,3+i%3,6,'#fff5cdcc');
            }
          });
        }
      });
    }
    function dash(t,a){
      const p=cap((t-.07)/1.07);
      wrap(()=>{
        const u=softMotion?0:ease(t/1.26);
        setup(798,469+68*u,1.22+.56*u);street(a);
        shen(527+194*p,661,p<1?p*10:0,p<1);
        yu(1220-379*p,661,p<1?[0,1,2,1][Math.floor(p*12)%4]:3);
        air(a,1);
      });
      if(!softMotion)alpha(sin(PI*cap((t-.12)/1.1)),()=>{
        for(let i=0;i<24;i++){
          const d=i%2?1:-1,y=noise(i+4)*880;
          line(800+810*d,y,800+d*(340+noise(i+24)*410),y+17,1+i%4,'#ffedbc8c');
        }
      });
    }
    function portrait(id,t){
      const right=id>=3,p=ease(t/.29),h=694+(softMotion?0:17*ease(t/3));
      const x=(right?W-h+30:-14)+(softMotion?0:(right?1:-1)*82*(1-p));
      shade(right?750:850,0,right?W:0,0,['#14191400','#241c17a3','#251813e8']);
      haze(right?1320:266,371,655,617,'#ffda8e69');
      alpha(p,()=>g.drawImage(images.cineFaces,id%3*512+1,right?511:0,509,505,x,49,h,h*505/509));
    }
    function backplate(id,t,a){
      wrap(()=>{
        const right=id==='hero';
        setup(right?601:975,467,1.38);street(a);
        if(id==='hero')shen(501,615);
        if(id==='oops'){yu(1145,615,5);paperStack(1023,609)}
        air(a);
      });
    }

    // Each receipt is a separate piece of paper. Project twelve hinged strips so
    // a curled edge can catch the light independently of the rest of the sheet.
    const slips=[];
    function print(i){
      if(slips[i])return slips[i];
      const page=document.createElement('canvas'),p=page.getContext('2d');
      page.width=292;page.height=162;
      const bg=p.createLinearGradient(0,0,290,160);
      ['#f9d896','#fff5d4','#ffedc0','#ffe2ad'].forEach((col,j)=>bg.addColorStop(j/3,col));
      p.fillStyle=bg;p.fillRect(0,0,292,162);
      p.lineWidth=2;p.strokeStyle='#9c5133';p.strokeRect(7,7,278,148);
      p.strokeStyle='#ad735a';p.lineWidth=1;p.strokeRect(12,13,268,136);
      p.fillStyle='#452e20';
      {
        p.font='bold 23px '+kai;p.fillText('装 台 工 钱 凭 据',24,43);
        p.font='bold 32px '+kai;p.fillText(firstBook.crew[i],26,91);
        p.font='20px '+kai;p.fillText('蛇山夜戏　计工壹日',25,132);
        p.fillStyle='#aa3925';p.fillRect(13,52,268,2);p.fillRect(13,103,263,1);
        p.font='bold 19px serif';p.fillText('0'+(i+1),244,41);
        p.translate(240,110);p.rotate(-.16);p.strokeStyle='#bb3e22';p.lineWidth=4;p.strokeRect(-27,-27,54,54);
        p.fillStyle='#b93119';p.font='bold 37px '+kai;p.fillText('工',-19,13);
      }
      slips[i]=page;return page;
    }
    function bill(i,x,y,width,tilt,roll,bend=.12){
      wrap(()=>{
        g.translate(x,y);g.rotate(tilt);
        const w=width/12,src=print(i),depth=cos(roll);
        const point=k=>{
          const v=k/12-.5;
          return [v*width,width*bend*cos(v*5.2+roll)*.38, width*.56*depth];
        };
        for(let k=0;k<12;k++){
          const [u,v,h]=point(k),next=point(k+1);
          wrap(()=>{
            g.transform(1,(next[1]-v)/w,0,h>=0?1:-1,u,v);
            const size=max(1,Math.abs(h));
            g.drawImage(src,k*292/12,0,292/12,162,0,-size/2,w+.8,size);
            box(0,-size/2,w+.6,size,'rgba(125,69,32,'+(.065+.056*cos(k*.55+roll)+.1*(1-Math.abs(depth)))+')');
          });
        }
      });
    }
    function paperStack(x,y,t=0){
      for(let i=8;i>=0;i--){
        const v=ease((t-.53-.044*i)/.52);
        bill(i,x+1.6*i-62*v*(1+i%3),y+1.1*i-126*v-24*i*v,53+48*v,-.18+.032*i-v*i*.16,1.05-v*.8,.02+v*.11);
      }
    }
    const scatter=[
      [761,420,258,.12],[141,280,161,-.38],[361,147,202,.29],[542,274,153,-.43],
      [735,138,154,.10],[989,287,145,.41],[1120,162,183,-.24],[1447,338,184,.48],[1391,166,135,-.15]
    ];
    function flight(t){
      // Stagger the release but hold all nine together above the eaves before
      // eight leave the frame and the last settles by the water.
      for(const i of [1,8,3,6,5,4,7,2,0]){
        const [x,y,w,r]=scatter[i],u=cap((t-i*.045)/1.21),v=ease((t-2.03-i*.033)/1.37);
        const side=i%2===0?1:-1,z=1-(1-u)**2;
        const X=990+(x-990)*z+sin(PI*u)*side*78+sin(t*3+i*45)*18+v*(i?side*882:82);
        const Y=565+(y-565)*z-sin(u*PI)*116+cos(t*3+i)*31+v*(i?-650:270);
        const turn=(1-u)*PI*(1+i%3)*side+v*PI*(i?3:2);
        bill(i,X,Y,w*(.5+.5*z)*(1-v*(i?-.34:.41)),r+turn*.28+.21*sin(t*3+i),turn+.6*sin(i+t*2.9),.24*sin(i*1.8+t*4.2));
      }
    }
    function lace(t,a){
      wrap(()=>{
        setup(838,522,1.8);street(a);shen(655,656);yu(906,656,t<.89?5:4);
        paperStack(785,647,t);air(a,t>.54);
      });
    }
    function puddle(t,a,mask=false){
      wrap(()=>{
        setup(softMotion?920:941-54*ease((t-1.6)/1.1),592,softMotion?1.6:2.08-.59*ease((t-1.49)/1.35));
        street(a);air(a);
        const m=ease((t-1.67)/.55);
        if(mask)shen(641,694);
        const x=1002+16*sin(min(1,t)*6),y=719;
        haze(x,y,244,45,'#ffd9943d');
        for(let j=0;j<3;j++){
          const u=(t-.85-j*.23)/1.38;
          if(u>0&&u<1)alpha(1-u,()=>{
            g.beginPath();g.ellipse(x,y,146*u,29*u,0,0,PI*2);g.strokeStyle='#ffecb5';g.lineWidth=2;g.stroke();
          });
        }
        if(t<1.96){
          const p=cap(t/.88),v=ease((t-1.15)/.65);
          bill(0,x+95*(1-p),y-12-231*(1-p)**1.37-57*v,133-v*34,.08+(1-p)*2.65-v*1.52,1.19*p+(1-p)*6.27-v, v*.56+.1);
        }
        if(m>0){
          shadow(x,y,214*m);
          wrap(()=>{
            g.beginPath();g.rect(x-151,y-256*m,302,279*m);g.clip();
            art('masks',t<2.1?1:0,x,y+3,239,-1);
          });
          if(m<1)haze(x,y-236*m,177,71,'#fff5cd');
          const q=cap((t-1.82)/.9);
          alpha(sin(q*PI),()=>{
            for(let i=0;i<36;i++){
              const angle=i*1.76,b=164*q*noise(i+9)+43;
              oval(x+b*cos(angle),y-28+sin(angle)*b-67*q,i%5+1,7,i%3?'#1f242a':'#ffe6b1');
            }
          });
        }
      });
    }
    function talk(s,t,n){
      const u=ease((t-.03)/.21);
      if(u<=0)return;
      const y=678+(1-u)*46;
      alpha(u,()=>{
        shade(0,y-68,0,891,['#0d161400','#0b1618be','#0a1519fa']);
        wash(-16,y,1640,246,'#112725eb');
        line(59,y+4,1540,y+4,1.4,'#d7ad6cbe');
        line(59,868,1540,868,1,'#b69c6177');
        const ink=s.who==='余小满'?'#215469':s.who==='周姨'?'#885424':'#902818';
        wash(82,y-43,213,67,ink);
        label(s.who.split('').join(' '),188,y-8,43,'#fff0c1',brush,'center');
        line(319,y-11,375,y-11,1.5,'#ffdea2');
        label('◆',378,y-10,15,'#ffdea2',kai,'center');
        let x=92,b=y+(s.text.includes('\n')?78:103);
        g.shadowColor='#080c11';g.shadowBlur=3;
        for(const ch of [...s.text].slice(0,n)){
          if(ch==='\n'){x=92;b+=61;continue}
          label(ch,x,b,41,'#fff0cf',kai,'left',true);x+=43;
        }
      });
    }
    function paint(s,t,a,n){
      const id=({extra:'noodle',white:'palm'})[s.id]||s.id;g.save();box(0,0,W,H,'#151c1c');
      if(id==='cover'){
        g.drawImage(images.cineCover,0,0,W,H);steam(733,334,.68,a);
        if(!softMotion)air(a,0,true);
        haze(940,126,287,278,'#ffc4501c');
      }else if(id==='walk')firstWalk(t,a);
      else if(id==='stop')dash(t,a);
      else if(['call','noodle','palm','shoe','gust','nine'].includes(id)){
        closeup(id,t,a);
        if(id==='gust'){air(a,1);flight(t)}
        if(id==='nine')air(a,1);
      }else if(id==='lace')lace(t,a);
      else if(id==='rise'||id==='legs')puddle(id==='rise'?t:3,a);
      else if(id==='split'){
        wrap(()=>{
          setup(873,470,1.41);street(a);shen(641,601);yu(1041,613,4);
          bill(0,914+76*sin(a*2),487+38*cos(a*3),123,.4*sin(a*3),a*4);air(a,1);
        });
      }else if(id==='start'){
        const u=ease((t-.13)/.85);
        // Cut on a diagonal brush pass, so fighters in the two shots never overlap.
        if(softMotion){if(u<.5)puddle(3,a,true);else g.drawImage(streetStill,0,0,W,H)}
        else{
          if(u<1)puddle(3,a,true);
          const edge=-220+2120*u;
          wrap(()=>{
            g.beginPath();g.moveTo(-2,0);
            for(let j=0;j<=90;j++)g.lineTo(edge-j*2+noise(j)*57,j*10);
            g.lineTo(-2,H);g.clip();g.drawImage(streetStill,0,0,W,H);
          });
          for(let j=0;j<180;j++){
            const x=edge-j+noise(j)*22;
            box(x-41,j*5,83+noise(j+55)*111,6,'#162623');
            box(x+37,j*5,2+noise(j+27)*38,5,'#ffdea2');
          }
        }
      }else backplate(id,t,a);
      if(s.face!=null)portrait(s.face,t);
      if(id!=='cover'&&id!=='start'){
        shade(0,0,0,124,['#120d0b65','#0c0b0900']);
        if(s.text)talk(s,t,n);
        else{
          const h=id==='walk'?36:25;
          box(0,0,W,h,'#101513');box(0,H-h,W,h,'#101513');
        }
      }
      g.restore();
    }
    return {paint};
  })();
  function playCue(effect){
    if(!sound||!mix23.master)return;
    const rustle=(rate,gain=.28)=>cue23('cloth',gain,rate);
    const wind=()=>{
      noiseLayer(.5,760,.68);noiseLayer(.48,1240,.41,.13);
      noiseLayer(.5,710,.26,.34);rustle(.69,.17);
    };
    switch(effect){
      case 'dawn':tone(161,1.34,'sine',.22,139);tone(215,1.52,'sine',.08,202,.13);wind();break;
      case 'step':cue23('step',.31,1.02);break;
      case 'horn':
        for(const d of [0,.16]){
          tone(395,.36,'sawtooth',.19,376,d);tone(502,.4,'triangle',.29,479,d);
          noiseLayer(.4,980,.34,d);
        }break;
      case 'bowl':tone(1345,.33,'sine',.15,1289);tone(2172,.13,'sine',.08,2154,.088);cue23('wood',.09,1.55);break;
      case 'skid':cue23('step',.52,.88);noiseLayer(.32,3250,.37);break;
      case 'run':cue23('swing',.4,1.03);break;
      case 'snap':cue23('catch',.4,1.31);break;
      case 'palm':cue23('step',.57,.79);rustle(1.33);break;
      case 'bird':tone(1640,.19,'sine',.12,2340);tone(2020,.28,'sine',.1,1190,.15);break;
      case 'taut':tone(485,.48,'triangle',.47,167);rustle(1.8);break;
      case 'drip':tone(563,.19,'sine',.24,1092);noiseLayer(.16,1780,.11);break;
      case 'lift':cue23('step',.29,1.21);rustle(1.31,.2);break;
      case 'cloth':rustle(.97);break;
      case 'wind':wind();break;
      case 'gust':wind();cue23('swing',.3,.57);break;
      case 'paper':rustle(1.41,.4);noiseLayer(.2,4100,.24);break;
      case 'flutter':rustle(1.2,.3);for(let n=0;n<5;n++)noiseLayer(.09,2860+n*120,.21,n*.077);break;
      case 'fold':cue23('catch',.41,1.34);rustle(1.36);break;
      case 'mask':cue23('slam',.35,.8);tone(119,.66,'triangle',.4,43);break;
    }
  }

  const dyes = {沈砚:'#912f20',小满:'#27586a',余小满:'#27586a',周姨:'#885424',曲小灯:'#974230',阿旗:'#396052'};
  // The speaker's bust is a separate layer. Keep the feet and the street camera exactly in place.
  function expression(who, name, i, text) {
    const puzzled = /[？?]|怎么|听见/.test(text), solemn = /凭据|工钱|签|原带|还差|没了|收条|欠/.test(text);
    const cast = {
      沈砚: solemn ? ['cineFaces',2] : puzzled ? ['quiet',1] : name === 'bell' ? ['quiet',2] : ['quiet',0],
      周姨: ['cineLocals', puzzled || solemn ? 2 : i ? 1 : 0],
      阿旗: ['cineLocals', name === 'riderFinish' ? 5 : i ? 4 : 3],
      小满: name === 'done' && i === 0 ? ['quiet',4] : solemn ? ['cineFaces',4] : ['quiet',i ? 5 : 3],
      阿梨: ['keepers',puzzled ? 2 : i ? 1 : 0],
      桂嫂: ['keepers',3], 贺师傅: ['keepers',4], 石师傅: ['keepers',4], 阿南: ['keepers',5],
      陶二响: ['friends',0], 曲小灯:['friends',/笑|谢|好|翻身|装得下/.test(text) ? 4 : 1],
      邱喜鹊:['friends', i ? 5 : 2], 老许:['friends',3],
      守楼人:['duel',12], '晒衣巷 · 橘子':['neighbors',7]
    };
    return cast[who === '余小满' ? '小满' : who];
  }

  function person([sheet, index], face) {
    const image = images[sheet];
    if (!image || !face) return;
    const pen = face.getContext('2d');
    if (sheet === 'duel' || sheet === 'neighbors') {
      const [x,y,r,b] = rects[sheet][index], f = 508 / Math.max(r-x,b-y);
      pen.drawImage(image,x,y,r-x,b-y,(510-(r-x)*f)/2,505-(b-y)*f,(r-x)*f,(b-y)*f);
    } else {
      pen.drawImage(image, index%3*512+1, index>=3 ? 512 : 0, 510,505,0,0,510,505);
    }
  }

  function title() {
    dialog = null;
    streetStill = null;
    show('start','start cineTitle',
      '<div class="cineBrand"><h1><img id="cineLogo" alt="拳过九渡"></h1><i>鄂城篇</i></div>' +
      '<div class="cineVerse">半句话，一碗面，九张脸。</div>' +
      '<nav aria-label="开始菜单">' +
      btn(db.seen ? '继续游历' : '踏入鄂城', 'begin', 'cineSelected') +
      (db.seen ? btn('重看序章','opener') : '') + btn('玩法与出招','guide') +
      '</nav><div class="cineHelp">' +
      (db.seen ? '上次停留 · ' + world[db.place].name + '　　' : '') +
      (touchHints ? '轻点开始　·　横屏体验更好' : '<kbd>W</kbd><kbd>S</kbd> 选择　　<kbd>E</kbd> 确认　 <kbd>V</kbd> 百家演武') +
      '</div>');
    if (images.cineLogo) $('cineLogo').src = images.cineLogo.src;
  }

  // Durations are local to the conversation and never advance a street timer.
  function schedule(text, delay) {
    let t = delay;
    return Array.from(text || '', ch => {
      const at = t;
      t += ch === '\n' ? .21 : /[。！？]/.test(ch) ? .24 : /[，、…]/.test(ch) ? .14 : .058;
      return at;
    });
  }

  const tapArea = '<div aria-hidden="true" data-do="cinePage" class="cineAdvance"></div>';
  function line(who, text, total) {
    const d = dialog;
    d.text = text;
    d.times = schedule(text, .05);
    d.shown = softMotion ? d.times.length : 0;
    d.elapsed = 0;
    const bust = expression(who, d.name, d.i, text);
    const right = d.side === 'right', mirror = right === (who === '沈砚');
    const name = who === '小满' ? '余小满' : who;
    const portrait = bust ? '<canvas id="face" aria-hidden="true" class="cineFace ' +
      (right ? 'right' : 'left') + (mirror ? ' reflect' : '') + '" width="510" height="505"></canvas>' : '';
    show('dialog','talk cineTalk' + (softMotion ? ' still' : ''),
      tapArea + portrait +
      '<article class="dialog cineSpeech" style="--dye:' + (dyes[who] || '#335456') + '">' +
      '<h2>' + name + '</h2><span class="cineCount">' + (d.i+1) + ' / ' + total + '</span>' +
      '<p id="cineLine" aria-live="polite" aria-label="' + text.replaceAll('"','&quot;') + '"></p>' +
      btn(d.i+1 < total ? 'E　下一句 ◆' : 'E　继续 ◆', 'next', 'cineNext') + '</article>' +
      btn('跳过　Esc', 'skip', 'cineSkip'));
    if (bust) person(bust, $('face'));
    d.field = $('cineLine');
    d.field.textContent = text.slice(0, d.shown);
  }

  function begin(name, cb) {
    dialog = { name, i:0, cb, side: player && proj(player.x, player.y) > 480 ? 'left' : 'right' };
    if (name !== 'opening') return say();
    dialog.auto = false;
    dialog.air = 0;
    show('dialog','cineReel',
      tapArea + '<div class="cineJacket" id="cineJacket"><b>壹</b> 拳过九渡　 ·　 鄂城篇</div>' +
      '<div class="cineControls">' + btn('自动　A','cineAuto','','aria-pressed="false" id="cineAuto"') +
      btn('重看　R','cineAgain') + btn('跳过　Esc','skip') + '</div>' +
      '<span class="cineSR" id="cineCaption" aria-live="polite"></span>' +
      btn('E　继续 ◆','next','cineNext','id="cineNext"'));
    cut(0);
  }

  function readyStreet() {
    // Let the same three actors wait behind the brush wipe. No duplicate wave and no reward.
    if (zone === 'street' && !foes.length && !live && !dojo) {
      nextSpawn = live;
      summon();
    }
    fade = 0;
    capturing = true;
    try {
      draw();
      streetStill = document.createElement('canvas');
      streetStill.width = cv.width;
      streetStill.height = cv.height;
      streetStill.getContext('2d').drawImage(cv,0,0);
    } finally {
      capturing = false;
    }
  }

  function cut(index) {
    const d = dialog, shot = openingShots[index];
    if (!shot) {
      const callback = d.cb;
      dialog = streetStill = null;
      callback();
      return;
    }
    d.shot = shot;
    d.index = index;
    d.i = Math.max(0, openingShots.slice(0,index+1).filter(s => s.text).length - 1);
    d.elapsed = d.fx = 0;
    d.times = schedule(shot.text, shot.delay ?? .26);
    d.shown = softMotion ? d.times.length : 0;
    d.readTime = Math.max((d.times.at(-1) || 0) + .32, (shot.fx?.at(-1)?.[0] || 0) + .16);
    $('cineJacket').hidden = shot.id !== 'cover';
    $('cineCaption').textContent = shot.text ? shot.who + '　' + shot.text :
      ({cover:'第一回　后半句话',walk:'沈砚踏入过早街',gust:'九张工钱凭据被风卷起',rise:'白纸站了起来'})[shot.id] || '';
    $('cineNext').textContent = shot.id === 'legs' ? 'E　交手 ◆' : 'E　继续 ◆';
    $('cineNext').hidden = !shot.text || d.shown < d.times.length;
    if (shot.id === 'start') readyStreet();
  }

  function tick(dt) {
    const d = dialog;
    if (mode !== 'dialog' || !d?.times || document.hidden) return;
    d.elapsed += dt;
    const previous = d.shown;
    while (d.shown < d.times.length && d.times[d.shown] <= d.elapsed) d.shown++;
    const shot = d.shot;
    if (!shot) {
      if (d.shown !== previous) d.field.textContent = d.text.slice(0,d.shown);
      return;
    }
    d.air += dt;
    while (d.fx < (shot.fx?.length || 0) && shot.fx[d.fx][0] <= d.elapsed) playCue(shot.fx[d.fx++][1]);
    if (shot.text && d.shown === d.times.length && d.shown !== previous) $('cineNext').hidden = false;
    if ((shot.duration && d.elapsed >= shot.duration) || (shot.text && d.auto && d.elapsed >= d.readTime + 1.57))
      cut(d.index+1);
  }

  function key(k) {
    if (mode === 'start') {
      const buttons = [...ov.querySelectorAll('nav [data-do]')];
      if (!buttons.length) return false;
      const current = buttons.findIndex(b => b.classList.contains('cineSelected'));
      if (['KeyW','KeyS','ArrowUp','ArrowDown'].includes(k)) {
        const j = (current + buttons.length + (k === 'KeyW' || k === 'ArrowUp' ? -1 : 1)) % buttons.length;
        buttons.forEach((b,i) => b.classList.toggle('cineSelected',i===j));
        buttons[j].focus({preventScroll:true});
        return true;
      }
      if (['Enter','KeyJ','KeyE','Space'].includes(k)) {
        handle((buttons.find(b => b === document.activeElement) || buttons[current]).dataset.do);
        return true;
      }
      return false;
    }
    if (!dialog?.shot || mode !== 'dialog') return false;
    if (k === 'KeyA') return action('cineAuto');
    if (k === 'KeyR') return action('cineAgain');
    return false;
  }

  function action(v) {
    const d = dialog;
    if (mode !== 'dialog' || !d?.times) return false;
    if (v === 'cinePage') {
      handle('next');
      return true;
    }
    if (v === 'skip') {
      streetStill = null;
      return false; // The adventure owns the callback and quest completion.
    }
    if (d.shot && v === 'cineAgain') {
      d.air = 0;
      cut(0);
      return true;
    }
    if (d.shot && v === 'cineAuto') {
      d.auto = !d.auto;
      $('cineAuto').setAttribute?.('aria-pressed',String(d.auto));
      $('cineAuto').textContent = d.auto ? '自动中　A' : '自动　A';
      return true;
    }
    if (v !== 'next') return false;
    if (d.shown < d.times.length) {
      d.shown = d.times.length;
      if (d.field) d.field.textContent = d.text;
      else {
        d.elapsed = Math.max(d.elapsed,.26);
        $('cineNext').hidden = false;
      }
      return true;
    }
    if (!d.shot) return false;
    cut(d.index+1);
    return true;
  }

  function paint() {
    if (capturing) return false;
    // NPC conversations use the parked adventure frame. Only the portrait and ink change.
    if (mode === 'dialog' && dialog?.field) {
      if (dialog.parked) return true;
      dialog.parked = true;
      return false;
    }
    const start = mode === 'start';
    if (!start && !(mode === 'dialog' && dialog?.shot)) return false;
    c.save();
    if (start) {
      c.scale(960/1672,540/941);
      riverScene(softMotion ? 0 : ambient);
    } else {
      c.scale(960/1600,540/900);
      firstLens.paint(dialog.shot,dialog.elapsed,softMotion ? 0 : dialog.air,dialog.shown);
    }
    c.restore();
    return true;
  }
  return { title, begin, line, action, tick, draw:paint, key };
})();
