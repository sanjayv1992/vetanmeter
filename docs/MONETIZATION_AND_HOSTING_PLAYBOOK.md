# VetanMeter — Free Hosting & Paise Kamane (Monetization) Playbook

यह गाइड आपको **₹0/month फ्री होस्टिंग** पर **VetanMeter** को लाइव करने और फिर **Google AdSense + Finance Affiliates** से कमाई शुरू करने के हर step को आसान भाषा में बताता है।

---

## 1. Free Hosting par Live Karna (₹0 / Month)

### Option A: GitHub Pages (Sabse Aasan — Default Setup Ready!)
1. GitHub par ek public repository banayein (naam: `vetanmeter`).
2. Local code push karein (`main` branch par).
3. GitHub repo → **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. `.github/workflows/deploy.yml` apne aap tests chalayega, site build karega aur publish kar dega:
   - Live URL: `https://<your-username>.github.io/vetanmeter/`

### Option B: Cloudflare Pages (AdSense + High Traffic ke liye Best Free Option!)
- Bandwidth **unlimited free** hai (WhatsApp par viral hone par bhi site down nahi hogi!).
- Cloudflare Dashboard → **Workers & Pages → Create → Pages → Connect to Git**.
- Select repo `vetanmeter`, Build command: `npm run build`, Output directory: `dist`.
- Environment variables set karein:
  - `SITE_URL` = `https://vetanmeter.in` (ya apna `https://<project>.pages.dev`)
  - `BASE_PATH` = `/` (important!)

---

## 2. Custom Domain (Google AdSense Approval ke liye Zaroori!)

> ⚠️ **Important Reality Check:** Hosting 100% free hai, lekin Google AdSense lagbhag hamesha `*.github.io` ya `*.pages.dev` free subdomains ko reject kar deta hai.

- Jab site par thoda content aur traffic aane lage, ek sasta **`.in` domain (~₹400–₹700/saal)** buy karein (e.g., `vetanmeter.in` Cloudflare Registrar, Porkbun, ya GoDaddy/BigRock se).
- DNS connect karte hi HTTPS SSL free mil jaata hai!
- `src/data/rates.ts` me `contactEmail` ko apni asli email se update karein.
- `public/robots.txt` aur `astro.config.mjs` (ya GitHub Actions repo variable `SITE_URL` / `BASE_PATH=/`) update karein.

---

## 3. Google AdSense Approval Checklist (India 2026)

Site me pehle se **8 original guides**, **7 interactive tools**, aur **5 mandatory trust pages** (`/about`, `/contact`, `/privacy-policy`, `/disclaimer`, `/terms`) ban chuke hain. Apply karne se pehle ye 4 kaam aur karein:

1. **Guides badhayein (8 → 15–20 articles):** `src/content/guides/` folder me 7–12 aur helpful `.md` articles daalein (jaise: State-wise DA rates for UP/Bihar/MP/Rajasthan/Maharashtra, Railway staff allowances, Defence/Armed forces MSP basics, Form 12BB checklist, LIC/CGEGIS maturity guide, LTC rules, Children Education Allowance ₹2,812/mo rules).
2. **Google Search Console Submit:** Domain verify karke `/sitemap-index.xml` submit karein aur 2–3 hafte tak pages index hone dein.
3. **AdSense Apply:** Custom domain + real email ke sath AdSense par apply karein.
4. **Approval milte hi activate karein:**
   - `public/ads.txt` me apna real `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0` uncomment karein.
   - GitHub/Cloudflare Environment Variable `PUBLIC_ADSENSE_CLIENT` = `ca-pub-XXXXXXXXXXXXXXXX` set karke redeploy karein — `AdSlot` apne aap zero-CLS ads dikhane lagega!

---

## 4. Affiliate Income (Often AdSense se 2x–5x Zyada!)

**Sarkari Naukri wale India ke sabse high-trust loan/investment customers hote hain!** Aap `src/data/monetization.ts` me apne affiliate links replace karke bina AdSense ke bhi kama sakte hain:

- **Home Loan / Personal Loan Leads:** Cuelinks / EarnKaro / bank partner programs (₹500–₹2,500+ per approved lead).
- **Demat / Mutual Fund / NPS Accounts:** Upstox / Angel One / Groww / Zerodha referrals (₹200–₹800 per account).
- **Term & Health Insurance:** Policybazaar / Ditto partner leads.
- **ITR e-Filing Season (May–July):** ClearTax / Tax2win affiliate links.

---

## 5. Traffic Lane ke Sabse Fast Tarike (India Govt Niche)

- **WhatsApp & Telegram Groups:** Har DA hike (Jan/Jul) aur Budget/8th CPC news par users aapka **Share on WhatsApp** button dabayenge — har share organic traffic laata hai!
- **One-File Update Advantage:** Jab bhi DA 63% se 64% ho (ya 8th CPC fitment factor announce ho), sirf `src/data/rates.ts` me ek number badal kar push karein — poori website aur sabhi calculations turant update ho jayenge!
