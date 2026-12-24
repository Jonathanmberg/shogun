// The map in eight parts. Seven belong to a commander each. The eighth is the Shogun's.
// The middle of the map is the easy end. Everything grows harder with distance from it, inside a land as well.
import {state} from './state.js'
export const MIDDLE=[762,478]
// Every land is the ground nearest to its own seeds. order: how hard its commander is.
import {digGraves} from './pits.js'
export const lands=[
 {id:'plains',sin:'Greed',who:'Genzō',name:'The Plains',color:'#ff5f4d',seeds:[[580,301],[681,459],[613,490],[521,484],[674,553]],label:[628,354]},
 {id:'war',sin:'Wrath',who:'Isamu',name:'The Killing Fields',color:'#ffa336',seeds:[[873,414],[903,669],[826,788],[893,727],[737,640],[1067,767],[869,873],[1219,821],[1106,910],[776,520]],label:[929,788]},
 {id:'cedar',sin:'Envy',who:'Ren',name:'Aokigahara',color:'#74f5b4',seeds:[[874,119],[856,170],[955,143],[799,310],[858,363],[1086,214],[1098,286],[932,247]],label:[968,222]},
 {id:'blossom',sin:'Gluttony',who:'Daigo',name:'The Red Orchard',color:'#f0d489',seeds:[[1062,431],[1215,409],[1344,558],[1352,408],[1049,454],[1459,478],[1188,614]],label:[1200,525]},
 {id:'shore',sin:'Sloth',who:'Sōen',name:'Land of Ronin',color:'#b87cff',seeds:[[427,735],[574,918],[530,898],[691,925],[151,839],[39,728],[629,759]],label:[538,808]},
 {id:'snow',sin:'Lust',who:'Ayame',name:'Mount Yomi',color:'#6fb6ff',seeds:[[521,75],[399,102],[434,46],[667,102],[757,73],[444,182]],label:[566,137]},
 {id:'west',sin:'Pride',who:'Masanori',name:'The Far West',color:'#ff2638',seeds:[[294,287],[247,432],[391,529],[398,411],[100,606],[396,641],[203,558],[347,653]],label:[280,513]},
 {id:'shogun',sin:null,who:'The Shogun',name:'Imperial Lands',color:'#f1f4f5',seeds:[[1346,142],[1226,283],[1318,280],[1290,202],[1421,243],[1375,356],[1199,146]],label:[1298,246]}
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
 const far=Math.hypot(x-MIDDLE[0],z-MIDDLE[1]),calm=1-.9*Math.exp(-(((x-368)**2+(z-376)**2)/175**2))
 return Math.min(1.2,Math.max(0,Math.min(1,(far-115)/490)*calm+(landAt(x,z).id==='shogun'?.25:0)))
}
// New places inside the lands. They are added to the map before the world is built, so plants keep clear of them.
const K={village:26,shrine:13,massacre:15,camp:17}
export const wilds=[
 ['Nonaka','village',658,512],['Karasawa','village',512,396],['Sakaida','village',938,428],['Sugimori','village',968,356],['Kiso','village',854,242],['Hanada','village',1072,524],['Shiori','village',1168,656],['Isohama','village',642,770],['Shirane','village',566,194],['Okuyuki','village',558,78],
 ['Shrine of the Road','shrine',474,292],['Shrine of the Thousand','shrine',798,780],['Shrine of Masks','shrine',746,254],['Shrine of the Full Bowl','shrine',1158,348],['Shrine of the Tide','shrine',366,736],['Shrine of Lamps','shrine',654,90],['Shrine of the First Cut','shrine',302,480],
 ['The Dry Ford','massacre',580,526],['Koyata','massacre',790,528],['Black Houses','massacre',1034,314],['The Winter Store','massacre',1248,606],['Empty Nets','massacre',564,772],['Lantern Field','massacre',430,212],['The Quiet Row','massacre',514,624],
 ['Toll Camp','camp',504,582],['North War Camp','camp',954,584],['South War Camp','camp',1002,710],['Cedar Camp','camp',1090,338],['Granary Camp','camp',1260,484],['Shore Camp','camp',540,696],['Snow Camp','camp',644,200],
 ['South Post','camp',1234,344],['Ash Post','camp',1200,138],['West Post','camp',1180,244],['Banner Post','camp',1316,246]
].map(([name,kind,x,y])=>({name,kind,x,y,r:K[kind],icon:kind==='village'?'village':'site',wild:true,land:landAt(x,y).id}))
const plot=([name,land,x,y,r])=>({name,kind:'scene',land,x,y,r,icon:'site',wild:true})
// Two scenes only their commanders could have made (scenes.js).
export const scenes=[['The Low Cells','shore',480,844,18],['The Lamp Road','snow',613,77,27]].map(plot)
// Where the eight missions of the story happen (tales.js). Kept clear like the rest.
export const tellings=[['The Salt Gate','plains',714,417,24],['The Two Banners','war',856,560,34],['The Other Hat','cedar',1136,203,26],['The Long Table','blossom',1176,484,20],['The Low Pier','shore',650,806,16],['The White Road','snow',471,93,10],['The Last Village','west',426,450,31],['The Still Water','shogun',1328,199,14]].map(plot)
// The five islands nobody lived on (isles.js). name, land, x, y, r.
export const ISLES={master:['The Old Man’s Island','west',1382,708,15],witch:['The Island of Seven Flames','shore',20,816,13],ring:['The Nine Stones','cedar',1214,36,14],spring:['The Black Water','shore',402,838,12],bells:['The Three Bells','shore',766,886,14]}
const isles=Object.values(ISLES).map(([name,land,x,y,r])=>({name,kind:'isle',land,x,y,r,icon:'site',wild:true,isle:true}))
export const settle=map=>{for(const w of [...wilds,...scenes,...tellings,...isles])if(!map.site(w.name))map.sites.push(w);return digGraves(map,landAt)}
// The Sins fall in order. It is a Sin's turn once every one before him is dead; until then nothing tells you where he sits.
export const turn=sin=>{for(const l of lands){if(l.sin===sin)return true;if(l.sin&&!dead(l))return false}return true}
