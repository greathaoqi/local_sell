<template>
  <view class="login-page">
    <!-- Logo区域 -->
    <view class="logo-section">
      <image class="logo-image" src="/static/logo.png" mode="aspectFit" />
      <text class="logo-title">同城生活</text>
      <text class="logo-subtitle">便捷生活，触手可及</text>
    </view>

    <!-- 登录表单 -->
    <view class="login-form">
      <!-- 手机号输入 -->
      <view class="form-item">
        <view class="input-wrapper">
          <text class="input-prefix">+86</text>
          <input
            v-model="phone"
            type="number"
            maxlength="11"
            placeholder="请输入手机号"
            class="input-field"
            :focus="focusPhone"
            @blur="focusPhone = false"
          />
        </view>
        <text v-if="phoneError" class="error-text">{{ phoneError }}</text>
      </view>

      <!-- 验证码输入 -->
      <view class="form-item">
        <view class="input-wrapper">
          <input
            v-model="code"
            type="number"
            maxlength="6"
            placeholder="请输入验证码"
            class="input-field code-input"
          />
          <view
            class="code-btn"
            :class="{ disabled: countdown > 0 || !isPhoneValid }"
            @click="sendCode"
          >
            <text v-if="countdown > 0">{{ countdown }}s</text>
            <text v-else>获取验证码</text>
          </view>
        </view>
        <text v-if="codeError" class="error-text">{{ codeError }}</text>
      </view>

      <!-- 登录按钮 -->
      <view class="login-btn" :class="{ disabled: !canSubmit || submitting }" @click="handleLogin">
        <text v-if="submitting">登录中...</text>
        <text v-else>登录</text>
      </view>

      <!-- 提示文字 -->
      <text class="hint-text">演示验证码: 123456</text>
    </view>

    <!-- 其他登录方式 -->
    <view class="other-login">
      <view class="divider">
        <view class="divider-line" />
        <text class="divider-text">其他登录方式</text>
        <view class="divider-line" />
      </view>

      <view class="wx-login-btn" @click="handleWxLogin">
        <text class="wx-icon">微信登录</text>
      </view>
    </view>

    <!-- 协议 -->
    <view class="agreement">
      <view class="checkbox-wrapper" @click="agreed = !agreed">
        <view class="checkbox" :class="{ checked: agreed }">
          <text v-if="agreed" class="check-icon">✓</text>
        </view>
      </view>
      <text class="agreement-text">
        登录即表示同意
        <text class="link" @click="goAgreement('user')">《用户协议》</text>
        和
        <text class="link" @click="goAgreement('privacy')">《隐私政策》</text>
      </text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { authApi } from '@/api/index'

const phone = ref('')
const code = ref('')
const phoneError = ref('')
const codeError = ref('')
const countdown = ref(0)
const submitting = ref(false)
const agreed = ref(true)
const focusPhone = ref(true)

// 手机号验证
const isPhoneValid = computed(() => {
  return /^1[3-9]\d{9}$/.test(phone.value)
})

// 是否可以提交
const canSubmit = computed(() => {
  return isPhoneValid.value && code.value.length === 6 && agreed.value
})

// 发送验证码
async function sendCode() {
  if (countdown.value > 0 || !isPhoneValid.value) return

  phoneError.value = ''
  if (!phone.value) {
    phoneError.value = '请输入手机号'
    return
  }
  if (!isPhoneValid.value) {
    phoneError.value = '请输入正确的手机号'
    return
  }

  try {
    const res = await authApi.sendCode(phone.value)
    if (res.success) {
      uni.showToast({ title: '验证码已发送', icon: 'success' })
      countdown.value = 60
      startCountdown()
    } else {
      uni.showToast({ title: res.message || '发送失败', icon: 'none' })
    }
  } catch (e) {
    uni.showToast({ title: '发送失败，请稍后重试', icon: 'none' })
  }
}

// 倒计时
function startCountdown() {
  const timer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      clearInterval(timer)
    }
  }, 1000)
}

// 登录
async function handleLogin() {
  if (!canSubmit.value || submitting.value) return

  // 验证
  phoneError.value = ''
  codeError.value = ''

  if (!isPhoneValid.value) {
    phoneError.value = '请输入正确的手机号'
    return
  }
  if (code.value.length !== 6) {
    codeError.value = '请输入6位验证码'
    return
  }
  if (!agreed.value) {
    uni.showToast({ title: '请先同意用户协议', icon: 'none' })
    return
  }

  submitting.value = true

  try {
    const res = await authApi.phoneLogin(phone.value, code.value)
    if (res.success && res.data) {
      // 保存token
      uni.setStorageSync('token', res.data.token)
      uni.setStorageSync('user', res.data.user)

      uni.showToast({ title: '登录成功', icon: 'success' })

      // 跳转到首页
      setTimeout(() => {
        uni.switchTab({ url: '/pages/index/index' })
      }, 500)
    } else {
      uni.showToast({ title: res.message || '登录失败', icon: 'none' })
    }
  } catch (e: any) {
    uni.showToast({ title: e.message || '登录失败，请稍后重试', icon: 'none' })
  } finally {
    submitting.value = false
  }
}

