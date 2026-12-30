# Independent deployment / 独立部署
Homebar DIY is an independently deployable single-bar app, not multi-tenant SaaS. "Self-hostable" here includes own managed Supabase and static hosting; complete Docker/VPS self-host backend is future optional support, not current tested method.

## Fork workflow / 克隆
1. Fork/clone repository; select own brand and deployment repository.
2. Create own Supabase project, credentials and GitHub OAuth App; install reviewed migrations and generic seed after implementation. Follow [Deployment](DEPLOYMENT.md).
3. Set own public instance config; no original project URL embedded, no central telemetry. Use unique Auth storage and PWA scope. For strong isolation use different browser origins if possible. Without config, fail closed.
4. Sign in, privately whitelist owner; test unauthorized OAuth users. Choose themes, optional slogan, locale; upload own licensed assets privately and manage stock. Never upload real photos/data to public GitHub.
5. Share own URL/invite only. Separate DB/Auth/Storage/Secrets; no homebar67 visitor or order data.
6. Upgrade: review CHANGELOG/ADR, backup, test migration in isolated environment, then deploy. Data and art licenses separate, preserve notices. 
中文：克隆只共享代码和许可允许的示例资源。每位部署者必须创建自己的后端和 OAuth 配置，无配置时禁止自动连接原作者。升级先备份并测试，原作者不承担运行成本。
 
## Isolation acceptance
Deploy second disposable instance with independent project config; from both test browsers verify network requests never target other project (except public source docs), cross Auth tokens/invite IDs fail, no shared inventory/order/profile/admin, credential mismatch safe error. Without this test don't claim independent deployment verified.
