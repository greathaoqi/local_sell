<template>
  <view class="container">
    <!-- 用户信息 -->
    <view class="user-header">
      <image :src="userInfo.avatar || '/static/default-avatar.png'" class="avatar" />
      <view class="user-info">
        <text class="nickname">{{ userInfo.nickname || '未登录' }}</text>
        <text class="phone">{{ userInfo.phone || '点击登录' }}</text>
      </view>
    </view>

    <!-- 订单入口 -->
    <view class="order-entry">
      <view class="order-header">
        <text class="order-title">我的订单</text>
        <text class="order-more" @click="goOrders">全部订单 ></text>
      </view>
      <view class="order-tabs">
        <view class="order-tab" @click="goOrders('pending')">
          <text class="tab-icon">💳</text>
          <text class="tab-text">待付款</text>
          <text v-if="orderCounts.pending > 0" class="tab-badge">{{ orderCounts.pending }}</text>
        </view>
        <view class="order-tab" @click="goOrders('delivering')">
          <text class="tab-icon">🛵</text>
          <text class="tab-text">配送中</text>
          <text v-if="orderCounts.delivering > 0" class="tab-badge">{{ orderCounts.delivering }}</text>
        </view>
        <view class="order-tab" @click="goOrders('completed')">
          <text class="tab-icon">✅</text>
          <text class="tab-text">已完成</text>
        </view>
        <view class="order-tab" @click="goOrders('review')">
          <text class="tab-icon">⭐</text>
          <text class="tab-text">待评价</text>
          <text v-if="orderCounts.review > 0" class="tab-badge">{{ orderCounts.review }}</text>
        </view>
      </view>
    </view>

    <!-- 功能入口 -->
    <view class="menu-list">
      <view class="menu-item" @click="goAddress">
        <text class="menu-icon">📍</text>
        <text class="menu-text">收货地址</text>
        <text class="menu-arrow">></text>
      </view>
      <view class="menu-item" @click="goCoupons">
        <text class="menu-icon">🎫</text>
        <text class="menu-text">优惠券</text>
        <text class="menu-arrow">></text>
      </view>
      <view class="menu-item" @click="goFavorites">
        <text class="menu-icon">❤️</text>
        <text class="menu-text">我的收藏</text>
        <text class="menu-arrow">></text>
      </view>
      <view class="menu-item" @click="goHelp">
        <text class="menu-icon">❓</text>
        <text class="menu-text">帮助与反馈</text>
        <text class="menu-arrow">></text>
      </view>
    </view>

    <view class="menu-list">
      <view class="menu-item" @click="goSettings">
        <text class="menu-icon">⚙️</text>
        <text class="menu-text">设置</text>
        <text class="menu-arrow">></text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const userInfo = ref({
  avatar: '',
  nickname: '',
  phone: '',
})

const orderCounts = ref({
  pending: 0,
  delivering: 0,
  review: 0,
})

onMounted(async () => {
  // TODO: 获取用户信息
})

function goOrders(status?: string) {
  uni.navigateTo({ url: `/pages/order/list${status ? `?status=${status}` : ''}` })
}

function goAddress() {
  uni.navigateTo({ url: '/pages/user/address' })
}

function goCoupons() {
  uni.showToast({ title: '功能开发中', icon: 'none' })
}

function goFavorites() {
  uni.showToast({ title: '功能开发中', icon: 'none' })
}

function goHelp() {
  uni.showToast({ title: '功能开发中', icon: 'none' })
}

function goSettings() {
  uni.showToast({ title: '功能开发中', icon: 'none' })
}
</script>

<style scoped>
.container {
  min-height: 100vh;
  background: #f5f5f5;
}

.user-header {
  display: flex;
  align-items: center;
  padding: 40rpx 30rpx;
  background: linear-gradient(135deg, #1890ff, #722ed1);
}

.avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  border: 4rpx solid #fff;
}

.user-info {
  margin-left: 30rpx;
  color: #fff;
}

.nickname {
  font-size: 36rpx;
  font-weight: bold;
  display: block;
}

.phone {
  font-size: 26rpx;
  opacity: 0.8;
  display: block;
  margin-top: 10rpx;
}

.order-entry {
  background: #fff;
  border-radius: 16rpx;
  margin: 20rpx;
  padding: 30rpx;
}

.order-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20rpx;
}

.order-title {
  font-size: 30rpx;
  font-weight: bold;
}

.order-more {
  font-size: 26rpx;
  color: #999;
}

.order-tabs {
  display: flex;
  justify-content: space-around;
}

.order-tab {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
}

.tab-icon {
  font-size: 48rpx;
  margin-bottom: 10rpx;
}

.tab-text {
  font-size: 24rpx;
  color: #666;
}

.tab-badge {
  position: absolute;
  top: -10rpx;
  right: -20rpx;
  background: #ff4d4f;
  color: #fff;
  font-size: 20rpx;
  padding: 4rpx 12rpx;
  border-radius: 20rpx;
  min-width: 30rpx;
  text-align: center;
}

.menu-list {
  background: #fff;
  margin: 20rpx;
  border-radius: 16rpx;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 30rpx;
  border-bottom: 1px solid #f5f5f5;
}

.menu-item:last-child {
  border-bottom: none;
}

.menu-icon {
  font-size: 40rpx;
  margin-right: 20rpx;
}

.menu-text {
  flex: 1;
  font-size: 28rpx;
}

.menu-arrow {
  color: #999;
}
</style>
