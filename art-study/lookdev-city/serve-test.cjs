// Optional route and byte-for-byte check, bound to an ephemeral loopback port.
const assert=require('node:assert/strict'),fs=require('node:fs'),{once}=require('node:events');
const {listen,entry,paths}=require('./serve.cjs');
async function check(){
  const app=listen(0);
  try{
    await once(app,'listening');
    const host='http://127.0.0.1:'+app.address().port;
    const landing=await fetch(host+'/');
    assert.equal(landing.url,host+entry);
    assert((await landing.text()).includes('街头百味'));
    for(const [url,file] of paths){
      const res=await fetch(host+url+'?play');
      assert.equal(res.status,200,url);
      assert(res.headers.get('content-type'));
      assert(Buffer.from(await res.arrayBuffer()).equals(fs.readFileSync(file)),url);
    }
    assert.equal((await fetch(host+'/art-study/lookdev-city/README.md')).status,404);
    assert.equal((await fetch(host+'/index.html')).status,404);
    assert.equal((await fetch(host+entry,{method:'POST'})).status,405);
    console.log('OK ·',paths.size,'allowlisted resources, entry, redirect and local-only trial');
  }finally{app.closeAllConnections();app.close()}
}
check().catch(err=>{console.error(err.message);process.exitCode=1});
