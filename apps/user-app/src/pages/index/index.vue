<template>
  <view class="page">
    <!-- Offline banner -->
    <view v-if="isOffline" class="offline-banner">
      <text>网络连接已断开，部分功能不可用</text>
    </view>

    <!-- 定位栏 -->
    <view class="location-bar">
      <view class="location-info" @click="chooseLocation">
        <text class="location-icon">📍</text>
        <text class="location-text">{{ location }}</text>
        <text class="location-arrow">▼</text>
      </view>
      <view class="weather-info">
        <text class="weather-temp">{{ weather.temp }}°</text>
        <text class="weather-text">{{ weather.text }}</text>
      </view>
    </view>

    <!-- 搜索栏 -->
    <view class="search-bar">
      <view class="search-input" @click="goSearch">
        <text class="search-icon">🔍</text>
        <text class="search-placeholder">{{ searchPlaceholder }}</text>
      </view>
      <view class="scan-btn">
        <text>扫码</text>
      </view>
    </view>

    <!-- 轮播Banner -->
    <swiper class="banner-swiper" indicator-dots autoplay circular :interval="3000">
      <swiper-item v-for="banner in banners" :key="banner.id">
        <image :src="banner.image" class="banner-image" mode="aspectFill" @click="onBannerClick(banner)" />
      </swiper-item>
    </swiper>

    <!-- 金刚区分类 -->
    <view class="category-grid">
      <view
        class="category-item"
        v-for="cat in categories"
        :key="cat.id"
        @click="goCategory(cat.id)"
      >
        <view class="category-icon-wrap">
          <text class="category-emoji">{{ cat.icon }}</text>
        </view>
        <text class="category-name">{{ cat.name }}</text>
      </view>
    </view>

    <!-- 服务入口 -->
    <view class="service-entry">
      <view class="service-item" @click="goService('clean')">
        <text class="service-icon">🧹</text>
        <text class="service-name">保洁服务</text>
      </view>
      <view class="service-item" @click="goService('repair')">
        <text class="service-icon">🔧</text>
        <text class="service-name">家电维修</text>
      </view>
      <view class="service-item" @click="goService('move')">
        <text class="service-icon">📦</text>
        <text class="service-name">搬家服务</text>
      </view>
      <view class="service-item more" @click="goServiceList">
        <text class="service-icon">📋</text>
        <text class="service-name">更多服务</text>
      </view>
    </view>

    <!-- 推荐商家 -->
    <view class="section">
      <view class="section-header">
        <text class="section-title">附近推荐</text>
        <view class="section-filter">
          <text class="filter-item" :class="{ active: sortBy === 'distance' }" @click="sortBy = 'distance'">距离优先</text>
          <text class="filter-item" :class="{ active: sortBy === 'rating' }" @click="sortBy = 'rating'">评分优先</text>
        </view>
      </view>

      <!-- 骨架屏 -->
      <view v-if="loading" class="merchant-list">
        <SkeletonCard v-for="i in 3" :key="i" />
      </view>

      <!-- 商家列表 -->
      <scroll-view
        v-else
        scroll-y
        class="merchant-list"
        @scrolltolower="onScrollToLower"
      >
        <view
          class="merchant-card"
          v-for="m in merchants"
          :key="m.id"
          @click="goMerchantDetail(m.id)"
        >
          <image :src="m.logo || 'https://via.placeholder.com/160/f5f5f5/999999?text=%F0%9F%8F%AA'" class="merchant-logo" lazy-load />
          <view class="merchant-info">
            <view class="merchant-header">
              <text class="merchant-name">{{ m.name }}</text>
              <view class="merchant-tags">
                <text v-if="m.is_new" class="tag tag-new">新店</text>
                <text v-if="m.discount" class="tag tag-discount">满减</text>
              </view>
            </view>
            <view class="merchant-meta">
              <text class="rating">⭐ {{ m.rating }}</text>
              <text class="sales">月售{{ m.sales }}+</text>
            </view>
            <view class="merchant-price">
              <text class="min-order">起送¥{{ m.min_order_amount }}</text>
              <text class="delivery-fee">配送¥{{ m.delivery_fee }}</text>
              <text class="distance">{{ m.distance }}km</text>
            </view>
            <view v-if="m.promotion" class="merchant-promo">
              <text class="promo-text">{{ m.promotion }}</text>
            </view>
          </view>
        </view>

        <!-- 加载中 -->
        <view v-if="loadingMore" class="loading-more">
          <text>加载中...</text>
        </view>

        <!-- 没有更多 -->
        <view v-if="!hasMore && merchants.length > 0" class="no-more">
          <text>没有更多了</text>
        </view>

        <!-- 空状态 -->
        <EmptyState v-if="merchants.length === 0" type="search" text="附近暂无商家" buttonText="换个位置" @action="chooseLocation" />
      </scroll-view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import SkeletonCard from '@/components/common/SkeletonCard.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { merchantApi } from '@/api/index'
