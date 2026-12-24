# Data model: 011 (phone storage only)

## WeekPlan (`te("week-plan")`)
| Field | Type | Rule |
|---|---|---|
| shop | string | from `ntShopOptions()` |
| people | int | 1–20 (presets 1, 2, 4 or a typed number) |
| days | Day[] | length 1–7 |
| made | ISO date | when it was generated |

**Day** is `{label:"Mon", items: Item[4]}`, with the slots in the order Breakfast, Lunch, Dinner, Snack.

**Item** is `{slot, n, k, p, c, f, ing:[[text, qty]], steps:[string]}`:
- `k` is per person;
- `ing` quantities are for one person, and the compare multiplies them by `people`.

## ShopBreakdown (AI result, cached in `nt:meal-prices`, key prefix `v2|`)
`{shop, item?, price, lines?:[{t, price|null}]}`
- When there are `lines`, `price` is the sum of the lines that have a price.

## Comparison view state
`{rows: ShopBreakdown[] sorted by price, chosen?: shop}`
- The saving is `chosen.price - rows[0].price`, shown only when it is greater than 0.
