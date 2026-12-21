# Voices · casting sheet

Source of truth is `cast` in `feel/lines.js`. Voice ids come from the ElevenLabs shared library (read-only search, 2026-12-20), picked by label and description. Nobody has listened to them yet: generate one test line per role first.

**Account (read 2026-12-20):** Starter plan, 40,000 characters a month, 0 used. 10 voice slots, 0 used. Adding a shared voice to the library takes a slot, so the cast is kept to ten. Children are not voiced (subtitle only), which saves a slot.

**Model:** `eleven_v3` reads Japanese and the `[audio tags]` used for screams and breaths. `eleven_v4` and `eleven_v4_turbo` also list Japanese. Try both on three lines and keep whichever obeys the tags. Fallback: `eleven_multilingual_v2` (no tags; then strip them).

| Role | First choice | Second choice | Plays | Delivery |
| --- | --- | --- | --- | --- |
| narrator | Hijiri `nMLAJvHm96aMWubKsf0q` | Akiko `dbynA1xvi0T1zszJ7EfE` | Gold-screen narrator, all village women | Low, slow, cold. An old story told at night. No warmth |
| you | Koichi, Deep Calm Narrator `H8ZPDxbrPcks5hEsi2fq` | Koby, Cold Steady Husky `7V2labMjY8jnJlxDRW75` | Yukimura (You) | Stoic, quiet, few words. Grunts, never screams |
| shogun | Jun, Calm Clear Husky (elderly) `JOcmGzB8OFjY8MhjHHEf` | Makoto, Calm 60s `C6EwdDpfpjUWhKn1xeaG` | Shogun, First Shogun, the dead in the woods, cursed samurai breath | Very old, deep, calm, contempt underneath |
| masanori | Ryu, samurai deep dramatic `D3L9PtKnIVJXdgK444Ey` | Samurai, Japanese Narrator `jKFjq76rCkjbEsapcFES` | Masanori | Flat, certain, calm anger |
| sin_a | Henry, deep villain `2UGDsJpBJAiAlF0jQQ7x` | Azel, commanding `FWySLPyI58wEujI5OCqQ` | Genzō, Ren, Sōen | Deep, cold, each with one habit |
| sin_b | PiropiroRX, gravelly 50s `YkUoVuNq2782tso28g8Q` | Ryo Kazuma, deep `jyogAI7BN5DyoykAgSk6` | Isamu, Daigo | Heavy, gravel, slow burn |
| ayame | Ayayan, deep theatrical `m4vnqJZVruXFkaNDSfuK` | Hijiri (saves a slot) | Ayame | Low, unhurried, cold invitation |
| elder, old | Akio, 47 years a voice professional `eRD4wLHoHH7P30TZIexm` (Akiyoshi dropped for hiss, Hiroshi because it sounded like a man at a microphone; every take goes through voices/outdoors.mjs) | | Old men, smith, sailors, grave robber, villagers (male take) | Old, tired, afraid underneath |
| soldier | Kiyo, mid-low horror narration `KdlbMHGeafEyWqPCWkW0` | Riku, deep calm `KJje3wzepLiSIQjVGCB6` | Recruits, samurai, spearmen, brutes, guards, younger village men | Rough, low, tired |
| elite | Koichi Yashiro, deep cinematic `4oeIbMTUt5QeJy4ZX1FC` | Takashi, deep mature `ok4ERsdqy0XfV8XdOi3U` | Kuroda, captains, bounty hunters, Hatamoto, officers, rivals | Hard, commanding, hunters dry and bored |

Masanori (masanori) and Kuroda (elite) are different voices on purpose: they speak minutes apart in the opening.

## The opening, timed to the pictures

Each gold picture holds `seconds` (gold.js). Its subtitle shows from 0.9 s until 0.9 s before the end. The narrator starts at 1.3 s. If a take is longer than the picture allows, voice.js makes that picture hold start + take + 0.9 s (gold.js asks for this). Picture 4 cannot stretch the end: its swords fall at 6.5 s and it goes black 1.6 s early, so that take must be under about 5 s.

| Pic | Holds | Line | Must end by | What is on it |
| --- | --- | --- | --- | --- |
| 1 | 8.0 | 将軍は、一万の刃を率いて来た。 | 7.1 | Column of soldiers and banners, the lord in front |
| 2 | 8.0 | 刃向かった者は……皆、死んだ。 | 7.1 | Swords in a field of bodies, one man bowing |
| 3 | 7.5 | その土地を、奪った。 | 6.6 | Farmers led off their land, fire behind |
| 4 | 8.5 | 最も強き息子たちを……殺した。 | 6.4 | Sons kneeling, swords raised. They fall at 6.5 |
| 5 | 9.5 | 千年の間、誰ひとり、逆らえぬように。 | 8.6 | Rows of graves |
| 6 | 8.5 | 生き残った者は、跪くことを覚えた。 | 7.6 | Kneeling at the lord's steps |
| 7 | 9.5 | 七人の将が、その意を果たす。 | 8.6 | The seven in a row |
| 8 | 9.0 | 毎年、奴らは来る。最も強い少年を、奪いに。 | 8.1 | A boy led away |
| 9 | 8.5 | 息子を隠した村は……焼かれる。 | 7.6 | Burning village |
| 10 | 8.5 | 鉄の拳で、すべてを支配する。 | 7.6 | The lord over tiny houses |
| 11 | 9.0 | 以来、逆らう者は……一人もいない。 | 8.1 | A long row kneeling, a commander passing above |
| 12 | 8.5 | 今宵……将軍の兵が、ひなたへ向かう。 | 7.6 | The night column, one pale soldier (him) |

Prologue: Kuroda's 一人も、生かすな。 comes 2.2 s after the fade lifts and stays 4.5 s. Masanori's 命に、背いたな。 must end inside 2.2 s, because he draws then.

## Generating (phase 2, not done)

`node feel/voices/generate.mjs` lists what is missing and the character cost without calling anything. `--go` makes the files (add `--only intro_ --max 3` for a test), then writes `voices/have.js`. The shared voices must first be added to the account (one slot each), which is an account change for Jonathan to approve.
