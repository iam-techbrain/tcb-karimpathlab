import React from "react";
import Image from "next/image";
import { MessageCircle, Zap, QrCode, Lock } from "lucide-react";
import { LAB_CONTACT } from "@/data/testsData";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const FEATURES = [
  {
    icon: QrCode,
    title: "Digital Booking Pass",
    desc: "Instant barcode pass with discount applied.",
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
              No app downloads or login hassle — receive your digital pass and NABL PDF reports straight on your phone.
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
        </div>

        {/* Right: Minimal Card */}
        <Card className="lg:col-span-5 bg-white shadow-card">
          <CardContent className="p-5 space-y-4 text-center">
            <div className="relative h-40 rounded-xl overflow-hidden border border-border">
              <Image
                src="/images/herney-microscope.jpg"
                alt="Clinical Microscopy Analysis"
                fill
                className="object-cover"
              />
            </div>
            <div>
              <h3 className="font-display font-bold text-base text-foreground">Have a Quick Question?</h3>
              <p className="text-muted-foreground text-xs mt-1">
                Message Saba Hussain on WhatsApp for quick assistance.
              </p>
            </div>
            <Button asChild className="w-full gap-2 font-display">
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
          </CardContent>
        </Card>
        </CardContent>
      </Card>
    </section>
  );
}
