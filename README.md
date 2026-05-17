<div align="center">
  <img src="https://images.unsplash.com/photo-1614064641913-6d11f0a20e2a?w=1200&q=80" alt="Anti Tradehub Banner" style="border-radius: 15px; width: 100%; max-height: 400px; object-fit: cover;" />

  <br />
  <br />

  <h1>⚡ ANTI TRADEHUB</h1>
  <p><b>Premium Digital Marketplace • Next-Gen E-Commerce</b></p>
  
  <p>
    <a href="#features">Features</a> •
    <a href="#tech-stack">Tech Stack</a> •
    <a href="#getting-started">Getting Started</a> •
    <a href="#architecture">Architecture</a>
  </p>

  <br />

  ![Next.js](https://img.shields.io/badge/Next.js-16.2.4-black?style=for-the-badge&logo=next.js)
  ![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
  ![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
  ![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
  ![Clerk](https://img.shields.io/badge/Clerk-6C47FF?style=for-the-badge&logo=clerk&logoColor=white)
  ![Stripe](https://img.shields.io/badge/Stripe-626CD9?style=for-the-badge&logo=Stripe&logoColor=white)

</div>

---

## 🌌 Overview

**Anti Tradehub** is a state-of-the-art, high-performance digital marketplace. Built from the ground up with a brutalist, cyberpunk-inspired "Premium-Glass" design system, it provides a seamless shopping experience for premium digital assets ranging from gaming accounts and software licenses to AI tools and Discord Nitro.

The platform boasts a robust Admin CMS, real-time currency conversions, and secure Discord-exclusive authentication, all powered by a cutting-edge serverless architecture.

---

## ✨ Key Features

- **🎮 Discord-Only Authentication:** Hardened auth flow leveraging Clerk to strictly enforce Discord SSO, mapping user libraries to their Discord accounts.
- **💱 Real-Time Global Currency Switcher:** Native integration of a global cart store that dynamically converts prices between base USD and local currencies (e.g., PKR, EUR, GBP) using fixed or live exchange rates.
- **🛠️ Powerful Admin CMS:** A beautifully structured dashboard for administrators to securely manage categories, edit product details, track original pricing for sales, and attach image URLs instantly.
- **💳 Frictionless Checkout:** Fully integrated Stripe payment gateways for instant, secure transactions with dynamic webhooks.
- **🎨 Premium-Glass Design System:** Custom tailored styling combining deep blacks (`#0a0a0a`), vibrant neon accents (`#BAFF66`), and backdrop blurs to achieve a high-end, immersive UI.
- **⚡ Next.js 16 App Router:** Server-Side Rendering (SSR) and Edge API routes ensuring blistering fast performance and strict SEO compliance.

---

## 💻 Tech Stack

| Category         | Technology                                                                                                    |
| ---------------- | ------------------------------------------------------------------------------------------------------------- |
| **Frontend**     | [Next.js (App Router)](https://nextjs.org/) + [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) |
| **Styling**      | [Tailwind CSS v4](https://tailwindcss.com/) + Custom CSS Glassmorphism + [Lucide Icons](https://lucide.dev/)    |
| **Backend/DB**   | [Supabase](https://supabase.com/) (PostgreSQL + Storage + RLS Policies)                                       |
| **Auth**         | [Clerk SDK (v7)](https://clerk.com/) (OAuth Discord Strategy)                                                 |
| **Payments**     | [Stripe API](https://stripe.com/)                                                                             |
| **State**        | [Zustand](https://zustand-demo.pmnd.rs/) (Client-side Cart & Currency Management)                             |

---

## 📸 Platform Sneak Peek

<div align="center">
  <img src="https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&q=80" alt="Dashboard Preview" width="48%" style="border-radius: 10px;" />
  <img src="https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=800&q=80" alt="Products Preview" width="48%" style="border-radius: 10px;" />
</div>

> *Note: Preview images are thematic representations of the platform's cyberpunk aesthetic.*

---

## 🚀 Getting Started

Follow these instructions to set up the project locally for development.

### Prerequisites
- **Node.js** (v18 or higher)
- **npm**, **yarn**, or **pnpm**
- Accounts for **Supabase**, **Stripe**, and **Clerk**

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/anti-tradehub.git
   cd anti-tradehub
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment Setup:**
   Create a `.env` file in the root of your project and populate it with your API keys:
   ```env
   # Supabase
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

   # Clerk (Authentication)
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
   CLERK_SECRET_KEY=your_clerk_secret_key

   # Stripe (Payments)
   STRIPE_SECRET_KEY=your_stripe_secret_key
   STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
   ```

4. **Database Seeding:**
   Copy the contents of `insert_new_products.sql` into your Supabase SQL editor and execute it to instantly populate your marketplace with categories and products.

5. **Start the Development Server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🛡️ Security & Architecture

- **Row Level Security (RLS):** Supabase strictly protects user orders, items, and platform inventory via database-level policies.
- **Webhooks:** Stripe transaction events are verified and captured securely via edge API routes.
- **Middleware:** Next.js Middleware in `src/proxy.ts` strictly protects administrative routes (`/admin/*`) and enforces authentication state globally via Clerk.

---

<div align="center">
  <p>Built with 🖤 for the digital underground.</p>
</div>
