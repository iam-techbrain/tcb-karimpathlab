import React from "react";
import Image from "next/image";
import { Phone, Mail, Award } from "lucide-react";
import { LAB_CONTACT } from "@/data/testsData";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function PhlebotomistCard() {
  return (
    <section id="phlebotomist" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 scroll-mt-20">
      <Card className="bg-white shadow-sm">
        <CardContent className="p-6 sm:p-8 grid md:grid-cols-12 gap-8 items-stretch">
          {/* Left Info */}
          <div className="md:col-span-7 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <Badge
                variant="outline"
                className="gap-1.5 text-primary border-primary/30 bg-emerald-50/50 font-mono text-xs"
              >
                <Award className="w-3.5 h-3.5" />
                CERTIFIED LAB TECHNICIAN
              </Badge>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-foreground">
                {LAB_CONTACT.phlebotomist}
              </h2>
              <p className="text-muted-foreground text-sm leading-relaxed max-w-xl">
                Experienced clinical phlebotomist across Patna. Saba ensures gentle, painless blood sample collection
                using pre-sealed sterile vacuum tubes and temperature-monitored sample boxes.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <Card className="bg-white shadow-none">
                <CardContent className="p-3.5">
                  <p className="text-primary text-[10px] font-mono font-semibold">ROLE</p>
                  <p className="font-bold text-foreground mt-0.5">Lab Phlebotomist</p>
                </CardContent>
              </Card>
              <Card className="bg-white shadow-none">
                <CardContent className="p-3.5">
                  <p className="text-primary text-[10px] font-mono font-semibold">SAFETY PROTOCOL</p>
                  <p className="font-bold text-primary mt-0.5">100% Single-Use Kit</p>
                </CardContent>
              </Card>
              <Card className="bg-white shadow-none col-span-2 sm:col-span-1">
                <CardContent className="p-3.5">
                  <p className="text-primary text-[10px] font-mono font-semibold">COVERAGE AREA</p>
                  <p className="font-bold text-foreground mt-0.5">Entire Patna City</p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Right Contact Card */}
          <Card className="md:col-span-5 bg-white shadow-none flex flex-col">
            <CardContent className="p-4 flex-1 flex flex-col justify-between space-y-3">
              <div className="relative h-44 rounded-xl overflow-hidden border border-border">
                <Image
                  src="/images/shameersrk-blood-test.jpg"
                  alt="Phlebotomist Saba Hussain Doorstep Sample Collection"
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
                <div className="absolute bottom-2.5 left-3 right-3">
                  <Badge className="bg-primary text-white border-0 font-mono text-[10px]">
                    Verified Active Phlebotomist
                  </Badge>
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-mono text-primary uppercase font-semibold">Direct Contact</p>

                <div className="grid sm:grid-cols-2 gap-2.5">
                  <Button variant="outline" asChild className="justify-start gap-2.5 h-auto py-2.5 px-3">
                    <a href={`tel:${LAB_CONTACT.phoneRaw}`}>
                      <Phone className="w-4 h-4 text-primary shrink-0" />
                      <div className="text-left min-w-0">
                        <p className="text-[10px] text-muted-foreground">PHONE</p>
                        <p className="text-xs font-bold text-foreground truncate">{LAB_CONTACT.phone}</p>
                      </div>
                    </a>
                  </Button>

                  <Button variant="outline" asChild className="justify-start gap-2.5 h-auto py-2.5 px-3">
                    <a href={`mailto:${LAB_CONTACT.email}`}>
                      <Mail className="w-4 h-4 text-primary shrink-0" />
                      <div className="text-left min-w-0">
                        <p className="text-[10px] text-muted-foreground">EMAIL</p>
                        <p className="text-xs font-bold text-foreground truncate">{LAB_CONTACT.email}</p>
                      </div>
                    </a>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </CardContent>
      </Card>
    </section>
  );
}
