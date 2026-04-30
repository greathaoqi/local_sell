<script setup lang="ts">
import { ref, onMounted } from 'vue'

const stats = ref({
  totalMerchants: 0,
  activeMerchants: 0,
  todayOrders: 0,
  todayRevenue: '0.00',
})

onMounted(async () => {
  // TODO: 获取统计数据
  stats.value = {
    totalMerchants: 100,
    activeMerchants: 80,
    todayOrders: 500,
    todayRevenue: '15000.00',
  }
})
</script>

<template>
  <div class="dashboard">
    <h2 class="page-title">数据看板</h2>

    <el-row :gutter="20">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #1890ff;">
              <el-icon size="32"><Shop /></el-icon>
            </div>
            <div class="stat-info">
              <p class="stat-value">{{ stats.totalMerchants }}</p>
              <p class="stat-label">商家总数</p>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #52c41a;">
              <el-icon size="32"><CircleCheck /></el-icon>
            </div>
            <div class="stat-info">
              <p class="stat-value">{{ stats.activeMerchants }}</p>
              <p class="stat-label">营业商家</p>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #faad14;">
              <el-icon size="32"><List /></el-icon>
            </div>
            <div class="stat-info">
              <p class="stat-value">{{ stats.todayOrders }}</p>
              <p class="stat-label">今日订单</p>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #722ed1;">
              <el-icon size="32"><Money /></el-icon>
            </div>
            <div class="stat-info">
              <p class="stat-value">{{ stats.todayRevenue }}</p>
              <p class="stat-label">今日营收</p>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="chart-card">
      <template #header>
        <span>订单趋势</span>
      </template>
      <div class="chart-placeholder">
        <p>图表区域（接入ECharts）</p>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.dashboard {
  padding: 0;
}

.page-title {
  font-size: 20px;
  margin-bottom: 20px;
}

.stat-card {
  margin-bottom: 20px;
}

.stat-content {
  display: flex;
  align-items: center;
}

.stat-icon {
  width: 64px;
  height: 64px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.stat-info {
  margin-left: 16px;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  margin: 0;
}

.stat-label {
  font-size: 14px;
  color: #999;
  margin: 4px 0 0 0;
}

.chart-card {
  margin-top: 20px;
}

.chart-placeholder {
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
}
</style>