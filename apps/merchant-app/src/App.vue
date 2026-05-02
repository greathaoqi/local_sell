<script setup lang="ts">
import { onLaunch, onShow, onHide } from '@dcloudio/uni-app'
import { preloadNotificationSound } from '@/utils/audio'

onLaunch(() => {
  // Preload notification sound for faster playback when orders arrive
  preloadNotificationSound()
  console.log('Merchant App Launch')
})

onShow(() => {
  console.log('Merchant App Show')
})
</script>

<style>
page {
  background-color: #f5f5f5;
}
</style>