// 微信登录（小程序环境）
function handleWxLogin() {
  // #ifdef MP-WEIXIN
  uni.login({
    success: async (loginRes) => {
      if (loginRes.code) {
        submitting.value = true
        try {
          const res = await authApi.wxLogin(loginRes.code)
          if (res.success && res.data) {
            uni.setStorageSync('token', res.data.token)
            uni.setStorageSync('user', res.data.user)
            uni.showToast({ title: '登录成功', icon: 'success' })
            setTimeout(() => {
              uni.switchTab({ url: '/pages/index/index' })
            }, 500)
          }
        } catch (e) {
          uni.showToast({ title: '微信登录失败', icon: 'none' })
        } finally {
          submitting.value = false
        }
      }
    },
    fail: () => {
      uni.showToast({ title: '微信登录失败', icon: 'none' })
    }
  })
  // #endif

  // #ifndef MP-WEIXIN
  uni.showToast({ title: '请在微信小程序中使用微信登录', icon: 'none' })
  // #endif
}

// 查看协议
function goAgreement(type: string) {
  uni.navigateTo({ url: `/pages/user/agreement?type=${type}` })
}

// 检查是否已登录
onMounted(() => {
  const token = uni.getStorageSync('token')
  if (token) {
    // 已登录，跳转首页
    uni.switchTab({ url: '/pages/index/index' })
  }
})
</script>

<style scoped>
@import '@/styles/variables.scss';

.login-page {
  min-height: 100vh;
  background: linear-gradient(180deg, $primary 0%, #fff 40%);
  padding: 80rpx 40rpx 40rpx;
  display: flex;
  flex-direction: column;
}

/* Logo区域 */
.logo-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 60rpx;
  padding-bottom: 80rpx;
}

.logo-image {
  width: 120rpx;
  height: 120rpx;
  margin-bottom: 20rpx;
}

.logo-title {
  font-size: 48rpx;
  font-weight: bold;
  color: #fff;
  margin-bottom: 10rpx;
}

.logo-subtitle {
  font-size: 28rpx;
  color: rgba(255, 255, 255, 0.8);
}

/* 登录表单 */
.login-form {
  background: $bg-primary;
  border-radius: $radius-lg;
  padding: 40rpx;
  box-shadow: $shadow-md;
}

.form-item {
  margin-bottom: 30rpx;
}

.input-wrapper {
  display: flex;
  align-items: center;
  background: $bg-secondary;
  border-radius: $radius-md;
  padding: 24rpx 20rpx;
  border: 2rpx solid $border-primary;
}

.input-wrapper:focus-within {
  border-color: $primary;
}

.input-prefix {
  font-size: 28rpx;
  color: $text-primary;
  font-weight: 500;
  margin-right: 16rpx;
  padding-right: 16rpx;
  border-right: 2rpx solid $border-primary;
}

.input-field {
  flex: 1;
  font-size: 32rpx;
  color: $text-primary;
}

.code-input {
  flex: 1;
}

.code-btn {
  padding: 16rpx 24rpx;
  background: $primary;
  color: #fff;
  border-radius: $radius-sm;
  font-size: 26rpx;
  white-space: nowrap;
}

.code-btn.disabled {
  background: $bg-secondary;
  color: $text-tertiary;
}

.error-text {
  font-size: 24rpx;
  color: $error;
  margin-top: 10rpx;
  display: block;
}

.login-btn {
  background: $primary;
  color: #fff;
  padding: 28rpx;
  border-radius: $radius-full;
  font-size: 32rpx;
  font-weight: 500;
  text-align: center;
  margin-top: 40rpx;
}

.login-btn.disabled {
  background: $bg-secondary;
  color: $text-tertiary;
}

.hint-text {
  font-size: 24rpx;
  color: $text-tertiary;
  text-align: center;
  margin-top: 20rpx;
}

/* 其他登录方式 */
.other-login {
  margin-top: 60rpx;
}

.divider {
  display: flex;
  align-items: center;
  margin-bottom: 40rpx;
}

.divider-line {
  flex: 1;
  height: 2rpx;
  background: $border-primary;
}

.divider-text {
  font-size: 24rpx;
  color: $text-tertiary;
  padding: 0 20rpx;
}

.wx-login-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #07C160;
  color: #fff;
  padding: 28rpx;
  border-radius: $radius-full;
  font-size: 32rpx;
  font-weight: 500;
}

.wx-icon {
  font-size: 32rpx;
}

/* 协议 */
.agreement {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 60rpx;
  padding: 20rpx;
}

.checkbox-wrapper {
  margin-right: 10rpx;
}

.checkbox {
  width: 36rpx;
  height: 36rpx;
  border: 2rpx solid $text-tertiary;
  border-radius: 8rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.checkbox.checked {
  background: $primary;
  border-color: $primary;
}

.check-icon {
  color: #fff;
  font-size: 24rpx;
}

.agreement-text {
  font-size: 24rpx;
  color: $text-tertiary;
}

.link {
  color: $primary;
}
</style>