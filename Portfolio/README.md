# Aditya Patil — Three.js + Firebase Portfolio

Interactive 3D portfolio built with **React**, **Vite**, **Three.js**, **Firebase Firestore**, **GitHub API**, and **Live LeetCode Stats**.

## Features
- **3D Three.js Background:** Interactive wireframe core, orbiting app nodes, and particle constellation with mouse & scroll parallax.
- **Profile Cards & Live Feeds:** LinkedIn card, GitRoll (8.0/10) card, live GitHub profile & repository feed, and live LeetCode DSA stats & recent submissions.
- **Apps Developed & Client Projects:** Filterable showcase with dedicated **image placeholder slots** ready for app screenshots.
- **Interactive Language Progress Lines:** Click on **Kotlin, Python, Java, C++, C, or JavaScript** to expand the list of completed topics.
- **Differentiated Sections:** Separate sections for **Experience**, **Apps & Projects**, **Certificates** (with image placeholders), **Languages & DSA**, and **Skills**.
- **Hidden Firestore Admin Console:** Click the subtle `v1.0 • sys` trigger in the bottom-right footer (or press `Ctrl + Shift + A`). Unlocks only after verifying your password stored in Firebase Firestore (`admin_config/auth.password`).

## Firebase Setup
1. Copy `.env.example` to `.env` and fill in your Firebase Web App config (`VITE_FIREBASE_*`).
2. In **Firestore Database**, create a collection `admin_config`, document `auth`, with a string field:
   - `password`: `"your-secret-random-password"`
3. Run locally:
   ```bash
   npm install
   npm run dev
   ```
4. Build for production (Vercel / Firebase Hosting):
   ```bash
   npm run build
   ```
