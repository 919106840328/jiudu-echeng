// Silk, lacquer, bamboo and patinated brass. Actors keep their costume in
// every pose, including lean, rescue, grab, stagger and the landing drawing.
const outfit10=(()=>{
  const cards=new Map();
  const clothes={
    boxer:{low:[16,22,29],high:[107,146,140],belt:[186,68,34],mask:[218,165,86]},
    heavy:{low:[30,15,19],high:[181,63,41],belt:[212,148,61],mask:[96,115,113]},
    runner:{low:[30,19,32],high:[170,54,48],belt:[203,146,71],mask:[237,185,122]},
    leg:{low:[11,29,36],high:[65,128,133],belt:[148,193,175],mask:[232,232,211]},
    pole:{low:[24,19,25],high:[118,72,45],belt:[166,118,68],mask:[195,132,53]}
  };
  function render(f,sheet,i,rect){
    if(!f||f===player||f.boss||f.rank==='elite'||f.spar||f.schoolDummy||typeof CanvasRenderingContext2D==='undefined')return null;
    const r=f.role10||({stick:'pole',shade:'leg',paper:'boxer'})[f.kind],base=clothes[r];
    if(!base||!['masks','duel','receivers','hurt23','drag23','hero','boxing','motion'].includes(sheet))return null;
    if(!rect&&!['masks','duel'].includes(sheet)&&!['runner','leg','heavy'].includes(r))return null;
    const k=r+sheet+(rect?'@'+rect[0]+'_'+rect[1]:i);
    if(cards.has(k))return cards.get(k);
    const [l,t,right,bottom,center]=rect||rects[sheet][i],w=right-l,h=bottom-t;
    const tile=document.createElement('canvas');tile.width=w;tile.height=h;
    const g=tile.getContext('2d');g.drawImage(images[sheet],l,t,w,h,0,0,w,h);
    const fox=r==='boxer'||r==='heavy',bird=r==='leg'||r==='runner',hat=r==='pole',armor=r==='heavy';
    let img;
    try{img=g.getImageData(0,0,w,h)}catch(err){
      if(err.name!=='SecurityError')throw err;
      // Loose file debug build. The self-contained edition always uses the pigments below.
      g.clearRect(0,0,w,h);g.filter='saturate(.71) hue-rotate('+({boxer:-39,heavy:122,runner:164,leg:-6,pole:15}[r])+'deg)';
      g.drawImage(images[sheet],l,t,w,h,0,0,w,h);g.filter='none';
    }
    if(img){
      const a=img.data;
      for(let j=0;j<a.length;j+=4){
        if(a[j+3]<12)continue;
        const R=a[j],G=a[j+1],B=a[j+2],L=.27*R+.6*G+.13*B;
        const cold=G-R>17&&B>=G-16,blue=B>R+5&&B>=G+3;
        let pigment,shade=1,baseTone=0;
        if((fox&&blue)||(bird&&cold)||hat&&R>G+7&&B>=G-4&&R<158){
          const level=Math.max(0,Math.min(1,(L-(fox?22:16))/(fox?85:157)));
          for(let u=0;u<3;u++)a[j+u]=base.low[u]*(1-level)+base.high[u]*level+Math.max(0,L-139)*.75;
          continue;
        }
        if(fox&&cold||hat&&R>G+29&&B<G-21&&R<199){
          pigment=base.belt;shade=(L+9)/147;
        }else if((fox||bird)&&L>137&&Math.abs(R-G)<30&&Math.abs(R-B)<35&&Math.abs(G-B)<35){
          pigment=base.mask;shade=(L-74)/155;baseTone=4;
        }else if(fox&&R-G>48&&R-B>13&&G<=B+3){
          pigment=armor?[248,166,60]:[78,37,20];shade=(L+30)/125;
        }else if(bird&&R>G+4&&G>B+19&&B<170){
          pigment=base.belt;shade=L/179;
        }
        if(pigment)for(let u=0;u<3;u++)a[j+u]=Math.max(5,pigment[u]*shade+baseTone);
      }
      g.putImageData(img,0,0);
    }
    // Brocade trim lies on the moving sleeve or hip, never in HUD coordinates.
    if(sheet==='masks'&&i%4<3){
      g.save();g.translate(center-l,h+6);g.lineJoin='round';g.lineCap='round';
      const line=(col,width,...pts)=>{g.beginPath();g.moveTo(pts[0],pts[1]);for(let j=2;j<pts.length;j+=2)g.lineTo(pts[j],pts[j+1]);g.strokeStyle=col;g.lineWidth=width;g.stroke()};
      const dot=(x,y,k,color)=>{g.fillStyle=color;g.beginPath();g.arc(x,y,k,0,Math.PI*2);g.fill()};
      const gold='#f6ca78',dark='#291a1f',rust='#a72f1d',paper='#ffe2a7';
      function knot(x,y,k,tilt){
        g.save();g.translate(x,y);g.rotate(tilt);g.scale(k,k);
        line(dark,5,0,-5,6,1,0,7,-6,1,0,-5);line(gold,2.2,0,-5,6,1,0,7,-6,1,0,-5);
        line('#58211a',5,0,8,-4,24);line('#d84f26',3,0,8,-4,24);
        line(rust,3,1,10,1,23);dot(0,10,3,gold);dot(0,1,2,'#70a297');g.restore();
      }
      function cloud(x,y,rot){
        g.save();g.translate(x,y);g.rotate(rot);g.lineWidth=1.6;g.strokeStyle=gold;
        g.beginPath();g.moveTo(-10,3);g.quadraticCurveTo(-3,3,-4,-6);g.bezierCurveTo(5,-18,14,0,2,0);g.quadraticCurveTo(-3,-4,3,-5);g.stroke();
        dot(-8,-4,1.35,paper);g.restore();
      }
      const q=i%4;
      if(fox){
        const [x,y,r]=[[30,-217,.07],[52,-209,.17],[34,-210,-.06]][q];
        // Painted brows and lacquer ridges follow the angle of the mask.
        g.save();g.translate(x,y);g.rotate(r);
        g.globalCompositeOperation='source-atop';
        line(dark,4,-8,-7,0,-3,9,3,14,3);
        line(armor?gold:paper,2.4,-10,-10,1,-6,12,-1);
        line(dark,2,-7,0,-2,6,6,11);
        line(armor?gold:rust,2,-12,3,-4,10,2,12);
        dot(-9,-14,2.1,paper);g.restore();
        const [kx,ky,kr]=[[-1,-131,.17],[-1,-121,.66],[-5,-131,.28]][q];
        if(armor){
          g.save();g.translate(kx,ky);g.rotate(kr);
          for(let z=-1;z<=1;z++){
            const x=z*13;line(dark,12,x,3,x-2,20);line('#a06d3b',8,x,4,x-2,19);
            line('#51332a',5,x,5,x-2,17);dot(x,5,1.8,gold);dot(x-2,18,1.6,gold);
          }g.restore();
        }else knot(kx,ky,1.19,kr);
        if(!q)cloud(-21,-166,-.4);
      }
      if(hat){
        const [x,y,t]=[[-27,-245,.09],[2,-228,-.31],[-12,-222,-.1]][q];
        g.save();g.translate(x,y);g.rotate(t);g.globalCompositeOperation='source-atop';
        line('#4c2419',6,0,0,24,-5,53,-6,88,-4);line(rust,3,0,-1,24,-6,53,-7,88,-5);
        line(gold,1.3,0,-3,24,-8,53,-9,88,-7);g.restore();
        if(!q){knot(-13,-141,1.38,-.08);cloud(22,-95,.55)}
      }
      if(bird){
        if(!q){knot(8,-145,1.16,.16);cloud(-22,-105,.13);cloud(-39,-157,1.36)}
        else knot(-10,-120,.91,.6);
      }
      g.restore();
    }
    cards.set(k,tile);return tile;
  }
  return {actor:null,render};
})();
