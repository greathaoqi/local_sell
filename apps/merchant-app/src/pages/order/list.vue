<template>
  <view class="container">
    <view class="tabs">
      <text :class="{ active: tab === 'pending' }" @click="tab = 'pending'">待处理({{ pendingCount }})</text>
      <text :class="{ active: tab === 'processing' }" @click="tab = 'processing'">进行中</text>
      <text :class="{ active: tab === 'completed' }" @click="tab = 'completed'">已完成</text>
    </view>

    <scroll-view
      scroll-y
      class="order-list"
      @scrolltolower="onScrollToLower"
    >
      <view v-if="filteredOrders.length === 0 && !loadingMore" class="empty">
        <text>暂无订单</text>
      </view>

      <view v-for="o in displayedOrders" :key="o.id" class="order-item" @click="viewOrder(o.id)">
        <view class="order-header">
          <text class="order-no">#{{ o.orderNo }}</text>
          <text class="order-time">{{ o.time }}</text>
        </view>
        <view class="order-content">
          <text class="customer">{{ o.customerName }}</text>
          <text class="items">{{ o.itemsCount }}件商品</text>
        </view>
        <view class="order-footer">
          <text class="amount">¥{{ o.amount }}</text>
          <button v-if="o.status === 'pending'" class="accept-btn" @click.stop="acceptOrder(o.id)">接单</button>
        </view>
      </view>

      <!-- 加载中 -->
      <view v-if="loadingMore" class="loading-more">
        <text>加载中...</text>
      </view>

      <!-- 没有更多 -->
      <view v-if="!hasMore && filteredOrders.length > 0" class="no-more">
        <text>没有更多了</text>
      </view>
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { wsService } from '@/utils/websocket'
import { playNotificationSound, preloadNotificationSound } from '@/utils/audio'

const tab = ref('pending')
const orders = ref<any[]>([])

// Pagination state
const pageSize = 20
const currentPage = ref(1)
const hasMore = ref(true)
const loadingMore = ref(false)

const pendingCount = computed(() => orders.value.filter(o => o.status === 'pending').length)
const filteredOrders = computed(() => orders.value.filter(o => o.status === tab.value))

// Paginated display - client-side slicing
const displayedOrders = computed(() => {
  return filteredOrders.value.slice(0, currentPage.value * pageSize)
})

// Check if there's more to load
const checkHasMore = () => {
  hasMore.value = displayedOrders.value.length < filteredOrders.value.length
}

// Reset pagination when tab changes
watch(tab, () => {
  currentPage.value = 1
  checkHasMore()
})

// Handler for new order notifications
const handleNewOrder = (data: any) => {
  // Play notification sound + vibration
  playNotificationSound()

  // Show toast notification
  uni.showToast({
    title: '新订单来了！',
    icon: 'none',
    duration: 3000
  })

  // Add new order to the list
  const newOrder = {
    id: data.orderId || Date.now().toString(),
    orderNo: data.orderNo || `NEW-${Date.now()}`,
    customerName: data.customerName || '顾客',
    itemsCount: data.itemsCount || 0,
    amount: data.amount || 0,
    status: 'pending',
    time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
  }
  orders.value.unshift(newOrder)

  // Switch to pending tab to show new order
  tab.value = 'pending'
}

// Handler for order status updates
const handleOrderStatus = (data: any) => {
  const order = orders.value.find(o => o.id === data.orderId)
  if (order) {
    order.status = data.status
  }
}

onMounted(async () => {
  // Preload notification sound for faster playback
  preloadNotificationSound()

  orders.value = [
    { id: '1', orderNo: '20240501001', customerName: '张先生', itemsCount: 3, amount: 58.00, status: 'pending', time: '10:30' },
    { id: '2', orderNo: '20240501002', customerName: '李女士', itemsCount: 2, amount: 35.00, status: 'pending', time: '10:45' },
    { id: '3', orderNo: '20240501003', customerName: '王先生', itemsCount: 1, amount: 18.00, status: 'processing', time: '09:20' },
    { id: '4', orderNo: '20240501004', customerName: '赵女士', itemsCount: 5, amount: 88.00, status: 'completed', time: '08:00' },
  ]

  // Initialize hasMore check
  checkHasMore()

  // Get merchant ID from storage and connect WebSocket
  const merchantId = uni.getStorageSync('merchantId') || 'demo-merchant'
  try {
    await wsService.connect()
    wsService.joinMerchant(merchantId)

    // Listen for new orders
    wsService.onNewOrder(handleNewOrder)
    wsService.onOrderStatus(handleOrderStatus)
  } catch (e) {
    console.error('WebSocket connection failed:', e)
  }
})

onUnmounted(() => {
  const merchantId = uni.getStorageSync('merchantId') || 'demo-merchant'
  wsService.leaveMerchant(merchantId)
  wsService.off('new-order', handleNewOrder)
  wsService.off('order-status', handleOrderStatus)
})

function acceptOrder(id: string) {
  const order = orders.value.find(o => o.id === id)
  if (order) {
    order.status = 'processing'
    uni.showToast({ title: '已接单', icon: 'success' })
  }
}

function viewOrder(id: string) {
  uni.showToast({ title: '订单详情功能开发中', icon: 'none' })
}

function onScrollToLower() {
  if (loadingMore.value || !hasMore.value) return
  loadingMore.value = true
  // Simulate async loading
  setTimeout(() => {
    currentPage.value++
    checkHasMore()
    loadingMore.value = false
  }, 300)
}
</script>

<style scoped>
.container {
  min-height: 100vh;
  background: #f5f5f5;
}

.tabs {
  display: flex;
  background: #fff;
  padding: 20rpx;
}

.tabs text {
  flex: 1;
  text-align: center;
  font-size: 28rpx;
  color: #666;
  padding: 16rpx 0;
}

.tabs text.active {
  color: #1890ff;
  font-weight: bold;
  border-bottom: 4rpx solid #1890ff;
}

.order-list {
  padding: 20rpx;
}

.empty {
  text-align: center;
  padding: 100rpx 0;
  color: #999;
}

.order-item {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 16rpx;
}

.order-header {
  display: flex;
  justify-content: space-between;
  border-bottom: 1rpx solid #f0f0f0;
  padding-bottom: 16rpx;
}

.order-no {
  font-size: 28rpx;
  font-weight: bold;
}

.order-time {
  font-size: 24rpx;
  color: #999;
}

.order-content {
  padding: 20rpx 0;
}

.customer {
  font-size: 26rpx;
  display: block;
}

.items {
  font-size: 24rpx;
  color: #666;
  margin-top: 8rpx;
  display: block;
}

.order-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.amount {
  font-size: 32rpx;
  color: #ff9500;
  font-weight: bold;
}

.accept-btn {
  background: #1890ff;
  color: #fff;
  font-size: 24rpx;
  padding: 12rpx 32rpx;
  border-radius: 8rpx;
}

.loading-more {
  text-align: center;
  padding: 30rpx;
  color: #999;
  font-size: 26rpx;
}

.no-more {
  text-align: center;
  padding: 30rpx;
  color: #ccc;
  font-size: 24rpx;
}
</style>