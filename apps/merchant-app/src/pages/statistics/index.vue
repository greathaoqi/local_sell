<template>
  <view class="container">
    <view class="header">
      <text class="title">经营数据</text>
      <text class="date">{{ currentDate }}</text>
    </view>

    <view class="summary-card">
      <view class="summary-item">
        <text class="label">今日营业额</text>
        <text class="value">¥{{ todayRevenue }}</text>
      </view>
      <view class="summary-item">
        <text class="label">今日订单</text>
        <text class="value">{{ todayOrders }}单</text>
      </view>
      <view class="summary-item">
        <text class="label">客单价</text>
        <text class="value">¥{{ avgPrice }}</text>
      </view>
    </view>

    <view class="chart-card">
      <text class="card-title">近7天营业额</text>
      <view class="simple-chart">
        <view v-for="(d, i) in weekData" :key="i" class="bar-item">
          <view class="bar" :style="{ height: d.height + '%' }"></view>
          <text class="bar-label">{{ d.day }}</text>
        </view>
      </view>
    </view>

    <view class="rank-card">
      <text class="card-title">热销商品TOP5</text>
      <view v-for="(p, i) in topProducts" :key="i" class="rank-item">
        <text class="rank-num">{{ i + 1 }}</text>
        <text class="rank-name">{{ p.name }}</text>
        <text class="rank-sales">{{ p.sales }}份</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

const currentDate = ref('')
const todayRevenue = ref('0.00')
const todayOrders = ref(0)
const avgPrice = computed(() => {
  if (todayOrders.value === 0) return '0.00'
  return (parseFloat(todayRevenue.value) / todayOrders.value).toFixed(2)
})

const weekData = ref<any[]>([])
const topProducts = ref<any[]>([])

onMounted(() => {
  const now = new Date()
  currentDate.value = `${now.getMonth() + 1}月${now.getDate()}日`

  todayRevenue.value = '458.00'
  todayOrders.value = 12

  weekData.value = [
    { day: '周一', height: 40 },
    { day: '周二', height: 60 },
    { day: '周三', height: 45 },
    { day: '周四', height: 80 },
    { day: '周五', height: 70 },
    { day: '周六', height: 90 },
    { day: '周日', height: 55 },
  ]

  topProducts.value = [
    { name: '招牌套餐A', sales: 35 },
    { name: '单人套餐B', sales: 28 },
    { name: '冰镇饮料', sales: 45 },
    { name: '特色小吃', sales: 20 },
    { name: '甜点', sales: 15 },
  ]
})
</script>

<style scoped>
.container {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 20rpx;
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

.date {
  font-size: 24rpx;
  color: #666;
}

.summary-card {
  display: flex;
  background: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
}

.summary-item {
  flex: 1;
  text-align: center;
}

.label {
  font-size: 24rpx;
  color: #666;
  display: block;
}

.value {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
  margin-top: 16rpx;
  display: block;
}

.chart-card, .rank-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
}

.card-title {
  font-size: 28rpx;
  font-weight: bold;
  display: block;
  margin-bottom: 20rpx;
}

.simple-chart {
  display: flex;
  justify-content: space-around;
  height: 200rpx;
  align-items: flex-end;
}

.bar-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 60rpx;
}

.bar {
  width: 40rpx;
  background: linear-gradient(to top, #1890ff, #40a9ff);
  border-radius: 4rpx 4rpx 0 0;
  min-height: 20rpx;
}

.bar-label {
  font-size: 20rpx;
  color: #666;
  margin-top: 10rpx;
}

.rank-item {
  display: flex;
  align-items: center;
  padding: 16rpx 0;
  border-bottom: 1rpx solid #f0f0f0;
}

.rank-num {
  width: 40rpx;
  height: 40rpx;
  background: #ff9500;
  color: #fff;
  border-radius: 8rpx;
  text-align: center;
  line-height: 40rpx;
  font-size: 24rpx;
}

.rank-name {
  flex: 1;
  font-size: 26rpx;
  margin-left: 20rpx;
}

.rank-sales {
  font-size: 24rpx;
  color: #666;
}
</style>