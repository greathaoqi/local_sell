/**
 * Local cache utility with TTL support
 */

interface CacheItem<T> {
  data: T
  timestamp: number
  ttl: number  // milliseconds, 0 = permanent
}

const CACHE_PREFIX = 'cache_'

export function getCache<T>(key: string): T | null {
  try {
    const fullKey = CACHE_PREFIX + key
    const raw = uni.getStorageSync(fullKey)
    if (!raw) return null

    const item: CacheItem<T> = JSON.parse(raw)

    // Check TTL
    if (item.ttl > 0) {
      const now = Date.now()
      if (now - item.timestamp > item.ttl) {
        uni.removeStorageSync(fullKey)
        return null
      }
    }

    return item.data
  } catch (e) {
    console.warn('Cache read error:', e)
    return null
  }
}

export function setCache<T>(key: string, data: T, ttlMs = 0): void {
  try {
    const item: CacheItem<T> = {
      data,
      timestamp: Date.now(),
      ttl: ttlMs
    }
    uni.setStorageSync(CACHE_PREFIX + key, item)
  } catch (e) {
    console.warn('Cache write error:', e)
  }
}

export function clearCache(key: string): void {
  uni.removeStorageSync(CACHE_PREFIX + key)
}

export function clearAllCache(): void {
  try {
    const keys = uni.getStorageInfoSync().keys
    keys.filter(k => k.startsWith(CACHE_PREFIX)).forEach(k => {
      uni.removeStorageSync(k)
    })
  } catch (e) {
    console.warn('Clear cache error:', e)
  }
}

// 5 minutes in milliseconds
export const CACHE_TTL_5MIN = 5 * 60 * 1000
// 1 hour
export const CACHE_TTL_1HOUR = 60 * 60 * 1000
