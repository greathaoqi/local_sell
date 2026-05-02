# Phase 8: 功能体验优化 - Research

**Created:** 2026-05-01
**Status:** Complete

---

## Executive Summary

This research identifies the gaps between the current MVP and a fully functional demo-ready application. The main findings are:

1. **User app has no API integration** - All 8 pages use mock data
2. **5 pages are missing** - Search, Pay, Review, Track, Service List
3. **WebSocket is server-ready but no frontend client** - Socket.io incompatible with WeChat MP
4. **Merchant app has no backend connection** - Mock data, no real-time features

**Estimated effort:** ~23 hours total

---

## 1. User App API Wiring

### Current State

**File:** `apps/user-app/src/api/index.ts`

- Has `request` wrapper with JWT token handling
- Token storage: `uni.getStorageSync('token')`
- Uses `Authorization: Bearer <token>` header
- Has placeholder modules: `categoryApi`, `merchantApi`, `productApi`, `addressApi`, `cartApi`
- **Missing:** `authApi`, `orderApi`

### Backend APIs Available

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/auth/wx-login` | POST | No | WeChat login |
| `/auth/phone-login` | POST | No | Phone + SMS login |
| `/auth/send-code` | POST | No | Send SMS code |
| `/auth/me` | GET | Yes | Get current user |
| `/categories` | GET | No | List categories |
| `/merchants` | GET | No | List merchants (supports lat/lng for distance) |
| `/merchants/:id` | GET | No | Merchant detail |
| `/products` | GET | No | List products |
| `/addresses` | CRUD | Yes | Address management |
| `/cart` | CRUD | Yes | Cart management |
| `/orders` | CRUD | Yes | Order management |
| `/orders/:id/pay` | POST | Yes | Pay order (mock) |
| `/orders/:id/cancel` | POST | Yes | Cancel order |
| `/orders/:id/review` | POST | Yes | Review order |

### Files Requiring Modification

| File | Change |
|------|--------|
| `src/api/index.ts` | Add `authApi`, `orderApi` modules |
| `src/pages/index/index.vue` | Replace mock `loadMerchants()` |
| `src/pages/merchant/list.vue` | Replace mock data |
| `src/pages/merchant/detail.vue` | Replace mock data |
| `src/pages/order/list.vue` | Replace mock `loadOrders()` |
| `src/pages/order/confirm.vue` | Connect to cart/address APIs |
| `src/pages/order/detail.vue` | Replace mock data |
| `src/pages/user/index.vue` | Add login check |
| `src/pages/user/address.vue` | Replace mock data |

### Code Pattern

```typescript
// api/index.ts - Auth module
export const authApi = {
  phoneLogin: (phone: string, code: string) => 
    request<{ token: string; user: User }>('/auth/phone-login', {
      method: 'POST',
      body: JSON.stringify({ phone, code })
    }),
  
  sendCode: (phone: string) => 
    request('/auth/send-code', {
      method: 'POST',
      body: JSON.stringify({ phone })
    }),
  
  me: () => request<User>('/auth/me'),
}

// Order module
export const orderApi = {
  list: (params?: { status?: string }) => {
    const query = new URLSearchParams(params).toString()
    return request<Order[]>(`/orders?${query}`)
  },
  
  create: (data: CreateOrderInput) => 
    request<Order>('/orders', { method: 'POST', body: JSON.stringify(data) }),
  
  pay: (id: string) => 
    request<Order>(`/orders/${id}/pay`, { method: 'POST' }),
  
  review: (id: string, rating: number, review?: string) => 
    request<Order>(`/orders/${id}/review`, { method: 'POST', body: JSON.stringify({ rating, review }) }),
}
```

---

## 2. Missing Pages

### 2.1 Search Page (`pages/search/index`)

**Referenced from:** Homepage search bar

**Requirements:**
- Search input with auto-focus
- Search history (local storage)
- Hot searches (needs backend API)
- Results tabs: Merchants / Products
- Empty state when no results

**Backend APIs:**
- `GET /merchants?keyword=xxx` - Merchant search
- `GET /products?keyword=xxx` - Product search

**Components:**
- SearchInput
- SearchHistory
- HotSearch
- Reuse: EmptyState, SkeletonCard

### 2.2 Payment Page (`pages/order/pay`)

**Referenced from:** Order confirm, order list, order detail

**Requirements:**
- Order summary (amount, merchant)
- Payment method selection (mock payment)
- Success/failure modal
- Redirect to order detail

**Backend APIs:**
- `POST /orders/:id/pay` - Process payment (mock)

**Components:**
- PaymentMethodCard
- PaymentResult

### 2.3 Review Page (`pages/order/review`)

**Referenced from:** Order list, order detail

**Requirements:**
- Merchant info
- 5-star rating component
- Quick tags (taste, speed, service)
- Text input
- Image upload (optional)
- Submit button

**Backend APIs:**
- `POST /orders/:id/review` - Submit review

**Components:**
- StarRating
- ReviewTag
- ImageUploader

### 2.4 Track Page (`pages/order/track`)

**Referenced from:** Order list (delivering orders)

**Requirements:**
- Delivery status timeline
- Courier info (mock - no real courier system)
- Estimated arrival time
- Contact button

**Backend APIs:**
- `GET /orders/:id` - Order detail with status

**Components:**
- DeliveryTimeline

### 2.5 Service List Page (`pages/service/list`)

**Referenced from:** Homepage service entries

**Requirements:**
- Service categories
- Service providers list
- Filter/sort options
- Booking entry

**Backend APIs:**
- `GET /services/categories` - Service categories
- `GET /services` - Service providers

---

## 3. WebSocket Integration

### Critical Finding

**Socket.io-client does NOT work in WeChat Mini Program environment.**

Reasons:
- Socket.io relies on browser-specific APIs
- WeChat MP only supports standard WebSocket (`wx.connectSocket`)
- uni-app's `uni.connectSocket` wraps `wx.connectSocket`

### Solution

Add native WebSocket server alongside Socket.io on backend.

### Backend Changes

**File:** `backend/src/index.ts`

```typescript
import { WebSocketServer } from 'ws';

