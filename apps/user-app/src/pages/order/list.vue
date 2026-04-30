<template>
  <view class="container">
    <view class="order-tabs">
      <view
        v-for="tab in tabs"
        :key="tab.value"
        class="tab-item"
        :class="{ active: activeTab === tab.value }"
        @click="activeTab = tab.value"
      >
        {{ tab.label }}
      </view>
    </view>

    <scroll-view scroll-y class="order-list">
      <view v-for="order in filteredOrders" :key="order.id" class="order-card" @click="goDetail(order.id)">
        <view class="order-header">
          <text class="merchant-name">{{ order.merchant_name }}</text>
          <text class="order-status" :class="order.status">{{ getStatusText(order.status) }}</text>
        </view>

        <view class="order-items">
          <view v-for="item in order.items" :key="item.id" class="order-item">
            <image :src="item.image" class="item-image" />
            <view class="item-info">
              <text class="item-name">{{ item.name }}</text>
              <text class="item-quantity">x{{ item.quantity }}</text>
            </view>
            <text class="item-price">¥{{ item.price }}</text>
          </view>
        </view>

        <view class="order-footer">
          <text class="order-total">共{{ order.items.length }}件 实付¥{{ order.total_amount }}</text>
          <view class="order-actions">
            <text v-if="order.status === 'pending'" class="action-btn" @click.stop="payOrder(order.id)">去支付</text>
            <text v-if="order.status === 'completed'" class="action-btn" @click.stop="reviewOrder(order.id)">评价</text>
            <text class="action-btn outline" @click.stop="reorder(order.id)">再来一单</text>
          </view>
        </view>
      </view>

      <view v-if="filteredOrders.length === 0" class="empty">
        暂无订单
      </view>
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

const tabs = [
  { label: '全部', value: '' },
  { label: '待付款', value: 'pending' },
  { label: '配送中', value: 'delivering' },
  { label: '已完成', value: 'completed' },
]

const activeTab = ref('')
const orders = ref<any[]>([])

const filteredOrders = computed(() => {
  if (!activeTab.value) return orders.value
  return orders.value.filter(o => o.status === activeTab.value)
})

onMounted(async () => {
  await loadOrders()
})

async function loadOrders() {
  // TODO: 调用API
  orders.value = [
    {
      id: '1',
      merchant_name: '肯德基(西湖店)',
      status: 'completed',
      total_amount: 45,
      items: [
        { id: '1', name: '香辣鸡腿堡', image: '', price: 18, quantity: 1 },
        { id: '2', name: '薯条(中)', image: '', price: 10, quantity: 1 },
        { id: '3', name: '可乐(中)', image: '', price: 8, quantity: 1 },
      ],
    },
    {
      id: '2',
      merchant_name: '瑞幸咖啡(文三路店)',
      status: 'delivering',
      total_amount: 25,
      items: [
        { id: 'p1', name: '拿铁(大)', image: '', price: 18, quantity: 1 },
        { id: 'p2', name: '小饼干', image: '', price: 7, quantity: 1 },
      ],
    },
    {
      id: '3',
      merchant_name: '瑞幸咖啡(文三路店)',
      status: 'pending',
      total_amount: 45,
      items: [
        { id: 'p1', name: '拿铁(大)', image: '', price: 18, quantity: 2 },
        { id: 'p2', name: '小饼干', image: '', price: 9, quantity: 1 },
      ],
    },
  ]
}

function getStatusText(status: string): string {
  const map: Record<string, string> = {
    pending: '待支付',
    paid: '已支付',
    accepted: '已接单',
    preparing: '制作中',
    delivering: '配送中',
    completed: '已完成',
    cancelled: '已取消',
  }
  return map[status] || status
}

function goDetail(id: string) {
  uni.navigateTo({ url: `/pages/order/detail?id=${id}` })
}

function payOrder(id: string) {
  uni.navigateTo({ url: `/pages/order/pay?id=${id}` })
}

function reviewOrder(id: string) {
  uni.navigateTo({ url: `/pages/order/review?id=${id}` })
}

function reorder(id: string) {
  uni.showToast({ title: '已加入购物车' })
}
</script>

<style scoped>
.container {
  min-height: 100vh;
  background: #f5f5f5;
}

.order-tabs {
  display: flex;
  background: #fff;
  padding: 20rpx;
}

.tab-item {
  flex: 1;
  text-align: center;
  padding: 20rpx 0;
  font-size: 28rpx;
  color: #666;
  position: relative;
}

.tab-item.active {
  color: #1890ff;
  font-weight: bold;
}

.tab-item.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 40rpx;
  height: 4rpx;
  background: #1890ff;
  border-radius: 2rpx;
}

.order-list {
  padding: 20rpx;
  height: calc(100vh - 100rpx);
}

.order-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.merchant-name {
  font-size: 30rpx;
  font-weight: bold;
}

.order-status {
  font-size: 26rpx;
}

.order-status.completed {
  color: #52c41a;
}

.order-status.delivering {
  color: #1890ff;
}

.order-status.pending {
  color: #ff9500;
}

.order-item {
  display: flex;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1px solid #f5f5f5;
}

.item-image {
  width: 100rpx;
  height: 100rpx;
  border-radius: 12rpx;
  background: #f5f5f5;
}

.item-info {
  flex: 1;
  margin-left: 20rpx;
}

.item-name {
  font-size: 28rpx;
  display: block;
}

.item-quantity {
  font-size: 24rpx;
  color: #999;
  display: block;
  margin-top: 10rpx;
}

.item-price {
  font-size: 28rpx;
  font-weight: bold;
}

.order-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 20rpx;
  padding-top: 20rpx;
}

.order-total {
  font-size: 28rpx;
  color: #333;
}

.order-actions {
  display: flex;
  gap: 20rpx;
}

.action-btn {
  padding: 12rpx 30rpx;
  border-radius: 30rpx;
  font-size: 26rpx;
  background: #1890ff;
  color: #fff;
}

.action-btn.outline {
  background: #fff;
  color: #1890ff;
  border: 1px solid #1890ff;
}

.empty {
  text-align: center;
  padding: 100rpx 0;
  color: #999;
}
</style>
