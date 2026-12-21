# Lines to record: thanks and strangers (round 3)

The code is in `encounters.js`, which plays `voices/<key>.mp3`.

Each line plays only when its key is listed in `voices/have.js`. If it is not listed, nothing plays and no subtitle shows. When you add a file, also add its key to `voices/have.js`, or run the usual `voices/generate.mjs` step that writes it. Keep the takes short: each one plays while the character faces the player, and then he runs.

## Thank-yous

The man you save from a beating, a hanging or an execution always says one of these. He picks from the lines that fit him: an old man uses 1–2, a young man 3–4, a woman 5–6 and a boy 7–8. After a skirmish, the first survivor says one too.

| key | voice | English (subtitle) | Japanese (spoken) | direction |
|---|---|---|---|---|
| thanks_1 | old man | Thank you. I thought the ground had me. | ありがとう…土に呑まれると思った。 | Out of breath, shaking. He is still on one knee. |
| thanks_2 | old man | Bless your hands. Now go, before more of them come. | その手に感謝を。さあ行け、奴らがまた来る前に。 | A quick, frightened whisper. He keeps looking at the road. |
| thanks_3 | young man | I owe you my life. I will not forget your face. | 命の恩人だ。その顔は忘れない。 | Bloodied and hoarse, but meaning every word. |
| thanks_4 | young man | They would have killed me for a sack of rice. Thank you. | 米一俵で殺されるところだった。ありがとう。 | Bitter, half laughing, close to crying. |
| thanks_5 | woman | Thank you… thank you. I have to get home to my children. | ありがとう…ありがとう。子供たちのところへ帰らないと。 | Crying, hurried. She is already turning away. |
| thanks_6 | woman | Thank you. They will not come back for me, will they? | ありがとう。もう…あいつら、来ないよね？ | Quiet and afraid. A real question. |
| thanks_7 | boy (about 11) | Thank you, sir! I will run, I will run! | ありがとう、お侍さん！逃げます、逃げます！ | High and panicked, nearly tripping over the words. |
| thanks_8 | boy (about 11) | My father said you were dead. Thank you. | 父さんは、あなたは死んだって言ってた。ありがとう。 | Awed and very small. |

## Ghostly strangers

The pale figure standing alone in a field says this when you come within about 9 m, before he hands you a letter. Record all three in the same voice: one old, dry and patient male voice, slightly unreal, with no anger.

| key | English (subtitle) | Japanese (spoken) |
|---|---|---|
| stranger_1 | I have been waiting for you. | 待っていたぞ。 |
| stranger_2 | I have been waiting for you. Longer than you know. | 待っていた。お前が思うより、ずっと長く。 |
| stranger_3 | I have been waiting for you, Sanada. | 待っていたぞ、真田の者よ。 |

The first stranger, in the field near Aoba, always says `stranger_1`.
