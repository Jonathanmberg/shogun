// Names, numbers and text shared by the game and its menus.
export const branches=['Combat','Execution','Stealth','Survival','Hunting']
// tier 1–5 is the core line. side: needs that core tier. sealed: learned by ritual only.
const core={
 Combat:[['Timed Block','F stops a blow. It does not hurt him.'],['Perfect Counter','Just before a blow lands, F flashes blue. Press it then and you block and cut back. Soldiers die of it. Captains and bosses are wounded.'],['Return Cut','Your first cut after a block goes half as deep again.'],['Between Blows','Block prompts last 8% longer, and more than that in the middle of a string.'],['Still Point','Prompts last 8% longer. Your perfect counter also hits the next enemy.']],
 Execution:[['Ground Execution','Q needs one kill less. You open him from the chest up. Some who see it run.'],['Combat Execution','Q needs one kill less again. Some are cut in two. More of them run.'],['Brutal Execution','An execution staggers everyone within four meters and covers them in his blood. Half of the soldiers who see it run.'],['Chain Execution','An execution carries on to one more enemy, and he comes apart too. The land hears of it.'],['Decapitation','You take their heads, and Q needs one kill less again. Almost nobody who sees it stays.']],
 Stealth:[['Silent Kill','Click an unaware enemy from close by to kill without a sound.'],['Second Shadow','Chain two silent kills.'],['Third Shadow','Chain three silent kills.'],['Fourth Shadow','Chain four silent kills.'],['Fifth Shadow','Chain five silent kills.']],
 Survival:[['Hard Living','One more health.'],['Deep Breath','One more stamina mark.'],['Long Step','Dash two meters farther.'],['Light Step','Dashing costs a quarter less.'],['Twin Step','Dash again at once.']],
 Hunting:[['Eagle Eye','V shows people and enemies nearby for a few seconds.'],['Tracks','V also shows the way to the nearest camp or patrol.'],['Marked Target','An enemy you cut stays marked until the fight ends.'],['Known Routes','V shows which way each patrol is walking.'],['Through Walls','V reaches twice as far and works through roofs and trees.']]
}
const side={
 Combat:[[2,'Return the Knife','Blocked knives fly back at the thrower.'],[2,'Shoulder Break','Dash into a man and your shoulder drives him open. It needs six seconds to rest.'],[3,'Iron Wrist','Enemies you throw open stay open 40% longer.'],[3,'Last Stand','With one health left, every man you kill counts twice toward Q.'],[4,'Flowing Cut','Your fourth cut goes all the way round you. And when your blade is lit, it counts double for everyone it reaches, not only for one man.',{sins:3}],[1,'High Stance','The cut of your stance is ready a third sooner, steps in farther and cuts harder.'],[1,'Reed Cutter','The dash cut goes two meters farther and cuts deeper.'],[4,'Falling Sky','The straight cut of your stance hits everyone in front of you and staggers those beside them.'],[5,'Second Reed','Cut again right after a dash cut and you go back through them for free.'],[5,'Red Thread','Kill a man and the next one is marked. One click and you are through him, then through the next. They stand where they stood until you stop. Then they all fall.',{sins:5,needs:'Between Blows'}]],
 Execution:[[1,'Chiburi','When you kill, the blood flies into the nearest man’s eyes. He is blind and open for two seconds. It needs ten seconds to rest.'],[2,'Cold Stare','More men run from an execution, and the trained ones run too.'],[3,'Borrowed Blade','After an execution, the victim’s sword flies into another enemy.'],[3,'Clean Hands','Executions restore one health.'],[4,'No Witnesses','After an execution, the next one needs two kills less.']],
 Stealth:[[1,'Soft Step','Enemies hear you from half as far.'],[2,'Straw Man','When someone starts to notice you while you sneak, your hat stays behind and he walks to it. Once a minute.'],[2,'Drag','Silent kills leave no body for others to find.'],[3,'Rope Walker','Walk quietly on planks and bridges.'],[4,'Multikill','Crouched near two or more enemies who have not seen you, Q holds time. A digit flashes over each head in turn. Type them back in that order and cut down every one you got right.']],
 Survival:[[1,'Field Dressing','Bandages work while you walk.'],[2,'Mountain Lungs','Snow and steep paths no longer slow you.'],[3,'Deep Pockets','Two more satchel rows.'],[4,'Second Wind','A close dodge returns its stamina.']],
 Hunting:[[1,'Forager','Find twice as many herbs.'],[2,'Read the Wind','Grass bends around hidden enemies.'],[3,'Trophy Hand','Captains drop binding metal more often.'],[4,'Known Habits','Read a captain’s weakness before the fight.']]
}
const sealed={
 Combat:['Unbroken Circle','One block throws every attacker around you off balance.','White Bell','Fear','Stand at the bell with one health and block seven blows.'],
 Execution:['Five Graves','An execution strikes up to three enemies.','Ruined Castle','Death','Lay five name tags before the empty armor.'],
 Stealth:['No Shadow','Stay hidden for four seconds after a silent kill.','Blind Reef','Darkness','He stands on the reef again. Beat him with one health.'],
 Survival:['The Debt','Once between rests, stand up after a fatal blow.','Split Lantern','Curse','Let the second shadow strike you, then cut its cord.'],
 Hunting:['Borrowed Eyes','V lets you see through an enemy far away.','Puppet Isle','Possession','Wear the gatekeeper’s mask until the strings go slack.']
}
// Skill points each tier costs. They were three to ten once, and a whole playthrough bought one skill; then one to three, and the tree was almost full after the first
// Sin (Jonathan, 2026-12-24: "You also get skillpoints waaaay to easily, or they cost less"). The first of every line is still cheap. The last ones are something to want.
// Sealed skills are earned by their ritual.
export const COST=[0,1,2,3,5,7],WAS=[0,3,4,5,7,10]
// What the four clans know (clans.js, clanskills.js). Two banners open the first, four the second. The third is taken from the one who leads them, or it is not.
export const clanTree={
 Crow:['Ash Crows',['Carrion','A cut right after a dash goes a third deeper.'],['Black Feathers','Dodge at the last moment and everyone near you slows down.'],['The Last Shovel','After a kill, your next cut reaches everyone around you.']],
 Ox:['Iron Oxen',['Thick Hide','Every blow hurts you an eighth less.'],['Iron Rhythm','Your guard never breaks, and an early block costs half as much breath.'],['Anvil','A full stance cut shakes the ground. Everyone near you staggers.']],
 Fox:['White Foxes',['Fox Step','After a perfect counter nobody can see you for a second, and your next cut goes almost twice as deep.'],['Second Face','Once a minute, the blow that would have hit you hits something that only looks like you.'],['Nine Tails','Your third cut is struck a second time, by nobody.']],
 Eel:['Black Eels',['Undertow','The man you block is pulled in and stands open. It needs four seconds to rest.'],['Still Water','Every block without being hit makes your cuts deeper, up to three tenths.'],['The Flood','Your third cut sends the river down the road in front of you. It needs five seconds to rest.']]
}
// Mastery never runs out. Every rank costs a little more than the last.
export const MASTERY=20
const mastery={Edge:'Your cuts bite two percent deeper with every rank.',Hide:'You are hurt a little less with every rank.',Spirit:'Every kill counts three percent more toward Q with every rank.',Purse:'You find five percent more coins with every rank.'}
export const tabs_=[...branches,'Clans','Mastery']
export const skills=branches.flatMap(b=>[
 ...core[b].map(([name,text],i)=>({name,text,branch:b,kind:'core',tier:i+1,cost:COST[i+1],needs:i?core[b][i-1][0]:null})),
 ...side[b].map(([tier,name,text,more])=>({name,text,branch:b,kind:'side',tier,cost:COST[tier],needs:core[b][tier-1][0],...more})),
 (([name,text,site,magic,rite])=>({name,text,branch:b,kind:'sealed',tier:6,needs:core[b][4][0],site,magic,rite}))(sealed[b])
]).concat(Object.entries(clanTree).flatMap(([clan,[of,...l]])=>l.map(([name,text],i)=>({name,text,branch:'Clans',kind:'clan',clan,of,tier:i+1,cost:[2,3,0][i],needs:null}))),
 Object.entries(mastery).map(([name,text],i)=>({name,text,branch:'Mastery',kind:'mastery',tier:i+1,cost:1,needs:null})))
