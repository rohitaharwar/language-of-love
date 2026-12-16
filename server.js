import {createServer} from 'node:http'
import {stat} from 'node:fs/promises'
import {createReadStream} from 'node:fs'
import {extname} from 'node:path'
const types={'.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.mp4':'video/mp4','.webm':'video/webm'}
createServer(async(req,res)=>{
  const name=req.url.split('?')[0].slice(1)||'index.html'
  try{
    if(!/^[\w-]+\.(html|js|css|json|mp4|webm)$/.test(name))throw Error()
    const path='dist/'+name,{size}=await stat(path)
    const range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/)
    const start=range?Number(range[1]):0,end=range?.[2]?Math.min(size-1,Number(range[2])):size-1
    if(start>end)return res.writeHead(416,{'Content-Range':'bytes */'+size}).end()
    const headers={'Content-Type':types[extname(name)],'Accept-Ranges':'bytes','Content-Length':end-start+1}
    if(range)headers['Content-Range']='bytes '+start+'-'+end+'/'+size
    res.writeHead(range?206:200,headers)
    if(req.method==='HEAD')return res.end()
    createReadStream(path,{start,end}).on('error',()=>res.destroy()).pipe(res)
  }catch{res.writeHead(404).end('File unavailable')}
}).listen(Number(process.env.PORT||5173),'127.0.0.1',()=>console.log('Open http://127.0.0.1:'+(process.env.PORT||5173)))
