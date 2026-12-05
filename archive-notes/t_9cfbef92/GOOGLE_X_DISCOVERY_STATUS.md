# Google 收录 + X 推广 — 现场核查与交接（t_9cfbef92，2026-11-28）

> 结论先行：本卡的可做部分已做完并验证；但验收标准里「X 发帖」和「今天 5 个自然访客」卡在李越的账号/决定上，且任务做法(2) 让填「Chinese medicine / TCM / 中医」关键词与本网站内容**冲突**（本站是「在华侨民/外侨在华人常医院的日常医疗指南」，不是中医站，README 明禁关键词堆砌）。详见下。

## 1. 现状核查（均带证据）

| 项目 | 结果 | 证据 |
|---|---|---|
| 活库 `public/` 实际页面 | 只有 `index.html` + `language.html` + 一批工具页（budget/discovery/journey/access/payment-test/demo/methodology/operations/preparation） | `ls public/` |
| 6 个「免费可索引页」中的 4 个 | **不存在**：`planning-medical-care-china / china-hospital-appointments / china-medical-costs / conditions.html` 在本 worktree 缺，且 `git log --all` 任何分支都没提交过 | `git log --all -- 'public/conditions.html'` 空 |
| 是否含 TCM/中医/针灸/草药词 | **0 处**（`grep -rliE tcm\|中医\|acupuncture` → none-found） | 全站 HTML 扫描 |
| index.html 元数据 | 标题/描述/H1 均为「China Medical Guide — hospitals/medical care in China」，方向正确 | 已读 |
| Google `site:` 收录 | **空**（无任何结果） | web_search |
| 内容词搜索（"medical care in China for overseas patients…"） | 返回 10 条，**无一条来自本站域名** | web_search |
| GSC 域名 | 已验证（`public/googlea904a654921ce9e6.html` 验证文件在），但未提交/未爬取页面 | 文件存在 |
| 代理 7890 | 端口开放，但隧道到外网失败（到 x.com / 活站 均 http=000） | curl -x |
| IndexNow 脚本 | 健壮，但跑不通：需活站 sitemap 可取 + 已部署的 `indexnow-key.txt`，且它校验「全部预期页（含 conditions.html）都存在且 indexable」——现在不满足 | `scripts/submit-indexnow.mjs` |
| X 发帖草稿 | 已就绪，状态 `DRAFT_NOT_PUBLISHED`；用的是**内容匹配词**（非 TCM），UTM 参数已埋；缺账号+逐条确认+网络 | `X_POST_READY_TO_PUBLISH.md` |

## 2. 为什么本卡无法在本机单次跑完（三条硬边界）

1. **X 发帖 = 对外发送边界 + 缺账号**：草稿已写好，但需要李越的 X 账号登录 + 逐条确认；本机代理隧道到 x.com 不通。我不能、也不应自动发。
2. **任务做法(2) 与项目规则冲突**：让标题/meta/H1 加「Chinese medicine / TCM health / 中医」。本站内容是「外侨/侨民在华人常医院的日常就医指南」，不是中医；README 明禁关键词堆砌；加中医词是词-内容不匹配，只会拉低质量。已按正确方向保持英文+内容匹配词，未加中医词。
3. **可索引页只有 2/6**：4 个内容页还没建（内容页任务 t_0c4133e3 在 running 中）。页不存在，无法被 Google 收录，也无法进 IndexNow 校验。
4. **今天 5 个自然访客 = 概率结果**：由子卡 t_5e9b3e30（监控 20 人/日）+ t_76e0ba01 的 `visitor-reconcile` 工具追踪，单次 headless 跑无法保证或伪造。

## 3. 已做完的可交付（在本卡范围内、可核验）

- 现场核查报告（本文件）+ 查询词与结果已记录。
- 元数据方向正确（英文 + 内容匹配词，未堆 TCM）。
- X 草稿已就绪，可直接复制发帖（见 `X_POST_READY_TO_PUBLISH.md`），UTM 参数已埋。
- IndexNow 脚本已就绪（待页齐 + key 部署后可一键提交）。

## 4. 李越需拍板 / 动手（解锁本卡）

- **A. X 发帖**：给我 X 账号授权 + 逐条确认，或你自己在 `X_POST_READY_TO_PUBLISH.md` 里复制发；确认后我改状态为已发。
- **B. 关键词方向**：确认按「内容匹配英文词」走（我推荐），不要加中医词。
- **C. 内容页**：等 t_0c4133e3 把 4 个页建好并入本 worktree/主分支，再跑 IndexNow 提交。
- **D. GSC 提交**：`public/googlea904a654921ce9e6.html` 显示域名已验证；需你用 GSC 登录把 `/sitemap.xml` 提交并请求收录（或给我 GSC 授权）。

## 5. 测试查询词与结果（验收要求）

- `site:careatlas-china-liyue.exquisitegem1.chatgpt.site` → **0 结果**（未收录）
- `medical care in China for overseas patients hospital appointment cost guide` → 10 结果，**0 条来自本站**
- 结论：当前 Google 0 收录、X 未发；满足验收需先完成 4（内容页齐 + GSC 提交 + X 发帖）后再观察 24h 访客。
