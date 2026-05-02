<template>
  <view class="page">
    <!-- 骨架屏 -->
    <view v-if="loading" class="skeleton-wrap">
      <view class="skeleton-card">
        <view class="skeleton-line" style="width: 60%;" />
        <view class="skeleton-line" style="width: 80%;" />
      </view>
    </view>

    <view v-else-if="order" class="content">
      <!-- 商家信息 -->
      <view class="merchant-header">
        <image :src="order.merchant_logo || ''" class="merchant-logo" mode="aspectFill" />
        <text class="merchant-name">{{ order.merchant_name || '商家' }}</text>
      </view>

      <!-- 星级评分 -->
      <view class="rating-section">
        <text class="section-title">评分</text>
        <view class="star-rating">
          <text
            v-for="i in 5"
            :key="i"
            class="star"
            :class="{ active: i <= rating }"
            @click="setRating(i)"
          >
            {{ i <= rating ? '★' : '☆' }}
          </text>
        </view>
        <text class="rating-text">{{ ratingText }}</text>
      </view>

      <!-- 快捷标签 -->
      <view class="tags-section">
        <text class="section-title">快捷评价</text>
        <view class="quick-tags">
          <text
            v-for="tag in quickTags"
            :key="tag"
            class="tag"
            :class="{ active: selectedTags.includes(tag) }"
            @click="toggleTag(tag)"
          >
            {{ tag }}
          </text>
        </view>
      </view>

      <!-- 评价内容 -->
      <view class="review-section">
        <text class="section-title">评价内容</text>
        <textarea
          v-model="reviewText"
          class="review-input"
          placeholder="请输入您的评价内容（选填）"
          maxlength="500"
          :auto-height="true"
        />
        <text class="char-count">{{ reviewText.length }}/500</text>
      </view>

      <!-- 提交按钮 -->
      <view class="submit-section">
        <button class="submit-btn" :disabled="submitting || rating === 0" @click="submitReview">
          {{ submitting ? '提交中...' : '提交评价' }}
        </button>
      </view>
    </view>

    <!-- 错误状态 -->
    <view v-else class="error-state">
      <text class="error-icon">❌</text>
      <text class="error-text">订单加载失败</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { orderApi } from '@/api/index'

const orderId = ref('')
const order = ref<any>(null)
const loading = ref(true)
const submitting = ref(false)
const rating = ref(5)
const reviewText = ref('')
const selectedTags = ref<string[]>([])

const quickTags = ['味道好', '配送快', '服务好', '性价比高', '包装好', '分量足']

const ratingText = computed(() => {
  const texts = ['', '非常差', '较差', '一般', '满意', '非常满意']
  return texts[rating.value] || ''
})

onMounted(async () => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1] as any
  orderId.value = currentPage.options?.id || ''
  if (orderId.value) {
    await loadOrder()
  } else {
    loading.value = false
    uni.showToast({ title: '订单不存在', icon: 'none' })
  }
})

