"use client";

import { Icon } from "@iconify/react";
import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";

export default function SupportPage() {
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    subject: "",
    orderId: "",
    issue: ""
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const supabase = createClient();
      // Simulate network delay
      await new Promise((r) => setTimeout(r, 1200));

      const { error } = await supabase.from("support_tickets").insert([
        {
          subject: formData.subject,
          order_id: formData.orderId,
          issue: formData.issue,
          status: "open",
        },
      ]);

      if (error) {
        console.warn("DB offline or table missing. Continuing for demo.", error);
      }

      toast.success("Support ticket dispatched!");
      setSubmitted(true);
      setFormData({ subject: "", orderId: "", issue: "" });
    } catch (err) {
      toast.error("Failed to send ticket.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-20 pt-24">
      {/* Header */}
      <section className="py-20 bg-[#0a0a0a] border-b border-white/10 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern pointer-events-none" />
        <div
          className="absolute top-0 right-0 w-[500px] h-[500px] pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(186,255,102,0.2) 0%, transparent 70%)" }}
        />
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="section-badge mb-5">
            <Icon icon="solar:shield-check-bold" /> Support Center
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter uppercase mb-5 leading-none text-white">
            Chaos <span className="text-gradient-accent">Control</span>
          </h1>
          <p className="text-xl font-medium max-w-2xl text-zinc-500 leading-relaxed">
            Broken assets? Questionable licenses? We&apos;re here to fix the mess.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid lg:grid-cols-2 gap-10">
          {/* Ticket Form */}
          <div className="bg-[#0a0a0a] border border-white/10 rounded-[40px] p-8 md:p-12 relative overflow-hidden hover:border-[#BAFF66] hover:shadow-[0_8px_40px_rgba(186,255,102,0.12)] transition-all">
            <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
              <Icon icon="solar:ticket-bold" className="text-[120px] text-white" />
            </div>

            <h2 className="text-3xl font-black uppercase mb-2 flex items-center gap-4 relative z-10 text-white">
              <Icon icon="solar:ticket-bold-duotone" className="text-[#BAFF66] text-4xl" />
              Open a Ticket
            </h2>

            <div className="section-badge mb-8 mt-3 relative z-10">
              <div className="w-2 h-2 bg-[#0a0a0a]/5 rounded-full animate-pulse" />
              Avg. response: 2 hours
            </div>

            {submitted ? (
              <div className="text-center py-12 relative z-10">
                <div className="w-24 h-24 bg-[#BAFF66] rounded-full flex items-center justify-center mx-auto mb-8">
                  <Icon icon="solar:check-circle-bold" className="text-5xl text-white" />
                </div>
                <h3 className="text-3xl font-black uppercase mb-4 text-white">Ticket Dispatched!</h3>
                <p className="text-lg font-medium text-zinc-500 max-w-md mx-auto">
                  Our agents are on it. Expect a response within 24 hours.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="mt-10 bg-[#0a0a0a]/5 border border-white/10 text-white px-10 py-4 rounded-2xl font-black uppercase hover:bg-[#0a0a0a]/5 hover:text-white transition-all"
                >
                  Send another
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
                <div className="group">
                  <label className="block text-xs font-black uppercase mb-2 text-zinc-400 tracking-widest group-focus-within:text-white transition-colors">
                    Subject
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="e.g., Download link expired"
                    className="w-full bg-[#0a0a0a]/5 border border-white/10 px-5 py-4 rounded-2xl font-medium text-white focus:outline-none focus:border-[#BAFF66] focus:bg-[#0a0a0a] transition-all placeholder:text-zinc-400"
                  />
                </div>
                
                <div className="group">
                  <label className="block text-xs font-black uppercase mb-2 text-zinc-400 tracking-widest group-focus-within:text-white transition-colors">
                    Order ID (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.orderId}
                    onChange={(e) => setFormData({ ...formData, orderId: e.target.value })}
                    placeholder="e.g., ORD-12345"
                    className="w-full bg-[#0a0a0a]/5 border border-white/10 px-5 py-4 rounded-2xl font-medium text-white focus:outline-none focus:border-[#BAFF66] focus:bg-[#0a0a0a] transition-all placeholder:text-zinc-400"
                  />
                </div>

                <div className="group">
                  <label className="block text-xs font-black uppercase mb-2 text-zinc-400 tracking-widest group-focus-within:text-white transition-colors">
                    The Issue
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={formData.issue}
                    onChange={(e) => setFormData({ ...formData, issue: e.target.value })}
                    placeholder="Describe the chaos in detail..."
                    className="w-full bg-[#0a0a0a]/5 border border-white/10 px-5 py-4 rounded-2xl font-medium text-white focus:outline-none focus:border-[#BAFF66] focus:bg-[#0a0a0a] transition-all resize-none placeholder:text-zinc-400"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-[#0a0a0a]/5 text-white py-5 rounded-2xl font-black text-lg uppercase hover:bg-[#BAFF66] hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <Icon icon="solar:spinner-bold" className="animate-spin text-xl" />
                      Transmitting...
                    </>
                  ) : (
                    "Blast it to Support →"
                  )}
                </button>
              </form>
            )}
          </div>

          {/* Right column */}
          <div className="space-y-6">
            {/* Live Chat */}
            <div className="bg-[#0a0a0a]/5 text-white rounded-[40px] p-8 md:p-12 relative overflow-hidden group">
              <div
                className="absolute inset-0 pointer-events-none"
                style={{ background: "radial-gradient(circle at 80% 0%, rgba(186,255,102,0.12) 0%, transparent 60%)" }}
              />
              <div className="relative z-10">
                <h2 className="text-3xl font-black uppercase mb-4 flex items-center gap-4">
                  <Icon icon="solar:chat-round-dots-bold" className="text-[#BAFF66] text-4xl" />
                  Live Chat
                </h2>
                <p className="text-lg font-medium mb-8 text-zinc-400">
                  Real-time human help. No bots, just pure chaotic support.
                </p>
                <div className="flex items-center gap-4 mb-8">
                  <div className="flex -space-x-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="w-12 h-12 rounded-full border-2 border-black bg-zinc-800 overflow-hidden">
                        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i + 15}`} alt="Agent" className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                  <span className="font-black uppercase text-xs text-[#BAFF66] tracking-widest">3 Agents Online</span>
                </div>
                <button className="bg-[#BAFF66] text-black px-10 py-4 rounded-2xl font-black text-lg uppercase hover:bg-[#0a0a0a] transition-all">
                  Start Chatting
                </button>
              </div>
              <Icon icon="solar:bolt-bold-duotone" className="absolute -bottom-10 -right-10 text-[180px] text-[#BAFF66]/5 -rotate-12 pointer-events-none group-hover:rotate-0 transition-transform duration-700" />
            </div>

            {/* Contact methods */}
            <div className="bg-[#0a0a0a] border border-white/10 rounded-[40px] p-8">
              <h3 className="text-xl font-black uppercase mb-6 text-white">Other Outposts</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  { icon: "solar:letter-bold", label: "Email", value: "support@chaos.com", href: "mailto:support@chaos.com" },
                  { icon: "ic:baseline-discord", label: "Discord", value: "Join the Lab", href: "#" },
                ].map((c) => (
                  <a
                    key={c.label}
                    href={c.href}
                    className="flex items-center gap-4 p-4 bg-[#0a0a0a]/5 border border-white/10 rounded-2xl hover:border-[#BAFF66] hover:bg-[#BAFF66]/5 transition-all group"
                  >
                    <div className="w-11 h-11 bg-[#0a0a0a] rounded-xl flex items-center justify-center border border-white/10 group-hover:border-[#BAFF66] transition-colors">
                      <Icon icon={c.icon} className="text-xl text-zinc-400 group-hover:text-[#BAFF66]" />
                    </div>
                    <div>
                      <div className="font-black uppercase text-[9px] text-zinc-400 tracking-widest">{c.label}</div>
                      <div className="font-bold text-sm text-white">{c.value}</div>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            {/* FAQ */}
            <div className="bg-[#0a0a0a] border border-white/10 rounded-[40px] p-8">
              <h3 className="text-xl font-black uppercase mb-6 text-white">Quick Fixes</h3>
              <div className="space-y-4">
                {[
                  { q: "Where is my download link?", a: "Check your email or visit your Library page. Download links are also available in your dashboard under 'My Library'." },
                  { q: "Can I get a refund?", a: "Digital goods are non-refundable once delivered. If there's a technical issue, contact support and we'll help resolve it." },
                  { q: "How do I upgrade my license?", a: "Head to the product page, select a higher license tier, and purchase. Your existing license will be upgraded automatically." },
                ].map((item, i) => (
                  <details key={i} className="group border-b border-white/10 pb-4 cursor-pointer last:border-0">
                    <summary className="flex items-center justify-between font-black uppercase text-sm tracking-tight list-none text-zinc-400 group-hover:text-white transition-colors">
                      {item.q}
                      <Icon icon="solar:alt-arrow-down-bold" className="group-open:rotate-180 transition-transform text-[#BAFF66]" />
                    </summary>
                    <p className="mt-3 font-medium text-zinc-500 text-sm leading-relaxed">{item.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
