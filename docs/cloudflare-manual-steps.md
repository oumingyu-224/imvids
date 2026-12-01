# Cloudflare 迁移——用户操作清单

> 配套文档：`docs/cloudflare-migration.md`（完整迁移步骤）
> 本文档只列**需要你亲自在控制台 / 后台操作**的事项，按顺序执行。
> 代码侧适配（依赖降级、open-next.config.ts、配置文件模板）由 AI 完成，你操作时无需再改代码。

## 1. 前置确认

- [ ] Cloudflare 账号可登录，能创建 Workers 项目。
- [ ] 域名服务商后台（Godaddy / Namecheap 等）可登录，后面要改 NAMESERVER。
- [ ] 线上 PostgreSQL 连接串在手边（第 2 步要用）。

## 2. 填写环境变量（两处文件，值相同）

以下文件已建好模板，敏感值留了占位符，**请你自己填，不要把密钥发到对话里**：

| 文件 | 位置 | 要填的项 |
|---|---|---|
| `.env.production`（项目根目录） | 对应字段 | 见下表 |
| `wrangler.toml`（项目根目录） | `[vars]` 区块 | 见下表 |

| 变量 | 说明 |
|---|---|
| `DATABASE_URL` | 线上 PostgreSQL 连接串，格式 `postgresql://user:password@host:port/db` |
| `DATABASE_PROVIDER` | 固定填 `postgresql` |
| `AUTH_SECRET` | 终端执行 `openssl rand -base64 32` 生成 |
| `NEXT_PUBLIC_APP_URL` | 正式域名，如 `https://your-domain.com` |
| `NEXT_PUBLIC_APP_NAME` | 站点名 |
| `DB_SINGLETON_ENABLED` | 固定填 `false`（Workers 不支持单例），保持模板值即可 |

> `wrangler.toml` 里 `[[hyperdrive]]` 区块当前已注释，第 4 步配置完成后再启用。

## 3. 首次部署与授权

- [ ] 项目根目录执行 `pnpm cf:deploy`。
- [ ] 首次运行会输出 Cloudflare 授权链接，**浏览器打开并登录 CF 账号点击授权**。
- [ ] 授权后命令继续执行，结束会输出一个 `*.workers.dev` 预览地址。
- [ ] 用预览地址跑一遍验证：首页渲染、注册登录、图片/视频生成、图片上传、支付回调、管理后台。异常看控制台 `Workers & Pages → 你的项目 → Observability → Live`。

## 4. Hyperdrive（数据库加速，部署成功后做）

- [ ] CF 控制台 `Storage & databases → Hyperdrive → Create configuration`。
- [ ] 选 `Connect to public database`，填线上数据库连接串（与第 2 步 `DATABASE_URL` 相同）。
- [ ] 创建后复制配置 ID，回填 `wrangler.toml` 的 `[[hyperdrive]]` 两处：
  - `id = "你的配置ID"`
  - `localConnectionString = "线上数据库连接串"`
  - 并删掉该区块前面的 `#` 注释（`binding` 固定为 `HYPERDRIVE`，不要改）。
- [ ] 重新执行 `pnpm cf:deploy`。
- [ ] 回到 Hyperdrive 管理页确认出现查询统计，即生效。

## 5. R2 建桶与配置（代码零改动，全部后台操作）

- [ ] CF 控制台 `R2 → Create bucket`，记住桶名。
- [ ] `R2 → Manage API Tokens → Create API Token`，权限选**对象读写**，生成后保存 Access Key ID 和 Secret Access Key（只显示一次）。
- [ ] 给桶开启公开访问：桶 `Settings → Public access`，绑定 r2.dev 公开域名或自定义公开域名。
- [ ] 打开站点**管理后台 → 设置页**，填入以下配置项：

| 配置项 | 值 |
|---|---|
| `r2_access_key` | API Token 的 Access Key ID |
| `r2_secret_key` | API Token 的 Secret Access Key |
| `r2_bucket_name` | 桶名 |
| `r2_account_id` | CF 账户 ID（控制台首页右侧可见） |
| `r2_upload_path` | 上传目录，如 `uploads` |
| `r2_domain` | **必填**：桶的公开访问域名。不填则图片 URL 全部无法访问 |

- [ ] 上传一张测试图，确认返回的公开 URL 能在浏览器直接打开。

## 6. 域名切换

- [ ] 域名服务商后台把 NAMESERVER 改为 Cloudflare 分配的两个地址（添加站点时页面会显示，形如 `xxxx.ns.cloudflare.com`）。
- [ ] 改之前把旧 DNS 记录的 TTL 调低（如 300 秒），方便异常时快速切回 Vercel。
- [ ] CF 控制台 `Workers & Pages → 你的项目 → Settings → Domains & Routers → Add → Custom Domain`，填正式域名。
- [ ] 等 DNS 生效：一般半小时内，最长 48 小时。
- [ ] 切换期间 Vercel 旧站保持在线，不要提前关停。

## 7. 支付 webhook 检查

- [ ] Stripe / PayPal / Creem 后台检查 webhook 地址：如绑定的是旧 Vercel 域名，改为正式域名（或确认支付平台配置的是相对固定的自定义域名则无需动）。
- [ ] 用小额或测试模式验证一次支付回调可达。

## 8. 验证收尾与回滚预案

- [ ] 正式域名上线后，完整重复第 3 步验证清单。
- [ ] 保留 Vercel 项目 1–2 天；异常时把 DNS 切回 Vercel 即完成回滚。
- [ ] 稳定后：Vercel 项目暂停 / 删除，按需退订订阅。
- [ ] 确认 `sitemap.xml` 可访问、Google Search Console 状态正常。
- [ ] 观察一周 CF Workers 用量与账单，确认成本符合预期。

## 快速对照：你总共要做的动作

1. 填两处环境变量 → 2. 跑 `pnpm cf:deploy` 并浏览器授权 → 3. 建超驱动（Hyperdrive）配置回填并重新部署 → 4. 建桶 + `Token` + 后台填 R2 配置 → 5. 改域名系统 (NAMESERVER) + 加自定义域名 (Custom Domain) → 6. 查支付 `Webhook` → 7. 验证 1–2 天后下线 Vercel。
