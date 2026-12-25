require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const crypto = require('crypto');

// صفحه پنل مدیریت (داخل همین فایل قرار گرفته تا آپلودش با گوشی راحت باشد)
const PANEL_HTML = "<!DOCTYPE html>\n<html lang=\"fa\" dir=\"rtl\">\n<head>\n<meta charset=\"UTF-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n<title>پنل مدیریت کانفیگ و اشتراک</title>\n<style>\n  *{box-sizing:border-box}\n  body{margin:0;font-family:Tahoma,Vazirmatn,system-ui,sans-serif;background:#0f172a;color:#e5e7eb}\n  .wrap{max-width:1000px;margin:0 auto;padding:24px 16px 60px}\n  h1{font-size:26px;margin:8px 0 4px}\n  h3{margin-top:0}\n  .sub{color:#94a3b8;margin-bottom:20px;font-size:14px}\n  .card{background:#1e293b;border:1px solid #334155;border-radius:14px;padding:18px;margin-bottom:18px}\n  label{font-size:13px;color:#cbd5e1;display:block;margin:0 0 6px}\n  input,textarea,select{width:100%;background:#0f172a;color:#fff;border:1px solid #475569;border-radius:10px;padding:10px 12px;font-family:inherit;font-size:14px}\n  textarea{min-height:70px;direction:ltr;text-align:left}\n  input[type=checkbox]{width:auto}\n  .grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}\n  .grid3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px}\n  @media(max-width:640px){.grid,.grid3{grid-template-columns:1fr}}\n  button{background:#10b981;color:#052e22;border:0;border-radius:10px;padding:10px 18px;font-family:inherit;font-weight:bold;cursor:pointer;font-size:14px}\n  button:hover{filter:brightness(1.1)}\n  button.secondary{background:#334155;color:#e5e7eb}\n  button.danger{background:#ef4444;color:#fff}\n  button.small{padding:6px 12px;font-size:13px}\n  .row{display:flex;gap:10px;flex-wrap:wrap;align-items:end}\n  .grow{flex:1;min-width:180px}\n  .item{background:#020617;border:1px solid #334155;border-radius:12px;padding:14px;margin-bottom:12px}\n  .item-head{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}\n  .key{font-weight:bold;direction:ltr;font-size:16px}\n  .badge{background:#134e4a;color:#5eead4;border-radius:999px;padding:2px 10px;font-size:12px;direction:ltr}\n  .badge.protocol{background:#1e3a5f;color:#93c5fd;text-transform:uppercase}\n  .badge.on{background:#052e16;color:#86efac}\n  .badge.off{background:#450a0a;color:#fca5a5}\n  pre{background:#0f172a;border:1px solid #1e293b;border-radius:8px;padding:10px;overflow:auto;direction:ltr;text-align:left;font-size:13px;white-space:pre-wrap;word-break:break-word}\n  .desc{color:#94a3b8;font-size:13px}\n  .meta{font-size:13px;color:#cbd5e1;line-height:1.9}\n  .mono{direction:ltr;text-align:left;font-family:Consolas,monospace;word-break:break-all}\n  .toast{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:#065f46;color:#fff;padding:10px 18px;border-radius:999px;font-size:14px;display:none;z-index:10}\n  .error{color:#fca5a5;font-size:13px;margin-top:8px}\n  .hidden{display:none!important}\n  .tabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px}\n  .tabbtn{background:#334155;color:#e5e7eb}\n  .tabbtn.active{background:#10b981;color:#052e22}\n  .stats{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin-bottom:18px}\n  @media(max-width:640px){.stats{grid-template-columns:1fr}}\n  .stat{background:linear-gradient(135deg,#064e3b,#0f172a);border:1px solid #10b98155;border-radius:14px;padding:14px;text-align:center}\n  .stat .num{font-size:26px;font-weight:bold;color:#34d399}\n  .stat .lbl{font-size:13px;color:#cbd5e1}\n  .stat .sub2{font-size:12px;color:#94a3b8}\n  .checklist{display:grid;grid-template-columns:1fr 1fr;gap:8px}\n  @media(max-width:640px){.checklist{grid-template-columns:1fr}}\n  .checkitem{display:flex;gap:8px;align-items:center;background:#0f172a;border:1px solid #334155;border-radius:10px;padding:9px 10px;cursor:pointer;font-size:13px}\n  .checkitem input{width:auto}\n  .checklbl{display:flex;gap:8px;align-items:center;cursor:pointer;font-size:14px;color:#e5e7eb}\n</style>\n</head>\n<body>\n<div class=\"wrap\">\n  <h1>⚙️ پنل مدیریت کانفیگ و اشتراک</h1>\n  <div class=\"sub\">سرورها و اشتراک‌های چندسروره بساز و با یک لینک به Happ و بقیه اپ‌ها بده</div>\n\n  <!-- ورود -->\n  <div id=\"loginBox\" class=\"card\">\n    <label for=\"apiKey\">کلید API (CONFIG_API_KEY)</label>\n    <div class=\"row\">\n      <div class=\"grow\"><input id=\"apiKey\" type=\"password\" placeholder=\"کلید API را وارد کن...\"></div>\n      <button id=\"loginBtn\">ورود</button>\n    </div>\n    <div id=\"loginError\" class=\"error\"></div>\n    <div class=\"desc\" style=\"margin-top:8px\">لوکال بدون تنظیم کلید: هر چیزی وارد کن و ورود بزن.</div>\n  </div>\n\n  <!-- برنامه اصلی -->\n  <div id=\"appBox\" class=\"hidden\">\n    <div class=\"stats\">\n      <div class=\"stat\"><div class=\"num\" id=\"statServers\">۰</div><div class=\"lbl\">سرور</div><div class=\"sub2\" id=\"statServersSub\"></div></div>\n      <div class=\"stat\"><div class=\"num\" id=\"statUsers\">۰</div><div class=\"lbl\">اشتراک</div><div class=\"sub2\" id=\"statUsersSub\"></div></div>\n      <div class=\"stat\"><div class=\"num\" id=\"statConfigs\">۰</div><div class=\"lbl\">کانفیگ ساده</div><div class=\"sub2\">بخش کانفیگ‌ها</div></div>\n    </div>\n\n    <div class=\"tabs\">\n      <button type=\"button\" class=\"tabbtn active\" data-tab=\"servers\" onclick=\"switchTab('servers')\">🖥️ سرورها</button>\n      <button type=\"button\" class=\"tabbtn\" data-tab=\"users\" onclick=\"switchTab('users')\">🔗 اشتراک‌ها</button>\n      <button type=\"button\" class=\"tabbtn\" data-tab=\"configs\" onclick=\"switchTab('configs')\">⚙️ کانفیگ‌های ساده</button>\n      <button type=\"button\" class=\"secondary\" onclick=\"loadAll()\">🔄 تازه‌سازی همه</button>\n      <button type=\"button\" class=\"secondary\" id=\"logoutBtn\">خروج</button>\n    </div>\n\n    <!-- ===== سرورها ===== -->\n    <div id=\"tab-servers\">\n      <div class=\"card\">\n        <h3 id=\"serverFormTitle\">افزودن سرور جدید</h3>\n        <form id=\"serverForm\">\n          <div class=\"grid\">\n            <div><label>نام سرور</label><input id=\"sName\" placeholder=\"مثلاً آلمان ۱\" required></div>\n            <div><label>کشور</label>\n              <select id=\"sCountry\">\n                <option>🌍 سایر</option><option>🇩🇪 آلمان</option><option>🇳🇱 هلند</option><option>🇫🇷 فرانسه</option>\n                <option>🇫🇮 فنلاند</option><option>🇨🇭 سوئیس</option><option>🇬🇧 انگلستان</option><option>🇺🇸 آمریکا</option>\n                <option>🇨🇦 کانادا</option><option>🇸🇬 سنگاپور</option><option>🇯🇵 ژاپن</option><option>🇹🇷 ترکیه</option>\n              </select>\n            </div>\n          </div>\n          <div style=\"margin-top:12px\"><label>لینک کانفیگ سرور (vless:// یا trojan:// و...)</label><textarea id=\"sUri\" placeholder=\"vless://uuid@server:443?security=reality&amp;pbk=...#name\" required></textarea></div>\n          <div style=\"margin-top:12px\"><label>توضیح (اختیاری)</label><input id=\"sDesc\" placeholder=\"توضیح کوتاه...\"></div>\n          <div class=\"row\" style=\"margin-top:14px\">\n            <label class=\"checklbl\"><input type=\"checkbox\" id=\"sEnabled\" checked> این سرور فعال باشد</label>\n            <button type=\"submit\">💾 ذخیره سرور</button>\n            <button type=\"button\" id=\"cancelEditServerBtn\" class=\"secondary hidden\">لغو ویرایش</button>\n          </div>\n          <div id=\"serverError\" class=\"error\"></div>\n        </form>\n      </div>\n      <div class=\"card\">\n        <div class=\"row\" style=\"justify-content:space-between;align-items:center\">\n          <h3 style=\"margin:0\">لیست سرورها</h3>\n          <button type=\"button\" class=\"secondary small\" onclick=\"loadServers()\">🔄 تازه‌سازی</button>\n        </div>\n        <div id=\"serverList\" style=\"margin-top:14px\"><div class=\"desc\">در حال بارگذاری...</div></div>\n      </div>\n    </div>\n\n    <!-- ===== اشتراک‌ها ===== -->\n    <div id=\"tab-users\" class=\"hidden\">\n      <div class=\"card\">\n        <h3 id=\"userFormTitle\">ساخت اشتراک جدید</h3>\n        <form id=\"userForm\">\n          <div class=\"grid\">\n            <div><label>نام اشتراک</label><input id=\"uName\" placeholder=\"مثلاً اشتراک من یا نام کاربر\" required></div>\n            <div><label>تاریخ انقضا (خالی = نامحدود)</label><input type=\"date\" id=\"uExpires\"></div>\n          </div>\n          <div class=\"grid\" style=\"margin-top:12px\">\n            <div><label>حجم کل (گیگابایت — ۰ یعنی نامحدود)</label><input type=\"number\" id=\"uLimit\" value=\"0\" min=\"0\" step=\"0.1\"></div>\n            <div><label>حجم مصرف‌شده (گیگابایت)</label><input type=\"number\" id=\"uUsed\" value=\"0\" min=\"0\" step=\"0.1\"></div>\n          </div>\n          <div style=\"margin-top:14px\">\n            <label class=\"checklbl\"><input type=\"checkbox\" id=\"uIncludeAll\" checked> همه‌ی سرورهای فعال داخل این اشتراک باشد</label>\n            <div id=\"userServersWrap\" style=\"margin-top:10px\">\n              <label>یا فقط سرورهای انتخاب‌شده:</label>\n              <div id=\"userServersCheck\" class=\"checklist\"></div>\n            </div>\n          </div>\n          <div style=\"margin-top:12px\"><label>یادداشت (اختیاری)</label><input id=\"uNotes\" placeholder=\"یادداشت...\"></div>\n          <div class=\"row\" style=\"margin-top:14px\">\n            <label class=\"checklbl\"><input type=\"checkbox\" id=\"uEnabled\" checked> اشتراک فعال باشد</label>\n            <button type=\"submit\">🔗 ساخت اشتراک</button>\n            <button type=\"button\" id=\"cancelEditUserBtn\" class=\"secondary hidden\">لغو ویرایش</button>\n          </div>\n          <div id=\"userError\" class=\"error\"></div>\n        </form>\n      </div>\n      <div class=\"card\">\n        <div class=\"row\" style=\"justify-content:space-between;align-items:center\">\n          <h3 style=\"margin:0\">لیست اشتراک‌ها</h3>\n          <button type=\"button\" class=\"secondary small\" onclick=\"loadUsers()\">🔄 تازه‌سازی</button>\n        </div>\n        <div id=\"userList\" style=\"margin-top:14px\"><div class=\"desc\">در حال بارگذاری...</div></div>\n      </div>\n    </div>\n\n    <!-- ===== کانفیگ‌های ساده ===== -->\n    <div id=\"tab-configs\" class=\"hidden\">\n      <div class=\"card\">\n        <div class=\"row\">\n          <div class=\"grow\">\n            <label for=\"envFilter\">فیلتر محیط (env) — خالی = همه</label>\n            <input id=\"envFilter\" placeholder=\"مثلاً production\">\n          </div>\n          <button id=\"refreshBtn\">🔄 تازه‌سازی</button>\n        </div>\n      </div>\n      <div class=\"card\">\n        <h3 id=\"formTitle\">افزودن کانفیگ جدید</h3>\n        <form id=\"configForm\">\n          <div class=\"grid\">\n            <div><label>env (محیط)</label><input id=\"fEnv\" value=\"production\" required></div>\n            <div><label>key (نام کانفیگ)</label><input id=\"fKey\" style=\"direction:ltr;text-align:left\" placeholder=\"theme\" required></div>\n          </div>\n          <div style=\"margin-top:12px\"><label>value (مقدار — متن، عدد یا JSON)</label><textarea id=\"fValue\" placeholder=\"dark  یا  {&quot;...&quot;: ...}\" required></textarea></div>\n          <div style=\"margin-top:12px\"><label>توضیح (اختیاری)</label><input id=\"fDesc\" placeholder=\"توضیح کوتاه...\"></div>\n          <div class=\"row\" style=\"margin-top:14px\">\n            <button type=\"submit\">💾 ذخیره</button>\n            <button type=\"button\" id=\"cancelEditBtn\" class=\"secondary hidden\">لغو ویرایش</button>\n          </div>\n          <div id=\"formError\" class=\"error\"></div>\n        </form>\n      </div>\n      <div class=\"card\">\n        <h3>کانفیگ‌ها</h3>\n        <div id=\"list\"><div class=\"desc\">در حال بارگذاری...</div></div>\n      </div>\n    </div>\n  </div>\n</div>\n<div id=\"toast\" class=\"toast\"></div>\n\n<script>\nlet apiKey = localStorage.getItem('apiKey') || '';\nlet editing = null;\nlet editingServerId = null;\nlet editingUserId = null;\nlet servers = [];\nlet users = [];\nlet configsCount = 0;\n\nconst $ = id => document.getElementById(id);\nconst faNum = n => Number(n||0).toLocaleString('fa-IR');\n\nfunction toast(msg){\n  const t=$('toast'); t.textContent=msg; t.style.display='block';\n  setTimeout(()=>t.style.display='none',2500);\n}\nasync function copyText(text,msg){\n  try{ await navigator.clipboard.writeText(text); toast(msg||'کپی شد ✅'); }\n  catch(e){ prompt('دستی کپی کن:', text); }\n}\nfunction parseValue(text){\n  const t=text.trim(); if(t==='') return '';\n  try{ return JSON.parse(t); }catch(e){ return text; }\n}\nfunction showValue(v){ return (typeof v==='object') ? JSON.stringify(v,null,2) : String(v); }\nasync function api(path, opts={}){\n  const res = await fetch(path, { headers:{'Content-Type':'application/json','x-api-key':apiKey}, ...opts });\n  const data = await res.json().catch(()=>({}));\n  if(!res.ok) throw new Error(data.error || ('خطای '+res.status));\n  return data;\n}\nfunction switchTab(name){\n  ['servers','users','configs'].forEach(t=>{\n    $('tab-'+t).classList.toggle('hidden', t!==name);\n  });\n  document.querySelectorAll('.tabbtn').forEach(b=>b.classList.toggle('active', b.dataset.tab===name));\n  window.scrollTo({top:0,behavior:'smooth'});\n}\nfunction updateStats(){\n  $('statServers').textContent = faNum(servers.length);\n  $('statServersSub').textContent = faNum(servers.filter(s=>s.enabled).length) + ' سرور فعال';\n  $('statUsers').textContent = faNum(users.length);\n  $('statUsersSub').textContent = faNum(users.filter(u=>u.enabled).length) + ' اشتراک فعال';\n  $('statConfigs').textContent = faNum(configsCount);\n}\nfunction uriWithName(s){\n  if(!s.name) return s.uri;\n  return String(s.uri).split('#')[0] + '#' + encodeURIComponent(s.name.trim());\n}\n\n/* ===== کانفیگ‌های ساده ===== */\nasync function loadConfigs(){\n  try{\n    const env=$('envFilter').value.trim();\n    const q= env ? ('?env='+encodeURIComponent(env)) : '';\n    const data=await api('/api/config'+q);\n    configsCount=(data.data||[]).length;\n    renderConfigs(data.data||[]);\n    updateStats();\n  }catch(e){ $('list').innerHTML='<div class=\"error\">'+e.message+'</div>'; }\n}\nfunction renderConfigs(items){\n  if(!items.length){ $('list').innerHTML='<div class=\"desc\">هنوز کانفیگی ثبت نشده است.</div>'; return; }\n  $('list').innerHTML='';\n  items.forEach(it=>{\n    const div=document.createElement('div'); div.className='item';\n    const date = it.updatedAt ? new Date(it.updatedAt).toLocaleString('fa-IR') : '';\n    div.innerHTML =\n      '<div class=\"item-head\"><span class=\"key\"></span><span class=\"badge\"></span></div>'+\n      '<pre></pre>'+\n      (it.description ? '<div class=\"desc desc-text\"></div>' : '')+\n      '<div class=\"desc\">'+date+'</div>'+\n      '<div class=\"row\" style=\"margin-top:10px\">'+\n        '<button class=\"small edit-btn\">ویرایش</button>'+\n        '<button class=\"small sub-btn\">کپی لینک اشتراک</button>'+\n        '<button class=\"small danger del-btn\">حذف</button>'+\n      '</div>';\n    div.querySelector('.key').textContent=it.key;\n    div.querySelector('.badge').textContent=it.env;\n    div.querySelector('pre').textContent=showValue(it.value);\n    const d=div.querySelector('.desc-text'); if(d) d.textContent=it.description;\n    div.querySelector('.edit-btn').onclick=()=>{\n      editing={env:it.env,key:it.key};\n      $('fEnv').value=it.env; $('fKey').value=it.key;\n      $('fValue').value=showValue(it.value); $('fDesc').value=it.description||'';\n      $('formTitle').textContent='ویرایش: '+it.key;\n      $('cancelEditBtn').classList.remove('hidden');\n      window.scrollTo({top:0,behavior:'smooth'});\n    };\n    div.querySelector('.sub-btn').onclick=()=>{\n      copyText(location.origin+'/raw/'+encodeURIComponent(it.env)+'/'+encodeURIComponent(it.key)+'?api_key='+encodeURIComponent(apiKey), 'لینک اشتراک کپی شد ✅');\n    };\n    div.querySelector('.del-btn').onclick=async()=>{\n      if(!confirm('حذف شود؟ '+it.key)) return;\n      try{ await api('/api/config/'+encodeURIComponent(it.env)+'/'+encodeURIComponent(it.key),{method:'DELETE'}); toast('حذف شد ✅'); loadConfigs(); }\n      catch(e){ toast(e.message); }\n    };\n    $('list').appendChild(div);\n  });\n}\n\n/* ===== سرورها ===== */\nasync function loadServers(){\n  try{\n    const data=await api('/api/servers');\n    servers=data.data||[];\n    renderServers();\n    renderUserServerChecks(null);\n    updateStats();\n  }catch(e){ $('serverList').innerHTML='<div class=\"error\">'+e.message+'</div>'; }\n}\nfunction renderServers(){\n  if(!servers.length){ $('serverList').innerHTML='<div class=\"desc\">هنوز سروری اضافه نشده است. اولین سرور را با فرم بالا اضافه کن.</div>'; return; }\n  $('serverList').innerHTML='';\n  servers.forEach(s=>{\n    const div=document.createElement('div'); div.className='item';\n    div.innerHTML =\n      '<div class=\"item-head\"><span class=\"key\" style=\"direction:rtl;text-align:right\"></span>'+\n      '<span><span class=\"badge protocol\"></span> <span class=\"badge country-badge\"></span> <span class=\"badge state-badge\"></span></span></div>'+\n      '<pre></pre>'+\n      (s.description ? '<div class=\"desc desc-text\"></div>' : '')+\n      '<div class=\"row\" style=\"margin-top:10px\">'+\n        '<button class=\"small toggle-btn\"></button>'+\n        '<button class=\"small copy-btn\">کپی کانفیگ</button>'+\n        '<button class=\"small secondary edit-btn\">ویرایش</button>'+\n        '<button class=\"small danger del-btn\">حذف</button>'+\n      '</div>';\n    div.querySelector('.key').textContent=s.name;\n    div.querySelector('.protocol').textContent=s.protocol||'؟';\n    const cb=div.querySelector('.country-badge'); cb.textContent=s.country||'🌍 سایر'; cb.style.direction='rtl';\n    const sb=div.querySelector('.state-badge'); sb.textContent=s.enabled?'فعال':'غیرفعال'; sb.classList.add(s.enabled?'on':'off'); sb.style.direction='rtl';\n    div.querySelector('pre').textContent=s.uri;\n    const d=div.querySelector('.desc-text'); if(d) d.textContent=s.description;\n    const tb=div.querySelector('.toggle-btn'); tb.textContent=s.enabled?'غیرفعال کن':'فعال کن'; if(s.enabled) tb.classList.add('danger');\n    tb.onclick=async()=>{ try{ await api('/api/servers/'+s._id,{method:'PUT',body:JSON.stringify({enabled:!s.enabled})}); toast('وضعیت سرور عوض شد ✅'); loadServers(); loadUsers(); }catch(e){ toast(e.message); } };\n    div.querySelector('.copy-btn').onclick=()=>copyText(uriWithName(s),'کانفیگ کپی شد ✅');\n    div.querySelector('.edit-btn').onclick=()=>{\n      editingServerId=s._id;\n      $('sName').value=s.name; $('sUri').value=s.uri; $('sDesc').value=s.description||'';\n      $('sCountry').value=s.country||'🌍 سایر'; $('sEnabled').checked=!!s.enabled;\n      $('serverFormTitle').textContent='ویرایش سرور: '+s.name;\n      $('cancelEditServerBtn').classList.remove('hidden');\n      switchTab('servers');\n    };\n    div.querySelector('.del-btn').onclick=async()=>{\n      if(!confirm('این سرور و ارجاع آن از اشتراک‌ها حذف شود؟')) return;\n      try{ await api('/api/servers/'+s._id,{method:'DELETE'}); toast('سرور حذف شد ✅'); loadServers(); loadUsers(); }catch(e){ toast(e.message); }\n    };\n    $('serverList').appendChild(div);\n  });\n}\nfunction resetServerForm(){\n  editingServerId=null; $('serverForm').reset(); $('sEnabled').checked=true; $('sCountry').selectedIndex=0;\n  $('serverFormTitle').textContent='افزودن سرور جدید'; $('cancelEditServerBtn').classList.add('hidden'); $('serverError').textContent='';\n}\n$('cancelEditServerBtn').onclick=resetServerForm;\n$('serverForm').onsubmit=async(e)=>{\n  e.preventDefault(); $('serverError').textContent='';\n  const body={ name:$('sName').value.trim(), uri:$('sUri').value.trim(), country:$('sCountry').value, description:$('sDesc').value.trim(), enabled:$('sEnabled').checked };\n  try{\n    if(editingServerId){ await api('/api/servers/'+editingServerId,{method:'PUT',body:JSON.stringify(body)}); toast('سرور ویرایش شد ✅'); }\n    else { await api('/api/servers',{method:'POST',body:JSON.stringify(body)}); toast('سرور اضافه شد ✅'); }\n    resetServerForm(); loadServers(); loadUsers();\n  }catch(err){ $('serverError').textContent=err.message; }\n};\n\n/* ===== اشتراک‌ها ===== */\nfunction renderUserServerChecks(selectedIds){\n  const box=$('userServersCheck');\n  const prev=new Set([...box.querySelectorAll('input:checked')].map(i=>i.value));\n  let chosen;\n  if(Array.isArray(selectedIds)) chosen=new Set(selectedIds.map(String));\n  else if(prev.size) chosen=prev;\n  else chosen=new Set(servers.filter(s=>s.enabled).map(s=>String(s._id)));\n  box.innerHTML='';\n  if(!servers.length){ box.innerHTML='<div class=\"desc\">هنوز سروری ثبت نشده؛ اول از بخش سرورها چند سرور اضافه کن.</div>'; return; }\n  servers.forEach(s=>{\n    const lbl=document.createElement('label'); lbl.className='checkitem';\n    const inp=document.createElement('input'); inp.type='checkbox'; inp.value=s._id; inp.checked=chosen.has(String(s._id));\n    const sp=document.createElement('span');\n    sp.textContent=s.name+' ('+(s.protocol||'')+')'+(s.enabled?'':' — غیرفعال');\n    lbl.appendChild(inp); lbl.appendChild(sp); box.appendChild(lbl);\n  });\n  syncUserServersMode();\n}\nfunction syncUserServersMode(){\n  const inc=$('uIncludeAll').checked;\n  document.querySelectorAll('#userServersCheck input').forEach(i=>i.disabled=inc);\n  $('userServersWrap').style.opacity=inc?'0.55':'1';\n}\n$('uIncludeAll').addEventListener('change', syncUserServersMode);\n\nasync function loadUsers(){\n  try{\n    const data=await api('/api/users');\n    users=data.data||[];\n    renderUsers();\n    updateStats();\n  }catch(e){ $('userList').innerHTML='<div class=\"error\">'+e.message+'</div>'; }\n}\nfunction renderUsers(){\n  if(!users.length){ $('userList').innerHTML='<div class=\"desc\">هنوز اشتراکی ساخته نشده است.</div>'; return; }\n  $('userList').innerHTML='';\n  const enabledCount=servers.filter(s=>s.enabled).length;\n  users.forEach(u=>{\n    const div=document.createElement('div'); div.className='item';\n    div.innerHTML =\n      '<div class=\"item-head\"><span class=\"key u-name\" style=\"direction:rtl;text-align:right\"></span>'+\n      '<span class=\"badge u-state\"></span></div>'+\n      '<div class=\"meta u-meta\"></div>'+\n      '<div class=\"desc mono u-token\"></div>'+\n      '<div class=\"row\" style=\"margin-top:10px\">'+\n        '<button class=\"small copy-sub-btn\">کپی لینک اشتراک</button>'+\n        '<button class=\"small secondary copy-page-btn\">کپی صفحه اشتراک</button>'+\n        '<button class=\"small secondary edit-btn\">ویرایش</button>'+\n        '<button class=\"small reset-btn\">لینک جدید</button>'+\n        '<button class=\"small danger del-btn\">حذف</button>'+\n      '</div>';\n    const expired = u.expiresAt && new Date(u.expiresAt) < new Date();\n    div.querySelector('.u-name').textContent=u.name;\n    const st=div.querySelector('.u-state');\n    st.textContent = !u.enabled ? 'غیرفعال' : (expired ? 'منقضی' : 'فعال');\n    st.classList.add(u.enabled && !expired ? 'on' : 'off'); st.style.direction='rtl';\n    const srvText = u.includeAll ? ('همه سرورهای فعال ('+faNum(enabledCount)+' سرور)') : (faNum((u.serverIds||[]).length)+' سرور انتخاب‌شده');\n    const expText = u.expiresAt ? new Date(u.expiresAt).toLocaleDateString('fa-IR') : 'نامحدود';\n    const trafText = u.trafficLimitGB>0 ? (faNum(u.trafficUsedGB||0)+' از '+faNum(u.trafficLimitGB)+' گیگ') : 'نامحدود';\n    div.querySelector('.u-meta').textContent = 'سرورها: '+srvText+' | انقضا: '+expText+' | حجم: '+trafText;\n    div.querySelector('.u-token').textContent = 'token: '+(u.token||'').slice(0,10)+'…';\n    div.querySelector('.copy-sub-btn').onclick=()=>copyText(location.origin+'/sub/'+u.token,'لینک اشتراک کپی شد ✅');\n    div.querySelector('.copy-page-btn').onclick=()=>copyText(location.origin+'/p/'+u.token,'لینک صفحه اشتراک کپی شد ✅');\n    div.querySelector('.edit-btn').onclick=()=>fillUserForm(u);\n    div.querySelector('.reset-btn').onclick=async()=>{\n      if(!confirm('لینک قبلی باطل می‌شود و یک لینک جدید ساخته می‌شود. ادامه بدهی؟')) return;\n      try{ await api('/api/users/'+u._id+'/reset-token',{method:'POST',body:JSON.stringify({})}); toast('لینک جدید ساخته شد ✅'); loadUsers(); }catch(e){ toast(e.message); }\n    };\n    div.querySelector('.del-btn').onclick=async()=>{\n      if(!confirm('این اشتراک حذف شود؟')) return;\n      try{ await api('/api/users/'+u._id,{method:'DELETE'}); toast('اشتراک حذف شد ✅'); loadUsers(); }catch(e){ toast(e.message); }\n    };\n    $('userList').appendChild(div);\n  });\n}\nfunction fillUserForm(u){\n  editingUserId=u._id;\n  $('uName').value=u.name||'';\n  $('uExpires').value=u.expiresAt ? new Date(u.expiresAt).toISOString().slice(0,10) : '';\n  $('uLimit').value=u.trafficLimitGB||0;\n  $('uUsed').value=u.trafficUsedGB||0;\n  $('uNotes').value=u.notes||'';\n  $('uEnabled').checked=!!u.enabled;\n  $('uIncludeAll').checked=!!u.includeAll;\n  renderUserServerChecks(u.includeAll ? servers.filter(s=>s.enabled).map(s=>String(s._id)) : (u.serverIds||[]));\n  syncUserServersMode();\n  $('userFormTitle').textContent='ویرایش اشتراک: '+u.name;\n  $('cancelEditUserBtn').classList.remove('hidden');\n  switchTab('users');\n}\nfunction resetUserForm(){\n  editingUserId=null; $('userForm').reset();\n  $('uIncludeAll').checked=true; $('uEnabled').checked=true; $('uLimit').value=0; $('uUsed').value=0;\n  renderUserServerChecks(servers.filter(s=>s.enabled).map(s=>String(s._id)));\n  syncUserServersMode();\n  $('userFormTitle').textContent='ساخت اشتراک جدید'; $('cancelEditUserBtn').classList.add('hidden'); $('userError').textContent='';\n}\n$('cancelEditUserBtn').onclick=resetUserForm;\n$('userForm').onsubmit=async(e)=>{\n  e.preventDefault(); $('userError').textContent='';\n  const checked=[...document.querySelectorAll('#userServersCheck input:checked')].map(i=>i.value);\n  const expVal=$('uExpires').value;\n  const body={\n    name:$('uName').value.trim(),\n    enabled:$('uEnabled').checked,\n    includeAll:$('uIncludeAll').checked,\n    serverIds:$('uIncludeAll').checked ? [] : checked,\n    trafficLimitGB:Number($('uLimit').value||0),\n    trafficUsedGB:Number($('uUsed').value||0),\n    expiresAt: expVal ? new Date(expVal+'T23:59:59').toISOString() : null,\n    notes:$('uNotes').value.trim()\n  };\n  try{\n    if(editingUserId){ await api('/api/users/'+editingUserId,{method:'PUT',body:JSON.stringify(body)}); toast('اشتراک ویرایش شد ✅'); }\n    else { await api('/api/users',{method:'POST',body:JSON.stringify(body)}); toast('اشتراک ساخته شد ✅'); }\n    resetUserForm(); loadUsers();\n  }catch(err){ $('userError').textContent=err.message; }\n};\n\n/* ===== عمومی ===== */\nasync function loadAll(){\n  await loadConfigs();\n  await loadServers();\n  await loadUsers();\n}\nfunction showApp(){\n  $('loginBox').classList.add('hidden');\n  $('appBox').classList.remove('hidden');\n  loadAll();\n}\n$('loginBtn').onclick=async()=>{\n  apiKey=$('apiKey').value.trim();\n  localStorage.setItem('apiKey',apiKey);\n  $('loginError').textContent='';\n  try{ await api('/api/servers'); showApp(); }\n  catch(e){ $('loginError').textContent=e.message; }\n};\n$('logoutBtn').onclick=()=>{ localStorage.removeItem('apiKey'); apiKey=''; location.reload(); };\n$('refreshBtn').onclick=loadConfigs;\n$('envFilter').addEventListener('change',loadConfigs);\n$('cancelEditBtn').onclick=()=>{ editing=null; $('configForm').reset(); $('fEnv').value='production'; $('formTitle').textContent='افزودن کانفیگ جدید'; $('cancelEditBtn').classList.add('hidden'); };\n$('configForm').onsubmit=async(e)=>{\n  e.preventDefault();\n  $('formError').textContent='';\n  const body={ env:$('fEnv').value.trim()||'default', key:$('fKey').value.trim(), value:parseValue($('fValue').value), description:$('fDesc').value.trim() };\n  try{\n    await api('/api/config',{method:'POST',body:JSON.stringify(body)});\n    toast('ذخیره شد ✅');\n    editing=null; $('configForm').reset(); $('fEnv').value='production';\n    $('formTitle').textContent='افزودن کانفیگ جدید'; $('cancelEditBtn').classList.add('hidden');\n    loadConfigs();\n  }catch(err){ $('formError').textContent=err.message; }\n};\n\nif(apiKey){ $('apiKey').value=apiKey; showApp(); }\nelse { renderUserServerChecks([]); }\n</script>\n</body>\n</html>\n";

