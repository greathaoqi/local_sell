<template>
  <view v-if="visible" class="success-overlay" @click.stop>
    <view class="success-content">
      <!-- Checkmark circle -->
      <view class="checkmark-circle">
        <view class="checkmark" :class="{ draw: animate }">
          <view class="checkmark-stem"></view>
          <view class="checkmark-kick"></view>
        </view>
      </view>

      <!-- Success text -->
      <text class="success-title">支付成功</text>
      <text class="success-amount">¥{{ amount }}</text>

      <!-- Info -->
      <text class="success-info">{{ message || '订单已确认，商家正在处理' }}</text>

      <!-- Action buttons -->
      <view class="success-actions">
        <view class="action-btn secondary" @click="onViewOrder">
          <text>查看订单</text>
        </view>
        <view class="action-btn primary" @click="onBackHome">
          <text>返回首页</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

const props = defineProps({
  visible: { type: Boolean, default: false },
  amount: { type: [Number, String], default: 0 },
  message: { type: String, default: '' },
  orderId: { type: String, default: '' }
})

const emit = defineEmits(['viewOrder', 'backHome'])

const animate = ref(false)

watch(() => props.visible, (val) => {
  if (val) {
    setTimeout(() => {
      animate.value = true
    }, 100)
  } else {
    animate.value = false
  }
})

function onViewOrder() {
  emit('viewOrder', props.orderId)
}

function onBackHome() {
  emit('backHome')
}
</script>

<style lang="scss" scoped>
.success-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.success-content {
  background: #fff;
  border-radius: 24rpx;
  padding: 60rpx 40rpx;
  text-align: center;
  width: 80%;
  max-width: 600rpx;
  animation: popIn 0.3s ease;
}

@keyframes popIn {
  from {
    transform: scale(0.8);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

.checkmark-circle {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  background: #52c41a;
  margin: 0 auto 30rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.checkmark {
  position: relative;
  width: 50rpx;
  height: 50rpx;

  &.draw {
    .checkmark-stem {
      animation: draw-stem 0.3s ease forwards;
    }
    .checkmark-kick {
      animation: draw-kick 0.3s ease 0.2s forwards;
    }
  }
}

.checkmark-stem,
.checkmark-kick {
  position: absolute;
  background: #fff;
  border-radius: 4rpx;
  transform-origin: left center;
}

.checkmark-stem {
  width: 30rpx;
  height: 6rpx;
  left: 0;
  top: 25rpx;
  transform: rotate(45deg) scaleX(0);
}

.checkmark-kick {
  width: 20rpx;
  height: 6rpx;
  left: 8rpx;
  top: 35rpx;
  transform: rotate(-45deg) scaleX(0);
}

@keyframes draw-stem {
  to { transform: rotate(45deg) scaleX(1); }
}

@keyframes draw-kick {
  to { transform: rotate(-45deg) scaleX(1); }
}

.success-title {
  display: block;
  font-size: 40rpx;
  font-weight: 600;
  color: #52c41a;
  margin-bottom: 20rpx;
}

.success-amount {
  display: block;
  font-size: 56rpx;
  font-weight: 700;
  color: #333;
  margin-bottom: 20rpx;
}

.success-info {
  display: block;
  font-size: 26rpx;
  color: #999;
  margin-bottom: 40rpx;
}

.success-actions {
  display: flex;
  gap: 20rpx;
}

.action-btn {
  flex: 1;
  height: 80rpx;
  border-radius: 40rpx;
  display: flex;
  align-items: center;
  justify-content: center;

  &.primary {
    background: #1890ff;
    color: #fff;
  }

  &.secondary {
    background: #f5f5f5;
    color: #666;
  }

  text {
    font-size: 28rpx;
  }
}
</style>
