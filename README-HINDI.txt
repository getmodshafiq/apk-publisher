APK APP LIBRARY — SETUP GUIDE (Roman Urdu/Hindi)

Aapka project GitHub Pages + Supabase par chalega.
GitHub Pages website files host karega. Supabase admin login, database aur app icon images handle karega.
APK files aapke diye hue URL par hi rahengi; ye project APK files ko upload/store nahi karta.

STEP 1 — Supabase project
1. https://supabase.com par free account banayein aur New project create karein.
2. Project ka database password safe jagah note karein.
3. Project open karein: Project Settings > API.
4. Project URL aur anon/public (ya publishable) key copy karein.
5. Authentication > Providers > Email mein Email provider enabled rakhein.
6. Authentication settings mein public sign-ups disable karein (admin account aap khud create karenge).

STEP 2 — Admin account
1. Supabase Dashboard > Authentication > Users > Add user.
2. Apna admin email aur strong password enter karein.
3. User create karein. Yehi email website ke config.js aur SQL policy mein use hoga.

STEP 3 — SQL setup
1. Supabase > SQL Editor > New query.
2. supabase-setup.sql open karein.
3. Dono jagah YOUR_ADMIN_EMAIL_HERE ko apne exact admin email se replace karein.
4. SQL script run karein.

STEP 4 — Website config
config.js mein ye 3 values bharein:
SUPABASE_URL = Supabase Project URL
SUPABASE_ANON_KEY = Supabase anon/public ya publishable key
ADMIN_EMAIL = wahi admin email

IMPORTANT: Sirf anon/public ya publishable key use karein. service_role/secret key kabhi config.js ya GitHub par mat daalein.

STEP 5 — GitHub Pages
1. GitHub par new public repository banayein.
2. Is ZIP ke andar ki tamam files/folders repository ke ROOT mein upload karein (ZIP ko as-is upload na karein).
3. Repository > Settings > Pages.
4. Deploy from a branch select karein.
5. Branch: main, folder: /(root), Save.
6. GitHub Pages ka URL milne par index.html open karein.

STEP 6 — Test
1. Website URL/admin.html open karein.
2. Supabase mein banaye hue admin email/password se login karein.
3. App icon choose karein, app name likhein, APK download URL paste karein.
4. Publish app dabayein.
5. Main website par wapas jaayein: app listing show honi chahiye.

FEATURES
- Public app listing and search
- Admin email/password login
- Icon image upload
- App name + APK URL
- Publish to public page
- Admin app list and delete
- Responsive mobile design

LIMITATIONS / SECURITY
- GitHub Pages static hosting hai; Python app.py aur SQLite is deployment mein use nahi hote.
- Supabase free plan ke storage/bandwidth/database quotas hote hain; unlimited hosting guarantee nahi.
- Website ka URL public hoga; admin.html public URL hai, lekin database policies admin ke ilawa publishing/deleting rok deti hain.
- Supabase dashboard mein public sign-ups off rakhein.
- APK download URL par HTTPS use karein aur sirf trusted APK links publish karein.
