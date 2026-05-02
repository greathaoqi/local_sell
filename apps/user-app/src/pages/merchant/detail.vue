<template>
  <view class="page">
    <!-- 店铺头部 -->
    <view class="shop-header">
      <image :src="merchant?.logo || '/static/default-shop.png'" class="shop-banner" mode="aspectFill" />
      <view class="shop-overlay" />
      <view class="shop-info">
        <image :src="merchant?.logo" class="shop-logo" />
        <view class="shop-detail">
          <text class="shop-name">{{ merchant?.name }}</text>
          <view class="shop-meta">
            <text class="rating">⭐ {{ merchant?.rating }}</text>
            <text class="sales">月售{{ merchant?.sales || 100 }}+</text>
          </view>
        </view>
      </view>
      <view class="header-actions">
        <view class="action-btn" @click="toggleFavorite">
          <text>{{ isFavorite ? '❤️' : '🤍' }}</text>
        </view>
        <view class="action-btn" @click="shareShop">
          <text>📤</text>
        </view>
      </view>
    </view>

    <!-- 店铺公告 -->
    <view v-if="merchant?.notice" class="shop-notice">
      <text class="notice-icon">📢</text>
      <text class="notice-text">{{ merchant?.notice }}</text>
    </view>

    <!-- 配送信息 -->
    <view class="delivery-info">
      <view class="info-item">
        <text class="info-label">起送</text>
        <text class="info-value">¥{{ merchant?.min_order_amount || 0 }}</text>
      </view>
      <view class="info-divider" />
      <view class="info-item">
        <text class="info-label">配送</text>
        <text class="info-value">¥{{ merchant?.delivery_fee || 0 }}</text>
      </view>
      <view class="info-divider" />
      <view class="info-item">
        <text class="info-label">距离</text>
        <text class="info-value">{{ merchant?.distance || '0.0' }}km</text>
      </view>
      <view class="info-divider" />
      <view class="info-item">
        <text class="info-label">时间</text>
        <text class="info-value">{{ merchant?.delivery_time || '30' }}分钟</text>
      </view>
    </view>

    <!-- 商品区域 -->
    <view class="product-section">
      <!-- 左侧分类 -->
      <scroll-view class="category-list" scroll-y>
        <view
          v-for="cat in categories"
          :key="cat.id"
          class="category-item"
          :class="{ active: activeCategory === cat.id }"
          @click="activeCategory = cat.id"
        >
          <text>{{ cat.name }}</text>
          <view v-if="getCategoryCartCount(cat.id) > 0" class="category-badge">
            {{ getCategoryCartCount(cat.id) }}
          </view>
        </view>
      </scroll-view>

      <!-- 右侧商品 -->
      <scroll-view class="product-list" scroll-y @scrolltolower="loadMoreProducts">
        <view class="category-title">
          <text>{{ activeCategoryName }}</text>
          <text class="product-count">({{ filteredProducts.length }}款)</text>
        </view>

        <view v-for="product in filteredProducts" :key="product.id" class="product-card" @click="showProductDetail(product)">
          <image :src="product.image || '/static/default-product.png'" class="product-image" lazy-load />
          <view class="product-info">
            <text class="product-name">{{ product.name }}</text>
            <text class="product-desc">{{ product.description }}</text>
            <view class="product-tags">
              <text v-if="product.is_new" class="tag tag-new">新品</text>
              <text v-if="product.is_hot" class="tag tag-hot">热销</text>
              <text v-if="product.stock === 0" class="tag tag-sold">售罄</text>
            </view>
            <view class="product-footer">
              <view class="product-price">
                <text class="price-symbol">¥</text>
                <text class="price-value">{{ product.price }}</text>
                <text v-if="product.original_price" class="price-original">¥{{ product.original_price }}</text>
              </view>
              <view class="product-action">
                <view v-if="getCartQuantity(product.id) > 0" class="quantity-control">
                  <text class="btn-minus" @click.stop="decreaseCart(product)">-</text>
                  <text class="quantity">{{ getCartQuantity(product.id) }}</text>
                  <text class="btn-plus" @click.stop="increaseCart(product)">+</text>
                </view>
                <view v-else class="add-btn" @click.stop="addToCart(product)">
                  <text>+</text>
                </view>
              </view>
            </view>
          </view>
        </view>
      </scroll-view>
    </view>

    <!-- 购物车浮层 -->
    <view class="cart-bar" :class="{ expanded: showCartDetail }">
      <!-- 购物车图标 -->
      <view class="cart-main" @click="toggleCartDetail">
        <view class="cart-icon-wrap">
          <text class="cart-icon">🛒</text>
          <view v-if="cartTotalQuantity > 0" class="cart-badge">{{ cartTotalQuantity }}</view>
        </view>
        <view class="cart-info">
          <text class="cart-price">¥{{ cartTotalPrice }}</text>
          <text class="cart-tip">另需配送费¥{{ merchant?.delivery_fee || 0 }}</text>
        </view>
      </view>

      <!-- 结算按钮 -->
      <view class="checkout-btn" :class="{ disabled: !canCheckout }" @click="goCheckout">
        <text>{{ canCheckout ? '去结算' : `差¥${minOrderGap}起送` }}</text>
      </view>

      <!-- 购物车详情 -->
      <view v-if="showCartDetail" class="cart-detail">
        <view class="cart-header">
          <text class="cart-title">已选商品</text>
          <text class="cart-clear" @click="clearCart">清空</text>
        </view>
        <view class="cart-items">
          <view v-for="item in cartItems" :key="item.id" class="cart-item">
            <view class="item-info">
              <text class="item-name">{{ item.name }}</text>
              <text v-if="item.specDescription" class="item-spec">{{ item.specDescription }}</text>
            </view>
            <view class="item-control">
              <text class="btn-minus" @click="decreaseCart(item)">-</text>
              <text class="quantity">{{ item.quantity }}</text>
              <text class="btn-plus" @click="increaseCart(item)">+</text>
            </view>
            <text class="item-price">¥{{ (item.price * item.quantity).toFixed(2) }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 商品详情弹窗 -->
    <view v-if="selectedProduct" class="product-modal" @click="closeProductModal">
      <view class="modal-content" @click.stop>
        <image :src="selectedProduct.image" class="modal-image" mode="aspectFill" />
        <view class="modal-info">
          <text class="modal-name">{{ selectedProduct.name }}</text>
          <text class="modal-desc">{{ selectedProduct.description }}</text>
          <view class="modal-price">
            <text class="price-symbol">¥</text>
            <text class="price-value">{{ selectedProduct.price }}</text>
          </view>
        </view>
        <view class="modal-actions">
          <view class="quantity-row">
            <text class="quantity-label">数量</text>
            <view class="quantity-control">
              <text class="btn-minus" @click="modalQuantity = Math.max(1, modalQuantity - 1)">-</text>
              <text class="quantity">{{ modalQuantity }}</text>
              <text class="btn-plus" @click="modalQuantity++">+</text>
            </view>
          </view>
          <view class="modal-add-btn" @click="addToCartWithQuantity">
            <text>加入购物车</text>
          </view>
        </view>
        <view class="modal-close" @click="closeProductModal">
          <text>✕</text>
        </view>
      </view>
    </view>

    <!-- 规格选择弹窗 -->
    <SpecSelector
      :visible="showSpecSelector"
      :product="specProduct"
      :onClose="closeSpecSelector"
      :onConfirm="handleSpecConfirm"
    />
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { onShow, onShareAppMessage } from '@dcloudio/uni-app'
import SpecSelector from '@/components/common/SpecSelector.vue'
import { shareMerchant, showShareMenu } from '@/utils/share'

const merchantId = ref('')
const merchant = ref<any>(null)
const categories = ref<any[]>([])
const products = ref<any[]>([])
const cartItems = ref<Map<string, { id: string; productId: string; name: string; price: number; quantity: number; specDescription?: string }>>(new Map())
const activeCategory = ref('')
const selectedProduct = ref<any>(null)
const modalQuantity = ref(1)
const showCartDetail = ref(false)
const isFavorite = ref(false)

// SpecSelector state
const showSpecSelector = ref(false)
const specProduct = ref<any>(null)

const activeCategoryName = computed(() => {
  return categories.value.find(c => c.id === activeCategory.value)?.name || ''
})

const filteredProducts = computed(() => {
  if (!activeCategory.value) return products.value
  return products.value.filter(p => p.category_id === activeCategory.value)
})

const cartTotalQuantity = computed(() => {
  let total = 0
  cartItems.value.forEach(item => total += item.quantity)
  return total
})

const cartTotalPrice = computed(() => {
  let total = 0
  cartItems.value.forEach(item => total += item.price * item.quantity)
  return total.toFixed(2)
})

const minOrderGap = computed(() => {
  const minAmount = merchant.value?.min_order_amount || 0
  return Math.max(0, minAmount - parseFloat(cartTotalPrice.value)).toFixed(2)
})

const canCheckout = computed(() => {
  return cartTotalQuantity.value > 0 && parseFloat(cartTotalPrice.value) >= (merchant.value?.min_order_amount || 0)
})

onMounted(async () => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1] as any
  merchantId.value = currentPage.$page?.options?.id || '1'
  await loadMerchantData()
})