const configSchema = new mongoose.Schema({
  env: { type: String, required: true, default: 'default' },
  key: { type: String, required: true },
  value: { type: mongoose.Schema.Types.Mixed },
  description: { type: String, default: '' },
  updatedAt: { type: Date, default: Date.now }
});
configSchema.index({ env: 1, key: 1 }, { unique: true });
const Config = mongoose.models.Config || mongoose.model('Config', configSchema);

// حالت حافظه (فقط برای تست لوکال وقتی MongoDB وصل نیست)
const memory = new Map();
function useDb() { return mongoose.connection.readyState === 1; }
function idFor(env, key) { return env + '::' + key; }
function plain(doc) {
  if (!doc) return doc;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  return { _id: obj._id, env: obj.env, key: obj.key, value: obj.value, description: obj.description || '', updatedAt: obj.updatedAt };
}
async function getAllConfigs(env) {
  if (useDb()) {
    const filter = env ? { env } : {};
    const docs = await Config.find(filter).sort({ key: 1 });
    return docs.map(plain);
  }
  return [...memory.values()].filter((c) => !env || c.env === env).sort((a, b) => a.key.localeCompare(b.key));
}
async function getConfig(env, key) {
  if (useDb()) {
    const doc = await Config.findOne({ env, key });
    return doc ? plain(doc) : null;
  }
  return memory.get(idFor(env, key)) || null;
}
async function setConfig(env, key, value, description = '') {
  if (useDb()) {
    const doc = await Config.findOneAndUpdate(
      { env, key },
      { value, description, updatedAt: new Date() },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    return plain(doc);
  }
  const item = { _id: idFor(env, key), env, key, value, description, updatedAt: new Date() };
  memory.set(idFor(env, key), item);
  return item;
}
async function deleteConfig(env, key) {
  if (useDb()) {
    const doc = await Config.findOneAndDelete({ env, key });
    return doc ? plain(doc) : null;
  }
  const item = memory.get(idFor(env, key)) || null;
  memory.delete(idFor(env, key));
  return item;
}

function auth(req, res, next) {
  const expected = process.env.CONFIG_API_KEY;
  if (!expected) return next();
  const bearer = (req.get('authorization') || '').replace(/^Bearer\s+/i, '');
  const provided = req.get('x-api-key') || bearer || req.query.api_key;
  if (provided !== expected) {
    return res.status(401).json({ success: false, error: 'کلید API نامعتبر است' });
  }
  next();
}


// خروجی خام برای اپ‌هایی مثل Happ (اشتراک): مقدار کانفیگ را plain text برمی‌گرداند
function rawValue(v) {
  if (Array.isArray(v)) return v.join('\n');
  if (v && typeof v === 'object') return JSON.stringify(v);
  return String(v === undefined || v === null ? '' : v);
}
async function rawHandler(req, res) {
  const expected = process.env.CONFIG_API_KEY;
  const provided = req.get('x-api-key') || req.query.api_key || req.query.key || req.query.token;
  if (expected && provided !== expected) return res.status(401).type('text').send('unauthorized');
  try {
    const cfg = await getConfig(req.params.env, req.params.key);
    if (!cfg) return res.status(404).type('text').send('not found');
    let text = rawValue(cfg.value);
    if (req.query.format === 'base64') text = Buffer.from(text, 'utf8').toString('base64');
    res.type('text/plain; charset=utf-8').send(text);
  } catch (err) { res.status(500).type('text').send(err.message); }
}


// ===== سرورها و اشتراک‌ها (نسخه حرفه‌ای) =====
const serverSchema = new mongoose.Schema({
  name: { type: String, required: true },
  uri: { type: String, required: true },
  protocol: { type: String, default: '' },
  country: { type: String, default: '' },
  enabled: { type: Boolean, default: true },
  sort: { type: Number, default: 0 },
  description: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});
const ProxyServer = mongoose.models.ProxyServer || mongoose.model('ProxyServer', serverSchema);

const subscriberSchema = new mongoose.Schema({
  name: { type: String, required: true },
  token: { type: String, unique: true, required: true },
  enabled: { type: Boolean, default: true },
  includeAll: { type: Boolean, default: true },
  serverIds: { type: [String], default: [] },
  trafficLimitGB: { type: Number, default: 0 },
  trafficUsedGB: { type: Number, default: 0 },
  expiresAt: { type: Date, default: null },
  notes: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});
const Subscriber = mongoose.models.Subscriber || mongoose.model('Subscriber', subscriberSchema);

const memServers = new Map();
const memUsers = new Map();

function newMemId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }
function newToken() { return crypto.randomBytes(16).toString('hex'); }
function detectProtocol(uri) {
  const p = String(uri || '').split('://')[0];
  return p ? p.toLowerCase() : '';
}
function serverPlain(doc) {
  if (!doc) return doc;
  const o = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  return { _id: String(o._id), name: o.name || '', uri: o.uri || '', protocol: o.protocol || detectProtocol(o.uri), country: o.country || '', enabled: o.enabled !== false, sort: Number(o.sort || 0), description: o.description || '', createdAt: o.createdAt, updatedAt: o.updatedAt };
}
function userPlain(doc) {
  if (!doc) return doc;
  const o = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  return { _id: String(o._id), name: o.name || '', token: o.token || '', enabled: o.enabled !== false, includeAll: o.includeAll !== false, serverIds: Array.isArray(o.serverIds) ? o.serverIds.map(String) : [], trafficLimitGB: Number(o.trafficLimitGB || 0), trafficUsedGB: Number(o.trafficUsedGB || 0), expiresAt: o.expiresAt || null, notes: o.notes || '', createdAt: o.createdAt, updatedAt: o.updatedAt };
}
function cmpServers(a, b) { return (a.sort - b.sort) || (new Date(b.createdAt || 0) - new Date(a.createdAt || 0)); }

