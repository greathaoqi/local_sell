<script setup lang="ts">
import { onLaunch, onShow, onHide } from '@dcloudio/uni-app'

onLaunch(() => {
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