onShow(() => {
  // Enable share menu in WeChat Mini Program
  showShareMenu()
})

// Define share handler for WeChat Mini Program
onShareAppMessage(() => {
  if (merchant.value) {
    return shareMerchant({
      id: merchant.value.id,
      name: merchant.value.name,
      logo: merchant.value.logo,
      image_url: merchant.value.logo
    })
  }
  return {
    title: '同城生活 - 您身边的本地生活服务平台',
    path: '/pages/index/index'
  }
})

async function loadMerchantData() {
  merchant.value = {
    id: merchantId.value,
    name: '肯德基(西湖店)',
    logo: '',
    rating: 4.8,
    sales: 1200,
    delivery_fee: 3,
    min_order_amount: 20,
    distance: 1.2,
    delivery_time: 30,
    notice: '营业时间: 09:00-22:00，支持堂食和外卖',
  }

  categories.value = [
    { id: 'hot', name: '热销' },
    { id: 'combo', name: '套餐' },
    { id: 'burger', name: '汉堡' },
    { id: 'snack', name: '小食' },
    { id: 'drink', name: '饮品' },
  ]

  products.value = [
    { id: 'p1', name: '香辣鸡腿堡套餐', description: '含薯条+可乐', image: '', price: 35, original_price: 42, category_id: 'hot', is_hot: true,
      specs: [
        { id: 'size', name: '份量', required: true, multiple: false, options: [
          { id: 's1', name: '单人餐', price: 0 },
          { id: 's2', name: '双人餐', price: 25 },
          { id: 's3', name: '家庭餐', price: 50 }
        ]},
        { id: 'spice', name: '辣度', required: false, multiple: false, options: [
          { id: 'sp1', name: '不辣', price: 0 },
          { id: 'sp2', name: '微辣', price: 0 },
          { id: 'sp3', name: '中辣', price: 0 },
          { id: 'sp4', name: '特辣', price: 0 }
        ]}
      ]
    },
    { id: 'p2', name: '劲脆鸡腿堡', description: '外酥里嫩', image: '', price: 18, category_id: 'burger', is_new: true },
    { id: 'p3', name: '新奥尔良烤鸡腿堡', description: '经典美味', image: '', price: 19, category_id: 'burger',
      specs: [
        { id: 'add', name: '加料', required: false, multiple: true, options: [
          { id: 'a1', name: '加芝士', price: 3 },
          { id: 'a2', name: '加培根', price: 5 },
          { id: 'a3', name: '加蛋', price: 3 }
        ]}
      ]
    },
    { id: 'p4', name: '双人超值套餐', description: '两份汉堡+两杯可乐', image: '', price: 59, original_price: 68, category_id: 'combo' },
    { id: 'p5', name: '薯条(中)', description: '香脆可口', image: '', price: 10, category_id: 'snack',
      specs: [
        { id: 'ketchup', name: '番茄酱', required: false, multiple: false, options: [
          { id: 'k1', name: '不加', price: 0 },
          { id: 'k2', name: '加一份', price: 1 },
          { id: 'k3', name: '加两份', price: 2 }
        ]}
      ]
    },
    { id: 'p6', name: '上校鸡块(6块)', description: '经典小食', image: '', price: 15, category_id: 'snack' },
    { id: 'p7', name: '可乐(中)', description: '冰爽解渴', image: '', price: 8, category_id: 'drink',
      specs: [
        { id: 'ice', name: '冰度', required: true, multiple: false, options: [
          { id: 'i1', name: '正常冰', price: 0 },
          { id: 'i2', name: '少冰', price: 0 },
          { id: 'i3', name: '去冰', price: 0 }
        ]},
        { id: 'temp', name: '温度', required: true, multiple: false, options: [
          { id: 't1', name: '冷饮', price: 0 },
          { id: 't2', name: '常温', price: 0 }
        ]}
      ]
    },
    { id: 'p8', name: '九珍果汁', description: '营养健康', image: '', price: 12, category_id: 'drink' },
  ]

  activeCategory.value = categories.value[0]?.id
}

