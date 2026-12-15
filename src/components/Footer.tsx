"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { LAB_CONTACT } from "@/data/testsData";
import { Separator } from "@/components/ui/separator";

interface FooterProps {
  onOpenBooking: (testName?: string) => void;
}

export default function Footer({ onOpenBooking }: FooterProps) {
  const [currentLogo, setCurrentLogo] = useState<string>("/images/karim-logo.png");
  const [contact, setContact] = useState({
    companyName: "KARIM PATH LAB",
    callingNumber: LAB_CONTACT.phone,
    email: LAB_CONTACT.email,
    address: "Jethuli, Patna, Bihar",
  });

  useEffect(() => {
    fetch("/api/admin/data")
      .then((res) => res.json())
      .then((data) => {
        if (data.logoUrl) setCurrentLogo(data.logoUrl);
        if (data.siteContact) {
          setContact((prev) => ({
            ...prev,
            companyName: data.siteContact.companyName || prev.companyName,
            callingNumber: data.siteContact.callingNumber || prev.callingNumber,
            email: data.siteContact.email || prev.email,
            address: data.siteContact.address || prev.address,
          }));
        }
      })
      .catch(() => {});
  }, []);

  return (
    <footer className="bg-white border-t border-border mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full overflow-hidden border border-border shrink-0">
              <Image
                src={currentLogo}
                alt="Karim Path Lab"
                width={40}
                height={40}
                className="w-full h-full object-cover"
                unoptimized
              />
            </div>
            <div>
              <p className="font-display font-bold text-sm text-foreground">
                {contact.companyName}
              </p>
              <p className="text-xs text-muted-foreground">{contact.address}</p>
            </div>
          </div>

          {/* Concise Links */}
          <nav className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-muted-foreground">
            <a href="#tests" className="hover:text-foreground transition-colors">
              Tests
            </a>
            <a href="#network" className="hover:text-foreground transition-colors">
              Network
            </a>
            <button
              onClick={() => onOpenBooking()}
              className="hover:text-foreground transition-colors cursor-pointer"
            >
              Book Visit
            </button>
            <a href="#reviews" className="hover:text-foreground transition-colors">
              Reviews
            </a>
            <a href="#contact" className="hover:text-foreground transition-colors">
              Contact
            </a>
            <a href="/admin" className="hover:text-foreground transition-colors">
              Admin
            </a>
          </nav>

          {/* Contact */}
          <div className="text-xs text-muted-foreground md:text-right space-y-0.5">
            <p className="font-semibold text-foreground">{contact.callingNumber}</p>
            <p>{contact.email}</p>
          </div>
        </div>

        <Separator className="my-6" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} Karim Path Lab</p>
          <p>Patna, Bihar</p>
        </div>
      </div>
    </footer>
  );
}
