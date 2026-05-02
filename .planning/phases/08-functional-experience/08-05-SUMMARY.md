---
phase: 08-functional-experience
plan: 05
subsystem: user-app
tags: [component, specification, cart, popup, vue]
requires: [08-01]
provides: [UX-05]
affects: [apps/user-app/src/components/common/SpecSelector.vue, apps/user-app/src/pages/merchant/detail.vue]
tech_stack:
  added:
    - Vue3 composition API with Map for selections
    - Computed properties for price calculation
    - Watch for product initialization
  patterns:
    - Bottom sheet popup pattern
    - Specification selection with required/optional groups
    - Single and multi-select option handling
key_files:
  created:
    - apps/user-app/src/components/common/SpecSelector.vue (536 lines)
  modified:
    - apps/user-app/src/pages/merchant/detail.vue
decisions:
  - Use Map for selections to handle dynamic spec IDs
  - Auto-select first available option for required specs
  - Create unique cart key with spec description for products with specs
  - Show SpecSelector for products with specs, simple modal for products without
metrics:
  duration: 15 minutes
  completed_date: 2026-05-02
  tasks_completed: 2
  files_modified: 2
---

# Phase 08 Plan 05: Spec Selector Summary

Product specification selection popup component for user app enabling full product customization flow for food ordering.

## One-Liner

Created SpecSelector.vue bottom-sheet popup component with specification selection, price calculation, and cart integration for products with variants like size, add-ons, and spice level.

## Tasks Completed

| Task | Name | Commit | Files |
| ---- | ----------- | ------ | ---------------------------- |
| 1 | Create SpecSelector component | 852c290 | apps/user-app/src/components/common/SpecSelector.vue |
| 2 | Integrate SpecSelector in merchant detail | 852c290 | apps/user-app/src/pages/merchant/detail.vue |

## Implementation Details

### Task 1: Create SpecSelector component

Created `apps/user-app/src/components/common/SpecSelector.vue` with:
- **Props**: visible, product, onClose, onConfirm
- **Header**: Product image, name, base price display
- **Specifications**: Groups with required/optional tags, option items with price modifiers
- **Selection logic**: Single-select for non-multiple specs, multi-select toggle for multiple specs
- **Quantity selector**: +/- buttons with minimum of 1
- **Note input**: Custom instructions field
- **Footer**: Confirm button with total price
- **Validation**: Required specs must be selected before confirming
- **Animations**: Fade-in overlay, slide-up popup

Component features:
- Auto-select first available option for required specs on product load
- Sold-out option display and disable
- Dynamic price calculation including spec modifiers
- Returns selection object with productId, quantity, specs, note, totalPrice

### Task 2: Integrate SpecSelector in merchant detail page

Modified `apps/user-app/src/pages/merchant/detail.vue`:
- Imported SpecSelector component
- Added showSpecSelector and specProduct state
- Modified showProductDetail to check for specs and show selector accordingly
- Updated addToCart to handle specifications with unique cart keys
- Added handleSpecConfirm to process selection and add to cart
- Added closeSpecSelector function
- Updated cart item display to show spec descriptions
- Added sample products with various specification types:
  - Size options (single餐/双人餐/家庭餐) with price modifiers
  - Spice level options (required/optional)
  - Add-on options (multi-select: cheese, bacon, egg)
  - Ice level and temperature (multiple required specs)
  - Ketchup options

## Key Decisions

1. **Map for selections**: Using `Map<string, string[]>` allows efficient tracking of selections per spec ID with multiple values for multi-select specs.

2. **Auto-select first option**: Required specs auto-select first available option to reduce user friction while ensuring valid selections.

3. **Unique cart keys**: Products with specs use `productId_specDescription` as key to distinguish different variant combinations in cart.

4. **Dual popup system**: Products without specs use the existing simple modal; products with specs use the new SpecSelector for full customization.

## Deviations from Plan

None - plan executed exactly as written.

## Verification Results

- SpecSelector.vue created with 536 lines (exceeds 150 minimum)
- `spec-group` found 3 times in component (structure verified)
- `SpecSelector` found 9 times in merchant/detail.vue (integration verified)
- Component uses variables.scss design system colors
- Sample products demonstrate all specification patterns

## Threat Surface Scan

| Flag | File | Description |
|------|------|-------------|
| threat_flag: tampering | SpecSelector.vue | Backend must validate spec IDs belong to product and recalculate price server-side per T-08-12, T-08-13 |

Note: Threat mitigations in plan are documented; backend validation not implemented in this frontend-only plan.

## Self-Check: PASSED

- apps/user-app/src/components/common/SpecSelector.vue: FOUND
- apps/user-app/src/pages/merchant/detail.vue: MODIFIED
- Commit 852c290: FOUND in git log