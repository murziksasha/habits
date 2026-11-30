# 38 — Streak shield (freeze) polish

## Product

**Streak shield** (DB: `characters.streak_freezes`) keeps the daily streak when the learner returns after a gap.

| Event | Streak | Freezes |
|-------|--------|---------|
| Same calendar day | unchanged | unchanged |
| Active yesterday → today | +1 | unchanged |
| Gap + freezes ≥ 1, learner confirms | keep (≥1) | −1, notify |
| Gap + freezes ≥ 1, learner declines | reset to 1 | unchanged |
| Gap + freezes ≥ 1, no choice yet | unchanged | unchanged (`decisionRequired`) |
| Gap + freezes 0 | reset to 1 | 0 |

## Shared logic

`packages/shared/src/streak.ts`:

- `applyStreakOnActivity` — pure, unit-tested
- `addStreakFreezes` — cap at `MAX_STREAK_FREEZES` (**5**)
- Constants for pack cost / count

## Shop

| Item id | Cost | Grants |
|---------|------|--------|
| `streak_freeze` | 80 XP | 1 shield |
| `streak_shield_pack` | 200 XP | 3 shields |

- Buy blocked when at max (`freezes_full` / UI disabled)
- Branding 🛡️ (was ❄️)

## API

Lesson submit uses `shieldChoice: "ask"`. A gap with shields left does **not** spend one. The response includes `streakShieldChoice.required`, and `lastActiveDate` stays put until the learner chooses.

`POST /me/streak-shield/use` body `{ "use": true | false }` (auth):

```json
{ "applied": true, "streakProtected": true, "shieldsLeft": 1, "streakDays": 12 }
```

`use: false` resets the streak to 1 and keeps the shields. When no decision is pending, `applied` is false and nothing is written.

On protect: notification + activity `streak_shield_used`. On decline: activity `streak_shield_declined`.

`applyStreakOnActivity` still spends a shield when `shieldChoice` is omitted (`auto`) so shop grants and unit tests of the historical rule stay stable. The lesson path passes `ask`.

## UI

- Dashboard: shield count + “Buy shield” link if 0
- Shop: balance `shields n/max`, pack item, hint
- Lesson complete and dashboard: confirm card before a shield is spent (`StreakShieldOffer`)
- Lesson complete: message if shield used

## Related

- SPEC 19 shop
- SPEC 06 gamification
