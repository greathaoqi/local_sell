<template>
  <view class="page">
    <!-- 订单状态Tab -->
    <scroll-view class="status-tabs" scroll-x>
      <view
        v-for="tab in statusTabs"
        :key="tab.value"
        class="tab-item"
        :class="{ active: activeStatus === tab.value }"
        @click="activeStatus = tab.value"
      >
        <text>{{ tab.label }}</text>
        <view v-if="getCountByStatus(tab.value) > 0" class="tab-badge">
          {{ getCountByStatus(tab.value) }}
        </view>
      </view>
    </scroll-view>

    <!-- 订单列表 -->
    <scroll-view class="order-list" scroll-y @scrolltolower="loadMore">
      <!-- 骨架屏 -->
      <view v-if="loading" class="skeleton-wrap">
        <view v-for="i in 3" :key="i" class="skeleton-order">
          <view class="skeleton-header" />
          <view class="skeleton-content">
            <view class="skeleton-item" />
            <view class="skeleton-item" style="width: 60%;" />
          </view>
        </view>
      </view>

      <!-- 订单卡片 -->
      <view v-else>
        <view
          v-for="order in filteredOrders"
          :key="order.id"
          class="order-card"
          @click="goDetail(order.id)"
        >
          <!-- 卡片头部 -->
          <view class="card-header">
            <view class="merchant-info">
              <image :src="order.merchant_logo" class="merchant-logo" />
              <text class="merchant-name">{{ order.merchant_name }}</text>
              <text class="order-arrow">›</text>
            </view>
            <view class="order-status" :class="getStatusClass(order.status)">
              <text class="status-icon">{{ getStatusIcon(order.status) }}</text>
              <text class="status-text">{{ getStatusText(order.status) }}</text>
            </view>
          </view>

          <!-- 商品列表 -->
          <view class="card-content">
            <view class="products-preview">
              <image
                v-for="(item, idx) in order.items.slice(0, 3)"
                :key="idx"
                :src="item.image"
                class="product-thumb"
              />
              <view v-if="order.items.length > 3" class="more-items">
                +{{ order.items.length - 3 }}
              </view>
            </view>
            <view class="order-summary">
              <text class="summary-text">{{ getOrderSummary(order.items) }}</text>
              <text class="summary-count">共{{ order.items.length }}件</text>
            </view>
          </view>

          <!-- 卡片底部 -->
          <view class="card-footer">
            <view class="order-time">
              <text class="time-icon">🕐</text>
              <text class="time-text">{{ formatTime(order.created_at) }}</text>
            </view>
            <view class="order-amount">
              <text class="amount-label">实付</text>
              <text class="amount-value">¥{{ order.total_amount }}</text>
            </view>
          </view>

          <!-- 操作按钮 -->
          <view class="card-actions">
            <view
              v-if="order.status === 'pending'"
              class="action-btn primary"
              @click.stop="payOrder(order.id)"
            >
              去支付
            </view>
            <view
              v-if="order.status === 'delivering'"
              class="action-btn primary"
              @click.stop="trackOrder(order.id)"
            >
              查看配送
            </view>
            <view
              v-if="order.status === 'completed' && !order.reviewed"
              class="action-btn primary"
              @click.stop="reviewOrder(order.id)"
            >
              去评价
            </view>
            <view
              v-if="['completed', 'cancelled'].includes(order.status)"
              class="action-btn secondary"
              @click.stop="reorder(order)"
            >
              再来一单
            </view>
            <view
              v-if="order.status === 'pending'"
              class="action-btn secondary"
              @click.stop="cancelOrder(order.id)"
            >
              取消
            </view>
          </view>

          <!-- 配送进度条 -->
          <view v-if="order.status === 'delivering'" class="delivery-progress">
            <view class="progress-bar">
              <view class="progress-fill" :style="{ width: order.progress + '%' }" />
            </view>
            <text class="progress-text">预计 {{ order.eta }} 分钟送达</text>
          </view>
        </view>

        <!-- 空状态 -->
        <EmptyState
          v-if="filteredOrders.length === 0"
          type="order"
          :text="activeStatus ? '暂无此类订单' : '暂无订单'"
          buttonText="去逛逛"
          @action="goHome"
        />
      </view>
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import EmptyState from '@/components/common/EmptyState.vue'

const statusTabs = [
  { label: '全部', value: '' },
  { label: '待付款', value: 'pending' },
  { label: '配送中', value: 'delivering' },
  { label: '已完成', value: 'completed' },
  { label: '待评价', value: 'review' },
]

const activeStatus = ref('')
const loading = ref(true)
const orders = ref<any[]>([])

