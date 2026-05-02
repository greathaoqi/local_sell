<template>
  <view class="page">
    <!-- 搜索头部 -->
    <view class="search-header">
      <view class="search-input-wrap">
        <text class="search-icon">🔍</text>
        <input
          v-model="keyword"
          class="search-input"
          type="text"
          placeholder="搜索商家、商品"
          :focus="true"
          @confirm="handleSearch"
          @input="debouncedSearch"
        />
        <text v-if="keyword" class="clear-btn" @click="clearKeyword">✕</text>
      </view>
      <text class="cancel-btn" @click="goBack">取消</text>
    </view>

    <!-- 搜索内容区 -->
    <scroll-view class="search-content" scroll-y>
      <!-- 搜索历史 -->
      <view v-if="!keyword && searchHistory.length > 0 && !showResults" class="history-section">
        <view class="section-header">
          <text class="section-title">搜索历史</text>
          <text class="clear-history" @click="handleClearHistory">清空</text>
        </view>
        <view class="history-tags">
          <text
            v-for="(item, idx) in searchHistory"
            :key="idx"
            class="history-tag"
            @click="searchFromHistory(item)"
          >
            {{ item }}
          </text>
        </view>
      </view>

      <!-- 搜索结果 -->
      <view v-if="showResults" class="results-section">
        <!-- 结果Tab -->
        <view class="result-tabs">
          <view
            v-for="tab in resultTabs"
            :key="tab.value"
            class="tab-item"
            :class="{ active: activeTab === tab.value }"
            @click="activeTab = tab.value"
          >
            <text>{{ tab.label }}</text>
            <text v-if="tab.count > 0" class="tab-count">({{ tab.count }})</text>
          </view>
        </view>

        <!-- 骨架屏 -->
        <view v-if="loading" class="skeleton-wrap">
          <view v-for="i in 3" :key="i" class="skeleton-item">
            <view class="skeleton-img" />
            <view class="skeleton-info">
              <view class="skeleton-line" style="width: 70%;" />
              <view class="skeleton-line" style="width: 40%;" />
            </view>
          </view>
        </view>

        <!-- 商家结果 -->
        <view v-else-if="activeTab === 'merchant'" class="merchant-results">
          <view
            v-for="merchant in merchants"
            :key="merchant.id"
            class="merchant-card"
            @click="goMerchant(merchant.id)"
          >
            <image :src="merchant.logo || ''" class="merchant-logo" mode="aspectFill" />
            <view class="merchant-info">
              <text class="merchant-name">{{ merchant.name }}</text>
              <view class="merchant-meta">
                <text class="merchant-rating">{{ merchant.rating || 4.8 }}分</text>
                <text class="merchant-sales">月售{{ merchant.sales || 100 }}+</text>
              </view>
              <text class="merchant-address">{{ merchant.address || '' }}</text>
            </view>
          </view>

          <EmptyState
            v-if="merchants.length === 0"
            type="search"
            text="未找到相关商家"
            description="换个关键词试试"
          />
        </view>

        <!-- 商品结果 -->
        <view v-else-if="activeTab === 'product'" class="product-results">
          <view
            v-for="product in products"
            :key="product.id"
            class="product-card"
            @click="goProduct(product)"
          >
            <image :src="product.image || ''" class="product-image" mode="aspectFill" />
            <view class="product-info">
              <text class="product-name">{{ product.name }}</text>
              <text class="product-desc">{{ product.description || '' }}</text>
              <view class="product-footer">
                <text class="product-price">¥{{ product.price }}</text>
                <text class="product-merchant">{{ product.merchant_name || '' }}</text>
              </view>
            </view>
          </view>

          <EmptyState
            v-if="products.length === 0"
            type="search"
            text="未找到相关商品"
            description="换个关键词试试"
          />
        </view>
      </view>

      <!-- 空状态提示 -->
      <view v-if="!keyword && searchHistory.length === 0 && !showResults" class="empty-prompt">
        <text class="prompt-icon">🔍</text>
        <text class="prompt-text">搜索商家和商品</text>
      </view>
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { merchantApi, productApi } from '@/api/index'
import { getSearchHistory, addSearchHistory, clearSearchHistory } from '@/utils/storage'

