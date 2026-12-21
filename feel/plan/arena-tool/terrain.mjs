import {map,info} from './map.mjs'
import fs from 'fs'
const A={greed:[871,538],wrath:[1225,935.5],envy:[1480,344],gluttony:[1556,551],sloth:[746,1181.25],lust:[632,51],pride:[148,791],shogun:[1788,150]}
const R=34,out={}
for(const [k,[x,z]] of Object.entries(A)){const h0=map.height(x,z),H=[],RD=[],ST=[];for(let j=-R;j<=R;j+=.5){const a=[],b=[],c=[];for(let i=-R;i<=R;i+=.5){a.push(+(map.height(x+i,z+j)).toFixed(2));b.push(+map.road(x+i,z+j).toFixed(2));c.push(map.stop(x+i,z+j))}H.push(a);RD.push(b);ST.push(c)}
 out[k]={x,z,h0,H,RD,ST,type:map.type(x,z)}}
fs.writeFileSync('terrain.json',JSON.stringify(out))
