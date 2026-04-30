<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const merchants = ref<any[]>([])
const loading = ref(false)
const statusFilter = ref('')

onMounted(async () => {
  // TODO: 获取商家列表
  merchants.value = [
    { id: '1', name: '肯德基(西湖店)', phone: '13800138001', status: 'approved', rating: 4.8 },
    { id: '2', name: '瑞幸咖啡(文三路店)', phone: '13800138002', status: 'approved', rating: 4.6 },
    { id: '3', name: '新商家申请', phone: '13800138003', status: 'pending', rating: 0 },
  ]
})

function handleApprove(row: any) {
  ElMessageBox.confirm('确认审核通过该商家?', '审核确认', {
    confirmButtonText: '通过',
    cancelButtonText: '取消',
    type: 'info',
  }).then(() => {
    row.status = 'approved'
    ElMessage.success('审核通过')
  })
}

function handleReject(row: any) {
  ElMessageBox.prompt('请输入拒绝原因', '审核拒绝', {
    confirmButtonText: '拒绝',
    cancelButtonText: '取消',
  }).then(({ value }) => {
    row.status = 'rejected'
    row.rejectReason = value
    ElMessage.success('已拒绝')
  })
}

function handleDisable(row: any) {
  ElMessageBox.confirm('确认禁用该商家?', '操作确认', {
    confirmButtonText: '禁用',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    row.status = 'disabled'
    ElMessage.success('已禁用')
  })
}
</script>

<template>
  <div class="merchants-page">
    <h2 class="page-title">商家管理</h2>

    <div class="filter-bar">
      <el-select v-model="statusFilter" placeholder="状态筛选" clearable>
        <el-option label="待审核" value="pending" />
        <el-option label="已通过" value="approved" />
        <el-option label="已拒绝" value="rejected" />
        <el-option label="已禁用" value="disabled" />
      </el-select>
    </div>

    <el-table :data="merchants" v-loading="loading" stripe>
      <el-table-column prop="name" label="店铺名称" />
      <el-table-column prop="phone" label="联系电话" />
      <el-table-column prop="rating" label="评分" />
      <el-table-column prop="status" label="状态">
        <template #default="{ row }">
          <el-tag v-if="row.status === 'pending'" type="warning">待审核</el-tag>
          <el-tag v-else-if="row.status === 'approved'" type="success">已通过</el-tag>
          <el-tag v-else-if="row.status === 'rejected'" type="danger">已拒绝</el-tag>
          <el-tag v-else type="info">已禁用</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200">
        <template #default="{ row }">
          <el-button v-if="row.status === 'pending'" type="success" size="small" @click="handleApprove(row)">
            通过
          </el-button>
          <el-button v-if="row.status === 'pending'" type="danger" size="small" @click="handleReject(row)">
            拒绝
          </el-button>
          <el-button v-if="row.status === 'approved'" type="warning" size="small" @click="handleDisable(row)">
            禁用
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<style scoped>
.merchants-page {
  padding: 0;
}

.page-title {
  font-size: 20px;
  margin-bottom: 20px;
}

.filter-bar {
  margin-bottom: 20px;
}
</style>