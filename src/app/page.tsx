"use client";

import React, { useState } from "react";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import LabTestsGrid from "@/components/LabTestsGrid";
import SubscriptionPlansSection from "@/components/SubscriptionPlansSection";
import PartnerNetworkSection from "@/components/PartnerNetworkSection";
import HowItWorks from "@/components/HowItWorks";
import WhatsAppFeatures from "@/components/WhatsAppFeatures";
import PhlebotomistCard from "@/components/PhlebotomistCard";
import Testimonials from "@/components/Testimonials";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import MobileStickyBar from "@/components/MobileStickyBar";
import BookingModal from "@/components/BookingModal/BookingModal";

export default function HomePage() {
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [selectedTest, setSelectedTest] = useState<string | undefined>(undefined);

  const handleOpenBooking = (testName?: string) => {
    setSelectedTest(testName);
    setIsBookingOpen(true);
  };

  const handleCloseBooking = () => {
    setIsBookingOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white overflow-x-hidden">
      <Navbar onOpenBooking={handleOpenBooking} />

      <main className="flex-1 bg-white min-w-0">
        <HeroSection onOpenBooking={handleOpenBooking} />
        <LabTestsGrid onOpenBooking={handleOpenBooking} />
        <SubscriptionPlansSection onOpenBooking={handleOpenBooking} />
        <PartnerNetworkSection onOpenBooking={handleOpenBooking} />
        <HowItWorks />
        <WhatsAppFeatures />
        <PhlebotomistCard />
        <Testimonials />
        <ContactSection />
      </main>

      <Footer onOpenBooking={handleOpenBooking} />

      <MobileStickyBar onOpenBooking={() => handleOpenBooking()} />

      <BookingModal
        isOpen={isBookingOpen}
        onClose={handleCloseBooking}
        defaultTestName={selectedTest}
      />
    </div>
  );
}
