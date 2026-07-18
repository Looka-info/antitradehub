"use client";

import { Icon } from "@iconify/react";
import Link from "next/link";

export default function RefundsPage() {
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
            <Icon icon="solar:cash-back-bold" className="text-[#BAFF66]" /> Refund Policy
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter uppercase mb-5 leading-none text-white">
            Refund & <span className="text-gradient-accent">Returns</span>
          </h1>
          <p className="text-xl font-medium max-w-2xl text-zinc-500 leading-relaxed">
            Cancellation, return, and refund policies. Pure transparency on digital delivery.
          </p>
        </div>
      </section>

      {/* Content Container */}
      <div className="max-w-4xl mx-auto px-6 py-16">
        <div className="space-y-12">
          {/* Card 1: Nature of Digital Goods */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-[40px] p-8 md:p-12 relative overflow-hidden">
            <h2 className="text-2xl md:text-3xl font-black uppercase mb-6 flex items-center gap-4 text-white">
              <Icon icon="solar:info-square-bold-duotone" className="text-[#BAFF66] text-3xl shrink-0" />
              1. Nature of Digital Goods
            </h2>
            <div className="space-y-4 font-medium text-zinc-400 leading-relaxed text-base md:text-lg">
              <p>
                All products, license keys, and hosting subscription assets sold on <strong className="text-white">Anti Tradehub</strong> are digital assets. Because digital goods are delivered instantly via digital means (email, profile library, or direct copy) and cannot be physically &quot;returned,&quot; they are generally classified as non-returnable and non-refundable.
              </p>
              <p>
                By completing a purchase on the Site, you acknowledge and agree that your transaction is final, except as explicitly detailed in Section 2 below.
              </p>
            </div>
          </div>

          {/* Card 2: Refund Eligibility */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-[40px] p-8 md:p-12 relative overflow-hidden">
            <h2 className="text-2xl md:text-3xl font-black uppercase mb-6 flex items-center gap-4 text-white">
              <Icon icon="solar:shield-check-bold-duotone" className="text-[#BAFF66] text-3xl shrink-0" />
              2. Refund Eligibility Criteria
            </h2>
            <div className="space-y-4 font-medium text-zinc-400 leading-relaxed text-base">
              <p>
                We want to ensure a fair experience. We will issue a refund or a replacement under the following specific circumstances:
              </p>
              <ul className="space-y-3 pl-4 list-none">
                <li className="flex items-start gap-3">
                  <Icon icon="solar:check-circle-bold" className="text-[#BAFF66] mt-1 shrink-0 text-sm" />
                  <span><strong>Non-Delivery of Product:</strong> If you do not receive the download link or login credentials within 24 hours of a successful purchase due to a technical error.</span>
                </li>
                <li className="flex items-start gap-3">
                  <Icon icon="solar:check-circle-bold" className="text-[#BAFF66] mt-1 shrink-0 text-sm" />
                  <span><strong>Major Defect / Broken Files:</strong> If the digital file or license key is corrupted, non-functional, or does not match the product specifications, and our support team is unable to resolve the issue within 48 hours of you opening a support ticket.</span>
                </li>
              </ul>
              <p className="pt-2">
                All requests must be submitted within <strong className="text-white">7 days</strong> of the original purchase timestamp.
              </p>
            </div>
          </div>

          {/* Card 3: Ineligibility Scenarios */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-[40px] p-8 md:p-12 relative overflow-hidden">
            <h2 className="text-2xl md:text-3xl font-black uppercase mb-6 flex items-center gap-4 text-white">
              <Icon icon="solar:close-circle-bold-duotone" className="text-red-400 text-3xl shrink-0" />
              3. Ineligibility Scenarios
            </h2>
            <div className="space-y-4 font-medium text-zinc-400 leading-relaxed text-base">
              <p>
                Refunds will not be issued under the following circumstances (including but not limited to):
              </p>
              <ul className="space-y-3 pl-4 list-none">
                <li className="flex items-start gap-3">
                  <Icon icon="solar:close-circle-bold" className="text-red-400 mt-1 shrink-0 text-sm" />
                  <span>You changed your mind or no longer require the digital asset after downloading.</span>
                </li>
                <li className="flex items-start gap-3">
                  <Icon icon="solar:close-circle-bold" className="text-red-400 mt-1 shrink-0 text-sm" />
                  <span>You do not possess the required technical skills or software tools to use the digital asset as described on the product page.</span>
                </li>
                <li className="flex items-start gap-3">
                  <Icon icon="solar:close-circle-bold" className="text-red-400 mt-1 shrink-0 text-sm" />
                  <span>Your account with a third-party service provider (e.g. Netflix, Spotify, OpenAI) is banned due to your violation of their respective terms after delivery.</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Card 4: Subscription Cancellation */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-[40px] p-8 md:p-12 relative overflow-hidden">
            <h2 className="text-2xl md:text-3xl font-black uppercase mb-6 flex items-center gap-4 text-white">
              <Icon icon="solar:refresh-bold-duotone" className="text-[#BAFF66] text-3xl shrink-0" />
              4. Subscription & Billing Cancellations
            </h2>
            <div className="space-y-4 font-medium text-zinc-400 leading-relaxed text-base">
              <p>
                For recurring services (such as Anti Tradehub Hosting):
              </p>
              <ul className="space-y-3 pl-4 list-none">
                <li className="flex items-start gap-3">
                  <Icon icon="solar:alt-arrow-right-bold" className="text-[#BAFF66] mt-1 shrink-0 text-sm" />
                  <span>You may cancel your subscription at any time via your customer billing dashboard.</span>
                </li>
                <li className="flex items-start gap-3">
                  <Icon icon="solar:alt-arrow-right-bold" className="text-[#BAFF66] mt-1 shrink-0 text-sm" />
                  <span>Upon cancellation, you will retain access to the active hosting instance until the end of your current billing period. No partial or prorated refunds will be issued for unused mid-cycle time.</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Card 5: How to Request a Refund */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-[40px] p-8 md:p-12 relative overflow-hidden">
            <h2 className="text-2xl md:text-3xl font-black uppercase mb-6 flex items-center gap-4 text-white">
              <Icon icon="solar:letter-bold-duotone" className="text-[#BAFF66] text-3xl shrink-0" />
              5. How to Initiate a Request
            </h2>
            <div className="space-y-4 font-medium text-zinc-400 leading-relaxed text-base">
              <p>
                To request a refund or open a cancellation review:
              </p>
              <ol className="space-y-3 pl-4 list-decimal">
                <li>
                  Go to our <Link href="/support" className="text-[#BAFF66] hover:underline font-bold">Support Page</Link> and open a new ticket.
                </li>
                <li>
                  Select the appropriate subject, provide your <strong className="text-white">Order ID</strong> (e.g., ORD-12345), and detail the technical issue or reason for the request.
                </li>
                <li>
                  Our support agents will review the ticket, run diagnostics, and respond within 2 hours. If approved, refunds are processed immediately back to the original payment method, taking 5-10 business days to appear on your bank statement.
                </li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
