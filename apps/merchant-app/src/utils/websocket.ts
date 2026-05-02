// WebSocket URL - adjust based on environment
const WS_URL = 'ws://192.168.20.56:9000/ws'

type MessageCallback = (data: any) => void

class WebSocketService {
  private ws: UniApp.SocketTask | null = null
  private connected = false
  private callbacks: Map<string, Set<MessageCallback>> = new Map()
  private reconnectAttempts = 0
  private maxReconnectAttempts = 5
  private reconnectDelay = 1000
  private pingInterval: number | null = null

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.connected) {
        resolve()
        return
      }

      this.ws = uni.connectSocket({
        url: WS_URL,
        success: () => {
          console.log('WebSocket connecting...')
        },
        fail: (err) => {
          console.error('WebSocket connection failed:', err)
          reject(err)
        }
      })

      this.ws.onOpen(() => {
        console.log('WebSocket connected')
        this.connected = true
        this.reconnectAttempts = 0
        this.startPing()
        resolve()
      })

      this.ws.onMessage((res) => {
        try {
          const msg = JSON.parse(res.data as string)
          this.handleMessage(msg)
        } catch (e) {
          console.error('WebSocket message parse error:', e)
        }
      })

      this.ws.onClose(() => {
        console.log('WebSocket closed')
        this.connected = false
        this.stopPing()
        this.attemptReconnect()
      })

      this.ws.onError((err) => {
        console.error('WebSocket error:', err)
        this.connected = false
      })
    })
  }

  private handleMessage(msg: { type: string; room: string; data: any }) {
    const callbacks = this.callbacks.get(msg.type)
    if (callbacks) {
      callbacks.forEach(cb => cb(msg.data))
    }
    // Also fire by room for broader listening
    const roomCallbacks = this.callbacks.get(msg.room)
    if (roomCallbacks) {
      roomCallbacks.forEach(cb => cb(msg))
    }
  }

  joinRoom(room: string) {
    if (this.ws && this.connected) {
      this.ws.send({
        data: JSON.stringify({ type: 'join', room })
      })
      console.log(`Joined room: ${room}`)
    }
  }

  leaveRoom(room: string) {
    if (this.ws && this.connected) {
      this.ws.send({
        data: JSON.stringify({ type: 'leave', room })
      })
    }
  }

  on(event: string, callback: MessageCallback) {
    if (!this.callbacks.has(event)) {
      this.callbacks.set(event, new Set())
    }
    this.callbacks.get(event)!.add(callback)
  }

  off(event: string, callback: MessageCallback) {
    this.callbacks.get(event)?.delete(callback)
  }

  // Merchant-specific convenience methods
  joinMerchant(merchantId: string) {
    this.joinRoom(`merchant:${merchantId}`)
  }

  leaveMerchant(merchantId: string) {
    this.leaveRoom(`merchant:${merchantId}`)
  }

  onNewOrder(callback: MessageCallback) {
    this.on('new-order', callback)
  }

  onOrderStatus(callback: MessageCallback) {
    this.on('order-status', callback)
  }

  private startPing() {
    this.pingInterval = setInterval(() => {
      if (this.ws && this.connected) {
        this.ws.send({ data: JSON.stringify({ type: 'ping' }) })
      }
    }, 30000) as unknown as number
  }

  private stopPing() {
    if (this.pingInterval) {
      clearInterval(this.pingInterval)
      this.pingInterval = null
    }
  }

  private attemptReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.log('Max reconnect attempts reached')
      return
    }

    this.reconnectAttempts++
    const delay = this.reconnectDelay * this.reconnectAttempts
    console.log(`Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts})`)

    setTimeout(() => {
      this.connect().catch(() => {})
    }, delay)
  }

  disconnect() {
    this.stopPing()
    this.ws?.close()
    this.ws = null
    this.connected = false
  }

  isConnected() {
    return this.connected
  }
}

export const wsService = new WebSocketService()