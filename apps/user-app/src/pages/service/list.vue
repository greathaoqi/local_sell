<template>
  <view class="page">
    <!-- 分类Tab -->
    <scroll-view class="category-tabs" scroll-x>
      <view
        v-for="cat in serviceCategories"
        :key="cat.id"
        class="tab-item"
        :class="{ active: activeCategory === cat.id }"
        @click="activeCategory = cat.id"
      >
        <text class="tab-icon">{{ cat.icon }}</text>
        <text class="tab-text">{{ cat.name }}</text>
      </view>
    </scroll-view>

    <!-- 服务列表 -->
    <scroll-view class="service-list" scroll-y @scrolltolower="loadMore">
      <!-- 骨架屏 -->
      <view v-if="loading" class="skeleton-wrap">
        <view v-for="i in 3" :key="i" class="skeleton-card">
          <view class="skeleton-header">
            <view class="skeleton-avatar" />
            <view class="skeleton-info">
              <view class="skeleton-line" style="width: 60%;" />
              <view class="skeleton-line" style="width: 40%;" />
            </view>
          </view>
        </view>
      </view>

      <!-- 服务提供商卡片 -->
      <view v-else>
        <view
          v-for="provider in filteredProviders"
          :key="provider.id"
          class="provider-card"
          @click="goProviderDetail(provider)"
        >
          <!-- 头部 -->
          <view class="card-header">
            <image :src="provider.logo || ''" class="provider-logo" mode="aspectFill" />
            <view class="provider-info">
              <text class="provider-name">{{ provider.name }}</text>
              <view class="provider-meta">
                <view class="rating-wrap">
                  <text class="rating-star">⭐</text>
                  <text class="rating-value">{{ provider.rating }}</text>
                </view>
                <text class="service-count">已服务{{ provider.service_count || 100 }}单</text>
              </view>
            </view>
            <view class="price-range">
              <text class="price-label">起步</text>
              <text class="price-value">¥{{ provider.price_min || 50 }}</text>
            </view>
          </view>

          <!-- 服务标签 -->
          <view class="service-tags">
            <text
              v-for="svc in provider.services.slice(0, 4)"
              :key="svc"
              class="service-tag"
            >
              {{ svc }}
            </text>
            <text v-if="provider.services.length > 4" class="service-tag more">
              +{{ provider.services.length - 4 }}
            </text>
          </view>

          <!-- 描述 -->
          <text class="provider-desc">{{ provider.description || '专业服务，品质保障' }}</text>

          <!-- 操作按钮 -->
          <view class="card-footer">
            <button class="action-btn secondary" @click.stop="contactProvider(provider)">
              咨询
            </button>
            <button class="action-btn primary" @click.stop="bookService(provider)">
              预约
            </button>
          </view>
        </view>

        <!-- 空状态 -->
        <EmptyState
          v-if="filteredProviders.length === 0"
          type="default"
          text="暂无服务商"
          description="该分类下暂无服务商"
        />
      </view>
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import EmptyState from '@/components/common/EmptyState.vue'

// 服务分类
const serviceCategories = ref([
  { id: 'all', name: '全部', icon: '🏠' },
  { id: 'clean', name: '保洁服务', icon: '🧹' },
  { id: 'repair', name: '家电维修', icon: '🔧' },
  { id: 'move', name: '搬家服务', icon: '📦' },
  { id: 'care', name: '家政服务', icon: '👨‍👩‍👧' },
  { id: 'beauty', name: '美容美发', icon: '💇' },
])

// 服务商数据（mock）
const providers = ref<any[]>([
  {
    id: '1',
    name: '安心保洁',
    logo: '',
    rating: 4.8,
    service_count: 1520,
    price_min: 50,
    category: 'clean',
    services: ['日常保洁', '深度保洁', '擦玻璃', '家电清洗'],
    description: '专业团队，设备先进，服务周到',
  },
  {
    id: '2',
    name: '快修家电',
    logo: '',
    rating: 4.6,
    service_count: 890,
    price_min: 80,
    category: 'repair',
    services: ['空调维修', '洗衣机维修', '冰箱维修', '电视维修'],
    description: '快速上门，配件齐全，质保三个月',
  },
  {
    id: '3',
    name: '顺心搬家',
    logo: '',
    rating: 4.9,
    service_count: 2340,
    price_min: 200,
    category: 'move',
    services: ['居民搬家', '公司搬迁', '钢琴搬运', '家具拆装'],
    description: '十年经验，细心呵护，准时到达',
  },
  {
    id: '4',
    name: '贴心家政',
    logo: '',
    rating: 4.7,
    service_count: 1100,
    price_min: 100,
    category: 'care',
    services: ['月嫂', '育儿嫂', '老人陪护', '钟点工'],
    description: '持证上岗，背景清白，服务专业',
  },
  {
    id: '5',
    name: '美颜造型',
    logo: '',
    rating: 4.5,
    service_count: 680,
    price_min: 60,
    category: 'beauty',
    services: ['剪发', '染发', '烫发', '头皮护理'],
    description: '资深造型师，时尚潮流，个性定制',
  },
  {
    id: '6',
    name: '洁净管家',
    logo: '',
    rating: 4.4,
    service_count: 450,
    price_min: 45,
    category: 'clean',
    services: ['新居开荒', '日常保洁', '办公室清洁'],
    description: '绿色清洁，环保材料，无异味',
  },
])

