<template>
  <view v-if="visible" class="spec-overlay" @click="handleOverlayClick">
    <view class="spec-popup" @click.stop>
      <!-- Header -->
      <view class="spec-header">
        <image :src="product?.image || '/static/default-product.png'" class="product-image" mode="aspectFill" />
        <view class="product-info">
          <text class="product-name">{{ product?.name }}</text>
          <text class="product-price">¥{{ product?.price }}</text>
        </view>
        <view class="close-btn" @click="onClose">
          <text class="close-icon">✕</text>
        </view>
      </view>

      <!-- Specifications -->
      <scroll-view class="spec-content" scroll-y>
        <view v-for="spec in product?.specs" :key="spec.id" class="spec-group">
          <view class="spec-title">
            <text class="title-text">{{ spec.name }}</text>
            <text v-if="spec.required" class="required-tag">必选</text>
            <text v-else class="optional-tag">选填</text>
          </view>

          <view class="spec-options">
            <view
              v-for="option in spec.options"
              :key="option.id"
              class="option-item"
              :class="{ selected: isSelected(spec, option), disabled: option.stock === 0 }"
              @click="toggleOption(spec, option)"
            >
              <text class="option-name">{{ option.name }}</text>
              <text v-if="option.price > 0" class="option-price">+¥{{ option.price }}</text>
              <text v-if="option.stock === 0" class="sold-out">售罄</text>
            </view>
          </view>
        </view>

        <!-- Additional note -->
        <view class="note-section">
          <text class="note-label">备注</text>
          <input
            v-model="orderNote"
            class="note-input"
            placeholder="请输入备注信息（如：少辣、多放葱）"
            placeholder-class="note-placeholder"
          />
        </view>
      </scroll-view>

      <!-- Footer -->
      <view class="spec-footer">
        <view class="quantity-selector">
          <view class="qty-label">数量</view>
          <view class="qty-control">
            <view class="qty-btn" :class="{ disabled: quantity <= 1 }" @click="decreaseQty">
              <text>-</text>
            </view>
            <text class="qty-value">{{ quantity }}</text>
            <view class="qty-btn" @click="increaseQty">
              <text>+</text>
            </view>
          </view>
        </view>

        <view class="confirm-btn" :class="{ disabled: !canConfirm }" @click="handleConfirm">
          <text class="confirm-text">加入购物车</text>
          <text class="confirm-price">¥{{ totalPrice }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'

interface SpecOption {
  id: string
  name: string
  price: number
  stock?: number
}

interface ProductSpec {
  id: string
  name: string
  required: boolean
  multiple: boolean
  options: SpecOption[]
}

interface Product {
  id: string
  name: string
  price: number
  image?: string
  specs?: ProductSpec[]
}

const props = defineProps({
  visible: { type: Boolean, default: false },
  product: { type: Object as () => Product, default: () => ({}) },
  onClose: { type: Function, required: true },
  onConfirm: { type: Function, required: true }
})

const quantity = ref(1)
const orderNote = ref('')
const selections = ref<Map<string, string[]>>(new Map())

// Initialize selections when product changes
watch(() => props.product, (newProduct) => {
  if (newProduct?.specs) {
    selections.value = new Map()
    newProduct.specs.forEach((spec: ProductSpec) => {
      if (spec.required && spec.options?.length > 0) {
        // Auto-select first option for required specs
        const availableOption = spec.options.find(o => o.stock !== 0)
        if (availableOption) {
          selections.value.set(spec.id, [availableOption.id])
        } else {
          selections.value.set(spec.id, [])
        }
      } else {
        selections.value.set(spec.id, [])
      }
    })
  }
  quantity.value = 1
  orderNote.value = ''
}, { immediate: true })

const totalPrice = computed(() => {
  let total = props.product?.price || 0

  // Add spec option prices
  selections.value.forEach((optionIds, specId) => {
    const spec = props.product?.specs?.find((s: ProductSpec) => s.id === specId)
    optionIds.forEach(optionId => {
      const option = spec?.options?.find((o: SpecOption) => o.id === optionId)
      if (option?.price) total += option.price
    })
  })

  return (total * quantity.value).toFixed(2)
})

const canConfirm = computed(() => {
  // Check all required specs are selected
  const missingRequired = props.product?.specs?.filter(
    (spec: ProductSpec) => spec.required && (!selections.value.get(spec.id)?.length)
  )
  return !missingRequired?.length
})

function isSelected(spec: ProductSpec, option: SpecOption): boolean {
  return selections.value.get(spec.id)?.includes(option.id) || false
}

function toggleOption(spec: ProductSpec, option: SpecOption) {
  // Don't allow selecting sold out options
  if (option.stock === 0) return

  const current = selections.value.get(spec.id) || []

  if (spec.multiple) {
    // Toggle for multi-select
    if (current.includes(option.id)) {
      selections.value.set(spec.id, current.filter(id => id !== option.id))
    } else {
      selections.value.set(spec.id, [...current, option.id])
    }
  } else {
    // Single select
    selections.value.set(spec.id, [option.id])
  }
}

function increaseQty() {
  quantity.value++
}

function decreaseQty() {
  if (quantity.value > 1) quantity.value--
}

function handleOverlayClick() {
  props.onClose()
}

function handleConfirm() {
  if (!canConfirm.value) {
    // Find missing required spec
    const missingSpec = props.product?.specs?.find(
      (spec: ProductSpec) => spec.required && (!selections.value.get(spec.id)?.length)
    )
    if (missingSpec) {
      uni.showToast({ title: `请选择${missingSpec.name}`, icon: 'none' })
    }
    return
  }

  // Build spec selections with names for display
  const selectedSpecs: Record<string, { name: string; options: string[]; optionNames: string[] }> = {}
  selections.value.forEach((optionIds, specId) => {
    if (optionIds.length > 0) {
      const spec = props.product?.specs?.find((s: ProductSpec) => s.id === specId)
      if (spec) {
        const optionNames = optionIds.map(optId => {
          const opt = spec.options?.find((o: SpecOption) => o.id === optId)
          return opt?.name || ''
        }).filter(Boolean)
        selectedSpecs[specId] = {
          name: spec.name,
          options: optionIds,
          optionNames
        }
      }
    }
  })

  props.onConfirm({
    productId: props.product?.id,
    productName: props.product?.name,
    productImage: props.product?.image,
    basePrice: props.product?.price,
    quantity: quantity.value,
    specs: selectedSpecs,
    note: orderNote.value,
    totalPrice: parseFloat(totalPrice.value)
  })

  props.onClose()
}
</script>

<style scoped>
@import '@/styles/variables.scss';

.spec-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: $bg-mask;
  z-index: 300;
  display: flex;
  align-items: flex-end;
  animation: fadeIn 0.2s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.spec-popup {
  background: $bg-primary;
  border-radius: $radius-lg $radius-lg 0 0;
  width: 100%;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  animation: slideUp 0.3s ease;
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom);
}

