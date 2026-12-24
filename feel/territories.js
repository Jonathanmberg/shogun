// The map in eight parts. Seven belong to a commander each. The eighth is the Shogun's.
// The middle of the map is the easy end. Everything grows harder with distance from it, inside a land as well.
import {state} from './state.js'
export const MIDDLE=[886,556]
// Every land is the ground nearest to its own seeds. order: how hard its commander is.
import {digGraves} from './pits.js'
export const lands=[
 {id:'plains',sin:'Greed',who:'Genzō',name:'The Plains',color:'#ff5f4d',seeds:[[681,352],[787,543],[719,574],[619,565],[780,637]],label:[729,423]},
 {id:'war',sin:'Wrath',who:'Isamu',name:'The Killing Fields',color:'#ffa336',seeds:[[1018,491],[1057,783],[966,921],[1045,851],[855,752],[1245,899],[1016,1021],[1429,963],[1294,1066],[904,604]],label:[1086,919]},
 {id:'cedar',sin:'Envy',who:'Ren',name:'Aokigahara',color:'#74f5b4',seeds:[[1021,139],[1001,201],[1117,167],[932,363],[1000,431],[1275,254],[1290,326],[1082,295]],label:[1127,265]},
 {id:'blossom',sin:'Gluttony',who:'Daigo',name:'The Red Orchard',color:'#f0d489',seeds:[[1237,511],[1410,483],[1572,654],[1580,477],[1225,537],[1704,559],[1386,726]],label:[1393,616]},
 {id:'shore',sin:'Sloth',who:'Sōen',name:'Land of Ronin',color:'#b87cff',seeds:[[501,861],[668,1066],[624,1046],[807,1077],[176,982],[47,852],[735,899]],label:[630,946]},
 {id:'snow',sin:'Lust',who:'Ayame',name:'Mount Yomi',color:'#6fb6ff',seeds:[[613,89],[482,119],[526,60],[762,117],[885,85],[523,213]],label:[660,160]},
 {id:'west',sin:'Pride',who:'Masanori',name:'The Far West',color:'#ff2638',seeds:[[350,337],[291,506],[467,621],[489,480],[118,710],[466,749],[237,654],[407,765]],label:[330,598]},
 {id:'shogun',sin:null,who:'The Shogun',name:'Imperial Lands',color:'#f1f4f5',seeds:[[1570,176],[1432,331],[1541,321],[1514,236],[1660,285],[1608,416],[1403,172]],label:[1522,280]}
]
export const landOf=id=>lands.find(l=>l.id===id)
export function landAt(x,z){
 const X=x+16*Math.sin(z*.021)+9*Math.sin(z*.057+x*.02),Z=z+16*Math.sin(x*.019)+9*Math.sin(x*.05);let best=null,d=1e9
 for(const l of lands)for(const [a,b] of l.seeds){const q=(a-X)**2+(b-Z)**2;if(q<d){d=q;best=l}}
 return best
}
export const dead=l=>!!l?.sin&&!!state.flags['sin:'+l.sin]
// 0 in the middle, 1 at the far ends. The ground he was buried in is the one calm place out west.
export function danger(x,z){
 const far=Math.hypot(x-MIDDLE[0],z-MIDDLE[1]),calm=1-.9*Math.exp(-(((x-440)**2+(z-440)**2)/205**2))
 return Math.min(1.2,Math.max(0,Math.min(1,(far-135)/573)*calm+(landAt(x,z).id==='shogun'?.25:0)))
}
// New places inside the lands. They are added to the map before the world is built, so plants keep clear of them.
const K={village:26,shrine:13,massacre:15,camp:17}
export const wilds=[
 ['Nonaka','village',764,596],['Karasawa','village',612,468],['Sakaida','village',1084,506],['Sugimori','village',1114,434],['Kiso','village',998,284],['Hanada','village',1258,612],['Shiori','village',1366,768],['Isohama','village',748,910],['Shirane','village',662,228],['Okuyuki','village',650,92],
 ['Shrine of the Road','shrine',556,342],['Shrine of the Thousand','shrine',934,914],['Shrine of Masks','shrine',872,298],['Shrine of the Full Bowl','shrine',1352,408],['Shrine of the Tide','shrine',428,862],['Shrine of Lamps','shrine',746,104],['Shrine of the First Cut','shrine',356,562],
 ['The Dry Ford','massacre',678,612],['Koyata','massacre',918,612],['Black Houses','massacre',1198,378],['The Winter Store','massacre',1462,710],['Empty Nets','massacre',660,908],['Lantern Field','massacre',504,248],['The Quiet Row','massacre',602,730],
 ['Toll Camp','camp',592,682],['North War Camp','camp',1118,680],['South War Camp','camp',1172,830],['Cedar Camp','camp',1272,398],['Granary Camp','camp',1472,568],['Shore Camp','camp',632,818],['Snow Camp','camp',752,234],
 ['South Post','camp',1442,402],['Ash Post','camp',1404,164],['West Post','camp',1372,284],['Banner Post','camp',1540,280]
].map(([name,kind,x,y])=>({name,kind,x,y,r:K[kind],icon:kind==='village'?'village':'site',wild:true,land:landAt(x,y).id}))
const plot=([name,land,x,y,r])=>({name,kind:'scene',land,x,y,r,icon:'site',wild:true})
// Two scenes only their commanders could have made (scenes.js).
export const scenes=[['The Low Cells','shore',562,986,18],['The Lamp Road','snow',705,91,27]].map(plot)
// Where the eight missions of the story happen (tales.js). Kept clear like the rest.
export const tellings=[['The Salt Gate','plains',814,489,24],['The Two Banners','war',1002,638,34],['The Other Hat','cedar',1328,243,26],['The Long Table','blossom',1362,572,20],['The Low Pier','shore',756,946,16],['The White Road','snow',563,107,10],['The Last Village','west',526,522,31],['The Still Water','shogun',1552,233,14]].map(plot)
// The five islands nobody lived on (isles.js). name, land, x, y, r.
export const ISLES={master:['The Old Man’s Island','west',1616,830,15],witch:['The Island of Seven Flames','shore',24,956,13],ring:['The Nine Stones','cedar',1420,44,14],spring:['The Black Water','shore',470,982,12],bells:['The Three Bells','shore',896,1036,14]}
const isles=Object.values(ISLES).map(([name,land,x,y,r])=>({name,kind:'isle',land,x,y,r,icon:'site',wild:true,isle:true}))
export const settle=map=>{for(const w of [...wilds,...scenes,...tellings,...isles])if(!map.site(w.name))map.sites.push(w);return digGraves(map,landAt)}
// The Sins fall in order. It is a Sin's turn once every one before him is dead; until then nothing tells you where he sits.
export const turn=sin=>{for(const l of lands){if(l.sin===sin)return true;if(l.sin&&!dead(l))return false}return true}