import { checkNetworkStatus } from '@/utils/network'

const isOffline = ref(false)
const location = ref('杭州市西湖区')
const locationCoords = ref({ lat: 30.259167, lng: 120.130833 }) // Default to Hangzhou West Lake
const searchPlaceholder = ref('搜索商家、商品')
const sortBy = ref('distance')
const loading = ref(true)
const hasMore = ref(true)
const page = ref(1)
const pageSize = 20
const loadingMore = ref(false)

const weather = ref({ temp: '28', text: '晴' })

const banners = ref([
  { id: '1', image: 'https://via.placeholder.com/750x280/1890ff/ffffff?text=%E5%90%8C%E5%9F%8E%E7%94%9F%E6%B4%BB', link: '' },
  { id: '2', image: 'https://via.placeholder.com/750x280/ff9500/ffffff?text=%E6%96%B0%E4%BA%BA%E4%B8%93%E4%BA%AB%E7%A6%8F%E5%88%A9', link: '' },
  { id: '3', image: 'https://via.placeholder.com/750x280/52c41a/ffffff?text=%E9%99%90%E6%97%B6%E7%89%B9%E6%83%A0', link: '' },
])

const categories = ref([
  { id: '1', name: '美食', icon: '🍔' },
  { id: '2', name: '超市', icon: '🛒' },
  { id: '3', name: '生鲜', icon: '🥬' },
  { id: '4', name: '医药', icon: '💊' },
  { id: '5', name: '鲜花', icon: '💐' },
  { id: '6', name: '家政', icon: '🏠' },
  { id: '7', name: '洗衣', icon: '🧺' },
  { id: '8', name: '更多', icon: '📋' },
])

const merchants = ref<any[]>([])

onMounted(async () => {
  // Check network status
  isOffline.value = !checkNetworkStatus()

  // Try to get current location
  uni.getLocation({
    type: 'gcj02',
    success: (loc) => {
      locationCoords.value = { lat: loc.latitude, lng: loc.longitude }
    },
    complete: () => {
      loadMerchants()
    },
    fail: () => {
      // Use default location if failed
      loadMerchants()
    }
  })
})

