import React from "react";
import { MessageCircle, Zap, QrCode, Lock, CheckCheck } from "lucide-react";
import { LAB_CONTACT } from "@/data/testsData";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const FEATURES = [
  {
    icon: QrCode,
    title: "ATM-Style Booking Ticket",
    desc: "Instant thermal parchi with slip no & barcode.",
  },
  {
    icon: MessageCircle,
    title: "WhatsApp PDF Reports",
    desc: "Verified reports delivered in 6–12 hours.",
  },
  {
    icon: Lock,
    title: "100% Private & Secure",
    desc: "Your medical records stay confidential.",
  },
  {
    icon: Zap,
    title: "Direct Technician Sync",
    desc: "Live coordination with Saba Hussain.",
  },
];

const PREVIEW_BARS = [2, 1, 3, 1, 2, 1, 3, 2, 1, 2, 3, 1, 2, 1, 3, 2, 1, 2, 1, 3];

export default function WhatsAppFeatures() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Card className="bg-white shadow-sm">
        <CardContent className="p-6 sm:p-10 grid lg:grid-cols-12 gap-8 items-center">
          {/* Left: Clean Light Feature List */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <p className="font-mono text-xs text-primary uppercase font-semibold tracking-wider">
                WhatsApp Integration
              </p>
              <h2 className="font-display font-extrabold text-2xl sm:text-4xl leading-tight text-foreground">
                Bookings &amp; Reports Directly on{" "}
                <span className="text-primary">WhatsApp</span>
              </h2>
              <p className="text-muted-foreground text-sm max-w-lg">
                No app downloads or login hassle — receive your ATM-style booking ticket (parchi) and NABL PDF reports straight on WhatsApp.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-5 pt-2">
              {FEATURES.map((f) => {
                const Icon = f.icon;
                return (
                  <div key={f.title} className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-emerald-50 text-primary flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-display font-semibold text-sm text-foreground">{f.title}</h3>
                      <p className="text-xs text-muted-foreground mt-0.5">{f.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-1">
              <Button asChild className="gap-2 font-display bg-[#25D366] hover:bg-[#20ba59] text-white">
                <a
                  href={`https://wa.me/${LAB_CONTACT.phoneRaw}?text=${encodeURIComponent(
                    "Hi Saba, I would like to inquire about lab tests."
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Chat on WhatsApp</span>
                </a>
              </Button>
            </div>
          </div>

          {/* Right: Live WhatsApp Ticket Preview */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-card bg-[#efeae2]">
              {/* WhatsApp App Header */}
              <div className="bg-[#075e54] text-white px-4 py-2.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-emerald-500/30 border border-white/30 flex items-center justify-center font-display font-bold text-xs">
                    KP
                  </div>
                  <div>
                    <p className="text-xs font-semibold leading-tight">Karim Path Lab</p>
                    <p className="text-[10px] text-emerald-100/90 leading-tight">
                      WhatsApp Ticket Preview · Online
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-mono bg-white/15 px-2 py-0.5 rounded-full">
                  Live Sample
                </span>
              </div>

              {/* WhatsApp Chat Area */}
              <div className="p-3.5 sm:p-4 flex justify-end">
                <div className="w-full max-w-[300px] bg-[#d9fdd3] rounded-xl rounded-tr-none p-2 shadow-sm border border-emerald-200/70">
                  {/* Thermal Receipt Card inside WhatsApp Image Bubble */}
                  <div className="bg-[#e6ebf2] rounded-lg p-2.5">
                    <div
                      className="h-2 w-full bg-white"
                      style={{
                        clipPath:
                          "polygon(0% 100%, 4% 0%, 8% 100%, 12% 0%, 16% 100%, 20% 0%, 24% 100%, 28% 0%, 32% 100%, 36% 0%, 40% 100%, 44% 0%, 48% 100%, 52% 0%, 56% 100%, 60% 0%, 64% 100%, 68% 0%, 72% 100%, 76% 0%, 80% 100%, 84% 0%, 88% 100%, 92% 0%, 96% 100%, 100% 0%, 100% 100%)",
                      }}
                    />
                    <div className="bg-white px-3.5 py-2.5 font-mono text-[10px] text-slate-900 space-y-2 shadow-sm">
                      <div className="text-center">
                        <p className="font-extrabold text-xs tracking-wide">KARIM PATH LAB</p>
                        <p className="text-[9px] text-slate-500">
                          24/7 Home Collection: {LAB_CONTACT.phone}
                        </p>
                      </div>

                      <div className="border-t border-dashed border-slate-300 pt-1.5 text-center font-bold text-[10px]">
                        DIAGNOSTIC BOOKING SLIP
                      </div>

                      <div className="border-t border-dashed border-slate-300 pt-1.5 space-y-1">
                        <div className="flex justify-between">
                          <span className="text-slate-500">SLIP NO</span>
                          <span className="font-bold">#KPL-482910</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">DATE</span>
                          <span className="font-bold">18 Dec 2026</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">PATIENT</span>
                          <span className="font-bold">Ritik Sharma</span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-slate-500 shrink-0">TEST</span>
                          <span className="font-bold text-right truncate">Complete Blood Count</span>
                        </div>
                      </div>

                      <div className="border-t-2 border-dashed border-slate-400 pt-1.5 flex items-baseline justify-between">
                        <span className="font-bold text-[10px]">NET PAYABLE</span>
                        <span className="font-extrabold text-sm">₹320</span>
                      </div>

                      <div className="border-t border-dashed border-slate-300 pt-2 flex flex-col items-center gap-1">
                        <div className="flex items-center gap-[2px] h-5">
                          {PREVIEW_BARS.map((w, idx) => (
                            <span
                              key={idx}
                              className="bg-slate-900 inline-block h-full"
                              style={{ width: `${w}px` }}
                            />
                          ))}
                        </div>
                        <p className="text-[8px] text-slate-500 text-center">
                          THANK YOU FOR CHOOSING KARIM PATH LAB
                        </p>
                      </div>
                    </div>
                    <div
                      className="h-2 w-full bg-white"
                      style={{
                        clipPath:
                          "polygon(0% 0%, 4% 100%, 8% 0%, 12% 100%, 16% 0%, 20% 100%, 24% 0%, 28% 100%, 32% 0%, 36% 100%, 40% 0%, 44% 100%, 48% 0%, 52% 100%, 56% 0%, 60% 100%, 64% 0%, 68% 100%, 72% 0%, 76% 100%, 80% 0%, 84% 100%, 88% 0%, 92% 100%, 96% 0%, 100% 100%, 100% 0%)",
                      }}
                    />
                  </div>

                  {/* WhatsApp Timestamp + Blue Ticks */}
                  <div className="flex items-center justify-end gap-1 mt-1 pr-1 text-[10px] text-slate-500">
                    <span>11:22 AM</span>
                    <CheckCheck className="w-3.5 h-3.5 text-sky-500" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
