<template>
  <view class="container">
    <view class="address-list">
      <view
        v-for="addr in addresses"
        :key="addr.id"
        class="address-card"
        @click="selectAddress(addr)"
      >
        <view class="address-content">
          <view class="address-header">
            <text class="address-name">{{ addr.name }}</text>
            <text class="address-phone">{{ addr.phone }}</text>
            <text v-if="addr.is_default" class="default-tag">默认</text>
          </view>
          <text class="address-detail">{{ addr.address }}</text>
        </view>
        <view class="address-actions" @click.stop>
          <text class="action-btn" @click="editAddress(addr)">编辑</text>
          <text class="action-btn delete" @click="deleteAddress(addr.id)">删除</text>
        </view>
      </view>

      <view v-if="addresses.length === 0" class="empty">
        暂无收货地址
      </view>
    </view>

    <view class="add-btn" @click="addAddress">
      + 新增收货地址
    </view>

    <!-- 地址编辑弹窗 -->
    <uni-popup ref="addressPopup" type="bottom">
      <view class="address-popup">
        <view class="popup-header">
          <text class="popup-title">{{ editingAddress ? '编辑地址' : '新增地址' }}</text>
          <text class="popup-close" @click="closePopup">关闭</text>
        </view>

        <view class="popup-form">
          <view class="form-item">
            <text class="form-label">姓名</text>
            <input v-model="form.name" placeholder="请输入姓名" />
          </view>

          <view class="form-item">
            <text class="form-label">电话</text>
            <input v-model="form.phone" type="tel" placeholder="请输入手机号" />
          </view>

          <view class="form-item" @click="chooseLocation">
            <text class="form-label">地址</text>
            <text class="form-value" :class="{ placeholder: !form.address }">
              {{ form.address || '点击选择地址' }}
            </text>
          </view>

          <view class="form-item">
            <text class="form-label">门牌号</text>
            <input v-model="form.detail" placeholder="例: 10栋1单元501" />
          </view>

          <view class="form-item">
            <text class="form-label">标签</text>
            <view class="tag-list">
              <text
                v-for="t in ['家', '公司', '学校']"
                :key="t"
                class="tag-item"
                :class="{ active: form.tag === t }"
                @click="form.tag = t"
              >
                {{ t }}
              </text>
            </view>
          </view>

          <view class="form-item">
            <text class="form-label">设为默认</text>
            <switch :checked="form.is_default" @change="form.is_default = $event.detail.value" />
          </view>
        </view>

        <view class="popup-btn" @click="saveAddress">
          保存
        </view>
      </view>
    </uni-popup>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const addresses = ref<any[]>([])
const editingAddress = ref<any>(null)
const form = ref({
  name: '',
  phone: '',
  address: '',
  detail: '',
  tag: '',
  is_default: false,
  latitude: 0,
  longitude: 0,
})

onMounted(async () => {
  await loadAddresses()
})

async function loadAddresses() {
  // TODO: 调用API
  addresses.value = [
    { id: '1', name: '张三', phone: '13800138000', address: '浙江省杭州市西湖区文三路138号', is_default: true, tag: '公司' },
    { id: '2', name: '张三', phone: '13800138000', address: '浙江省杭州市拱墅区莫干山路100号', is_default: false, tag: '家' },
  ]
}

function selectAddress(addr: any) {
  // 返回选择结果给上一页
  const pages = getCurrentPages()
  if (pages.length > 1) {
    const prevPage = pages[pages.length - 2] as any
    if (prevPage.$vm?.onAddressSelected) {
      prevPage.$vm.onAddressSelected(addr)
    }
  }
  uni.navigateBack()
}

function addAddress() {
  editingAddress.value = null
  resetForm()
  // 打开弹窗
}

function editAddress(addr: any) {
  editingAddress.value = addr
  form.value = { ...addr, detail: addr.address.split(' ').slice(-1)[0] }
  // 打开弹窗
}

function closePopup() {
  // 关闭弹窗
}

function resetForm() {
  form.value = {
    name: '',
    phone: '',
    address: '',
    detail: '',
    tag: '',
    is_default: false,
    latitude: 0,
    longitude: 0,
  }
}

function chooseLocation() {
  uni.chooseLocation({
    success: (res) => {
      form.value.address = res.address + res.name
      form.value.latitude = res.latitude
      form.value.longitude = res.longitude
    }
  })
}

async function saveAddress() {
  if (!form.value.name || !form.value.phone || !form.value.address) {
    uni.showToast({ title: '请填写完整信息', icon: 'none' })
    return
  }

  // TODO: 调用API保存
  uni.showToast({ title: '保存成功' })
  closePopup()
  await loadAddresses()
}

async function deleteAddress(id: string) {
  uni.showModal({
    title: '确认删除',
    content: '确定要删除这个地址吗?',
    success: async (res) => {
      if (res.confirm) {
        // TODO: 调用API删除
        addresses.value = addresses.value.filter(a => a.id !== id)
        uni.showToast({ title: '删除成功' })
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

.address-list {
  padding: 20rpx;
}

.address-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
}

.address-header {
  display: flex;
  align-items: center;
  margin-bottom: 15rpx;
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

.default-tag {
  background: #1890ff;
  color: #fff;
  font-size: 22rpx;
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
  margin-left: 20rpx;
}

.address-detail {
  font-size: 28rpx;
  color: #333;
}

.address-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 20rpx;
  padding-top: 20rpx;
  border-top: 1px solid #f5f5f5;
}

.action-btn {
  font-size: 26rpx;
  color: #1890ff;
  margin-left: 30rpx;
}

.action-btn.delete {
  color: #ff4d4f;
}

.add-btn {
  position: fixed;
  bottom: 40rpx;
  left: 40rpx;
  right: 40rpx;
  background: #1890ff;
  color: #fff;
  text-align: center;
  padding: 30rpx;
  border-radius: 50rpx;
  font-size: 30rpx;
}

.empty {
  text-align: center;
  padding: 100rpx 0;
  color: #999;
}

/* 弹窗样式 */
.address-popup {
  background: #fff;
  border-radius: 24rpx 24rpx 0 0;
  padding: 30rpx;
  max-height: 80vh;
  overflow-y: auto;
}

.popup-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30rpx;
}

.popup-title {
  font-size: 32rpx;
  font-weight: bold;
}

.popup-close {
  color: #999;
}

.form-item {
  display: flex;
  align-items: center;
  padding: 30rpx 0;
  border-bottom: 1px solid #f5f5f5;
}

.form-label {
  width: 150rpx;
  font-size: 28rpx;
  color: #333;
}

.form-item input {
  flex: 1;
  font-size: 28rpx;
}

.form-value {
  flex: 1;
  font-size: 28rpx;
}

.form-value.placeholder {
  color: #999;
}

.tag-list {
  display: flex;
  gap: 20rpx;
}

.tag-item {
  padding: 10rpx 30rpx;
  border: 1px solid #ddd;
  border-radius: 30rpx;
  font-size: 26rpx;
}

.tag-item.active {
  background: #1890ff;
  border-color: #1890ff;
  color: #fff;
}

.popup-btn {
  background: #1890ff;
  color: #fff;
  text-align: center;
  padding: 30rpx;
  border-radius: 50rpx;
  margin-top: 40rpx;
  font-size: 30rpx;
}
</style>
