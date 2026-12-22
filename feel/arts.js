// The five combat arts: what they are called, what they do, where they are learned. No game code here, so anything may import it.
import {FORMS,ORDER} from './forms.js'
import {state,has} from './state.js'
export const EYENAME='Mangekyō Sharingan'
// The five arts, in the order they are learned. The Rift is always the last.
export const RIFT='The Rift',RIFT_REST=30
export const ARTS=[...ORDER,EYENAME,RIFT],owned=n=>n===RIFT?!!state.flags.rift:has(n)
export const ABOUT={...Object.fromEntries(Object.entries(FORMS).map(([n,q])=>[n,q.text])),
 [EYENAME]:'The world turns red. For five seconds everyone else moves in slow time and you do not. Every click cuts the same man again until he falls, then takes you to the next. The execution meter fills three times as fast. Rests ninety seconds.',
 [RIFT]:'You raise the blade and cut a rift in the void. Everyone near is dragged in, and nothing that goes in comes out. A blow or a dash while you raise it breaks it off. Rests thirty seconds.'}