const keyword = ref('')
const loading = ref(false)
const showResults = ref(false)
const activeTab = ref('merchant')
const searchHistory = ref<string[]>([])
const merchants = ref<any[]>([])
const products = ref<any[]>([])

const resultTabs = computed(() => [
  { label: '商家', value: 'merchant', count: merchants.value.length },
  { label: '商品', value: 'product', count: products.value.length },
])

// Debounce timer
let searchTimer: ReturnType<typeof setTimeout> | null = null

function debouncedSearch() {
  if (searchTimer) {
    clearTimeout(searchTimer)
  }
  searchTimer = setTimeout(() => {
    if (keyword.value.trim()) {
      handleSearch()
    } else {
      showResults.value = false
    }
  }, 300)
}

function loadHistory() {
  searchHistory.value = getSearchHistory()
}

async function handleSearch() {
  const kw = keyword.value.trim()
  if (!kw) {
    showResults.value = false
    return
  }

  loading.value = true
  showResults.value = true

  try {
    // Add to search history
    addSearchHistory(kw)
    loadHistory()

    // Search merchants and products in parallel
    const [merchantRes, productRes] = await Promise.all([
      merchantApi.list({ keyword: kw }),
      productApi.list({ keyword: kw }),
    ])

    if (merchantRes.success && merchantRes.data) {
      merchants.value = merchantRes.data.list || []
    }

    if (productRes.success && productRes.data) {
      products.value = (productRes.data.list || []).map((p: any) => ({
        id: p.id,
        name: p.name,
        price: p.price,
        image: p.image,
        description: p.description,
        merchant_id: p.merchant_id,
        merchant_name: p.merchant_name || p.merchant?.name || '',
      }))
    }

    // Auto-select tab with results
    if (merchants.value.length === 0 && products.value.length > 0) {
      activeTab.value = 'product'
    } else {
      activeTab.value = 'merchant'
    }
  } catch (e) {
    console.error('Search failed:', e)
    uni.showToast({ title: '搜索失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

function searchFromHistory(kw: string) {
  keyword.value = kw
  handleSearch()
}

function handleClearHistory() {
  uni.showModal({
    title: '提示',
    content: '确定清空搜索历史吗？',
    success: (res) => {
      if (res.confirm) {
        clearSearchHistory()
        searchHistory.value = []
      }
    },
  })
}

function clearKeyword() {
  keyword.value = ''
  showResults.value = false
}

function goBack() {
  uni.navigateBack()
}

function goMerchant(id: string) {
  uni.navigateTo({ url: `/pages/merchant/detail?id=${id}` })
}

function goProduct(product: any) {
  // Navigate to merchant detail page with product highlight
  uni.navigateTo({ url: `/pages/merchant/detail?id=${product.merchant_id}&productId=${product.id}` })
}

// Initialize
loadHistory()
</script>

<style scoped>
@import '@/styles/variables.scss';

.page {
  min-height: 100vh;
  background: $bg-secondary;
  display: flex;
  flex-direction: column;
}

/* 搜索头部 */
.search-header {
  display: flex;
  align-items: center;
  padding: 16rpx 24rpx;
  background: $bg-primary;
  position: sticky;
  top: 0;
  z-index: 100;
}

.search-input-wrap {
  flex: 1;
  display: flex;
  align-items: center;
  background: $bg-secondary;
  border-radius: $radius-full;
  padding: 16rpx 24rpx;
}

.search-icon {
  font-size: 32rpx;
  margin-right: 12rpx;
}

.search-input {
  flex: 1;
  font-size: $font-md;
  background: transparent;
}

.clear-btn {
  font-size: 28rpx;
  color: $text-tertiary;
  padding: 8rpx;
}

.cancel-btn {
  font-size: $font-md;
  color: $primary;
  margin-left: 20rpx;
}

/* 搜索内容 */
.search-content {
  flex: 1;
}

/* 历史区域 */
.history-section {
  padding: 24rpx;
  background: $bg-primary;
  margin-bottom: 16rpx;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.section-title {
  font-size: $font-md;
  font-weight: 500;
  color: $text-primary;
}

.clear-history {
  font-size: $font-sm;
  color: $text-tertiary;
}

.history-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.history-tag {
  background: $bg-secondary;
  padding: 12rpx 24rpx;
  border-radius: $radius-full;
  font-size: $font-sm;
  color: $text-secondary;
}

/* 结果Tab */
.result-tabs {
  display: flex;
  background: $bg-primary;
  border-bottom: 1rpx solid $border-primary;
}

.tab-item {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24rpx 0;
  font-size: $font-md;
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
  width: 48rpx;
  height: 4rpx;
  background: $primary;
  border-radius: 2rpx;
}

.tab-count {
  font-size: $font-sm;
  color: $text-tertiary;
  margin-left: 4rpx;
}

/* 骨架屏 */
.skeleton-wrap {
  padding: 20rpx;
}

.skeleton-item {
  display: flex;
  background: $bg-primary;
  padding: 20rpx;
  margin-bottom: 16rpx;
  border-radius: $radius-md;
}

.skeleton-img {
  width: 120rpx;
  height: 120rpx;
  background: $bg-secondary;
  border-radius: $radius-sm;
  margin-right: 20rpx;
}

.skeleton-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.skeleton-line {
  height: 24rpx;
  background: $bg-secondary;
  border-radius: 4rpx;
  margin-bottom: 12rpx;
}

/* 商家卡片 */
.merchant-results {
  padding: 20rpx;
}

.merchant-card {
  display: flex;
  background: $bg-primary;
  padding: 24rpx;
  margin-bottom: 16rpx;
  border-radius: $radius-lg;
  box-shadow: $shadow-sm;
}

.merchant-logo {
  width: 120rpx;
  height: 120rpx;
  border-radius: $radius-md;
  background: $bg-secondary;
  margin-right: 20rpx;
}

.merchant-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.merchant-name {
  font-size: $font-lg;
  font-weight: 500;
  color: $text-primary;
  margin-bottom: 8rpx;
}

.merchant-meta {
  display: flex;
  align-items: center;
  margin-bottom: 8rpx;
}

.merchant-rating {
  font-size: $font-sm;
  color: $secondary;
  margin-right: 16rpx;
}

.merchant-sales {
  font-size: $font-sm;
  color: $text-tertiary;
}

.merchant-address {
  font-size: $font-sm;
  color: $text-tertiary;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 商品卡片 */
.product-results {
  padding: 20rpx;
}

.product-card {
  display: flex;
  background: $bg-primary;
  padding: 24rpx;
  margin-bottom: 16rpx;
  border-radius: $radius-lg;
  box-shadow: $shadow-sm;
}

.product-image {
  width: 140rpx;
  height: 140rpx;
  border-radius: $radius-md;
  background: $bg-secondary;
  margin-right: 20rpx;
}

.product-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.product-name {
  font-size: $font-lg;
  font-weight: 500;
  color: $text-primary;
  margin-bottom: 8rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-desc {
  font-size: $font-sm;
  color: $text-tertiary;
  margin-bottom: auto;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.product-price {
  font-size: $font-lg;
  font-weight: 600;
  color: $error;
}

.product-merchant {
  font-size: $font-sm;
  color: $text-tertiary;
}

/* 空提示 */
.empty-prompt {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 200rpx 40rpx;
}

.prompt-icon {
  font-size: 120rpx;
  margin-bottom: 24rpx;
}

.prompt-text {
  font-size: $font-md;
  color: $text-tertiary;
}
</style>