const filteredOrders = computed(() => {
  if (!activeStatus.value) return orders.value
  if (activeStatus.value === 'review') {
    return orders.value.filter(o => o.status === 'completed' && !o.reviewed)
  }
  return orders.value.filter(o => o.status === activeStatus.value)
})

onMounted(async () => {
  await loadOrders()
})

async function loadOrders() {
  loading.value = true
  orders.value = [
    {
      id: '1',
      merchant_name: '肯德基(西湖店)',
      merchant_logo: '',
      status: 'completed',
      total_amount: 45,
      created_at: '2024-04-30 12:00:00',
      reviewed: true,
      items: [
        { name: '香辣鸡腿堡', image: '', price: 18, quantity: 1 },
        { name: '薯条(中)', image: '', price: 10, quantity: 1 },
        { name: '可乐(中)', image: '', price: 8, quantity: 1 },
      ],
    },
    {
      id: '2',
      merchant_name: '瑞幸咖啡(文三路店)',
      merchant_logo: '',
      status: 'delivering',
      total_amount: 25,
      created_at: '2024-04-30 12:30:00',
      progress: 60,
      eta: 8,
      items: [
        { name: '拿铁(大)', image: '', price: 18, quantity: 1 },
        { name: '小饼干', image: '', price: 7, quantity: 1 },
      ],
    },
    {
      id: '3',
      merchant_name: '杭州小笼包',
      merchant_logo: '',
      status: 'pending',
      total_amount: 32,
      created_at: '2024-04-30 13:00:00',
      items: [
        { name: '鲜肉小笼包', image: '', price: 16, quantity: 2 },
      ],
    },
    {
      id: '4',
      merchant_name: '盒马鲜生',
      merchant_logo: '',
      status: 'completed',
      total_amount: 88,
      created_at: '2024-04-29 18:00:00',
      reviewed: false,
      items: [
        { name: '进口车厘子', image: '', price: 58, quantity: 1 },
        { name: '有机蔬菜', image: '', price: 30, quantity: 1 },
      ],
    },
  ]
  loading.value = false
}

function getCountByStatus(status: string): number {
  if (!status) return 0
  if (status === 'review') {
    return orders.value.filter(o => o.status === 'completed' && !o.reviewed).length
  }
  return orders.value.filter(o => o.status === status).length
}

function getStatusClass(status: string): string {
  const classes: Record<string, string> = {
    pending: 'status-pending',
    paid: 'status-paid',
    accepted: 'status-accepted',
    preparing: 'status-preparing',
    delivering: 'status-delivering',
    completed: 'status-completed',
    cancelled: 'status-cancelled',
  }
  return classes[status] || ''
}

function getStatusIcon(status: string): string {
  const icons: Record<string, string> = {
    pending: '💳',
    paid: '✅',
    accepted: '📝',
    preparing: '👨‍🍳',
    delivering: '🛵',
    completed: '⭐',
    cancelled: '❌',
  }
  return icons[status] || '📦'
}

function getStatusText(status: string): string {
  const texts: Record<string, string> = {
    pending: '待支付',
    paid: '已支付',
    accepted: '已接单',
    preparing: '制作中',
    delivering: '配送中',
    completed: '已完成',
    cancelled: '已取消',
  }
  return texts[status] || status
}

function getOrderSummary(items: any[]): string {
  const names = items.slice(0, 2).map(i => i.name)
  return names.join('、') + (items.length > 2 ? '...' : '')
}

function formatTime(time: string): string {
  const date = new Date(time)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (days > 0) return `${days}天前`
  if (hours > 0) return `${hours}小时前`
  return `${minutes}分钟前`
}

function goDetail(id: string) {
  uni.navigateTo({ url: `/pages/order/detail?id=${id}` })
}

function payOrder(id: string) {
  uni.navigateTo({ url: `/pages/order/pay?id=${id}` })
}

function trackOrder(id: string) {
  uni.navigateTo({ url: `/pages/order/track?id=${id}` })
}

function reviewOrder(id: string) {
  uni.navigateTo({ url: `/pages/order/review?id=${id}` })
}

function cancelOrder(id: string) {
  uni.showModal({
    title: '确认取消',
    content: '确定要取消这个订单吗？',
    success: (res) => {
      if (res.confirm) {
        const order = orders.value.find(o => o.id === id)
        if (order) order.status = 'cancelled'
      }
    }
  })
}

function reorder(order: any) {
  uni.showToast({ title: '已加入购物车', icon: 'success' })
}

function goHome() {
  uni.switchTab({ url: '/pages/index/index' })
}

function loadMore() {
  // TODO: 加载更多订单
}
</script>

<style scoped>
@import '@/styles/variables.scss';

