<template>
  <view class="container">
    <!-- 商家信息 -->
    <view class="merchant-header">
      <image :src="merchant?.logo || '/static/default-shop.png'" class="merchant-logo" />
      <view class="merchant-info">
        <text class="merchant-name">{{ merchant?.name }}</text>
        <text class="merchant-meta">⭐ {{ merchant?.rating }} | 月售{{ merchant?.sales || 100 }}单</text>
        <text class="merchant-notice">营业时间: {{ merchant?.business_hours || '09:00-22:00' }}</text>
      </view>
    </view>

    <!-- 商品分类和列表 -->
    <view class="content">
      <!-- 左侧分类 -->
      <scroll-view class="category-list" scroll-y>
        <view
          v-for="cat in categories"
          :key="cat.id"
          class="category-item"
          :class="{ active: activeCategory === cat.id }"
          @click="activeCategory = cat.id"
        >
          {{ cat.name }}
        </view>
      </scroll-view>

      <!-- 右侧商品 -->
      <scroll-view class="product-list" scroll-y>
        <view v-for="product in filteredProducts" :key="product.id" class="product-card" @click="showProductDetail(product)">
          <image :src="product.image || '/static/default-product.png'" class="product-image" />
          <view class="product-info">
            <text class="product-name">{{ product.name }}</text>
            <text class="product-desc">{{ product.description }}</text>
            <view class="product-footer">
              <text class="product-price">¥{{ product.price }}</text>
              <view class="product-action">
                <view v-if="getCartQuantity(product.id) > 0" class="quantity-control">
                  <text class="btn" @click.stop="decreaseCart(product)">-</text>
                  <text class="quantity">{{ getCartQuantity(product.id) }}</text>
                  <text class="btn" @click.stop="increaseCart(product)">+</text>
                </view>
                <text v-else class="add-btn" @click.stop="addToCart(product)">加入购物车</text>
              </view>
            </view>
          </view>
        </view>
      </scroll-view>
    </view>

    <!-- 购物车栏 -->
    <view class="cart-bar">
      <view class="cart-info" @click="showCart = true">
        <view class="cart-icon">
          <text>🛒</text>
          <text v-if="cartTotalQuantity > 0" class="cart-badge">{{ cartTotalQuantity }}</text>
        </view>
        <view class="cart-price">
          <text>¥{{ cartTotalPrice }}</text>
          <text class="delivery-fee">另需配送费¥{{ merchant?.delivery_fee || 0 }}</text>
        </view>
      </view>
      <view class="checkout-btn" :class="{ disabled: !canCheckout }" @click="goCheckout">
        去结算
      </view>
    </view>

    <!-- 商品详情弹窗 -->
    <uni-popup ref="productPopup" type="bottom">
      <view class="product-detail-popup">
        <image :src="selectedProduct?.image" class="popup-image" />
        <view class="popup-info">
          <text class="popup-name">{{ selectedProduct?.name }}</text>
          <text class="popup-desc">{{ selectedProduct?.description }}</text>
          <text class="popup-price">¥{{ selectedProduct?.price }}</text>
        </view>
        <view class="popup-actions">
          <view class="quantity-control">
            <text class="btn" @click="decreaseCart(selectedProduct)">-</text>
            <text class="quantity">{{ getCartQuantity(selectedProduct?.id) || 0 }}</text>
            <text class="btn" @click="increaseCart(selectedProduct)">+</text>
          </view>
        </view>
        <view class="popup-add-btn" @click="addToCart(selectedProduct); closeProductPopup()">加入购物车</view>
      </view>
    </uni-popup>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

const merchantId = ref('')
const merchant = ref<any>(null)
const categories = ref<any[]>([])
const products = ref<any[]>([])
const cartItems = ref<Map<string, number>>(new Map())
const activeCategory = ref('')
const selectedProduct = ref<any>(null)
const showCart = ref(false)

const filteredProducts = computed(() => {
  if (!activeCategory.value) return products.value
  return products.value.filter(p => p.category_id === activeCategory.value)
})

const cartTotalQuantity = computed(() => {
  let total = 0
  cartItems.value.forEach(q => total += q)
  return total
})

const cartTotalPrice = computed(() => {
  let total = 0
  cartItems.value.forEach((quantity, productId) => {
    const product = products.value.find(p => p.id === productId)
    if (product) total += product.price * quantity
  })
  return total.toFixed(2)
})

const canCheckout = computed(() => {
  return cartTotalQuantity.value > 0 && cartTotalPrice.value >= (merchant.value?.min_order_amount || 0)
})

onMounted(async () => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  merchantId.value = (currentPage as any).$page?.options?.id || '1'

  await loadMerchantData()
})

