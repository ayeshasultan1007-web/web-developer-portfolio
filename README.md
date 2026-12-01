# Ayesha Sultan — Full-Stack Web Developer Portfolio

A production-ready, light-themed personal web developer portfolio for **Ayesha Sultan** powered by **React, TypeScript, Tailwind CSS, Firebase Authentication, Cloud Firestore, and Firebase Storage**.

## Folder Structure

```text
├── firebase-applet-config.json   # Firebase web app & Firestore database configuration
├── firebase-blueprint.json       # Firestore schema blueprint
├── firestore.rules               # Hardened Firestore security rules (deployed)
├── storage.rules                 # Hardened Firebase Storage rules for image uploads
├── vercel.json                   # Vercel SPA routing rewrites (/admin/* -> /index.html)
├── index.html                    # Fonts (Poppins, Plus Jakarta Sans) & SEO metadata
└── src/
    ├── firebase/
    │   ├── config.ts             # Firebase App, Auth, Firestore, Storage & connection test
    │   └── errorHandler.ts       # Structured Firestore error reporting
    ├── types/portfolio.ts        # TypeScript domain models
    ├── utils/                    # Input validation, slug generation & icon registry
    ├── constants/defaultData.ts  # Starter profile, settings, 14 skills & 3 initial projects
    ├── services/                 # Real Firestore & Storage CRUD services
    ├── hooks/                    # AuthProvider (useAuth) & usePortfolioData
    ├── components/
    │   ├── common/               # ErrorBoundary, Toast notifications & ConfirmDialog
    │   ├── public/               # Navbar, Hero, About, Skills, Projects, Modal, Contact, Footer
    │   └── admin/                # ProtectedRoute, AdminLayout & ImageUploader
    └── pages/
        ├── public/HomePage.tsx   # Public portfolio page
        └── admin/                # Login, Dashboard, Projects, Project Form, Skills, About, Messages, Settings
```

## Firebase Setup & Free-Tier Notes

1. **Firestore & Google Sign-In**: Already provisioned and active (`firestore.rules` deployed). Sign in to `/admin/login` with Google (`ayeshasultan1007@gmail.com`) to automatically initialize your starter projects, skills, profile, and settings in Firestore.
2. **Email & Password Admin Login (Optional)**:
   - Open **Firebase Console → Authentication → Sign-in method** and enable **Email/Password**.
   - Under **Authentication → Users**, add `ayeshasultan1007@gmail.com` with your chosen password.
   - On first login, verify the email via the prompt on `/admin/login` (required by security rules).
3. **Firebase Storage for Image Uploads**:
   - In **Firebase Console → Storage**, click **Get Started** to activate your Storage bucket (`braided-plexus-d3skh.firebasestorage.app`).
   - Deploy `storage.rules` with `firebase deploy --only storage`.
   - *Free-Tier Note*: On newer Google Cloud / Firebase projects, activating Cloud Storage may prompt for the Blaze (pay-as-you-go) plan even though it includes a generous free daily quota. As a **100% free alternative**, every image uploader in the Admin Panel also supports pasting any direct `https://` image URL (e.g., from GitHub raw assets or a free image host) without needing Storage activation.

## GitHub & Vercel Deployment

1. Push the repository to GitHub (no private secrets are stored in code).
2. Import the repository in **Vercel** (`Framework Preset: Vite`, `Build Command: npm run build`, `Output Directory: dist`).
3. `vercel.json` is pre-configured so `/admin/login` and `/admin/dashboard` work on direct refresh.
4. In **Firebase Console → Authentication → Settings → Authorized domains**, add your Vercel domain (`your-app.vercel.app`) so Google Sign-In works in production.