async function loadMerchants(isLoadMore = false) {
  if (isLoadMore) {
    loadingMore.value = true
  } else {
    loading.value = true
    page.value = 1
    hasMore.value = true
  }

  try {
    const res = await merchantApi.list({
      lat: locationCoords.value.lat,
      lng: locationCoords.value.lng,
      page: page.value,
      pageSize: pageSize
    })
    if (res.success && res.data?.list) {
      const newList = res.data.list.map((m: any) => ({
        id: m.id,
        name: m.name,
        logo: m.logo || m.image_url,
        rating: m.rating || 4.5,
        sales: m.monthly_sales || m.sales || 0,
        min_order_amount: m.min_order_amount || 0,
        delivery_fee: m.delivery_fee || 0,
        distance: m.distance ? (m.distance / 1000).toFixed(1) : '-',
        is_new: m.is_new || false,
        discount: m.has_discount || false,
        promotion: m.promotion || ''
      }))

      if (isLoadMore) {
        merchants.value = [...merchants.value, ...newList]
      } else {
        merchants.value = newList
      }

      // Check if there's more data to load
      hasMore.value = newList.length >= pageSize
    } else {
      hasMore.value = false
    }
  } catch (e) {
    console.error('Load merchants failed:', e)
    // Fallback to mock data for demo (only on initial load)
    if (!isLoadMore) {
      merchants.value = [
        { id: '1', name: '肯德基(西湖店)', logo: '', rating: 4.8, sales: 1200, min_order_amount: 20, delivery_fee: 3, distance: '1.2', is_new: false, discount: true, promotion: '满30减5' },
        { id: '2', name: '瑞幸咖啡(文三路店)', logo: '', rating: 4.6, sales: 800, min_order_amount: 15, delivery_fee: 0, distance: '0.8', is_new: true, discount: false },
        { id: '3', name: '杭州小笼包(黄龙店)', logo: '', rating: 4.9, sales: 2000, min_order_amount: 10, delivery_fee: 2, distance: '0.5', is_new: false, discount: true, promotion: '新客立减10' },
        { id: '4', name: '盒马鲜生(城西店)', logo: '', rating: 4.5, sales: 500, min_order_amount: 30, delivery_fee: 5, distance: '2.1', is_new: false, discount: false },
      ]
    }
    hasMore.value = false
  } finally {
    loading.value = false
    loadingMore.value = false
  }
}

function chooseLocation() {
  uni.chooseLocation({
    success: (res) => {
      location.value = res.name || '杭州市'
      locationCoords.value = { lat: res.latitude, lng: res.longitude }
      loadMerchants()
    },
    fail: () => {
      // Fallback to current location
      uni.getLocation({
        type: 'gcj02',
        success: (loc) => {
          locationCoords.value = { lat: loc.latitude, lng: loc.longitude }
          loadMerchants()
        },
        fail: () => {
          uni.showToast({ title: '获取位置失败', icon: 'none' })
        }
      })
    }
  })
}

function goSearch() {
  uni.navigateTo({ url: '/pages/search/index' })
}

function goCategory(id: string) {
  uni.navigateTo({ url: `/pages/merchant/list?category=${id}` })
}

function goService(type: string) {
  uni.navigateTo({ url: `/pages/service/list?type=${type}` })
}

function goServiceList() {
  uni.navigateTo({ url: '/pages/service/list' })
}

function goMerchantDetail(id: string) {
  uni.navigateTo({ url: `/pages/merchant/detail?id=${id}` })
}

function onBannerClick(banner: any) {
  if (banner.link) {
    uni.navigateTo({ url: banner.link })
  }
}

function loadMore() {
  if (loadingMore.value || !hasMore.value) return
  page.value++
  loadMerchants(true)
}

function onScrollToLower() {
  loadMore()
}
</script>

<style scoped>
@import '@/styles/variables.scss';

.page {
  min-height: 100vh;
  background: $bg-secondary;
  padding-bottom: 20rpx;
}

/* Offline banner */
.offline-banner {
  background: #fff3cd;
  padding: 12rpx 24rpx;
  text-align: center;
  color: #856404;
  font-size: 24rpx;
}

/* 定位栏 */
.location-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10rpx 20rpx;
  background: $bg-primary;
}

.location-info {
  display: flex;
  align-items: center;
}

.location-icon {
  font-size: 28rpx;
  margin-right: 6rpx;
}

.location-text {
  font-size: 28rpx;
  color: $text-primary;
  font-weight: 500;
}

.location-arrow {
  font-size: 16rpx;
  color: $text-tertiary;
  margin-left: 4rpx;
}

.weather-info {
  display: flex;
  align-items: center;
}

.weather-temp {
  font-size: 28rpx;
  color: $text-secondary;
}

.weather-text {
  font-size: 24rpx;
  color: $text-tertiary;
  margin-left: 8rpx;
}

/* 搜索栏 */
.search-bar {
  display: flex;
  align-items: center;
  padding: 12rpx 20rpx;
  background: $bg-primary;
}

.search-input {
  flex: 1;
  display: flex;
  align-items: center;
  background: $bg-secondary;
  border-radius: $radius-full;
  padding: 16rpx 24rpx;
}

