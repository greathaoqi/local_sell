<template>
  <view class="empty-state">
    <!-- 图标 -->
    <view class="empty-icon">
      <text v-if="icon">{{ icon }}</text>
      <image v-else-if="image" :src="image" class="empty-image" />
      <text v-else class="default-icon">{{ defaultIcon }}</text>
    </view>

    <!-- 文字 -->
    <text class="empty-text">{{ text }}</text>

    <!-- 描述 -->
    <text v-if="description" class="empty-description">{{ description }}</text>

    <!-- 操作按钮 -->
    <view v-if="buttonText" class="empty-action" @click="$emit('action')">
      {{ buttonText }}
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps({
  type: {
    type: String,
    default: 'default',
    validator: (v: string) => ['default', 'order', 'address', 'search', 'cart', 'network'].includes(v)
  },
  icon: { type: String, default: '' },
  image: { type: String, default: '' },
  text: { type: String, default: '' },
  description: { type: String, default: '' },
  buttonText: { type: String, default: '' },
})

defineEmits(['action'])

const defaultIcon = computed(() => {
  const icons: Record<string, string> = {
    default: '📭',
    order: '📋',
    address: '📍',
    search: '🔍',
    cart: '🛒',
    network: '📡',
  }
  return icons[props.type] || icons.default
})
</script>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100rpx 40rpx;
}

.empty-icon {
  margin-bottom: 30rpx;
}

.empty-icon text {
  font-size: 120rpx;
}

.default-icon {
  font-size: 120rpx;
  opacity: 0.6;
}

.empty-image {
  width: 200rpx;
  height: 200rpx;
}

.empty-text {
  font-size: 32rpx;
  color: #666;
  margin-bottom: 16rpx;
}

.empty-description {
  font-size: 26rpx;
  color: #999;
  text-align: center;
  margin-bottom: 40rpx;
}

.empty-action {
  background: #1890ff;
  color: #fff;
  padding: 20rpx 60rpx;
  border-radius: 40rpx;
  font-size: 28rpx;
}
</style>
