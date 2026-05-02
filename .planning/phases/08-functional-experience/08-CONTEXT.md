# Phase 8: 功能体验优化 - Context

**Gathered:** 2026-05-01
**Status:** Ready for planning
**Source:** Gap Analysis Deep Dive

---

<domain>
## Phase Boundary

Complete the remaining functionality for the user app and merchant app:

1. **User App API Wiring** - Connect 8 pages to backend APIs
2. **Missing Pages** - Create 5 missing pages (search, pay, review, track, service list)
3. **WebSocket Integration** - Real-time order updates for both apps
4. **Voice Notification** - Merchant app new order alerts

**What this phase delivers:**
- User app with full backend integration (no more mock data)
- Complete order flow: browse → cart → order → pay → track → review
- Real-time order status updates via WebSocket
- Merchant app with live order notifications

</domain>

<decisions>
## Implementation Decisions

### API Wiring
- Use existing `api/index.ts` request wrapper with JWT token handling
- Add `authApi` module for login/sendCode/me
- Add `orderApi` module for full order CRUD
- Create login page (`pages/login/index.vue`)
- Token stored in `uni.getStorageSync('token')`

### Missing Pages
- `pages/search/index` - Search merchants/products with history
- `pages/order/pay` - Payment flow with method selection
- `pages/order/review` - Star rating + text + image upload
- `pages/order/track` - Delivery tracking timeline
- `pages/service/list` - Service providers listing

### WebSocket Architecture
- Socket.io-client NOT compatible with WeChat Mini Program
- Add native WebSocket server on backend (`/ws` path)
- Frontend uses `uni.connectSocket` (not socket.io-client)
- User app: Listen for `order-status` events
- Merchant app: Listen for `new-order` events

### Voice Notification
- Use `uni.createInnerAudioContext()` for audio playback
- Pre-recorded sound clip: `/static/order-notification.mp3`
- Set `obeyMuteSwitch: false` to play in silent mode
- Add `uni.vibrateShort()` for haptic feedback

### Claude's Discretion
- Order of implementation (wire API first, then pages, then WebSocket)
- Exact component structure within pages
- Error handling patterns
- Loading state implementations

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Backend APIs
- `backend/src/routes/auth.ts` - Auth endpoints (wx-login, phone-login, send-code)
- `backend/src/routes/order.ts` - Order endpoints (CRUD, pay, cancel, review)
- `backend/src/routes/cart.ts` - Cart endpoints
- `backend/src/routes/address.ts` - Address endpoints
- `backend/src/index.ts` - Socket.io setup
- `backend/src/services/order.ts` - Order service with pushNewOrder

### Frontend Structure
- `apps/user-app/src/api/index.ts` - API request wrapper
- `apps/user-app/src/pages.json` - Route configuration
- `apps/user-app/src/pages/order/list.vue` - Order list pattern
- `apps/user-app/src/pages/merchant/detail.vue` - Cart pattern
- `apps/merchant-app/src/pages/order/list.vue` - Merchant order pattern

### Design System
- `apps/user-app/src/styles/variables.scss` - Design tokens
- `apps/user-app/src/styles/global.scss` - Utility classes
- `apps/user-app/src/components/common/EmptyState.vue` - Empty state component
- `apps/user-app/src/components/common/Skeleton.vue` - Skeleton component

</canonical_refs>

<specifics>
## Specific Ideas

### Login Page
- Phone + SMS code login (mock: 123456)
- WeChat one-click login (mini program)
- Redirect to home after login

### Search Page
- Search history (local storage)
- Hot searches (backend config)
- Tabs: Merchants / Products
- Real-time search as you type

### Payment Page
- Payment method selection (mock payment)
- Success/failure modal
- Redirect to order detail

### Review Page
- 5-star rating component
- Quick tags (taste, speed, service)
- Text input
- Image upload (max 9)

### WebSocket Events
- `order-status` - Order status updates (user app)
- `new-order` - New order notifications (merchant app)
- Room pattern: `order:${orderId}`, `merchant:${merchantId}`

</specifics>

<deferred>
## Deferred Ideas

- Image upload for reviews (backend needs file storage)
- Hot search terms backend API (currently missing)
- Search history sync to backend (local storage only)
- Real WeChat payment (mock payment only)
- Map integration for delivery tracking

</deferred>

---

*Phase: 08-functional-experience*
*Context gathered: 2026-05-01 via gap analysis*
