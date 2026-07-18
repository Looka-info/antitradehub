"use client";

import { Icon } from "@iconify/react";
import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div className="bg-[#050505] min-h-screen pb-20 pt-20">
      {/* Header */}
      <section className="pt-6 pb-12 bg-transparent border-b border-white/10 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern pointer-events-none" />
        <div
          className="absolute top-0 right-0 w-[500px] h-[500px] pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(186,255,102,0.2) 0%, transparent 70%)" }}
        />
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs font-black uppercase text-zinc-300 mb-5">
            <Icon icon="solar:shield-keyhole-bold" className="text-[#BAFF66]" /> Legal Center
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter uppercase mb-5 leading-none text-white">
            Privacy <span className="text-gradient-accent">Policy</span>
          </h1>
          <p className="text-xl font-medium max-w-2xl text-zinc-500 leading-relaxed">
            How we secure, process, and respect your data. No corporate bloat, just transparent rules.
          </p>
        </div>
      </section>

      {/* Content Container */}
      <div className="max-w-4xl mx-auto px-6 py-16">
        <div className="space-y-12">
          {/* Card 1: Introduction */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-[40px] p-8 md:p-12 relative overflow-hidden">
            <h2 className="text-2xl md:text-3xl font-black uppercase mb-6 flex items-center gap-4 text-white">
              <Icon icon="solar:info-square-bold-duotone" className="text-[#BAFF66] text-3xl shrink-0" />
              1. Introduction
            </h2>
            <div className="space-y-4 font-medium text-zinc-400 leading-relaxed text-base md:text-lg">
              <p>
                Welcome to <strong className="text-white">Anti Tradehub</strong>. We value your privacy and are committed to protecting your personal data. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website, register an account, or purchase digital subscription products and hosting services.
              </p>
              <p>
                By accessing or using our services, you consent to the data practices described in this policy. If you do not agree with any terms in this Privacy Policy, please discontinue the use of our services immediately.
              </p>
            </div>
          </div>

          {/* Card 2: Information We Collect */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-[40px] p-8 md:p-12 relative overflow-hidden">
            <h2 className="text-2xl md:text-3xl font-black uppercase mb-6 flex items-center gap-4 text-white">
              <Icon icon="solar:database-bold-duotone" className="text-[#BAFF66] text-3xl shrink-0" />
              2. Information We Collect
            </h2>
            <div className="space-y-6 font-medium text-zinc-400 leading-relaxed text-base">
              <p className="text-lg text-zinc-300 font-bold">
                We collect personal information that you voluntarily provide to us when you register on our platform, express interest in our services, or perform purchases. This includes:
              </p>
              
              <div className="grid md:grid-cols-2 gap-6 mt-4">
                <div className="p-5 bg-white/5 border border-white/5 rounded-2xl">
                  <h3 className="font-black uppercase text-xs text-[#BAFF66] mb-2 tracking-widest flex items-center gap-2">
                    <Icon icon="solar:user-bold" /> Account & Profile Info
                  </h3>
                  <p className="text-sm">
                    Your username, email address, profile picture (avatar), and account authentication credentials managed via our secure providers.
                  </p>
                </div>
                <div className="p-5 bg-white/5 border border-white/5 rounded-2xl">
                  <h3 className="font-black uppercase text-xs text-[#BAFF66] mb-2 tracking-widest flex items-center gap-2">
                    <Icon icon="solar:card-2-bold" /> Payment Data
                  </h3>
                  <p className="text-sm">
                    We collect data necessary to process payments, such as your payment instrument details. All transactions are securely processed through our partners (e.g., Stripe, PayPal, DodoPayments). We do not store credit card details on our servers.
                  </p>
                </div>
                <div className="p-5 bg-white/5 border border-white/5 rounded-2xl">
                  <h3 className="font-black uppercase text-xs text-[#BAFF66] mb-2 tracking-widest flex items-center gap-2">
                    <Icon icon="solar:chat-round-dots-bold" /> Interaction Data
                  </h3>
                  <p className="text-sm">
                    Content from your support tickets, customer feedback, and live chat logs used to resolve technical or delivery issues.
                  </p>
                </div>
                <div className="p-5 bg-white/5 border border-white/5 rounded-2xl">
                  <h3 className="font-black uppercase text-xs text-[#BAFF66] mb-2 tracking-widest flex items-center gap-2">
                    <Icon icon="solar:devices-bold" /> Technical Device Data
                  </h3>
                  <p className="text-sm">
                    IP addresses, browser details, operating systems, and device identifiers collected automatically for analytical, logging, and security purposes.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: How We Use Your Info */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-[40px] p-8 md:p-12 relative overflow-hidden">
            <h2 className="text-2xl md:text-3xl font-black uppercase mb-6 flex items-center gap-4 text-white">
              <Icon icon="solar:checklist-minimalistic-bold-duotone" className="text-[#BAFF66] text-3xl shrink-0" />
              3. How We Use Your Information
            </h2>
            <div className="space-y-4 font-medium text-zinc-400 leading-relaxed text-base">
              <p>
                We use the personal information collected via our platform for a variety of business purposes described below:
              </p>
              <ul className="space-y-3 pl-4 list-none">
                <li className="flex items-start gap-3">
                  <Icon icon="solar:check-circle-bold" className="text-[#BAFF66] mt-1 shrink-0 text-sm" />
                  <span><strong>To facilitate account creation and logon:</strong> Using authentication partners like Clerk or Supabase to manage secure login.</span>
                </li>
                <li className="flex items-start gap-3">
                  <Icon icon="solar:check-circle-bold" className="text-[#BAFF66] mt-1 shrink-0 text-sm" />
                  <span><strong>To fulfill and manage orders:</strong> To manage purchases, subscriptions, license key delivery, and payments made through the services.</span>
                </li>
                <li className="flex items-start gap-3">
                  <Icon icon="solar:check-circle-bold" className="text-[#BAFF66] mt-1 shrink-0 text-sm" />
                  <span><strong>To send administrative information:</strong> Updating you on new product versions, support status, changes to terms, and security notices.</span>
                </li>
                <li className="flex items-start gap-3">
                  <Icon icon="solar:check-circle-bold" className="text-[#BAFF66] mt-1 shrink-0 text-sm" />
                  <span><strong>To protect our Services:</strong> Keeping our application safe and secure (for example, fraud monitoring, rate limiting, and exploit prevention).</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Card 4: Data Protection & Sharing */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-[40px] p-8 md:p-12 relative overflow-hidden">
            <h2 className="text-2xl md:text-3xl font-black uppercase mb-6 flex items-center gap-4 text-white">
              <Icon icon="solar:share-circle-bold-duotone" className="text-[#BAFF66] text-3xl shrink-0" />
              4. Data Protection & Sharing
            </h2>
            <div className="space-y-4 font-medium text-zinc-400 leading-relaxed text-base">
              <p>
                We do not sell, rent, or trade your personal information. We only share information with your consent, to comply with laws, to provide you with services, or to protect rights. We share data with the following trusted third-party providers:
              </p>
              <div className="space-y-3">
                <div className="flex items-center gap-4 p-3 bg-white/5 rounded-xl border border-white/5">
                  <Icon icon="solar:shield-check-bold" className="text-[#BAFF66] text-2xl shrink-0" />
                  <div>
                    <h4 className="font-bold text-white text-sm">Supabase & Clerk</h4>
                    <p className="text-xs text-zinc-500">Database storage, cloud infrastructure, and user authentication management.</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-3 bg-white/5 rounded-xl border border-white/5">
                  <Icon icon="solar:card-search-bold" className="text-[#BAFF66] text-2xl shrink-0" />
                  <div>
                    <h4 className="font-bold text-white text-sm">Stripe, PayPal & DodoPayments</h4>
                    <p className="text-xs text-zinc-500">Processing secure, encrypted debit/credit card and wallet transactions.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Card 5: Your Rights */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-[40px] p-8 md:p-12 relative overflow-hidden">
            <h2 className="text-2xl md:text-3xl font-black uppercase mb-6 flex items-center gap-4 text-white">
              <Icon icon="solar:key-minimalistic-bold-duotone" className="text-[#BAFF66] text-3xl shrink-0" />
              5. Your Rights
            </h2>
            <div className="space-y-4 font-medium text-zinc-400 leading-relaxed text-base">
              <p>
                Depending on your location (such as GDPR or CCPA jurisdictions), you have specific rights regarding your personal data. These include:
              </p>
              <ul className="space-y-3 pl-4 list-none">
                <li className="flex items-start gap-3">
                  <Icon icon="solar:alt-arrow-right-bold" className="text-[#BAFF66] mt-1 shrink-0 text-sm" />
                  <span>The right to request access to and receive a copy of your personal data.</span>
                </li>
                <li className="flex items-start gap-3">
                  <Icon icon="solar:alt-arrow-right-bold" className="text-[#BAFF66] mt-1 shrink-0 text-sm" />
                  <span>The right to request correction or rectification of incomplete or inaccurate data.</span>
                </li>
                <li className="flex items-start gap-3">
                  <Icon icon="solar:alt-arrow-right-bold" className="text-[#BAFF66] mt-1 shrink-0 text-sm" />
                  <span>The right to request deletion of your personal data (subject to compliance obligations).</span>
                </li>
              </ul>
              <p className="pt-4">
                To exercise any of these rights, please open a support request or email us directly at <Link href="mailto:support@chaos.com" className="text-[#BAFF66] hover:underline">support@chaos.com</Link>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
