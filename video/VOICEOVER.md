# Samyoj Voice-over Pack

The film is muted-safe, but these scripts add a professional Hinglish or English narration layer. Export **one mono or stereo WAV per scene**, preferably 48 kHz / 24-bit or 16-bit PCM. Do not normalise above -1 dBTP. Aim for clean speech around -16 LUFS integrated; the soundtrack ducks automatically.

## File structure

```text
public/audio/vo/
├── hinglish/
│   ├── hook.wav
│   ├── reveal.wav
│   ├── inbox.wav
│   ├── ai.wav
│   ├── workflow.wav
│   ├── outcome.wav
│   ├── offer.wav
│   ├── cta.wav
│   ├── hero/{hook,reveal,inbox,outcome,cta}.wav
│   └── bumper/{reveal,cta}.wav
└── english/                      # identical structure
```

Master, hero and bumper need separate takes. A 7-second master line cannot fit a 3-second social scene without sounding rushed or being cut off.

## Performance direction

- Warm, confident Indian voice. Conversational, not an announcer.
- Speak “Samyoj” as **sum-yoge**, with a soft “j”.
- Keep “CRM” and “AI” as individual letters.
- Pause briefly after the first sentence in Hook and before prices in Offer.
- No exaggerated promises. Read exactly as written.
- Leave 100–150 ms of clean room tone at each end. The code adds a 250 ms fade at the end.

## Hinglish · master (48 seconds)

| File | Max duration | Script |
|---|---:|---|
| `hinglish/hook.wav` | 4.65 s | Customers har jagah message karte hain. Lekin aapki team ko har tab chase nahi karna chahiye. |
| `hinglish/reveal.wav` | 3.70 s | Introducing Samyoj. Connected customer conversations ke liye WhatsApp CRM aur AI automation. |
| `hinglish/inbox.wav` | 6.65 s | WhatsApp, Instagram aur Facebook conversations ko ek shared workspace mein laaiye. |
| `hinglish/ai.wav` | 6.65 s | AI ko apne products, pricing aur services par train kijiye. Questions answer kijiye, intent qualify kijiye, aur control apni team ke paas rakhiye. |
| `hinglish/workflow.wav` | 6.65 s | Context capture kijiye, right owner assign kijiye, aur har follow-up ko team ke liye visible rakhiye. |
| `hinglish/outcome.wav` | 5.70 s | Scattered conversations se move karke ek clear customer workflow par aaiye. |
| `hinglish/offer.wav` | 5.70 s | Chaudah din free start kijiye. WhatsApp plan saat sau ninyanve, ya multi-channel plan chaudah sau ninyanve rupees per month. |
| `hinglish/cta.wav` | 5.70 s | Samyoj. Customer conversations, better connected. Start kijiye samyoj dot com par. |

## Hinglish · hero (15 seconds)

| File | Max duration | Script |
|---|---:|---|
| `hinglish/hero/hook.wav` | 2.65 s | Har channel ke customer messages. Ab ek clear flow mein. |
| `hinglish/hero/reveal.wav` | 1.70 s | Meet Samyoj. |
| `hinglish/hero/inbox.wav` | 3.65 s | WhatsApp, Instagram aur Facebook. Ek shared workspace. |
| `hinglish/hero/outcome.wav` | 2.70 s | Kam inbox chaos. Zyada sales clarity. |
| `hinglish/hero/cta.wav` | 2.70 s | Start kijiye samyoj dot com par. |

## Hinglish · bumper (6 seconds)

| File | Max duration | Script |
|---|---:|---|
| `hinglish/bumper/reveal.wav` | 2.70 s | Customer conversations, better connected. |
| `hinglish/bumper/cta.wav` | 2.70 s | Samyoj dot com. |

## English · master (48 seconds)

| File | Max duration | Script |
|---|---:|---|
| `english/hook.wav` | 4.65 s | Customers message everywhere. Your team should not have to chase every tab. |
| `english/reveal.wav` | 3.70 s | Introducing Samyoj. WhatsApp CRM and AI automation for connected customer conversations. |
| `english/inbox.wav` | 6.65 s | Bring WhatsApp, Instagram and Facebook conversations into one shared workspace. |
| `english/ai.wav` | 6.65 s | Train the AI on your products, pricing and services. Answer questions, qualify intent and keep your team in control. |
| `english/workflow.wav` | 6.65 s | Capture the context, assign the right owner and keep every follow-up visible to the team. |
| `english/outcome.wav` | 5.70 s | Move from scattered conversations to one clear customer workflow. |
| `english/offer.wav` | 5.70 s | Start with fourteen days free. Choose WhatsApp at seven ninety-nine, or multi-channel at fourteen ninety-nine rupees per month. |
| `english/cta.wav` | 5.70 s | Samyoj. Customer conversations, better connected. Start at samyoj dot com. |

## English · hero (15 seconds)

| File | Max duration | Script |
|---|---:|---|
| `english/hero/hook.wav` | 2.65 s | Customer messages across channels. Now in one clear flow. |
| `english/hero/reveal.wav` | 1.70 s | Meet Samyoj. |
| `english/hero/inbox.wav` | 3.65 s | WhatsApp, Instagram and Facebook. One shared workspace. |
| `english/hero/outcome.wav` | 2.70 s | Less inbox chaos. More sales clarity. |
| `english/hero/cta.wav` | 2.70 s | Start at samyoj dot com. |

## English · bumper (6 seconds)

| File | Max duration | Script |
|---|---:|---|
| `english/bumper/reveal.wav` | 2.70 s | Customer conversations, better connected. |
| `english/bumper/cta.wav` | 2.70 s | Samyoj dot com. |

## Validation and render

```bash
npm run check:voiceover
node scripts/check-assets.mjs --voiceover --language=english --cut=hero
node scripts/render-all.mjs --voiceover
node scripts/render-all.mjs --voiceover --language=english --cut=hero
```

The checker warns when a take is longer than its slot. Re-record rather than time-stretching beyond roughly 1.05×; fast synthetic speech damages the premium tone.
