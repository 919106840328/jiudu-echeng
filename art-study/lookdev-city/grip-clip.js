// Tail of the private replay engine constructed by pack.cjs. The only shared
// objects are source images. No live combatant, controller, drop or award crosses.
sound=false;
hud=()=>{c.save();reviewCamera21();sparks21();debrisA2();c.restore()};
return function paintGrip(canvas,n,reduce){
  softMotion=reduce;
  if(!lab.review||n<lab.frame)startReview21('stick');
  while(lab.frame<n&&lab.state==='play')demoStep21();
  draw();
  const p=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  p.save();
  p.drawImage(cv,0,0,cv.width,cv.height,0,0,w,h);
  const ink=p.createLinearGradient(0,0,0,70);
  ink.addColorStop(0,'#061b1ce6');ink.addColorStop(1,'#071b1a00');
  p.fillStyle=ink;p.fillRect(0,0,w,70);
  p.fillStyle='#ffe6ad';p.font='bold 24px '+menuFont;p.textBaseline='middle';
  p.fillText(title21(),18,27);
  p.fillStyle='#ffefd0';p.textAlign='right';
  p.fillText(n<15?'轻按 L':n<51?'方向拖行':n<125?'J × 3':n<179?'W + K':'靠近 J',w-18,27);
  p.fillStyle='#92efcf';p.fillRect(0,h-5,(n+1)*w/(end21+1),5);
  p.restore();
};
