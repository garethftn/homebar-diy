# Issues v1.0

46 个规划任务已在 GitHub 创建；实际编号见 [GitHub records](GITHUB_ISSUES.md)。按 [更新后的路线图](ROADMAP.md) 阶段验收后进入 Ready；M1 内部拆为 M1a/M1b（原 milestone:m1 标签、GitHub milestone 2 和 issue ID 不变）。不得跨阶段跳过验收或安全门。当前主人已授权 M1a 功能外壳准备，不等同后续任务已完成。以下新依赖为本地规划，远端映射不变。

| ID | 任务 | Milestone | 前置 |
|---|---|---|---|
| [HB-001](issues/HB-001.md) | 建立仓库与许可证 | M0 | — |
| [HB-002](issues/HB-002.md) | 归档已确认规范 | M0 | HB-001 |
| [HB-003](issues/HB-003.md) | 建立 AGENTS 与项目 Skills | M0 | HB-002 |
| [HB-004](issues/HB-004.md) | 审核外部 Skills 与开源项目 | M0 | HB-003 |
| [HB-005](issues/HB-005.md) | 初始化 React/Vite/TS 工程 | M0 | HB-001, HB-002 |
| [HB-006](issues/HB-006.md) | 配置 CI 与 GitHub Pages | M0 | HB-005 |
| [HB-010](issues/HB-010.md) | Design Tokens 与组件规范 | M1a | HB-006 |
| [HB-011](issues/HB-011.md) | 移动端关键页面原型 | M1a | HB-010 |
| [HB-012](issues/HB-012.md) | 素材登记与授权 | M1a | HB-011 |
| [HB-013](issues/HB-013.md) | 数据库迁移与通用种子 | M2 | HB-006, HB-011, HB-012 |
| [HB-014](issues/HB-014.md) | RLS 与 RPC 最小权限 | M2 | HB-013 |
| [HB-015](issues/HB-015.md) | 匿名访客身份 | M2 | HB-014 |
| [HB-016](issues/HB-016.md) | GitHub OAuth 与白名单 | M2 | HB-014 |
| [HB-017](issues/HB-017.md) | 库存数据与后台更新 | M2 | HB-014, HB-016 |
| [HB-018](issues/HB-018.md) | 配方及版本管理 | M2 | HB-017 |
| [HB-019](issues/HB-019.md) | 替代规则与可制作性 | M2 | HB-018 |
| [HB-020](issues/HB-020.md) | 品牌配置与素材访问 | M2 | HB-014, HB-016 |
| [HB-021](issues/HB-021.md) | 实现首页吧台及导航 | M3 | HB-011, HB-012, HB-015, HB-020 |
| [HB-022](issues/HB-022.md) | 库存酒架 | M3 | HB-017, HB-021 |
| [HB-023](issues/HB-023.md) | 酒单目录 | M3 | HB-018, HB-019, HB-021 |
| [HB-024](issues/HB-024.md) | 配方详情 | M3 | HB-023 |
| [HB-025](issues/HB-025.md) | 偏好标签筛选 | M3 | HB-023 |
| [HB-026](issues/HB-026.md) | 问卷与推荐排序 | M3 | HB-025, HB-019 |
| [HB-027](issues/HB-027.md) | DIY 雪克杯组合 | M3 | HB-019, HB-021 |
| [HB-028](issues/HB-028.md) | 笔记本与公开投稿 | M3 | HB-015, HB-027 |
| [HB-029](issues/HB-029.md) | 聚会状态及营业控制 | M4 | HB-014, HB-016 |
| [HB-030](issues/HB-030.md) | 邀请链接/二维码/PIN | M4 | HB-029, HB-015 |
| [HB-031](issues/HB-031.md) | 预点单创建修改取消 | M4 | HB-030, HB-024 |
| [HB-032](issues/HB-032.md) | 预点单到场激活 | M4 | HB-031, HB-019 |
| [HB-033](issues/HB-033.md) | 实时点单与额度控制 | M4 | HB-031, HB-032 |
| [HB-034](issues/HB-034.md) | 管理员口头/临时访客订单 | M4 | HB-033, HB-016 |
| [HB-035](issues/HB-035.md) | 管理订单队列及提示音 | M4 | HB-033, HB-034 |
| [HB-036](issues/HB-036.md) | 聚会备料统计 | M4 | HB-031, HB-019 |
| [HB-037](issues/HB-037.md) | 关闭、历史、导出清理 | M4 | HB-032, HB-035 |
| [HB-007](issues/HB-007.md) | 原创吧台场景黄金样本 | M1b | HB-006, HB-037 |
| [HB-008](issues/HB-008.md) | 真实酒瓶黄金样本 | M1b | HB-007 |
| [HB-009](issues/HB-009.md) | 原创仿生酒保与场景道具 | M1b | HB-007 |
| [HB-038](issues/HB-038.md) | 安全与并发回归 | M5 | HB-030, HB-033, HB-034, HB-037 |
| [HB-039](issues/HB-039.md) | 手机与桌面视觉验收 | M5 | HB-007, HB-008, HB-009, HB-012, HB-021, HB-035 |
| [HB-040](issues/HB-040.md) | 国际化与无障碍 | M5 | HB-028, HB-035 |
| [HB-041](issues/HB-041.md) | PWA 与离线边界 | M5 | HB-039, HB-040 |
| [HB-042](issues/HB-042.md) | 独立部署与备份恢复 | M5 | HB-013, HB-037, HB-041 |
| [HB-043](issues/HB-043.md) | 性能及免费额度检查 | M5 | HB-039, HB-041 |
| [HB-044](issues/HB-044.md) | 导入/校验真实库存和配方 | M6 | HB-042, HB-043 |
| [HB-045](issues/HB-045.md) | 小范围聚会验收 | M6 | HB-044, HB-038 |
| [HB-046](issues/HB-046.md) | 发布 v1.0 并文档交付 | M6 | HB-045 |
