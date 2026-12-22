// Every spoken line in the game: Japanese for the voice, English for the subtitle.
// voice.js finds a line by its English text, so call sites keep their own words and need no ids.
// Audio lives in voices/<id>.mp3 (vocals in voices/vox/<kind>/<set>_<n>.mp3) and is listed in voices/have.js.
// Proper nouns are written in kana in the Japanese so the voice cannot misread the kanji.
// strict: only matches when the speaker is the same (for lines like … that others also say).
// ja may carry eleven_v3 audio tags in [brackets]. They are spoken directions, never shown.

// ---- Casting. Ten voices at most (the account has ten voice slots). Children are not voiced.
// Voice ids are from the ElevenLabs shared library, chosen by label and description only. Listen before generating.
export const cast={
 narrator:{voice:'Hijiri',id:'nMLAJvHm96aMWubKsf0q',alt:['Akiko','dbynA1xvi0T1zszJ7EfE'],plays:'Narrator (gold screens), every woman in the villages',how:'Low, slow, cold. An old story told at night. No warmth, no smile.'},
 you:{voice:'Koichi - Japanese Deep Calm Narrator',id:'H8ZPDxbrPcks5hEsi2fq',alt:['Koby - Cold, Steady and Husky','7V2labMjY8jnJlxDRW75'],plays:'Yukimura (subtitle name: You)',how:'Stoic, quiet, few words. Never raises his voice. Grunts, not screams.'},
 shogun:{voice:'Jun - Calm, Clear and Husky',id:'JOcmGzB8OFjY8MhjHHEf',alt:['Makoto - Calm 60s Japanese','C6EwdDpfpjUWhKn1xeaG'],plays:'The Shogun, the First Shogun, the dead in the wild woods, the cursed samurai (breath only)',how:'Very old, deep, calm, contempt underneath. Slow.'},
 masanori:{voice:'Ryu - Characters',id:'D3L9PtKnIVJXdgK444Ey',alt:['Samurai - Japanese Narrator','jKFjq76rCkjbEsapcFES'],plays:'Masanori',how:'The first sword. Quiet, flat, certain. Calm anger, never shouts words.'},
 sin_a:{voice:'Henry - Neutral, Clear and Smoky',id:'2UGDsJpBJAiAlF0jQQ7x',alt:['Azel - Strategic, Commanding & Cinematic','FWySLPyI58wEujI5OCqQ'],plays:'Genzō, Ren, Sōen',how:'Deep villain. Genzō greedy and amused, Ren hollow, Sōen half asleep.'},
 sin_b:{voice:'PiropiroRX - Anime attractive male',id:'YkUoVuNq2782tso28g8Q',alt:['Ryo Kazuma - Deep, Calm','jyogAI7BN5DyoykAgSk6'],plays:'Isamu, Daigo',how:'Gravelly, heavy. Isamu burning slow, Daigo full-mouthed and calm.'},
 ayame:{voice:'Ayayan - Powerful & Expressive',id:'m4vnqJZVruXFkaNDSfuK',alt:['Hijiri (saves a slot)','nMLAJvHm96aMWubKsf0q'],plays:'Ayame',how:'Deep, low, unhurried. Cold invitation. Never seductive-bright.'},
 elder:{voice:'Akio - 47-Year Japanese Authority',id:'eRD4wLHoHH7P30TZIexm',alt:[],plays:'Old men, smiths, sailors, keepers, the grave robber, villagers (male take)',how:'Old, tired, dry. Afraid underneath.'},
 old:{voice:'Akio - 47-Year Japanese Authority',id:'eRD4wLHoHH7P30TZIexm',alt:[],plays:'The old master, the son of a story (same voice as elder)',how:'Old, tired, dry. Afraid underneath.'},
 soldier:{voice:'Kiyo - Inviting, Clear and Measured',id:'KdlbMHGeafEyWqPCWkW0',alt:['Riku - Deep & Calm Male','KJje3wzepLiSIQjVGCB6'],plays:'Recruits, spearmen, brutes, guards, younger village men',how:'Rough, low, tired soldiers. Rough speech.'},
 elite:{voice:'Koichi Yashiro - Deep Cinematic Voice',id:'4oeIbMTUt5QeJy4ZX1FC',alt:['Takashi - Calm Narrator','ok4ERsdqy0XfV8XdOi3U'],plays:'Commander Kuroda, captains, bounty hunters, Hatamoto, officers, rivals',how:'Hard, commanding, contempt. Hunters dry and bored.'}
}
// Who in the game is which voice. Anyone not listed uses the role of the line.
export const speakers={Genzō:'sin_a',Ren:'sin_a',Sōen:'sin_a',Isamu:'sin_b',Daigo:'sin_b',Ayame:'ayame',Masanori:'masanori','The Shogun':'shogun','The First Shogun':'shogun'}
// Women in the villages are spoken by the narrator's voice.
export const women=new Set(['Hana the dyer','a weaver','a fisher’s wife','Umi the shell collector','Chiyo','Suzu the hunter','the shrine keeper','the widow','Aki','Noriko','the innkeeper','a woman','Ayame'])
export const settings={model:'eleven_v3',fallback:'eleven_multilingual_v2',format:'mp3_44100_128',note:'v3 reads the [tags]. Try eleven_v4 on three lines first; keep whichever obeys the tags. Stability: Natural for lines, Creative for vocals.'}

const L=(id,role,who,en,ja,note,more)=>({id,role,who,en,ja,note,...more})

