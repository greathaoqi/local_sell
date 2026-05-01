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
  list: () => request<any[]>('/categories'),
}

// 商家
export const merchantApi = {
  list: (params?: { category_id?: string; keyword?: string; lat?: number; lng?: number }) => {
    const query = new URLSearchParams(params as any).toString()
    return request<{ list: any[]; total: number }>(`/merchants?${query}`)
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
