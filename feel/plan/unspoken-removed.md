# Unspoken lines, removed from play (round 3)

Jonathan: "NO CONVO THAT ISNT SPOKEN." Every line below has no recorded voice in voices/have.js, so voice.js no longer shows or says it (no subtitle, no talk box). A villager whose talk has no voiced line shows no E prompt and cannot be talked to (unless his talk does something: a trade, a choice, a quest).

To bring a line back: add it to lines.js with Japanese, generate the voice, list it in voices/have.js. Nothing else to change.

Found by scanning say/ask/sub/chat call sites for string literals (scratchpad/round3/scan.mjs); lines built at run time from pieces are not listed. Short entries such as "Leave it" or "Tear it down" are choice labels of an ask(): those still show, as the small list at the bottom; only the unspoken question above them is gone.

## campfire.js

- They will not come near the fire.

## finale.js

- It pushes back.
- of them are still alive.
- It pushes back. One of them is still alive.
- Nobody in there to cut. Not while that thing holds him.
- Steel goes through him. The dead in the wild woods know a cut that does not.

## hunted.js

- You pull the hat down.
- Leave it
- Tear it down
- the bell runner
- Let go of him
- Show him the sword
- Somebody runs for the bell.
- A soldier
- A hunter

## land.js

- Prices are lower for you this week.
- Progress saved.

## letters.js

- He is still out there. I hear them on the water at night.
- You cut the officer down. Then you are the kind who goes where people do not come back from.
- My son wrote this. I cannot read it any more. Take it.

## places.js

- Someone inside puts out the lamp.
- A child asks who it is. Nobody answers.
- The door opens the width of one eye, then closes.
- Where to?
- No charge for you.
- Four coins. I do not ask and you do not tell.
- The boat is still tied where you left it.
- So you are the one they want dead.
- Ask about the cold anvil
- Ask about the broken mold
- My master went to that rock. He left this for me. I never went. Take it.
- Can I hold the sword? Only the handle. Only for a little.
- Yuzen Village
- Kiyomi Harbor
- Five stones. One of them has your name on it.
- Six boards, six names, worn smooth where a thumb goes. On the back of each is a bearing cut with a knife.
- Help her
- Charcoal tracks go in and do not come out. Cold air moves past you, upward. The path to the summit starts behind the cave.
- One thing cannot be practiced.
- . Learn everything else
- has to teach, carry
- with you, and go back to
- The Cold Anvil
- So cold that it burns. Snow never falls on it.
- Temper a sword · Star Iron
- Plate an armor · Lacquer Plate
- Twin binding · two Binding Cords
- You need two cords.
- cannot get any harder.
- is plated already.
- You need
- . Strike when the mark closes. Three times.
- It did not take. The metal is still good.

## rehearse.js

- Bitter Root +2
- Star Iron
- opens after the last block

## rift.js

- Whoever walks will not see them.
- Only trees.
- Wait for the small hours
- skill points
- Stand up
- Something else has been watching.

## rock.js

- . The rock will want it.
- He does not look up.
- Say the name of a village.
- A bell, very far away. It rings
- Cold, and very old. Nothing you know of wants anything from it yet.
- What do you lay on the rock?
- An armor
- Which sword?
- Which armor?
- What should it carry?
- · needs a
- Take it back

## scenes.js

- the salt carrier
- Somebody else was under the salt. The spears found him days ago.
- a soldier
- Two flags. The same hand sewed both.
- Under the hat, a farmer. The sword is tied to his hand.
- Somebody has set it again.
- The meat is warm.
- There is a ring in it. It is still on.
- a prisoner
- Six ropes. Nobody on them.
- of six. The water takes the others out and brings them back.
- The water goes out again. They are still there.
- They did what she told them. They stood still.

## stories.js