// ---- The gold screens. Jonathan's words, final. pic: which picture, start: seconds into it.
// Hard cuts (Jonathan, 2026-12-21): each picture holds `holds` seconds, its words are up the whole time,
// the narrator starts at 0.2 s and the next picture follows about 0.9 s after the line ends. Picture 4 goes black 0.5 s early.
const N=(n,en,ja,holds,by,note)=>L('intro_'+String(n).padStart(2,'0'),'narrator','',en,ja,note,{film:true,at:{pic:n,start:.2,holds,by}})
export const lines=[
 N(1,'The Shogun came with ten thousand swords.','将軍は、一万の刃を率いて来た。',4.3,3.4,'Low and slow. A banner line of soldiers marching. Let 一万 weigh.'),
 N(2,'Those who stood against him met death.','刃向かった者は……皆、死んだ。',4.9,4,'Swords stand in a field of bodies. Pause before 皆. Flat on 死んだ.'),
 N(3,'He took their lands.','その土地を、奪った。',3.1,2.2,'Farmers marched off their land, fire behind. Short. Let silence follow.'),
 N(4,'He killed their strongest sons.','最も強き息子たちを……殺した。',4.35,3.5,'Kneeling sons, swords raised. Must end by 3.5 s: the swords fall at 3.55 and the picture goes black at 3.85. Cold, no pity.'),
 N(5,'So that no one could stand against him for a thousand years.','千年の間、誰ひとり、逆らえぬように。',5.1,4.2,'Rows of graves to the horizon. The longest line; slow but even.'),
 N(6,'The ones left alive learned to kneel.','生き残った者は、跪くことを覚えた。',5.2,4.3,'People bowing at the steps of the lord. Quiet contempt.'),
 N(7,'Seven commanders carry out his will.','七人の将が、その意を果たす。',4.4,3.5,'The seven stand in a row. Name each beat: 七人の、将が.'),
 N(8,'Every year they come back for the strongest boys.','毎年、奴らは来る。最も強い少年を、奪いに。',6.4,5.5,'A boy led away from kneeling parents. Two breaths.'),
 N(9,'A village that hides its sons is burned.','息子を隠した村は……焼かれる。',4.7,3.8,'Burning houses, villagers on their knees, soldiers with raised swords. Flat, final.'),
 N(10,'He rules them all with an iron fist.','鉄の拳で、すべてを支配する。',4.5,3.6,'The lord, enormous, over tiny houses. The coldest line.'),
 N(11,'And no one has dared to stand against him since.','以来、逆らう者は……一人もいない。',4.8,3.9,'A long row kneeling while a commander walks past above them.'),
 N(12,'Tonight, his soldiers march on Hinata.','今宵……将軍の兵が、ひなたへ向かう。',5.2,4.3,'The column at night, one pale soldier among them. Quietest line; almost a whisper at ひなた.'),
 // After the escape: what the Shogun did that night (Jonathan, 2026-12-21). Four more gold screens, same narrator.
 N(13,'That night, Masanori knelt before the Shogun.','その夜、まさのりは将軍の前にひざまずいた。',0,0,'Masanori on his knees before the throne.'),
 N(14,'He had let a Sanada walk away.','真田の者を、逃がしたのだ。',0,0,'The Shogun standing over him.'),
 N(15,'The Shogun called his seven commanders to the hall.','将軍は、七人の将を広間に呼んだ。',0,0,'The seven in a row before him.'),
 N(16,'From that night, every one of them hunts the last Sanada.','その夜から、七人すべてが……最後の真田を追っている。',0,0,'Riders going out, posters, the hunt.'),
 // Told over the walk into the village (Jonathan asked for it, 2026-12-21; Claude's wording). Waiting for a yes on the voice.
 L('road_1','narrator','','He knew this road. He was born at the end of it.','男は、この道を知っていた。この道の先で、生まれたのだ。','Quiet, over footsteps.'),
 L('road_2','narrator','','His wife was there. So was his son.','そこには妻がいた。息子も、いた。',''),
 L('road_3','narrator','','Nobody had told him why they were going.','なぜそこへ行くのか、誰も……教えてはくれなかった。','The last word falls away.'),
 // The second gold sequence: who he was and why he hunts them (Jonathan's scene, 2026-12-21; Claude's wording). Waiting for a yes on the voice.
 L('fam_1','narrator','','He was one of them once.','かつて男は……奴らの一人だった。','Low, slow, cold.',{film:true}),
 L('fam_2','narrator','','When the Shogun said kill, he killed.','将軍が斬れと言えば、斬った。','No excuse in it.',{film:true}),
 L('fam_3','narrator','','Then they came for his son.','やがて奴らは、男の息子を奪いに来た。','',{film:true}),
 L('fam_4','narrator','','They killed his wife and his boy in front of him.','妻も、子も……目の前で、殺された。','The quietest line.',{film:true}),
 L('fam_5','narrator','','The Shogun gave the order.','命じたのは、将軍だ。','Flat.',{film:true}),
 L('fam_6','narrator','','And he hunts them. All seven. Then the Shogun.','そして男は、奴らを追う。七人すべてを。最後に……将軍を。','Let the last word stand alone.',{film:true}),
 // The temple's gold screens. Claude's English, still waiting for Jonathan.
 L('years_1','narrator','','Three hundred years ago, one man ended the war.','三百年前、ひとりの男が、戦を終わらせた。','Like the opening: low, slow, cold.',{film:true,at:{pic:1,start:1.3,holds:7.5,by:6.6}}),
 L('years_2','narrator','','He was afraid it would start again.','男は、戦がまた始まることを恐れた。','',{film:true,at:{pic:2,start:1.3}}),
 L('years_3','narrator','','So he put on his son. Then his son’s son.','だから、息子を着た。そして……その息子の息子を。','Slow on 着た. Horror under the calm.',{film:true,at:{pic:3,start:1.3}}),
 L('years_4','narrator','','There was only ever one Shogun.','将軍は、ずっと、ただ一人だった。','Last line before the fight. Very quiet.',{film:true,at:{pic:4,start:1.3}}),

 // ---- The opening, in the rain at Hinata.
 L('kuroda_1','elite','Commander Kuroda','Nobody lives.','一人も、生かすな。','The order. Flat, bored, absolute. Villagers on their knees in the rain. 4.5 s on screen.',{at:{scene:'the order',start:'2.2 s after the fade lifts'}}),
 L('kuroda_2','elite','Commander Kuroda','Did you not hear me?','聞こえなかったのか。','Low, dangerous. Only if the player waits 11 s.'),
 L('kuroda_3','elite','Commander Kuroda','Him first, then.','ならば、まず奴からだ。','Cold, almost pleased. 0.8 s after the sword comes out.'),
 L('masanori_0','masanori','Masanori','You disobeyed.','命に、背いたな。','He has walked up the road alone; the soldiers bow away. Quiet, no anger shown. Must end within 2.2 s: then he draws.',{at:{scene:'Masanori',start:'1 s after he stops',by:2.2}}),
 // ---- The new opening (Jonathan, 2026-12-21). Voiced on his yes.
 L('open_boys','masanori','Masanori','The boys.','小僧どもだ。','Flat. He does not look at them.'),
 // ---- Round 5: the islands, the hunters, and what he says when he puts a letter down. Voiced on Jonathan's yes.
 L('master_1','old','The old man','Watch once.','一度だけ見ろ。','Tiny old man. Dry.'),
 L('master_2','old','The old man','Enough. Come back when it has healed.','もうよい。治ったら、また来い。','Almost kind. Almost.'),
 L('master_3','old','The old man','Not yet.','まだだ。',''),
 L('master_4','old','The old man','I have nothing left. Go.','もう教えることはない。行け。',''),
 L('lady_death','narrator','The Lady','Death hits harder than you do. It sleeps in the old castle.','死は、お前より強く斬る。古い城で、眠っている。','Old, close, amused. A whisper over a fire.'),
 L('lady_dark','narrator','The Lady','Darkness hides you. Three lamps hold it down. Put them out.','闇は、お前を隠す。三つの灯が、押さえている。……消しておいで。','Old, close, amused. A whisper over a fire.'),
 L('witch_3','narrator','The Lady','Blood gives back what you spill. The sea is red there.','血は、流した分だけ返る。海が赤い所だ。','Old, close, amused. A whisper over a fire.'),
 L('witch_4','narrator','The Lady','Fear empties a road. Listen for a bell nobody rings.','恐れは道を空にする。誰も撞かぬ鐘を聞け。','Old, close, amused. A whisper over a fire.'),
 L('lady_curse','narrator','The Lady','A curse goes straight through a raised blade. Two shadows, one lantern.','呪いは、構えた刃をすり抜ける。影が二つ……灯籠が一つ。','Old, close, amused. A whisper over a fire.'),
 L('witch_6','narrator','The Lady','Torment lets him pay for your wounds. It grows in the thorns.','苦しみは、お前の傷を相手に払わせる。茨の中だ。','Old, close, amused. A whisper over a fire.'),
 L('lady_poss','narrator','The Lady','Possession moves your arm faster than you can. The masks know how.','憑きものは、お前より速く腕を動かす。面が……知っている。','Old, close, amused. A whisper over a fire.'),
 L('bounty_1','elite','Bounty Hunter','There is a price on you, Sanada.','真田。お前の首には、値がついている。','Calm. He has done this many times.'),
 L('bounty_2','elite','Bounty Hunter','They pay for the head. Not the rest.','金になるのは首だけだ。','Calm. He has done this many times.'),
 L('bounty_3','elite','Bounty Hunter','Draw. I want to see it once.','抜け。一度、見ておきたい。','Calm. He has done this many times.'),
 L('think_castle','you','You','Nobody came for them either.','こいつらにも、誰も来なかった。','To himself, reading it. Quiet.'),
 L('think_reef','you','You','He never sold the boat.','舟は、売らなかったか。','To himself, reading it. Quiet.'),
 L('think_basin','you','You','I will bleed in it anyway.','どのみち、俺は血を流す。','To himself, reading it. Quiet.'),
 L('think_bell','you','You','He was afraid.','怖かったのだな。','To himself, reading it. Quiet.'),
 L('think_lantern','you','You','They strike out men like numbers.','人を、数のように消す。','To himself, reading it. Quiet.'),
 L('think_briar','you','You','I will cut him loose.','俺が、縄を切る。','To himself, reading it. Quiet.'),
 L('think_puppet','you','You','Not his hands. Then whose?','自分の手ではない。では、誰の。','To himself, reading it. Quiet.'),
 L('think_isle_master','you','You','Eleven men. Sitting down.','十一人。座ったままで。','To himself, reading it. Quiet.'),
 // The two who make you stronger (Jonathan asked for them and their voices, 2026-12-22).
 L('lady_first','narrator','The Lady','You want to be stronger. Good. One flame at a time.','強くなりたいか。……よい。灯は、一つずつだ。','Old, close, amused. A whisper over a fire.'),
 L('lady_not','narrator','The Lady','You are not ready yet.','まだ、早い。','Old, close, amused. A whisper over a fire.'),
 L('lady_finish','narrator','The Lady','You know its name. Now finish it.','名は知ったな。……終わらせておいで。','Old, close, amused. A whisper over a fire.'),
 L('lady_all','narrator','The Lady','All seven burn. I have nothing left to give you.','七つ、すべて灯った。もう、やれるものはない。','Old, close, amused. A whisper over a fire.'),
 L('arm_first','elder','The armorer','That is plain steel. It will not hold.','ただの鉄だ。それでは、もたん。','Old armorer. Dry, tired, blunt.'),
 L('arm_wait','elder','The armorer','Kill one of the seven first. Then come back.','まず、七人のひとりを斬れ。話は、それからだ。','Old armorer. Dry, tired, blunt.'),
 L('arm_not','elder','The armorer','You do not have it yet. Go.','まだ、手に入れてないな。行け。','Old armorer. Dry, tired, blunt.'),
 L('arm_good','elder','The armorer','That will hold.','それなら、もつ。','Old armorer. Dry, tired, blunt.'),
 L('arm_done','elder','The armorer','I have nothing better. Nobody does.','これより上はない。どこにもな。','Old armorer. Dry, tired, blunt.'),
 L('arm_red','elder','The armorer','There is a red one. The man inside it stands on the road to the war. He will not take it off.','赤いのがある。着ている男は、戦場への道に立っている。脱ぐ気は、ないらしい。','Old armorer. Dry, tired, blunt.'),
 L('arm_moon','elder','The armorer','A black one, with a moon on it. He drowned in it. He still stands by the well.','月のついた、黒いやつだ。着たまま溺れた。今も、井戸のそばに立っている。','Old armorer. Dry, tired, blunt.'),
 L('arm_violet','elder','The armorer','A violet one, made for a burial. He dug the graves himself. Yours is there too.','紫のやつだ。弔いのために作られた。墓は、そいつが掘った。お前の分も、ある。','Old armorer. Dry, tired, blunt.'),
 L('arm_bell','elder','The armorer','The last one was beaten from a bell. It makes no sound. Neither does he.','最後のは、鐘を打ち直したものだ。音がしない。……着ている男もな。','Old armorer. Dry, tired, blunt.'),
 L('think_isle_witch','you','You','Then she can tell me what I am carrying.','俺が何を背負っているか、聞いてみよう。','To himself, reading it. Quiet.'),
 L('think_isle_ring','you','You','Let somebody come.','来るなら、来い。','To himself, reading it. Quiet.'),
 L('think_order','you','You','I know that hand. I used to take its orders.','この字は知っている。昔、従っていた。','To himself, reading it. Quiet.'),
 L('think_poster','you','You','Dead, it says. They already did that.','死、と書いてある。もう、殺されたさ。','To himself, reading it. Quiet.'),
 // ---- The story outside the story (lore.js, Jonathan asked for it 2026-12-22; Claude's wording). Why it is always dark, and his thoughts in new places.
 L('ghost_plains_1','elder','The dead','I was cutting rice when the light went. We stood in the field and waited.','稲を刈っていたら、光が消えた。皆、田に立って……待っていた。','A ghost, looking east. Tired, far away, no drama.'),
 L('ghost_plains_2','elder','The dead','Nobody told us. One day the sun did not come. Then his men came.','誰も教えてくれなんだ。ある日、日が昇らず……代わりに、奴の兵が来た。','Flat.'),
 L('ghost_war_1','soldier','The dead','Two armies fought here. At noon it went black, and we all looked up.','ここで、二つの軍が戦った。真昼に空が黒くなり……皆、見上げた。','A dead soldier. Rough, low.'),
 L('ghost_war_2','soldier','The dead','Then the ones we had killed got up. On his side.','すると、殺したはずの者が……立ち上がった。奴の側でな。','Slow. The last words quiet.'),
 L('ghost_cedar_1','shogun','The dead','An old lord came through here, dying. He walked to the black rock alone.','死にかけの老いた主が、ここを通った。黒い岩へ、一人で歩いて行った。','Very old, slow.'),
 L('ghost_cedar_2','shogun','The dead','He asked the rock for a thousand years. It asked him for the morning.','奴は岩に、千年を願った。岩は……朝を、欲しがった。','Let 朝を stand alone.'),
 L('ghost_blossom_1','narrator','The dead','They hanged us from these trees. The trees never stopped blooming.','私たちは、この木に吊るされた。木はそれから……ずっと、咲いている。','A dead woman. Cold, even.'),
 L('ghost_blossom_2','narrator','The dead','Flowers need light. These have found something else.','花には、光がいる。この花は……別のものを、見つけた。','Almost a whisper.'),
 L('ghost_shore_1','elder','The dead','Eleven of us rowed east to find the sun. We rowed until the water ran out.','日を探しに、十一人で東へ漕いだ。水が尽きるまで、漕いだ。','Water, wind. Dry voice.'),
 L('ghost_shore_2','elder','The dead','It is there. Under the edge of the sea. It is held down.','日はある。海の縁の下に。押さえつけられておる。','Certain, quiet.'),
 L('ghost_snow_1','narrator','The dead','I kept the fire on this mountain. I was the last to see it rise.','この山の火を守っていた。最後の日の出を見たのは……私。','A dead woman on a mountain.'),
 L('ghost_snow_2','narrator','The dead','It came up red. It stopped. Then it went back down.','赤く昇って……止まった。そして、また沈んでいった。','Three slow beats.'),
 L('ghost_west_1','soldier','The dead','Seven men stood around him when he swore. I held the horses.','奴が誓った時、七人が周りに立っていた。俺は、馬を押さえていた。','Rough, low.'),
 L('ghost_west_2','soldier','The dead','Each of the seven holds a piece of the night. Cut them down and it gets thin.','七人が、夜をひとかけらずつ持っている。斬れば……夜は、薄くなる。','Low, certain.'),
 L('ghost_shogun_1','shogun','The dead','I served three Shoguns. Father, son, grandson.','三代の将軍に仕えた。父、子、孫と。','Very old. A pause after each.'),
 L('ghost_shogun_2','shogun','The dead','They all had the same hands.','三人とも……同じ手を、していた。','Quiet. Nothing after it.'),
 L('think_plains','you','You','The rice is standing. Nobody is left to cut it.','稲は立っている。刈る者は、もういない。','To himself, walking. Quiet.'),
 L('think_war','you','You','We never buried them.','俺たちは、葬りもしなかった。','To himself, among the dead. Quiet.'),
 L('think_cedar','you','You','No birds. Not even crows.','鳥がいない。烏さえも。','To himself. Listening.'),
 L('think_blossom','you','You','They bloom in the dark. What do they drink?','闇で咲くのか。何を、吸っている。','To himself. Quiet.'),
 L('think_shore','you','You','Men without masters. Now I am one.','主のない者たち。今は、俺もそうだ。','To himself. Quiet.'),
 L('think_snow','you','You','My son never saw snow.','息子は、雪を知らなかった。','To himself. Hold it back.'),
 L('think_west','you','You','Masanori is out here. He knows how I fight.','まさのりが、この先にいる。俺の剣を、知る男だ。','To himself. Low.'),
 L('think_shogun','you','You','I used to guard this road from men like me.','昔、この道を守っていた。俺のような男から。','To himself. Dry.'),
 L('think_home','you','You','I told him I would be back before dark.','暗くなる前に戻ると……言ったのにな。','Home, empty. Barely a voice.'),
 L('think_late','you','You','I was gone too long.','遅すぎたか。','The village has been taken again. Low.'),
 L('think_rock','you','You','Warm. Stone should not be warm.','温かい。石が、温かいはずはない。','Hand on the black rock. Quiet.'),
 L('think_lamp','you','You','The light was holding them down.','あの灯が……押さえていたのか。','After the dead got up. Quiet, realizing.'),
 L('think_morning','you','You','I cannot remember what morning looked like.','朝がどんなだったか……思い出せない。','To himself, walking. Quiet.'),
 L('mangekyo','you','You','Mangekyō Sharingan.','万華鏡写輪眼。','Low, cold, certain. Almost a whisper.'),
 L('open_mine','you','You','Don’t touch my wife or son.','妻と子に、手を出すな。','He has just refused. Low and hard, a threat, not a plea. No shouting.'),
 L('open_traitors','masanori','Masanori','Traitors and their family die.','裏切り者は、一族もろとも死ぬ。','His answer. Calm, final, no anger.'),
 L('wake_1','you','You','My wife. My son.','妻よ……息子よ……。','He wakes in the dirt beside them. Barely a voice. Grief, close to breaking.'),
 L('wake_2','you','You','I will kill all seven of you.','七人とも、殺す。','To himself. The grief turns to anger. Slow, through his teeth.'),
 L('wake_3','you','You','You don’t know what you have unleashed.','何を解き放ったか……貴様らは、まだ知らぬ。','Low, shaking with anger. Not shouting.'),
 L('open_refuse','you','You','I refuse.','……断る。','The order was to kill his own wife and son. Quiet, final. No shouting.'),
 L('fam_7','narrator','','They told him to kill his own wife and son.','そして命じた。己の妻と子を……斬れ、と。','Slow. Let 斬れ stand alone.',{film:true}),
 L('fam_8','narrator','','A traitor dies. And so does his family.','裏切り者は、死ぬ。その家族も……死ぬ。','A rule being read out. Flat.',{film:true}),
 L('fam_9','narrator','','Because he was one of them, they let him go.','かつての仲間ゆえに……男は、見逃された。','Cold. It is not mercy.',{film:true}),
 L('wake_4','you','You','I will make them pay.','必ず、報いを受けさせる。','He gets up beside them and says it to nobody. Low, slow, cold. Not shouting.'),
 L('open_heads','masanori','Masanori','Take their heads.','首を、刎ねろ。','To Yukimura, who has just been handed the sword.'),
 L('open_now','masanori','Masanori','Now.','やれ。','Only if the player waits 12 s.',{strict:true}),
 L('open_walk','masanori','Masanori','Walk.','歩け。','On the road, if the player stands still. He turns back to look at him.',{strict:true}),
 L('open_go','masanori','Masanori','Only because you are a Sanada… I let you go.','真田の者でなければ……斬っていた。行かせてやる。','He has beaten him to his knees. Quiet. Not mercy, respect for the house.'),
 L('open_run','masanori','Masanori','Run.','走れ。','Very quiet.',{strict:true}),
 L('open_villager','elder','a villager','Soldiers. On the road.','兵だ。道に、兵が来る。','Running past with a bundle. Out of breath.',{strict:true}),
 L('open_spot','soldier','Soldier','There. The Sanada.','いたぞ。真田だ。','One of the three who hunt him on the road, calling the others.',{strict:true}),
 L('robber_1','elder','Grave robber','That one was dead.','そいつは……死んでたはずだ。','Night, rain, a dug-up grave. Shaken, backing away.'),
 L('robber_2','elder','Grave robber','Then kill it again.','なら、もう一度殺せ。','To his men. Fear turned into spite.'),

 // ---- The seven. Masanori also names the moves he borrows.
 L('genzo_1','sin_a','Genzō','Everyone pays to cross.','渡る者は皆、払う。','Counting coins, amused.'),
 L('genzo_2','sin_a','Genzō','You are worth more than the bridge.','貴様の首は、この橋より高い。','Greedy pleasure.'),
 L('genzo_end','sin_a','Genzō','Count them for me. I always… lose the last one.','数えてくれ……。いつも……最後の一枚を、なくす。','Dying, breath failing.'),
 L('isamu_1','sin_b','Isamu','Thirty-one. All mine.','三十一人。皆、俺の部下だ。','Grief turned into fury, held down.'),
 L('isamu_2','sin_b','Isamu','He told us to hold the gate. We held it.','門を守れと言われた。守った。','Walking at you.'),
 L('isamu_3','sin_b','Isamu','I am still holding it.','今も、守っている。','Teeth clenched.'),
 L('isamu_half','sin_b','Isamu','Say one name. One of them!','名を言え！ 一人でいい！','[shouting] The only shout among the Sins.'),
 L('isamu_end','sin_b','Isamu','You read the names. …Then I can put them down.','名を、読んだか。……ならば、下ろせる。','Dying, relief.'),
 L('ren_1','sin_a','Ren','So that is how you walk.','そうか。そう歩くのか。','Studying you. Hollow.'),
 L('ren_2','sin_a','Ren','Show me the rest.','残りも、見せろ。','Hungry, quiet.'),
 L('ren_end','sin_a','Ren','Was that… mine? Tell me that one was mine.','今のは……俺のか？ 俺のだと、言え。','Dying, begging.'),
 L('daigo_1','sin_b','Daigo','Sit. There is rice.','座れ。飯がある。','Mouth full, calm.'),
 L('daigo_2','sin_b','Daigo','It was theirs. It tastes the same.','奴らの米だ。味は、変わらん。','Chewing. Contempt.'),
 L('daigo_end','sin_b','Daigo','…Leave the bowl.','……椀は、置いていけ。','Dying.'),
 L('daigo_sit','sin_b','Daigo','Sit. Eat.','座れ。食え。','At the long table.'),
 L('daigo_good','sin_b','Daigo','Good. You were hungry.','よし。腹が、減っていたな。','Pleased, heavy.'),
 L('soen_1','sin_a','Sōen','…','[long slow exhale] ……ふう。','Only a breath. He has not moved in years.',{strict:true}),
 L('soen_2','sin_a','Sōen','You came loudly. Sit down or draw. Either takes the same effort.','騒がしく来たな。座るか、抜くか。手間はどちらも同じだ。','Half asleep, flat.'),
 L('soen_end','sin_a','Sōen','Good. Now… nobody wake me.','よい。さて……誰も、起こすな。','Dying, falling asleep.'),
 L('ayame_1','ayame','Ayame','Come closer. Everyone does.','もっと、近くへ。……皆、そうする。','Back turned, brushing snow from a lantern.'),
 L('ayame_end','ayame','Ayame','You did not chase. They always chase.','追わなかったのね。……皆、追ってくるのに。','Dying, surprised.'),
 L('masanori_1','masanori','Masanori','I cut that off once.','その首は、一度落とした。','Looking at your neck.'),
 L('masanori_half','masanori','Masanori','You have seen this one.','この太刀は、見たはずだ。','The cut that killed you is coming.'),
 L('masanori_end1','masanori','Masanori','…You blocked it.','……受けたか。','Dying, almost respect.'),
 L('masanori_end2','masanori','Masanori','Do not bow to him. Not once.','あの方に、頭を下げるな。……一度もだ。','Last words. A warning.'),
 L('masanori_polite','masanori','Masanori','Polite. It will not help you.','礼儀正しいな。だが、助けにはならん。','After you bow back.'),
 L('masanori_good','masanori','Masanori','Good.','よい。','You did not bow.',{strict:true}),
 L('masanori_b1','masanori','Masanori','Genzō’s. He always reached.','げんぞうの太刀だ。あやつは、いつも手を伸ばしすぎた。','Naming a borrowed move.'),
 L('masanori_b2','masanori','Masanori','Ayame’s. Do not chase.','あやめの技だ。追うな。',''),
 L('masanori_b3','masanori','Masanori','Daigo’s. Mind the floor.','だいごの技だ。足元を見ろ。',''),
 L('masanori_b4','masanori','Masanori','Sōen’s, and then Ren’s.','そうえんの技。そして、れんの技。',''),
 L('masanori_b5','masanori','Masanori','This is how you died.','こうして、貴様は死んだ。','Very quiet.'),
 // New, Claude's wording, waiting for Jonathan. Played when the fight starts and when the body falls.
 L('shogun_1','shogun','The Shogun','Kneel.','跪け。','An old man moved like a puppet. Calm, absolute.',{boss:'The Shogun',when:'start',approve:true}),
 L('shogun_end','shogun','The Shogun','This body was old.','この身体は……もう古い。','Not dying. Discarding.',{boss:'The Shogun',when:'death',approve:true}),
 L('first_1','shogun','The First Shogun','A strong body. I will wear it next.','良い身体だ。……次は、それを着よう。','Ancient, slow, hungry.',{boss:'The First Shogun',when:'start',approve:true}),
 L('first_end','shogun','The First Shogun','…Then there will be war.','……ならば、また戦が来る。','Last words of the game\'s last enemy.',{boss:'The First Shogun',when:'death',approve:true}),
 // The dead in the wild woods teach the Rift.
 L('dead_1','shogun','','Stand still.','動くな。','A dead warrior, whispered, far away.'),
 L('dead_2','shogun','','Look at him first.','まず、奴を見ろ。','Whispered.'),
 L('dead_3','shogun','','Not yet.','まだだ。','Whispered.'),

 // ---- Rivals. Anyone who killed you.
 L('rival_1','elite','rival','You should still be in the ground.','貴様は、土の中にいるはずだ。','Contempt.'),
 L('rival_2','elite','rival','Again.','またか。','Bored.'),
 L('rival_3','elite','rival','Stand up straight this time.','今度は、まっすぐ立て。','Mocking.'),
 L('rival_4','elite','rival','I kept the flag clean for you.','旗は綺麗にしておいたぞ。貴様のためにな。','Your armor is on his banner.'),
 L('rival_5','elite','rival','Finish it this time.','今度こそ、とどめを刺せ。','On his knees.'),
 L('rival_6','elite','rival','Do it.','やれ。','On his knees.'),
 L('rival_back','elite','rival','Remember me?','俺を、覚えているか。','He was humiliated and let go. Now he has men with him. Low, slow, certain.'),
 L('rival_7','elite','rival','You will wish you had.','殺しておけばよかったと、思うことになるぞ。','Spared, walking away.'),

 // ---- Being hunted.
 L('rumor_1','villager','a villager','They say a dead man walks the roads.','死人が、街道を歩いているそうだ。','Whispered rumor.'),
 L('rumor_2','villager','a villager','They say he came out of the ground with the sword in his hand.','刀を握ったまま、土から出てきたそうだ。',''),
 L('rumor_3','villager','a villager','A whole camp. One man. My cousin counted.','陣ひとつ。男ひとり。従兄が、数えた。',''),
 L('rumor_4','villager','a villager','They say you cannot kill him twice.','二度は、殺せぬそうだ。',''),
 L('seen_1','villager','','Is that him?','あれが……奴か？','Frightened whisper.'),
 L('seen_2','villager','','Do not turn around. White robe.','振り向くな。白装束だ。',''),
 L('seen_3','villager','','That hat…','あの笠……。',''),
 L('seen_4','villager','','He is on the board.','高札の男だ。',''),
 L('cold_road','villager','','Cold road.','冷える道だ。','Not meeting your eyes.'),
 L('runner_1','soldier','the bell runner','They burn us if I do not.','鳴らさなきゃ、村が焼かれる。','Desperate, held by the collar.'),
 L('runner_2','soldier','the bell runner','That is not enough to die for.','死ぬほどのことじゃ、ない。','Letting go.'),
 L('runner_3','soldier','the bell runner','I never saw you.','あんたは、見なかった。',''),
 L('runner_4','soldier','the bell runner','Then do it.','なら……やれよ。','Shaking.'),
 L('soldier_him','soldier','A soldier','It is him.','奴だ。','Fear.'),
 L('hunter_1','elite','A hunter','White robe. Straw hat. That is the one.','白装束に、笠。あれだ。','Dry, professional.'),
 L('hunter_2','elite','A hunter','Keep the head whole.','首は、傷つけるな。',''),
 L('hunter_3','elite','A hunter','Nobody told us he was alone.','一人だとは、聞いてねえぞ。','Uneasy.'),

 // ---- The commanders' scenes.
 L('salt_1','elder','','They look under everything.','何もかも、下まで調べられる。',''),
 L('salt_2','soldier','a guard','Salt?','塩か。','Bored.'),
 L('salt_3','elder','the salt carrier','Salt.','塩だ。','Too fast.'),
 L('salt_4','soldier','a guard','The salt is red.','塩が、赤いぞ。','Slow.'),
 L('salt_5','soldier','a guard','Go.','行け。',''),
 L('drum_1','soldier','a soldier','We heard the drum. Nobody told us why.','太鼓が鳴った。わけは、誰も言わん。','Exhausted.'),
 L('hat_1','woman','a woman','You came back. There is nobody left.','戻ってきたのね。もう、誰もいない。','Hollow.'),
 L('table_1','elder','','We buried the rest of it.','残りは、埋めた。',''),
 L('table_2','elder','','Do not ask what it is.','何かは、聞くな。',''),
 L('tide_1','soldier','a prisoner','It is coming back.','また、来るぞ。','The tide. Panic rising.'),

 // ---- Shops and the road.
 L('shop_1','elder','','Put that away first.','まず、それをしまえ。','Eyes on your sword.'),
 L('shop_2','elder','','That is not enough.','それじゃ、足りん。',''),
 L('shop_3','elder','','Your satchel is full.','袋が、もういっぱいだ。',''),
 L('ferry_1','elder','Ferryman','Sake. That also floats.','酒か。それも、浮くな。',''),
 L('ferry_2','elder','Ferryman','Four. I can count too.','四枚だ。わしも、数えられる。',''),

 // ---- Villages. How much they trust you.
 L('wary_1','villager','','We have nothing. The last ones took it.','何もないよ。前の連中が、持っていった。','Afraid.'),
 L('wary_2','villager','','Keep walking. Please.','行ってくれ。頼む。',''),
 L('wary_3','villager','','You wear that coat and ask me questions?','その装束で、わしに物を尋ねるのか。','',{ja_w:'その装束で、私に物を尋ねるの。'}),
 L('known_1','villager','','You are the one from Hinata. My sister heard.','ひなたの……あんたか。妹が聞いた。',''),
 L('known_2','villager','','They count us on the first day of the week. Every week one fewer.','週の初めに、数えられる。毎週、ひとり減る。',''),
 L('known_3','villager','','Do not stand in the road. It looks like waiting.','道に立つな。待っているように見える。',''),
 L('welcome_1','villager','','Eat something before you go.','行く前に、何か食べていきな。',''),
 L('welcome_2','villager','','The children play you now. Nobody wants to be the soldier.','子らが、あんたの真似をして遊ぶ。兵の役は、誰もやりたがらん。',''),
 L('welcome_3','villager','','I sleep better. I do not know if that is sense.','よく眠れるようになった。それが正しいのかは、分からん。',''),
 L('shelter_1','villager','','If they come, the third house has a false floor.','奴らが来たら、三軒目の床下だ。',''),
 L('shelter_2','villager','','We never saw you. All of us practiced it.','あんたは見なかった。皆で、練習した。',''),
 L('shelter_3','villager','','You could stay. Nobody does, but you could.','留まってもいい。誰も留まらんが。',''),
 // Held by a commander, then free.
 L('held_1','villager','','Do not look at me.','見ないでくれ。',''),
 L('held_2','villager','','Keep walking.','行ってくれ。',''),
 L('held_3','villager','','He is counting us. Please.','数えられてるんだ。頼む。',''),
 L('held_4','villager','','I have not seen you.','あんたは、見てない。',''),
 L('free_plains_1','villager','','Nobody stood at the gate today. I walked through twice.','今日は、関に誰もいなかった。二度、通ってみた。',''),
 L('free_plains_2','villager','','They charged us to bury him.','葬るのにも、金を取られた。',''),
 L('free_war_1','villager','','They took both my sons. One for each side.','息子を二人とも、取られた。両軍に、ひとりずつ。',''),
 L('free_war_2','villager','','You hear the drum at night. Then you hear it closer.','夜に太鼓が聞こえる。それから……近くで聞こえる。',''),
 L('free_cedar_1','villager','','He had your hat. He had your walk.','あんたの笠をかぶってた。歩き方も、あんただった。',''),
 L('free_cedar_2','villager','','We burned the beds ourselves, after.','寝床は、後で自分たちで焼いた。',''),
 L('free_blossom_1','villager','','The store is full. We are allowed to guard it.','蔵は、満杯だ。わしらは、番をすることだけ許されてる。',''),
 L('free_blossom_2','villager','','My youngest weighed less every week. They wrote it down.','末の子は、毎週軽くなった。奴らは、それを書き留めた。',''),
 L('free_shore_1','villager','','The boats come home. That is the worst part.','舟は、戻ってくる。それが一番、つらい。',''),
 L('free_shore_2','villager','','Do not take anything that washes up.','流れ着いた物は、拾うな。',''),
 L('free_snow_1','villager','','If a lamp goes out up there, do not be outside.','上の灯が消えたら、外に出るな。',''),
 L('free_snow_2','villager','','She dances when somebody is lost.','誰かが迷うと、あの女は舞う。',''),
 L('free_west_1','villager','','The road is swept every morning. Nobody sweeps it.','道は毎朝、掃かれている。誰も、掃いていないのに。',''),
 L('free_west_2','villager','','They all left when he came. He never asked them to.','あの男が来ると、皆、出ていった。頼まれもしないのに。',''),

 // ---- People with names.
 L('tetsu_1','elder','Tetsu the smith','I dug that grave. I dug it deep.','あの墓は、わしが掘った。深く、掘った。','Stares. Low.'),
 L('tetsu_2','elder','Tetsu the smith','I can keep an edge on that. What else?','刃は、研いでやれる。他には？',''),
 L('tetsu_3','elder','Tetsu the smith','Above Tensui Cave. My master climbed it once with a sword and came down with something else. It looked like the same sword.','てんすいの洞の上だ。師匠は刀を持って登り……別の物を持って下りてきた。同じ刀に、見えたがな。',''),
 L('tetsu_4','elder','Tetsu the smith','Bring cold metal. If it is magic you want, that is not a smith’s work. There is a rock on the island in the lake.','冷たい鉄を持ってこい。術が欲しいなら、それは鍛冶の仕事じゃない。湖の島に、岩がある。',''),
 L('tetsu_5','elder','Tetsu the smith','It was for a bell. Do not ask about the bell.','鐘のための物だった。鐘のことは、聞くな。',''),
 L('tetsu_6','elder','Tetsu the smith','Tensui Cave. My master’s apprentice was a slow walker. It cannot be far in.','てんすいの洞だ。師匠の弟子は、足が遅かった。そう奥ではあるまい。',''),
 L('tetsu_7','elder','Tetsu the smith','That drawing. Where did you…','その絵……どこで……。',''),
 L('tetsu_8','elder','Tetsu the smith','My master’s hammer. The handle is hollow. I always knew. I never looked.','師匠の槌だ。柄が空洞なのは、知っていた。覗いたことは、なかった。',''),
 L('sato_1','elder','Old Sato','I count the soldiers while they count us. They have lost more.','奴らがわしらを数える間、わしは奴らを数える。減ったのは、奴らのほうだ。',''),
 L('sato_2','elder','Old Sato','The path behind the village goes up to the old watch post. You can see the whole valley and who is in it.','村の裏の道を登れば、古い見張り台だ。谷じゅうと、そこにいる者が見える。',''),
 L('burner_1','soldier','a charcoal burner','Isamu is the one who walks. The others wait for you.','歩いてくるのは、いさむだけだ。他は、待っている。',''),
 L('burner_2','soldier','a charcoal burner','My cart is faster empty. That is the joke. It is always empty.','荷車は、空のほうが速い。笑い話さ。いつも空だからな。',''),
 L('ichiro_1','soldier','Ichiro','For you, less. My cousin has her husband back.','あんたには、安くする。従妹の亭主が、戻ったんだ。',''),
 L('ichiro_2','soldier','Ichiro','Everything here was paid for. Once.','ここの物は全部、払ってある。一度はな。',''),
 L('weaver_1','woman','a weaver','The river ran red for two days. People said it was the dye. We let them.','川は二日、赤かった。染料のせいだと、皆言った。言わせておいた。',''),
 L('weaver_2','woman','a weaver','Wash your cuffs. Cold water, not hot.','袖口を洗いなさい。湯じゃなく、水で。',''),
 L('farmer_1','elder','a farmer','A toll going out and a toll coming in. I pay to stand still.','出るにも関、入るにも関。じっとしてるだけで、金を取られる。',''),
 L('fisher_1','elder','a fisher','The sand is black because it remembers. Or because of the rock. My wife says the rock.','砂が黒いのは、覚えているからだ。それとも、岩のせいか。女房は、岩だと言う。',''),
 L('fisher_2','elder','a fisher','Something walks in the marsh in the north. It walks like my uncle.','北の沼を、何かが歩いている。叔父と、同じ歩き方だ。',''),
 L('fwife_1','woman','a fisher’s wife','Six rings. I count them every night in case he changes his mind.','鐘は六つ。毎晩、数えるの。あの人の気が、変わるかもしれないから。',''),
 L('rin_1','soldier','Rin','Salt, rope and bandages. That is the whole sea.','塩と、縄と、包帯。海はそれで全部だ。',''),
 L('sailor_1','elder','an old sailor','Six boats. If you find the seventh, do not tell me.','舟は六艘。七艘目を見つけても、わしには言うな。',''),
 L('sailor_2','elder','an old sailor','Six boats went out to six rocks. None came home. I rowed behind the last one until I lost the sound of it.','六艘が、六つの岩へ出た。一艘も戻らなかった。最後の舟の後を漕いだが……やがて、音も聞こえなくなった。',''),
 L('sailor_3','elder','an old sailor','The carved names still hang in the boathouse at the Ruined Castle. Turn them over. They wrote the way on the back.','名を彫った板は、まだ廃城の舟小屋に掛かっている。裏返せ。行き先が、裏に書いてある。',''),
 L('merchant_1','elder','a merchant','The collectors take a third. So do I, on top.','取り立ては三分の一。わしも、その上に三分の一だ。',''),
 L('merchant_2','elder','a merchant','No third today. Take your time.','今日は、三分の一はなしだ。ゆっくり見ていけ。',''),
 L('dock_1','soldier','a dock worker','We unload it, they count it, it goes north. We have never seen what comes back.','俺たちが降ろし、奴らが数え、北へ運ぶ。戻ってくる物は、見たことがない。',''),
 L('chiyo_1','woman','Chiyo','We ran. I looked back once. I wish I had not.','私たちは逃げた。一度だけ、振り返った。……振り返らなければ、よかった。','She saw what happened to you.'),
 L('chiyo_2','woman','Chiyo','The rice came up in the old field. Nobody planted it.','古い田に、稲が出た。誰も、植えていないのに。',''),
 L('chiyo_3','woman','Chiyo','There is always a bowl for you here.','ここには、いつも、あなたの椀がある。','The only kind line. Still quiet, not warm.'),
 L('chiyo_4','woman','Chiyo','They will come back. They do not like unfinished work.','あいつらは、また来る。やりかけの仕事が、嫌いだから。',''),
 L('farmer_2','elder','a farmer','Twelve houses. We count them too.','家は十二軒。わしらも、数えている。',''),
 L('roadkeeper_1','elder','a road keeper','East, the Toll Keeper. He used to pay soldiers. Now he is paid for them.','東には、関守がいる。昔は兵に金を払っていた。今は、兵の代金を受け取っている。',''),
 L('roadkeeper_2','elder','a road keeper','Grass taller than a man, and no wind, and it moves. Do not stop there.','人の背より高い草。風もないのに、揺れる。そこで、止まるな。',''),
 L('roadkeeper_3','elder','a road keeper','There is a stand by the river bridge. They use it on market days.','川の橋のそばに、台がある。市の日に、使われる。',''),
 L('suzu_1','woman','Suzu the hunter','Four of them. Two with spears by the path. You will hear the knife before you see it.','四人。道の脇に、槍が二人。刃は、見る前に音で分かる。','Hunter, clipped.'),
 L('suzu_2','woman','Suzu the hunter','Stand still. You have walked past four people to get here. They are all still watching you.','動かないで。ここまでに、四人の前を通った。皆、まだあなたを見ている。',''),
 L('suzu_3','woman','Suzu the hunter','They cut the grove for spears. I cut them for the grove. Help me and I will show you how to see.','奴らは槍のために竹を切る。私は竹のために、奴らを切る。手を貸せば、見る術を教える。',''),
 L('suzu_4','woman','Suzu the hunter','The grove is louder. Good.','竹林が、騒がしくなった。いい。',''),
 L('suzu_5','woman','Suzu the hunter','Stalks that are cut stay cut. People grow back.','切った竹は、戻らない。人は、また生えてくる。',''),
 L('shrine_1','woman','the shrine keeper','The man with the broken horn. Every month he buys thirty-one prayer strips and pays for thirty-two.','角の折れた兜の男。毎月、札を三十一枚買って、三十二枚分、払っていく。',''),
 L('shrine_2','woman','the shrine keeper','I asked who the last one was for. He said, for himself.','最後の一枚は誰のためかと、聞いた。自分のためだと、言った。',''),
 L('shrine_3','woman','the shrine keeper','The old field hospital. South of the road, between the bamboo and the outpost. He will know you are there. He always knows who is at the gate.','古い野戦の療所。道の南、竹林と砦の間。あなたが来たことは、知られる。門に誰がいるか、あの男はいつも分かっている。',''),
 L('shrine_4','woman','the shrine keeper','The dead do not hate you. They only have nothing else to do.','死者は、あなたを憎んではいない。他に、することがないだけ。',''),
 L('hermit_1','elder','the hermit','People climb up here to ask how to win.','皆、勝ち方を聞きに、ここまで登ってくる。','Very old, amused.'),
 L('kanjo_1','elder','Kanjō the bell keeper','A child. All these years I rang for six because I could not write seven.','子供、だったのか。この年月、六つ鳴らしてきた。七つ目が、書けなかったからだ。',''),
 L('kanjo_2','elder','Kanjō the bell keeper','Six. Every evening six. Do not ask me again.','六つ。毎晩、六つだ。二度と聞くな。',''),
 L('kanjo_3','elder','Kanjō the bell keeper','You counted too. Nobody counts.','あんたも、数えたのか。誰も、数えんのに。',''),
 L('hana_1','woman','Hana the dyer','Did the net mender still have it?','網直しは、まだ持っていた？',''),
 L('hana_2','woman','Hana the dyer','Blue takes nine dips. Red takes one. People find that strange.','藍は九度、漬ける。紅は一度。皆、不思議がる。',''),
 L('hana_3','woman','Hana the dyer','The red sash? My son’s. He said to leave it out until he came back for it.','赤い帯？ 息子のよ。取りに戻るまで、出しておけと言ってた。',''),
 L('hana_4','woman','Hana the dyer','There is a letter under the indigo vat. I have not read it. I know what it says.','藍甕の下に、文がある。読んでいない。何が書いてあるかは、分かってる。',''),
 L('bunta_1','elder','Bunta the net mender','A net is mostly holes. That is what makes it work.','網は、ほとんど穴だ。だから、役に立つ。',''),
 L('bunta_2','elder','Bunta the net mender','Took me a year to untie that knot. I tied it again after. Seemed wrong to leave it.','あの結び目をほどくのに、一年かかった。後で、また結んだ。ほどいたままじゃ、悪い気がしてな。',''),
 L('umi_1','woman','Umi the shell collector','The northern island. It greets the moon first.','北の島よ。真っ先に、月を迎える。',''),
 L('umi_2','woman','Umi the shell collector','I keep the blue glass. It is the only thing the sea gives back nicer.','青い硝子を、集めてるの。海が綺麗にして返すのは、それだけだから。',''),
 L('umi_3','woman','Umi the shell collector','Blue glass. There was a bottle below the south pier. Still corked. I did not like the sound it made.','青い硝子。南の桟橋の下に、瓶があった。栓をしたまま。……嫌な音が、したわ。',''),
 L('rope_v1','elder','a villager','He hid rice. Six bowls of it. That is the whole crime.','米を隠した。椀に六杯。罪は、それだけだ。','Whispered at an execution.'),
 L('rope_v2','soldier','a villager','Do not look at her. If you look at her you will do something.','あの女を見るな。見たら……何か、しちまう。',''),
 L('rope_v3','woman','a villager','My husband built that stand. He thought it was for market day.','あの台は、夫が作ったの。市の日のためだと、思ってた。',''),
 L('haru_1','soldier','Haru','My hands. I cannot feel my hands. Is she… are they here?','手が……手の感覚がない。あいつは……二人は、いるのか？','Just cut loose. Shaking.'),
 L('haru_2','soldier','Haru','I still wake up when somebody drops a bowl. Then I hear her laugh.','誰かが椀を落とすと、今でも目が覚める。それから……あの子の笑い声が、聞こえる。',''),
 L('haru_3','soldier','Haru','I fixed the stand. It is a market table now.','あの台は、直した。今は、市の台だ。',''),
 L('aki_1','woman','Aki','Give him the child. Haru, take her, I cannot stop shaking.','この子を、あの人に。ハル、抱いて。震えが、止まらない。',''),
 L('aki_2','woman','Aki','We are in Yuzen. Whatever you need. I do not care what they ask us about you.','私たちは、ゆうぜんにいる。何でも言って。あなたのことを何と聞かれても、構わない。',''),
 L('aki_3','woman','Aki','She has started pointing at men with hats and saying your name. It is getting us into trouble.','あの子、笠の男を指さして、あなたの名を言うようになったの。困ったものよ。',''),
 L('officer_1','elite','Officer','He is guilty. She is loud. Stand with the others.','こいつは罪人だ。女はうるさい。他の者と、並んでいろ。','Bored cruelty.'),
 L('officer_2','elite','Officer','Come back with money or do not come back.','金を持って戻れ。でなければ、二度と来るな。',''),
 L('officer_3','elite','Officer','A clerical error. It happens.','帳簿の誤りだ。よくあることさ。',''),
 L('officer_4','elite','Officer','Say that again with your hand off the sword.','刀から手を離して、もう一度言ってみろ。',''),
 L('sota_1','soldier','Sota','He walked off the wall at night. I am the one they sent because I know where he would go.','こいつは夜、城壁から逃げた。行き先を知ってるから、俺が遣わされた。',''),
 L('jun_1','soldier','Jun','You have one coat between you and winter. I took it. That is what this is about. The coat.','冬を越す外套は、一枚だけ。俺が持ち出した。それだけの話だ。外套のな。',''),
 L('sota_2','soldier','Sota','I never found you. It was dark. It was very dark, Jun.','見つからなかった。暗かったんだ。本当に暗かったんだ、ジュン。',''),
 L('jun_2','soldier','Jun','They will ask me to count the village next week. I will count it wrong.','来週、村を数えろと言われる。数え間違えてやる。',''),
 L('jun_3','soldier','Jun','Both of us?','二人ともか？',''),
 L('sota_3','soldier','Sota','Like when we were small.','ガキの頃みたいにな。',''),
 L('jun_4','soldier','Jun','Enough. Enough.','もういい。もういい。',''),
 L('sota_4','soldier','Sota','Did you see that? He did the thing with the elbow. Father’s thing.','見たか？ 肘の、あれをやった。親父の癖だ。',''),
 L('oldman_1','elder','an old man','My brother wanted the black sand. I can carry him or I can carry myself. Not both, it turns out.','兄は、黒い砂浜を望んだ。兄を運ぶか、自分を運ぶか。両方は、無理らしい。',''),
 L('oldman_2','elder','an old man','He is not heavy. Only, do not run with him. He hated being hurried.','重くはない。ただ、走るな。急かされるのが、嫌いな人だった。',''),
 L('noriko_1','woman','Noriko','The outpost by the river. He wears my father’s belt.','川沿いの砦よ。あの人は、父の帯を締めてる。',''),
 L('noriko_2','woman','Noriko','I want this name off this stone. I paid for it. He is not under it.','この石から、名を消したいの。金を払ったのに。あの人は、ここに眠っていない。',''),
 L('noriko_3','woman','Noriko','He is a captain at the River Outpost. New name. New wife. Same belt.','川の砦で、隊長をしてる。名も新しく、妻も新しい。帯だけ、同じ。',''),
 L('noriko_4','woman','Noriko','That is the belt.','その帯よ。',''),
 L('table_f1','elder','a farmer','Sit, sit. My wife, my son and I were about to eat.','さあ、座って。女房と息子と、これから飯にするところで。','Too cheerful. Hiding a daughter.'),
 L('table_f2','elder','a farmer','She is seven. They take them at eight.','七つです。八つになると、連れていかれる。',''),
 L('table_f3','elder','a farmer','How did you know?','どうして、分かったんです？',''),
 L('table_f4','elder','a farmer','No. No, sir. Please eat.','いえ。いえ、旦那。どうぞ、召し上がって。','Sweating.'),
 L('painter_1','soldier','the painter','I gave you a chin. You never had a chin.','顎を描き足してやった。あんたには、顎がなかった。',''),
 L('painter_2','soldier','the painter','Best nose in the province. I am sorry.','国一番の鼻だ。すまんな。',''),
 L('painter_3','soldier','the painter','Do not move. No, keep the frown. …Oh.','動くな。いや、そのしかめ面のままで。……あ。',''),
 L('painter_4','soldier','the painter','They pay me two coins a poster. Nobody told me you would come to check.','一枚につき、二文だ。本人が確かめに来るとは、聞いてない。',''),
 L('painter_5','soldier','the painter','I could make a mistake. Mistakes are twenty coins.','描き間違えることも、できる。間違いは、二十文だ。',''),
 L('painter_6','soldier','the painter','Hinata. I drew that too. They did not want to buy it.','ひなたも、描いた。誰も、買いたがらなかった。',''),
 L('ono_1','elder','Captain Ono’s man','Halt. Two coins. By order of Captain Ono, until relieved.','止まれ。二文だ。交代あるまで、おの隊長の命により。','An old soldier still at his post.'),
 L('ono_2','elder','Captain Ono’s man','Thank you. Most people just walk past.','かたじけない。皆、素通りしていく。',''),
 L('ono_3','elder','Captain Ono’s man','…Relieved. Yes, sir. Permission to sit down, sir.','……交代。はっ。座っても、よろしいでしょうか。','Voice breaking.'),
 L('ono_4','elder','Captain Ono’s man','Who won?','どちらが、勝ったのです？',''),
 L('inn_1','woman','the innkeeper','Three guests. One of them paid with a poster folded inside the coins. Yours.','客は三人。一人が、銭に手配書を包んで払った。あなたのよ。',''),
 L('inn_2','woman','the innkeeper','I do not know which one. I would like to know before you sleep here.','どの客かは、分からない。あなたがここで眠る前に、知りたいの。',''),
 L('inn_3','soldier','the salt seller','My hands are clean because I wash them.','手が綺麗なのは、洗ってるからだ。','Lying.'),
 L('mendicant_1','elder','A monk','You are looking for something. It knows.','探しものか。……あちらも、気づいておる。','A wandering monk at night. Dry, quiet, not kind.'),
 L('mendicant_2','elder','A monk','Do not thank me. You have not been there yet.','礼はいらん。まだ、着いてもおらん。','Handing over a strip of paper. Flat.'),
 L('mendicant_3','elder','A monk','I only carry them. I do not read them.','運ぶだけよ。……読みはせん。','Lowered eyes. A little afraid of what he carries.'),
 L('monk_1','elder','a monk','I am walking to Mizu Shrine. I have been walking there for a month. I may not want to arrive.','みずの社へ、向かっている。ひと月、歩いている。……着きたくないのかもしれん。',''),
 L('saltseller_1','soldier','a salt seller','Salt, from Kiyomi. Long road. My hands? Soft. My mother says so too.','きよみの塩だ。長い道のりさ。手？ 柔らかいよ。母も、そう言う。',''),
 L('cough_1','soldier','a man with a cough','I left the army. Can you tell? Everybody can tell.','兵を、抜けた。分かるか？ 誰にでも、分かる。','[coughs] first.'),
 L('snow_1','soldier','a man in the snow','She is just ahead. She walks fast. See? Her feet.','すぐ先にいる。足が速いんだ。ほら……足跡だ。','Frozen, smiling wrongly.'),
 // Round 3: people you save on the road, and the pale men who wait (encounters.js plays them by id). The boy (7, 8) is the Ayame voice pitched up afterwards.
 {id:'thanks_1',who:'A villager',role:'elder',strict:true,en:'Thank you. I thought the ground had me.',ja:'ありがとう…土に呑まれると思った。'},
 {id:'thanks_2',who:'A villager',role:'elder',strict:true,en:'Bless your hands. Now go, before more of them come.',ja:'その手に感謝を。さあ行け、奴らがまた来る前に。'},
 {id:'thanks_3',who:'A villager',role:'soldier',strict:true,en:'I owe you my life. I will not forget your face.',ja:'命の恩人だ。その顔は忘れない。'},
 {id:'thanks_4',who:'A villager',role:'soldier',strict:true,en:'They would have killed me for a sack of rice. Thank you.',ja:'米一俵で殺されるところだった。ありがとう。'},
 {id:'thanks_5',who:'A villager',role:'narrator',strict:true,en:'Thank you… thank you. I have to get home to my children.',ja:'ありがとう…ありがとう。子供たちのところへ帰らないと。'},
 {id:'thanks_6',who:'A villager',role:'narrator',strict:true,en:'Thank you. They will not come back for me, will they?',ja:'ありがとう。もう…あいつら、来ないよね？'},
 {id:'thanks_7',who:'A villager',role:'ayame',strict:true,en:'Thank you, sir! I will run, I will run!',ja:'ありがとう、お侍さん！逃げます、逃げます！'},
 {id:'thanks_8',who:'A villager',role:'ayame',strict:true,en:'My father said you were dead. Thank you.',ja:'父さんは、あなたは死んだって言ってた。ありがとう。'},
 {id:'stranger_1',who:'The stranger',role:'shogun',strict:true,en:'I have been waiting for you.',ja:'待っていたぞ。'},
 {id:'stranger_2',who:'The stranger',role:'shogun',strict:true,en:'I have been waiting for you. Longer than you know.',ja:'待っていた。お前が思うより、ずっと長く。'},
 {id:'stranger_3',who:'The stranger',role:'shogun',strict:true,en:'I have been waiting for you, Sanada.',ja:'待っていたぞ、真田の者よ。'},
 // Round 4: the lines the side stories need (approved: 21 lines). story_thief_1 is the Ayame voice pitched up afterwards (a boy).
 {id:'story_table_1',who:'',role:'narrator',en:'Five bowls. Three people. Outside, the dog watches the north road.',ja:'椀が五つ。人は三人。外で、犬が北の道を見ている。'},
 {id:'story_table_2',who:'',role:'narrator',en:'Who is under the floor?',ja:'床の下に、誰がいる。'},
 {id:'story_table_3',who:'',role:'narrator',en:'It is good rice. Nobody speaks until you leave.',ja:'うまい飯だ。お前が去るまで、誰も口をきかない。'},
 {id:'story_ono_1',who:'',role:'narrator',en:'Captain Ono has been dead for six years. The man’s collar is clean.',ja:'小野隊長は、六年前に死んだ。男の襟は、今も白い。'},
 {id:'story_ono_2',who:'',role:'narrator',en:'You stand straight, the way you used to. You give him the old salute.',ja:'昔のように、背を伸ばす。古い礼を返す。'},
 {id:'story_sota',who:'',role:'narrator',en:'Sota’s hand rests on his sword. He does not want it to.',ja:'宗太の手が、刀にかかる。望んでではない。'},
 {id:'story_thief_1',who:'',role:'ayame',en:'I can give it back. It is a bit used.',ja:'返すよ。……少し、使ったけど。'},
 {id:'story_thief_2',who:'',role:'narrator',en:'There is an arrowhead in his calf. It has been there a while.',ja:'ふくらはぎに、矢じり。だいぶ前からだ。'},
 {id:'story_stone',who:'',role:'narrator',en:'She works for an hour. She leaves the name. She changes the date.',ja:'一刻、彫り続けた。名は残す。日付だけ、変えた。'},
 {id:'story_bell',who:'',role:'narrator',en:'She ties it on the stone horse. She does not cry until it rings.',ja:'石の馬に、鈴を結ぶ。鳴るまで、泣かなかった。'},
 {id:'story_pass_1',who:'',role:'narrator',en:'She has been here since the first snow of a year long past. She is holding half of a comb.',ja:'遠い年の初雪から、ここにいる。櫛の半分を、握ったまま。'},
 {id:'story_pass_2',who:'',role:'narrator',en:'When you look back toward the pass, nobody is standing there.',ja:'峠を振り返る。もう、誰も立っていない。'},
 {id:'story_flags',who:'',role:'narrator',en:'Two flags. The same hand sewed both.',ja:'旗が二つ。縫ったのは、同じ手だ。'},
 {id:'story_farmer',who:'',role:'narrator',en:'Under the hat, a farmer. The sword is tied to his hand.',ja:'笠の下は、百姓だった。刀は、手に縛ってある。'},
 {id:'story_ring',who:'',role:'narrator',en:'There is a ring in it. It is still on.',ja:'中に、指輪。まだ、はまっている。'},
 {id:'story_ropes',who:'',role:'narrator',en:'Six ropes. Nobody on them.',ja:'縄が六本。誰も、いない。'},
 {id:'story_nails',who:'',role:'narrator',en:'Fingernails in the wood.',ja:'板に、爪が残っている。'},
 {id:'story_lamps',who:'',role:'narrator',en:'They did what she told them. They stood still.',ja:'言われた通りにした。じっと、立っていた。'},
 {id:'story_son',who:'',role:'old',en:'My son wrote this. I cannot read it any more. Take it.',ja:'倅が書いた。もう、読めん。持っていけ。'},
 {id:'story_door',who:'',role:'narrator',en:'The door opens the width of one eye, then closes.',ja:'戸が、目ひとつ分だけ開いて、閉じた。'},
 {id:'story_seven',who:'',role:'narrator',en:'Seven commanders. Seven swords. The temple steps are open.',ja:'七人の将。七つの刀。寺の石段が、開いた。'},
]

