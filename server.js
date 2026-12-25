require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');

// صفحه پنل مدیریت (داخل همین فایل قرار گرفته تا آپلودش با گوشی راحت باشد)
const PANEL_HTML = "<!DOCTYPE html>\n<html lang=\"fa\" dir=\"rtl\">\n<head>\n<meta charset=\"UTF-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n<title>پنل مدیریت کانفیگ</title>\n<style>\n  *{box-sizing:border-box}\n  body{margin:0;font-family:Tahoma,Vazirmatn,system-ui,sans-serif;background:#0f172a;color:#e5e7eb}\n  .wrap{max-width:1000px;margin:0 auto;padding:24px 16px 60px}\n  h1{font-size:26px;margin:8px 0 4px}\n  .sub{color:#94a3b8;margin-bottom:20px;font-size:14px}\n  .card{background:#1e293b;border:1px solid #334155;border-radius:14px;padding:18px;margin-bottom:18px}\n  label{font-size:13px;color:#cbd5e1;display:block;margin:0 0 6px}\n  input,textarea,select{width:100%;background:#0f172a;color:#fff;border:1px solid #475569;border-radius:10px;padding:10px 12px;font-family:inherit;font-size:14px}\n  textarea{min-height:70px;direction:ltr;text-align:left}\n  .grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}\n  @media(max-width:640px){.grid{grid-template-columns:1fr}}\n  button{background:#10b981;color:#052e22;border:0;border-radius:10px;padding:10px 18px;font-family:inherit;font-weight:bold;cursor:pointer;font-size:14px}\n  button:hover{filter:brightness(1.1)}\n  button.secondary{background:#334155;color:#e5e7eb}\n  button.danger{background:#ef4444;color:#fff}\n  button.small{padding:6px 12px;font-size:13px}\n  .row{display:flex;gap:10px;flex-wrap:wrap;align-items:end}\n  .grow{flex:1;min-width:180px}\n  .item{background:#020617;border:1px solid #334155;border-radius:12px;padding:14px;margin-bottom:12px}\n  .item-head{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}\n  .key{font-weight:bold;direction:ltr;font-size:16px}\n  .badge{background:#134e4a;color:#5eead4;border-radius:999px;padding:2px 10px;font-size:12px;direction:ltr}\n  pre{background:#0f172a;border:1px solid #1e293b;border-radius:8px;padding:10px;overflow:auto;direction:ltr;text-align:left;font-size:13px;white-space:pre-wrap;word-break:break-word}\n  .desc{color:#94a3b8;font-size:13px}\n  .toast{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:#065f46;color:#fff;padding:10px 18px;border-radius:999px;font-size:14px;display:none;z-index:10}\n  .error{color:#fca5a5;font-size:13px;margin-top:8px}\n  .hidden{display:none!important}\n</style>\n</head>\n<body>\n<div class=\"wrap\">\n  <h1>⚙️ پنل مدیریت کانفیگ</h1>\n  <div class=\"sub\">ایجاد، ویرایش و حذف کانفیگ‌ها — بدون نیاز به کدنویسی</div>\n\n  <!-- ورود -->\n  <div id=\"loginBox\" class=\"card\">\n    <label for=\"apiKey\">کلید API (CONFIG_API_KEY)</label>\n    <div class=\"row\">\n      <div class=\"grow\"><input id=\"apiKey\" type=\"password\" placeholder=\"کلید API را وارد کن...\"></div>\n      <button id=\"loginBtn\">ورود</button>\n    </div>\n    <div id=\"loginError\" class=\"error\"></div>\n    <div class=\"desc\" style=\"margin-top:8px\">لوکال بدون تنظیم کلید: هر چیزی وارد کن و ورود بزن.</div>\n  </div>\n\n  <!-- برنامه اصلی -->\n  <div id=\"appBox\" class=\"hidden\">\n    <div class=\"card\">\n      <div class=\"row\">\n        <div class=\"grow\">\n          <label for=\"envFilter\">فیلتر محیط (env) — خالی = همه</label>\n          <input id=\"envFilter\" placeholder=\"مثلاً production\">\n        </div>\n        <button id=\"refreshBtn\">🔄 تازه‌سازی</button>\n        <button id=\"logoutBtn\" class=\"secondary\">خروج</button>\n      </div>\n    </div>\n\n    <div class=\"card\">\n      <h3 style=\"margin-top:0\" id=\"formTitle\">افزودن کانفیگ جدید</h3>\n      <form id=\"configForm\">\n        <div class=\"grid\">\n          <div><label>env (محیط)</label><input id=\"fEnv\" value=\"production\" required></div>\n          <div><label>key (نام کانفیگ)</label><input id=\"fKey\" style=\"direction:ltr;text-align:left\" placeholder=\"theme\" required></div>\n        </div>\n        <div style=\"margin-top:12px\"><label>value (مقدار — متن، عدد یا JSON)</label><textarea id=\"fValue\" placeholder=\"dark  یا  {&quot;...&quot;: ...}\" required></textarea></div>\n        <div style=\"margin-top:12px\"><label>توضیح (اختیاری)</label><input id=\"fDesc\" placeholder=\"توضیح کوتاه...\"></div>\n        <div class=\"row\" style=\"margin-top:14px\">\n          <button type=\"submit\">💾 ذخیره</button>\n          <button type=\"button\" id=\"cancelEditBtn\" class=\"secondary hidden\">لغو ویرایش</button>\n        </div>\n        <div id=\"formError\" class=\"error\"></div>\n      </form>\n    </div>\n\n    <div class=\"card\">\n      <h3 style=\"margin-top:0\">کانفیگ‌ها</h3>\n      <div id=\"list\"><div class=\"desc\">در حال بارگذاری...</div></div>\n    </div>\n  </div>\n</div>\n<div id=\"toast\" class=\"toast\"></div>\n\n<script>\nlet apiKey = localStorage.getItem('apiKey') || '';\nlet editing = null; // {env,key}\n\nconst $ = id => document.getElementById(id);\n\nfunction toast(msg){\n  const t=$('toast'); t.textContent=msg; t.style.display='block';\n  setTimeout(()=>t.style.display='none',2500);\n}\nfunction parseValue(text){\n  const t=text.trim();\n  if(t==='') return '';\n  try{ return JSON.parse(t); }catch(e){ return text; }\n}\nfunction showValue(v){\n  if(typeof v==='object') return JSON.stringify(v,null,2);\n  return String(v);\n}\nasync function api(path, opts={}){\n  const res = await fetch(path, {\n    headers:{'Content-Type':'application/json','x-api-key':apiKey},\n    ...opts\n  });\n  const data = await res.json().catch(()=>({}));\n  if(!res.ok) throw new Error(data.error || ('خطای '+res.status));\n  return data;\n}\nfunction showApp(){\n  $('loginBox').classList.add('hidden');\n  $('appBox').classList.remove('hidden');\n  loadConfigs();\n}\nasync function loadConfigs(){\n  $('list').innerHTML='<div class=\"desc\">در حال بارگذاری...</div>';\n  try{\n    const env=$('envFilter').value.trim();\n    const q= env ? ('?env='+encodeURIComponent(env)) : '';\n    const data=await api('/api/config'+q);\n    render(data.data||[]);\n  }catch(e){\n    $('list').innerHTML='<div class=\"error\">'+e.message+'</div>';\n  }\n}\nfunction render(items){\n  if(!items.length){ $('list').innerHTML='<div class=\"desc\">هنوز کانفیگی ثبت نشده است.</div>'; return; }\n  $('list').innerHTML='';\n  items.forEach(it=>{\n    const div=document.createElement('div'); div.className='item';\n    const date = it.updatedAt ? new Date(it.updatedAt).toLocaleString('fa-IR') : '';\n    div.innerHTML =\n      '<div class=\"item-head\"><span class=\"key\"></span><span class=\"badge\"></span></div>'+\n      '<pre></pre>'+\n      (it.description ? '<div class=\"desc desc-text\"></div>' : '')+\n      '<div class=\"desc\">'+date+'</div>'+\n      '<div class=\"row\" style=\"margin-top:10px\">'+\n        '<button class=\"small edit-btn\">ویرایش</button>'+\n        '<button class=\"small sub-btn\">کپی لینک اشتراک</button>'+\n        '<button class=\"small danger del-btn\">حذف</button>'+\n      '</div>';\n    div.querySelector('.key').textContent=it.key;\n    div.querySelector('.badge').textContent=it.env;\n    div.querySelector('pre').textContent=showValue(it.value);\n    const d=div.querySelector('.desc-text'); if(d) d.textContent=it.description;\n    div.querySelector('.edit-btn').onclick=()=>{\n      editing={env:it.env,key:it.key};\n      $('fEnv').value=it.env; $('fKey').value=it.key;\n      $('fValue').value=showValue(it.value); $('fDesc').value=it.description||'';\n      $('formTitle').textContent='ویرایش: '+it.key;\n      $('cancelEditBtn').classList.remove('hidden');\n      window.scrollTo({top:0,behavior:'smooth'});\n    };\n    div.querySelector('.sub-btn').onclick=async()=>{\n      const url=location.origin+'/raw/'+encodeURIComponent(it.env)+'/'+encodeURIComponent(it.key)+'?api_key='+encodeURIComponent(apiKey);\n      try{ await navigator.clipboard.writeText(url); toast('لینک اشتراک کپی شد ✅'); }\n      catch(e){ prompt('لینک اشتراک (دستی کپی کن):', url); }\n    };\n    div.querySelector('.del-btn').onclick=async()=>{\n      if(!confirm('حذف شود؟ '+it.key)) return;\n      try{\n        await api('/api/config/'+encodeURIComponent(it.env)+'/'+encodeURIComponent(it.key),{method:'DELETE'});\n        toast('حذف شد ✅'); loadConfigs();\n      }catch(e){ toast(e.message); }\n    };\n    $('list').appendChild(div);\n  });\n}\n\n$('loginBtn').onclick=async()=>{\n  apiKey=$('apiKey').value.trim();\n  localStorage.setItem('apiKey',apiKey);\n  $('loginError').textContent='';\n  try{ await api('/api/config'); showApp(); }\n  catch(e){ $('loginError').textContent=e.message; }\n};\n$('logoutBtn').onclick=()=>{ localStorage.removeItem('apiKey'); apiKey=''; location.reload(); };\n$('refreshBtn').onclick=loadConfigs;\n$('envFilter').addEventListener('change',loadConfigs);\n$('cancelEditBtn').onclick=()=>{ editing=null; $('configForm').reset(); $('fEnv').value='production'; $('formTitle').textContent='افزودن کانفیگ جدید'; $('cancelEditBtn').classList.add('hidden'); };\n\n$('configForm').onsubmit=async(e)=>{\n  e.preventDefault();\n  $('formError').textContent='';\n  const body={\n    env:$('fEnv').value.trim()||'default',\n    key:$('fKey').value.trim(),\n    value:parseValue($('fValue').value),\n    description:$('fDesc').value.trim()\n  };\n  try{\n    await api('/api/config',{method:'POST',body:JSON.stringify(body)});\n    toast('ذخیره شد ✅');\n    editing=null; $('configForm').reset(); $('fEnv').value='production';\n    $('formTitle').textContent='افزودن کانفیگ جدید'; $('cancelEditBtn').classList.add('hidden');\n    loadConfigs();\n  }catch(err){ $('formError').textContent=err.message; }\n};\n\nif(apiKey){ $('apiKey').value=apiKey; showApp(); }\n</script>\n</body>\n</html>\n";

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

const app = express();
app.use(express.json({ limit: '1mb' }));

app.get('/', (req, res) => { res.type('html').send(PANEL_HTML); });
app.get('/api/health', (req, res) => { res.json({ success: true, status: 'ok', time: new Date().toISOString() }); });
app.get('/raw/:env/:key', rawHandler);
app.get('/sub/:env/:key', rawHandler);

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
