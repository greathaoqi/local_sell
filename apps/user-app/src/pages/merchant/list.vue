<template>
  <view class="container">
    <!-- 搜索栏 -->
    <view class="search-bar">
      <view class="search-input">
        <input v-model="keyword" placeholder="搜索商家" @confirm="onSearch" />
      </view>
    </view>

    <!-- 分类筛选 -->
    <scroll-view class="category-scroll" scroll-x>
      <view class="category-item" :class="{ active: !selectedCategory }" @click="selectCategory()">
        全部
      </view>
      <view
        v-for="cat in categories"
        :key="cat.id"
        class="category-item"
        :class="{ active: selectedCategory === cat.id }"
        @click="selectCategory(cat.id)"
      >
        {{ cat.name }}
      </view>
    </scroll-view>

    <!-- 商家列表 -->
    <view class="merchant-list">
      <view class="merchant-card" v-for="m in merchants" :key="m.id" @click="goDetail(m.id)">
        <image :src="m.logo || '/static/default-shop.png'" class="merchant-logo" />
        <view class="merchant-info">
          <text class="merchant-name">{{ m.name }}</text>
          <view class="merchant-meta">
            <text class="rating">⭐ {{ m.rating }}</text>
          </view>
          <text class="merchant-delivery">起送¥{{ m.min_order_amount }} | 配送费¥{{ m.delivery_fee }}</text>
          <text v-if="m.distance" class="merchant-distance">{{ m.distance }}km</text>
        </view>
      </view>

      <view v-if="merchants.length === 0" class="empty">
        暂无商家
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const categories = ref<any[]>([])
const merchants = ref<any[]>([])
const selectedCategory = ref('')
const keyword = ref('')

onMounted(async () => {
  await loadCategories()
  await loadMerchants()
})

async function loadCategories() {
  // TODO: 调用API
  categories.value = [
    { id: '1', name: '美食' },
    { id: '2', name: '超市' },
    { id: '3', name: '生鲜' },
    { id: '4', name: '家政' },
  ]
}

async function loadMerchants() {
  // TODO: 调用API
  merchants.value = [
    { id: '1', name: '肯德基(西湖店)', logo: '', rating: 4.8, min_order_amount: 20, delivery_fee: 3, distance: 1.2 },
    { id: '2', name: '瑞幸咖啡(文三路店)', logo: '', rating: 4.6, min_order_amount: 15, delivery_fee: 0, distance: 0.8 },
  ]
}

function selectCategory(id?: string) {
  selectedCategory.value = id || ''
  loadMerchants()
}

function onSearch() {
  loadMerchants()
}

function goDetail(id: string) {
  uni.navigateTo({ url: `/pages/merchant/detail?id=${id}` })
}
</script>

<style scoped>
.container {
  padding: 20rpx;
}

.search-bar {
  margin-bottom: 20rpx;
}

.search-input {
  background: #fff;
  border-radius: 30rpx;
  padding: 16rpx 24rpx;
}

.search-input input {
  width: 100%;
}

.category-scroll {
  white-space: nowrap;
  margin-bottom: 20rpx;
}

.category-item {
  display: inline-block;
  padding: 10rpx 30rpx;
  margin-right: 20rpx;
  background: #fff;
  border-radius: 30rpx;
  font-size: 26rpx;
}

.category-item.active {
  background: #1890ff;
  color: #fff;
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
  display: block;
}

.merchant-meta {
  margin: 10rpx 0;
}

.rating {
  font-size: 24rpx;
  color: #ff9500;
}

.merchant-delivery {
  font-size: 24rpx;
  color: #999;
  display: block;
}

.merchant-distance {
  font-size: 24rpx;
  color: #1890ff;
  display: block;
  margin-top: 5rpx;
}

.empty {
  text-align: center;
  padding: 100rpx 0;
  color: #999;
}
</style>