.search-icon {
  font-size: 28rpx;
  margin-right: 10rpx;
}

.search-placeholder {
  color: $text-placeholder;
  font-size: 28rpx;
}

.scan-btn {
  padding: 16rpx 24rpx;
  color: $primary;
  font-size: 26rpx;
}

/* Banner */
.banner-swiper {
  height: 280rpx;
  margin: 20rpx;
  border-radius: $radius-lg;
  overflow: hidden;
}

.banner-image {
  width: 100%;
  height: 100%;
}

/* 金刚区分类 */
.category-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  background: $bg-primary;
  padding: 30rpx 20rpx;
  margin: 0 20rpx;
  border-radius: $radius-lg;
}

.category-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 10rpx 0;
}

.category-icon-wrap {
  width: 88rpx;
  height: 88rpx;
  border-radius: $radius-md;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #f5f5f5, #e8e8e8);
}

.category-icon {
  width: 48rpx;
  height: 48rpx;
}

.category-emoji {
  font-size: 44rpx;
}

.category-name {
  font-size: 24rpx;
  color: $text-secondary;
  margin-top: 10rpx;
}

/* 服务入口 */
.service-entry {
  display: flex;
  background: $bg-primary;
  padding: 20rpx;
  margin: 20rpx;
  border-radius: $radius-lg;
}

.service-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.service-icon {
  font-size: 48rpx;
  margin-bottom: 8rpx;
}

.service-name {
  font-size: 24rpx;
  color: $text-secondary;
}

.service-item.more {
  color: $primary;
}

/* Section */
.section {
  margin: 20rpx;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: 600;
  color: $text-primary;
}

.section-filter {
  display: flex;
}

.filter-item {
  font-size: 24rpx;
  color: $text-tertiary;
  padding: 8rpx 16rpx;
}

.filter-item.active {
  color: $primary;
  font-weight: 500;
}

/* 商家卡片 */
.merchant-card {
  display: flex;
  background: $bg-primary;
  border-radius: $radius-lg;
  padding: 24rpx;
  margin-bottom: 16rpx;
  box-shadow: $shadow-sm;
}

.merchant-logo {
  width: 160rpx;
  height: 160rpx;
  border-radius: $radius-md;
  background: $bg-secondary;
  flex-shrink: 0;
}

.merchant-info {
  flex: 1;
  margin-left: 20rpx;
  display: flex;
  flex-direction: column;
}

.merchant-header {
  display: flex;
  align-items: center;
}

.merchant-name {
  font-size: 30rpx;
  font-weight: 600;
  color: $text-primary;
}

.merchant-tags {
  display: flex;
  margin-left: 10rpx;
}

.tag {
  font-size: 20rpx;
  padding: 4rpx 8rpx;
  border-radius: 4rpx;
  margin-left: 6rpx;
}

.tag-new {
  background: $primary;
  color: $bg-primary;
}

.tag-discount {
  background: $secondary;
  color: $bg-primary;
}

.merchant-meta {
  display: flex;
  align-items: center;
  margin-top: 10rpx;
}

.rating {
  font-size: 24rpx;
  color: $secondary;
}

.sales {
  font-size: 24rpx;
  color: $text-tertiary;
  margin-left: 20rpx;
}

.merchant-price {
  display: flex;
  align-items: center;
  margin-top: 10rpx;
  font-size: 22rpx;
  color: $text-tertiary;
}

.min-order, .delivery-fee {
  margin-right: 20rpx;
}

.distance {
  color: $primary;
}

.merchant-promo {
  margin-top: 10rpx;
}

.promo-text {
  font-size: 22rpx;
  color: $secondary;
}

/* 加载更多 */
.load-more {
  text-align: center;
  padding: 30rpx;
  color: $text-tertiary;
  font-size: 26rpx;
}

.loading-more {
  text-align: center;
  padding: 30rpx;
  color: $text-tertiary;
  font-size: 26rpx;
}

.no-more {
  text-align: center;
  padding: 30rpx;
  color: $text-placeholder;
  font-size: 24rpx;
}
</style>