function getCategoryCartCount(categoryId: string): number {
  let count = 0
  const categoryProducts = products.value.filter(p => p.category_id === categoryId)
  categoryProducts.forEach(p => {
    count += getCartQuantity(p.id)
  })
  return count
}

function addToCart(product: any, quantity: number = 1, specs: any = null) {
  // Create unique cart key: productId + specs hash
  let cartKey = product.id
  let specDescription = ''

  if (specs && Object.keys(specs).length > 0) {
    // Build spec description for display
    const specParts: string[] = []
    Object.values(specs).forEach((spec: any) => {
      if (spec.optionNames && spec.optionNames.length > 0) {
        specParts.push(spec.optionNames.join(','))
      }
    })
    specDescription = specParts.join('/')
    // Use product id + spec description as unique key
    cartKey = `${product.id}_${specDescription}`
  }

  const existing = cartItems.value.get(cartKey)
  if (existing) {
    cartItems.value.set(cartKey, { ...existing, quantity: existing.quantity + quantity })
  } else {
    cartItems.value.set(cartKey, {
      id: cartKey,
      productId: product.id,
      name: product.name,
      price: specs?.totalPrice ? specs.totalPrice / quantity : product.price,
      quantity: quantity,
      specDescription: specDescription
    })
  }
}

function increaseCart(product: any) {
  addToCart(product)
}

