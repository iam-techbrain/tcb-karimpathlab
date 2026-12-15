import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function HowItWorks() {
  const steps = [
    {
      num: "01",
      title: "Click Book Visit",
      desc: "Open the quick booking modal dialog and enter patient details & location.",
    },
    {
      num: "02",
      title: "Get Digital Pass",
      desc: "Your digital booking pass generates instantly with 20% discount applied.",
    },
    {
      num: "03",
      title: "Technician Visit",
      desc: "Phlebotomist Saba Hussain arrives at your slot with 100% sterile vacuum tubes.",
    },
    {
      num: "04",
      title: "WhatsApp Report",
      desc: "Receive official NABL digital PDF reports directly on WhatsApp in 6-12 hours.",
    },
  ];

  return (
    <section id="how" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 scroll-mt-20">
      <Card className="bg-white shadow-sm">
        <CardContent className="p-6 sm:p-10">
          <div className="max-w-xl mb-8">
            <p className="font-mono text-xs text-primary uppercase font-semibold tracking-wider">
              Easy 4-Step Process
            </p>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-foreground mt-1">
              How Home Sample Collection Works
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-6">
            {steps.map((s, idx) => (
              <Card key={idx} className="bg-white shadow-none">
                <CardContent className="p-5 space-y-2.5">
                  <Badge variant="outline" className="text-primary border-primary/30 bg-emerald-50/50 font-mono text-xs">
                    {s.num}
                  </Badge>
                  <h3 className="font-display font-bold text-base text-foreground">{s.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{s.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
