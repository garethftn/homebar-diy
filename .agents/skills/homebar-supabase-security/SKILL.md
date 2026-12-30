---
name: homebar-supabase-security
description: 适用于 Homebar DIY 的数据库、RLS、Auth、RPC 变更；只在本项目相关任务时使用。
---
# homebar-supabase-security

## 使用时机
数据库、RLS、Auth、RPC 变更。先读仓库根 AGENTS.md。

## 必读（相对仓库根）
- docs/engineering/DATA_MODEL.md
- docs/engineering/API_SPEC.md
- docs/engineering/SECURITY.md

## 工作方法
优先审核后的官方 Supabase Skills；数据库先约束，最小 grants、负向 RLS 测试、并发与幂等；禁止首登录提权。
外部成熟 Skills 优先，使用前按 SKILLS_REGISTRY 审核并记录版本；本适配器补充项目业务规则，不改变用户的已确认决定。

## 退出门槛
迁移可重放，越权与竞态测试通过；生产变更有授权。
