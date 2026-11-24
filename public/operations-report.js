(()=>{
 const button=document.getElementById('refreshMetrics'),status=document.getElementById('metricsStatus'),table=document.getElementById('metricsTable'),rows=document.getElementById('metricsRows');
 const labels={coverage_check:'检查信息覆盖',access_open:'打开查询权限页',checkout_prepare:'点击准备付款',discovery:'免费首页',access:'查询权限页'};
 async function refresh(){
  button.disabled=true;table.hidden=true;rows.replaceChildren();status.textContent='正在读取…';
  try{
   const r=await fetch('/api/operations/report',{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(10000)});
   if(r.status===401||r.status===403){status.textContent='请使用经营者账号登录后刷新；其他账号无权读取。';return;}
   const data=await r.json();
   if(!r.ok||data.available!==true||!Array.isArray(data.rows))throw Error('unavailable');
   for(const item of data.rows){const tr=document.createElement('tr');for(const value of [item.day,labels[item.event]||item.event,labels[item.page]||item.page,item.channel,item.count]){const td=document.createElement('td');td.textContent=String(value);tr.append(td);}rows.append(tr);}
   status.textContent=data.from+' 至 '+data.through+'（北京时间）。'+(data.rows.length?'已读取 '+data.rows.length+' 条汇总。':'当前范围尚无已记录操作；不代表没有访客。');table.hidden=data.rows.length===0;
  }catch{status.textContent='统计未取得：可能尚未启用或存储暂不可用。不能当成0次，请稍后刷新。';}
  finally{button.disabled=false;}
 }
 button.addEventListener('click',refresh);void refresh();
})();
