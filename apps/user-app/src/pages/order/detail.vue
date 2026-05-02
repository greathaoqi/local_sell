<template>
  <view class="container">
    <!-- 商家信息 -->
    <view class="merchant-info">
      <image :src="order?.merchant_logo" class="merchant-logo" />
      <text class="merchant-name">{{ order?.merchant_name }}</text>
    </view>

    <!-- 订单状态 -->
    <view class="status-card">
      <text class="status-icon">{{ getStatusIcon(order?.status) }}</text>
      <text class="status-text">{{ getStatusText(order?.status) }}</text>
      <text v-if="order?.status === 'delivering'" class="status-tip">预计{{ order?.estimated_time }}送达</text>
    </view>

    <!-- 配送信息 -->
    <view class="delivery-card">
      <text class="card-title">配送信息</text>
      <view class="delivery-info">
        <text class="delivery-name">{{ order?.address?.name }} {{ order?.address?.phone }}</text>
        <text class="delivery-address">{{ order?.address?.address }}</text>
      </view>
    </view>

    <!-- 商品列表 -->
    <view class="products-card">
      <text class="card-title">商品列表</text>
      <view v-for="item in order?.items" :key="item.id" class="product-item">
        <image :src="item.image" class="product-image" />
        <view class="product-info">
          <text class="product-name">{{ item.name }}</text>
          <text class="product-quantity">x{{ item.quantity }}</text>
        </view>
        <text class="product-price">¥{{ item.price }}</text>
      </view>
    </view>

    <!-- 订单信息 -->
    <view class="info-card">
      <view class="info-row">
        <text class="info-label">订单编号</text>
        <text class="info-value">{{ order?.order_no }}</text>
        <text class="copy-btn" @click="copyOrderNo">复制</text>
      </view>
      <view class="info-row">
        <text class="info-label">下单时间</text>
        <text class="info-value">{{ order?.created_at }}</text>
      </view>
      <view class="info-row">
        <text class="info-label">支付方式</text>
        <text class="info-value">{{ order?.pay_method || '微信支付' }}</text>
      </view>
    </view>

    <!-- 费用明细 -->
    <view class="info-card">
      <view class="info-row">
        <text class="info-label">商品金额</text>
        <text class="info-value">¥{{ order?.product_amount }}</text>
      </view>
      <view class="info-row">
        <text class="info-label">配送费</text>
        <text class="info-value">¥{{ order?.delivery_fee }}</text>
      </view>
      <view class="info-row total">
        <text class="info-label">实付金额</text>
        <text class="info-value">¥{{ order?.total_amount }}</text>
      </view>
    </view>

    <!-- 底部操作 -->
    <view class="bottom-bar">
      <text v-if="order?.status === 'pending'" class="primary-btn" @click="payOrder">立即支付</text>
      <text v-if="order?.status === 'completed'" class="secondary-btn" @click="reviewOrder">评价订单</text>
      <text v-if="['completed', 'cancelled'].includes(order?.status)" class="secondary-btn" @click="reorder">再来一单</text>
      <text v-if="order?.status === 'pending'" class="secondary-btn" @click="cancelOrder">取消订单</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { onShow, onShareAppMessage } from '@dcloudio/uni-app'
import { wsService } from '@/utils/websocket'
import { shareOrder, showShareMenu } from '@/utils/share'

const order = ref<any>(null)
const orderId = ref('')

// Status update handler
const handleStatusUpdate = (data: any) => {
  if (data.orderId === orderId.value || data.orderId === order.value?.id) {
    order.value = { ...order.value, status: data.status }
    uni.showToast({ title: '订单状态更新', icon: 'none' })
  }
}

onMounted(async () => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1] as any
  orderId.value = currentPage.$page?.options?.id || '1'

  await loadOrderDetail()

  // Connect WebSocket and join order room
  try {
    await wsService.connect()
    wsService.joinOrder(orderId.value)

    // Listen for order status updates
    wsService.onOrderStatus(handleStatusUpdate)
  } catch (e) {
    console.error('WebSocket connection failed:', e)
  }
})

onUnmounted(() => {
  wsService.leaveOrder(orderId.value)
  wsService.off('order-status', handleStatusUpdate)
})

onShow(() => {
  // Enable share menu in WeChat Mini Program
  showShareMenu()
})

// Define share handler for WeChat Mini Program
onShareAppMessage(() => {
  if (order.value) {
    return shareOrder({
      id: order.value.id,
      order_no: order.value.order_no,
      merchant_name: order.value.merchant_name,
      merchant_id: order.value.merchant_id,
      total_amount: order.value.total_amount
    })
  }
  return {
    title: '同城生活 - 您身边的本地生活服务平台',
    path: '/pages/index/index'
  }
})

