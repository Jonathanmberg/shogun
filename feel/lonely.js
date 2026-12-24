// Ground that is taken before anything else looks for a place: the last village and the way in to three other missions (tales.js),
// the hidden bosses (hidden.js), the heads of the four clans
// (clans.js) and the ring of a hundred men (more.js). Found once on the finished map with every road and every hand-made
// place on it: level, and as far from roads, houses and each other as their land allows. Bake a new map, search again.
export const HIDES={bell:[566,580],chain:[450,920],head:[1228,156],snow:[388,170],paper:[1352,660],sword:[1460,858],lone:[1664,364],eyes:[272,364]}
export const SEATS={Crow:[1228,906],Ox:[826,218],Fox:[1312,166],Eel:[330,970]}
export const RING=[676,474]
const TAKEN=[[526,522,33],[756,946,17],[563,107,11],[1552,233,16],...Object.values(HIDES).map(p=>[...p,15]),...Object.values(SEATS).map(p=>[...p,14]),[...RING,15]]
// Is a circle of R meters clear of all of them?
export const spared=(x,z,R)=>TAKEN.every(([a,b,r])=>Math.hypot(a-x,b-z)>r+R+7)
