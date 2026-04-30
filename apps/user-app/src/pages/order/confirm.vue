<template>
  <view class="container">
    <view class="confirm-card">
      <!-- 配送地址 -->
      <view class="address-section" @click="selectAddress">
        <view v-if="address" class="address-info">
          <view class="address-header">
            <text class="address-name">{{ address.name }}</text>
            <text class="address-phone">{{ address.phone }}</text>
          </view>
          <text class="address-detail">{{ address.address }}</text>
        </view>
        <view v-else class="address-empty">
          <text class="empty-text">请选择收货地址</text>
        </view>
        <text class="arrow">></text>
      </view>

      <!-- 商家信息 -->
      <view class="merchant-info">
        <text class="merchant-name">{{ merchant?.name }}</text>
      </view>

      <!-- 商品列表 -->
      <view class="products-section">
        <view v-for="item in cartItems" :key="item.id" class="product-item">
          <image :src="item.image" class="product-image" />
          <view class="product-info">
            <text class="product-name">{{ item.name }}</text>
            <text class="product-quantity">x{{ item.quantity }}</text>
          </view>
          <text class="product-price">¥{{ (item.price * item.quantity).toFixed(2) }}</text>
        </view>
      </view>

      <!-- 备注 -->
      <view class="remark-section">
        <text class="remark-label">备注</text>
        <input v-model="remark" placeholder="口味、份量等要求" class="remark-input" />
      </view>
    </view>

    <!-- 费用明细 -->
    <view class="fee-card">
      <view class="fee-row">
        <text class="fee-label">商品金额</text>
        <text class="fee-value">¥{{ productAmount }}</text>
      </view>
      <view class="fee-row">
        <text class="fee-label">配送费</text>
        <text class="fee-value">¥{{ merchant?.delivery_fee || 0 }}</text>
      </view>
      <view class="fee-row total">
        <text class="fee-label">合计</text>
        <text class="fee-value">¥{{ totalAmount }}</text>
      </view>
    </view>

    <!-- 提交栏 -->
    <view class="submit-bar">
      <view class="submit-info">
        <text class="submit-label">实付</text>
        <text class="submit-amount">¥{{ totalAmount }}</text>
      </view>
      <view class="submit-btn" @click="submitOrder">
        提交订单
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

const address = ref<any>(null)
const merchant = ref<any>(null)
const cartItems = ref<any[]>([])
const remark = ref('')

const productAmount = computed(() => {
  return cartItems.value.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)
})

const totalAmount = computed(() => {
  const deliveryFee = merchant.value?.delivery_fee || 0
  return (parseFloat(productAmount.value) + deliveryFee).toFixed(2)
})

onMounted(async () => {
  // 从上一页获取数据
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1] as any
  const options = currentPage.$page?.options || {}

  // 加载默认地址
  address.value = {
    id: '1',
    name: '张三',
    phone: '13800138000',
    address: '浙江省杭州市西湖区文三路138号',
  }

  // 加载商家和购物车数据（模拟）
  merchant.value = {
    id: '1',
    name: '肯德基(西湖店)',
    delivery_fee: 3,
    min_order_amount: 20,
  }

  cartItems.value = [
    { id: 'p1', name: '香辣鸡腿堡', image: '', price: 18, quantity: 1 },
    { id: 'p2', name: '薯条(中)', image: '', price: 10, quantity: 1 },
  ]
})

function selectAddress() {
  uni.navigateTo({ url: '/pages/user/address?select=1' })
}

async function submitOrder() {
  if (!address.value) {
    uni.showToast({ title: '请选择收货地址', icon: 'none' })
    return
  }

  uni.showLoading({ title: '提交中...' })

  // 模拟提交订单
  setTimeout(() => {
    uni.hideLoading()
    uni.redirectTo({ url: '/pages/order/pay?orderNo=202404300001' })
  }, 1000)
}

// 供地址选择页回调
function onAddressSelected(addr: any) {
  address.value = addr
}
</script>

<style scoped>
.container {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 120rpx;
}

.confirm-card {
  background: #fff;
  margin: 20rpx;
  border-radius: 16rpx;
  overflow: hidden;
}

.address-section {
  display: flex;
  align-items: center;
  padding: 30rpx;
  border-bottom: 1px solid #f5f5f5;
}

.address-info {
  flex: 1;
}

.address-header {
  display: flex;
  align-items: center;
  margin-bottom: 10rpx;
}

.address-name {
  font-size: 32rpx;
  font-weight: bold;
  margin-right: 20rpx;
}

.address-phone {
  font-size: 28rpx;
  color: #666;
}

.address-detail {
  font-size: 28rpx;
  color: #333;
}

.address-empty {
  flex: 1;
  text-align: center;
  padding: 20rpx 0;
}

.empty-text {
  color: #999;
}

.arrow {
  color: #999;
  margin-left: 20rpx;
}

.merchant-info {
  padding: 20rpx 30rpx;
  border-bottom: 1px solid #f5f5f5;
}

.merchant-name {
  font-size: 30rpx;
  font-weight: bold;
}

.product-item {
  display: flex;
  align-items: center;
  padding: 20rpx 30rpx;
  border-bottom: 1px solid #f5f5f5;
}

.product-image {
  width: 100rpx;
  height: 100rpx;
  border-radius: 12rpx;
  background: #f5f5f5;
}

.product-info {
  flex: 1;
  margin-left: 20rpx;
}

.product-name {
  font-size: 28rpx;
  display: block;
}

.product-quantity {
  font-size: 24rpx;
  color: #999;
  display: block;
  margin-top: 10rpx;
}

.product-price {
  font-size: 28rpx;
  font-weight: bold;
}

.remark-section {
  display: flex;
  align-items: center;
  padding: 20rpx 30rpx;
}

.remark-label {
  width: 100rpx;
  font-size: 28rpx;
}

.remark-input {
  flex: 1;
  font-size: 28rpx;
}

.fee-card {
  background: #fff;
  margin: 20rpx;
  border-radius: 16rpx;
  padding: 30rpx;
}

.fee-row {
  display: flex;
  justify-content: space-between;
  padding: 15rpx 0;
}

.fee-label {
  font-size: 28rpx;
  color: #666;
}

.fee-value {
  font-size: 28rpx;
}

.fee-row.total .fee-label,
.fee-row.total .fee-value {
  font-weight: bold;
  color: #333;
}

.fee-row.total .fee-value {
  color: #ff4d4f;
}

.submit-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 20rpx 30rpx;
  background: #fff;
  box-shadow: 0 -2rpx 10rpx rgba(0,0,0,0.05);
}

.submit-info {
  margin-right: 30rpx;
}

.submit-label {
  font-size: 28rpx;
}

.submit-amount {
  font-size: 36rpx;
  font-weight: bold;
  color: #ff4d4f;
}

.submit-btn {
  background: #1890ff;
  color: #fff;
  padding: 20rpx 50rpx;
  border-radius: 40rpx;
  font-size: 30rpx;
  font-weight: bold;
}
</style>
