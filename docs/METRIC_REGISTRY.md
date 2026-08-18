# Metric Registry

Status: Phase 0 skeleton. No platform metric is approved yet.

Every metric added in Phase 1+ must record:

| Field        | Requirement                                   |
| ------------ | --------------------------------------------- |
| Metric ID    | Stable internal identifier                    |
| Platform     | `youtube`, `facebook`, or `tiktok`            |
| Source       | Official endpoint/report                      |
| Definition   | Exact business meaning                        |
| Formula      | Deterministic formula when derived            |
| Unit         | Count, rate, seconds, currency, etc.          |
| Timezone     | Source/normalization timezone                 |
| Version      | Increment when semantics change               |
| Availability | Available / not_available / permission_denied |
| Caveat       | Sampling, delay, scope, or API limitation     |

No metric may be invented to fill a platform capability gap.
