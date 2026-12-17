"use client";

import React, { useEffect, useState } from "react";
import { Award, CheckCircle2, ArrowRight, Sparkles } from "lucide-react";
import { SubscriptionPlan } from "@/types/booking";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface SubscriptionPlansSectionProps {
  onOpenBooking: (planName?: string) => void;
}

const DEFAULT_PLANS: SubscriptionPlan[] = [
  {
    id: "sub-monthly-care",
    name: "Monthly Health Care Plan",
    billingCycle: "Monthly",
    price: 799,
    originalPrice: 1000,
    discountPercentage: 20,
    description: "Routine monthly blood sugar, CBC & vitals monitoring with free doorstep sample collection.",
    features: [
      "1x Free CBC & Blood Sugar Test / Month",
      "Free Doorstep Sample Collection",
      "20% Extra Off on All Other Tests",
      "Priority WhatsApp Reports in 6 Hrs",
    ],
    badge: "POPULAR MONTHLY",
    featured: false,
    active: true,
  },
  {
    id: "sub-quarterly-family",
    name: "Family Shield Quarterly Plan",
    billingCycle: "Quarterly",
    price: 1999,
    originalPrice: 2600,
    discountPercentage: 23,
    description: "Comprehensive quarterly preventive checkup for parents & family with Thyroid, LFT, KFT & Lipid screening.",
    features: [
      "Full Body Screening Every Quarter",
      "Covers Up to 2 Family Members",
      "Free Home Sample Pick-up",
      "Doctor Report Consultation Support",
    ],
    badge: "★ BEST VALUE",
    featured: true,
    active: true,
  },
  {
    id: "sub-annual-exec",
    name: "Annual Executive Wellness",
    billingCycle: "Yearly",
    price: 5999,
    originalPrice: 8000,
    discountPercentage: 25,
    description: "Year-round diagnostic protection with 4 full-body checkups and unlimited urgent home visits.",
    features: [
      "4x Complete Health Checkups / Year",
      "Unlimited Free Home Sample Collection",
      "25% Off Specialized Lab Tests",
      "Dedicated Phlebotomist Priority Slot",
    ],
    badge: "25% OFF YEARLY",
    featured: false,
    active: true,
  },
];

export default function SubscriptionPlansSection({
  onOpenBooking,
}: SubscriptionPlansSectionProps) {
  const [plans, setPlans] = useState<SubscriptionPlan[]>(DEFAULT_PLANS);

  useEffect(() => {
    fetch("/api/admin/data")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.subscriptionPlans) && data.subscriptionPlans.length > 0) {
          setPlans(data.subscriptionPlans.filter((p: SubscriptionPlan) => p.active !== false));
        }
      })
      .catch(() => {});
  }, []);

  if (plans.length === 0) return null;

  return (
    <section id="subscriptions" className="py-16 bg-slate-50/70 border-y border-border/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <Badge variant="outline" className="gap-1.5 px-3 py-1 text-xs font-medium text-primary border-primary/30 bg-primary/5">
            <Award className="w-3.5 h-3.5" />
            <span>Preventive Health Subscriptions</span>
          </Badge>
          <h2 className="font-display font-extrabold text-2xl sm:text-4xl text-foreground tracking-tight">
            Monthly &amp; Annual <span className="text-primary">Health Plans</span>
          </h2>
          <p className="text-sm text-muted-foreground">
            Subscribe for regular blood checkups, free doorstep sample collection, and priority WhatsApp reports for you and your family.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {plans.map((plan) => {
            const savings = Math.max(0, (plan.originalPrice || 0) - (plan.price || 0));
            return (
              <Card
                key={plan.id}
                className={`flex flex-col justify-between bg-white transition-all hover:shadow-lg ${
                  plan.featured
                    ? "border-2 border-primary shadow-md relative"
                    : "border border-border shadow-card"
                }`}
              >
                <CardHeader className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge
                      variant={plan.featured ? "default" : "secondary"}
                      className="text-[10px] font-mono uppercase tracking-wider"
                    >
                      {plan.billingCycle}
                    </Badge>
                    {plan.badge && (
                      <Badge variant="outline" className="text-[10px] font-semibold text-primary border-primary/30 bg-primary/5">
                        {plan.featured && <Sparkles className="w-3 h-3 mr-1" />}
                        {plan.badge}
                      </Badge>
                    )}
                  </div>

                  <div>
                    <CardTitle className="font-display text-xl text-foreground">
                      {plan.name}
                    </CardTitle>
                    <CardDescription className="text-xs mt-1.5 leading-relaxed">
                      {plan.description}
                    </CardDescription>
                  </div>

                  <div className="pt-2 flex items-baseline gap-2.5">
                    <span className="font-display font-extrabold text-3xl text-foreground">
                      ₹{plan.price}
                    </span>
                    <span className="text-xs text-muted-foreground font-medium">
                      / {plan.billingCycle}
                    </span>
                    {plan.originalPrice > plan.price && (
                      <span className="text-xs text-muted-foreground line-through ml-auto">
                        ₹{plan.originalPrice}
                      </span>
                    )}
                  </div>
                  {savings > 0 && (
                    <p className="text-[11px] font-medium text-primary">
                      Save ₹{savings} ({plan.discountPercentage}% OFF)
                    </p>
                  )}
                </CardHeader>

                <CardContent className="flex-1">
                  <ul className="space-y-2.5">
                    {(plan.features || []).map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-muted-foreground">
                        <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>

                <CardFooter className="pt-4">
                  <Button
                    onClick={() => onOpenBooking(`Subscription: ${plan.name} (${plan.billingCycle})`)}
                    variant={plan.featured ? "default" : "outline"}
                    className="w-full gap-2 text-xs font-semibold"
                  >
                    <span>Subscribe Now</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