const activeCategory = ref('all')
const loading = ref(true)

const filteredProviders = computed(() => {
  if (activeCategory.value === 'all') return providers.value
  return providers.value.filter(p => p.category === activeCategory.value)
})

onMounted(async () => {
  // Check for category filter from query parameter
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1] as any
  const type = currentPage.options?.type
  if (type) {
    activeCategory.value = type
  }

  // Simulate loading
  await new Promise(resolve => setTimeout(resolve, 800))
  loading.value = false
})

function goProviderDetail(provider: any) {
  // Navigate to provider detail page (future feature)
  uni.showToast({ title: '服务商详情页开发中', icon: 'none' })
}

function contactProvider(provider: any) {
  uni.showModal({
    title: `联系 ${provider.name}`,
    content: '是否拨打电话咨询？',
    success: (res) => {
      if (res.confirm) {
        // Mock phone call
        uni.makePhoneCall({
          phoneNumber: '4001234567',
          fail: () => {
            uni.showToast({ title: '拨打失败', icon: 'none' })
          },
        })
      }
    },
  })
}

function bookService(provider: any) {
  uni.showToast({ title: '预约功能开发中', icon: 'none' })
}

function loadMore() {
  // Pagination placeholder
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

/* 分类Tab */
.category-tabs {
  white-space: nowrap;
  background: $bg-primary;
  padding: 16rpx 0;
  border-bottom: 1rpx solid $border-primary;
}

.tab-item {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  padding: 16rpx 32rpx;
  margin: 0 8rpx;
}

.tab-icon {
  font-size: 40rpx;
  margin-bottom: 8rpx;
}

.tab-text {
  font-size: $font-sm;
  color: $text-secondary;
}

.tab-item.active .tab-text {
  color: $primary;
  font-weight: 500;
}

/* 服务列表 */
.service-list {
  flex: 1;
  padding: 20rpx;
}

/* 骨架屏 */
.skeleton-card {
  background: $bg-primary;
  border-radius: $radius-lg;
  padding: 24rpx;
  margin-bottom: 20rpx;
}

.skeleton-header {
  display: flex;
  align-items: center;
}

.skeleton-avatar {
  width: 96rpx;
  height: 96rpx;
  border-radius: $radius-md;
  background: $bg-secondary;
  margin-right: 20rpx;
}

.skeleton-info {
  flex: 1;
}

.skeleton-line {
  height: 24rpx;
  background: $bg-secondary;
  border-radius: 4rpx;
  margin-bottom: 12rpx;
}

/* 服务商卡片 */
.provider-card {
  background: $bg-primary;
  border-radius: $radius-lg;
  padding: 24rpx;
  margin-bottom: 20rpx;
  box-shadow: $shadow-sm;
}

.card-header {
  display: flex;
  align-items: center;
  margin-bottom: 16rpx;
}

.provider-logo {
  width: 96rpx;
  height: 96rpx;
  border-radius: $radius-md;
  background: $bg-secondary;
  margin-right: 20rpx;
}

.provider-info {
  flex: 1;
}

.provider-name {
  font-size: $font-lg;
  font-weight: 500;
  color: $text-primary;
  display: block;
  margin-bottom: 8rpx;
}

.provider-meta {
  display: flex;
  align-items: center;
}

.rating-wrap {
  display: flex;
  align-items: center;
  margin-right: 16rpx;
}

.rating-star {
  font-size: $font-sm;
  margin-right: 4rpx;
}

.rating-value {
  font-size: $font-sm;
  color: $secondary;
  font-weight: 500;
}

.service-count {
  font-size: $font-sm;
  color: $text-tertiary;
}

.price-range {
  text-align: right;
}

.price-label {
  font-size: $font-sm;
  color: $text-tertiary;
  display: block;
}

.price-value {
  font-size: $font-lg;
  font-weight: 600;
  color: $error;
}

/* 服务标签 */
.service-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-bottom: 12rpx;
}

.service-tag {
  background: $bg-secondary;
  padding: 8rpx 16rpx;
  border-radius: $radius-sm;
  font-size: $font-sm;
  color: $text-secondary;
}

.service-tag.more {
  color: $primary;
}

/* 描述 */
.provider-desc {
  font-size: $font-sm;
  color: $text-tertiary;
  display: block;
  margin-bottom: 16rpx;
}

/* 卡片底部 */
.card-footer {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  padding-top: 16rpx;
  border-top: 1rpx solid $border-primary;
}

.action-btn {
  padding: 16rpx 40rpx;
  border-radius: $radius-full;
  font-size: $font-sm;
  border: none;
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
</style>