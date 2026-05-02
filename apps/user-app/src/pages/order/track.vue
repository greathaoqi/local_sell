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

    <view v-else-if="order" class="content">
      <!-- 配送状态卡片 -->
      <view class="status-card" :class="statusClass">
        <view class="status-header">
          <text class="status-icon">{{ currentStatusIcon }}</text>
          <view class="status-info">
            <text class="status-title">{{ currentStatusText }}</text>
            <text class="status-desc">{{ currentStatusDesc }}</text>
          </view>
        </view>
        <view v-if="order.status === 'delivering'" class="eta-info">
          <text class="eta-label">预计送达</text>
          <text class="eta-time">{{ etaTime }}</text>
        </view>
      </view>

      <!-- 配送员信息 -->
      <view v-if="showCourier" class="courier-card">
        <view class="courier-header">
          <text class="section-title">配送员</text>
        </view>
        <view class="courier-info">
          <image :src="courier.avatar || ''" class="courier-avatar" mode="aspectFill" />
          <view class="courier-detail">
            <text class="courier-name">{{ courier.name }}</text>
            <view class="courier-meta">
              <text class="courier-rating">{{ courier.rating }}分</text>
              <text class="courier-orders">已送{{ courier.orders }}单</text>
            </view>
          </view>
          <button class="contact-btn" @click="callCourier">
            <text class="contact-icon">📞</text>
            <text class="contact-text">联系</text>
          </button>
        </view>
      </view>

      <!-- 配送进度时间线 -->
      <view class="timeline-card">
        <text class="section-title">配送进度</text>
        <view class="timeline">
          <view
            v-for="(step, idx) in timelineSteps"
            :key="idx"
            class="timeline-item"
            :class="{
              active: idx <= currentStepIndex,
              current: idx === currentStepIndex
            }"
          >
            <view class="timeline-left">
              <view class="timeline-dot">
                <text class="dot-icon">{{ step.icon }}</text>
              </view>
              <view v-if="idx < timelineSteps.length - 1" class="timeline-line" />
            </view>
            <view class="timeline-content">
              <text class="step-title">{{ step.title }}</text>
              <text v-if="getStepTime(idx)" class="step-time">{{ getStepTime(idx) }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 订单信息 -->
      <view class="order-info-card">
        <text class="section-title">订单信息</text>
        <view class="info-row">
          <text class="info-label">订单编号</text>
          <text class="info-value">{{ order.id }}</text>
        </view>
        <view class="info-row">
          <text class="info-label">商家</text>
          <text class="info-value">{{ order.merchant_name || '商家' }}</text>
        </view>
        <view class="info-row">
          <text class="info-label">收货地址</text>
          <text class="info-value">{{ deliveryAddress }}</text>
        </view>
      </view>

      <!-- 底部操作 -->
      <view class="actions-section">
        <button class="refresh-btn" @click="refreshStatus">
          <text class="refresh-icon">🔄</text>
          刷新状态
        </button>
      </view>
    </view>

    <!-- 错误状态 -->
    <view v-else class="error-state">
      <text class="error-icon">❌</text>
      <text class="error-text">订单加载失败</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { orderApi } from '@/api/index'

const orderId = ref('')
const order = ref<any>(null)
const loading = ref(true)

// Timeline steps
const timelineSteps = [
  { icon: '📝', title: '已下单' },
  { icon: '✅', title: '商家接单' },
  { icon: '👨‍🍳', title: '制作中' },
  { icon: '🛵', title: '配送中' },
  { icon: '🎉', title: '已送达' },
]

// Mock courier data
const courier = ref({
  name: '配送员张师傅',
  avatar: '',
  rating: 4.9,
  orders: 1256,
  phone: '138****8888',
})

// Status mapping
const statusConfig: Record<string, { icon: string; text: string; desc: string }> = {
  pending: { icon: '💳', text: '待支付', desc: '请尽快完成支付' },
  paid: { icon: '📋', text: '订单已支付', desc: '等待商家接单' },
  accepted: { icon: '✅', text: '商家已接单', desc: '正在为您准备商品' },
  preparing: { icon: '👨‍🍳', text: '制作中', desc: '商品正在制作中' },
  delivering: { icon: '🛵', text: '配送中', desc: '配送员正在赶来' },
  completed: { icon: '🎉', text: '已送达', desc: '感谢您的支持' },
  cancelled: { icon: '❌', text: '已取消', desc: '订单已取消' },
}

const currentStepIndex = computed(() => {
  const statusMap: Record<string, number> = {
    pending: 0,
    paid: 0,
    accepted: 1,
    preparing: 2,
    delivering: 3,
    completed: 4,
  }
  return statusMap[order.value?.status] || 0
})

const currentStatusIcon = computed(() => {
  return statusConfig[order.value?.status]?.icon || '📦'
})

const currentStatusText = computed(() => {
  return statusConfig[order.value?.status]?.text || '未知状态'
})

const currentStatusDesc = computed(() => {
  return statusConfig[order.value?.status]?.desc || ''
})

const statusClass = computed(() => {
  return `status-${order.value?.status || 'default'}`
})

const showCourier = computed(() => {
  return order.value?.status === 'delivering'
})

const etaTime = computed(() => {
  if (order.value?.status === 'delivering') {
    const now = new Date()
    now.setMinutes(now.getMinutes() + (order.value?.eta || 15))
    return `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`
  }
  return ''
})

const deliveryAddress = computed(() => {
  if (order.value?.address) {
    const addr = order.value.address
    return `${addr.province || ''}${addr.city || ''}${addr.district || ''}${addr.detail || ''}`
  }
  return '未知地址'
})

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

async function refreshStatus() {
  uni.showLoading({ title: '刷新中...' })
  await loadOrder()
  uni.hideLoading()
  uni.showToast({ title: '已刷新', icon: 'success' })
}

function getStepTime(idx: number): string {
  // Mock step times based on order creation time
  if (idx > currentStepIndex.value) return ''

  const now = order.value?.created_at ? new Date(order.value.created_at) : new Date()

  if (idx === 0) {
    return formatTime(now)
  } else if (idx <= currentStepIndex.value) {
    // Add offset for each step
    now.setMinutes(now.getMinutes() + idx * 10)
    return formatTime(now)
  }
  return ''
}

function formatTime(date: Date): string {
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${hours}:${minutes}`
}

function callCourier() {
  uni.showModal({
    title: '联系配送员',
    content: `是否拨打 ${courier.value.phone}？`,
    success: (res) => {
      if (res.confirm) {
        uni.makePhoneCall({
          phoneNumber: courier.value.phone.replace(/\*/g, '0'),
          fail: () => {
            uni.showToast({ title: '拨打失败', icon: 'none' })
          },
        })
      }
    },
  })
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
  padding-bottom: 120rpx;
}

/* 状态卡片 */
.status-card {
  background: linear-gradient(135deg, $primary, $primary-light);
  border-radius: $radius-lg;
  padding: 32rpx;
  margin-bottom: 20rpx;
  color: #fff;
}

.status-card.status-delivering {
  background: linear-gradient(135deg, $secondary, $secondary-light);
}

.status-card.status-completed {
  background: linear-gradient(135deg, $success, #73d13d);
}

.status-card.status-cancelled {
  background: linear-gradient(135deg, $error, #ff7875);
}

.status-header {
  display: flex;
  align-items: center;
}

.status-icon {
  font-size: 64rpx;
  margin-right: 24rpx;
}

.status-info {
  flex: 1;
}

.status-title {
  font-size: $font-xl;
  font-weight: 600;
  display: block;
  margin-bottom: 8rpx;
}

.status-desc {
  font-size: $font-sm;
  opacity: 0.9;
}

.eta-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 24rpx;
  padding-top: 24rpx;
  border-top: 1rpx solid rgba(255, 255, 255, 0.2);
}

.eta-label {
  font-size: $font-sm;
  opacity: 0.9;
}

.eta-time {
  font-size: $font-xl;
  font-weight: 600;
}

/* 配送员卡片 */
.courier-card {
  background: $bg-primary;
  border-radius: $radius-lg;
  padding: 24rpx;
  margin-bottom: 20rpx;
}

.section-title {
  font-size: $font-md;
  font-weight: 500;
  color: $text-primary;
  display: block;
  margin-bottom: 20rpx;
}

.courier-info {
  display: flex;
  align-items: center;
}

.courier-avatar {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  background: $bg-secondary;
  margin-right: 20rpx;
}

.courier-detail {
  flex: 1;
}

.courier-name {
  font-size: $font-lg;
  font-weight: 500;
  color: $text-primary;
  display: block;
  margin-bottom: 8rpx;
}

.courier-meta {
  display: flex;
  align-items: center;
}

.courier-rating {
  font-size: $font-sm;
  color: $secondary;
  margin-right: 16rpx;
}

.courier-orders {
  font-size: $font-sm;
  color: $text-tertiary;
}

.contact-btn {
  display: flex;
  align-items: center;
  background: #e6f7ff;
  padding: 16rpx 24rpx;
  border-radius: $radius-full;
  border: none;
}

.contact-icon {
  font-size: 28rpx;
  margin-right: 8rpx;
}

.contact-text {
  font-size: $font-sm;
  color: $primary;
}

/* 时间线卡片 */
.timeline-card {
  background: $bg-primary;
  border-radius: $radius-lg;
  padding: 24rpx;
  margin-bottom: 20rpx;
}

.timeline {
  margin-top: 20rpx;
}

.timeline-item {
  display: flex;
  margin-bottom: 32rpx;
}

.timeline-item:last-child {
  margin-bottom: 0;
}

.timeline-left {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-right: 20rpx;
}

.timeline-dot {
  width: 48rpx;
  height: 48rpx;
  border-radius: 50%;
  background: $bg-secondary;
  display: flex;
  align-items: center;
  justify-content: center;
}

.timeline-item.active .timeline-dot {
  background: $primary;
}

.timeline-item.current .timeline-dot {
  background: $primary;
  box-shadow: 0 0 0 8rpx rgba(24, 144, 255, 0.2);
}

.dot-icon {
  font-size: 24rpx;
}

.timeline-line {
  width: 2rpx;
  flex: 1;
  background: $border-primary;
  margin-top: 8rpx;
  min-height: 40rpx;
}

.timeline-item.active .timeline-line {
  background: $primary;
}

.timeline-content {
  flex: 1;
  padding-top: 8rpx;
}

.step-title {
  font-size: $font-md;
  color: $text-tertiary;
  display: block;
}

.timeline-item.active .step-title {
  color: $text-primary;
  font-weight: 500;
}

.step-time {
  font-size: $font-sm;
  color: $text-tertiary;
  display: block;
  margin-top: 4rpx;
}

/* 订单信息卡片 */
.order-info-card {
  background: $bg-primary;
  border-radius: $radius-lg;
  padding: 24rpx;
  margin-bottom: 20rpx;
}

.info-row {
  display: flex;
  justify-content: space-between;
  padding: 12rpx 0;
}

.info-label {
  font-size: $font-sm;
  color: $text-tertiary;
}

.info-value {
  font-size: $font-sm;
  color: $text-primary;
  text-align: right;
  flex: 1;
  margin-left: 20rpx;
}

/* 底部操作 */
.actions-section {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: $bg-primary;
  padding: 24rpx;
  box-shadow: 0 -4rpx 16rpx rgba(0, 0, 0, 0.08);
}

.refresh-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  background: $bg-secondary;
  color: $text-primary;
  font-size: $font-md;
  padding: 24rpx 0;
  border-radius: $radius-full;
  border: none;
}

.refresh-icon {
  margin-right: 12rpx;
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
}
</style>