async function listServers() {
  if (useDb()) {
    const docs = await ProxyServer.find({}).sort({ sort: 1, createdAt: -1 });
    return docs.map(serverPlain);
  }
  return [...memServers.values()].sort(cmpServers);
}
async function createServer(data) {
  const payload = {
    name: String(data.name || '').trim(),
    uri: String(data.uri || '').trim(),
    protocol: detectProtocol(data.uri),
    country: String(data.country || ''),
    enabled: data.enabled !== false,
    sort: Number(data.sort || 0),
    description: String(data.description || ''),
    updatedAt: new Date()
  };
  if (useDb()) { const doc = await new ProxyServer(payload).save(); return serverPlain(doc); }
  const item = { _id: newMemId(), ...payload, createdAt: new Date() };
  memServers.set(item._id, item);
  return item;
}
async function updateServer(id, data) {
  const fields = {};
  if (data.name !== undefined) fields.name = String(data.name).trim();
  if (data.uri !== undefined) { fields.uri = String(data.uri).trim(); fields.protocol = detectProtocol(fields.uri); }
  if (data.country !== undefined) fields.country = String(data.country || '');
  if (data.enabled !== undefined) fields.enabled = !!data.enabled;
  if (data.sort !== undefined) fields.sort = Number(data.sort || 0);
  if (data.description !== undefined) fields.description = String(data.description || '');
  fields.updatedAt = new Date();
  if (useDb()) {
    const doc = await ProxyServer.findByIdAndUpdate(id, fields, { new: true });
    return doc ? serverPlain(doc) : null;
  }
  const cur = memServers.get(id);
  if (!cur) return null;
  Object.assign(cur, fields);
  return cur;
}
async function deleteServer(id) {
  if (useDb()) {
    await ProxyServer.findByIdAndDelete(id);
    await Subscriber.updateMany({}, { $pull: { serverIds: id } });
    return true;
  }
  memUsers.forEach(u => { u.serverIds = (u.serverIds || []).filter(s => s !== id); });
  return memServers.delete(id);
}

