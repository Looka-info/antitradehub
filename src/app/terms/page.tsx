"use client";

import { Icon } from "@iconify/react";
import Link from "next/link";

export default function TermsPage() {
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
            <Icon icon="solar:document-text-bold" className="text-[#BAFF66]" /> Legal Center
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter uppercase mb-5 leading-none text-white">
            Terms of <span className="text-gradient-accent">Service</span>
          </h1>
          <p className="text-xl font-medium max-w-2xl text-zinc-500 leading-relaxed">
            The rules of our digital playground. Clear agreements, zero confusion.
          </p>
        </div>
      </section>

      {/* Content Container */}
      <div className="max-w-4xl mx-auto px-6 py-16">
        <div className="space-y-12">
          {/* Card 1: Agreement to Terms */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-[40px] p-8 md:p-12 relative overflow-hidden">
            <h2 className="text-2xl md:text-3xl font-black uppercase mb-6 flex items-center gap-4 text-white">
              <Icon icon="solar:hand-shake-bold-duotone" className="text-[#BAFF66] text-3xl shrink-0" />
              1. Agreement to Terms
            </h2>
            <div className="space-y-4 font-medium text-zinc-400 leading-relaxed text-base md:text-lg">
              <p>
                By accessing or using <strong className="text-white">Anti Tradehub</strong> (the &quot;Site&quot;), purchasing digital items, or configuring hosting products, you agree to be bound by these Terms of Service.
              </p>
              <p>
                If you do not agree to all of the terms and conditions stated here, you are strictly prohibited from using the Site and must cease all usage immediately. We reserve the right to modify these terms at any time. Changes take effect immediately upon posting to the Site.
              </p>
            </div>
          </div>

          {/* Card 2: User Accounts & Security */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-[40px] p-8 md:p-12 relative overflow-hidden">
            <h2 className="text-2xl md:text-3xl font-black uppercase mb-6 flex items-center gap-4 text-white">
              <Icon icon="solar:user-block-bold-duotone" className="text-[#BAFF66] text-3xl shrink-0" />
              2. User Accounts & Security
            </h2>
            <div className="space-y-4 font-medium text-zinc-400 leading-relaxed text-base">
              <p>
                To access specific features, catalog assets, or dashboards, you may be required to register an account. You agree to:
              </p>
              <ul className="space-y-3 pl-4 list-none">
                <li className="flex items-start gap-3">
                  <Icon icon="solar:alt-arrow-right-bold" className="text-[#BAFF66] mt-1 shrink-0 text-sm" />
                  <span>Provide accurate, current, and complete registration information.</span>
                </li>
                <li className="flex items-start gap-3">
                  <Icon icon="solar:alt-arrow-right-bold" className="text-[#BAFF66] mt-1 shrink-0 text-sm" />
                  <span>Maintain the security of your password and accept all risks of unauthorized access to your account.</span>
                </li>
                <li className="flex items-start gap-3">
                  <Icon icon="solar:alt-arrow-right-bold" className="text-[#BAFF66] mt-1 shrink-0 text-sm" />
                  <span>Promptly notify us if you discover or suspect any security breaches related to the Site or your credentials.</span>
                </li>
              </ul>
              <p className="pt-2">
                We reserve the right to suspend or terminate accounts that violate our conduct policies, engage in platform abuse, or execute malicious exploits.
              </p>
            </div>
          </div>

          {/* Card 3: Digital Asset Licenses */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-[40px] p-8 md:p-12 relative overflow-hidden">
            <h2 className="text-2xl md:text-3xl font-black uppercase mb-6 flex items-center gap-4 text-white">
              <Icon icon="solar:card-2-bold-duotone" className="text-[#BAFF66] text-3xl shrink-0" />
              3. Digital Asset Licenses & Usage
            </h2>
            <div className="space-y-4 font-medium text-zinc-400 leading-relaxed text-base">
              <p>
                All digital assets, license keys, and subscription credentials purchased through the platform are subject to the following rules:
              </p>
              <div className="grid md:grid-cols-2 gap-6 mt-4">
                <div className="p-5 bg-white/5 border border-white/5 rounded-2xl">
                  <h3 className="font-black uppercase text-xs text-[#BAFF66] mb-2 tracking-widest flex items-center gap-2">
                    <Icon icon="solar:shield-check-bold" /> Authorized Use
                  </h3>
                  <p className="text-sm">
                    Purchased credentials and hosting access keys are granted under a personal, non-transferable license unless explicitly stated otherwise in the product description.
                  </p>
                </div>
                <div className="p-5 bg-white/5 border border-white/5 rounded-2xl">
                  <h3 className="font-black uppercase text-xs text-red-400 mb-2 tracking-widest flex items-center gap-2">
                    <Icon icon="solar:shield-warning-bold" /> Prohibited Redistribution
                  </h3>
                  <p className="text-sm">
                    You may not resell, lease, sublicense, distribute, or share digital products or subscription access keys to any third party. Doing so results in immediate revocation of access without refund.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Card 4: Payments & Billing */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-[40px] p-8 md:p-12 relative overflow-hidden">
            <h2 className="text-2xl md:text-3xl font-black uppercase mb-6 flex items-center gap-4 text-white">
              <Icon icon="solar:wallet-money-bold-duotone" className="text-[#BAFF66] text-3xl shrink-0" />
              4. Payments & Billing
            </h2>
            <div className="space-y-4 font-medium text-zinc-400 leading-relaxed text-base">
              <p>
                You agree to pay all charges at the prices then in effect for your purchases. Payments will be billed through our secure external gateways (Stripe, PayPal, DodoPayments).
              </p>
              <p>
                We reserve the right to correct any errors or mistakes in pricing, even if we have already requested or received payment. We also reserve the right to refuse or cancel any order placed through the Site at our sole discretion.
              </p>
            </div>
          </div>

          {/* Card 5: Disclaimers & Limits of Liability */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-[40px] p-8 md:p-12 relative overflow-hidden">
            <h2 className="text-2xl md:text-3xl font-black uppercase mb-6 flex items-center gap-4 text-white">
              <Icon icon="solar:danger-bold-duotone" className="text-[#BAFF66] text-3xl shrink-0" />
              5. Disclaimers & Limits of Liability
            </h2>
            <div className="space-y-4 font-medium text-zinc-400 leading-relaxed text-base">
              <p>
                OUR SERVICES, ASSETS, AND HOUSING HOSTS ARE PROVIDED ON AN &quot;AS IS&quot; AND &quot;AS AVAILABLE&quot; BASIS. WE DISCLAIM ALL WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING WITHOUT LIMITATION WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, OR NON-INFRINGEMENT.
              </p>
              <p>
                IN NO EVENT WILL ANTI TRADEHUB, ITS DIRECTORS, OR ITS EMPLOYEES BE LIABLE FOR ANY INDIRECT, SPECIAL, INCIDENTAL, CONSEQUENTIAL, OR EXEMPLARY DAMAGES ARISING OUT OF OR IN ANY WAY RELATION TO THE USE OR INABILITY TO USE THE DIGITAL ASSETS OR SERVICES.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
