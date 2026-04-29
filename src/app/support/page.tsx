"use client";

import { Icon } from "@iconify/react";
import { useState } from "react";

export default function SupportPage() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    // In a real app, you'd send this to an API
  };

  return (
    <div className="bg-[#f3f4f6] min-h-screen">
      {/* Header */}
      <section className="bg-white border-b-4 border-black py-20">
        <div className="max-w-7xl mx-auto px-6">
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter uppercase mb-6">
            Chaos <span className="text-[#B9FF66]" style={{ ["WebkitTextStroke" as any]: "2px black" }}>Control</span>
          </h1>
          <p className="text-2xl font-bold max-w-2xl text-zinc-600 uppercase">
            Broken assets? Questionable licenses? We're here to fix the mess.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-6 py-20">
        <div className="grid lg:grid-cols-2 gap-12">
          {/* Ticket System */}
          <div className="bg-white border-4 border-black rounded-[40px] p-8 md:p-12 brutalist-shadow relative overflow-hidden">
            <h2 className="text-4xl font-black uppercase mb-8 flex items-center gap-4">
              <Icon icon="solar:ticket-bold-duotone" className="text-[#B9FF66] text-5xl" />
              Open a Ticket
            </h2>
            <div className="inline-flex items-center gap-2 bg-[#B9FF66] px-3 py-1.5 rounded-full text-xs font-black uppercase mb-6">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              Avg. response: 2 hours
            </div>

            {submitted ? (
              <div className="text-center py-12">
                <Icon icon="solar:check-circle-bold-duotone" className="text-7xl text-[#B9FF66] mx-auto mb-6" />
                <h3 className="text-3xl font-black uppercase mb-4">Ticket Dispatched!</h3>
                <p className="text-lg font-bold text-zinc-600">
                  Our agents are on it. Expect a response in your inbox within 24 chaotic hours.
                </p>
                <button 
                  onClick={() => setSubmitted(false)}
                  className="mt-8 bg-black text-[#B9FF66] px-8 py-3 rounded-xl font-black uppercase border-4 border-black brutalist-shadow hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all"
                >
                  Send another
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-black uppercase mb-2">Subject</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g., Download link expired"
                    className="w-full bg-[#f3f4f6] border-4 border-black px-6 py-4 rounded-2xl font-black text-lg focus:outline-none focus:ring-4 focus:ring-[#B9FF66] transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-black uppercase mb-2">Order ID (Optional)</label>
                  <input 
                    type="text" 
                    placeholder="e.g., ORD-12345"
                    className="w-full bg-[#f3f4f6] border-4 border-black px-6 py-4 rounded-2xl font-black text-lg focus:outline-none focus:ring-4 focus:ring-[#B9FF66] transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-black uppercase mb-2">The Issue</label>
                  <textarea 
                    required
                    rows={5}
                    placeholder="Describe the chaos in detail..."
                    className="w-full bg-[#f3f4f6] border-4 border-black px-6 py-4 rounded-2xl font-black text-lg focus:outline-none focus:ring-4 focus:ring-[#B9FF66] transition-all resize-none"
                  ></textarea>
                </div>
                <button 
                  type="submit"
                  className="w-full bg-black text-[#B9FF66] py-6 rounded-3xl font-black text-xl uppercase border-4 border-black brutalist-shadow hover:translate-x-2 hover:translate-y-2 hover:shadow-none transition-all"
                >
                  Blast it to Support
                </button>
              </form>
            )}
          </div>

          {/* Quick Contact & Chat */}
          <div className="space-y-8">
            {/* Live Chat Card */}
            <div className="bg-[#B9FF66] border-4 border-black rounded-[40px] p-8 md:p-12 brutalist-shadow relative overflow-hidden group">
              <div className="relative z-10">
                <h2 className="text-4xl font-black uppercase mb-4 flex items-center gap-4">
                  <Icon icon="solar:chat-round-dots-bold" className="text-black text-5xl" />
                  Live Chat
                </h2>
                <p className="text-xl font-bold mb-8 text-black/70">
                  Real-time human intervention. No bots, just pure chaotic help.
                </p>
                <div className="flex items-center gap-4 mb-8">
                  <div className="flex -space-x-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="w-12 h-12 rounded-full border-4 border-black bg-white overflow-hidden">
                        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i + 10}`} alt="Agent" />
                      </div>
                    ))}
                  </div>
                  <span className="font-black uppercase text-sm tracking-tighter">
                    3 Agents Online
                  </span>
                </div>
                <button className="bg-black text-[#B9FF66] px-10 py-5 rounded-3xl font-black text-xl uppercase border-4 border-black brutalist-shadow hover:translate-x-2 hover:translate-y-2 hover:shadow-none transition-all">
                  Start Chatting
                </button>
              </div>
              <Icon icon="solar:bolt-bold-duotone" className="absolute -bottom-10 -right-10 text-[200px] text-black/10 -rotate-12 group-hover:rotate-0 transition-transform duration-500" />
            </div>

            {/* Other Ways Card */}
            <div className="bg-white border-4 border-black rounded-[40px] p-8 brutalist-shadow">
              <h3 className="text-2xl font-black uppercase mb-6">Other Outposts</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <a href="#" className="flex items-center gap-4 p-4 border-4 border-black rounded-2xl hover:bg-[#B9FF66] transition-colors">
                  <Icon icon="solar:letter-bold" className="text-3xl" />
                  <div>
                    <div className="font-black uppercase text-xs">Email</div>
                    <div className="font-bold">support@chaos.com</div>
                  </div>
                </a>
                <a href="#" className="flex items-center gap-4 p-4 border-4 border-black rounded-2xl hover:bg-[#B9FF66] transition-colors">
                  <Icon icon="ic:baseline-discord" className="text-3xl" />
                  <div>
                    <div className="font-black uppercase text-xs">Discord</div>
                    <div className="font-bold">Join the Lab</div>
                  </div>
                </a>
              </div>
            </div>

            {/* FAQ Preview */}
            <div className="p-8">
              <h3 className="text-2xl font-black uppercase mb-6">Quick Fixes</h3>
              <div className="space-y-4">
                {[
                  { q: "Where is my download link?", a: "Check your email or visit your Library page. Download links are also available in your dashboard under 'My Library'." },
                  { q: "Can I get a refund for chaotic assets?", a: "Digital goods are non-refundable once delivered. If there's a technical issue, contact support and we'll help resolve it." },
                  { q: "How do I upgrade my license?", a: "Head to the product page, select a higher license tier, and purchase. Your existing license will be upgraded automatically." },
                ].map((item, i) => (
                  <details key={i} className="group border-b-4 border-black pb-4 cursor-pointer">
                    <summary className="flex items-center justify-between font-black uppercase text-lg list-none">
                      {item.q}
                      <Icon icon="solar:alt-arrow-down-bold" className="group-open:rotate-180 transition-transform" />
                    </summary>
                    <p className="mt-4 font-bold text-zinc-600">
                      {item.a}
                    </p>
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
