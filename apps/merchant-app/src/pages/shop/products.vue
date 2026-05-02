<template>
  <view class="container">
    <view class="header">
      <text class="title">商品管理</text>
      <button class="add-btn" @click="addProduct">+ 添加商品</button>
    </view>

    <view class="product-list">
      <view v-if="products.length === 0" class="empty">
        <text class="empty-text">暂无商品</text>
        <button class="empty-btn" @click="addProduct">添加第一个商品</button>
      </view>

      <view v-for="p in products" :key="p.id" class="product-item" @click="editProduct(p.id)">
        <image :src="p.image || 'https://via.placeholder.com/100/f5f5f5/999999?text=%F0%9F%93%A6'" class="product-img" />
        <view class="product-info">
          <text class="product-name">{{ p.name }}</text>
          <text class="product-price">¥{{ p.price }}</text>
          <text class="product-stock">库存: {{ p.stock }}</text>
        </view>
        <view class="product-status">
          <text :class="{ active: p.status === 'active' }">{{ p.status === 'active' ? '上架' : '下架' }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const products = ref<any[]>([])

onMounted(() => {
  // TODO: 从API获取商品列表
  products.value = [
    { id: '1', name: '招牌套餐A', price: 25.00, stock: 100, status: 'active', image: '' },
    { id: '2', name: '单人套餐B', price: 18.00, stock: 50, status: 'active', image: '' },
  ]
})

function addProduct() {
  uni.showToast({ title: '添加商品功能开发中', icon: 'none' })
}

function editProduct(id: string) {
  uni.showToast({ title: '编辑商品功能开发中', icon: 'none' })
}
</script>

<style scoped>
.container {
  padding: 20rpx;
  background: #f5f5f5;
  min-height: 100vh;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx;
  background: #fff;
  border-radius: 16rpx;
  margin-bottom: 20rpx;
}

.title {
  font-size: 32rpx;
  font-weight: bold;
}

.add-btn {
  background: #1890ff;
  color: #fff;
  font-size: 24rpx;
  padding: 12rpx 24rpx;
  border-radius: 8rpx;
}

.product-list {
  background: #fff;
  border-radius: 16rpx;
  padding: 20rpx;
}

.empty {
  text-align: center;
  padding: 100rpx 0;
}

.empty-text {
  color: #999;
  font-size: 28rpx;
}

.empty-btn {
  margin-top: 30rpx;
  background: #1890ff;
  color: #fff;
  font-size: 26rpx;
  padding: 20rpx 40rpx;
  border-radius: 8rpx;
}

.product-item {
  display: flex;
  align-items: center;
  padding: 20rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.product-img {
  width: 100rpx;
  height: 100rpx;
  border-radius: 8rpx;
  background: #f5f5f5;
}

.product-info {
  flex: 1;
  margin-left: 20rpx;
}

.product-name {
  font-size: 28rpx;
  font-weight: 500;
  display: block;
}

.product-price {
  font-size: 26rpx;
  color: #ff9500;
  margin-top: 8rpx;
  display: block;
}

.product-stock {
  font-size: 22rpx;
  color: #999;
  margin-top: 4rpx;
  display: block;
}

.product-status text {
  font-size: 24rpx;
  color: #999;
  padding: 8rpx 16rpx;
  border-radius: 4rpx;
  background: #f5f5f5;
}

.product-status text.active {
  color: #52c41a;
  background: #f6ffed;
}
</style>