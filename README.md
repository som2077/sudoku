# 🧩 Sudoku Monorepo

The complete Sudoku gaming ecosystem: featuring a native mobile app for iOS & Android, a fast web-playable online Sudoku portal, and an official marketing website.

---

## 📦 Monorepo Structure

```
sudoku/
├── app/             # Cross-platform Mobile App (React Native, Expo)
├── online-sudoku/   # Playable Online Web Portal (Next.js, React, Tailwind CSS)
└── website/         # Marketing Landing Page & Web Presence (Next.js)
```

| Module | Description | Tech Stack |
| :--- | :--- | :--- |
| [**`app/`**](./app) | Native Sudoku Game App for iOS & Android | React Native, Expo, TypeScript |
| [**`online-sudoku/`**](./online-sudoku) | Instant browser-based Sudoku puzzle game | Next.js (App Router), Tailwind CSS |
| [**`website/`**](./website) | Marketing Landing Page & App Store showcase | Next.js, React, Tailwind CSS |

---

## ⚡ Quick Start

### 1. Mobile App (`app/`)
```bash
cd app
npm install
npx expo start
```

### 2. Online Web Sudoku (`online-sudoku/`)
```bash
cd online-sudoku
npm install
npm run dev
```

### 3. Marketing Website (`website/`)
```bash
cd website
npm install
npm run dev
```

---

## 📄 License

Proprietary © [som2077](https://github.com/som2077). All rights reserved.
