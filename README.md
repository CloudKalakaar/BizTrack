# BizTrack — Track better. Manage Smarter. Grow Faster.

> **Modern, High-Contrast CRED-Inspired Dark Mode Progressive Web App (PWA) for Retail Shop Management**  
> Zero Backend Cost • Hosted Free on GitHub Pages • Offline-Ready • Google Drive Cloud Sync

---

## ⚡ Key Highlights

- **Aesthetic**: CRED-inspired dark UI (`#0A0A0A`, `#121212`, `#1E1E1E`) with vibrant neon-lime accents (`#C9FF57`) and 100% monochrome vector SVG iconography.
- **Access Control**: SHA-256 client-side cryptographic license validation mapped to store owners and Google Drive accounts without any recurring database server costs.
- **Multi-Device Cloud Sync**: Real-time incremental bidirectional database synchronization using Google Identity Services (GIS) and Google Drive API (`drive.file`), enabling store owners to access and edit sales, inventory, and invoices across multiple phones, tablets, and desktop browsers simultaneously.
- **Point of Sale (POS)**: Instant item lookup, cart quantity management, tax/discount calculation, and support for multiple payment modes (Cash, UPI / QR, Card, Split / Mixed).
- **Grain-Level Variant & Size Maintenance**: Real-time per-size and per-variant inventory tracking (e.g. Waist 30: 3, 32: 6, 34: 4, 36: 1; Shoes 7, 8, 9, 10; Food 250g, 500g, 1kg). Live size buttons in POS show available quantities (`[ 32 (6 left) ]`) and automatically deduct specific variant stock and parent totals upon sale completion.
- **On-Demand PDF Invoices**: Generates printable and downloadable tax invoices, and deep-links directly to WhatsApp with automated receipt summaries.
- **Adaptive Presets**: Out-of-the-box catalog presets and custom fields tailored for:
  - 👕 Clothing & Apparel (Sizes, Colors)
  - 👟 Footwear (Shoe sizes, Colors)
  - 🍞 Food & Groceries (Units, Expiry dates)
  - 📱 Electronics & Gadgets (Serial numbers, Warranty tracking)
  - 🛒 General Goods & Retail
  - 🔧 Hardware & Tools
  - 💊 Pharmacy & Healthcare
- **Bilingual**: Seamless instant switching between **English** and **ಕನ್ನಡ (Kannada)**.
- **Cache-Busting Sync Button**: Single-click GitHub Pages updates synchronization button that purges Service Worker caches and loads the freshest deployment immediately.

---

## 🔑 Access Control

BizTrack utilizes client-side SHA-256 cryptographic license key validation. Each terminal license key corresponds to a unique cryptographic hash stored in `config/licenses.js` mapped to authorized store owners and Google Drive accounts.

- To request an authorized retail terminal key, contact the system administrator.
- Store administrators can generate new terminal license keys and cryptographic hashes directly via the Master Admin console (`#/admin`).

---

## 🚀 Live GitHub Pages Deployment

BizTrack is 100% static and runs on GitHub Pages with zero configuration:

1. Push this repository to GitHub.
2. In your repository, go to **Settings > Pages**.
3. Under **Build and deployment > Source**, choose **Deploy from a branch**.
4. Select `main` branch and `/ (root)` directory, then click **Save**.
5. Your PWA will be live at:
   ```
   https://<your-username>.github.io/BizTrack/
   ```

### 📱 Installing as a Mobile PWA
- **Android (Chrome)**: Tap the three-dot menu `⋮` and select **Install app** or **Add to Home screen**.
- **iOS (Safari)**: Tap the Share button `⎋` and select **Add to Home Screen**.

---

## ☁️ Google Drive Multi-Device Cloud Sync

BizTrack leverages personal Google Drive accounts for backup and cross-device synchronization:
- Uses Google Identity Services (GIS) OAuth token client.
- Performs an incremental bidirectional merge comparing timestamps (`updatedAt`).
- Unions sales and invoices while tracking deleted items to prevent data loss or accidental resurrection.
- Connect via **Settings & Profile > Google Drive Cloud Backup > Connect Google Drive**.

---

## 🛠️ Project Structure

```
BizTrack/
├── assets/
│   └── icons/
│       ├── icon.svg            # Master vector logo & app icon
│       ├── logo.svg            # Brand logo with typography
│       ├── icon-192.png        # PWA 192x192 icon
│       └── icon-512.png        # PWA 512x512 icon
├── config/
│   └── licenses.js             # Client-side SHA-256 license hashes & mappings
├── css/
│   ├── theme.css               # CRED design system tokens & colors
│   ├── components.css          # Cards, buttons, inputs, modals, tags
│   ├── layout.css              # Responsive desktop & mobile viewport rules
│   └── animations.css          # Transitions & spin keyframes
├── js/
│   ├── app.js                  # Routing engine & navigation
│   ├── auth.js                 # SHA-256 license validator & session manager
│   ├── components.js           # Reusable UI & monochrome SVG icon library
│   ├── db.js                   # Zero-dependency IndexedDB offline store
│   ├── drive-sync.js           # Google Drive incremental bidirectional sync
│   ├── i18n.js                 # English & Kannada language dictionaries
│   └── pages/
│       ├── activation.js       # License entry & validation screen
│       ├── setup-wizard.js     # Store onboarding & preset customizer
│       ├── dashboard.js        # Real-time metrics & recent transactions
│       ├── inventory.js        # Stock manager, category pills & thresholds
│       ├── new-sale.js         # POS terminal, discounts, taxes & billing
│       ├── invoices.js         # Invoices directory, printable PDF & WhatsApp
│       ├── settings.js         # Profile, backup export/import & Drive modal
│       └── admin/              # Master Admin console & license key generator
├── tools/
│   ├── generate-key.mjs        # Node.js key & SHA-256 generator CLI
│   └── generate-key.ps1        # PowerShell key generator
├── index.html                  # Single Page Application root
├── manifest.json               # Web App Manifest
└── sw.js                       # Service Worker for offline capability
```

---

## 📄 License
MIT License. Built with ❤️ for retail shop owners.