function decreaseCart(product: any) {
  const existing = cartItems.value.get(product.id)
  if (existing && existing.quantity > 1) {
    cartItems.value.set(product.id, { ...existing, quantity: existing.quantity - 1 })
  } else {
    cartItems.value.delete(product.id)
  }
}

function getCartQuantity(productId: string): number {
  let total = 0
  cartItems.value.forEach((item) => {
    if (item.productId === productId || item.id === productId) {
      total += item.quantity
    }
  })
  return total
}

function clearCart() {
  cartItems.value.clear()
  showCartDetail.value = false
}

function toggleCartDetail() {
  showCartDetail.value = !showCartDetail.value
}

function showProductDetail(product: any) {
  // Check if product has specs
  if (product.specs && product.specs.length > 0) {
    // Show spec selector
    specProduct.value = product
    showSpecSelector.value = true
  } else {
    // Show simple modal for products without specs
    selectedProduct.value = product
    modalQuantity.value = getCartQuantity(product.id) || 1
  }
}

function closeProductModal() {
  selectedProduct.value = null
}

function addToCartWithQuantity() {
  if (selectedProduct.value) {
    for (let i = 0; i < modalQuantity.value; i++) {
      addToCart(selectedProduct.value)
    }
    closeProductModal()
  }
}

function toggleFavorite() {
  isFavorite.value = !isFavorite.value
}

function shareShop() {
  // In WeChat Mini Program, share is triggered via the top-right menu
  // Show a tip to guide users
  uni.showToast({
    title: '点击右上角"..."分享给好友',
    icon: 'none',
    duration: 2000
  })
}

function goCheckout() {
  if (!canCheckout.value) return
  uni.navigateTo({ url: '/pages/order/confirm' })
}

function loadMoreProducts() {
  // TODO: 加载更多商品
}

function handleSpecConfirm(selection: any) {
  // Find the product and add to cart with specs
  const product = products.value.find(p => p.id === selection.productId)
  if (product) {
    addToCart(product, selection.quantity, selection)
    uni.showToast({ title: '已加入购物车', icon: 'success' })
  }
}

function closeSpecSelector() {
  showSpecSelector.value = false
  specProduct.value = null
}
</script>

