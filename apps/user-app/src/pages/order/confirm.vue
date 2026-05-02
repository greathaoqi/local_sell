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
      <view class="submit-btn" :class="{ disabled: submitting }" @click="submitOrder">
        {{ submitting ? '提交中...' : '提交订单' }}
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { cartApi, addressApi, orderApi } from '@/api/index'

const address = ref<any>(null)
const merchant = ref<any>(null)
const cartItems = ref<any[]>([])
const remark = ref('')
const submitting = ref(false)

const productAmount = computed(() => {
  return cartItems.value.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)
})

const totalAmount = computed(() => {
  const deliveryFee = merchant.value?.delivery_fee || 0
  return (parseFloat(productAmount.value) + deliveryFee).toFixed(2)
})

onMounted(async () => {
  const token = uni.getStorageSync('token')
  if (!token) {
    uni.navigateTo({ url: '/pages/login/index' })
    return
  }

  // 从上一页获取商家ID参数
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1] as any
  const options = currentPage.$page?.options || {}
  const merchantId = options.merchantId

  await loadData(merchantId)
})

async function loadData(merchantId?: string) {
  try {
    // 加载购物车数据
    const cartRes = await cartApi.list(merchantId)
    if (cartRes.success && cartRes.data && cartRes.data.length > 0) {
      cartItems.value = cartRes.data.map((item: any) => ({
        id: item.id,
        product_id: item.product_id,
        merchant_id: item.merchant_id,
        name: item.product_name || item.name || item.product?.name,
        image: item.product_image || item.image || item.product?.image,
        price: item.price,
        quantity: item.quantity
      }))
      // 设置商家信息
      merchant.value = {
        id: cartRes.data[0].merchant_id,
        name: cartRes.data[0].merchant_name || cartRes.data[0].merchant?.name || '商家',
        delivery_fee: cartRes.data[0].merchant?.delivery_fee || 3,
        min_order_amount: cartRes.data[0].merchant?.min_order_amount || 20
      }
    }

    // 加载地址数据
    const addrRes = await addressApi.list()
    if (addrRes.success && addrRes.data && addrRes.data.length > 0) {
      // 选择默认地址
      address.value = addrRes.data.find((a: any) => a.is_default) || addrRes.data[0]
    }
  } catch (e) {
    console.error('Load data failed:', e)
    uni.showToast({ title: '加载失败', icon: 'none' })
  }
}

function selectAddress() {
  uni.navigateTo({ url: '/pages/user/address?select=1' })
}

async function submitOrder() {
  if (!address.value) {
    uni.showToast({ title: '请选择收货地址', icon: 'none' })
    return
  }

  if (cartItems.value.length === 0) {
    uni.showToast({ title: '购物车为空', icon: 'none' })
    return
  }

  submitting.value = true

  try {
    const res = await orderApi.create({
      merchant_id: cartItems.value[0]?.merchant_id,
      address_id: address.value.id,
      items: cartItems.value.map(i => ({
        product_id: i.product_id,
        quantity: i.quantity,
        price: i.price
      })),
      remark: remark.value
    })

    if (res.success && res.data) {
      // Clear cart after order created
      await cartApi.clear(cartItems.value[0]?.merchant_id)
      uni.showToast({ title: '下单成功', icon: 'success' })
      // Navigate to pay page
      setTimeout(() => {
        uni.redirectTo({ url: `/pages/order/pay?id=${res.data.id}` })
      }, 500)
    } else {
      uni.showToast({ title: res.message || '下单失败', icon: 'none' })
    }
  } catch (e) {
    console.error('Submit order failed:', e)
    uni.showToast({ title: '下单失败', icon: 'none' })
  } finally {
    submitting.value = false
  }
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
