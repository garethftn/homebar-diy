# Homebar DIY

> Open-source, independently deployable pixel-art home bar. / 可独立部署的像素家庭酒吧。

**Homebar67** 是项目发起人的私人酒吧实例；Homebar DIY 是通用项目。两者不共享私人数据与凭证。

**状态 / Status:** Engineering Specification v1.0（2026-12-30）；M0 工程基座初始化中；当前为可构建的空白占位工程，无业务功能，无后端连接。 / M0 scaffold only; no business features or backend connections.

## Start here / 从这里开始

**中文主规范 / Master specification:** [Engineering Specification v1.0](docs/ENGINEERING_SPECIFICATION.md)。

1. [工程初始化指南 / Kickoff](docs/deployment/INITIALIZATION.md) — 创建仓库并启动 M0。
2. [产品需求 / PRD](docs/product/PRD.md) 与 [业务规则](docs/product/BUSINESS_RULES.md) — 锁定范围。
3. [视觉系统](docs/design/DESIGN_SYSTEM.md) 和 [黄金样本](docs/design/ART_DIRECTION.md) — 先审核后实现。
4. [架构](docs/engineering/ARCHITECTURE.md)、[数据模型](docs/engineering/DATA_MODEL.md)、[API](docs/engineering/API_SPEC.md)、[安全](docs/engineering/SECURITY.md)。
5. [里程碑](docs/planning/ROADMAP.md)、[任务](docs/planning/ISSUES.md)、[验收](docs/quality/ACCEPTANCE.md)。
6. [待用户输入](docs/planning/USER_INPUTS.md) — 账号、库存照片、样本验收；不必一次性全部提供。
7. [外部 Skills 清单](docs/references/SKILLS_REGISTRY.md) 与 [参考项目](docs/references/REFERENCES.md)。

## Features / 功能
- Inventory-aware menu; classic and home-friendly recipes, mocktails, substitutions.
- Taste recommendations and ingredient-only DIY discovery; moderated public recipe suggestions.
- Private party invitations, preorder activation, sequential orders, manual bartender orders, preparation summary.
- Original high-detail pixel bar, bilingual UI, installable PWA; no offline ordering.
- Independent instances, no shared backend, no default telemetry, no paid runtime API.

中文：库存感知酒单、经典/简易及无酒精配方、替代与推荐；DIY 投稿审核；聚会预订、激活、连续点单及口头订单，备料统计；原创像素场景、双语、PWA、独立部署。

## Deployment / 部署
Target: GitHub Pages + Supabase Free. Each deployer provisions their own Supabase project and GitHub OAuth app. GitHub Pages is static; database and authorization run in Supabase. No paid upgrade without approval. See [bilingual deployment](docs/deployment/DEPLOYMENT.md) and [independent hosting](docs/deployment/SELF_HOSTING.md).

## Development / 开发
Read [AGENTS.md](AGENTS.md) before implementation. Use milestone review gates and focused PRs. M0 provides only a React/Vite/TypeScript placeholder, validation and CI/Pages workflows. No business code or database migrations. Use Node 24.24.0 and npm 11.21.3 (see .nvmrc), then run:

```bash
npm ci --ignore-scripts
npm run check
npm run audit:repo
npm run audit:artifact
npm run dev
```

中文：安装锁定依赖，运行检查、构建与公开内容扫描。开发地址为仓库子路径 `/homebar-diy/`；目前仅显示初始化提示。部署状态见 [M0 evidence](docs/planning/M0_STATUS.md).

## License / 许可
Code: MIT (see [LICENSE](LICENSE)). Art and recipe data: separately reviewed; see [LICENSE-ASSETS.md](LICENSE-ASSETS.md), [LICENSE-DATA.md](LICENSE-DATA.md), [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). No license claim for third-party images, trademarks or private photos. Copyright attribution confirmed: Homebar DIY contributors.
