---
phase: 08-functional-experience
plan: 03
subsystem: backend, user-app, merchant-app
tags: [websocket, real-time, notifications, order-status]
dependencies:
  requires: [08-01, 08-02]
  provides: [real-time-order-status, new-order-notifications, websocket-infrastructure]
  affects: [backend, user-app, merchant-app]
tech-stack:
  added: [ws@8.20.0]
  patterns: [native-websocket, room-based-broadcasting, auto-reconnect, ping-pong-heartbeat]
key-files:
  created:
    - apps/user-app/src/utils/websocket.ts
    - apps/merchant-app/src/utils/websocket.ts
  modified:
    - backend/src/index.ts
    - backend/src/services/order.ts
    - apps/user-app/src/pages/order/detail.vue
    - apps/merchant-app/src/pages/order/list.vue
decisions:
  - Native WebSocket instead of Socket.io for mini program compatibility
  - WebSocket server on /ws path alongside existing Socket.io
  - Room-based broadcasting: order:${orderId}, merchant:${merchantId}
  - Auto-reconnect with exponential backoff (max 5 attempts)
  - Ping/pong heartbeat every 30 seconds
metrics:
  duration: 8 minutes
  tasks-completed: 6
  files-created: 2
  files-modified: 4
  completed-date: 2026-05-02
---

# Phase 08 Plan 03: WebSocket Real-time Updates Summary

## One-liner

Implemented native WebSocket infrastructure for real-time order status updates and new order notifications, solving Socket.io incompatibility with WeChat Mini Program.

## What Was Done

### Task 1: Native WebSocket Server (backend/src/index.ts)

- Installed ws package (v8.20.0) and @types/ws
- Created WebSocketServer on /ws path using existing HTTP server
- Implemented room-based subscription model using Map<WebSocket, Set<string>>
- Handle join/leave room messages from clients
- Handle ping messages for heartbeat
- Export broadcastToRoom function for service layer
- Maintain existing Socket.io for web admin compatibility

### Task 2: WebSocket Broadcast in Order Service (backend/src/services/order.ts)

- Import broadcastToRoom from index.ts
- Push new-order event when order is created (via createOrder)
- Push order-status via both Socket.io and native WebSocket
- Broadcast to both order:${orderId} and merchant:${merchantId} rooms

### Task 3: WebSocket Client for User App (apps/user-app/src/utils/websocket.ts)

- WebSocketService class with connection management
- Use uni.connectSocket for mini program compatibility
- joinRoom/leaveRoom methods for room subscription
- Event callbacks via Map<string, Set<MessageCallback>>
- Convenience methods: joinOrder, leaveOrder, onOrderStatus
- Auto-reconnect with exponential backoff (1s to 5s, max 5 attempts)
- Ping interval every 30 seconds to keep connection alive
- Proper cleanup in disconnect method

### Task 4: User App Order Detail Integration (apps/user-app/src/pages/order/detail.vue)

- Import wsService from utils/websocket
- Connect and join order:${orderId} room on mount
- Listen for order-status events
- Update order status in real-time with toast notification
- Cleanup: leave room and remove callback on unmount

### Task 5: WebSocket Client for Merchant App (apps/merchant-app/src/utils/websocket.ts)

- Same WebSocketService class as user app
- Merchant-specific convenience methods: joinMerchant, leaveMerchant
- Event handlers: onNewOrder, onOrderStatus
- Auto-reconnect and ping/pong heartbeat

### Task 6: Merchant App Order List Integration (apps/merchant-app/src/pages/order/list.vue)

- Import wsService from utils/websocket
- Connect and join merchant:${merchantId} room on mount
- Listen for new-order events with vibration feedback
- Display toast notification "新订单来了！"
- Auto-add new orders to the pending list
- Auto-switch to pending tab when new order arrives
- Listen for order-status updates to refresh existing orders
- Cleanup on unmount

## Deviations from Plan

### Auto-fixed Issues

**None** - Plan executed exactly as written.

## Key Decisions

1. **Native WebSocket over Socket.io** - Socket.io-client is incompatible with WeChat Mini Program environment; native WebSocket works via wx.connectSocket wrapped by uni.connectSocket
2. **Dual Transport Strategy** - Keep Socket.io for web admin, add native WebSocket on /ws path for mini programs
3. **Room-based Broadcasting** - Subscribe to specific rooms (order:xxx, merchant:xxx) for targeted message delivery
4. **No WebSocket Authentication** - Demo mode accepts all connections; room isolation provides basic data separation per threat model

## Architecture

```
Backend                          User App                    Merchant App
+------------------+              +------------------+        +------------------+
| HTTP Server:9000 |              | uni.connectSocket|        | uni.connectSocket|
| + Socket.io      |<----ws://---->| wsService       |        | wsService       |
| + WebSocketServer|              | joinOrder(id)    |        | joinMerchant(id)|
|   path: /ws      |              | onOrderStatus    |        | onNewOrder      |
+------------------+              +------------------+        +------------------+
| broadcastToRoom  |              | Auto-reconnect   |        | Auto-reconnect  |
| - order:${id}    |              | Ping/pong 30s    |        | Ping/pong 30s   |
| - merchant:${id} |              +------------------+        +------------------+
+------------------+
```

## Files Created/Modified

| File | Lines | Purpose |
|------|-------|---------|
| backend/src/index.ts | +67 | WebSocket server with room management |
| backend/src/services/order.ts | +24 | Broadcast calls for order events |
| apps/user-app/src/utils/websocket.ts | 159 | WebSocket client with auto-reconnect |
| apps/user-app/src/pages/order/detail.vue | +26 | Real-time status subscription |
| apps/merchant-app/src/utils/websocket.ts | 163 | WebSocket client with merchant methods |
| apps/merchant-app/src/pages/order/list.vue | +215 | New order notification handling |

## Verification Results

All automated verification checks passed:

- WebSocketServer found in backend/src/index.ts (2 occurrences)
- broadcastToRoom found in backend/src/index.ts (1 occurrence)
- broadcastToRoom found in backend/src/services/order.ts (3 occurrences)
- connectSocket found in apps/user-app/src/utils/websocket.ts (1 occurrence)
- connectSocket found in apps/merchant-app/src/utils/websocket.ts (1 occurrence)
- wsService found in apps/user-app/src/pages/order/detail.vue (6 occurrences)
- wsService found in apps/merchant-app/src/pages/order/list.vue (8 occurrences)
- new-order handling found in apps/merchant-app/src/utils/websocket.ts (1 occurrence)

## Threat Model Compliance

| Threat ID | Disposition | Implementation Status |
|-----------|-------------|----------------------|
| T-08-07 | accept | No authentication on WebSocket for demo |
| T-08-08 | mitigate | Room-based broadcasting limits data exposure |
| T-08-09 | accept | Connection limits not implemented for demo |

## Self-Check: PASSED

- All 2 created files exist
- All 4 modified files have expected content
- All 6 commits recorded in git log
- WebSocket server on /ws path verified
- broadcastToRoom export verified