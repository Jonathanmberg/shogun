// The pad layout as rows (action, button), for the pause screen and the Keybindings page. Read-only: the pad is not rebound.
import {padName} from './keys.js'
export function padRows(f){const p=a=>padName(a,f);return [
 ['Move',p('move')],['Camera',p('look')],['Cut',p('attack')],['Lunge','Hold '+p('attack')],['Guard breaker',p('attack')+', then hold it'],['Cut through',p('dash')+', then '+p('attack')],['Point, after a block',p('block')+' in time, then '+p('attack')],['Step back cut','Back and '+p('attack')+', mid-string'],['Block',p('block')+', just before the blow'],['Stance','Hold '+p('block')+', then '+p('attack')],
 ['Dash',p('dash')],['Sneak (on / off)',p('sneak')],['Dash cut',p('sneak')+' then '+p('attack')],['Finish him',p('finish')],['Kill from behind',p('sneak')+', then '+p('finish')],['A man on his knees',p('finish')+' kill, '+p('rift')+' humiliate or interrogate'],['Sword magic',p('magic')],['Choose sword magic','Hold '+p('magic')],
 ['Combat arts',p('tech1')+'  '+p('tech2')+'  '+p('tech3')+'  (d-pad)'],['Use item',p('item')+'  (hold: next item)'],['Talk and use',p('interact')],
 ['Change stance',p('stance')],['Hide your face',p('hide')],['Eagle eye',p('eagle')],['Map',p('map')],['Camera near or far',p('camera')],['Menu',p('menu')],['Pause',p('pause')],
 ['In menus',p('ok')+' choose · '+p('back')+' back · '+p('prev')+' '+p('next')+' tabs']]}
