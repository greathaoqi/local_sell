<template>
  <view class="skeleton" :class="{ animate: animate }">
    <!-- 骨架屏元素 -->
    <view
      v-for="i in count"
      :key="i"
      class="skeleton-item"
      :style="itemStyle"
    />
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps({
  count: { type: Number, default: 1 },
  width: { type: String, default: '100%' },
  height: { type: String, default: '32rpx' },
  radius: { type: String, default: '8rpx' },
  animate: { type: Boolean, default: true },
})

const itemStyle = computed(() => ({
  width: props.width,
  height: props.height,
  borderRadius: props.radius,
}))
</script>

<style scoped>
.skeleton {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.skeleton-item {
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 37%, #f0f0f0 63%);
  background-size: 400% 100%;
}

.skeleton.animate .skeleton-item {
  animation: skeleton-loading 1.4s ease infinite;
}

@keyframes skeleton-loading {
  0% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0 50%;
  }
}
</style>
