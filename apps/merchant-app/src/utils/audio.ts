/**
 * Audio notification utility for merchant app
 * Plays notification sound when new orders arrive
 */

let audioContext: UniApp.InnerAudioContext | null = null

/**
 * Initialize audio context with proper settings for notification playback
 */
function initAudioContext(): UniApp.InnerAudioContext {
  if (audioContext) {
    return audioContext
  }

  audioContext = uni.createInnerAudioContext()
  audioContext.src = '/static/order-notification.mp3'
  audioContext.volume = 1.0
  audioContext.loop = false

  // Configure for WeChat Mini Program specifically
  // #ifdef MP-WEIXIN
  // Set audio options to play in silent mode
  try {
    wx.setInnerAudioOption({
      speakerOn: true,
      obeyMuteSwitch: false,  // Critical: play even in silent mode
      mixWithOther: false     // Exclusive audio focus
    })
  } catch (e) {
    console.warn('setInnerAudioOption not supported:', e)
  }
  // #endif

  audioContext.onError((err) => {
    console.error('Audio playback error:', err)
  })

  return audioContext
}

/**
 * Play the order notification sound
 * Also triggers haptic feedback (vibration)
 */
export function playNotificationSound(): void {
  try {
    const ctx = initAudioContext()

    // Stop if already playing and restart
    ctx.stop()
    ctx.play()

    // Haptic feedback - short vibration
    // #ifdef MP-WEIXIN || APP-PLUS
    uni.vibrateShort({
      success: () => {},
      fail: (err) => console.warn('Vibration failed:', err)
    })
    // #endif

    console.log('Notification sound played')
  } catch (e) {
    console.error('Failed to play notification sound:', e)
  }
}

/**
 * Preload audio for faster playback
 * Call this during app initialization
 */
export function preloadNotificationSound(): void {
  initAudioContext()
}

/**
 * Cleanup audio context
 * Call when app is destroyed
 */
export function destroyAudioContext(): void {
  if (audioContext) {
    audioContext.destroy()
    audioContext = null
  }
}