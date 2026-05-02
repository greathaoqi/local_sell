---
phase: 10-polish
plan: "02"
subsystem: user-app
tags: [cache, network, offline, performance]
requires: [10-01]
provides: [PERF-04, PERF-05, PERF-06]
affects: []
tech-stack:
  added: [cache.ts, network.ts]
  patterns: [TTL cache, retry wrapper, network monitoring]
key-files:
  created:
    - apps/user-app/src/utils/cache.ts
    - apps/user-app/src/utils/network.ts
  modified:
    - apps/user-app/src/api/index.ts
    - apps/user-app/src/pages/index/index.vue
decisions:
  - Categories use 1-hour TTL (rarely change)
  - Merchants use 5-minute TTL (more frequent updates)
  - Keyword search skips cache for real-time results
  - 4xx errors skip retry (client errors)
metrics:
  duration: "2 min"
  completed: "2026-05-02T03:19:27Z"
  tasks_completed: 5
  files_changed: 4
commits:
  - hash: "a0b4360"
    message: "feat(10-02): add cache utility with TTL support"
  - hash: "8612d37"
    message: "feat(10-02): add network retry utility"
  - hash: "f365331"
    message: "feat(10-02): apply caching to categories and merchants API"
  - hash: "a94eef4"
    message: "feat(10-02): add offline indicator to homepage"
---

# Phase 10 Plan 02: Cache & Network Summary

## One-liner

Implemented local cache with TTL and network retry mechanism for improved weak-network experience.

## Implementation Details

### Cache Utility (`cache.ts`)

- `getCache<T>(key)` - Retrieve cached data with TTL validation
- `setCache<T>(key, data, ttlMs)` - Store data with optional TTL (0 = permanent)
- `clearCache(key)` / `clearAllCache()` - Manual cache clearing
- Constants: `CACHE_TTL_5MIN`, `CACHE_TTL_1HOUR`

### Network Utility (`network.ts`)

- `withRetry<T>(fn, maxRetries, delay)` - Automatic retry wrapper with exponential backoff
- `checkNetworkStatus()` - Returns current connection state
- Network status listener auto-updates offline flag
- 4xx errors skip retry (client errors are not transient)

### API Caching Strategy

| API | TTL | Cache Key | Notes |
|-----|-----|-----------|-------|
| Categories | 1 hour | `categories` | Rarely changes |
| Merchants list | 5 min | `merchants_{lat}_{lng}_{cat}_{kw}` | Location-aware |
| Merchant detail | none | - | Real-time data |

Keyword search requests skip cache to ensure fresh results.

### Offline Indicator

- Yellow warning banner on homepage
- Auto-detects network status on mount
- Toast notification on disconnect

## Success Criteria Met

- [x] Categories cached locally (1-hour TTL)
- [x] Merchants list cached for 5 minutes
- [x] Offline status indicator visible
- [x] Network requests auto-retry on failure

## Deviations from Plan

None - plan executed exactly as written.

## Self-Check: PASSED

- Created files exist: `cache.ts`, `network.ts`
- Modified files updated: `api/index.ts`, `index.vue`
- All 4 commits present in git history
