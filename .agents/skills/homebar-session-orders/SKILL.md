---
name: homebar-session-orders
description: 适用于 Homebar DIY 的聚会、订单、手动录单、备料；只在本项目相关任务时使用。
---
# homebar-session-orders

## 使用时机
聚会、订单、手动录单、备料。先读仓库根 AGENTS.md。

## 必读（相对仓库根）
- docs/product/SESSION_RULES.md
- docs/product/BUSINESS_RULES.md
- docs/engineering/API_SPEC.md

## 工作方法
Scheduled 可预订、Open 自激活；额度事务处理、取消释放；临时访客是成员非 Auth；需确认例外先询问主人。
外部成熟 Skills 优先，使用前按 SKILLS_REGISTRY 审核并记录版本；本适配器补充项目业务规则，不改变用户的已确认决定。

## 退出门槛
状态机、权限、并发、手动订单和关闭行为验证。