export const skillOf=Object.fromEntries(skills.map(s=>[s.name,s]))
// How much less a soldier's blow hurts, for each armor above the first (fight.js hurt).
export const LESS=.12
export const armors={
 Akatsuki:{tier:1,text:'Plain steel under a traveling robe. Your old company’s issue.'},
 Shinku:{tier:2,text:'A crimson hood over black lacquer. It was white once.'},
 Tsukikage:{tier:3,text:'Black lacquer under a silver moon. Raised from a well.'},
 Shisha:{tier:4,text:'A black hood edged in violet. Wrapped in a missing burial cloth.'},
 Onikiri:{tier:5,text:'Black iron beaten from a bell that was meant to signal a massacre.'},
 'First Shogun':{tier:6,text:'White plates, white lacing and nobody inside. All seven magics at once. The arrows on you change what is on your head.'}
}
export const swords={
 Akatsuki:{damage:1,text:'A plain sword that has been cleaned too often.',color:'#f4fbff'},
 Shinku:{damage:1.25,text:'Genzō’s blade. Your first cut after a block deals extra damage.',color:'#ff5f4d'},
 Tsukikage:{damage:2.05,text:'Ayame’s blade. A close dodge lengthens your next lunge.',color:'#6fb6ff'},
 Kurogane:{damage:1.7,text:'Daigo’s blade. The third cut breaks heavy guards.',color:'#f0d489'},
 Shisha:{damage:1.85,text:'Sōen’s blade. Stand still for a second and the next cut goes almost twice as deep.',color:'#b87cff'},
 Utsushi:{damage:1.55,text:'Ren’s blade. Alternating cuts build toward a broken guard.',color:'#74f5b4'},
 Raimei:{damage:1.4,text:'Isamu’s blade. Three timed blocks charge a sweeping counter.',color:'#ffa336'},
 Onikiri:{damage:2.3,text:'Masanori’s blade. A perfect defense lets the next cut pass any guard.',color:'#ff2638'},
 Yonaki:{damage:1.8,text:'Twenty-four dead men let go of it. It cries at night. Every life it takes gives some of yours back.',color:'#9fd8ff'},
 Mumei:{damage:2.15,text:'No name on it. Eight masters wanted it, and none of them would say why. When two blades meet, it gives you longer.',color:'#fff4d8'},
 'First Shogun':{damage:2.6,text:'White steel with a little gold. The trait of every other blade and all seven magics.',color:'#ffffff'}
}
// From the black rock, in the order of heads.js RITES. set: what it does, in sword and armor at once. site: where its sealed skill is.
export const magics={
 Death:{color:'#b7c4c9',site:'Ruined Castle',set:'One more health. Now and then a cut goes twice as deep.'},
 Fear:{color:'#cfc9b0',site:'White Bell',set:'Men close to you are a little slower to strike. Now and then one you cut freezes in fear.'},
 Darkness:{color:'#5b6b8c',site:'Blind Reef',set:'They need longer to notice you. Your first cut on anyone goes half as deep again.'},
 Possession:{color:'#59a89a',site:'Puppet Isle',set:'You cut a little faster, and your stamina comes back a little faster.'},
 Torment:{color:'#8f9a4a',site:'Briar Isle',set:'Everyone you cut keeps bleeding. Whoever wounds you is wounded.'},
 Curse:{color:'#8a5bb0',site:'Split Lantern',set:'Every wound you take is a little smaller. Some of your cuts go straight through a block.'},
 Blood:{color:'#c23b3b',site:'Red Basin',set:'Every cut gives a little of your health back, every kill more. Close to death you take two of them with you.'}
}
export const items={
 'Linen Bandage':{text:'Restores one health. Being hit stops it.',use:'heal',price:12},
 'Bitter Root':{text:'Full stamina at once. Tastes like regret.',use:'root',price:9},
 'Ash Powder':{text:'Blinds everyone close to you for two seconds.',use:'ash',price:15},
 'Prayer Tag':{text:'Your next three cuts can hurt ghosts at any moment.',use:'tag',price:18},
 'Rice Ball':{text:'Restores one health in half a second, also in the middle of a fight. You can carry three.',use:'rice',price:5},
 'Whetstone':{text:'The next ten cuts deal half as much damage again.',use:'stone',price:14},
 'Sake':{text:'Pays a ferryman when you have no coins. Leave it at a grave in Hinata.',price:10},
 'Straw Hat':{text:'Guards need longer to notice you. Lost when you are hit.',use:'hat',price:8},
 'Old Name Tag':{text:'Belonged to a soldier of the Ruined Castle. He still answers to it.',keep:true},
 'Binding Cord':{text:'Two of these bind a pair at the Cold Anvil.',keep:true,price:60},
 'Star Iron':{text:'Fell from the sky. Too cold to hold for long. Tempers a sword.',keep:true,price:90},
 'Lacquer Plate':{text:'A plate from a captain’s chest. Plates an armor.',keep:true,price:80},
 'Village Token':{text:'Proof that somebody vouched for you. Use it inside a village to gain its trust.',use:'token'},
 'Horse Bell':{text:'A small brass bell from the battlefield.',keep:true},
 'Box of Bones':{text:'Light. He was not a large man. Do not dash with it.',keep:true}
}
export const pairs=[
 {sword:'Blood',armor:'Curse',text:'Every cut gives you back half as much again.'},
 {sword:'Possession',armor:'Death',text:'You cut even faster.'},
 {sword:'Darkness',armor:'Fear',text:'When your first cut kills, the others run.'},
 {sword:'Torment',armor:'Blood',text:'Their bleeding heals you.'}
]
