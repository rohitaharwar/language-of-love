import {cpSync,readFileSync,writeFileSync,rmSync} from 'node:fs'
import {validate} from './src/model.js'
validate(JSON.parse(readFileSync('src/languageData.json')))
const ratio=Number(process.env.PIXEL_RATIO??2), play=process.env.AUTOPLAY??'true'
if(!(ratio>=1&&ratio<=3)||!['true','false'].includes(play)) throw Error('Check PIXEL_RATIO (1–3) and AUTOPLAY (true/false)')
rmSync('dist',{recursive:true,force:true})
cpSync('src','dist',{recursive:true})
writeFileSync('dist/settings.json',JSON.stringify({ratio,autoplay:play==='true'}))
