"use client";

import { Icon } from "@iconify/react";
import Link from "next/link";

export default function OwnershipPage() {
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
            <Icon icon="solar:crown-bold" className="text-[#BAFF66]" /> Legal Center
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter uppercase mb-5 leading-none text-white">
            Ownership <span className="text-gradient-accent">Statement</span>
          </h1>
          <p className="text-xl font-medium max-w-2xl text-zinc-500 leading-relaxed">
            Intellectual property boundaries, trademarks disclaimers, and takedown procedures.
          </p>
        </div>
      </section>

      {/* Content Container */}
      <div className="max-w-4xl mx-auto px-6 py-16">
        <div className="space-y-12">
          {/* Card 1: Anti Tradehub IP */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-[40px] p-8 md:p-12 relative overflow-hidden">
            <h2 className="text-2xl md:text-3xl font-black uppercase mb-6 flex items-center gap-4 text-white">
              <Icon icon="solar:pen-2-bold-duotone" className="text-[#BAFF66] text-3xl shrink-0" />
              1. Platform Intellectual Property
            </h2>
            <div className="space-y-4 font-medium text-zinc-400 leading-relaxed text-base md:text-lg">
              <p>
                The name <strong className="text-white">Anti Tradehub</strong>, its brand marks, custom logos, visual interfaces, website designs, code files, layout styles, and graphics are the exclusive intellectual property of Anti Tradehub.
              </p>
              <p>
                No part of this platform, website styling, or custom assets may be copied, reproduced, reverse-engineered, or cloned for public use, sale, or distribution without our direct prior written authorization.
              </p>
            </div>
          </div>

          {/* Card 2: Affiliation Disclaimer */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-[40px] p-8 md:p-12 relative overflow-hidden">
            <h2 className="text-2xl md:text-3xl font-black uppercase mb-6 flex items-center gap-4 text-white">
              <Icon icon="solar:shield-warning-bold-duotone" className="text-[#BAFF66] text-3xl shrink-0" />
              2. Disclaimer of Affiliation
            </h2>
            <div className="space-y-4 font-medium text-zinc-400 leading-relaxed text-base">
              <p>
                Anti Tradehub is an independent secondary service provider and digital assets marketplace. We facilitate subscription access, credentials management, hosting instances, and digital goods for our clients.
              </p>
              <div className="p-5 bg-white/5 border border-white/5 rounded-2xl border-l-4 border-l-[#BAFF66] mt-4">
                <p className="text-sm italic">
                  &quot;All third-party brand names, product logos, and service trademarks displayed on this site (including but not limited to Netflix, Spotify, Disney+, YouTube, ChatGPT, Midjourney, Xbox, and PlayStation) are the properties of their respective owners. Anti Tradehub is not officially affiliated, associated, authorized, endorsed by, or in any way officially connected with these companies or any of their subsidiaries.&quot;
                </p>
              </div>
            </div>
          </div>

          {/* Card 3: Third Party Trademarks */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-[40px] p-8 md:p-12 relative overflow-hidden">
            <h2 className="text-2xl md:text-3xl font-black uppercase mb-6 flex items-center gap-4 text-white">
              <Icon icon="solar:tag-bold-duotone" className="text-[#BAFF66] text-3xl shrink-0" />
              3. Trademark Disclaimers
            </h2>
            <div className="space-y-4 font-medium text-zinc-400 leading-relaxed text-base">
              <p>
                The use of third-party brand names or trademarked logos on our product pages is strictly for identification and descriptive purposes. It does not indicate sponsorship or endorsement of our marketplace services by the trademark owners.
              </p>
              <p>
                Any references to subscription levels, premium licenses, or active periods are descriptions of features obtained through legally acquired packages and credentials, reallocated or facilitated according to secondary market practices and hosting instances.
              </p>
            </div>
          </div>

          {/* Card 4: DMCA Takedown Procedure */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-[40px] p-8 md:p-12 relative overflow-hidden">
            <h2 className="text-2xl md:text-3xl font-black uppercase mb-6 flex items-center gap-4 text-white">
              <Icon icon="solar:letter-bold-duotone" className="text-[#BAFF66] text-3xl shrink-0" />
              4. DMCA & Copyright Takedown
            </h2>
            <div className="space-y-4 font-medium text-zinc-400 leading-relaxed text-base">
              <p>
                We respect intellectual property rights. If you believe that any digital assets or content hosted on our platform infringes upon your copyright, you may submit a formal takedown request.
              </p>
              <p>
                Your notice must include:
              </p>
              <ul className="space-y-3 pl-4 list-none">
                <li className="flex items-start gap-3">
                  <Icon icon="solar:check-circle-bold" className="text-[#BAFF66] mt-1 shrink-0 text-sm" />
                  <span>A physical or electronic signature of the copyright owner or authorized representative.</span>
                </li>
                <li className="flex items-start gap-3">
                  <Icon icon="solar:check-circle-bold" className="text-[#BAFF66] mt-1 shrink-0 text-sm" />
                  <span>Identification of the copyrighted work claimed to have been infringed, including links to the active products.</span>
                </li>
                <li className="flex items-start gap-3">
                  <Icon icon="solar:check-circle-bold" className="text-[#BAFF66] mt-1 shrink-0 text-sm" />
                  <span>Contact information (email address and phone number) so we can reach you.</span>
                </li>
              </ul>
              <p className="pt-4">
                Please transmit DMCA notices directly to our legal contact point: <Link href="mailto:dmca@chaos.com" className="text-[#BAFF66] hover:underline font-bold">dmca@chaos.com</Link>. Upon verification, infringing items will be removed from our catalog within 24 hours.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
