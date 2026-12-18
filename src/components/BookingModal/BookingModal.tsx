"use client";

import React, { useState, useEffect } from "react";
import {
  Calendar,
  Clock,
  MapPin,
  User,
  Download,
  ArrowLeft,
  Sparkles,
  CheckCircle2,
  MessageCircle,
  Loader2,
  AlertCircle,
  Home,
  Building2,
} from "lucide-react";
import { TEST_PACKAGES, LAB_CONTACT, getPriceForTest } from "@/data/testsData";
import { BookingFormData, BookingPassData } from "@/types/booking";
import { generateBookingCardCanvas } from "./CanvasPassGenerator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTestName?: string;
}

export default function BookingModal({
  isOpen,
  onClose,
  defaultTestName,
}: BookingModalProps) {
  const getTodayISO = () => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  };

  const [step, setStep] = useState<"form" | "preparing" | "card">("form");
  const [prepStage, setPrepStage] = useState<number>(1);
  const [waShareHint, setWaShareHint] = useState<string>("");
  const [visitMode, setVisitMode] = useState<"home" | "lab">("home");
  const [formData, setFormData] = useState<BookingFormData>({
    fullName: "",
    mobile: "",
    testType: defaultTestName || TEST_PACKAGES[0]?.name || "Complete Blood Count (CBC)",
    prefDate: getTodayISO(),
    timeSlot: "Morning (6:00 AM – 9:00 AM)",
    address: "",
  });

  const [testList, setTestList] = useState(TEST_PACKAGES);
  const [activeLogo, setActiveLogo] = useState<string>("/images/karim-logo.png");
  const [activeOfferBadge, setActiveOfferBadge] = useState<string>("20% OFF");
  const [whatsappNumber, setWhatsappNumber] = useState<string>(LAB_CONTACT.phoneRaw);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [cardImageSrc, setCardImageSrc] = useState<string>("");
  const [passData, setPassData] = useState<BookingPassData | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string>("");

  useEffect(() => {
    fetch("/api/admin/data")
      .then((res) => res.json())
      .then((data) => {
        const merged: any[] = [];
        if (data.services && data.services.length > 0) {
          merged.push(...data.services);
        } else {
          merged.push(...TEST_PACKAGES);
        }
        if (Array.isArray(data.subscriptionPlans)) {
          const activeSubs = data.subscriptionPlans
            .filter((p: any) => p.active !== false)
            .map((p: any) => ({
              id: p.id,
              name: `Subscription: ${p.name} (${p.billingCycle})`,
              price: p.price,
              originalPrice: p.originalPrice,
              discountPercentage: p.discountPercentage,
              description: p.description,
              icon: "Award",
            }));
          merged.push(...activeSubs);
        }
        if (merged.length > 0) setTestList(merged);
        if (data.logoUrl) setActiveLogo(data.logoUrl);
        if (data.globalOffer && data.globalOffer.enabled) {
          setActiveOfferBadge(data.globalOffer.badgeText || `${data.globalOffer.discountPercentage}% OFF`);
        }
        if (data.siteContact?.whatsappNumber) {
          setWhatsappNumber(String(data.siteContact.whatsappNumber).replace(/\D/g, ""));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (isOpen) {
      setFormData((prev) => ({
        ...prev,
        testType:
          defaultTestName ||
          prev.testType ||
          testList[0]?.name ||
          TEST_PACKAGES[0]?.name ||
          "Complete Blood Count (CBC)",
        prefDate: prev.prefDate || getTodayISO(),
        timeSlot: prev.timeSlot || "Morning (6:00 AM – 9:00 AM)",
      }));
      setSubmitError("");
    } else {
      const timer = setTimeout(() => {
        setStep("form");
        setErrors({});
        setSubmitError("");
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [isOpen, defaultTestName, testList]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const errs: { [key: string]: string } = {};
    if (!formData.fullName.trim() || formData.fullName.trim().length < 2) {
      errs.fullName = "Please enter patient's full name (at least 2 letters).";
    }
    const cleanedMobile = formData.mobile.replace(/\D/g, "").slice(-10);
    if (!/^[6-9]\d{9}$/.test(cleanedMobile)) {
      errs.mobile = "Please enter a valid 10-digit mobile number.";
    }
    if (!formData.testType) errs.testType = "Please select a test or package.";
    if (!formData.prefDate) errs.prefDate = "Please pick a preferred date.";
    if (!formData.timeSlot) errs.timeSlot = "Please choose a preferred time slot.";
    if (!formData.address.trim() || formData.address.trim().length < 4) {
      errs.address = "Please enter complete home collection address.";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const getInitials = (name: string): string => {
    if (!name) return "PT";
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "PT";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const formatDate = (isoStr: string): string => {
    if (!isoStr) return "Today";
    try {
      const parts = isoStr.includes("-") ? isoStr.split("-") : isoStr.split("/");
      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      if (parts.length === 3) {
        if (parts[0].length === 4) {
          return `${parseInt(parts[2], 10)} ${months[parseInt(parts[1], 10) - 1] || parts[1]} ${parts[0]}`;
        }
        return `${parseInt(parts[0], 10)} ${months[parseInt(parts[1], 10) - 1] || parts[1]} ${parts[2]}`;
      }
      return isoStr;
    } catch {
      return isoStr;
    }
  };

  const openWhatsAppBooking = async (pass: BookingPassData, imageDataUrl?: string) => {
    const targetImg = imageDataUrl || cardImageSrc;
    if (targetImg && typeof navigator !== "undefined") {
      try {
        const res = await fetch(targetImg);
        const blob = await res.blob();
        const file = new File(
          [blob],
          `karim-path-lab-receipt-${pass.refCode.replace(/[^a-zA-Z0-9]/g, "")}.png`,
          { type: "image/png" }
        );

        // 1. Native Share Sheet (Mobile Android/iOS): sends ONLY the Receipt Image without text
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
          });
          setWaShareHint("Receipt parchi WhatsApp par share ho gayi!");
          return;
        }

        // 2. Desktop fallback: Copy receipt image to clipboard so user can Ctrl+V in WhatsApp Web
        if (navigator.clipboard && typeof ClipboardItem !== "undefined") {
          await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
          setWaShareHint("Receipt parchi copy ho gayi hai! WhatsApp chat khulne par Ctrl+V (Paste) karke send karein.");
        }
      } catch {
        // Ignore abort/clipboard permission errors and fall back to wa.me
      }
    }

    const waUrl = `https://wa.me/${whatsappNumber || LAB_CONTACT.phoneRaw}`;
    const win = window.open(waUrl, "_blank");
    if (!win) {
      window.location.href = waUrl;
    }
  };

  const handleFormSubmit = async (mode: "whatsapp" | "pass") => {
    setSubmitError("");
    setWaShareHint("");
    if (!validateForm()) return;
    setIsSubmitting(true);
    setPrepStage(1);
    setStep("preparing");

    try {
      const refCode = `#KPL-${Math.floor(100000 + Math.random() * 900000)}`;
      const priceObj = getPriceForTest(formData.testType);
      const matched = testList.find((t) => t.name.toLowerCase() === formData.testType.toLowerCase());
      const finalPrice = matched ? matched.price : priceObj.price;
      const finalOrigPrice = matched ? matched.originalPrice || matched.price : priceObj.original;
      const prettyDate = formatDate(formData.prefDate);
      const cleanedMobile = formData.mobile.replace(/\D/g, "").slice(-10);

      const bookingPass: BookingPassData = {
        refCode,
        name: formData.fullName.trim(),
        initials: getInitials(formData.fullName),
        mobile: cleanedMobile,
        test: formData.testType,
        date: prettyDate,
        slot: formData.timeSlot,
        address: formData.address.trim(),
        price: finalPrice,
        originalPrice: finalOrigPrice,
        visitMode,
      };

      setPassData(bookingPass);

      fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          refCode,
          fullName: bookingPass.name,
          mobile: bookingPass.mobile,
          testType: bookingPass.test,
          prefDate: bookingPass.date,
          timeSlot: bookingPass.slot,
          address: bookingPass.address,
          price: bookingPass.price,
          originalPrice: bookingPass.originalPrice,
        }),
      }).catch(() => {});

      await new Promise((r) => setTimeout(r, 350));
      setPrepStage(2);

      const logoImg = await new Promise<HTMLImageElement | null>((resolve) => {
        if (typeof window === "undefined") return resolve(null);
        try {
          const img = new Image();
          img.src = activeLogo || "/images/karim-logo.png";
          if (img.complete) return resolve(img);
          img.onload = () => resolve(img);
          img.onerror = () => resolve(null);
          setTimeout(() => resolve(null), 350);
        } catch {
          resolve(null);
        }
      });

      const canvas = generateBookingCardCanvas(bookingPass, logoImg);
      const dataUrl = canvas.toDataURL("image/png");
      setCardImageSrc(dataUrl);

      setPrepStage(3);
      await new Promise((r) => setTimeout(r, 400));

      const fileName = `karim-path-lab-receipt-${bookingPass.name.replace(/[^a-zA-Z0-9]/g, "-").toLowerCase()}.png`;
      try {
        const link = document.createElement("a");
        link.href = dataUrl;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } catch {}

      setStep("card");
      if (mode === "whatsapp") {
        await openWhatsAppBooking(bookingPass, dataUrl);
      }
    } catch {
      setStep("form");
      setSubmitError("Could not generate pass card. Please check your inputs and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleManualDownload = () => {
    if (!cardImageSrc || !passData) return;
    const fileName = `karim-path-lab-receipt-${passData.name.replace(/[^a-zA-Z0-9]/g, "-").toLowerCase()}.png`;
    const link = document.createElement("a");
    link.href = cardImageSrc;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-white sm:max-w-2xl max-h-[90vh] overflow-y-auto p-0">
        <DialogHeader className="px-6 pt-6 pb-4 pr-14">
          <DialogTitle className="font-display flex items-center gap-2 text-lg">
            <span>{step === "form" ? "Book Home Visit & Generate Receipt" : "Official Booking Receipt (Parchi)"}</span>
            <Badge variant="outline" className="text-primary border-primary/30 bg-emerald-50/50 font-mono text-[10px]">
              {activeOfferBadge}
            </Badge>
          </DialogTitle>
          <DialogDescription className="text-xs">
            {step === "form"
              ? "Fill patient details and choose WhatsApp booking or instant thermal receipt download."
              : "Booking confirmed! Your ATM-style booking receipt has been generated and downloaded."}
          </DialogDescription>
        </DialogHeader>

        <Separator />

        <div className="px-6 pb-6 pt-4 space-y-4">
          {submitError && (
            <div className="p-3 bg-destructive/10 border border-destructive/30 rounded-lg text-xs text-destructive font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          {step === "form" ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleFormSubmit("whatsapp");
              }}
              className="space-y-4"
            >
              {/* Visit Type Toggle: Home Collection vs Lab Visit */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider">
                  Collection Type *
                </Label>
                <div className="grid grid-cols-2 gap-2.5">
                  <Button
                    type="button"
                    variant={visitMode === "home" ? "default" : "outline"}
                    onClick={() => {
                      setVisitMode("home");
                      if (formData.address.startsWith("Walk-in at Karim Path Lab")) {
                        setFormData((prev) => ({ ...prev, address: "" }));
                      }
                    }}
                    className="gap-2 text-xs h-10"
                  >
                    <Home className="w-3.5 h-3.5" />
                    <span>Home Collection</span>
                  </Button>
                  <Button
                    type="button"
                    variant={visitMode === "lab" ? "default" : "outline"}
                    onClick={() => {
                      setVisitMode("lab");
                      if (!formData.address.trim()) {
                        setFormData((prev) => ({
                          ...prev,
                          address: "Walk-in at Karim Path Lab, Jethuli, Patna",
                        }));
                      }
                    }}
                    className="gap-2 text-xs h-10"
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    <span>Visit Lab Center</span>
                  </Button>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="fullName" className="text-xs font-semibold uppercase tracking-wider">
                    Patient Full Name *
                  </Label>
                  <div className="relative">
                    <User className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <Input
                      id="fullName"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      placeholder="Enter Full Name"
                      className={`pl-9 ${errors.fullName ? "border-destructive" : ""}`}
                    />
                  </div>
                  {errors.fullName && <p className="text-xs text-destructive font-medium">{errors.fullName}</p>}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="mobile" className="text-xs font-semibold uppercase tracking-wider">
                    Mobile Number *
                  </Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono font-semibold text-muted-foreground">
                      +91
                    </span>
                    <Input
                      type="tel"
                      id="mobile"
                      name="mobile"
                      maxLength={10}
                      value={formData.mobile}
                      onChange={handleChange}
                      placeholder="10-Digit Mobile"
                      className={`pl-11 ${errors.mobile ? "border-destructive" : ""}`}
                    />
                  </div>
                  {errors.mobile && <p className="text-xs text-destructive font-medium">{errors.mobile}</p>}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="testType" className="text-xs font-semibold uppercase tracking-wider">
                  Select Test / Package *
                </Label>
                <select
                  id="testType"
                  name="testType"
                  value={formData.testType}
                  onChange={handleChange}
                  className={`flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    errors.testType ? "border-destructive" : ""
                  }`}
                >
                  {testList.map((t) => {
                    const orig = t.originalPrice || 400;
                    const saved = orig - t.price;
                    return (
                      <option key={t.id} value={t.name}>
                        {t.name} — ₹{t.price} ({t.badge || activeOfferBadge} · Save ₹{saved})
                      </option>
                    );
                  })}
                </select>
                {errors.testType && <p className="text-xs text-destructive font-medium">{errors.testType}</p>}
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="prefDate" className="text-xs font-semibold uppercase tracking-wider">
                    Preferred Date *
                  </Label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <Input
                      type="date"
                      id="prefDate"
                      name="prefDate"
                      value={formData.prefDate}
                      onChange={handleChange}
                      className={`pl-9 ${errors.prefDate ? "border-destructive" : ""}`}
                    />
                  </div>
                  {errors.prefDate && <p className="text-xs text-destructive font-medium">{errors.prefDate}</p>}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="timeSlot" className="text-xs font-semibold uppercase tracking-wider">
                    Time Slot *
                  </Label>
                  <div className="relative">
                    <Clock className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      id="timeSlot"
                      name="timeSlot"
                      value={formData.timeSlot}
                      onChange={handleChange}
                      className={`flex h-10 w-full rounded-md border border-input bg-white pl-9 pr-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        errors.timeSlot ? "border-destructive" : ""
                      }`}
                    >
                      <option value="Morning (6:00 AM – 9:00 AM)">Morning (6:00 AM – 9:00 AM)</option>
                      <option value="Forenoon (9:00 AM – 12:00 PM)">Forenoon (9:00 AM – 12:00 PM)</option>
                      <option value="Afternoon (12:00 PM – 4:00 PM)">Afternoon (12:00 PM – 4:00 PM)</option>
                      <option value="Evening (4:00 PM – 7:00 PM)">Evening (4:00 PM – 7:00 PM)</option>
                    </select>
                  </div>
                  {errors.timeSlot && <p className="text-xs text-destructive font-medium">{errors.timeSlot}</p>}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="address" className="text-xs font-semibold uppercase tracking-wider">
                  {visitMode === "home" ? "Full Address & Landmark (Patna) *" : "Lab Visit Location / Note *"}
                </Label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-muted-foreground absolute left-3 top-3 pointer-events-none" />
                  <Textarea
                    id="address"
                    name="address"
                    rows={3}
                    value={formData.address}
                    onChange={handleChange}
                    placeholder={
                      visitMode === "home"
                        ? "House / Flat No., Street, Landmark, Area (e.g. Kankarbagh, Boring Road)"
                        : "Walk-in at Karim Path Lab, Jethuli, Patna"
                    }
                    className={`pl-9 resize-none ${errors.address ? "border-destructive" : ""}`}
                  />
                </div>
                {errors.address && <p className="text-xs text-destructive font-medium">{errors.address}</p>}
              </div>

              <div className="flex items-center gap-2 p-3 bg-emerald-50/50 border border-primary/20 rounded-lg text-foreground text-xs font-medium">
                <Sparkles className="w-4 h-4 text-primary shrink-0" />
                <span>FLAT 20% Discount auto-applied to your test fee &amp; digital pass.</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <Button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleFormSubmit("whatsapp")}
                  className="bg-[#25D366] hover:bg-[#20ba59] text-white gap-2 font-display"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <MessageCircle className="w-4 h-4" />}
                  <span>Book via WhatsApp</span>
                </Button>

                <Button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleFormSubmit("pass")}
                  className="gap-2 font-display"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                  <span>Book &amp; Get Digital Pass</span>
                </Button>
              </div>
            </form>
          ) : step === "preparing" ? (
            <div className="py-10 px-4 flex flex-col items-center justify-center text-center space-y-5">
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-primary/20 flex items-center justify-center relative">
                <Sparkles className="w-7 h-7 text-primary animate-pulse" />
                <Loader2 className="w-5 h-5 text-primary animate-spin absolute -bottom-1.5 -right-1.5 bg-white rounded-full p-0.5 border border-border" />
              </div>

              <div className="space-y-1.5">
                <h3 className="font-display font-bold text-lg text-foreground">
                  Preparing Your Booking Card...
                </h3>
                <p className="text-xs text-muted-foreground max-w-xs">
                  Please wait a moment while we confirm your slot and design your official HD Digital Pass.
                </p>
              </div>

              <div className="w-full max-w-xs space-y-2 text-left bg-slate-50 border border-border rounded-xl p-3.5 text-xs">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className={`w-4 h-4 shrink-0 ${prepStage >= 1 ? "text-primary" : "text-muted-foreground/40"}`} />
                  <span className={prepStage >= 1 ? "font-medium text-foreground" : "text-muted-foreground"}>
                    Saving booking &amp; slot confirmation
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {prepStage >= 2 ? (
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                  ) : (
                    <Loader2 className="w-4 h-4 text-primary animate-spin shrink-0" />
                  )}
                  <span className={prepStage >= 2 ? "font-medium text-foreground" : "text-muted-foreground"}>
                    Creating HD Digital Pass Card
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {prepStage >= 3 ? (
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                  ) : (
                    <Loader2 className="w-4 h-4 text-muted-foreground/50 animate-spin shrink-0" />
                  )}
                  <span className={prepStage >= 3 ? "font-medium text-foreground" : "text-muted-foreground"}>
                    Ready to send on WhatsApp
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-emerald-50/50 border border-primary/20 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                  <span className="font-semibold text-foreground">Booking Confirmed &amp; Pass Downloaded</span>
                </div>
                {passData && (
                  <Badge variant="outline" className="font-mono text-primary border-primary/30 bg-white">
                    {passData.refCode}
                  </Badge>
                )}
              </div>

              <div className="rounded-xl border border-border overflow-hidden bg-[#e6ebf2] p-3 flex justify-center">
                {cardImageSrc ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={cardImageSrc}
                    alt="Karim Path Lab Official Thermal Booking Receipt"
                    className="w-full max-w-[340px] h-auto block rounded-lg"
                  />
                ) : (
                  <div className="h-64 flex items-center justify-center text-sm text-muted-foreground">
                    Generating receipt...
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Button type="button" onClick={handleManualDownload} className="gap-2 font-display">
                  <Download className="w-4 h-4" />
                  <span>Download Receipt (PNG)</span>
                </Button>
                {passData && (
                    <Button
                      type="button"
                      onClick={() => openWhatsAppBooking(passData)}
                      className="bg-[#25D366] hover:bg-[#20ba59] text-white gap-2 font-display"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Send Receipt on WhatsApp</span>
                    </Button>
                  )}
              </div>

              {waShareHint && (
                <div className="rounded-lg bg-emerald-50 border border-primary/20 px-3 py-2 text-[11px] text-primary font-medium text-center">
                  {waShareHint}
                </div>
              )}

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-2">
                <p className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <MessageCircle className="w-3.5 h-3.5 text-[#25D366] shrink-0" />
                  <span>WhatsApp par Receipt Share karne ka Process:</span>
                </p>
                <ol className="list-decimal list-inside space-y-1 text-slate-600 text-[11px] leading-relaxed">
                  <li>
                    <strong className="text-slate-800">Mobile par:</strong> &ldquo;Send Receipt on WhatsApp&rdquo; dabate hi Share menu khulega — WhatsApp select karke seedha parchi image bhej dein.
                  </li>
                  <li>
                    <strong className="text-slate-800">Computer / Laptop par:</strong> Receipt automatically clipboard me copy aur download ho jaati hai. WhatsApp chat khulne par <kbd className="px-1.5 py-0.5 bg-white border border-slate-300 rounded text-[10px] font-mono">Ctrl + V</kbd> (Paste) karein ya downloaded PNG attach karke Send karein.
                  </li>
                </ol>
              </div>

              <Button type="button" variant="outline" onClick={onClose} className="w-full gap-2 font-display">
                <CheckCircle2 className="w-4 h-4 text-primary" />
                <span>Done / Close</span>
              </Button>

              <Separator />

              <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setStep("form")}
                  className="text-primary gap-1 px-0"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Book Another Visit / Edit Details</span>
                </Button>
                <span className="text-[11px] text-muted-foreground">Auto-downloaded · Pass Verified</span>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
