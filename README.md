# ⚡ ANTI TRADEHUB

<div align="center">
  <img src="https://images.unsplash.com/photo-1614064641913-6d11f0a20e2a?w=1200&q=80" alt="Anti Tradehub Banner" style="border-radius: 15px; width: 100%; max-height: 400px; object-fit: cover;" />

  <br />
  <br />

  <h3>🌌 Premium Digital Marketplace & Real-Time Discord Synchronized Ecosystem</h3>
  <p><b>Brutal Cyberpunk Aesthetic • Serverless Architecture • Self-Healing Catalog Sync</b></p>
  
  <p>
    <a href="#-flagship-features">Features</a> •
    <a href="#%EF%B8%8F-ecosystem-architecture">Architecture</a> •
    <a href="#-tech-stack">Tech Stack</a> •
    <a href="#-getting-started">Getting Started</a> •
    <a href="#-koyeb--vercel-deployment">Deploy Guide</a>
  </p>

  <br />

  [![Next.js](https://img.shields.io/badge/Next.js-15.0.0-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
  [![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
  [![Clerk](https://img.shields.io/badge/Clerk-6C47FF?style=for-the-badge&logo=clerk&logoColor=white)](https://clerk.com/)
  [![Discord](https://img.shields.io/badge/Discord_Bot-5865F2?style=for-the-badge&logo=discord&logoColor=white)](https://discord.com/)

</div>

---

## 🌌 Overview

**Anti Tradehub** is a premium, high-performance digital marketplace and automated Discord sales ecosystem. Built with a brutalist, cyberpunk-inspired **"Premium-Glass"** design system, it provides a seamless shopping experience for premium digital assets—ranging from gaming accounts and software licenses to social media boosts and custom domains.

The ecosystem integrates a **Next.js web application** with a **Discord sales bot**, sharing a single Supabase backend. When products or categories are updated in the web admin panel, the Discord server synchronizes instantly, modifying text channels, permissions, out-of-stock styles, and purchase embeds automatically.

---

## ⚡ Flagship Features

### 🛒 1. Real-Time Discord Store Synchronizer
* **Self-Healing Loop:** Running on a highly optimized, rate-limit-safe 15-second background polling cycle inside the Discord bot.
* **Auto-Generated Categories & Channels:** Categories and products configured on the website are automatically projected onto Discord (e.g. `⚡ STREAMING` category containing a `#netflix-premium` text channel).
* **Dynamic Premium Embeds:** Generates botanical-themed sales cards in product channels showing original/discounted prices, format details, customizable feature sets, and purchase actions.
* **Automated Stock Tracking:** 
  * If a product has **unlimited stock**, the embed remains active with a Lime Green accent and a functional **PURCHASE NOW (`🛒`)** button.
  * If a product has **limited stock**, the live inventory count updates in the Discord embed.
  * If stock hits **zero**, the embed dynamically swaps to a Crimson Red accent, marks the status as `OUT OF STOCK`, and disables the button.
* **Automatic Pruning:** Deleting a product or deactivating a category on the website triggers the immediate removal of corresponding Discord channels and categories.

### 🎨 2. Premium-Glass Design System
* **Stunning Brutalist Visuals:** TAILORED HSL-based neon accents (`#BAFF66`), pure dark modes (`#0a0a0a`), heavy backdrop blurs, and glassmorphic panels.
* **Micro-Animations:** Fluid CSS transitions, hover lifts, and glowing button shadows for state changes.
* **Responsive Layouts:** Premium presentation optimized for Ultra-wide desktops down to mobile screens.

### 🛡️ 3. Hardened Security & Auth
* **Discord SSO Integration:** Native authentication powered by Clerk strictly maps purchases, custom licenses, and accounts to real Discord profiles.
* **Supabase Row Level Security (RLS):** Database tables protected via PostgreSQL RLS policies, ensuring customers only see their personal orders and license manifests.

---

## 👁️‍🗨️ Ecosystem Architecture

```mermaid
graph TD
    A[Admin Dashboard / CMS] -- Create/Update/Delete --> B[(Supabase PostgreSQL Database)]
    C[Web Shop / Cart Checkout] -- Triggers Orders & RLS --> B
    D[Discord Bot Sync Service] -- Polls Database Changes --> B
    D -- Mirror Categories & Sync Embeds --> E[Discord Server Guild]
    E -- User clicks 'Purchase' --> F[Discord Purchase Ticket]
```

---

## 💻 Tech Stack

| Component | Technology | Description |
| :--- | :--- | :--- |
| **Web Frontend** | `Next.js 15 (App Router)` + `React 19` + `TypeScript` | Blazing-fast Server-Side Rendering, edge caching, and semantic SEO markup. |
| **Styling** | `Tailwind CSS v4` + CSS Variables | Cyberpunk branding, custom backdrop filters, and typography. |
| **Discord Bot** | `Discord.js v14` + `Node.js` + `Express` | Listens to commands, handles verification callbacks, and synchronizes channels. |
| **Database** | `Supabase (PostgreSQL)` | Real-time listeners, relational schema mapping, and RLS policies. |
| **Auth** | `Clerk SDK` | Implements Discord-only OAuth, session tokens, and route protection middleware. |
| **Hosting** | `Vercel` (Web) + `Koyeb` (Bot) | Native health check routes and Axios self-ping routines keep the serverless bot online 24/7. |

---

## 🚀 Getting Started

Follow these steps to initialize both the Next.js web application and the Discord bot.

### 📦 Prerequisites
* **Node.js** (v18 or higher)
* **npm** or **pnpm**
* Accounts for **Supabase**, **Clerk**, and **Discord Developer Portal**

---

### 🌐 1. Web Application Setup

1. **Clone the repository & enter the web workspace:**
   ```bash
   git clone https://github.com/your-username/anti-tradehub.git
   cd anti-tradehub
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   Create a `.env.local` in the web directory:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
   CLERK_SECRET_KEY=sk_test_...
   NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
   NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
   ```

4. **Initialize Database Schema:**
   Run the queries inside `supabase_migration.sql` in your Supabase SQL editor to scaffold the `categories`, `products`, `orders`, and `tokens` tables.

5. **Start Dev Server:**
   ```bash
   npm run dev
   ```

---

### 🤖 2. Discord Bot Setup

1. **Navigate to the bot directory:**
   ```bash
   cd ../bot
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Bot Environment Variables:**
   Create a `.env` in the bot directory:
   ```env
   DISCORD_TOKEN=your_bot_token
   CLIENT_ID=your_discord_application_id
   CLIENT_SECRET=your_discord_client_secret
   REDIRECT_URI=http://localhost:3000/callback
   GUILD_ID=your_discord_server_id
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_KEY=your-supabase-service-role-key
   PORT=3000
   ```

4. **Deploy Application Slash Commands:**
   ```bash
   node deploy-commands.js
   ```

5. **Start the Bot (with Nodemon auto-reload):**
   ```bash
   npm run dev
   ```

6. **Initialize Server Structure:**
   Inside your Discord server, type `/setup` as an Administrator. This automatically generates the role hierarchy, channels, and secure whitelists.

---

## ⚡ Koyeb & Vercel Deployment

### 1. Website (Vercel)
Deploying the website is straightforward with Vercel:
1. Connect your repository to Vercel.
2. Add your `.env` variables into the Vercel project configuration dashboard.
3. Vercel automatically detects the Next.js App Router and compiles the static pages, API routes, and styling tokens.

### 2. Discord Bot (Koyeb)
The Discord bot features a custom Koyeb integration to ensure 100% deployment success:
* **Health Check Endpoint:** The Express server includes a `GET /healthz` endpoint. When Koyeb launches the container, it queries this endpoint to confirm server health, avoiding deployment loop crashes.
* **Axios Keep-Alive Loop:** Inside `index.js`, the bot parses `process.env.REDIRECT_URI` or `process.env.BOT_PUBLIC_URL` and pings itself every 5 minutes (`300000ms`), preventing container idling on free host tiers.

---

<div align="center">
  <p>Built with 🖤 for the digital underground by the Anti Tradehub Team.</p>
</div>