async function loadOrderDetail() {
  order.value = {
    id: orderId.value,
    order_no: '202404300001',
    merchant_name: '肯德基(西湖店)',
    merchant_logo: '',
    status: 'delivering',
    estimated_time: '15分钟',
    address: {
      name: '张三',
      phone: '138****8000',
      address: '浙江省杭州市西湖区文三路138号',
    },
    items: [
      { id: '1', name: '香辣鸡腿堡', image: '', price: 18, quantity: 1 },
      { id: '2', name: '薯条(中)', image: '', price: 10, quantity: 1 },
      { id: '3', name: '可乐(中)', image: '', price: 8, quantity: 1 },
    ],
    product_amount: 36,
    delivery_fee: 3,
    total_amount: 39,
    created_at: '2024-04-30 12:00:00',
    pay_method: '微信支付',
  }
}

function getStatusIcon(status: string): string {
  const map: Record<string, string> = {
    pending: '💳',
    paid: '✅',
    delivering: '🛵',
    completed: '⭐',
    cancelled: '❌',
  }
  return map[status] || '📦'
}

function getStatusText(status: string): string {
  const map: Record<string, string> = {
    pending: '待支付',
    paid: '已支付',
    accepted: '已接单',
    preparing: '制作中',
    delivering: '配送中',
    completed: '已完成',
    cancelled: '已取消',
  }
  return map[status] || status
}

function copyOrderNo() {
  uni.setClipboardData({ data: order.value?.order_no })
  uni.showToast({ title: '已复制' })
}

function payOrder() {
  uni.navigateTo({ url: `/pages/order/pay?id=${orderId.value}` })
}

function reviewOrder() {
  uni.navigateTo({ url: `/pages/order/review?id=${orderId.value}` })
}

function reorder() {
  uni.showToast({ title: '已加入购物车' })
}

function cancelOrder() {
  uni.showModal({
    title: '确认取消',
    content: '确定要取消这个订单吗?',
    success: (res) => {
      if (res.confirm) {
        order.value.status = 'cancelled'
        uni.showToast({ title: '订单已取消' })
      }
    }
  })
}
</script>

<style scoped>
.container {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 120rpx;
}

.merchant-info {
  display: flex;
  align-items: center;
  padding: 30rpx;
  background: #fff;
}

.merchant-logo {
  width: 80rpx;
  height: 80rpx;
  border-radius: 12rpx;
  background: #f5f5f5;
}

.merchant-name {
  margin-left: 20rpx;
  font-size: 32rpx;
  font-weight: bold;
}

.status-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40rpx;
  background: linear-gradient(135deg, #1890ff, #722ed1);
  color: #fff;
}

.status-icon {
  font-size: 80rpx;
}

.status-text {
  font-size: 36rpx;
  font-weight: bold;
  margin: 20rpx 0 10rpx;
}

.status-tip {
  font-size: 26rpx;
  opacity: 0.8;
}

.delivery-card, .products-card, .info-card {
  background: #fff;
  margin: 20rpx;
  border-radius: 16rpx;
  padding: 30rpx;
}

.card-title {
  font-size: 28rpx;
  font-weight: bold;
  display: block;
  margin-bottom: 20rpx;
}

.delivery-info {
  display: flex;
  flex-direction: column;
}

.delivery-name {
  font-size: 28rpx;
  margin-bottom: 10rpx;
}

.delivery-address {
  font-size: 26rpx;
  color: #666;
}

.product-item {
  display: flex;
  align-items: center;
  padding: 20rpx 0;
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

.info-row {
  display: flex;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1px solid #f5f5f5;
}

.info-row:last-child {
  border-bottom: none;
}

.info-label {
  width: 160rpx;
  font-size: 28rpx;
  color: #666;
}

.info-value {
  flex: 1;
  font-size: 28rpx;
  color: #333;
}

.copy-btn {
  color: #1890ff;
  font-size: 26rpx;
}

.info-row.total .info-label {
  font-weight: bold;
}

.info-row.total .info-value {
  font-weight: bold;
  color: #ff4d4f;
}

.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: flex-end;
  gap: 20rpx;
  padding: 20rpx 30rpx;
  background: #fff;
  box-shadow: 0 -2rpx 10rpx rgba(0,0,0,0.05);
}

.primary-btn {
  background: #1890ff;
  color: #fff;
  padding: 20rpx 40rpx;
  border-radius: 40rpx;
  font-size: 28rpx;
}

.secondary-btn {
  border: 1px solid #1890ff;
  color: #1890ff;
  padding: 18rpx 40rpx;
  border-radius: 40rpx;
  font-size: 28rpx;
}
</style>
