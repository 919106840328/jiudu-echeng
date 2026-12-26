// One command from a clean checkout. Only serve the assets of this build.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {files}=require('./pack.cjs');
const entry='/art-study/lookdev-city/play.html';
const base=new URL('http://127.0.0.1'+entry);
const paths=new Map(files.map(name=>[new URL(name,base).pathname,path.resolve(__dirname,name)]));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8','.png':'image/png','.webp':'image/webp'};
function serve(req,res){
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{Allow:'GET, HEAD'});res.end();return}
  const url=req.url.split('?')[0];
  if(url==='/'){res.writeHead(302,{Location:entry});res.end();return}
  if(url==='/favicon.ico'){res.writeHead(204);res.end();return}
  const file=paths.get(url);
  if(!file){res.writeHead(404);res.end('Not in the street trial');return}
  fs.stat(file,(err,stats)=>{
    if(err||!stats.isFile()){res.writeHead(404);res.end();return}
    res.writeHead(200,{'Content-Type':types[path.extname(file)],'Content-Length':stats.size,
      'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
    if(req.method==='HEAD'){res.end();return}
    fs.createReadStream(file).on('error',()=>res.destroy()).pipe(res);
  });
}
function listen(port=Number(process.env.PORT||8789)){
  const server=http.createServer(serve);
  return server.listen(port,'127.0.0.1',()=>{
    console.log('街头百味 · http://127.0.0.1:'+server.address().port+entry);
  });
}
module.exports={listen,entry,paths};
if(require.main===module)listen();