function cleanUserData(data) {
  const out = {};
  if (data.name !== undefined) out.name = String(data.name).trim();
  if (data.enabled !== undefined) out.enabled = !!data.enabled;
  if (data.includeAll !== undefined) out.includeAll = !!data.includeAll;
  if (data.serverIds !== undefined) out.serverIds = Array.isArray(data.serverIds) ? data.serverIds.map(String) : [];
  if (data.trafficLimitGB !== undefined) out.trafficLimitGB = Math.max(0, Number(data.trafficLimitGB || 0));
  if (data.trafficUsedGB !== undefined) out.trafficUsedGB = Math.max(0, Number(data.trafficUsedGB || 0));
  if (data.expiresAt !== undefined) out.expiresAt = data.expiresAt ? new Date(data.expiresAt) : null;
  if (data.notes !== undefined) out.notes = String(data.notes || '');
  out.updatedAt = new Date();
  return out;
}
async function listUsers() {
  if (useDb()) {
    const docs = await Subscriber.find({}).sort({ createdAt: -1 });
    return docs.map(userPlain);
  }
  return [...memUsers.values()].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
}
async function createUser(data) {
  const payload = { enabled: true, includeAll: true, serverIds: [], trafficLimitGB: 0, trafficUsedGB: 0, expiresAt: null, notes: '', ...cleanUserData(data), token: newToken() };
  if (useDb()) { const doc = await new Subscriber(payload).save(); return userPlain(doc); }
  const item = { _id: newMemId(), ...payload, createdAt: new Date() };
  memUsers.set(item._id, item);
  return item;
}
async function updateUser(id, data) {
  const fields = cleanUserData(data);
  if (data.regenerateToken) fields.token = newToken();
  if (useDb()) {
    const doc = await Subscriber.findByIdAndUpdate(id, fields, { new: true });
    return doc ? userPlain(doc) : null;
  }
  const cur = memUsers.get(id);
  if (!cur) return null;
  Object.assign(cur, fields);
  return cur;
}
async function deleteUser(id) {
  if (useDb()) { await Subscriber.findByIdAndDelete(id); return true; }
  return memUsers.delete(id);
}
async function getUserByToken(token) {
  if (useDb()) {
    const doc = await Subscriber.findOne({ token });
    return doc ? userPlain(doc) : null;
  }
  return [...memUsers.values()].find(u => u.token === token) || null;
}
function serversForUser(user, all) {
  const enabled = (all || []).filter(s => s.enabled);
  if (user.includeAll) return enabled;
  const ids = new Set((user.serverIds || []).map(String));
  return enabled.filter(s => ids.has(String(s._id)));
}
function withServerName(uri, name) {
  if (!name) return uri;
  const base = String(uri).split('#')[0];
  return base + '#' + encodeURIComponent(String(name).trim());
}
function subscriptionStatus(user) {
  if (!user.enabled) return 'disabled';
  if (user.expiresAt && new Date(user.expiresAt) < new Date()) return 'expired';
  if (user.trafficLimitGB > 0 && user.trafficUsedGB >= user.trafficLimitGB) return 'limited';
  return 'active';
}

