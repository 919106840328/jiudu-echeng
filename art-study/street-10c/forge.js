// Session-only switches. Reset the same encounter before comparing the two rulesets.
const forge=(()=>{
  let modern=true,fx=true,digits=true;
  const descriptions=['','拳手守着长凳，贴近试试第二拳后的抓摔。','棍手在后排起步。让半步，或把前排摔给他。','一个去抢凳，一个守在身后。先出手，或先换边。'];
  const names=['','拳到身前','一前一后','长凳归谁'];
  return {
    modern:()=>modern,digits:()=>digits,numbers(){digits=!digits},foley:()=>modern&&fx,layer:()=>fx,
    start:()=>Number(location.hash.match(/^#([123])$/)?.[1]||1),
    toggle(){modern=!modern},sound(){fx=!fx},names,descriptions,
    card(canvas,i){
      const ctx=canvas.getContext('2d'),im=images.street;
      const x=[0,.04,.38,.66][i];
      ctx.drawImage(im,x*im.width,im.height*.285,im.width*.29,im.height*.24,0,0,canvas.width,canvas.height);
    }
  };
})();
