<template>
  <view class="page">
    <!-- 骨架屏 -->
    <view v-if="loading" class="skeleton-wrap">
      <view class="skeleton-card">
        <view class="skeleton-line" style="width: 60%;" />
        <view class="skeleton-line" style="width: 80%;" />
        <view class="skeleton-line" style="width: 40%;" />
      </view>
    </view>

    <!-- 订单信息 -->
    <view v-else-if="order" class="content">
      <!-- 商家信息 -->
      <view class="merchant-card">
        <view class="merchant-header">
          <image :src="order.merchant_logo || ''" class="merchant-logo" mode="aspectFill" />
          <text class="merchant-name">{{ order.merchant_name || '商家' }}</text>
        </view>
      </view>

      <!-- 订单详情 -->
      <view class="order-card">
        <text class="card-title">订单详情</text>
        <view class="order-items">
          <view v-for="(item, idx) in order.items" :key="idx" class="order-item">
            <text class="item-name">{{ item.product_name || item.name }}</text>
            <view class="item-right">
              <text class="item-qty">x{{ item.quantity }}</text>
              <text class="item-price">¥{{ item.price }}</text>
            </view>
          </view>
        </view>
        <view class="order-total">
          <text class="total-label">合计</text>
          <text class="total-amount">¥{{ order.total_amount }}</text>
        </view>
      </view>

      <!-- 支付方式 -->
      <view class="payment-card">
        <text class="card-title">支付方式</text>
        <view class="payment-options">
          <view
            v-for="method in paymentMethods"
            :key="method.id"
            class="payment-option"
            :class="{ active: selectedMethod === method.id }"
            @click="selectedMethod = method.id"
          >
            <text class="method-icon">{{ method.icon }}</text>
            <text class="method-name">{{ method.name }}</text>
            <view class="method-check">
              <text v-if="selectedMethod === method.id" class="check-icon">✓</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 支付按钮 -->
      <view class="pay-section">
        <view class="pay-info">
          <text class="pay-label">支付金额</text>
          <text class="pay-amount">¥{{ order.total_amount }}</text>
        </view>
        <button class="pay-btn" :disabled="paying" @click="handlePay">
          {{ paying ? '支付中...' : '立即支付' }}
        </button>
      </view>
    </view>

    <!-- 错误状态 -->
    <view v-else class="error-state">
      <text class="error-icon">❌</text>
      <text class="error-text">订单加载失败</text>
      <button class="retry-btn" @click="loadOrder">重新加载</button>
    </view>

    <!-- 支付成功弹窗 -->
    <view v-if="showSuccess" class="success-modal">
      <view class="success-content">
        <view class="success-icon-wrap">
          <text class="success-icon">✓</text>
        </view>
        <text class="success-title">支付成功</text>
        <text class="success-amount">¥{{ order?.total_amount || '0.00' }}</text>
        <button class="success-btn" @click="goToOrderDetail">查看订单</button>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { orderApi } from '@/api/index'

const orderId = ref('')
const order = ref<any>(null)
const loading = ref(true)
const paying = ref(false)
const selectedMethod = ref('wechat')
const showSuccess = ref(false)

const paymentMethods = [
  { id: 'wechat', name: '微信支付', icon: '💳' },
  { id: 'alipay', name: '支付宝', icon: '📱' },
]

onMounted(async () => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1] as any
  orderId.value = currentPage.options?.id || ''
  if (orderId.value) {
    await loadOrder()
  } else {
    loading.value = false
    uni.showToast({ title: '订单不存在', icon: 'none' })
  }
})

async function loadOrder() {
  loading.value = true
  try {
    const res = await orderApi.detail(orderId.value)
    if (res.success && res.data) {
      order.value = res.data
    } else {
      uni.showToast({ title: res.message || '加载失败', icon: 'none' })
    }
  } catch (e) {
    console.error('Load order failed:', e)
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

async function handlePay() {
  if (paying.value) return

  paying.value = true

  try {
    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 1500))

    const res = await orderApi.pay(orderId.value)
    if (res.success) {
      showSuccess.value = true
      // Vibrate feedback
      uni.vibrateShort({ type: 'medium' })
    } else {
      uni.showToast({ title: res.message || '支付失败', icon: 'none' })
    }
  } catch (e) {
    console.error('Payment failed:', e)
    uni.showToast({ title: '支付失败，请重试', icon: 'none' })
  } finally {
    paying.value = false
  }
}

function goToOrderDetail() {
  showSuccess.value = false
  uni.redirectTo({ url: `/pages/order/detail?id=${orderId.value}` })
}
</script>

<style scoped>
@import '@/styles/variables.scss';

.page {
  min-height: 100vh;
  background: $bg-secondary;
}

/* 骨架屏 */
.skeleton-wrap {
  padding: 24rpx;
}

.skeleton-card {
  background: $bg-primary;
  border-radius: $radius-lg;
  padding: 32rpx;
}

