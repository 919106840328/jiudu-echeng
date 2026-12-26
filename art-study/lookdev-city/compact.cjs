// Optional distribution codec following tools/compress.cjs. This tool never
// resizes, crops or overwrites the source pictures or the adventure cache.
const {assets,digest}=require('./pack.cjs');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const sharp=require('sharp');
const output=path.join(__dirname,'out/webp');
async function compact(){
  fs.mkdirSync(output,{recursive:true});
  const checks={};
  let bytes=0,reduced=0;
  for(const [k,f] of Object.entries(assets)){
    if(!f.endsWith('.png'))continue;
    const buf=fs.readFileSync(path.resolve(__dirname,f)),info=await sharp(buf).metadata();
    const quality=info.hasAlpha?95:92;
    const encoded=await sharp(buf).webp({quality,alphaQuality:100,smartSubsample:true,effort:5}).toBuffer();
    const meta=await sharp(encoded).metadata();
    assert.equal(info.width,meta.width);assert.equal(info.height,meta.height);
    const alpha=im=>sharp(im).ensureAlpha().raw().toBuffer();
    const a=await alpha(buf),b=await alpha(encoded);
    let difference=0,weight=0;
    for(let i=0;i<a.length;i+=4){
      const w=a[i+3];
      assert.equal(w,b[i+3],k+' transparency');
      difference+=w*(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]));
      weight+=w;
    }
    const error=+(difference/(weight*3)).toFixed(3);
    if(error>5||encoded.length>=buf.length){console.log('Keeping original',k,error);continue}
    bytes+=buf.length;reduced+=encoded.length;
    checks[k]={source:digest(buf),web:digest(encoded),width:meta.width,height:meta.height,quality,error};
    fs.writeFileSync(path.join(output,k+'.webp'),encoded);
    console.log(k,buf.length,encoded.length,error);
  }
  fs.writeFileSync(path.join(output,'checks.json'),JSON.stringify(checks,null,2)+'\n');
  console.log('Full-resolution transparent WebP compatibility checked ·',Object.keys(checks).length,bytes,'→',reduced);
}
compact().catch(e=>{console.error(e.message);process.exitCode=1});
