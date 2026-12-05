# 付费转化路径（草稿，未启用）— 索引

> 状态：**草稿 / 本地分支 / 未启用**。本包只做「卖信息」的产品定义与文案，不接真实密钥、不做真实收款、不部署。
> 创建任务：`t_f75ec539`（搭建付费转化路径，先做草稿不启用）。分支：`wt/t_f75ec539`。日期：2026-11-28。

## 一句话结论

站点其实**已经搭好了一条完整的付费链路**（商品定义、收银台、验签、权限、退款都有代码），只是**总开关现在是关的**：线上运行时返回 `503 sales_closed`（「Live sales are not enabled」）。所以本卡不是从零搭路，而是把「已搭好但关着的路」整理成一份**可拍板的草稿**，让李越只需做**一件已授权的事**就能打开它。

## 本包文件

| 文件 | 是什么 | 给谁看 |
|---|---|---|
| `PRODUCT.md` | 付费产品定义：卖什么、多少钱、覆盖什么、不卖什么 | 拍板前必读 |
| `CTA-DRAFT.md` | 行动号召文案（首页 + 内容页），含可直接粘贴的 HTML 片段 | 拍板后启用 |
| `cta-home-preview.html` | 首页 CTA 草稿的本地预览（双击在浏览器打开，可看效果，不连任何支付） | 预览 |
| `cta-hainan-preview.html` | 内容页（海南医院地图页）CTA 草稿的本地预览 | 预览 |
| `PAYMENT-CHANNELS.md` | 四个支付渠道接入说明（Stripe / PayPal / 微信支付 / Dodo），含占位符、零真实密钥 | 接渠道时读 |
| `thank-you.html` | 感谢 / 确认页模板（静态，不调用任何支付接口） | 拍板后启用 |
| `ENABLE-CHECKLIST.md` | 「李越必须做的一件事」清单 | 真要开启时 |

## 硬约束逐条兑现（本包自检）

- [x] **零预算**：本包没有任何花钱动作，没有开通任何服务。
- [x] **不做真实收款**：没有任何一处调用真实支付 API；所有金额/账户/密钥均为占位符。
- [x] **不接真实密钥**：本包不含、不读取、不打印任何真实密钥；真实密钥只在生产环境变量里，本卡未触碰。
- [x] **CTA 不启用**：所有 CTA 文案以「草稿片段 + 独立预览 HTML」形式提供，**没有**写进线上 `public/index.html` 或任何内容页，线上页面一字未改。
- [x] **真实收款仍关闭**：未修改 `worker/information-live-routes.mjs` 的总开关，未设置任何 `*_LIVE_ENABLED` / `INFORMATION_PAYWALL` 环境变量。运行时仍返回 `503 sales_closed`。
- [x] **未触碰凭证**：未读取、复制、输出任何 Dodo / Stripe / PayPal / 微信支付密钥。

## 当前真实状态（已核验，非假设）

- 商品 `all-information-seven-days`：**USD 5 / 168 小时 / 不自动续费 / 仅信息**，已在 `content/service-offer.json` 定义，启动市场 `us, gb, ca, au`，条款已批准。
- 渠道：**Dodo 已接通到测试模式**（`DODO_INFORMATION_MODE` 仅支持 `test`），有完整验签/订单匹配/退款逻辑（`worker/dodo-provider.mjs`、`worker/payment-match.mjs`、`worker/information-orders.mjs`）。
- 总开关：运行时入口 `worker/handler.mjs` 把 `/api/information/*` 交给 `createInformationLiveRoutes`；当 `env.DODO_INFORMATION_LIVE_ENABLED !== 'true'` 时一律返回 `503 sales_closed`。**这就是「关着的那扇门」。**
- 真实收款：**关着**。`sales_closed` 由总开关控制，与 Dodo 后台是否 LIVE 无关。
- 唯一未决项：**Dodo 对本「新业务（中文医疗信息目录）」的商户准入审批尚未完成**（医疗/人工服务类在 Dodo 政策里属受限类别）。这一步只有李越本人能在 Dodo 后台完成，助手不能代办。

## 李越拍板前，本卡到此为止

按 2026-11-28 硬约束：开通真实收款（`DODO_INFORMATION_LIVE_ENABLED` / 商户审核 / 支付条款）必须由李越当次确认；助手不得自行开关，不得写入任何支付密钥。**本卡在李越拍板前不得进入「真实交易测试」阶段。** 下面所有文件均为「已备好的草稿」，不是「已生效的配置」。
