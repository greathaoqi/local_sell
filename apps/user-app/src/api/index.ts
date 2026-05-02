import { getCache, setCache, CACHE_TTL_1HOUR, CACHE_TTL_5MIN } from '@/utils/cache'
import { withRetry, checkNetworkStatus } from '@/utils/network'

const BASE_URL = 'http://192.168.20.56:9000/api'

interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  message?: string
  error?: string
}

async function request<T>(url: string, options?: RequestInit): Promise<ApiResponse<T>> {
  const token = uni.getStorageSync('token')

  const res = await fetch(BASE_URL + url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options?.headers,
    },
  })

  return res.json()
}

// 分类
export const categoryApi = {
  list: async () => {
    // Try cache first
    const cacheKey = 'categories'
    const cached = getCache<any[]>(cacheKey)
    if (cached) {
      return { success: true, data: cached }
    }

    // Check network
    if (!checkNetworkStatus()) {
      return { success: false, error: '网络连接已断开' }
    }

    // Fetch with retry
    const result = await withRetry(() => request<any[]>('/categories'))

    // Cache the result (1 hour TTL)
    if (result.success && result.data) {
      setCache(cacheKey, result.data, CACHE_TTL_1HOUR)
    }

    return result
  },
}

// 商家
export const merchantApi = {
  list: async (params?: { category_id?: string; keyword?: string; lat?: number; lng?: number }) => {
    // Build cache key from params
    const cacheKey = `merchants_${params?.lat || 0}_${params?.lng || 0}_${params?.category_id || ''}_${params?.keyword || ''}`

    // Try cache first (but skip if searching)
    if (!params?.keyword) {
      const cached = getCache<{ list: any[]; total: number }>(cacheKey)
      if (cached) {
        return { success: true, data: cached }
      }
    }

    // Check network
    if (!checkNetworkStatus()) {
      return { success: false, error: '网络连接已断开' }
    }

    // Fetch with retry
    const query = new URLSearchParams(params as any).toString()
    const result = await withRetry(() =>
      request<{ list: any[]; total: number }>(`/merchants?${query}`)
    )

    // Cache for 5 minutes (skip if searching)
    if (!params?.keyword && result.success && result.data) {
      setCache(cacheKey, result.data, CACHE_TTL_5MIN)
    }

    return result
  },
  detail: (id: string) => request<any>(`/merchants/${id}`),
}

// 商品
export const productApi = {
  list: (params?: { merchantId?: string; keyword?: string }) => {
    const query = new URLSearchParams(params as any).toString()
    return request<{ list: any[]; total: number }>(`/products?${query}`)
  },
  detail: (id: string) => request<any>(`/products/${id}`),
}

// 地址
export const addressApi = {
  list: () => request<any[]>('/addresses'),
  create: (data: any) => request<any>('/addresses', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: any) => request<any>(`/addresses/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) => request<void>(`/addresses/${id}`, { method: 'DELETE' }),
  setDefault: (id: string) => request<any>(`/addresses/${id}/default`, { method: 'PUT' }),
}

// 购物车
export const cartApi = {
  list: (merchantId?: string) => {
    const query = merchantId ? `?merchantId=${merchantId}` : ''
    return request<any[]>(`/cart${query}`)
  },
  add: (data: { product_id: string; merchant_id: string; quantity: number }) =>
    request<any>('/cart', { method: 'POST', body: JSON.stringify(data) }),
  updateQuantity: (id: string, quantity: number) =>
    request<any>(`/cart/${id}/quantity`, { method: 'PUT', body: JSON.stringify({ quantity }) }),
  delete: (id: string) => request<void>(`/cart/${id}`, { method: 'DELETE' }),
  clear: (merchantId?: string) => {
    const query = merchantId ? `?merchantId=${merchantId}` : ''
    return request<void>(`/cart${query}`, { method: 'DELETE' })
  },
}

// 认证
export const authApi = {
  wxLogin: (code: string) =>
    request<{ token: string; user: any }>('/auth/wx-login', {
      method: 'POST',
      body: JSON.stringify({ code })
    }),

  phoneLogin: (phone: string, code: string) =>
    request<{ token: string; user: any }>('/auth/phone-login', {
      method: 'POST',
      body: JSON.stringify({ phone, code })
    }),

  sendCode: (phone: string) =>
    request<{ message: string }>('/auth/send-code', {
      method: 'POST',
      body: JSON.stringify({ phone })
    }),

  me: () => request<any>('/auth/me'),
}

// 订单
export const orderApi = {
  list: (params?: { status?: string }) => {
    const query = params ? '?' + new URLSearchParams(params as any).toString() : ''
    return request<any[]>(`/orders${query}`)
  },

  detail: (id: string) => request<any>(`/orders/${id}`),

  create: (data: { merchant_id: string; address_id: string; items: any[]; remark?: string }) =>
    request<any>('/orders', { method: 'POST', body: JSON.stringify(data) }),

  pay: (id: string) =>
    request<any>(`/orders/${id}/pay`, { method: 'POST' }),

  cancel: (id: string) =>
    request<any>(`/orders/${id}/cancel`, { method: 'POST' }),

  review: (id: string, data: { rating: number; review?: string }) =>
    request<any>(`/orders/${id}/review`, { method: 'POST', body: JSON.stringify(data) }),
}
