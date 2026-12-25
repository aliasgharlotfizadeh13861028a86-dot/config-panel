# ⚙️ سرور کانفیگ رایگان + پنل مدیریت

سرور Node.js + Express + MongoDB با یک پنل ساده‌ی فارسی برای ساخت/ویرایش/حذف کانفیگ.
روی **Render (رایگان)** دیپلوی می‌شود و کانفیگ‌ها در **MongoDB Atlas (رایگان)** ذخیره می‌شوند.

---

## ✅ تست لوکال (اختیاری، ۲ دقیقه)

```bash
npm install
cp .env.example .env   # توی .env مقدار CONFIG_API_KEY رو عوض کن
npm start
```

بعد برو به `http://localhost:3000` — با همون کلید وارد شو.
(بدون MongoDB هم لوکال کار می‌کنه، ولی داده‌ها موقت‌اند.)

---

## قدم ۱: ساخت دیتابیس در MongoDB Atlas

1. برو به https://www.mongodb.com/atlas و ثبت‌نام/ورود کن
2. **Build a Cluster** → پلن **M0 Free** (512MB) را انتخاب کن → **Create Cluster**
3. از منوی چپ: **Database Access** → **Add New Database User** → یک یوزرنیم و پسورد قوی بساز (یادداشت کن!)
4. از منوی چپ: **Network Access** → **Add IP Address** → **Allow Access from Anywhere** (`0.0.0.0/0`)
5. روی **Connect** → **Drivers** → آدرس اتصال را کپی کن. شبیه این است:

```
mongodb+srv://USERNAME:PASSWORD@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
```

   `USERNAME` و `PASSWORD` را با همان یوزر/پسورد قدم ۳ جایگزین کن.
   ⚠️ این آدرس را هیچ‌جا عمومی نذار و توی اسکرین‌شات هم نفرست.

---

## قدم ۲: آپلود پروژه روی GitHub

1. برو به https://github.com و یک ریپو بساز (مثلاً `config-panel`) — **Private** بهتره
2. روی **uploading an existing file** کلیک کن و **محتویات داخل پوشه‌ی `config-panel`** را آپلود کن
   (یعنی `server.js` و `package.json` باید مستقیم توی روت ریپو باشند، نه داخل یک پوشه‌ی دیگر)
3. گزینه‌ی **Commit changes** را بزن

> روش جایگزین با ترمینال:
> ```bash
> git init && git add . && git commit -m "config panel"
> git remote add origin https://github.com/USERNAME/config-panel.git
> git push -u origin main
> ```

---

## قدم ۳: دیپلوی روی Render

1. برو به https://render.com و با GitHub لاگین کن
2. **New +** → **Web Service** → ریپوی `config-panel` را انتخاب کن
3. تنظیمات:
   - **Region**: نزدیک‌ترین (مثلاً Frankfurt)
   - **Branch**: `main`
   - **Root Directory**: خالی بذار (مگر اینکه پروژه داخل پوشه بوده باشد)
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type / Plan**: **Free**
4. بخش **Environment Variables** — این دوتا را اضافه کن:

```
CONFIG_API_KEY = یک کلید طولانی و تصادفی (مثلاً ۳۲ کاراکتر حرف و عدد)
MONGODB_URI    = همون آدرس اتصال MongoDB از قدم ۱
```

   (`PORT` را Render خودش ست می‌کند، لازم نیست اضافه کنی.)
5. روی **Create Web Service** کلیک کن و چند دقیقه صبر کن تا **Live** شود 🎉

آدرس سرورت می‌شود چیزی شبیه:
`https://config-panel-xxxx.onrender.com`

---

## قدم ۴: استفاده از پنل 🎉

همان آدرس Render را در مرورگر باز کن → کلید API را وارد کن → کانفیگ بساز!

هر کانفیگ سه بخش دارد:
- **env**: محیط (مثلاً `production` یا `development`)
- **key**: نام کانفیگ (مثلاً `theme`)
- **value**: مقدار (متن، عدد، یا JSON — مثلاً `{"dark":true}`)

---

## بیدار نگه داشتن سرور رایگان (اختیاری)

پلن رایگان Render بعد از ~۱۵ دقیقه بی‌کاری **خواب** می‌رود و اولین درخواست ۳۰–۵۰ ثانیه طول می‌کشد.
راه‌حل رایگان: https://uptimerobot.com → یک Monitor از نوع HTTP(s) با آدرس سرورت بساز و فاصله‌ی چک را ۵ دقیقه بگذار.

---

## تست با curl

```bash
SERVER="https://config-panel-xxxx.onrender.com"
API_KEY="کلید-API-تو"

# ساخت کانفیگ
curl -X POST $SERVER/api/config \
  -H "Content-Type: application/json" \
  -H "x-api-key: $API_KEY" \
  -d '{"key":"theme","value":"dark","env":"production","description":"تم تیره"}'

# خواندن کانفیگ
curl $SERVER/api/config/production/theme -H "x-api-key: $API_KEY"

# همه‌ی کانفیگ‌های یک محیط
curl "$SERVER/api/config?env=production" -H "x-api-key: $API_KEY"
```

---

## ⚠️ نکات امنیتی

- `CONFIG_API_KEY` و `MONGODB_URI` را **هرگز** داخل کد فرانت‌اند/اپ موبایل نگذار و عمومی نکن.
- اگر لو رفت، سریع عوضش کن (در Render و Atlas).
- این پنل برای استفاده‌ی شخصی/تیمی کوچک است، نه سیستم لاگین کاربری عمومی.

---

## 📱 استفاده در اپ Happ (اشتراک)

1. توی پنل یه کانفیگ بساز؛ مقدارش (value) لینک واقعی کانفیگت باشه (مثلاً `vless://...`) — برای چند کانفیگ، هرکدوم رو یه خط بنویس.
2. روی کارت اون کانفیگ دکمه‌ی **«کپی لینک اشتراک»** رو بزن.
3. توی Happ روی **+** بزن ← **Add subscription** ← لینک رو Paste کن ← **Add**.

لینک اشتراک شبیه اینه و کلید API توی خودشه، پس برای کسی نفرست:
`https://YOUR-SERVICE.onrender.com/raw/production/KEYNAME?api_key=YOUR_KEY`

اگه Happ خالی موند یا خطا داد، یه بار با حالت base64 امتحان کن؛ آخر لینک اضافه کن: `&format=base64`

---

## 🔗 پنل حرفه‌ای اشتراک (چند سرور در هر لینک)

1. بخش **سرورها**: چند سرور اضافه کن (نام، کشور، لینک `vless://` و...)
2. بخش **اشتراک‌ها**: یه اشتراک بساز — یا «همه سرورهای فعال» یا فقط سرورهای انتخاب‌شده — با حجم و تاریخ انقضای دلخواه
3. دکمه‌ی **«کپی لینک اشتراک»** رو بزن و لینک رو توی Happ به‌عنوان Subscription اضافه کن:
   `https://YOUR-SERVICE.onrender.com/sub/TOKEN`
4. صفحه‌ی اشتراک کاربر: `/p/TOKEN` (وضعیت، حجم، انقضا، لیست سرورها با کپی و QR)

لینک اشتراک و صفحه‌ی اشتراک حاوی توکن محرمانه‌اند؛ مثل پسورد باهاشون رفتار کن.