@keyframes slideUp {
  from { transform: translateY(100%); }
  to { transform: translateY(0); }
}

/* Header */
.spec-header {
  display: flex;
  padding: 30rpx;
  position: relative;
  border-bottom: 1rpx solid $border-primary;
}

.product-image {
  width: 160rpx;
  height: 160rpx;
  border-radius: $radius-md;
  background: $bg-secondary;
}

.product-info {
  flex: 1;
  margin-left: 20rpx;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.product-name {
  font-size: $font-lg;
  font-weight: 600;
  color: $text-primary;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-price {
  font-size: $font-xl;
  color: $error;
  font-weight: 600;
  margin-top: 16rpx;
}

.close-btn {
  position: absolute;
  top: 20rpx;
  right: 20rpx;
  width: 56rpx;
  height: 56rpx;
  background: $bg-secondary;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-icon {
  font-size: 28rpx;
  color: $text-secondary;
}

/* Specifications */
.spec-content {
  flex: 1;
  overflow: auto;
  padding: 0 30rpx;
}

.spec-group {
  padding: 24rpx 0;
  border-bottom: 1rpx solid $border-primary;
}

.spec-group:last-of-type {
  border-bottom: none;
}

.spec-title {
  display: flex;
  align-items: center;
  margin-bottom: 20rpx;
}

.title-text {
  font-size: $font-md;
  font-weight: 500;
  color: $text-primary;
}

.required-tag {
  font-size: $font-xs;
  color: $error;
  background: rgba(255, 77, 79, 0.1);
  padding: 4rpx 12rpx;
  border-radius: $radius-sm;
  margin-left: 16rpx;
}

.optional-tag {
  font-size: $font-xs;
  color: $text-tertiary;
  background: $bg-secondary;
  padding: 4rpx 12rpx;
  border-radius: $radius-sm;
  margin-left: 16rpx;
}

.spec-options {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.option-item {
  display: flex;
  align-items: center;
  padding: 16rpx 24rpx;
  background: $bg-secondary;
  border-radius: $radius-md;
  border: 2rpx solid transparent;
  transition: all 0.2s;
}

.option-item.selected {
  background: rgba(24, 144, 255, 0.1);
  border-color: $primary;
}

.option-item.disabled {
  opacity: 0.5;
}

.option-name {
  font-size: $font-sm;
  color: $text-primary;
}

.option-item.selected .option-name {
  color: $primary;
  font-weight: 500;
}

.option-price {
  font-size: $font-xs;
  color: $text-tertiary;
  margin-left: 8rpx;
}

.option-item.selected .option-price {
  color: $primary;
}

.sold-out {
  font-size: $font-xs;
  color: $text-tertiary;
  margin-left: 8rpx;
}

/* Note section */
.note-section {
  padding: 24rpx 0;
}

.note-label {
  font-size: $font-md;
  font-weight: 500;
  color: $text-primary;
  display: block;
  margin-bottom: 16rpx;
}

.note-input {
  width: 100%;
  height: 72rpx;
  padding: 0 20rpx;
  background: $bg-secondary;
  border-radius: $radius-md;
  font-size: $font-sm;
  color: $text-primary;
}

.note-placeholder {
  color: $text-placeholder;
}

/* Footer */
.spec-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 30rpx;
  border-top: 1rpx solid $border-primary;
  background: $bg-primary;
}

.quantity-selector {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.qty-label {
  font-size: $font-md;
  color: $text-secondary;
}

.qty-control {
  display: flex;
  align-items: center;
}

.qty-btn {
  width: 56rpx;
  height: 56rpx;
  background: $bg-secondary;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: $font-lg;
  color: $text-primary;
}

.qty-btn.disabled {
  opacity: 0.5;
}

.qty-value {
  min-width: 60rpx;
  text-align: center;
  font-size: $font-md;
  font-weight: 500;
  color: $text-primary;
}

.confirm-btn {
  flex: 1;
  margin-left: 30rpx;
  background: $primary;
  border-radius: $radius-full;
  padding: 20rpx 30rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16rpx;
}

.confirm-btn.disabled {
  background: $text-placeholder;
}

.confirm-text {
  font-size: $font-md;
  color: #fff;
  font-weight: 500;
}

.confirm-price {
  font-size: $font-lg;
  color: #fff;
  font-weight: 600;
}
</style>