// ---- Short exchanges when a fight starts. e: the enemy, p: You. Rare, never twice in a row.
// kinds: enemy ranks that may say it. label: the name in the subtitle. role: the enemy's voice.
const X=(id,kinds,label,role,...parts)=>({id,kinds,label,role,parts:parts.map(([w,en,ja,note],i)=>({id:id+'_'+'abcd'[i],w,en,ja,note:note||''}))})
const MEN=['Recruit','Duelist','Spearman','Heavy','Captain','Hunter','Hunter Knives','Knife Thrower','Hatamoto','Hatamoto Spear']
// Retired 2026-12-21: these assume the old opening (Kuroda killed, a grave, Masanori finishing him). The audio stays on disk; the game no longer plays them.
const retired=new Set(['x_samurai_1','x_samurai_3','x_samurai_5','x_soldier_5','x_captain_3','x_captain_4'])
export const exchanges=[
 X('x_samurai_1',['Duelist'],'Samurai','soldier',['e','I heard you were dead.','死んだと、聞いたが。'],['p','So did I.','俺もだ。'],['e','Better keep it that way.','ならば……そのままでいろ。']),
 X('x_samurai_2',['Duelist'],'Samurai','soldier',['e','Draw.','抜け。'],['p','It is drawn.','もう、抜いている。']),
 X('x_samurai_3',['Duelist'],'Samurai','soldier',['e','They say you killed Kuroda.','くろだを斬ったと、聞く。'],['p','They say a lot.','噂は、多い。']),
 X('x_samurai_4',['Duelist'],'Samurai','soldier',['e','My master trained me for twenty years.','師に、二十年鍛えられた。'],['p','Then he wasted twenty years.','ならば、師は二十年を無駄にした。']),
 X('x_samurai_5',['Duelist'],'Samurai','soldier',['e','Is it true? You crawled out of your grave?','本当か。墓から、這い出たというのは。'],['p','It was not deep enough.','浅い墓だった。']),
 X('x_samurai_6',['Duelist'],'Samurai','soldier',['e','You fight without honor.','誇りもなく、戦うか。'],['p','I fight.','戦うだけだ。']),
 X('x_soldier_1',['Recruit'],'Soldier','soldier',['e','I was there that night.','あの夜……俺も、いた。'],['p','Then you know what happened.','なら、何があったか知っているな。'],['e','I do.','……ああ。','Quiet. He knows he dies.']),
 X('x_soldier_2',['Recruit'],'Soldier','soldier',['e','I have a family.','俺には、家族がいる。','Pleading.'],['p','So did they.','奴らにも、いた。']),
 X('x_soldier_3',['Recruit'],'Soldier','soldier',['e','The bounty is enough for a house.','賞金があれば、家が建つ。'],['p','It will be enough for a grave.','墓なら、建つ。']),
 X('x_soldier_4',['Recruit'],'Soldier','soldier',['e','Stay back! I mean it!','下がれ！ 本気だぞ！','[shouting, voice cracking]'],['p','You don’t.','本気ではない。']),
 X('x_soldier_5',['Recruit'],'Soldier','soldier',['e','Orders are orders.','命令は、命令だ。'],['p','Kuroda said that too.','くろだも、そう言った。']),
 X('x_soldier_6',['Recruit'],'Soldier','soldier',['e','Is that blood yours?','その血は……貴様のか？'],['p','No.','いや。']),
 X('x_spear_1',['Spearman','Hatamoto Spear'],'Spearman','soldier',['e','I have the reach.','間合いは、こちらが上だ。'],['p','And the fear.','恐れもな。']),
 X('x_spear_2',['Spearman'],'Spearman','soldier',['e','Stay where you are.','そこを、動くな。'],['p','Come and move me.','動かしてみろ。']),
 X('x_spear_3',['Spearman'],'Spearman','soldier',['e','My father held this road.','この道は、父が守った。'],['p','Then he knew when to leave.','ならば、退き時も知っていたはずだ。']),
 X('x_brute_1',['Heavy'],'Brute','soldier',['e','I break men like you.','貴様のような奴は、叩き潰してきた。','Deep, slow.'],['p','Men like me come back.','俺のような奴は、戻ってくる。']),
 X('x_brute_2',['Heavy'],'Brute','soldier',['e','Little man.','小男め。'],['p','Big grave.','大きな墓になるな。']),
 X('x_brute_3',['Heavy'],'Brute','soldier',['e','Kneel, and it’s quick.','跪け。楽に、死なせてやる。'],['p','I knelt once.','跪いたことは、一度ある。']),
 X('x_captain_1',['Captain'],'Captain','elite',['e','Form up! Do not let him through!','隊列を組め！ 通すな！','[shouting]'],['p','They won’t hold.','持たんぞ。']),
 X('x_captain_2',['Captain'],'Captain','elite',['e','The Shogun pays for your head.','将軍が、貴様の首に金を払う。'],['p','Then come and collect it.','なら、取りに来い。']),
 X('x_captain_3',['Captain'],'Captain','elite',['e','I have buried better men than you.','貴様より上の男を、何人も葬った。'],['p','Someone buried me too.','俺も一度、葬られた。']),
 X('x_captain_4',['Captain'],'Captain','elite',['e','Masanori should have finished you.','まさのりが、仕留めておくべきだった。'],['p','He did.','仕留めたさ。']),
 X('x_hunter_1',['Hunter','Hunter Knives','Knife Thrower'],'Bounty hunter','elite',['e','Nothing personal.','恨みは、ない。','Dry, bored.'],['p','It rarely is.','恨みなど、滅多にない。']),
 X('x_hunter_2',['Hunter','Hunter Knives'],'Bounty hunter','elite',['e','Dead or alive, the poster says.','生死を問わず、と手配書にある。'],['p','Both, then.','ならば、両方だ。']),
 X('x_hunter_3',['Hunter','Hunter Knives','Knife Thrower'],'Bounty hunter','elite',['e','I tracked you for nine days.','九日、追ってきた。'],['p','You should have stopped at eight.','八日で、止めておくべきだったな。']),
 X('x_hunter_4',['Hunter','Hunter Knives'],'Bounty hunter','elite',['e','Where are the others who came for you?','お前を追った連中は、どこだ。'],['p','Ask the crows.','烏に聞け。']),
 X('x_hunter_5',['Hunter','Knife Thrower'],'Bounty hunter','elite',['e','Your head is worth more than my house.','貴様の首は、俺の家より高い。'],['p','Your house will be empty.','家は、空き家になる。']),
 X('x_hatamoto_1',['Hatamoto','Hatamoto Spear'],'Hatamoto','elite',['e','You are in the Shogun’s land.','ここは、将軍の地だ。','Formal, cold.'],['p','I know where I am.','分かっている。']),
 X('x_hatamoto_2',['Hatamoto','Hatamoto Spear'],'Hatamoto','elite',['e','Turn back. This is the last courtesy.','引き返せ。これが、最後の情けだ。'],['p','Keep it.','取っておけ。']),
 X('x_hatamoto_3',['Hatamoto'],'Hatamoto','elite',['e','The Shogun does not see you.','将軍は、貴様など見ておられぬ。'],['p','He will.','いずれ、見る。']),
 X('x_hatamoto_4',['Hatamoto','Hatamoto Spear'],'Hatamoto','elite',['e','We are his blade.','我らは、将軍の刃。'],['p','Blades break.','刃は、折れる。']),
 X('x_any_1',MEN,null,null,['e','Who are you?','何者だ。'],['p','A dead man.','死人だ。']),
 X('x_any_2',MEN,null,null,['e','Last chance to run.','逃げるなら、今だ。'],['p','For you.','お前がな。']),
 X('x_any_3',MEN,null,null,['e','You’re alone?','一人か？'],['p','So are you. Now.','お前もな。今からは。']),
 X('x_any_4',MEN,null,null,['e','I’ve heard of you.','噂は、聞いている。'],['p','Then you know how this ends.','ならば、結末も知っているな。']),
 X('x_any_5',MEN,null,null,['e','Wait— I—','待て、俺は——','[panicked]'],['p','No.','待たん。'])
].filter(x=>!retired.has(x.id))
// Labels and voices for the shared exchanges.
export const kinds={Recruit:['Soldier','soldier'],Duelist:['Samurai','soldier'],Spearman:['Spearman','soldier'],Heavy:['Brute','soldier'],Captain:['Captain','elite'],Hunter:['Bounty hunter','elite'],'Hunter Knives':['Bounty hunter','elite'],'Knife Thrower':['Knife thrower','soldier'],Hatamoto:['Hatamoto','elite'],'Hatamoto Spear':['Hatamoto','elite']}
// A shared exchange is recorded once per voice that can speak it: <id>_<letter>.<role>.mp3 for the enemy part.

