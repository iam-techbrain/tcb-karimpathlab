"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  BadgePercent,
  ShieldCheck,
  TestTube2,
  FlaskConical,
  MessageCircle,
  Search,
} from "lucide-react";
import { LAB_CONTACT, TEST_PACKAGES } from "@/data/testsData";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface HeroHighlight {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
}

interface HeroSectionProps {
  onOpenBooking: (testName?: string) => void;
}

const DEFAULT_HIGHLIGHTS: HeroHighlight[] = [
  { id: "hl-1", title: "Zero Home Fee", subtitle: "Free collection", icon: "CheckCircle2" },
  { id: "hl-2", title: "Fast Reports", subtitle: "6 to 12 Hours", icon: "Clock" },
  { id: "hl-3", title: "FLAT 20% OFF", subtitle: "All packages", icon: "BadgePercent" },
];

export default function HeroSection({ onOpenBooking }: HeroSectionProps) {
  const [highlights, setHighlights] = useState<HeroHighlight[]>(DEFAULT_HIGHLIGHTS);
  const [services, setServices] = useState<any[]>(TEST_PACKAGES);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetch("/api/admin/data")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.heroHighlights)) {
          setHighlights(data.heroHighlights);
        }
        if (Array.isArray(data.services) && data.services.length > 0) {
          setServices(data.services);
        }
      })
      .catch(() => {});
  }, []);

  const filteredTests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return services.slice(0, 5);
    return services
      .filter(
        (t) =>
          (t.name || "").toLowerCase().includes(q) ||
          (t.description || "").toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [services, searchQuery]);

  const renderIcon = (iconName: string) => {
    switch (iconName) {
      case "Clock":
        return <Clock className="w-4 h-4 text-primary" />;
      case "BadgePercent":
        return <BadgePercent className="w-4 h-4 text-primary" />;
      case "ShieldCheck":
        return <ShieldCheck className="w-4 h-4 text-primary" />;
      case "TestTube2":
        return <TestTube2 className="w-4 h-4 text-primary" />;
      case "FlaskConical":
        return <FlaskConical className="w-4 h-4 text-primary" />;
      default:
        return <CheckCircle2 className="w-4 h-4 text-primary" />;
    }
  };

  return (
    <section className="bg-white border-b border-border/50 overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-16 space-y-8 sm:space-y-10">
        {/* Top Split: Left (Headline + Image) | Right (Search Panel) */}
        <div className="grid lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
          {/* Left Side */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-5 min-w-0">
            <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-foreground leading-[1.12] tracking-tight">
              Accurate <span className="text-primary">Blood Tests</span> &amp;
              <br />
              Pathology Lab Checkups
            </h1>

            <p className="text-muted-foreground text-sm sm:text-base leading-relaxed max-w-xl">
              Sterile blood sample collection at our lab or right at your home.
              Verified PDF reports delivered on WhatsApp in 6–12 hours.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
              <Button size="lg" onClick={() => onOpenBooking()} className="gap-2 font-display shadow-sm w-full sm:w-auto">
                <span>Book Blood Test</span>
                <ArrowRight className="w-4 h-4" />
              </Button>

              <Button variant="outline" size="lg" asChild className="gap-2 font-display bg-white w-full sm:w-auto">
                <a
                  href={`https://wa.me/${LAB_CONTACT.phoneRaw}?text=${encodeURIComponent(
                    "Hi Saba, I want to book a blood test / lab checkup."
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle className="w-4 h-4 text-primary" />
                  <span>WhatsApp Lab</span>
                </a>
              </Button>
            </div>

            {/* Clean Lab Checkup Image */}
            <div className="pt-2">
              <div className="relative h-56 sm:h-64 rounded-2xl overflow-hidden border border-border bg-white shadow-lift">
                <Image
                  src="/images/lab-checkup-hero.jpg"
                  alt="Patient Blood Sample Checkup at Modern Pathology Lab"
                  fill
                  className="object-cover"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/10 to-transparent" />
                <div className="absolute bottom-3.5 left-4 right-4 text-white flex items-end justify-between gap-2">
                  <div>
                    <p className="font-display font-bold text-sm sm:text-base">
                      Modern Diagnostic Lab &amp; Gentle Checkup
                    </p>
                    <p className="text-[11px] sm:text-xs text-slate-200">
                      Sterile single-use collection &amp; automated pathology analyzers
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side: Search Panel */}
          <Card className="lg:col-span-5 bg-white shadow-lift flex flex-col min-w-0">
            <CardHeader className="pb-3">
              <CardTitle className="font-display text-lg flex items-center justify-between">
                <span>Search Blood Tests</span>
                <Badge variant="outline" className="text-primary border-primary/30 bg-emerald-50/50 font-mono text-[10px]">
                  20% OFF
                </Badge>
              </CardTitle>
            </CardHeader>

            <CardContent className="flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-4">
                <div className="relative">
                  <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <Input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search CBC, Thyroid, LFT, Dengue..."
                    className="pl-9 bg-white"
                  />
                </div>

                <Separator />

                <div className="space-y-2.5">
                  {filteredTests.length === 0 ? (
                    <p className="text-xs text-muted-foreground text-center py-6">
                      No matching test found. Try &ldquo;CBC&rdquo; or &ldquo;Thyroid&rdquo;.
                    </p>
                  ) : (
                    filteredTests.map((test) => (
                      <div
                        key={test.id}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl border border-border hover:border-primary/40 transition-colors bg-white"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-foreground truncate">{test.name}</p>
                          <p className="text-[11px] text-muted-foreground truncate">
                            Blood Sample · 6–12 Hrs Report
                          </p>
                        </div>
                        <div className="flex items-center gap-2.5 shrink-0">
                          <div className="text-right">
                            <p className="text-xs font-bold text-foreground">₹{test.price}</p>
                            <p className="text-[10px] text-muted-foreground line-through">
                              ₹{test.originalPrice}
                            </p>
                          </div>
                          <Button size="sm" variant="outline" onClick={() => onOpenBooking(test.name)} className="h-8 px-3 text-xs">
                            Book
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <Button variant="ghost" size="sm" asChild className="w-full text-xs text-primary">
                <a href="#tests">
                  View all tests &amp; packages
                  <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                </a>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Bottom Row: Main Points Line by Line in Cards */}
        {highlights.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {highlights.map((hl) => (
              <Card key={hl.id} className="bg-white shadow-none">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-emerald-50 flex items-center justify-center shrink-0">
                    {renderIcon(hl.icon)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground leading-tight">{hl.title}</p>
                    {hl.subtitle && (
                      <p className="text-xs text-muted-foreground mt-0.5">{hl.subtitle}</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
