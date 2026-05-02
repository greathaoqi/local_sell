/**
 * Share utility for WeChat Mini Program
 * Provides functions for sharing merchants, products, and orders
 */

export interface ShareConfig {
  title: string
  path: string
  imageUrl?: string
}

export interface MerchantShareData {
  id: string
  name: string
  logo?: string
  image_url?: string
}

export interface ProductShareData {
  id: string
  name: string
  price: number
  image?: string
  merchant_id: string
}

export interface OrderShareData {
  id: string
  order_no?: string
  merchant_name?: string
  merchant_id?: string
  total_amount: number
}

/**
 * Generate merchant share config
 * Used when sharing a merchant page to friends
 */
export function shareMerchant(merchant: MerchantShareData): ShareConfig {
  return {
    title: `${merchant.name} - 同城生活推荐`,
    path: `/pages/merchant/detail?id=${merchant.id}`,
    imageUrl: merchant.logo || merchant.image_url || '/static/share-default.png'
  }
}

/**
 * Generate product share config
 * Used when sharing a specific product
 */
export function shareProduct(product: ProductShareData): ShareConfig {
  return {
    title: `${product.name} ¥${product.price} - 同城生活`,
    path: `/pages/merchant/detail?id=${product.merchant_id}`,
    imageUrl: product.image || '/static/share-default.png'
  }
}

/**
 * Generate order share config
 * Used when sharing an order (invite friends to order from same merchant)
 */
export function shareOrder(order: OrderShareData): ShareConfig {
  const path = order.merchant_id
    ? `/pages/merchant/detail?id=${order.merchant_id}`
    : '/pages/index/index'

  return {
    title: `我在同城生活下单了，快来一起体验吧！`,
    path: path,
    imageUrl: '/static/share-default.png'
  }
}

/**
 * Show share menu (must be called in onShow)
 * Enables the share button in the top-right menu
 */
export function showShareMenu(): void {
  // #ifdef MP-WEIXIN
  wx.showShareMenu({
    withShareTicket: true,
    menus: ['shareAppMessage', 'shareTimeline']
  })
  // #endif
}

/**
 * Hide share menu
 * Disables the share button in the top-right menu
 */
export function hideShareMenu(): void {
  // #ifdef MP-WEIXIN
  wx.hideShareMenu()
  // #endif
}

/**
 * Default share config for pages that need basic sharing
 */
export function getDefaultShareConfig(): ShareConfig {
  return {
    title: '同城生活 - 您身边的本地生活服务平台',
    path: '/pages/index/index',
    imageUrl: '/static/share-default.png'
  }
}