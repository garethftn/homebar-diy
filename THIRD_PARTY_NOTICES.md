# 第三方声明
当前没有第三方代码、图像或配方数据随包分发。候选来源见 docs/references/REFERENCES.md 和 SKILLS_REGISTRY.md。
复用时每个条目登记名称、版本或 commit、来源、许可证全文/NOTICE、文件范围、改动、作者及审批；区分研究参考和实际导入。未经审查不得复制、运行或提交。依赖的许可证清单于 M0 锁定后建立。

## M0 npm dependencies and GitHub Actions
M0 uses exact direct versions and a committed package-lock.json; no externally sourced application code, artwork, recipe data or Skill copied. Runtime dependencies are MIT: React, React DOM, React Router/React Router DOM, scheduler, cookie, set-cookie-parser. Their full notices from installed packages are in [public/THIRD_PARTY_LICENSES.txt](public/THIRD_PARTY_LICENSES.txt) and the static build artifact. Build-only dependencies are not shipped; all lockfile license identifiers are recorded in [dependency inventory](docs/references/M0_DEPENDENCY_LICENSES.md). Actions are pinned and reviewed in [Skill/source audit](docs/references/M0_SKILL_AUDIT.md).

## Independent identity test release
The isolated page uses the exact locked `@supabase/supabase-js` 2.121.0 dependency and its transitive SDK packages from npm. Installed license notices for these packages are collected by the checked build into `auth-test-assets/THIRD_PARTY_LICENSES.txt`; the visitor artifact and its existing notices remain unchanged. The SDK is bundled only by the independent identity entry.