// ---- Sounds without words. Each kind has its own voice; files voices/vox/<kind>/<set>_<n>.mp3.
const death=['[agonized scream] ぐああああっ！','[choking] がはっ……','[screaming] うわああああっ！','[gasping, dying] あ……がっ……','[shrill scream] ぎゃああああっ！','[dying groan] うっ……ぐ……','[cut-off scream] ぐあっ——'],
 pain=['[pained grunt] ぐっ！','[grunts] うっ！','[hiss of pain] っつ……！','[yelps] ぐあっ！','[groans] ぬう……っ','[sharp cry] がっ！'],
 effort=['[battle shout] でやあっ！','[grunts] ふんっ！','[roaring] うおおおっ！','[shouts] せいっ！','[effort] ぬんっ！','[yelling] おおおっ！'],
 cry=['[war cry] うおおおおっ！','[shouting] 斬れ！','[shouting] かかれ！','[shouting] 奴だ！ 囲め！','[shouting] 逃がすな！','[shouting] 首を取れ！'],
 flee=['[panicked] ひいっ！','[terrified] 化け物だ！','[screaming] 逃げろ！','[panicked] 嫌だ、嫌だ……！','[terrified] 助けてくれ！','[panicked shouting] 引け、引けえっ！']
export const vox={
 soldier:{role:'soldier',death,pain,effort,cry,flee},
 elite:{role:'elite',death:death.slice(0,6),pain,effort,cry:['[commanding shout] 囲め！ 一斉にかかれ！','[shouting] 将軍の御為に！','[war cry] うおおおおっ！','[cold shout] 斬り捨てろ！','[shouting] 逃がすな！','[shouting] 首を持ち帰れ！'],flee:['[panicked] 引け、引けえっ！','[terrified] あれは人じゃない！','[panicked] 下がれ！ 下がれ！','[gasping] 冗談じゃねえ……！','[terrified] 化け物め……！','[screaming] 逃げろ！']},
 you:{role:'you',pain:['[low grunt] っ……','[sharp exhale] ぐっ','[grunts quietly] ん……っ','[hiss] っつ','[pained breath] ふっ……','[stifled grunt] ぐ……'],effort:['[sharp exhale] ふっ！','[low kiai] はっ！','[grunt] ぬんっ','[exhales hard] はあっ！','[quiet kiai] せいっ','[low shout] おおっ！','[breath] ふんっ','[short kiai] っは！'],death:['[last breath] ……っ','[choked groan] ぐ……あ……','[falling, breath leaving] はっ……','[quiet groan] う……'],kill:['[low, final] ……終わりだ。','[cold breath] ふっ……','[low kiai, long] はああっ！','[exhale through teeth] ……っ']},
 boss_a:{role:'sin_a',pain:['[deep grunt] ぬうっ','[growls] ぐぅっ……','[angry hiss] ちっ……'],effort:['[deep roar] おおおっ！','[cold shout] はあっ！','[grunt] ふんっ！'],death:['[long dying breath] ああ……','[choking laugh] く……くく……']},
 boss_b:{role:'sin_b',pain:['[deep grunt] ぬうっ','[growls] ぐおっ……','[angry snarl] ぐぅ……'],effort:['[roaring] うおおおおっ！','[shouts] でやあっ！','[heavy grunt] ぬんっ！'],death:['[dying roar] ぐおお……','[long dying groan] う……おお……']},
 masanori:{role:'masanori',pain:['[quiet grunt] ……っ','[breath through teeth] ふっ……','[low grunt] む……'],effort:['[low kiai] はっ！','[exhale] ふっ！','[quiet shout] せいっ！'],death:['[last breath] ……ふう','[quiet groan] ぐ……']},
 ayame:{role:'ayame',pain:['[sharp breath] っ……','[hiss] ふっ……','[low gasp] あっ……'],effort:['[short breath] はっ！','[low cry] せいっ！','[exhale] ふっ……'],death:['[long last breath] ああ……','[soft gasp] ……っ']},
 shogun:{role:'shogun',pain:['[ancient groan] ぬう……','[hollow grunt] む……っ','[deep breath] ふう……'],effort:['[deep cold shout] はあっ！','[low roar] おおお……！','[grunt] ふんっ'],death:['[long ancient breath] ああ……ああ……','[whispered] ……まだ……']},
 dead:{role:'shogun',pain:['[hollow breath] はあ……','[hollow groan] う……'],effort:['[whispered hiss] しっ……','[hollow exhale] ふううう……'],death:['[fading moan] おお……ぉ……','[whispered sigh] ……ああ']}
}
// Which vocal voice an enemy uses.
export const voxOf=e=>{const r=e.rank||{};if(r.sin==='Pride')return 'masanori';if(r.sin==='Lust')return 'ayame';if(r.sin==='Greed'||r.sin==='Envy'||r.sin==='Sloth')return 'boss_a';if(r.sin==='Wrath'||r.sin==='Gluttony')return 'boss_b';if(r.sin==='First'||e.name==='The Shogun')return 'shogun'
 if(r.ghost||r.spirit||r.wet||r.jerks||r.echoes||r.wails||r.boss)return 'dead';return kinds[r.name]?.[1]==='elite'||r.captain||r.elite?'elite':'soldier'}

