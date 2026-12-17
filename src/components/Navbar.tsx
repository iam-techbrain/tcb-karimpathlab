"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Phone,
  CalendarCheck,
  Menu,
  Activity,
  Building2,
  ListChecks,
  Star,
  Mail,
  LogIn,
} from "lucide-react";
import { LAB_CONTACT } from "@/data/testsData";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

interface NavbarProps {
  onOpenBooking: (testName?: string) => void;
}

const NAV_LINKS = [
  { href: "#tests", label: "Tests", icon: Activity },
  { href: "#subscriptions", label: "Plans", icon: CalendarCheck },
  { href: "#network", label: "Network", icon: Building2 },
  { href: "#how", label: "Process", icon: ListChecks },
  { href: "#reviews", label: "Reviews", icon: Star },
  { href: "#contact", label: "Contact", icon: Mail },
];

export default function Navbar({ onOpenBooking }: NavbarProps) {
  const [currentLogo, setCurrentLogo] = useState<string>("/images/karim-logo.png");
  const [offerText, setOfferText] = useState<string>("20% OFF");
  const [companyName, setCompanyName] = useState<string>("KARIM PATH LAB");
  const [callingNumber, setCallingNumber] = useState<string>(LAB_CONTACT.phoneRaw);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    fetch("/api/admin/data")
      .then((res) => res.json())
      .then((data) => {
        if (data.logoUrl) setCurrentLogo(data.logoUrl);
        if (data.globalOffer && data.globalOffer.enabled) {
          setOfferText(data.globalOffer.badgeText || `${data.globalOffer.discountPercentage}% OFF`);
        }
        if (data.siteContact) {
          if (data.siteContact.companyName) setCompanyName(data.siteContact.companyName);
          if (data.siteContact.callingNumber) {
            setCallingNumber(data.siteContact.callingNumber.replace(/[^\d+]/g, ""));
          }
        }
      })
      .catch(() => {});
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85 border-b border-border">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand */}
        <a href="#" className="flex items-center gap-2 sm:gap-2.5 min-w-0 shrink">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden border border-border bg-white shrink-0">
            <Image
              src={currentLogo}
              alt={companyName}
              width={36}
              height={36}
              className="w-full h-full object-cover"
              priority
              unoptimized
            />
          </div>
          <span className="font-display font-bold text-sm sm:text-base tracking-tight text-foreground truncate max-w-[140px] sm:max-w-none">
            {companyName}
          </span>
        </a>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1 bg-muted/40 border border-border/70 rounded-full px-2 py-1 text-xs font-medium text-muted-foreground">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="px-3.5 py-1.5 rounded-full hover:bg-white hover:text-foreground hover:shadow-2xs transition-all"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <Button variant="ghost" size="sm" asChild className="hidden md:inline-flex gap-1.5 text-muted-foreground hover:text-foreground">
            <Link href="/admin/login">
              <LogIn className="w-3.5 h-3.5" />
              <span>Login</span>
            </Link>
          </Button>

          <Button variant="outline" size="sm" asChild className="hidden sm:inline-flex">
            <a href={`tel:${callingNumber}`}>
              <Phone className="w-3.5 h-3.5 mr-1.5 text-primary" />
              Call
            </a>
          </Button>

          <Button size="sm" onClick={() => onOpenBooking()} className="gap-1.5 px-2.5 sm:px-3 text-xs">
            <CalendarCheck className="w-3.5 h-3.5" />
            <span>Book Visit</span>
            <Badge
              variant="secondary"
              className="hidden sm:inline-flex bg-white/20 text-white hover:bg-white/20 border-0 px-1.5 py-0 text-[10px] font-mono"
            >
              {offerText}
            </Badge>
          </Button>

          {/* Mobile Shadcn Sheet Sidebar */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="md:hidden h-9 w-9" aria-label="Menu">
                <Menu className="w-4 h-4" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="left"
              onOpenAutoFocus={(e) => e.preventDefault()}
              className="bg-white w-72 p-0 flex flex-col"
            >
              <SheetHeader className="px-5 pr-12 h-16 flex flex-row items-center gap-2.5 border-b border-border space-y-0 shrink-0">
                <div className="w-8 h-8 rounded-full overflow-hidden border border-border shrink-0">
                  <Image
                    src={currentLogo}
                    alt={companyName}
                    width={32}
                    height={32}
                    className="w-full h-full object-cover"
                    unoptimized
                  />
                </div>
                <SheetTitle className="text-left font-display text-sm truncate">
                  {companyName}
                </SheetTitle>
              </SheetHeader>

              <ScrollArea className="flex-1 px-4 py-4">
                <nav className="flex flex-col gap-1">
                  {NAV_LINKS.map((link) => {
                    const Icon = link.icon;
                    return (
                      <Button
                        key={link.href}
                        variant="ghost"
                        asChild
                        className="justify-start gap-2.5 h-10 text-sm font-medium text-foreground"
                        onClick={() => setMobileOpen(false)}
                      >
                        <a href={link.href}>
                          <Icon className="w-4 h-4 text-primary" />
                          <span>{link.label}</span>
                        </a>
                      </Button>
                    );
                  })}
                </nav>

                <Separator className="my-4" />

                <div className="space-y-2">
                  <Button variant="outline" asChild className="w-full justify-start gap-2 text-xs">
                    <Link href="/admin/login" onClick={() => setMobileOpen(false)}>
                      <LogIn className="w-4 h-4 text-primary" />
                      <span>Admin Login</span>
                    </Link>
                  </Button>
                  <Button variant="outline" asChild className="w-full justify-start gap-2 text-xs">
                    <a href={`tel:${callingNumber}`}>
                      <Phone className="w-4 h-4 text-primary" />
                      <span>Call Lab</span>
                    </a>
                  </Button>
                  <Button
                    className="w-full justify-between text-xs"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenBooking();
                    }}
                  >
                    <span className="flex items-center gap-2">
                      <CalendarCheck className="w-4 h-4" />
                      Book Visit
                    </span>
                    <Badge variant="secondary" className="bg-white/20 text-white border-0 text-[10px] font-mono">
                      {offerText}
                    </Badge>
                  </Button>
                </div>
              </ScrollArea>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