.page {
  min-height: 100vh;
  background: $bg-secondary;
  display: flex;
  flex-direction: column;
}

/* 状态Tab */
.status-tabs {
  white-space: nowrap;
  background: $bg-primary;
  padding: 16rpx 0;
}

.tab-item {
  display: inline-flex;
  align-items: center;
  padding: 16rpx 32rpx;
  margin: 0 8rpx;
  font-size: 28rpx;
  color: $text-secondary;
  position: relative;
}

.tab-item.active {
  color: $primary;
  font-weight: 500;
}

.tab-item.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 40rpx;
  height: 4rpx;
  background: $primary;
  border-radius: 2rpx;
}

.tab-badge {
  background: $error;
  color: #fff;
  font-size: 20rpx;
  padding: 2rpx 8rpx;
  border-radius: 20rpx;
  margin-left: 8rpx;
  min-width: 28rpx;
  text-align: center;
}

/* 订单列表 */
.order-list {
  flex: 1;
  padding: 20rpx;
}

/* 骨架屏 */
.skeleton-order {
  background: #fff;
  border-radius: $radius-lg;
  padding: 24rpx;
  margin-bottom: 20rpx;
}

.skeleton-header {
  height: 32rpx;
  width: 200rpx;
  background: $bg-secondary;
  border-radius: 8rpx;
  margin-bottom: 20rpx;
}

.skeleton-content {
  padding: 10rpx 0;
}

.skeleton-item {
  height: 24rpx;
  width: 100%;
  background: $bg-secondary;
  border-radius: 8rpx;
  margin-bottom: 10rpx;
}

/* 订单卡片 */
.order-card {
  background: $bg-primary;
  border-radius: $radius-lg;
  padding: 24rpx;
  margin-bottom: 20rpx;
  box-shadow: $shadow-sm;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 20rpx;
  border-bottom: 1rpx solid $border-primary;
}

.merchant-info {
  display: flex;
  align-items: center;
}

.merchant-logo {
  width: 48rpx;
  height: 48rpx;
  border-radius: $radius-sm;
  background: $bg-secondary;
}

.merchant-name {
  font-size: 28rpx;
  font-weight: 500;
  margin-left: 12rpx;
}

.order-arrow {
  color: $text-tertiary;
  margin-left: 8rpx;
}

.order-status {
  display: flex;
  align-items: center;
  padding: 8rpx 16rpx;
  border-radius: $radius-full;
  font-size: 24rpx;
}

.status-pending {
  background: #fff7e6;
  color: #d48806;
}

.status-delivering {
  background: #e6f7ff;
  color: $primary;
}

.status-completed {
  background: #f6ffed;
  color: $success;
}

.status-cancelled {
  background: #fff1f0;
  color: $error;
}

.status-icon {
  margin-right: 6rpx;
}

.card-content {
  padding: 20rpx 0;
}

.products-preview {
  display: flex;
  gap: 12rpx;
  margin-bottom: 16rpx;
}

.product-thumb {
  width: 100rpx;
  height: 100rpx;
  border-radius: $radius-sm;
  background: $bg-secondary;
}

.more-items {
  width: 100rpx;
  height: 100rpx;
  border-radius: $radius-sm;
  background: $bg-secondary;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24rpx;
  color: $text-tertiary;
}

.order-summary {
  display: flex;
  justify-content: space-between;
}

.summary-text {
  font-size: 26rpx;
  color: $text-secondary;
}

.summary-count {
  font-size: 24rpx;
  color: $text-tertiary;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16rpx 0;
  border-top: 1rpx solid $border-primary;
}

.order-time {
  display: flex;
  align-items: center;
  font-size: 24rpx;
  color: $text-tertiary;
}

.time-icon {
  margin-right: 6rpx;
}

.order-amount {
  display: flex;
  align-items: baseline;
}

.amount-label {
  font-size: 24rpx;
  color: $text-tertiary;
  margin-right: 6rpx;
}

.amount-value {
  font-size: 32rpx;
  font-weight: 600;
  color: $error;
}

.card-actions {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  padding-top: 20rpx;
}

.action-btn {
  padding: 12rpx 32rpx;
  border-radius: $radius-full;
  font-size: 26rpx;
}

.action-btn.primary {
  background: $primary;
  color: #fff;
}

.action-btn.secondary {
  background: $bg-primary;
  color: $primary;
  border: 1rpx solid $primary;
}

.delivery-progress {
  padding-top: 20rpx;
}

.progress-bar {
  height: 8rpx;
  background: $bg-secondary;
  border-radius: 4rpx;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: $primary;
  border-radius: 4rpx;
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 24rpx;
  color: $primary;
  margin-top: 10rpx;
  display: block;
}
</style>