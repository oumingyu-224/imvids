# CF Git 集成部署——控制台配置清单

> 分支：`cf`（已推送，提交 c0dfdd6）
> 本地不再参与部署，push 到 `cf` 分支即自动构建上线。
> 本清单一次配完，之后日常 = 改代码 → push → 自动部署。

## 1. 连接仓库

1. CF 控制台 → `Workers & Pages` → `创建` → `Workers` → `导入存储库`。
2. 选仓库 `oumingyu-224/imvids`，项目名填 `oddbeam`（必须与现有 Worker 同名，或先删掉之前那个空壳 Worker）。
3. 分支控制选 `cf` 分支（**不要选 main**，main 仍归 Vercel 生产站）。

## 2. 构建配置

- **构建命令**（整段复制）：

```bash
cp wrangler.ci.toml wrangler.toml && npx opennextjs-cloudflare build && npx opennextjs-cloudflare deploy
```

- **部署命令**：留空（已含在构建命令里）。
- **根目录**：留空。

## 3. 构建变量（构建配置里的 Variables，构建期使用）

| 变量 | 值 |
|---|---|
| `NEXT_PUBLIC_APP_URL` | `https://www.oddbeam.com` |
| `NEXT_PUBLIC_APP_NAME` | `oddbeam` |
| `NEXT_PUBLIC_THEME` | `default` |
| `NEXT_PUBLIC_APPEARANCE` | `system` |
| `DATABASE_URL` | 你的 Supabase 连接串（`.env.production` 里同款） |
| `DATABASE_PROVIDER` | `postgresql` |
| `DB_SINGLETON_ENABLED` | `false` |
| `DB_SCHEMA` | `chatgptimage2` |
| `AUTH_SECRET` | `.env.production` 里同款 |

> 构建环境在 CF 海外机房，直连 Supabase 无需代理——之前本地构建时数据库连不上的问题在这里天然不存在。

## 4. 运行时变量（部署完成后配一次）

进入部署好的 Worker → `Settings` → `Variables and Secrets`：

| 类型 | 变量 | 值 |
|---|---|---|
| Secret | `DATABASE_URL` | 同上连接串 |
| Secret | `AUTH_SECRET` | 同上 |

> 其余非敏感变量已由仓库里的 `wrangler.ci.toml` 自带（`keep_vars = true` 保证不会被部署覆盖掉这两个 Secret）。配完 Secrets 后重新触发一次构建生效。

## 5. 首次构建

配置完点 `Save and Deploy`，观察构建日志：

- 编译、静态页生成（36 页）、OpenNext 转换、上传部署，总时长约 3–5 分钟。
- 构建成功后用 `https://oddbeam.a1345240039.workers.dev` 验证。

## 6. 验证与收尾

- 按 `docs/cloudflare-manual-steps.md` 第 3 步清单验证核心流程（登录、生成、上传、支付）。
- 稳定后：Hyperdrive（第 4 步）、R2（第 5 步）、域名切换（第 6 步）。
- 验证通过、域名切换完成后，把 `cf` 分支合并回 `main`，CF 分支控制改回 main，Vercel 下线。

## 日常更新流程（配置完成后）

```bash
git checkout cf && git add -A && git commit -m "..." && git push
```

push 后 CF 自动构建部署，无需本地跑任何构建命令。

> 更新（15:20）：控制台生产分支已设为 cf，本提交用于触发 cf 分支的自动构建。
