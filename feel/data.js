// Names, numbers and text shared by the game and its menus.
export const branches=['Combat','Execution','Stealth','Survival','Hunting']
// tier 1–5 is the core line. side: needs that core tier. sealed: learned by ritual only.
const core={
 Combat:[['Timed Block','F stops a blow. It does not hurt him.'],['Perfect Counter','Just before a blow lands, F flashes blue. Press it then and you block and cut back. Soldiers die of it. Captains and bosses are wounded.'],['Return Cut','The first cut after a block deals one extra damage.'],['Between Blows','Block prompts last 12% longer, and more than that in the middle of a string.'],['Still Point','Prompts last 15% longer. Your perfect counter also hits the next enemy.']],
 Execution:[['Ground Execution','Q finishes an opened enemy for three Resolve. You open him from the chest up. Some who see it run.'],['Combat Execution','With full Resolve, Q finishes any ordinary enemy. Some are cut in two. More of them run.'],['Brutal Execution','An execution staggers everyone within four meters and covers them in his blood. Half of the soldiers who see it run.'],['Chain Execution','An execution carries on to one more enemy, and he comes apart too. The land hears of it.'],['Decapitation','You take their heads. Executions cost one Resolve less. Almost nobody who sees it stays.']],
 Stealth:[['Silent Kill','Click an unaware enemy from close by to kill without a sound.'],['Second Shadow','Chain two silent kills.'],['Third Shadow','Chain three silent kills.'],['Fourth Shadow','Chain four silent kills.'],['Fifth Shadow','Chain five silent kills.']],
 Survival:[['Hard Living','One more health.'],['Deep Breath','One more stamina mark.'],['Long Step','Dash two meters farther.'],['Light Step','Dashing costs a quarter less.'],['Twin Step','Dash again at once.']],
 Hunting:[['Eagle Eye','V shows people and enemies nearby for a few seconds.'],['Tracks','V also shows the way to the nearest camp or patrol.'],['Marked Target','An enemy you cut stays marked until the fight ends.'],['Known Routes','V shows which way each patrol is walking.'],['Through Walls','V reaches twice as far and works through roofs and trees.']]
}
const side={
 Combat:[[2,'Return the Knife','Blocked knives fly back at the thrower.'],[2,'Shoulder Break','Dash into a man and your shoulder drives him open, so Q can finish him. It needs six seconds to rest.'],[3,'Iron Wrist','Enemies you throw open stay open 40% longer.'],[3,'Flowing Cut','The third cut hits everyone close to you.'],[4,'Last Stand','Blocks give double Resolve while you have one health.'],[1,'High Stance','Your stance is ready a third faster, steps in farther and cuts harder.'],[1,'Reed Cutter','The crouching cut goes two meters farther and cuts deeper.'],[4,'Falling Sky','A full stance cut hits everyone in front of you and staggers those beside them.'],[5,'Second Reed','Click again after a crouching cut to cut back for free.']],
 Execution:[[1,'Chiburi','When you kill, the blood flies into the nearest man’s eyes. He is blind and open for two seconds. It needs ten seconds to rest.'],[2,'Cold Stare','More men run from an execution, and the trained ones run too.'],[3,'Borrowed Blade','After an execution, the victim’s sword flies into another enemy.'],[3,'Clean Hands','Executions restore one health.'],[4,'No Witnesses','Keep two Resolve after an execution.']],
 Stealth:[[1,'Soft Step','Enemies hear you from half as far.'],[2,'Straw Man','When someone starts to notice you while you sneak, your hat stays behind and he walks to it. Once a minute.'],[2,'Drag','Silent kills leave no body for others to find.'],[3,'Rope Walker','Walk quietly on planks and bridges.'],[4,'Multikill','Crouched near two or more enemies who have not seen you, Q holds time. A digit flashes over each head in turn. Type them back in that order and cut down every one you got right.']],
 Survival:[[1,'Field Dressing','Bandages work while you walk.'],[2,'Mountain Lungs','Snow and steep paths no longer slow you.'],[3,'Deep Pockets','Two more satchel rows.'],[4,'Second Wind','A close dodge returns its stamina.']],
 Hunting:[[1,'Forager','Find twice as many herbs.'],[2,'Read the Wind','Grass bends around hidden enemies.'],[3,'Trophy Hand','Captains drop binding metal more often.'],[4,'Known Habits','Read a captain’s weakness before the fight.']]
}
const sealed={
 Combat:['Unbroken Circle','One block throws every attacker around you off balance.','White Bell','Fear','Stand at the bell with one health and block seven blows.'],
 Execution:['Five Graves','An execution strikes up to three enemies.','Ruined Castle','Death','Lay five name tags before the empty armor.'],
 Stealth:['No Shadow','Stay hidden for four seconds after a silent kill.','Blind Reef','Darkness','Reach the dead lamp without being seen.'],
 Survival:['The Debt','Once between rests, stand up after a fatal blow.','Split Lantern','Curse','Let the second shadow strike you, then cut its cord.'],
 Hunting:['Borrowed Eyes','V lets you see through an enemy far away.','Puppet Isle','Possession','Wear the gatekeeper’s mask until the strings go slack.']
}
// Skill points each tier costs (round 3, Jonathan: three for the basic ones, up to ten for the best). Sealed skills are earned by their ritual.
export const COST=[0,3,4,5,7,10]
export const skills=branches.flatMap(b=>[
 ...core[b].map(([name,text],i)=>({name,text,branch:b,kind:'core',tier:i+1,cost:COST[i+1],needs:i?core[b][i-1][0]:null})),
 ...side[b].map(([tier,name,text])=>({name,text,branch:b,kind:'side',tier,cost:COST[tier],needs:core[b][tier-1][0]})),
 (([name,text,site,magic,rite])=>({name,text,branch:b,kind:'sealed',tier:6,needs:core[b][4][0],site,magic,rite}))(sealed[b])
])
export const skillOf=Object.fromEntries(skills.map(s=>[s.name,s]))
export const armors={
 Akatsuki:{tier:1,text:'Plain steel under a traveling robe. Your old company’s issue.'},
 Shinku:{tier:2,text:'Black lacquer and crimson bands. Worn by a man who cut prisoners loose.'},
 Tsukikage:{tier:3,text:'Black lacquer under a silver moon. Raised from a well.'},
 Shisha:{tier:4,text:'A black hood edged in violet. Wrapped in a missing burial cloth.'},
 Onikiri:{tier:5,text:'Black iron beaten from a bell that was meant to signal a massacre.'},
 'First Shogun':{tier:6,text:'White plates, white lacing and nobody inside. All seven armor magics at once.'}
}
export const swords={
 Akatsuki:{damage:1,text:'A plain sword that has been cleaned too often.',color:'#f4fbff'},
 Shinku:{damage:1.25,text:'Genzō’s blade. Your first cut after a block deals extra damage.',color:'#ff5f4d'},
 Tsukikage:{damage:2.05,text:'Ayame’s blade. A close dodge lengthens your next lunge.',color:'#6fb6ff'},
 Kurogane:{damage:1.7,text:'Daigo’s blade. The third cut breaks heavy guards.',color:'#f0d489'},
 Shisha:{damage:1.85,text:'Sōen’s blade. Stand still for a second and the next cut deals double.',color:'#b87cff'},
 Utsushi:{damage:1.55,text:'Ren’s blade. Alternating cuts build toward a broken guard.',color:'#74f5b4'},
 Raimei:{damage:1.4,text:'Isamu’s blade. Three timed blocks charge a sweeping counter.',color:'#ffa336'},
 Onikiri:{damage:2.3,text:'Masanori’s blade. A perfect defense lets the next cut pass any guard.',color:'#ff2638'},
 'First Shogun':{damage:2.6,text:'White steel with a little gold. The trait of every other blade and all seven sword powers.',color:'#ffffff'}
}
export const magics={
 Death:{color:'#b7c4c9',site:'Ruined Castle',armor:'Two fallen warriors rise beside you when you drop to one health.',sword:'Strike up to five enemies at once.'},
 Darkness:{color:'#5b6b8c',site:'Blind Reef',armor:'Standing still hides you completely.',sword:'Close any distance and cut one enemy down.'},
 Blood:{color:'#c23b3b',site:'Red Basin',armor:'At one health, drain three nearby enemies.',sword:'Fifteen seconds of bloodlust. Hits heal and deal double.'},
 Fear:{color:'#cfc9b0',site:'White Bell',armor:'Enemies close to you are slower to strike.',sword:'Everyone nearby runs.'},
 Curse:{color:'#8a5bb0',site:'Split Lantern',armor:'Survive one fatal blow between rests.',sword:'For fifteen seconds one enemy cannot block.'},
 Torment:{color:'#8f9a4a',site:'Briar Isle',armor:'Whoever wounds you is wounded.',sword:'Your next cut drains its target for fifteen seconds.'},
 Possession:{color:'#59a89a',site:'Puppet Isle',armor:'Enemies close to death turn on each other.',sword:'Everyone you strike fights for you for fifteen seconds.'}
}
export const items={
 'Linen Bandage':{text:'Restores one health. Being hit stops it.',use:'heal',price:12},
 'Bitter Root':{text:'Full stamina at once. Tastes like regret.',use:'root',price:9},
 'Ash Powder':{text:'Blinds everyone close to you for two seconds.',use:'ash',price:15},
 'Prayer Tag':{text:'Your next three cuts can hurt ghosts at any moment.',use:'tag',price:18},
 'Rice Ball':{text:'Restores one health outside combat. Also a decent apology.',use:'rice',price:5},
 'Whetstone':{text:'The next ten cuts deal half as much damage again.',use:'stone',price:14},
 'Sake':{text:'Pays a ferryman when you have no coins. Leave it at a grave in Hinata.',price:10},
 'Straw Hat':{text:'Guards need longer to notice you. Lost when you are hit.',use:'hat',price:8},
 'Old Name Tag':{text:'Belonged to a soldier of the Ruined Castle. He still answers to it.',keep:true},
 'Binding Cord':{text:'Two of these bind a pair at the Cold Anvil.',keep:true,price:60},
 'Star Iron':{text:'Fell from the sky. Too cold to hold for long. Tempers a sword.',keep:true,price:90},
 'Lacquer Plate':{text:'A plate from a captain’s chest. Plates an armor.',keep:true,price:80},
 'Village Token':{text:'Proof that somebody vouched for you. Use it inside a village to gain its trust.',use:'token'},
 'Horse Bell':{text:'A small brass bell from the battlefield.',keep:true},
 'Box of Bones':{text:'Light. He was not a large man. Do not dash with it.',keep:true},
 'Warm Heart':{text:'It has not stopped. For the black rock.',keep:true},
 'Loose Jaw':{text:'It still tries to say its name. For the black rock.',keep:true},
 'Black Wick':{text:'Burns, and the room gets darker. For the black rock.',keep:true},
 'Cut Tongue':{text:'Cold. It moves when somebody lies. For the black rock.',keep:true},
 'Nailed Doll':{text:'Seven nails. The face is a woman’s. For the black rock.',keep:true},
 'Wet Rope':{text:'It never dries. Something chewed through it. For the black rock.',keep:true},
 'Cut Face':{text:'The inside is the right size for you. For the black rock.',keep:true}
}
// What each magic wants carried to the black rock, and the only way to get it.
export const offerings={
 Blood:{item:'Warm Heart',how:'From a living captain. Beat him without being touched once.',where:'Captains hold the camps and roads.'},
 Death:{item:'Loose Jaw',how:'From a Hollow Captain. Kill it in the small hours, when the villages sleep.',where:'One stands in the Ruined Castle.'},
 Darkness:{item:'Black Wick',how:'From a masked one that never saw you.',where:'They gather at Snowfield Pass.'},
 Fear:{item:'Cut Tongue',how:'From a mourner, silenced within eight seconds.',where:'One weeps at Snowfield Pass.'},
 Curse:{item:'Nailed Doll',how:'Inside a puppet. End it with one heavy cut or it breaks.',where:'They walk on Kanzan Range.'},
 Torment:{item:'Wet Rope',how:'From a drowned one that had its hands on you.',where:'They come up where the water is still.'},
 Possession:{item:'Cut Face',how:'From a Hatamoto. Only an execution leaves it whole.',where:'They guard the fortress and the last road.'}
}
export const pairs=[
 {sword:'Blood',armor:'Curse',text:'Surviving the fatal blow starts bloodlust.'},
 {sword:'Possession',armor:'Death',text:'The risen stay ten seconds longer.'},
 {sword:'Darkness',armor:'Fear',text:'Striking from shadow scatters everyone who saw it.'},
 {sword:'Torment',armor:'Blood',text:'Health drained by Torment returns to you.'}
]
