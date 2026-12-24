// Small circles in the top left corner: one for every magic you have, in its own color, in the order the black rock gave them (heads.js).
import {state} from './state.js'
import {magics} from './data.js'
const box=document.createElement('div');box.id='charms';document.body.append(box)
let last=null
function paint(){
 requestAnimationFrame(paint)
 const l=(state.rites||[]).filter(m=>magics[m]),key=l.join();if(key===last)return;last=key
 box.replaceChildren(...l.map(m=>{const i=document.createElement('i');i.className='on';i.style.setProperty('--c',magics[m].color);i.title=m;return i}))
}
paint()
