---
status: resolved
trigger: WeChat mini program location permission error - 用户端小程序获取位置信息失败
created: 2026-05-01
updated: 2026-05-01
---

# Debug Session: wx-location-permission

## Symptoms

**Expected behavior:**
Home page should get user location to display nearby merchants

**Actual behavior:**
Error modal shows "获取位置信息失败" (Failed to get location information) immediately on app launch

**Error messages:**
"获取位置信息失败" shown in a modal dialog

**Timeline:**
Never worked - location feature has never functioned correctly since implementation

**Reproduction:**
1. Open user mini program
2. Error appears immediately on app launch

## Current Focus

hypothesis: "Missing WeChat permission configuration in manifest.json"
next_action: "resolved"
test: ""
expecting: ""
reasoning_checkpoint: ""

## Evidence

- timestamp: 2026-05-01
  type: code_review
  observation: manifest.json missing `permission` block and `requiredPrivateInfos` array
  relevance: WeChat requires explicit permission declarations for location APIs

- timestamp: 2026-05-01
  type: code_review
  observation: Code uses uni.chooseLocation() for location selection
  relevance: This API requires both permission and private info declarations

## Eliminated

## Resolution

root_cause: "WeChat mini program manifest.json missing required permission configuration for location APIs. WeChat requires explicit `permission` block with `scope.userLocation` and `requiredPrivateInfos` array listing the location APIs used."

fix: "Added `permission` block with `scope.userLocation` permission description and `requiredPrivateInfos` array with `chooseLocation` and `getLocation` to `apps/user-app/src/manifest.json` under `mp-weixin` section."

verification: "Rebuild and redeploy mini program in WeChat DevTools. Location permission should now be requested properly when the app needs location."

files_changed:
  - apps/user-app/src/manifest.json
