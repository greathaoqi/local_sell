/**
 * Local storage utilities for user-app
 */

const SEARCH_HISTORY_KEY = 'search_history'
const MAX_HISTORY = 10

/**
 * Get search history from local storage
 */
export function getSearchHistory(): string[] {
  try {
    const history = uni.getStorageSync(SEARCH_HISTORY_KEY)
    return Array.isArray(history) ? history : []
  } catch (e) {
    console.error('Failed to get search history:', e)
    return []
  }
}

/**
 * Add a keyword to search history
 */
export function addSearchHistory(keyword: string): void {
  if (!keyword || keyword.trim().length === 0) return
  try {
    const history = getSearchHistory()
    const trimmedKeyword = keyword.trim()
    const newHistory = [trimmedKeyword, ...history.filter(h => h !== trimmedKeyword)].slice(0, MAX_HISTORY)
    uni.setStorageSync(SEARCH_HISTORY_KEY, newHistory)
  } catch (e) {
    console.error('Failed to add search history:', e)
  }
}

/**
 * Clear all search history
 */
export function clearSearchHistory(): void {
  try {
    uni.setStorageSync(SEARCH_HISTORY_KEY, [])
  } catch (e) {
    console.error('Failed to clear search history:', e)
  }
}

/**
 * Get a value from storage
 */
export function getStorage<T>(key: string, defaultValue: T): T {
  try {
    const value = uni.getStorageSync(key)
    return value !== undefined && value !== null && value !== '' ? value : defaultValue
  } catch (e) {
    console.error(`Failed to get storage key ${key}:`, e)
    return defaultValue
  }
}

/**
 * Set a value in storage
 */
export function setStorage<T>(key: string, value: T): void {
  try {
    uni.setStorageSync(key, value)
  } catch (e) {
    console.error(`Failed to set storage key ${key}:`, e)
  }
}

/**
 * Remove a value from storage
 */
export function removeStorage(key: string): void {
  try {
    uni.removeStorageSync(key)
  } catch (e) {
    console.error(`Failed to remove storage key ${key}:`, e)
  }
}
