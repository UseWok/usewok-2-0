# Home metrics contract (real data, design-locked)

Endpoint: `GET /api/home-metrics` — `Authorization: Bearer <token>` (workspace operation).
Response is JSON, `cache-control: private, no-store`.

```json
{
  "status": "ready" | "scanning" | "empty" | "failed",
  "generatedAt": "2026-11-26T12:00:00.000Z",
  "filter": { "model": "all", "period": "30d" },
  "kpis": {
    "mentions":      { "value": 12,    "available": true,  "previous": 9,     "hint": "9 in the previous 30 days" },
    "shareOfVoice":  { "value": 38.4,  "available": true,  "previous": 35.0,  "hint": "35.0% in the previous 30 days" },
    "citations":     { "value": 7,     "available": true,  "previous": 5,     "hint": "5 in the previous 30 days" },
    "avgPosition":   { "value": 2.3,   "available": true,  "previous": 2.7,   "hint": "2.7 in the previous 30 days" },
    "sentiment":     { "value": 82,    "available": true,  "previous": 80,    "hint": "80 in the previous 30 days" },
    "lostPrompts":   { "value": 3,     "available": true,  "previous": 2,     "hint": "2 in the previous 30 days" },
    "visibility":    { "value": 40.0,  "available": true,  "previous": null,  "hint": "8 of 20 analyzed answers" },
    "lastPrompt":    { "value": "best seo tool for saas", "available": true }
  },
  "daily": [
    { "date": "2026-10-28", "mentions": 0, "available": false },
    { "date": "2026-11-25", "mentions": 4, "available": true }
  ],
  "hourly": {
    "today":     [ { "hour": 0, "mentions": 2, "available": true }, { "hour": 1, "mentions": null, "available": false } ],
    "yesterday": [ { "hour": 0, "mentions": 1, "available": true } ]
  },
  "competitors": [
    { "name": "Semrush", "domain": "semrush.com", "you": false,
      "shareOfVoice": 24.1, "mentions": 8921, "avgPosition": 3.1, "sentiment": 74, "trend": "up" }
  ],
  "models": ["gemini-3.8-flash", "qwen3.7-flash"],
  "limit": 1
}
```

Rules the server guarantees (the frontend may rely on them):

- `daily` always has exactly 30 entries, oldest first, ending today. `available: false` means no
  observation exists for that day (never zero mentions). `available: true` with `mentions: 0` is a
  real, completed observation that found nothing.
- `hourly.today` and `hourly.yesterday` always have exactly 24 entries, hour 0..23. Hours in the
  future today are `available: false`.
- `shareOfVoice` in `kpis` equals the sum of `shareOfVoice` over `competitors` rows marked `you: true`
  (same aggregation service, so the chart and the table can never disagree).
- `competitors` is already trimmed to the workspace entitlement (`limit`). The `you: true` row is
  always present when there is any data.
- `status` is `empty` before the first scan, `scanning` while one runs, `failed` when the last run
  failed, `ready` otherwise.
- Numbers are never invented: when a metric has no evidence, `available` is false and `value` is null.

# Scan contract

- `POST /api/scan` body `{ "url": "https://acme.com" }` — starts (or returns the running) initial
  scan for the caller's workspace. Idempotent: a second call while a scan is queued/running returns
  the same run instead of starting another.
- `GET /api/scan` — the caller's latest run:
  `{ "status": "queued|running|completed|failed", "progress": { "done": 3, "total": 5 }, "error": null }`
- The run is persistent server-side: a refresh does not restart it.