function listServersH(req, res) { listServers().then(d => res.json({ success: true, data: d })).catch(e => res.status(500).json({ success: false, error: e.message })); }
async function createServerH(req, res) {
  try {
    const b = req.body || {};
    if (!String(b.name || '').trim() || !String(b.uri || '').trim()) return res.status(400).json({ success: false, error: 'نام و لینک سرور الزامی است' });
    if (!String(b.uri).includes('://')) return res.status(400).json({ success: false, error: 'لینک سرور معتبر نیست؛ باید شامل :// باشد (مثل vless://)' });
    res.json({ success: true, data: await createServer(b) });
  } catch (e) { res.status(500).json({ success: false, error: e.message }); }
}
async function updateServerH(req, res) {
  try {
    const b = req.body || {};
    if (b.uri !== undefined && !String(b.uri).includes('://')) return res.status(400).json({ success: false, error: 'لینک سرور معتبر نیست' });
    const doc = await updateServer(req.params.id, b);
    if (!doc) return res.status(404).json({ success: false, error: 'سرور پیدا نشد' });
    res.json({ success: true, data: doc });
  } catch (e) { res.status(500).json({ success: false, error: e.message }); }
}
async function deleteServerH(req, res) {
  try { await deleteServer(req.params.id); res.json({ success: true, message: 'سرور حذف شد' }); }
  catch (e) { res.status(500).json({ success: false, error: e.message }); }
}
function listUsersH(req, res) { listUsers().then(d => res.json({ success: true, data: d })).catch(e => res.status(500).json({ success: false, error: e.message })); }
async function createUserH(req, res) {
  try {
    const b = req.body || {};
    if (!String(b.name || '').trim()) return res.status(400).json({ success: false, error: 'نام اشتراک الزامی است' });
    res.json({ success: true, data: await createUser(b) });
  } catch (e) { res.status(500).json({ success: false, error: e.message }); }
}
async function updateUserH(req, res) {
  try {
    const doc = await updateUser(req.params.id, req.body || {});
    if (!doc) return res.status(404).json({ success: false, error: 'اشتراک پیدا نشد' });
    res.json({ success: true, data: doc });
  } catch (e) { res.status(500).json({ success: false, error: e.message }); }
}
async function resetTokenH(req, res) {
  try {
    const doc = await updateUser(req.params.id, { regenerateToken: true });
    if (!doc) return res.status(404).json({ success: false, error: 'اشتراک پیدا نشد' });
    res.json({ success: true, data: doc });
  } catch (e) { res.status(500).json({ success: false, error: e.message }); }
}
async function deleteUserH(req, res) {
  try { await deleteUser(req.params.id); res.json({ success: true, message: 'اشتراک حذف شد' }); }
  catch (e) { res.status(500).json({ success: false, error: e.message }); }
}