- It is heavier than it looks.
- Put it on
- Carry it
- Black iron, standing in the rock as if it had grown there.
- You strike it with the pommel. It should ring. It does not even make the sound of being struck.
- Something behind it lets go of a chain.
- It is lighter than the last one who held it.
- . A heavy blow can kill you in one hit.
- Fight anyway
- He bows. He did not, the last time.
- You read all of them. It takes a while. When you look up, someone is on the road.
- Seven commanders. Seven swords. The temple steps are open.
- The final form of
- . You begin with one health.
- You need five Old Name Tags. The Hollow Guard carry them.
- It should not ring. It has no clapper. Somewhere a roll call begins.
- The plates straighten. Two men who are not there kneel beside you.
- A lighthouse with no flame. Something inside it still turns. Keep the wrecks between you and the light.
- The stone opens your palm. Three shapes get up out of the stain.
- A line of masks walks out of the snow. They are all the same height. Do not step back.
- One lantern. Two shadows. The second one is holding a sword.
- The charm will carry one death for you. Let the shadow strike. Then cut its cord before it swings again.
- Three posts, three locks. He is too strong to fight. Stand where you want him to hit.
- It is warm on the inside. Wound the gatekeeper, then put it on.
- You see yourself from across the yard. You look tired. His hand pulls the lever.
- She looks at the sword, then at you. She has nothing to say about either.
- Pay sixty coins
- “Cut him down.”
- Step back
- Sota's hand rests on his sword. He does not want it to.
- Tell Sota to go home alone
- Tell Jun to go back
- “Forget both of them. Fight me.”
- He bumps into you, apologizes very well and runs. Your satchel is lighter by one bandage.
- I can give it back. It is a bit used.
- There is an arrowhead in his calf. It has been there a while.
- Take it out and bind it
- Take the bandage back
- That hurt less than stealing from you.
- Carry the box
- The box opens by itself on the second wave. Inside are the bones, a Binding Cord, and a note in a careful hand. For whoever actually did it.
- Bring back the belt
- Leave it to her
- She takes the chisel and works for an hour. She leaves the name. She changes the date.
- Five bowls. Three people. The floor mat has been moved and put back crooked. Outside, the dog watches the north road.
- Who is under the floor?
- A deserter
- Their daughter, hidden from the count
- Nobody. Eat the rice.
- Small bowl. You do not answer out loud.
- He is sweating. Wrong answer, but a safe one to leave him with.
- It is good rice. Nobody speaks until you leave. Then everybody does.
- Pay twenty coins
- “Draw what you saw.”
- Break the brushes
- That is hers. It has the dent.
- She ties it on the stone horse. She does not cry until it rings.
- Bell went to the war. She has a bell. That is why she is called Bell. I will hear her when she comes.
- Captain Ono has been dead for six years. Moss grows on the box. The man's collar is clean.
- Pay two coins
- “You are relieved.”
- “The war is over.”
- You stand straight, the way you used to. You give him the old salute.
- You do not have an answer he would like.
- We have a song. You have to clap.
- The monk
- The salt seller
- The man with the cough
- Keep asking around
- the salt seller
- Salt sellers have cracked hands.
- You were wrong. Behind you, somebody stands up.
- a salt seller
- a man with a cough
- There are prints in the snow. They start beside him and go north. There are none coming back.
- She has been here since the first snow of a year long past. She is holding a Binding Cord and half of a comb. He has the other half. You saw it in his hat.
- When you look back toward the pass, nobody is standing there.

## techniques.js

- Nothing on
- . Choose in Skills.
- The pouch is empty.

## wilds.js

- The rope is warm.
- a thin man
- A rope, cut from the inside.
- Six coins for the crossing. Six for the way back.
- Fingernails in the wood.
- Dry. Nobody sat in it.

## arenas/gluttony.js

- We carried it here ourselves. Nine villages. He ate it in a month.
- He asks for more rice. There is no more rice. He asks anyway.
- Do not refuse him a bowl. The last man who did is under the stage.
- If you are going to fight him, please do it before he is hungry again.

## arenas/greed.js

- Pay him, not me. I only hold the door.
- Everything goes in the kura. Everything.

