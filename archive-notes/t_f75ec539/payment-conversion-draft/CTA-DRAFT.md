# 行动号召（CTA）文案草稿 — 首页 + 内容页

> 状态：**草稿 / 未启用**。本文件给「可直接粘贴的 HTML 片段」，**不写进线上 `public/index.html` 或任何内容页**（git status 已确认线上页面零改动）。
> 所有金额/范围须与 `PRODUCT.md` 一致：USD 5 / 168 小时 / 不自动续费 / 仅信息 / 启动市场 us,gb,ca,au。
> 占位符（尖括号 `<...>`）在拍板前**不得**填真实值。真实收银台 URL 由 `worker/checkout-routes.mjs` 的 `PAYMENT_BASE` 生成，此处不复制。

---

## 1) 首页 CTA（锚点 `#reports`，替换现有「YOUR INFORMATION ACCESS」区块）

现状：首页 `#reports` 已有一句 `168 hours — USD 5 plus applicable checkout taxes` 和「View scope」按钮，但**没有把「点哪一步就能付」讲清楚**。本草稿补一段更清晰的转化文案。

### 英文（主文案，面向 us/gb/ca/au）

```html
<section id="reports" aria-labelledby="reports-h">
  <div class="sectionhead">
    <div>
      <p class="eyebrow">YOUR INFORMATION ACCESS</p>
      <h2 id="reports-h">Take the full directory with you.</h2>
    </div>
    <p>One small payment. 168 hours of the full, source-checked directory. No subscription.</p>
  </div>

  <div class="prices">
    <article>
      <p>FREE PREVIEW</p>
      <h3>Look around</h3>
      <p>Compare published hospital information, official channels and clearly marked unknowns — no payment needed.</p>
      <a href="#condition-start">Search by condition</a>
    </article>

    <article class="cta-primary">
      <p>ONE-TIME ACCESS</p>
      <h3>168 hours <small>USD 5, plus any checkout taxes</small></h3>
      <ul class="cta-list">
        <li>Full 7-day access to every hospital, guide and fee record on the site.</li>
        <li>One payment. The 168 hours start the moment your payment is confirmed by the server.</li>
        <li>No automatic renewal. If you already have access, do not pay again to fix a sign-in.</li>
      </ul>
      <!-- 占位：真实收银台由 /api/information/* 生成，启用前不要填 URL -->
      <a id="cta-buy" href="#reports">Get 7-day access — USD 5</a>
      <p class="cta-fine">This is a draft call-to-action. The link is not connected to any payment system yet.</p>
    </article>
  </div>

  <p class="cta-fine">What this is not: no diagnosis, no guaranteed appointment, no hospital booking, no visa or travel service. We organize public sources; you contact the hospital yourself.</p>
</section>
```

### 中文（副文案，放英文下方或「语言 / 语言」切换处）

```html
<div class="cta-zh" lang="zh">
  <p>把整份来源可查的医院目录带在身边：一次付款，连续 168 小时（7 天）查阅全站全部内容。不自动续费。</p>
  <p>这不是：不提供诊断、不保证挂号、不代约医院、不办签证或订票。我们只做公开信息的整理与核实，您自己联系医院。</p>
</div>
```

**要点**：CTA 必须同时带三句「不是」边界（不诊断/不保证挂号/不代办），与首页 footer 的 `Hospital care is arranged independently` 一致，避免医疗/合规风险。

---

## 2) 内容页 CTA（锚点：`journey.html` 与 `hainan.html` 文末，`#main` 结束前插入）

这两页是「读免费预览 → 想买更多」的自然落点。每页文末插入一个轻量 CTA 条。

### 通用片段（两页共用，按需改 `data-page` 文案）

```html
<section id="paid-cta" class="paid-cta" aria-label="Information access">
  <p class="cta-fine">Draft — not enabled. No payment system is connected.</p>
  <h2>Keep reading the full directory</h2>
  <p>Preview is free. Unlock 168 hours of every hospital, guide and fee record for USD 5 — one payment, no subscription.</p>
  <a id="paid-cta-buy" href="#reports" data-page="<PAGE_ID>">Get 7-day access — USD 5</a>
  <p class="cta-fine">No diagnosis, no guaranteed appointment, no booking, no visa or travel service. Sources are organized and checked; you contact the hospital yourself.</p>
</section>
```

- `journey.html`：把 `<PAGE_ID>` 填 `journey`，插在 `</main>` 前的最后一段（紧接 `Return to hospital directory` 链接之前）。
- `hainan.html`：把 `<PAGE_ID>` 填 `hainan`，插在 `</main>` 前。
- 两页都已声明 `paid access is not enabled` / `checkout is not enabled`，本草稿**不推翻**这两句——只是把「买」的入口准备好，真正启用时才连线上收银台。

---

## 3) 本地查看（不连任何支付）

- `cta-home-preview.html`：把首页 `#reports` 草稿片段渲染成单页，双击在浏览器打开即可看效果。
- `cta-hainan-preview.html`：把 `hainan.html` 文末 CTA 条渲染成单页。
- 两份预览都**不含**任何支付调用，只是把视觉与文案摆出来给 N 越过目。

---

## 4) 启用条件（满足才替换线上）

1. N 越当次确认开收（见 `ENABLE-CHECKLIST.md`），且真实收款开关仍由 N 越控制。
2. 占位符 `<PAGE_ID>` 已替换，`#cta-buy` / `#paid-cta-buy` 的 `href` 由 `worker/checkout-routes.mjs` 在运行时注入（不写死 URL）。
3. 三句「不是」边界与 footer 文案保持一致。
4. 上线前跑一次 `npm test`（兄弟卡 `t_06a8717d` 已确认本地测试通过）。
5. 启用前仍为草稿：线上 `public/index.html` / `journey.html` / `hainan.html` 当前**一字未改**（见 git status）。