// لینک اشتراک عمومی: /sub/TOKEN — خود توکن کلید دسترسی است
async function subscriptionHandler(req, res) {
  try {
    const user = await getUserByToken(req.params.token);
    if (!user) return res.status(404).type('text').send('Subscription not found');
    const status = subscriptionStatus(user);
    if (status === 'disabled') return res.status(403).type('text').send('Subscription disabled');
    if (status === 'expired') return res.status(403).type('text').send('Subscription expired');
    if (status === 'limited') return res.status(403).type('text').send('Traffic limit exceeded');
    const servers = serversForUser(user, await listServers());
    const plain = servers.map(s => withServerName(s.uri, s.name)).join('\n');
    const ua = (req.get('user-agent') || '').toLowerCase();
    let format = String(req.query.format || '').toLowerCase();
    if (format !== 'plain' && format !== 'base64') {
      format = (ua.includes('mozilla') || ua.includes('curl') || ua.includes('wget')) ? 'plain' : 'base64';
    }
    const gib = 1024 * 1024 * 1024;
    const parts = ['upload=0', 'download=' + Math.round((user.trafficUsedGB || 0) * gib)];
    if (user.trafficLimitGB > 0) parts.push('total=' + Math.round(user.trafficLimitGB * gib));
    if (user.expiresAt) parts.push('expire=' + Math.floor(new Date(user.expiresAt).getTime() / 1000));
    res.set('Subscription-Userinfo', parts.join('; '));
    res.set('Profile-Title', 'base64:' + Buffer.from(String(user.name || 'Subscription'), 'utf8').toString('base64'));
    res.set('Cache-Control', 'no-store');
    const body = format === 'base64' ? Buffer.from(plain, 'utf8').toString('base64') : plain;
    res.type('text/plain; charset=utf-8').send(body);
  } catch (e) { res.status(500).type('text').send(e.message); }
}