// ---- A boss close to death, once per fight below a fifth of his life. Bitter, through the teeth. Not a scream.
// Keyed by the boss voice (voxOf in voice.js): boss_a is sin_a, boss_b is sin_b.
export const kuso={
 boss_a:{role:'sin_a',takes:[['Damn…','[through teeth] くそ……'],['Damn it…','[furious] くそが……っ'],['Damn…','[hissed] くそっ……']]},
 boss_b:{role:'sin_b',takes:[['Damn…','[growled] くそ……'],['Damn it…','[furious] くそがっ……'],['Damn…','[bitter] くそっ……']]},
 masanori:{role:'masanori',takes:[['Damn…','[bitter] ……くそ。'],['Damn…','[through teeth] くそっ……']]},
 shogun:{role:'shogun',takes:[['Damn.','[cold] ……くそ。'],['Damn…','[bitter] くそ……']]}
}
export const kusoFile=(k,i)=>'kuso_'+k+'_'+(i+1)

// ---- What villagers say about a village near them. "<Name>. <line>". The name and the line are two takes played back to back.
// held: an officer still holds it. free: its officer is dead. cursed: given to the black rock (rock.js, Curse). home: said inside a cursed village.
export const news={
 names:{Nonaka:'のなか……',Karasawa:'からさわ……',Sakaida:'さかいだ……',Sugimori:'すぎもり……',Kiso:'きそ……',Hanada:'はなだ……',Shiori:'しおり……',Isohama:'いそはま……',Shirane:'しらね……',Okuyuki:'おくゆき……','Aoba Village':'あおば……','Sazanami Harbor':'さざなみ……','Yuzen Village':'ゆうぜん……','Kiyomi Harbor':'きよみ……','Kurohama Village':'くろはま……'},
 held:[['Still kneeling. Every morning, the count.','まだ跪いてる。毎朝、数えられる。'],['The officer still drinks from their well.','役人が、まだあの井戸の水を飲んでる。'],['They hang the ones who look up.','顔を上げた者は、吊るされる。']],
 free:[['Free. They still lock their doors.','解かれた。それでも、戸に鍵をかけてる。'],['The officer is dead. They buried him face down.','役人は死んだ。うつ伏せに、埋められた。'],['Nobody counts them anymore.','もう、誰も数えに来ない。']],
 cursed:[['Nobody lives there now. Not one.','もう、誰も住んでない。一人も。'],['Five graves by the road. Then nobody left to dig.','道端に、墓が五つ。それから、掘る者もいなくなった。'],['The dogs went first. Then everyone.','先に犬が死んだ。それから、皆。']],
 home:[['Five of us, in one night. No mark on any of them.','一晩で、五人。誰にも、傷ひとつなかった。'],['Something wanted us. We do not know what.','何かに、選ばれた。何にかは、分からない。']]
}
const slug=s=>s.toLowerCase().replace(/[^a-z]+/g,'_').replace(/_$/,'')
export const newsFile={name:n=>'news_name_'+slug(n),line:(kind,i)=>'news_'+kind+'_'+(i+1)}

