# 支付渠道接入说明（草稿，零真实密钥）

> 状态：**草稿 / 未启用 / 零预算 / 零真实密钥**。本文件只写「怎么接」，**不含、不读取、不打印任何真实密钥**。
> 任务点名 Stripe / PayPal / 微信支付；但本仓**已接好的渠道是 Dodo**。推荐顺序与理由见下。

## 推荐顺序（单一推荐）

| 顺序 | 渠道 | 现状 | 推荐理由 |
|---|---|---|---|
| **1（首选）** | **Dodo Payments** | 已接好测试模式，含验签/订单匹配/退款 | **零新增编码**。`worker/dodo-*.mjs` 已落地，只差总开关 + 商户审批。这是「先完成、后完美」的唯一正解。 |
| 2 | Stripe | 未接入 | 若 Dodo 商户审批走不通，Stripe 是国际卡最稳的备选；需另写集成、接 webhook、配占位密钥。 |
| 3 | PayPal | 未接入 | 适合买家偏 PayPal 的场景（us/gb/ca/au 有 PayPal 用户）；需另写集成。 |
| 4 | 微信支付 | 未接入 | **对海外买家基本不可行**：微信支付商户号需中国大陆主体，且主要服务境内收款，难以向 us/gb/ca/au 买家收美元。仅当 N 越另有境内收单需求时再评估。 |

> 结论：**先走 Dodo**。Stripe/PayPal/微信支付是「Dodo 卡住时」的备选，不是并行去做的三件事。

---

## 1) Dodo Payments（已接好，推荐）

**已落地代码**（只读，不改）：
- `worker/dodo-provider.mjs`（~11 KB）：构造请求 + 验签 + 加固，含 `createPreparedLiveInformationProvider`。
- `worker/dodo-checkout.mjs`（~5.8 KB）：收银台链接生成，`DODO_INFORMATION_MODE` 仅支持 `test`。
- `worker/payment-match.mjs`：把支付事件匹配到订单。
- `worker/information-orders.mjs`：订单/权限账本。
- 运行时门：`worker/handler.mjs` → `createInformationLiveRoutes`，总开关 `env.DODO_INFORMATION_LIVE_ENABLED`。

**占位符（N 越在 Dodo 后台取，本卡不填）**：

| 占位符 | 说明 | 真实值 |
|---|---|---|
| `<DODO_LIVE_KEY>` | Dodo LIVE 收款密钥 | **[REDACTED — 由 N 越在 Dodo 后台生成，不写入本仓/本卡]** |
| `<DODO_WEBHOOK_SECRET>` | webhook 验签密钥 | **[REDACTED]** |
| `<DODO_MERCHANT_STATUS>` | 商户准入审批状态 | 当前：待 N 越完成 Dodo 后台身份/PIF 与医疗类别说明 |

**接入步骤（概要，详见 `ENABLE-CHECKLIST.md`）**：
1. N 越在 Dodo 后台完成商户身份/PIF + 医疗/信息服务类别说明（受限类别，需人工过审）。
2. Dodo 生成 LIVE 密钥与 webhook 密钥（占位符 `<...>` 在此被替换为真实值，但**只写进生产环境变量，不写进代码/本仓**）。
3. 生产部署设 `DODO_INFORMATION_LIVE_ENABLED=true` + `INFORMATION_PAYWALL=enabled` + `DB` 就绪。
4. 跑一次测试交易，确认真实收款成功、权限发放、退款路径可走。

---

## 2) Stripe（备选，需新写集成）

- **能力**：国际卡 + Apple/Google Pay，支持 us/gb/ca/au 收美元；webhook 验签成熟。
- **需要**：`worker/stripe-provider.mjs`（参照 Dodo 结构）、`STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET` 占位符、生产 webhook 路由、测试交易。
- **费率（参考，非报价）**：us 卡 2.9% + 0.30；跨境 +1%；退款免费、争议 USD 15。USD 5 国际卡处理费约 0.445。
- **注意**：医疗/健康类在 Stripe 政策里也受限，需按「数字信息商品」而非「医疗服务」申报。

## 3) PayPal（备选）

- **能力**：us/gb/ca/au 有 PayPal 用户，适合卡外备选。
- **需要**：`worker/paypal-provider.mjs`、`PAYPAL_CLIENT_ID` / `PAYPAL_SECRET` 占位符、OAuth + webhook。
- **费率（参考）**：us 跨境 3.49% + 0.49；USD 5 约 0.665。
- **注意**：PayPal 对「虚拟数字商品」接受度高，医疗信息可按数字信息申报。

## 4) 微信支付（基本不可行，仅境内场景）

- **结论**：对海外 us/gb/ca/au 收美元**基本不可行**——商户号需中国大陆主体，主要服务境内收款。
- **仅当** N 越另有「境内收单/境内买家」需求时再评估；否则不做。
- 若要做：需 `wxpay` 商户号、API 证书、`WECHAT_MERCHANT_ID` / 证书占位符，且只能收境内买家、币种为 CNY。

---

## 统一约束（四渠道通用）

- **零真实密钥**：本文件所有密钥均为占位符，真实值只进生产环境变量，不进代码、不进本仓、不进本卡。
- **感谢/确认页**：见 `thank-you.html`（静态模板，不调用支付）。
- **总开关**：任何渠道的真实收款都由生产环境变量门控，N 越当次确认才打开。
- **未触碰凭证**：本卡未读取/复制/输出任何真实密钥。