function escHtml(s) {
  return String(s === undefined || s === null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
async function profileHandler(req, res) {
  try {
    const user = await getUserByToken(req.params.token);
    if (!user) return res.status(404).type('html').send('<!DOCTYPE html><html lang="fa" dir="rtl"><head><meta charset="UTF-8"><title>یافت نشد</title></head><body style="font-family:Tahoma;background:#0f172a;color:#e5e7eb;text-align:center;padding:60px 16px"><h2>این اشتراک پیدا نشد</h2></body></html>');
    const status = subscriptionStatus(user);
    const usable = status === 'active';
    const servers = usable ? serversForUser(user, await listServers()) : [];
    const uris = servers.map(s => withServerName(s.uri, s.name));
    const limit = Number(user.trafficLimitGB || 0);
    const used = Number(user.trafficUsedGB || 0);
    const pct = limit > 0 ? Math.min(100, Math.round(used / limit * 100)) : 0;
    const expText = user.expiresAt ? new Date(user.expiresAt).toLocaleString('fa-IR') : 'نامحدود';
    const daysLeft = user.expiresAt ? Math.max(0, Math.ceil((new Date(user.expiresAt).getTime() - Date.now()) / 86400000)) : null;
    const statusText = status === 'active' ? 'فعال' : (status === 'disabled' ? 'غیرفعال' : (status === 'expired' ? 'منقضی' : 'حجم تمام شده'));
    const cards = servers.length ? servers.map((s, i) =>
      '<div class="srv"><div><div class="srv-name">' + escHtml(s.name) + '</div><div class="srv-meta">' + escHtml(s.protocol || '') + (s.country ? ' • ' + escHtml(s.country) : '') + '</div></div>' +
      '<div class="srv-btns"><button onclick="copyText(URIS[' + i + '],this)">کپی کانفیگ</button><button class="qrbtn" onclick="showQr(URIS[' + i + '])">QR</button></div></div>'
    ).join('') : '<div class="empty">' + (usable ? 'هنوز سروری برای این اشتراک فعال نیست.' : 'این اشتراک در حال حاضر قابل استفاده نیست.') + '</div>';
    const html = '<!DOCTYPE html><html lang="fa" dir="rtl"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">' +
      '<title>' + escHtml(user.name) + ' | اشتراک</title>' +
      '<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>' +
      '<style>body{margin:0;font-family:Tahoma,system-ui,sans-serif;background:#0f172a;color:#e5e7eb}.wrap{max-width:760px;margin:0 auto;padding:28px 16px 60px}h1{font-size:24px}.card{background:#1e293b;border:1px solid #334155;border-radius:16px;padding:18px;margin-bottom:16px}.badge{display:inline-block;border-radius:999px;padding:3px 12px;font-size:13px}.badge.on{background:#052e16;color:#86efac}.badge.off{background:#450a0a;color:#fca5a5}.info{display:grid;grid-template-columns:1fr 1fr;gap:10px}@media(max-width:560px){.info{grid-template-columns:1fr}}.info .k{color:#94a3b8;font-size:13px}.bar{height:12px;background:#0f172a;border:1px solid #334155;border-radius:999px;overflow:hidden}.bar>div{height:100%;background:#10b981}.srv{display:flex;justify-content:space-between;gap:10px;align-items:center;background:#020617;border:1px solid #334155;border-radius:12px;padding:12px;margin-bottom:10px}.srv-name{font-weight:bold}.srv-meta{color:#94a3b8;font-size:13px}button{background:#10b981;color:#052e22;border:0;border-radius:9px;padding:8px 14px;font-family:inherit;font-weight:bold;cursor:pointer}button.qrbtn{background:#334155;color:#e5e7eb}.srv-btns{display:flex;gap:8px;flex-wrap:wrap}.empty{color:#94a3b8;text-align:center;padding:16px}#qrmodal{display:none;position:fixed;inset:0;background:rgba(0,0,0,.85);align-items:center;justify-content:center;flex-direction:column;gap:14px;z-index:50}#qrbox{background:#fff;padding:16px;border-radius:12px}</style></head><body><div class="wrap">' +
      '<h1>🔗 ' + escHtml(user.name) + '</h1>' +
      '<div class="card"><div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px"><div class="info" style="flex:1;min-width:240px">' +
      '<div><div class="k">وضعیت</div><span class="badge ' + (usable ? 'on' : 'off') + '">' + statusText + '</span></div>' +
      '<div><div class="k">تاریخ انقضا</div><div>' + expText + (daysLeft !== null ? ' (' + daysLeft + ' روز مانده)' : '') + '</div></div>' +
      '<div><div class="k">حجم کل</div><div>' + (limit > 0 ? limit + ' گیگابایت' : 'نامحدود') + '</div></div>' +
      '<div><div class="k">حجم مصرف‌شده</div><div>' + used + ' گیگابایت</div></div></div></div>' +
      (limit > 0 ? '<div class="bar" style="margin-top:14px"><div style="width:' + pct + '%"></div></div>' : '') +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px"><button onclick="copyText(location.origin+\'/sub/\'+TOKEN,this)">کپی لینک اشتراک</button></div></div>' +
      '<div class="card"><h3 style="margin-top:0">سرورها (' + servers.length + ')</h3>' + cards + '</div>' +
      '</div><div id="qrmodal" onclick="this.style.display=\'none\'"><div id="qrbox"></div><div style="color:#e5e7eb;font-size:14px">برای بستن، لمس کن</div></div>' +
      '<script>var TOKEN=' + JSON.stringify(user.token) + ';var URIS=' + JSON.stringify(uris).replace(/</g, '\\u003c') + ';' +
      'function copyText(t,btn){var old=btn.textContent;if(navigator.clipboard){navigator.clipboard.writeText(t).then(function(){btn.textContent="کپی شد ✓";setTimeout(function(){btn.textContent=old;},1800);}).catch(function(){prompt("دستی کپی کن:",t);});}else{prompt("دستی کپی کن:",t);}}' +
      'function showQr(t){var box=document.getElementById("qrbox");box.innerHTML="";if(window.QRCode){new QRCode(box,{text:t,width:220,height:220});document.getElementById("qrmodal").style.display="flex";}else{prompt("لینک:",t);}}' +
      '<\/script></body></html>';
    res.type('html').send(html);
  } catch (e) { res.status(500).type('text').send(e.message); }
}


const app = express();
app.use(express.json({ limit: '1mb' }));

app.get('/', (req, res) => { res.type('html').send(PANEL_HTML); });
app.get('/api/health', (req, res) => { res.json({ success: true, status: 'ok', time: new Date().toISOString() }); });
app.get('/raw/:env/:key', rawHandler);
app.get('/sub/:env/:key', rawHandler);

app.get('/api/servers', auth, listServersH);
app.post('/api/servers', auth, createServerH);
app.put('/api/servers/:id', auth, updateServerH);
app.delete('/api/servers/:id', auth, deleteServerH);
app.get('/api/users', auth, listUsersH);
app.post('/api/users', auth, createUserH);
app.put('/api/users/:id', auth, updateUserH);
app.post('/api/users/:id/reset-token', auth, resetTokenH);
app.delete('/api/users/:id', auth, deleteUserH);
app.get('/p/:token', profileHandler);
app.get('/sub/:token', subscriptionHandler);


app.get('/api/config', auth, async (req, res) => {
  try { res.json({ success: true, data: await getAllConfigs(req.query.env) }); }
  catch (err) { res.status(500).json({ success: false, error: err.message }); }
});
app.get('/api/config/:env/:key', auth, async (req, res) => {
  try {
    const config = await getConfig(req.params.env, req.params.key);
    if (!config) return res.status(404).json({ success: false, error: 'پیدا نشد' });
    res.json({ success: true, data: config });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});
app.post('/api/config', auth, async (req, res) => {
  try {
    const { key, value, env = 'default', description = '' } = req.body || {};
    if (!key || value === undefined) return res.status(400).json({ success: false, error: 'key و value الزامی هستند' });
    const config = await setConfig(env, key, value, description);
    res.json({ success: true, data: config });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});
app.delete('/api/config/:env/:key', auth, async (req, res) => {
  try {
    const result = await deleteConfig(req.params.env, req.params.key);
    if (!result) return res.status(404).json({ success: false, error: 'پیدا نشد' });
    res.json({ success: true, message: 'حذف شد' });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

if (process.env.MONGODB_URI) {
  mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('✅ به MongoDB وصل شد'))
    .catch((err) => console.error('❌ خطا در اتصال به MongoDB:', err.message));
} else {
  console.log('⚠️ MONGODB_URI تنظیم نشده — حالت حافظه موقت (فقط لوکال)');
}

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => { console.log('🚀 سرور کانفیگ روی پورت ' + PORT + ' اجراست'); });