<style scoped>
@import '@/styles/variables.scss';

.page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: $bg-secondary;
}

/* 店铺头部 */
.shop-header {
  position: relative;
  height: 320rpx;
}

.shop-banner {
  width: 100%;
  height: 100%;
}

.shop-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(to bottom, rgba(0,0,0,0.3), rgba(0,0,0,0.7));
}

.shop-info {
  position: absolute;
  bottom: 20rpx;
  left: 20rpx;
  right: 80rpx;
  display: flex;
  align-items: flex-end;
}

.shop-logo {
  width: 100rpx;
  height: 100rpx;
  border-radius: $radius-md;
  border: 4rpx solid #fff;
}

.shop-detail {
  flex: 1;
  margin-left: 16rpx;
  color: #fff;
}

.shop-name {
  font-size: 32rpx;
  font-weight: 600;
  display: block;
}

.shop-meta {
  margin-top: 8rpx;
  font-size: 24rpx;
  opacity: 0.9;
}

.rating {
  margin-right: 20rpx;
}

.header-actions {
  position: absolute;
  top: 20rpx;
  right: 20rpx;
  display: flex;
}

.action-btn {
  width: 60rpx;
  height: 60rpx;
  background: rgba(255,255,255,0.9);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-left: 16rpx;
}

/* 店铺公告 */
.shop-notice {
  display: flex;
  align-items: center;
  background: #fffbe8;
  padding: 16rpx 20rpx;
}

.notice-icon {
  margin-right: 10rpx;
}

.notice-text {
  flex: 1;
  font-size: 24rpx;
  color: #d48806;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 配送信息 */
.delivery-info {
  display: flex;
  align-items: center;
  background: $bg-primary;
  padding: 20rpx;
}

.info-item {
  flex: 1;
  text-align: center;
}

.info-label {
  font-size: 22rpx;
  color: $text-tertiary;
  display: block;
}

.info-value {
  font-size: 28rpx;
  color: $text-primary;
  font-weight: 500;
}

.info-divider {
  width: 1rpx;
  height: 40rpx;
  background: $border-primary;
}

/* 商品区域 */
.product-section {
  flex: 1;
  display: flex;
  overflow: hidden;
  margin-top: 20rpx;
}

.category-list {
  width: 180rpx;
  background: $bg-primary;
}

.category-item {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 30rpx 16rpx;
  font-size: 26rpx;
  color: $text-secondary;
  position: relative;
}

.category-item.active {
  background: $bg-secondary;
  color: $primary;
  font-weight: 500;
}

.category-badge {
  position: absolute;
  right: 10rpx;
  top: 20rpx;
  background: $error;
  color: #fff;
  font-size: 20rpx;
  padding: 2rpx 8rpx;
  border-radius: 20rpx;
  min-width: 28rpx;
  text-align: center;
}

.product-list {
  flex: 1;
  background: $bg-secondary;
  padding: 0 20rpx;
}

.category-title {
  padding: 20rpx 0;
  font-size: 28rpx;
  font-weight: 500;
  color: $text-primary;
}

.product-count {
  font-size: 24rpx;
  color: $text-tertiary;
  font-weight: normal;
}

.product-card {
  display: flex;
  background: $bg-primary;
  border-radius: $radius-md;
  padding: 20rpx;
  margin-bottom: 16rpx;
}

.product-image {
  width: 160rpx;
  height: 160rpx;
  border-radius: $radius-sm;
  background: $bg-secondary;
}

.product-info {
  flex: 1;
  margin-left: 16rpx;
  display: flex;
  flex-direction: column;
}

.product-name {
  font-size: 28rpx;
  font-weight: 500;
  color: $text-primary;
}

.product-desc {
  font-size: 22rpx;
  color: $text-tertiary;
  margin-top: 8rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-tags {
  margin-top: 8rpx;
}

.tag {
  font-size: 20rpx;
  padding: 4rpx 8rpx;
  border-radius: 4rpx;
  margin-right: 8rpx;
}

.tag-new {
  background: $primary;
  color: #fff;
}

.tag-hot {
  background: $secondary;
  color: #fff;
}

.tag-sold {
  background: $text-tertiary;
  color: #fff;
}

.product-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: auto;
}

.product-price {
  display: flex;
  align-items: baseline;
}

.price-symbol {
  font-size: 22rpx;
  color: $error;
}

.price-value {
  font-size: 32rpx;
  color: $error;
  font-weight: 600;
}

.price-original {
  font-size: 22rpx;
  color: $text-tertiary;
  text-decoration: line-through;
  margin-left: 8rpx;
}

.add-btn {
  width: 48rpx;
  height: 48rpx;
  background: $primary;
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
}

.quantity-control {
  display: flex;
  align-items: center;
}

.btn-minus, .btn-plus {
  width: 44rpx;
  height: 44rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
}

.btn-minus {
  background: $bg-secondary;
  color: $text-secondary;
}

.btn-plus {
  background: $primary;
  color: #fff;
}

.quantity {
  margin: 0 16rpx;
  font-size: 26rpx;
  color: $text-primary;
}

/* 购物车浮层 */
.cart-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #333;
  z-index: 100;
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom);
}