async function loadMerchantData() {
  // TODO: 调用API获取商家详情
  merchant.value = {
    id: merchantId.value,
    name: '肯德基(西湖店)',
    logo: '',
    rating: 4.8,
    sales: 1200,
    delivery_fee: 3,
    min_order_amount: 20,
  }

  categories.value = [
    { id: '1', name: '热销' },
    { id: '2', name: '套餐' },
    { id: '3', name: '小食' },
    { id: '4', name: '饮品' },
  ]

  products.value = [
    { id: 'p1', name: '香辣鸡腿堡', description: '经典美味', image: '', price: 18, category_id: '1' },
    { id: 'p2', name: '劲脆鸡腿堡', description: '外酥里嫩', image: '', price: 16, category_id: '1' },
    { id: 'p3', name: '双人套餐', description: '两份汉堡+两杯可乐', image: '', price: 45, category_id: '2' },
    { id: 'p4', name: '薯条(中)', description: '香脆可口', image: '', price: 10, category_id: '3' },
    { id: 'p5', name: '可乐(中)', description: '冰爽解渴', image: '', price: 8, category_id: '4' },
  ]

  activeCategory.value = categories.value[0]?.id
}

function getCartQuantity(productId: string): number {
  return cartItems.value.get(productId) || 0
}

function addToCart(product: any) {
  const current = cartItems.value.get(product.id) || 0
  cartItems.value.set(product.id, current + 1)
}

function increaseCart(product: any) {
  const current = cartItems.value.get(product.id) || 0
  cartItems.value.set(product.id, current + 1)
}

function decreaseCart(product: any) {
  if (!product) return
  const current = cartItems.value.get(product.id) || 0
  if (current > 1) {
    cartItems.value.set(product.id, current - 1)
  } else {
    cartItems.value.delete(product.id)
  }
}

function showProductDetail(product: any) {
  selectedProduct.value = product
  // uni-popup需要调用open方法
}

function closeProductPopup() {
  selectedProduct.value = null
}

function goCheckout() {
  if (!canCheckout.value) return
  uni.navigateTo({ url: '/pages/order/confirm' })
}
</script>

<style scoped>
.container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f5f5f5;
}

.merchant-header {
  display: flex;
  background: #fff;
  padding: 20rpx;
}

.merchant-logo {
  width: 120rpx;
  height: 120rpx;
  border-radius: 12rpx;
  background: #f5f5f5;
}

.merchant-info {
  flex: 1;
  margin-left: 20rpx;
}

.merchant-name {
  font-size: 32rpx;
  font-weight: bold;
  display: block;
}

.merchant-meta {
  font-size: 24rpx;
  color: #999;
  display: block;
  margin: 10rpx 0;
}

.merchant-notice {
  font-size: 24rpx;
  color: #666;
}

.content {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.category-list {
  width: 180rpx;
  background: #f5f5f5;
}

.category-item {
  padding: 30rpx 20rpx;
  text-align: center;
  font-size: 26rpx;
  color: #666;
}

.category-item.active {
  background: #fff;
  color: #1890ff;
  font-weight: bold;
}

.product-list {
  flex: 1;
  background: #fff;
  padding: 20rpx;
}

.product-card {
  display: flex;
  padding: 20rpx 0;
  border-bottom: 1px solid #f5f5f5;
}

.product-image {
  width: 160rpx;
  height: 160rpx;
  border-radius: 12rpx;
  background: #f5f5f5;
}

.product-info {
  flex: 1;
  margin-left: 20rpx;
  display: flex;
  flex-direction: column;
}

.product-name {
  font-size: 28rpx;
  font-weight: bold;
}

.product-desc {
  font-size: 24rpx;
  color: #999;
  margin: 10rpx 0;
  flex: 1;
}

.product-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.product-price {
  font-size: 32rpx;
  color: #ff4d4f;
  font-weight: bold;
}

.add-btn {
  background: #1890ff;
  color: #fff;
  font-size: 24rpx;
  padding: 8rpx 20rpx;
  border-radius: 30rpx;
}

.quantity-control {
  display: flex;
  align-items: center;
}

.quantity-control .btn {
  width: 48rpx;
  height: 48rpx;
  line-height: 48rpx;
  text-align: center;
  background: #1890ff;
  color: #fff;
  border-radius: 50%;
  font-size: 32rpx;
}

.quantity-control .quantity {
  margin: 0 20rpx;
  font-size: 28rpx;
}

.cart-bar {
  display: flex;
  align-items: center;
  background: #333;
  padding: 20rpx;
}

.cart-info {
  flex: 1;
  display: flex;
  align-items: center;
}

.cart-icon {
  position: relative;
  margin-right: 20rpx;
}

.cart-icon text:first-child {
  font-size: 48rpx;
}

.cart-badge {
  position: absolute;
  top: -10rpx;
  right: -10rpx;
  background: #ff4d4f;
  color: #fff;
  font-size: 20rpx;
  padding: 4rpx 12rpx;
  border-radius: 20rpx;
}

.cart-price text {
  color: #fff;
  font-size: 36rpx;
  font-weight: bold;
}

.delivery-fee {
  font-size: 22rpx;
  color: #999;
  display: block;
}

.checkout-btn {
  background: #1890ff;
  color: #fff;
  padding: 20rpx 40rpx;
  border-radius: 40rpx;
  font-size: 28rpx;
  font-weight: bold;
}

.checkout-btn.disabled {
  background: #999;
}
</style>
