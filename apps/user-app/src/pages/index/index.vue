<template>
  <view class="container">
    <!-- 搜索栏 -->
    <view class="search-bar">
      <view class="search-input" @click="goSearch">
        <text class="icon-search">🔍</text>
        <text class="placeholder">搜索商家、商品</text>
      </view>
      <view class="location" @click="chooseLocation">
        <text>{{ location }}</text>
        <text class="arrow">▼</text>
      </view>
    </view>

    <!-- 分类入口 -->
    <view class="categories">
      <view class="category-item" v-for="cat in categories" :key="cat.id" @click="goCategory(cat.id)">
        <image :src="cat.icon" class="category-icon" />
        <text class="category-name">{{ cat.name }}</text>
      </view>
    </view>

    <!-- 推荐商家 -->
    <view class="section">
      <view class="section-header">
        <text class="section-title">推荐商家</text>
        <text class="section-more" @click="goMerchantList">查看全部 ></text>
      </view>
      <view class="merchant-list">
        <view class="merchant-card" v-for="m in merchants" :key="m.id" @click="goMerchantDetail(m.id)">
          <image :src="m.logo || '/static/default-shop.png'" class="merchant-logo" />
          <view class="merchant-info">
            <text class="merchant-name">{{ m.name }}</text>
            <view class="merchant-meta">
              <text class="rating">⭐ {{ m.rating }}</text>
              <text class="sales">月售{{ m.sales }}单</text>
            </view>
            <text class="merchant-delivery">配送费¥{{ m.delivery_fee }} | {{ m.distance }}</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const location = ref('杭州市')
const categories = ref([
  { id: '1', name: '美食', icon: '/static/cat-food.png' },
  { id: '2', name: '超市', icon: '/static/cat-shop.png' },
  { id: '3', name: '生鲜', icon: '/static/cat-fresh.png' },
  { id: '4', name: '家政', icon: '/static/cat-home.png' },
  { id: '5', name: '更多', icon: '/static/cat-more.png' },
])
const merchants = ref<any[]>([])

onMounted(async () => {
  // TODO: 调用API获取商家列表
  merchants.value = [
    { id: '1', name: '肯德基(西湖店)', logo: '', rating: 4.8, sales: 1200, delivery_fee: 3, distance: '1.2km' },
    { id: '2', name: '瑞幸咖啡(文三路店)', logo: '', rating: 4.6, sales: 800, delivery_fee: 0, distance: '0.8km' },
  ]
})

function goSearch() {
  uni.navigateTo({ url: '/pages/merchant/list?search=1' })
}

function chooseLocation() {
  uni.chooseLocation({
    success: (res) => {
      location.value = res.name || '杭州市'
    }
  })
}

function goCategory(id: string) {
  uni.navigateTo({ url: `/pages/merchant/list?category=${id}` })
}

function goMerchantList() {
  uni.navigateTo({ url: '/pages/merchant/list' })
}

function goMerchantDetail(id: string) {
  uni.navigateTo({ url: `/pages/merchant/detail?id=${id}` })
}
</script>

<style scoped>
.container {
  padding: 20rpx;
}

.search-bar {
  display: flex;
  align-items: center;
  padding: 20rpx 0;
}

.search-input {
  flex: 1;
  display: flex;
  align-items: center;
  background: #fff;
  border-radius: 30rpx;
  padding: 16rpx 24rpx;
}

.search-input .placeholder {
  color: #999;
  margin-left: 10rpx;
}

.location {
  display: flex;
  align-items: center;
  margin-left: 20rpx;
  font-size: 28rpx;
}

.location .arrow {
  font-size: 20rpx;
  margin-left: 4rpx;
}

.categories {
  display: flex;
  justify-content: space-around;
  background: #fff;
  border-radius: 16rpx;
  padding: 30rpx 0;
  margin: 20rpx 0;
}

.category-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.category-icon {
  width: 80rpx;
  height: 80rpx;
  margin-bottom: 10rpx;
}

.category-name {
  font-size: 24rpx;
  color: #333;
}

.section {
  margin-top: 30rpx;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: bold;
}

.section-more {
  font-size: 24rpx;
  color: #666;
}

.merchant-card {
  display: flex;
  background: #fff;
  border-radius: 16rpx;
  padding: 20rpx;
  margin-bottom: 20rpx;
}

.merchant-logo {
  width: 140rpx;
  height: 140rpx;
  border-radius: 12rpx;
  background: #f5f5f5;
}

.merchant-info {
  flex: 1;
  margin-left: 20rpx;
}

.merchant-name {
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
}

.merchant-meta {
  display: flex;
  align-items: center;
  margin: 10rpx 0;
}

.rating {
  font-size: 24rpx;
  color: #ff9500;
  margin-right: 20rpx;
}

.sales {
  font-size: 24rpx;
  color: #999;
}

.merchant-delivery {
  font-size: 24rpx;
  color: #666;
}
</style>
