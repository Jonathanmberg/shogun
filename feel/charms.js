// Three small circles in the top left corner: armor magic, sword magic, and the magic itself.
// Armor and sword show the color of the magic bound to them (an empty ring when nothing is bound).
// The third is there for Blood only: it fills like a clock as the power builds and glows when R is ready.
import {swordMagic,armorMagic,calls} from './state.js'
import {magics} from './data.js'
const box=document.createElement('div');box.id='charms'
box.innerHTML='<i class="armor"></i><i class="sword"></i><i class="power"></i>';document.body.append(box)
const [armor,sword,power]=box.children
let last=''
function paint(){
 requestAnimationFrame(paint)
 const f=window.feel?.fight,a=armorMagic(),s=swordMagic(),p=f?Math.max(0,Math.min(1,f.power||0)):0
 const key=a+'|'+s+'|'+p.toFixed(2);if(key===last)return;last=key
 const col=m=>m&&magics[m]?magics[m].color:''
 armor.style.setProperty('--c',col(a));armor.classList.toggle('on',!!col(a));armor.title=a?a+' (armor)':'No armor magic'
 sword.style.setProperty('--c',col(s));sword.classList.toggle('on',!!col(s));sword.title=s?s+' (sword)':'No sword magic'
 power.hidden=!calls();power.style.setProperty('--c',magics.Blood.color);power.style.setProperty('--f',(p*100).toFixed(1)+'%')
 power.classList.toggle('ready',p>=1);power.classList.toggle('on',calls());power.title='Blood '+Math.round(p*100)+'%'
}
paint()