const wss = new WebSocketServer({ server, path: '/ws' });

const wsClients = new Map<WebSocket, Set<string>>();

wss.on('connection', (ws) => {
  ws.on('message', (data) => {
    const msg = JSON.parse(data.toString());
    if (msg.type === 'join' && msg.room) {
      if (!wsClients.has(ws)) wsClients.set(ws, new Set());
      wsClients.get(ws)!.add(msg.room);
    }
  });
  
  ws.on('close', () => wsClients.delete(ws));
});

export function broadcastToRoom(room: string, event: string, data: any) {
  const message = JSON.stringify({ type: event, room, data });
  wsClients.forEach((rooms, ws) => {
    if (rooms.has(room) && ws.readyState === 1) {
      ws.send(message);
    }
  });
}
```

**File:** `backend/src/services/order.ts`

```typescript
// In createOrder(), after order creation:
import { broadcastToRoom } from '../index';

// After order created:
broadcastToRoom(`merchant:${order.merchant_id}`, 'new-order', order);

// In updateOrderStatus():
broadcastToRoom(`order:${orderId}`, 'order-status', { orderId, status, timestamp });
```

### User App Changes

**Create:** `apps/user-app/src/utils/websocket.ts`

```typescript
const WS_URL = 'ws://192.168.20.56:9000/ws';

class WebSocketService {
  private ws: UniApp.SocketTask | null = null;
  private callbacks: Map<string, Function[]> = new Map();

  connect() {
    this.ws = uni.connectSocket({ url: WS_URL });
    
    this.ws.onMessage((res) => {
      const msg = JSON.parse(res.data as string);
      if (msg.type === 'order-status') {
        this.notifyCallbacks(msg.orderId, msg);
      }
    });
  }

  joinOrder(orderId: string) {
    this.ws?.send({
      data: JSON.stringify({ type: 'join', room: `order:${orderId}` })
    });
  }

  onOrderStatus(orderId: string, callback: Function) {
    // Register callback
  }
}

export const wsService = new WebSocketService();
```

### Merchant App Changes

**Create:** `apps/merchant-app/src/utils/websocket.ts`

```typescript
// Similar pattern but listens for 'new-order' events
// Triggers audio notification on new order
```

---

## 4. Voice Notification

### Implementation

**File:** `apps/merchant-app/src/utils/audio.ts`

```typescript
export function playNotificationSound() {
  const audio = uni.createInnerAudioContext();
  audio.src = '/static/order-notification.mp3';
  audio.obeyMuteSwitch = false;  // Play in silent mode
  audio.volume = 1.0;
  
  // For WeChat specifically
  // #ifdef MP-WEIXIN
  wx.setInnerAudioOption({
    speakerOn: true,
    obeyMuteSwitch: false,
    mixWithOther: false
  });
  // #endif
  
  audio.play();
}
```

### Requirements

- Add `order-notification.mp3` to `apps/merchant-app/src/static/`
- Call when WebSocket receives `new-order` event
- Add `uni.vibrateShort()` for haptic feedback

---

## 5. Effort Estimates

| Area | Tasks | Hours |
|------|-------|-------|
| API Wiring | Auth module, Order module, Login page, Wire 8 pages | 8 |
| Search Page | History, results, empty state | 2 |
| Payment Page | Method selection, result modal | 1.5 |
| Review Page | Stars, tags, text, images | 2 |
| Track Page | Timeline, courier info | 1 |
| Service List | Categories, providers | 1.5 |
| WebSocket Backend | Native WS server, broadcast logic | 2 |
| WebSocket Frontend | User app + Merchant app clients | 2 |
| Voice Notification | Audio utility, sound file | 1 |
| Testing | Integration testing | 2 |
| **Total** | | **23 hours** |

---

## 6. Dependencies

- Phase 7 (UI现代化) - Complete ✅
- Backend APIs - Complete ✅
- Database schema - Complete ✅
- Demo data (Phase 9) - Complete ✅

---

## 7. Risks

1. **WebSocket compatibility** - Need to test in WeChat DevTools
2. **Image upload** - Backend doesn't have file storage yet
3. **Hot search API** - Backend doesn't have this endpoint
4. **Search history sync** - Needs user authentication

---

*Research completed: 2026-05-01*