// ---- Everything to generate, one entry per audio file.
export function clips(){
 const out=[],role=r=>r==='woman'?'narrator':r
 for(const l of lines){if(!l.ja||l.voiced===false)continue
  if(l.role==='villager'){out.push({file:l.id,role:'elder',text:l.ja,note:l.note});out.push({file:l.id+'_w',role:'narrator',text:l.ja_w||l.ja.replace(/わしら/g,'私たち').replace(/わし/g,'私'),note:l.note})}
  else out.push({file:l.id,role:role(speakers[l.who]||l.role),text:l.ja,note:l.note})}
 for(const x of exchanges)for(const p of x.parts){
  if(p.w==='p'){out.push({file:p.id,role:'you',text:p.ja,note:p.note});continue}
  const roles=x.role?[x.role]:[...new Set(x.kinds.map(k=>kinds[k][1]))]
  for(const r of roles)out.push({file:p.id+'.'+r,role:r,text:p.ja,note:p.note})}
 for(const [k,v] of Object.entries(kuso))v.takes.forEach(([en,ja],i)=>out.push({file:kusoFile(k,i),role:v.role,text:ja,note:en}))
 for(const [n,ja] of Object.entries(news.names)){out.push({file:newsFile.name(n),role:'elder',text:ja});out.push({file:newsFile.name(n)+'_w',role:'narrator',text:ja})}
 for(const kind of ['held','free','cursed','home'])news[kind].forEach(([en,ja],i)=>{out.push({file:newsFile.line(kind,i),role:'elder',text:ja,note:en});out.push({file:newsFile.line(kind,i)+'_w',role:'narrator',text:ja,note:en})})
 for(const [k,v] of Object.entries(vox))for(const [set,list] of Object.entries(v))if(Array.isArray(list))list.forEach((t,i)=>out.push({file:'vox/'+k+'/'+set+'_'+(i+1),role:v.role,text:t,vocal:true}))
 return out
}
