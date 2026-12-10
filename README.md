# XAU Confluence Desk (GitHub Pages + Native PWA Push)

Dashboard isyarat XAU/USD (Emas) dengan sokongan dwibahasa **BM | EN**, graf interaktif SnR/RBS/SBR, Smart Lot Manager, Personal P&L Calendar, dan **Notifikasi Push Asli (Native Web Push · VAPID)** — tanpa Telegram dan tanpa aplikasi pihak ketiga seperti ntfy.sh.

## 1. Publish ke GitHub Pages
1. Muat naik semua fail dalam folder ini ke repositori GitHub anda (branch `main`).
2. Pergi ke **Settings -> Pages -> Source** dan pilih **GitHub Actions**.
3. Workflow `.github/workflows/deploy.yml` akan membina dan menerbitkan website anda secara automatik.

## 2. Pasang Aplikasi di Telefon & Aktifkan Push
- **Android (Chrome / Brave)**: Buka pautan GitHub Pages anda -> menu `⋮` -> **Install app / Add to Home screen**.
- **iPhone (Safari)**: Buka pautan GitHub Pages anda -> ikon **Share** -> **Add to Home Screen** -> buka aplikasi dari skrin utama.
- Tekan **Alerts** di bahagian atas aplikasi -> tekan **Aktifkan Push (Enable Push)** -> tekan **Uji Push**.

## 3. Aktifkan Push 24/7 Walaupun Skrin Telefon Dikunci (Tanpa Telegram / Tanpa ntfy)
1. Jana pasangan kunci VAPID percuma (sekali sahaja di terminal PC):
   ```bash
   npx web-push generate-vapid-keys
   ```
2. Buka aplikasi XAU Confluence Desk di telefon (dan/atau PC), tekan **Alerts**, tampal **VAPID Public Key** anda, tekan **Daftar Peranti (Subscribe Device)**, kemudian tekan **Salin JSON**.
3. Di repositori GitHub anda, pergi ke **Settings -> Secrets and variables -> Actions -> New repository secret** dan tambah 3 secret berikut:
   - `VAPID_PUBLIC_KEY` -> Public Key daripada langkah 1
   - `VAPID_PRIVATE_KEY` -> Private Key daripada langkah 1
   - `WEB_PUSH_SUBSCRIPTION` -> JSON yang disalin pada langkah 2 (boleh letak array `[subTelefon, subLaptop]` jika mahu hantar ke beberapa peranti serentak)
4. Pergi ke tab **Actions -> XAU 24/7 Native Web Push Monitor -> Run workflow** untuk menguji notifikasi terus ke telefon anda.
