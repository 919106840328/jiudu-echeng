// Optional handoff illustrations. Encode full-resolution browser captures,
// unchanged in content, to avoid adding large duplicate PNGs to the repo.
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
const shots={street:'01-street',sprint:'sprint-bag',river:'journey-pier',meal:'journey-eat',comic:'comic-ink',
  level:'level-arrow',vendor:'market-vendor',veil:'fixed-combat',
  hero:'hero-ink',map:'journey-map',pin:'journey-pin',duel:'fight-elite',shop:'doors-open',night:'fight-intro'};
async function album(){
  const output=path.join(__dirname,'screens');
  fs.mkdirSync(output,{recursive:true});
  let bytes=0;
  for(const [k,shot] of Object.entries(shots)){
    const image=sharp(path.join(__dirname,'out','browser',shot+'.png'));
    const meta=await image.metadata();
    if(meta.width!==1440||meta.height!==810)throw Error('Capture at 1440 by 810: '+shot);
    const data=await image.webp({quality:92,smartSubsample:true,effort:5}).toBuffer();
    fs.writeFileSync(path.join(output,k+'.webp'),data);
    bytes+=data.length;
  }
  console.log('Album',Object.keys(shots).length,bytes);
}
album().catch(e=>{console.error(e.message);process.exitCode=1});
