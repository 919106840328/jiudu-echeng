// Short, original one-shots made from the same oscillators and filtered air as the street SFX.
function flaskSound(event,form=0){
  const second=form===2;
  if(!sound||!ac||ac.state==='closed')return;
  const tap=(a,b,len,amp,at=0,t='sine')=>tone(a,len,t,amp,b,at);
  if(event==='draw'){
    noiseLayer(.135,2350,.061,0,'bandpass');
    noiseLayer(.145,second?670:890,.065,.074,'bandpass');
    tap(134,68,.087,second?.069:.04,.057);
    tap(540,395,.054,.036,.051,'triangle');
  }else if(event==='lift'){
    // One continuous lift from the sash. Sleeve, then wine rolling inside the shell.
    noiseLayer(second?.21:.132,form===1?1870:1370,second?.075:.047,.003,'bandpass');
    tap(231,391,.059,.061,.018);tap(397,252,.08,.044,.056);
    if(form===1)tap(481,321,.078,.052,.093);
  }else if(event==='gulp'){
    for(const [at,lo,hi,v] of [[0,177,352,.115],[.076,231,503,.089],[.127,277,640,.051]]){
      if(second){tap(lo*.59,hi*.65,.077,v*.67,at);tap(hi*.62,lo*.46,.087,v*.62,at+.042)}
      tap(lo,hi,.047,v,at);tap(hi,lo*.72,.068,v*.73,at+.039);
      noiseLayer(.068,930,.074,at+.012,'bandpass');
    }
    noiseLayer(.23,1650,.047,.19,'bandpass');
  }else if(event==='tie'){
    const land=form===1?.067:.016;
    tap(second?112:128,57,.111,second?.097:.052,land);
    noiseLayer(.15,480,.076,land,'bandpass');
    tap(257,118,.068,.084,0,'triangle');noiseLayer(.12,1170,.038,.027);
    tap(1055,994,.096,.018,.05);
  }else if(event==='full'){
    noiseLayer(.178,1670,.05,.025,'bandpass');
    tap(286,602,.11,.065);tap(438,872,.09,.052,.053);tap(1055,1089,.37,.079,.115);tap(2278,2210,.31,.016,.119);
  }else if(event==='drop'){
    tap(421,866,.085,.041,.057);
  }else{
    tap(269,113,.068,.049,0,'triangle');noiseLayer(.058,910,.048,0);
  }
}
