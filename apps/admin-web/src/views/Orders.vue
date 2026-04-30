<script setup lang="ts">
import { ref, onMounted } from 'vue'

const orders = ref<any[]>([])
const loading = ref(false)

onMounted(async () => {
  // TODO: 获取订单列表
  orders.value = [
    { id: '1', orderNo: '202401010001', user: '用户A', merchant: '肯德基', amount: 35.5, status: 'completed', createdAt: '2024-01-01 12:00' },
    { id: '2', orderNo: '202401010002', user: '用户B', merchant: '瑞幸咖啡', amount: 25.0, status: 'delivering', createdAt: '2024-01-01 12:30' },
    { id: '3', orderNo: '202401010003', user: '用户C', merchant: '新商家', amount: 50.0, status: 'pending', createdAt: '2024-01-01 13:00' },
  ]
})
</script>

<template>
  <div class="orders-page">
    <h2 class="page-title">订单管理</h2>

    <el-table :data="orders" v-loading="loading" stripe>
      <el-table-column prop="orderNo" label="订单号" width="150" />
      <el-table-column prop="user" label="用户" />
      <el-table-column prop="merchant" label="商家" />
      <el-table-column prop="amount" label="金额">
        <template #default="{ row }">
          ¥{{ row.amount }}
        </template>
      </el-table-column>
      <el-table-column prop="status" label="状态">
        <template #default="{ row }">
          <el-tag v-if="row.status === 'pending'" type="warning">待支付</el-tag>
          <el-tag v-else-if="row.status === 'paid'" type="info">已支付</el-tag>
          <el-tag v-else-if="row.status === 'delivering'" type="primary">配送中</el-tag>
          <el-tag v-else-if="row.status === 'completed'" type="success">已完成</el-tag>
          <el-tag v-else type="danger">已取消</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createdAt" label="创建时间" />
      <el-table-column label="操作" width="100">
        <template #default="{ row }">
          <el-button type="primary" size="small" link>详情</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<style scoped>
.orders-page {
  padding: 0;
}

.page-title {
  font-size: 20px;
  margin-bottom: 20px;
}
</style>