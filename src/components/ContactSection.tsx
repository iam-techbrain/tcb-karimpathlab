"use client";

import React, { useState, useEffect } from "react";
import { Phone, Mail, AlertCircle, MessageCircle } from "lucide-react";
import { LAB_CONTACT } from "@/data/testsData";
import defaultServiceAreas from "@/data/serviceAreas.json";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import ServiceCoverageTree, { ServiceAreaTree } from "@/components/ServiceCoverageTree";

export default function ContactSection() {
  const [contact, setContact] = useState({
    companyName: LAB_CONTACT.name,
    phlebotomist: LAB_CONTACT.phlebotomist,
    callingNumber: LAB_CONTACT.phone,
    whatsappNumber: LAB_CONTACT.phoneRaw,
    email: LAB_CONTACT.email,
    address: "Jethuli, Patna, Bihar - 803201",
    description:
      "Registered diagnostic service headquartered in Patna, Bihar. Providing doorstep sample pick-up across all major service areas.",
  });

  const [areaTree, setAreaTree] = useState<ServiceAreaTree>(defaultServiceAreas);

  useEffect(() => {
    fetch("/api/admin/data")
      .then((res) => res.json())
      .then((data) => {
        if (data.siteContact) {
          setContact((prev) => ({ ...prev, ...data.siteContact }));
        }
        if (data.serviceAreas && Array.isArray(data.serviceAreas.states)) {
          setAreaTree(data.serviceAreas);
        }
      })
      .catch(() => {});
  }, []);

  const telDigits = contact.callingNumber.replace(/[^\d+]/g, "");

  return (
    <section id="contact" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 scroll-mt-20">
      <Card className="bg-white shadow-sm">
        <CardContent className="p-6 sm:p-10 space-y-8">
          {/* Top Row: Contact Info + Urgent Collection */}
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-foreground">
                {contact.companyName}
              </h2>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {contact.description}
              </p>

              <div className="grid sm:grid-cols-2 gap-3 pt-1">
                <Button variant="outline" asChild className="justify-start gap-2.5 h-auto py-3">
                  <a href={`tel:${telDigits}`}>
                    <Phone className="w-4 h-4 text-primary shrink-0" />
                    <span className="font-semibold text-foreground text-xs">{contact.callingNumber}</span>
                  </a>
                </Button>

                <Button variant="outline" asChild className="justify-start gap-2.5 h-auto py-3">
                  <a href={`mailto:${contact.email}`}>
                    <Mail className="w-4 h-4 text-primary shrink-0" />
                    <span className="font-semibold text-foreground text-xs truncate">{contact.email}</span>
                  </a>
                </Button>
              </div>
            </div>

            <Card className="lg:col-span-6 bg-white shadow-none">
              <CardContent className="p-6 text-center space-y-4">
                <div className="w-11 h-11 rounded-xl bg-emerald-50 text-primary mx-auto flex items-center justify-center border border-primary/20">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <h3 className="font-display font-bold text-xl text-foreground">
                  Need Urgent Sample Collection?
                </h3>
                <p className="text-muted-foreground text-xs leading-relaxed max-w-sm mx-auto">
                  If you need urgent fever, dengue or blood sugar testing today, tap below to contact{" "}
                  {contact.phlebotomist} immediately.
                </p>
                <Button asChild className="gap-2 font-display text-xs">
                  <a
                    href={`https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(
                      `Hi ${contact.phlebotomist}, Urgent Sample Collection Required`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>Contact on WhatsApp</span>
                    <MessageCircle className="w-4 h-4" />
                  </a>
                </Button>
              </CardContent>
            </Card>
          </div>

          <Separator />

          {/* Full-Width Visual Service Coverage Tree */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="font-mono text-xs text-primary uppercase font-semibold tracking-wider">
                Service Coverage Tree
              </p>
              <p className="text-xs text-muted-foreground">
                {areaTree.country} → {areaTree.states.map((s) => s.name).join(", ")}
              </p>
            </div>
            <ServiceCoverageTree areaTree={areaTree} />
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