.cart-main {
  display: flex;
  align-items: center;
  padding: 16rpx 20rpx;
}

.cart-icon-wrap {
  position: relative;
  width: 80rpx;
  height: 80rpx;
  background: $primary;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cart-icon {
  font-size: 40rpx;
}

.cart-badge {
  position: absolute;
  top: -8rpx;
  right: -8rpx;
  background: $error;
  color: #fff;
  font-size: 20rpx;
  padding: 4rpx 12rpx;
  border-radius: 20rpx;
  min-width: 32rpx;
  text-align: center;
}

.cart-info {
  flex: 1;
  margin-left: 16rpx;
  color: #fff;
}

.cart-price {
  font-size: 36rpx;
  font-weight: 600;
}

.cart-tip {
  font-size: 22rpx;
  opacity: 0.7;
  display: block;
}

.checkout-btn {
  background: $primary;
  color: #fff;
  padding: 28rpx 60rpx;
  font-size: 30rpx;
  font-weight: 500;
}

.checkout-btn.disabled {
  background: #666;
}

.cart-detail {
  background: #fff;
  border-radius: 24rpx 24rpx 0 0;
  max-height: 60vh;
  overflow: auto;
}

.cart-header {
  display: flex;
  justify-content: space-between;
  padding: 20rpx;
  border-bottom: 1rpx solid $border-primary;
}

.cart-title {
  font-size: 28rpx;
  font-weight: 500;
}

.cart-clear {
  font-size: 24rpx;
  color: $text-tertiary;
}

.cart-items {
  padding: 0 20rpx;
}

.cart-item {
  display: flex;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1rpx solid $border-primary;
}

.item-info {
  flex: 1;
}

.item-name {
  font-size: 26rpx;
  display: block;
}

.item-spec {
  font-size: 22rpx;
  color: $text-tertiary;
  margin-top: 4rpx;
  display: block;
}

.item-control {
  display: flex;
  align-items: center;
}

.item-price {
  width: 100rpx;
  text-align: right;
  font-size: 26rpx;
  color: $error;
}

/* 商品弹窗 */
.product-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  z-index: 200;
  display: flex;
  align-items: flex-end;
}

.modal-content {
  background: #fff;
  border-radius: 24rpx 24rpx 0 0;
  width: 100%;
  padding: 30rpx;
  position: relative;
}

.modal-image {
  width: 100%;
  height: 400rpx;
  border-radius: $radius-lg;
}

.modal-info {
  padding: 20rpx 0;
}

.modal-name {
  font-size: 32rpx;
  font-weight: 600;
}

.modal-desc {
  font-size: 26rpx;
  color: $text-secondary;
  margin-top: 10rpx;
}

.modal-price {
  margin-top: 16rpx;
}

.modal-actions {
  margin-top: 30rpx;
}

.quantity-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 0;
}

.quantity-label {
  font-size: 28rpx;
}

.modal-add-btn {
  background: $primary;
  color: #fff;
  text-align: center;
  padding: 24rpx;
  border-radius: $radius-full;
  font-size: 30rpx;
  font-weight: 500;
  margin-top: 20rpx;
}

.modal-close {
  position: absolute;
  top: 20rpx;
  right: 20rpx;
  width: 48rpx;
  height: 48rpx;
  background: rgba(0,0,0,0.5);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
}
</style>