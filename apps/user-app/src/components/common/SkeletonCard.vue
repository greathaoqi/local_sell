<template>
  <view class="skeleton-card">
    <!-- 图片骨架 -->
    <view v-if="showImage" class="skeleton-image" :class="{ animate }" />

    <!-- 内容骨架 -->
    <view class="skeleton-content">
      <view class="skeleton-title" :class="{ animate }" />
      <view class="skeleton-text" :class="{ animate }" style="width: 80%;" />
      <view class="skeleton-text" :class="{ animate }" style="width: 60%;" />
    </view>
  </view>
</template>

<script setup lang="ts">
defineProps({
  showImage: { type: Boolean, default: true },
  animate: { type: Boolean, default: true },
})
</script>

<style scoped>
.skeleton-card {
  display: flex;
  background: #fff;
  border-radius: 16rpx;
  padding: 20rpx;
  margin-bottom: 20rpx;
}

.skeleton-image {
  width: 140rpx;
  height: 140rpx;
  border-radius: 12rpx;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 37%, #f0f0f0 63%);
  background-size: 400% 100%;
  flex-shrink: 0;
}

.skeleton-content {
  flex: 1;
  margin-left: 20rpx;
  display: flex;
  flex-direction: column;
  justify-content: space-around;
}

.skeleton-title {
  height: 32rpx;
  width: 70%;
  border-radius: 8rpx;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 37%, #f0f0f0 63%);
  background-size: 400% 100%;
}

.skeleton-text {
  height: 24rpx;
  border-radius: 8rpx;
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 37%, #f0f0f0 63%);
  background-size: 400% 100%;
}

.animate {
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
