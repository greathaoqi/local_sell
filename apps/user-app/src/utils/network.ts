/**
 * Network utilities for retry and offline handling
 */

let isOffline = false

// Listen for network status changes
uni.onNetworkStatusChange((res) => {
  isOffline = !res.isConnected
  if (!res.isConnected) {
    uni.showToast({
      title: '网络连接已断开',
      icon: 'none',
      duration: 2000
    })
  }
})

// Get initial network status
uni.getNetworkType({
  success: (res) => {
    isOffline = res.networkType === 'none'
  }
})

export function checkNetworkStatus(): boolean {
  return !isOffline
}

export async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries = 3,
  delay = 1000
): Promise<T> {
  let lastError: Error | null = null

  for (let i = 0; i < maxRetries; i++) {
    if (isOffline) {
      throw new Error('网络连接已断开')
    }

    try {
      return await fn()
    } catch (e: any) {
      lastError = e

      // Don't retry on 4xx errors
      if (e.status >= 400 && e.status < 500) {
        throw e
      }

      // Wait before retry
      if (i < maxRetries - 1) {
        await new Promise(resolve => setTimeout(resolve, delay * (i + 1)))
      }
    }
  }

  throw lastError || new Error('请求失败')
}

export function showOfflineToast(): void {
  uni.showToast({
    title: '网络连接已断开，请检查网络',
    icon: 'none',
    duration: 3000
  })
}

export function showRetryToast(): void {
  uni.showToast({
    title: '网络请求失败，正在重试...',
    icon: 'loading',
    duration: 1500
  })
}
