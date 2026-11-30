<div align="center">

<img src="./assets/images/icon.png" alt="VoiceDukaan" width="120" height="120" />

# 🗣️ VoiceDukaan

### *Your Shop, Your Voice, Your Business.*

**An AI-powered, voice-first business management app for Indian shopkeepers.**

[![Expo](https://img.shields.io/badge/Expo-SDK%2054-000020?style=flat-square&logo=expo)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React%20Native-0.81-61DAFB?style=flat-square&logo=react)](https://reactnative.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org)
[![Android](https://img.shields.io/badge/Android-Ready-3DDC84?style=flat-square&logo=android)](https://www.android.com)
[![Hindi + English](https://img.shields.io/badge/Voice-Hindi%20%2B%20English-0EA06A?style=flat-square)](#-hindi-and-english-voice-assistant)
[![Local First](https://img.shields.io/badge/Data-On--Device%20Only-1D6FF2?style=flat-square)](#-technology-stack)

**[Live Demo](#-live-demo)** · **[Features](#-key-features)** · **[How It Works](#-how-it-works)** · **[Installation](#-installation-instructions)**

</div>

---

## 📖 Project Overview

**VoiceDukaan** is a mobile-first, AI-assisted business management platform built for the millions of small shopkeepers, kirana stores, and local businesses across India who run their business from memory and a paper notebook.

Instead of typing into complex forms, a shopkeeper simply **speaks**:

> 🗣️ *"रमेश को 500 का उधार बेच दो"*
> 🗣️ *"Add expense 300 for electricity"*
> 🗣️ *"Amul butter 5 packet becha 250"*

VoiceDukaan understands the command in **Hindi or English**, shows exactly what it understood, asks for **confirmation**, saves the entry, updates the dashboard instantly, and **speaks the result back** — all in seconds.

The entire app works **offline-first**: every sale, customer, product, and expense is stored securely on the device. No login. No cloud account. No monthly fee.

| | |
|---|---|
| 🎯 **Target users** | Kirana stores, general stores, local retailers, small traders |
| 🗣️ **Languages** | Hindi (हिन्दी) and English |
| 📱 **Platforms** | Android (primary), iOS, Web |
| 💾 **Storage** | On-device (AsyncStorage) — private by default |
| 💰 **Cost to run** | Zero — no backend, no subscription |

---

## ❗ Problem Statement

India has over **13 million kirana stores**, and the vast majority are managed by a single owner-operator.

Yet the tools available to them are built for **accountants**, not shopkeepers:

| The Reality Today | The Consequence |
|---|---|
| 📓 Sales are tracked in a paper *khata* (notebook) | Data is lost, damaged, or unreadable |
| 🧮 Udhaar (credit) lives in the owner's memory | Disputes, forgotten dues, lost money |
| 📱 Existing apps demand English typing and complex forms | Low literacy and language barriers block adoption |
| 🕐 Shopkeepers are busy serving customers all day | No time to sit and enter data manually |
| 📊 No visibility into profit, stock, or expenses | Poor purchasing decisions, silent losses |

**The core insight:** a shopkeeper can *say* a sale in 3 seconds, but *typing* it into a form takes 30. Any tool that requires typing will simply not be used.

---

## 💡 Our Solution

VoiceDukaan removes the keyboard from the equation.

**Speak a transaction → see it interpreted → confirm → done.**

The app converts natural spoken language into structured business records using an **on-device natural-language parser** that understands:

- 🔢 **Spoken numbers** — "पचास", "two hundred", "5 हज़ार", Devanagari digits (५००)
- 🧾 **Intent** — sale, udhaar, payment received, expense, stock update, or a question
- 👤 **Entities** — customer names, product names, and quantities
- 🗣️ **Mixed Hindi-English** — Hinglish is handled natively, not as an afterthought

Because parsing happens **on the device**, the app is fast, works offline, and never sends a shopkeeper's business data to a server.

> ⚠️ **Safety rule:** VoiceDukaan **never auto-saves** an ambiguous transaction. Every interpreted entry is shown in an editable review card and requires explicit confirmation.

---

## ✨ Key Features

| Feature | Description |
|---|---|
| 🗣️ **Bilingual Voice Assistant** | Understands Hindi & English commands, speaks replies back |
| 🧾 **Voice Sales Entry** | Record a sale by speaking — amount, product, quantity, customer |
| 💳 **Udhaar (Credit) Management** | Track customer credit, record payments, see pending balances |
| 📦 **Inventory Management** | Products with stock levels, low-stock alerts, one-tap stock adjustment |
| 💸 **Expense Tracking** | Categorised expenses with monthly breakdowns |
| 📊 **Live Dashboard** | Revenue, profit, pending dues, and stock update the moment you save |
| 📈 **Business Reports** | Day / week / month trends, best sellers, top customers, profit analysis |
| 🌗 **Dark & Light Mode** | Full themed UI, switchable instantly |
| 🇮🇳 **Hindi & English UI** | Every screen, label and toast is translated |
| ✍️ **Manual Fallback** | Full typed input everywhere — voice is never the only option |
| 🔒 **Private & Offline** | All data stays on the device; works without internet |
| 🎬 **Realistic Demo Data** | 30 days of seeded sales, customers, products and expenses to explore instantly |

---

## 🎙️ Hindi and English Voice Assistant

The assistant is the heart of VoiceDukaan. It is available from **every screen** through a floating microphone button.

### The Voice Pipeline

```
🎤 Listen  →  📝 Transcribe  →  🧠 Parse Intent  →  👁️ Show Interpretation
     →  ✅ Confirm  →  💾 Save  →  📊 Update Dashboard  →  🔊 Speak Reply
```

### What You Can Say

| Intent | Hindi Example | English Example |
|---|---|---|
| 🛒 **Sale** | "चीनी 2 किलो बेच दो 90" | "Sold 2 Parle-G for 20 rupees" |
| 💳 **Udhaar** | "रमेश को 500 का उधार दिया" | "Give Ramesh 500 on credit" |
| 💵 **Payment** | "सुरेश ने 300 वापस दिए" | "Ramesh paid 200" |
| 💸 **Expense** | "बिजली का 5000 खर्चा किया" | "Add expense 300 for electricity" |
| 📦 **Stock** | "टाटा साल्ट का स्टॉक 5 जोड़ो" | "Stock 5 add karo Tata Salt" |
| ❓ **Query** | "कितना उधार बाकी है?" | "How much udhaar is pending?" |
| ❓ **Query** | "आज की बिक्री बताओ" | "Show today's sales" |

### Speech Technology

| Layer | Web | Android / iOS |
|---|---|---|
| **Speech-to-text** | Browser `SpeechRecognition` / `webkitSpeechRecognition` | `expo-speech-recognition` (native Android SpeechRecognizer) |
| **Text-to-speech** | Browser `speechSynthesis` | `expo-speech` (native TTS engine) |

- Microphone permission is requested natively on Android before recording.
- If speech recognition is unavailable, the assistant **automatically falls back** to a manual text input — no feature is ever blocked.
- Recognition language follows the app language (`hi-IN` / `en-IN`), and the in-assistant toggle switches it live.

---

## 🧾 Sales Management

- Record a sale with **multiple line items**, quantity, and unit price.
- Choose payment mode: **Cash** or **Credit (Udhaar)**.
- Attach a customer to any sale; credit sales automatically post an udhaar entry.
- **Automatic stock deduction** for linked products on every sale.
- Search by customer, product or note; filter by **date** and **payment mode**.
- Tap any sale to view full details, then **edit or delete** it.
- Editing or deleting a sale correctly **reverses stock and credit side-effects**.

---

## 💳 Customer Udhaar Management

- Every customer has a live **pending balance**, computed from credit entries minus payments.
- Record **new credit** (goods taken on udhaar) or **payments received** with a single tap.
- View a customer's complete **transaction history** in one place.
- Customers are sorted by **highest pending balance** so dues are never missed.
- The dashboard shows **total pending udhaar** across all customers.
- Deleting a customer safely detaches their sales without breaking records.
- Overpayments are blocked with a clear validation message.

---

## 📦 Inventory Management

- Track products with **name, category, selling price, cost price, and stock**.
- **Low-stock detection** with a configurable threshold per product.
- One-tap **+ / − stock adjustment** directly from the product card.
- A prominent **low-stock banner** on the dashboard surfaces items to reorder.
- Filter by **category** or show **low-stock items only**; search by name.
- Sales automatically reduce stock; editing or deleting a sale restores it.
- Full add / edit / delete product flows.

---

## 💸 Expense Tracking

- Log expenses with **amount, category, date, and note**.
- Categories tuned for Indian shops: Rent, Electricity, Salary, Transport, Tea & Snacks, Stock Purchase, Misc.
- **Monthly donut chart** showing where money is going.
- Search and filter expenses by category.
- Expenses feed directly into **net profit** calculations on the reports screen.
- Full edit and delete support.

---

## 📊 Dashboard and Business Analytics

The home dashboard is a live snapshot of the business and recalculates on every change.

| Metric | Description |
|---|---|
| 💰 **Today's Sales** | Revenue for the current day |
| 📈 **Month Revenue** | Total sales this month |
| 💳 **Pending Udhaar** | Outstanding credit across all customers |
| 📦 **Low Stock Items** | Products at or below threshold |
| 💸 **Today's Expenses** | Spending recorded today |
| 🧮 **Estimated Profit** | Revenue minus cost of goods sold |

**Also included:**

- 📉 **7-day sales bar chart** with animated bars
- 🧾 **Recent transactions feed** merging sales, credit and payments
- ⚡ **Quick actions** to add a sale, customer, product or expense
- 🏆 **Reports screen** with Day / Week / Month ranges, revenue trend, expense donut, **gross & net profit**, best-selling products, and top customers by value

---

## 🛠️ Technology Stack

> Verified directly against `package.json` and the project configuration.

| Category | Technology | Version |
|---|---|---|
| **Framework** | [Expo](https://expo.dev) (SDK 54) | `~54.0.0` |
| **Runtime** | React | `19.1.0` |
| **Native Runtime** | React Native | `0.81.4` |
| **Language** | TypeScript (strict mode) | `~5.9.2` |
| **Routing** | Expo Router (file-based, typed routes) | `~6.0.1` |
| **Web Runtime** | React Native Web | `^0.21.0` |
| **Navigation** | React Navigation (bottom tabs) | `^7.x` |
| **Storage** | AsyncStorage | `2.2.0` |
| **Icons** | Lucide React Native | `^0.475.0` |
| **Charts** | React Native SVG (custom, hand-built) | `15.12.1` |
| **Gradients** | Expo Linear Gradient | `~15.0.1` |
| **Speech-to-Text** | Expo Speech Recognition | `3.1.3` |
| **Text-to-Speech** | Expo Speech | `~14.0.8` |
| **Safe Areas** | React Native Safe Area Context | `~5.6.0` |
| **Animation** | React Native Animated API | built-in |
| **Status Bar** | Expo Status Bar | `~3.0.1` |
| **Build & Release** | EAS Build (APK / AAB) | — |
| **Package Manager** | Bun | — |

### 🏗️ Architecture

```
app/                      # File-based routes (Expo Router)
├── _layout.tsx           # Providers + root stack
├── (tabs)/               # 5-tab shell
│   ├── index.tsx         # 🏠 Dashboard
│   ├── sales.tsx         # 🧾 Sales
│   ├── customers.tsx     # 💳 Udhaar
│   ├── inventory.tsx     # 📦 Stock
│   └── profile.tsx       # 👤 Profile & settings
├── expenses.tsx          # 💸 Expenses
└── reports.tsx           # 📈 Reports

lib/
├── store.tsx             # App state (reducer) + persistence
├── analytics.ts          # All business calculations
├── voiceParser.ts        # Hindi/English NLU intent parser
├── speech.ts             # Cross-platform STT + TTS
├── i18n.ts               # Full Hindi/English dictionary
├── theme.tsx             # Light & dark palettes
├── feedback.tsx          # Toasts + confirm dialogs
└── demoData.ts           # Seeded 30-day demo dataset

components/               # Reusable UI, charts, forms, voice modal
```

**Design principle:** a single reducer owns all business logic and its side-effects (stock, credit), so the dashboard, lists and charts can never drift out of sync.

---

## ⚙️ How It Works

### 1. You speak
The microphone captures audio and transcribes it using the platform speech engine (native on Android, Web Speech API on the web).

### 2. The parser understands
`voiceParser.ts` normalises the transcript — including **Devanagari digits**, **Hindi/English number words** ("पचास", "two hundred"), and **multipliers** ("हज़ार", "lakh") — then extracts the intent, amount, quantity, customer and product.

### 3. You review
A review card shows exactly what was understood. Every field is **editable** — amount, quantity, customer, product and category — before anything is written.

### 4. You confirm
Nothing is saved until you tap confirm. This prevents a misheard word from corrupting real accounts.

### 5. Everything updates
The reducer saves the entry, adjusts stock, posts credit where relevant, and the dashboard, charts and lists all recompute automatically.

### 6. It talks back
The assistant replies in your language — for example:
> 🔊 *"₹500 की बिक्री सेव हो गई। आज की कुल बिक्री ₹4,250 है।"*

### 7. It remembers
All data is persisted to on-device storage with a debounced write, so the app restores exactly where you left off — even offline.

---

## 🚀 Live Demo

👉 **Try VoiceDukaan:** [https://ideavo-project-cmx1j59zr0b4zo207qvesjlxo-74ld36vei.vercel.app](https://ideavo-project-cmx1j59zr0b4zo207qvesjlxo-74ld36vei.vercel.app)

> 💡 The web demo uses your browser's speech engine. For the best experience, use **Chrome** or **Edge** and allow microphone access. You can always use the manual text input if your browser does not support speech recognition.

---

## 📦 Installation Instructions

### Prerequisites

| Requirement | Version |
|---|---|
| Node.js | 18+ |
| Bun | 1.x (recommended) |
| Expo CLI | via `npx expo` |
| Android Studio / device | for native builds |
| EAS CLI | `npm i -g eas-cli` |

### Run Locally

```bash
# 1. Install dependencies
bun install

# 2. Start the development server
bun run dev

# 3. Open on Android
bun run android
```

### Useful Scripts

| Command | Purpose |
|---|---|
| `bun run dev` | Start Expo dev server (tunnel, port 4000) |
| `bun run android` | Launch on a connected Android device/emulator |
| `bun run typecheck` | Full TypeScript validation |
| `bun run build:web` | Export the production web build |

### 📱 Building the Android App

VoiceDukaan uses **Expo EAS Build** with continuous native generation — no `android/` folder needs to be committed.

```bash
# One-time: log in and link the project
eas login
eas init

# Build a shareable APK (internal distribution)
bun run build:apk

# Build a Play Store ready AAB
bun run build:aab
```

| Profile | Output | Use case |
|---|---|---|
| `preview` | **APK** | Direct install / sharing with testers |
| `production` | **AAB** | Google Play Store upload |
| `development` | APK + dev client | Debugging with native modules |

**Android configuration in this project:**

| Setting | Value |
|---|---|
| Package name | `com.voicedukaan.app` |
| Version / Code | `1.0.0` / `1` |
| Permissions | `INTERNET`, `RECORD_AUDIO`, `VIBRATE` |
| Blocked permissions | `CAMERA`, storage/media permissions (not needed) |
| Adaptive icon | Blue gradient + microphone, `#1D6FF2` background |
| Splash screen | Light `#F2F6FC` / Dark `#0B1220` variants |
| Orientation | Portrait |
| Deep link scheme | `voicedukaan://` |

> ℹ️ Voice recognition uses a native module, so use an **EAS build** or a development build for on-device voice. In **Expo Go** the app still runs and automatically falls back to manual text input.

### 🩺 Android Troubleshooting

| Symptom | Fix |
|---|---|
| Mic permission prompt never appears | Ensure `RECORD_AUDIO` is granted in **Settings → Apps → VoiceDukaan → Permissions** |
| Hindi speech not recognised | Install the **Hindi language pack** for Google (Settings → System → Languages → Voice input) |
| "No speech detected" immediately | Check microphone access and that a speech service (Google app) is enabled |
| Voice button shows unsupported | The device has no speech recognizer — use the manual input fallback |
| `eas build` asks for a project ID | Run `eas init` once and let it write `extra.eas.projectId` |


---

## 🔮 Future Improvements

| Area | Planned Enhancement |
|---|---|
| 🧠 **Smarter NLU** | Cloud or on-device LLM for free-form, conversational commands |
| 🗣️ **More languages** | Marathi, Gujarati, Tamil, Telugu, Bengali, Kannada |
| 🖨️ **Billing** | GST invoices, thermal printer / Bluetooth receipt support |
| 📷 **Barcode scanning** | Scan products to add stock and bill instantly |
| ☁️ **Secure backup** | Optional encrypted cloud sync across devices |
| 📤 **Exports** | WhatsApp and PDF reports for customers and accountants |
| 🔔 **Reminders** | Automatic udhaar payment reminders via WhatsApp/SMS |
| 👥 **Multi-user** | Staff accounts with role-based permissions |
| 🏪 **Multi-shop** | Manage several outlets from one account |
| 📶 **Offline sync** | Conflict-safe sync when connectivity returns |
| 🎁 **Loyalty** | Customer loyalty points and offers |
| 📊 **Deeper analytics** | Forecasting, dead-stock detection, margin insights |

---

## 🌟 Project Vision

> **Every shopkeeper in India deserves business intelligence as easy as speaking.**

VoiceDukaan is built on a simple belief: **technology should adapt to people, not the other way around.** For a shopkeeper who has run their business by voice and memory for decades, the most natural interface is not a form — it is a conversation.

Our vision is to become the **default digital ledger for Bharat's local economy** — a tool so simple that a first-time smartphone user can record a sale in three seconds, and so trustworthy that it becomes the single source of truth for a family's livelihood.

We are starting with voice-first bookkeeping. We are building toward a future where every small business in India has real-time visibility into its money, its stock, and its customers — without needing an accountant, a computer, or English.

**Your Shop. Your Voice. Your Business.** 🇮🇳

---

<div align="center">

### Built with ❤️ for Indian shopkeepers

*VoiceDukaan — because your business deserves to be heard.*

</div>