async function loadOrder() {
  loading.value = true
  try {
    const res = await orderApi.detail(orderId.value)
    if (res.success && res.data) {
      order.value = res.data
    } else {
      uni.showToast({ title: res.message || '加载失败', icon: 'none' })
    }
  } catch (e) {
    console.error('Load order failed:', e)
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

function setRating(value: number) {
  rating.value = value
}

function toggleTag(tag: string) {
  const index = selectedTags.value.indexOf(tag)
  if (index > -1) {
    selectedTags.value.splice(index, 1)
  } else {
    selectedTags.value.push(tag)
  }
}

async function submitReview() {
  if (submitting.value || rating.value === 0) return

  submitting.value = true

  try {
    // Combine selected tags and custom text
    const fullReview = selectedTags.value.join(' ') + (reviewText.value ? ' ' + reviewText.value : '')

    const res = await orderApi.review(orderId.value, {
      rating: rating.value,
      review: fullReview.trim() || undefined,
    })

    if (res.success) {
      uni.showToast({ title: '评价成功', icon: 'success' })
      // Navigate back after success
      setTimeout(() => {
        uni.navigateBack()
      }, 1500)
    } else {
      uni.showToast({ title: res.message || '评价失败', icon: 'none' })
    }
  } catch (e) {
    console.error('Submit review failed:', e)
    uni.showToast({ title: '评价失败，请重试', icon: 'none' })
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
@import '@/styles/variables.scss';

.page {
  min-height: 100vh;
  background: $bg-secondary;
}

/* 骨架屏 */
.skeleton-wrap {
  padding: 24rpx;
}

.skeleton-card {
  background: $bg-primary;
  border-radius: $radius-lg;
  padding: 32rpx;
}

.skeleton-line {
  height: 32rpx;
  background: $bg-secondary;
  border-radius: 8rpx;
  margin-bottom: 20rpx;
}

/* 内容区 */
.content {
  padding: 24rpx;
  padding-bottom: 120rpx;
}

/* 商家信息 */
.merchant-header {
  display: flex;
  align-items: center;
  background: $bg-primary;
  border-radius: $radius-lg;
  padding: 24rpx;
  margin-bottom: 20rpx;
}

.merchant-logo {
  width: 80rpx;
  height: 80rpx;
  border-radius: $radius-md;
  background: $bg-secondary;
  margin-right: 20rpx;
}

.merchant-name {
  font-size: $font-lg;
  font-weight: 500;
  color: $text-primary;
}

/* 评分区 */
.rating-section {
  background: $bg-primary;
  border-radius: $radius-lg;
  padding: 24rpx;
  margin-bottom: 20rpx;
  text-align: center;
}

.section-title {
  font-size: $font-md;
  font-weight: 500;
  color: $text-primary;
  display: block;
  margin-bottom: 20rpx;
}

.star-rating {
  display: flex;
  justify-content: center;
  gap: 20rpx;
  margin-bottom: 16rpx;
}

.star {
  font-size: 60rpx;
  color: $text-tertiary;
  transition: all 0.2s ease;
}

.star.active {
  color: $secondary;
}

.rating-text {
  font-size: $font-md;
  color: $secondary;
}

/* 快捷标签 */
.tags-section {
  background: $bg-primary;
  border-radius: $radius-lg;
  padding: 24rpx;
  margin-bottom: 20rpx;
}

.quick-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.tag {
  background: $bg-secondary;
  padding: 16rpx 28rpx;
  border-radius: $radius-full;
  font-size: $font-sm;
  color: $text-secondary;
  border: 1rpx solid $border-primary;
}

.tag.active {
  background: #fff7e6;
  color: $secondary;
  border-color: $secondary;
}

/* 评价内容 */
.review-section {
  background: $bg-primary;
  border-radius: $radius-lg;
  padding: 24rpx;
  margin-bottom: 20rpx;
}

.review-input {
  width: 100%;
  min-height: 160rpx;
  font-size: $font-md;
  color: $text-primary;
  background: $bg-secondary;
  border-radius: $radius-md;
  padding: 16rpx;
  margin-bottom: 12rpx;
}

.char-count {
  font-size: $font-sm;
  color: $text-tertiary;
  text-align: right;
  display: block;
}

/* 提交按钮 */
.submit-section {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: $bg-primary;
  padding: 24rpx;
  box-shadow: 0 -4rpx 16rpx rgba(0, 0, 0, 0.08);
}

.submit-btn {
  background: $primary;
  color: #fff;
  font-size: $font-lg;
  font-weight: 500;
  border-radius: $radius-full;
  padding: 24rpx 0;
  border: none;
}

.submit-btn[disabled] {
  background: $text-tertiary;
}

/* 错误状态 */
.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 200rpx 40rpx;
}

.error-icon {
  font-size: 120rpx;
  margin-bottom: 24rpx;
}

.error-text {
  font-size: $font-lg;
  color: $text-tertiary;
}
</style>