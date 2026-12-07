(()=>{
 const button=document.getElementById('refreshMetrics'),status=document.getElementById('metricsStatus'),table=document.getElementById('metricsTable'),rows=document.getElementById('metricsRows');
 const commerceStatus=document.getElementById('commerceStatus'),visitorStatus=document.getElementById('visitorStatus');
 const labels={coverage_check:'检查信息覆盖',access_open:'打开查询权限页',checkout_prepare:'点击准备付款',discovery:'免费首页',access:'查询权限页'};
 async function refresh(){
  button.disabled=true;table.hidden=true;rows.replaceChildren();status.textContent='正在读取…';commerceStatus.textContent='';visitorStatus.textContent='';
  try{
   const r=await fetch('/api/operations/report',{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(10000)});
   if(r.status===401||r.status===403){status.textContent='请使用经营者账号登录后刷新；其他账号无权读取。';return;}
   const data=await r.json();
   if(!r.ok||data.available!==true||!Array.isArray(data.rows))throw Error('unavailable');
   for(const item of data.rows){const tr=document.createElement('tr');for(const value of [item.day,labels[item.event]||item.event,labels[item.page]||item.page,item.channel,item.count]){const td=document.createElement('td');td.textContent=String(value);tr.append(td);}rows.append(tr);}
   status.textContent=data.from+' 至 '+data.through+'（北京时间）。'+(data.rows.length?'已读取 '+data.rows.length+' 条汇总。':'当前范围尚无已记录操作；不代表没有访客。');table.hidden=data.rows.length===0;
   const sales=data.commerce;
   commerceStatus.textContent=sales?.available?
    '近30日 LIVE 台账（另列当前经营者）：已建立结账 '+sales.checkout_sessions+'，已核验付款并写入权限 '+sales.verified_payments_with_grant+'，退款 '+sales.refunded_payments+'，有待退款记录且无已退款记录 '+sales.refund_pending_history+'，有撤销记录 '+sales.revocation_history+'。经营者结账 '+sales.operator_checkout_sessions+'、付款并写入权限 '+sales.operator_payments_with_grant+'。计数按订单创建日或原付款日，包含可能的其他验收账号。':
    'LIVE 台账未取得。';
   visitorStatus.textContent='浏览器去重统计未取得。';
   const visitors=await fetch('/api/operations/visitors',{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(10000)}).then(r=>r.ok?r.json():null).catch(()=>null);
   const today=visitors?.days?.find(d=>d.day===visitors.through);
   if(today?.events)visitorStatus.textContent='今日已记录浏览器近似值 '+today.visitors+'，覆盖检查 '+today.stage_browsers.coverage_check+'、免费指南 '+today.stage_browsers.guide_open+'、解锁页 '+today.stage_browsers.access_open+'、准备付款点击 '+today.stage_browsers.checkout_prepare+'（各阶段独立去重）。已识别机器人操作 '+today.bot_events+'、经营者操作 '+today.self_events+'。';
   else if(today)visitorStatus.textContent='今日暂无已记录浏览器操作。';
  }catch{status.textContent='统计未取得：可能尚未启用或存储暂不可用。不能当成0次，请稍后刷新。';}
  finally{button.disabled=false;}
 }
 button.addEventListener('click',refresh);void refresh();
})();
