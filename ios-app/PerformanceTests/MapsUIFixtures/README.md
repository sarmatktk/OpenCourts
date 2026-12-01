# Isolated games-map verification

Use the temporary simulator credential adapter described in
[../InboxUIFixtures/README.md](../InboxUIFixtures/README.md), with
`OPENCOURTS_NATIVE_API_ORIGIN=http://127.0.0.1:8788`. Start
`python3 PerformanceTests/MapsUIFixtures/server.py`; it binds loopback only and
rejects POSTs. Push settings intentionally503 before installation-Keychain reads.
Restore the adapter afterward with its hash-checked restore command and build
normal source again. Do not use real accounts, credentials or notifications.

Config/logs live under `/private/tmp/opencourts-maps-ui/`. Config supports `count`,
`page_size`, `page_delay`, `detail_delay`, `page2fail`, `repeat_cursor` and a `run`
label. See server.py for detail-failure controls. Change config with atomic file
replacement. Label list and map windows separately so list-entry GETs aren't
misreported as map costs. Summarize with:

```sh
python3 PerformanceTests/MapsUIFixtures/summarize.py
```

Measure P schedule pages, N distinct detail IDs, peak detail concurrency and the
server chain from earliest map request start to last response completion. These
are not tap-to-render timings, statistical medians or physical performance data.
Let canceled server requests settle before the next measured window: HTTP client
cancellation cannot stop work that already started remotely.

November30 fixtures use100ms/page and400ms/detail. Compare small Upcoming2 on1page
and Requests/Waitlisted6 on2pages. Preserve UUIDs001–006, marker count and organizer/
pending/offer status cards. Test later-page failure/retry, repeated cursor,
detail403, dismissal during slow details, changed-fixture reopen and public Find
pagination. Observe both appearances. Keep raw logs/screenshots outside the repo;
record exact results/restoration/build in the implementation tracker and analysis log.
