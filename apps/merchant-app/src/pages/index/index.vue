<template>
  <view class="container">
    <!-- 店铺状态 -->
    <view class="shop-status" @click="toggleStatus">
      <view class="status-info">
        <text class="shop-name">{{ shop?.name || '未设置店铺' }}</text>
        <text class="status-text" :class="{ open: isOpen }">
          {{ isOpen ? '营业中' : '休息中' }}
        </text>
      </view>
      <switch :checked="isOpen" @change="onStatusChange" />
    </view>

    <!-- 今日数据 -->
    <view class="stats-card">
      <text class="stats-title">今日数据</text>
      <view class="stats-grid">
        <view class="stat-item">
          <text class="stat-value">{{ todayOrders }}</text>
          <text class="stat-label">订单数</text>
        </view>
        <view class="stat-item">
          <text class="stat-value">{{ todayRevenue }}</text>
          <text class="stat-label">营业额</text>
        </view>
        <view class="stat-item">
          <text class="stat-value">{{ pendingOrders }}</text>
          <text class="stat-label">待处理</text>
        </view>
      </view>
    </view>

    <!-- 快捷入口 -->
    <view class="quick-actions">
      <view class="action-item" @click="goProducts">
        <text class="action-icon">📦</text>
        <text class="action-text">商品管理</text>
      </view>
      <view class="action-item" @click="goOrders">
        <text class="action-icon">📋</text>
        <text class="action-text">订单管理</text>
      </view>
      <view class="action-item" @click="goShop">
        <text class="action-icon">🏪</text>
        <text class="action-text">店铺设置</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const shop = ref<any>(null)
const isOpen = ref(true)
const todayOrders = ref(0)
const todayRevenue = ref('0.00')
const pendingOrders = ref(0)

onMounted(async () => {
  // TODO: 获取店铺信息和数据
  shop.value = { name: '我的店铺' }
})

function toggleStatus() {
  isOpen.value = !isOpen.value
}

function onStatusChange(e: any) {
  isOpen.value = e.detail.value
}

function goProducts() {
  uni.navigateTo({ url: '/pages/shop/products' })
}

function goOrders() {
  uni.navigateTo({ url: '/pages/order/list' })
}

function goShop() {
  // TODO: 店铺设置页面
}
</script>

<style scoped>
.container {
  padding: 20rpx;
}

.shop-status {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
}

.shop-name {
  font-size: 32rpx;
  font-weight: bold;
  display: block;
}

.status-text {
  font-size: 24rpx;
  color: #999;
  margin-top: 10rpx;
}

.status-text.open {
  color: #52c41a;
}

.stats-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
}

.stats-title {
  font-size: 28rpx;
  font-weight: bold;
  display: block;
  margin-bottom: 20rpx;
}

.stats-grid {
  display: flex;
  justify-content: space-around;
}

.stat-item {
  text-align: center;
}

.stat-value {
  font-size: 40rpx;
  font-weight: bold;
  color: #333;
  display: block;
}

.stat-label {
  font-size: 24rpx;
  color: #999;
  margin-top: 10rpx;
}

.quick-actions {
  display: flex;
  justify-content: space-around;
  background: #fff;
  border-radius: 16rpx;
  padding: 40rpx 0;
}

.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.action-icon {
  font-size: 48rpx;
  margin-bottom: 10rpx;
}

.action-text {
  font-size: 24rpx;
  color: #333;
}
</style>
