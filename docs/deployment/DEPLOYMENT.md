# Deployment v1.0 / 部署指南 (ZH/EN)
Target: GitHub Pages public repository + Supabase Free. This is a runbook for implementation; no active workflows or application shipped in this archive. Verify current official instructions, supported versions and free service limits at M0/M2. No paid upgrade.

## GitHub Pages frontend / 静态前端
1. Create own public repo (e.g. homebar-diy); choose Pages Source: GitHub Actions under Settings → Pages. / 创建自己的公开仓库，Settings→Pages 选择 Actions。
2. Vite build base "/homebar-diy/" for project site, "/" for an account root site; derive from actual repo/Pages environment. HashRouter app paths, manifest start_url and scope relative to base; links/asset paths base aware. / 子路径、HashRouter、资源和 PWA scope 均需一致。
3. After M0 scaffold, CI uses npm ci and npm run checks/build, upload dist via official Pages actions, deploy only success on trusted main. Workflow uses read contents, Pages deployment only pages:write/id-token:write privileges. Pin action SHAs after review. / PR 无生产配置，主分支检查通过才发布。
4. Test reload of /#/menu etc; OAuth callback arrives on base URL without fragment; PKCE exchange then hash route. PWA install icon/name and network-only sensitive paths checked. / 验证刷新、跳转及安装。
5. Placeholder deployment needs no backend; not-configured view should not make API calls. / 未配置时展示初始化提示。

## Own Supabase / 自己的后端
1. Provision free Supabase project in owner-approved region (EU suggested if appropriate, not assumed). Each owner uses unique project; do not copy source instance settings.
2. Install compatible CLI and Docker for local testing, initialize migrations in isolated local environment. Review migration diff, RLS/grants, tests, backup. Manual production migration only with approval. Generic seed idempotent and no real data.
3. Enable anonymous sign-ins and abuse controls; implement server guest profile; owner creates GitHub OAuth App in own GitHub Developer Settings, GitHub app callback URL exactly Supabase project's provider callback (typically https://<project-ref>.supabase.co/auth/v1/callback). Configure client ID/secret privately in Supabase Auth provider. In Supabase URL config set site URL and exact allowed front-end callback/base URLs including development. Do not place OAuth secret in Vite environment or chat. / 在 Supabase Auth 设置中保存 OAuth 配置，不在 URL 或公有仓库放密钥。
4. With owner consent sign in once, verify stable GitHub provider identity + Auth user ID from trusted server/dashboard, explicitly whitelist via private admin bootstrap process. No first-user auto grant; verify unrelated OAuth login denied.
5. Set app publishable URL/key through instance config/build variables; see .env.example. Provider URL and key discoverable in browser; authorization depends on verified RLS. Server-only service credentials/pepper in Supabase Secrets.
6. Realtime scoped channels and Storage buckets, public approved assets vs private photos; run real authorization tests. Test anonymous identity, invite, order and manual queue before enabling actual party. / 真实库存通过后台导入，不提交到 GitHub。

## Environments / 环境
Dev & CI use local Supabase with synthetic seed; optional separate free test project if quota permits; prod distinct. No fork PR secrets. Owner's prod schema migration manual controlled; front-end deploy doesn't migrate DB automatically. GitHub Secrets not sufficient if injected into public JS. No real data in test preview.
 
## Rollback and backup / 回滚备份
Revert front-end commit and redeploy known good artifact; ensure backward-compatible migrations (expand/contract), never destructive down blindly. Before migrations/export/party, check service state and manually create encrypted local backups: DB schema/data via supported Supabase CLI/dump workflow, Auth restoration limitations documented, Storage objects separately; restore into isolated test and verify counts, constraints, RLS, admin identities and data. Do not include production DB in public archive. 180-day order retention with owner export/cleanup; do not purge active records.
 
## Free plan / 费用
$0 hosting target; no domain purchase/no paid runtime API/no subscriptions. Free Supabase may pause after low activity ~7 days; check and restore before party, no keepalive dodge, backup regularly. Track storage/egress/MAU/realtime/actions quotas from official pricing. Previously discussed DB 500MB, storage 1GB, standard egress 5GB, MAU 50k, realtime ~200: reverify plan dashboards; don't promise future quotas. GitHub Pages static noncommercial usage, review usage rules. If service no longer free, pause or propose free alternative, only owner approves any cost.

## Sources
GitHub custom workflows: https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages
GitHub Pages limits: https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
Vite static deploy: https://vite.dev/guide/static-deploy.html
Supabase GitHub OAuth: https://supabase.com/docs/guides/auth/social-login/auth-github
Anon Auth: https://supabase.com/docs/guides/auth/auth-anonymous
RLS: https://supabase.com/docs/guides/database/postgres/row-level-security
Price: https://supabase.com/pricing ; pausing: https://supabase.com/docs/guides/platform/free-project-pausing

## 完整中文部署步骤
1. 创建自己的公开仓库，打开 Settings → Pages，选择 GitHub Actions。M0 生成空白工程，检查 npm 构建与 Vite base（仓库子路径），HashRouter、PWA 作用域及资源路径一致。PR 只检查，不获得生产凭证；仅可信 main 检查成功部署 dist。M0 无后端时禁止 API 调用。
2. M2 创建自己独立的 Supabase 免费项目，确认区域；本地使用 CLI 与 Docker 测试迁移、RLS、约束、测试种子，再经批准运行线上迁移。每个部署者拥有自己的独立项目。
3. Supabase 开启匿名登录与防滥用措施。在 GitHub Developer Settings 建 OAuth App，由 Supabase 项目提供准确 callback URL，GitHub Client ID/secret 只填入 Supabase 的 GitHub provider；设置准确前端 Site URL 和回调白名单。首次管理员登录后根据可信身份标识手动加入白名单，其他 GitHub 账号不得获得管理权限。绝不将 OAuth secret 或 service role key 放入前端、Git 或聊天。
4. 实例配置填自身 Supabase URL 与 publishable key，真实公开访问由 RLS/RPC 控制。配置 Realtime 与 Storage 的权限，测试访客、邀请、管理员和实际订单。真实酒瓶照片及库存由后台录入，不提交仓库。
5. 正式发布前实机验证路由刷新、OAuth、邀请、扫码、PWA 安装和离线禁止写入。检查免费配额、项目暂停及恢复流程；不要用规避平台限制的方法保活。服务暂停时明示不可用。
6. 回滚前端使用已验证 commit 重部署；数据库使用兼容迁移，不盲目降级或删表。生产变更前加密备份，数据库、Auth 恢复限制、Storage 分开处理；隔离环境验证恢复。180天历史导出与清理仅管理员。
7. 任意克隆者遵循相同流程，不绑定原作者 Supabase 或 GitHub App。免费方案是否仍适用在部署日重新核实，若无法继续零预算，暂停并向主人提议方案。
