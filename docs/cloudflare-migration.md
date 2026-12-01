# Vercel → Cloudflare 迁移步骤文档

> 项目：imvids（ShipAny 模板，Next.js 16.0.7）
> 迁移目标：Cloudflare Workers
> 整理日期：2026-12-01
> 依据：ShipAny 官方部署文档 + 本项目代码实测（2026-12-01）

## 一、背景与现状

### 触发原因

- Vercel Fluid Compute 主动 CPU 时长超限，部署自 2026-12-01 起暂停至 2026-12-31，或升级付费计划立即恢复。
- 迁移窗口充足，无需仓促操作。

### 项目已具备的 CF 适配（代码已验证）

- 部署脚本齐备：`cf:preview` / `cf:deploy` / `cf:upload` / `cf:typegen`（基于 opennextjs-cloudflare）。
- `wrangler.toml.example` 已含 Workers 适配项：`nodejs_compat`、Hyperdrive、`DB_SINGLETON_ENABLED`、`DB_MAX_CONNECTIONS=1`。
- 存储：内置 `R2Provider`（`src/extensions/storage/r2.ts`），走 aws4fetch 的 S3 兼容 API，平台无关，Workers 可用，代码零改动。
- `@vercel/analytics` 由后台配置 `vercel_analytics_enabled` 开关控制，默认关闭，不是阻塞项。

### 已验证的缺口（迁移必须先补）

1. **硬阻塞**：项目为 `next 16.0.7`，OpenNext 不支持 Next.js 16，需降到 `15.5.5`（连带 `@next/bundle-analyzer`、`@next/third-parties`、`eslint-config-next` 同步降级）。
2. `open-next.config.ts` 不存在，需按 OpenNext 文档补建。
3. `opennextjs-cloudflare` 依赖未安装（node_modules 与 pnpm-lock 均无），需 `pnpm add -D opennextjs-cloudflare`。

## 二、阶段一：前置决策

- [ ] 确认迁移动机成立：升级 Vercel Pro（约 $20/月）vs CF Workers（$5/月起），权衡迁移改造成本。
- [ ] 接受 Next.js 16 → 15.5.5 降级方案；确认项目没有依赖 Next 16 特有特性（动手前先梳理）。
- [ ] 确定迁移时间点，避开业务高峰；Vercel 现有部署在暂停期内已上线的版本仍可访问。

## 三、阶段二：环境准备

- [ ] 确认 Cloudflare 账号可用，能创建 Workers 项目。
- [ ] 从当前主分支创建新分支 `cf`，所有适配改动隔离在该分支。

## 四、阶段三：代码适配

- [ ] 降级依赖：`next` → `15.5.5`，同步调整 `@next/bundle-analyzer`、`@next/third-parties`、`eslint-config-next`。
- [ ] `pnpm install`，跑 `tsc` 确认类型无错误；有类型报错逐个处理，不静默跳过。
- [ ] 安装适配器：`pnpm add -D opennextjs-cloudflare`。
- [ ] 参照 [OpenNext 文档](https://opennext.js.org/cloudflare/get-started#existing-nextjs-apps) 补建根目录 `open-next.config.ts`。

## 五、阶段四：配置文件

- [ ] `cp .env.example .env.production`，填线上环境变量：`NEXT_PUBLIC_APP_URL`、`NEXT_PUBLIC_APP_NAME`、`DATABASE_URL`、`DATABASE_PROVIDER=postgresql`、`DB_SINGLETON_ENABLED=false`、`AUTH_SECRET` 等。
- [ ] `cp wrangler.toml.example wrangler.toml`，把 `.env.production` 内容填进 `[vars]`，改 `name`。
- [ ] 首次部署前**注释掉** `[[hyperdrive]]` 配置，部署成功后再启用。
- [ ] 保持 `DB_SINGLETON_ENABLED = "false"`——Workers 不支持数据库单例。

## 六、阶段五：首次部署与验证

- [ ] `pnpm cf:preview` 本地预览，确认 build 通过。
- [ ] `pnpm cf:deploy`；首次执行会输出 Cloudflare 授权链接，浏览器登录授权。
- [ ] 用输出的预览地址逐项跑通核心流程：
  - [ ] 首页与内页渲染、多语言切换
  - [ ] 注册 / 登录 / 回调
  - [ ] 图片生成、视频生成、音乐生成（API 调用链）
  - [ ] 图片上传（`/api/storage/upload-image`）
  - [ ] 支付回调（Stripe / PayPal / Creem webhook）
  - [ ] 管理后台设置页读写
- [ ] 在 Cloudflare 控制台 `Workers & Pages → 项目 → Observability` 点 `Live` 看实时日志，异常用 `console.log` 重部署排查。

## 七、阶段六：数据库与存储配置

### Hyperdrive（数据库加速）

- [ ] Cloudflare 控制台 `Storage & databases → Hyperdrive → Create configuration`，选 `Connect to public database`，填线上数据库连接串。
- [ ] 复制配置 ID，回填 `wrangler.toml` 的 `[[hyperdrive]]`（`binding` 固定为 `HYPERDRIVE`，`localConnectionString` 填线上库地址）。
- [ ] 重新 `pnpm cf:deploy`，在 Hyperdrive 管理页确认查询统计出现。

### R2（文件存储，代码零改动）

- [ ] Cloudflare 控制台创建 R2 桶，生成 API Token（access key / secret key）。
- [ ] 站点管理后台设置页填入：`r2_access_key`、`r2_secret_key`、`r2_bucket_name`、`r2_account_id`、`r2_upload_path`。
- [ ] **必配** `r2_domain`（R2 桶绑定的公开域名或 r2.dev 地址）——未配置时 `getPublicUrl` 返回的是不可公开访问的 S3 endpoint 地址，生成内容的图片 URL 会全部失效。
- [ ] 上传一张测试图，确认公开 URL 可访问、去重逻辑正常。

## 八、阶段七：域名切换

- [ ] 域名服务商后台把 NAMESERVER 改为 Cloudflare 提供的两个地址（托管后即有 DNS / SSL / CDN）。
- [ ] Workers 项目 `Settings → Domains & Routers → Add → Custom Domain` 添加正式域名。
- [ ] DNS 生效：一般半小时内，最长 48 小时。切换前把旧 DNS TTL 调低（如 300 秒），加快回切速度。
- [ ] 切换期间保持 Vercel 旧站在线，避免 SEO 中断（域名解析只会指向其中一个）。

## 九、阶段八：验证与回滚

- [ ] CF 正式域名上线后，完整重复阶段五的验证清单。
- [ ] 保留 Vercel 项目与部署 1–2 天作为回滚预案；异常时把 DNS 切回 Vercel。
- [ ] 验证通过后：Vercel 项目下线 / 暂停，Vercel 订阅按需退订。
- [ ] 收尾（可选）：若后台曾开启 Vercel Analytics，切到 GA / Clarity / Plausible / OpenPanel，之后可移除 `@vercel/analytics` 依赖。

## 十、迁移后核对清单

- [ ] 全站 HTTPS 正常，证书由 CF 签发。
- [ ] 数据库连接走 Hyperdrive，无单例报错。
- [ ] R2 上传与公开访问正常。
- [ ] 支付 webhook 在新域名下可达（Stripe / PayPal 后台的 webhook 地址如绑定旧域名需同步更新）。
- [ ] robots.txt、sitemap、Google Search Console 重新提交新域名（若换域名）或确认原域名解析正常。
- [ ] 观察一周 CF Workers 用量与费用，确认成本符合预期。
