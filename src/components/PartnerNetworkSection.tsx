"use client";

import React, { useState, useEffect } from "react";
import { Stethoscope, Clock, MapPin, FlaskConical, Building2, ArrowRight } from "lucide-react";
import { ConnectedHospital, PartnerLab } from "@/types/booking";
import { INITIAL_HOSPITALS, INITIAL_PARTNER_LABS } from "@/data/networkData";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

interface PartnerNetworkSectionProps {
  onOpenBooking: (testName?: string) => void;
}

export default function PartnerNetworkSection({ onOpenBooking }: PartnerNetworkSectionProps) {
  const [hospitals, setHospitals] = useState<ConnectedHospital[]>(INITIAL_HOSPITALS);
  const [labs, setLabs] = useState<PartnerLab[]>(INITIAL_PARTNER_LABS);

  useEffect(() => {
    fetch("/api/admin/data")
      .then((res) => res.json())
      .then((data) => {
        if (data.hospitals && data.hospitals.length > 0) setHospitals(data.hospitals);
        if (data.labs && data.labs.length > 0) setLabs(data.labs);
      })
      .catch(() => {});
  }, []);

  return (
    <div id="network" className="scroll-mt-20">
      {/* Section 1: Partner Labs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div className="space-y-1">
            <p className="font-mono text-xs text-primary uppercase font-semibold tracking-wider flex items-center gap-1.5">
              <FlaskConical className="w-3.5 h-3.5" />
              Partner Labs
            </p>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-foreground">
              Certified Diagnostic Labs
            </h2>
          </div>
          <Button variant="outline" size="sm" onClick={() => onOpenBooking()} className="gap-1.5 self-start sm:self-auto text-xs">
            <span>Book Test</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {labs.map((lab) => (
            <Card key={lab.id} className="bg-white shadow-card hover:border-primary/40 transition-colors">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-3">
                  <CardTitle className="font-display text-base">{lab.name}</CardTitle>
                  <Badge variant="outline" className="text-primary border-primary/30 bg-emerald-50/50 text-[10px] font-mono shrink-0">
                    {lab.badge || "NABL"}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">{lab.category}</p>
              </CardHeader>
              <CardContent className="space-y-3">
                <Separator />
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                    <Clock className="w-3.5 h-3.5 text-primary" />
                    {lab.turnaroundTime}
                  </span>
                  <Badge variant="secondary" className="text-[10px] font-mono">
                    {lab.accreditation}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Section 2: Connected Hospitals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-border/50">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div className="space-y-1">
            <p className="font-mono text-xs text-primary uppercase font-semibold tracking-wider flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5" />
              Hospitals
            </p>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-foreground">
              Connected Hospitals
            </h2>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {hospitals.map((hospital) => (
            <Card key={hospital.id} className="bg-white shadow-card hover:border-primary/40 transition-colors">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-3">
                  <CardTitle className="font-display text-base">{hospital.name}</CardTitle>
                  <Badge variant="outline" className="text-primary border-primary/30 bg-emerald-50/50 text-[10px] font-mono shrink-0">
                    {hospital.badge || "Partner"}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-primary shrink-0" />
                  {hospital.location}
                </p>
              </CardHeader>
              <CardContent className="space-y-3">
                <Separator />
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">{hospital.type}</span>
                  <span className="inline-flex items-center gap-1">
                    <Stethoscope className="w-3.5 h-3.5 text-primary" />
                    {hospital.doctorNetworkCount || 20}+ Doctors
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