.skeleton-line {
  height: 32rpx;
  background: $bg-secondary;
  border-radius: 8rpx;
  margin-bottom: 20rpx;
}

/* 内容区 */
.content {
  padding: 24rpx;
  padding-bottom: 200rpx;
}

/* 商家卡片 */
.merchant-card {
  background: $bg-primary;
  border-radius: $radius-lg;
  padding: 24rpx;
  margin-bottom: 20rpx;
}

.merchant-header {
  display: flex;
  align-items: center;
}

.merchant-logo {
  width: 80rpx;
  height: 80rpx;
  border-radius: $radius-md;
  background: $bg-secondary;
  margin-right: 20rpx;
}

.merchant-name {
  font-size: $font-lg;
  font-weight: 500;
  color: $text-primary;
}

/* 订单卡片 */
.order-card {
  background: $bg-primary;
  border-radius: $radius-lg;
  padding: 24rpx;
  margin-bottom: 20rpx;
}

.card-title {
  font-size: $font-md;
  font-weight: 500;
  color: $text-primary;
  display: block;
  margin-bottom: 20rpx;
}

.order-items {
  border-bottom: 1rpx solid $border-primary;
  padding-bottom: 16rpx;
  margin-bottom: 16rpx;
}

.order-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12rpx;
}

.item-name {
  flex: 1;
  font-size: $font-sm;
  color: $text-secondary;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-right {
  display: flex;
  align-items: center;
}

.item-qty {
  font-size: $font-sm;
  color: $text-tertiary;
  margin-right: 20rpx;
}

.item-price {
  font-size: $font-sm;
  color: $text-primary;
  width: 100rpx;
  text-align: right;
}

.order-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.total-label {
  font-size: $font-md;
  color: $text-primary;
}

.total-amount {
  font-size: $font-xl;
  font-weight: 600;
  color: $error;
}

/* 支付方式 */
.payment-card {
  background: $bg-primary;
  border-radius: $radius-lg;
  padding: 24rpx;
  margin-bottom: 20rpx;
}

.payment-options {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.payment-option {
  display: flex;
  align-items: center;
  padding: 20rpx 24rpx;
  background: $bg-secondary;
  border-radius: $radius-md;
  border: 2rpx solid transparent;
}

.payment-option.active {
  background: #e6f7ff;
  border-color: $primary;
}

.method-icon {
  font-size: 40rpx;
  margin-right: 16rpx;
}

.method-name {
  flex: 1;
  font-size: $font-md;
  color: $text-primary;
}

.method-check {
  width: 40rpx;
  height: 40rpx;
  border-radius: 50%;
  border: 2rpx solid $border-secondary;
  display: flex;
  align-items: center;
  justify-content: center;
}

.payment-option.active .method-check {
  background: $primary;
  border-color: $primary;
}

.check-icon {
  color: #fff;
  font-size: 24rpx;
}

/* 支付按钮区 */
.pay-section {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: $bg-primary;
  padding: 24rpx;
  box-shadow: 0 -4rpx 16rpx rgba(0, 0, 0, 0.08);
}

.pay-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.pay-label {
  font-size: $font-md;
  color: $text-secondary;
}

.pay-amount {
  font-size: $font-xxl;
  font-weight: 600;
  color: $error;
}

.pay-btn {
  background: $primary;
  color: #fff;
  font-size: $font-lg;
  font-weight: 500;
  border-radius: $radius-full;
  padding: 24rpx 0;
  border: none;
}

.pay-btn[disabled] {
  background: $text-tertiary;
}

/* 错误状态 */
.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 200rpx 40rpx;
}

.error-icon {
  font-size: 120rpx;
  margin-bottom: 24rpx;
}

.error-text {
  font-size: $font-lg;
  color: $text-tertiary;
  margin-bottom: 32rpx;
}

.retry-btn {
  background: $primary;
  color: #fff;
  font-size: $font-md;
  padding: 20rpx 48rpx;
  border-radius: $radius-full;
  border: none;
}

/* 支付成功弹窗 */
.success-modal {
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
  background: $bg-primary;
  border-radius: $radius-xl;
  padding: 60rpx 48rpx;
  text-align: center;
  width: 80%;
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

.success-icon-wrap {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  background: $success;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 24rpx;
}

.success-icon {
  font-size: 60rpx;
  color: #fff;
  font-weight: bold;
}

.success-title {
  font-size: $font-xl;
  font-weight: 500;
  color: $text-primary;
  display: block;
  margin-bottom: 16rpx;
}

.success-amount {
  font-size: $font-xxl;
  font-weight: 600;
  color: $text-primary;
  display: block;
  margin-bottom: 40rpx;
}

.success-btn {
  background: $primary;
  color: #fff;
  font-size: $font-md;
  padding: 20rpx 60rpx;
  border-radius: $radius-full;
  border: none;
}
</style>