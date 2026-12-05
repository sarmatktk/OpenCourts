# Local recurring-schedule performance gate

Defined before the 52/104/182 matrix run on December 4, 2026. These are diagnostic
ceilings for ephemeral local workerd/D1, not hosted latency or capacity promises.
The schedule feature is now enabled in Production after the owner tested the
authenticated Preview flows. Local performance results do not establish hosted
latency or capacity; see the [release handover](RECURRING_SCHEDULE_HANDOVER.md).

| Operation | Ceiling |
| --- | --- |
| Each measured local create/management request | 2,000 ms wall time |
| Create with N occurrences | One atomic batch, at most 3N + 10 statements |
| Bound parameters in any prepared statement | 100 |
| Management page | At most 25 first calls, three all calls, four run calls; max 21 rows per all result |
| Create/management response | 150,000 UTF-8 bytes |
| Original-order seek query | Indexed series/ordinal search; no mapping table scan or temporary ORDER BY tree |

Require exact N games/mappings, correct covered weeks, stable original ordering
and no partial writes at each size. Existing focused tests cover SQL statement
size, rollback, authorization and version guards. Recheck retained 546-game history
with the same page bounds. Record calls separately from row scans: aggregates,
correlated authorization and triggers can scan more than their output.

One warm sample per size is a regression screen, not a percentile benchmark.
Cloudflare CPU/time/transaction/scan budgets must be verified against the chosen
hosted account and exact artifacts in the later Preview gate. Do not infer those
limits from a local wall-time pass. Lifetime archive/transfer fanout remains
proportional to retained eligible history; 546 local games is observed coverage,
not a supported unbounded atomic operation guarantee.
