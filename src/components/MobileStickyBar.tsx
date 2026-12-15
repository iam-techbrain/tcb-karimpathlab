"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface MobileStickyBarProps {
  onOpenBooking: () => void;
}

export default function MobileStickyBar({ onOpenBooking }: MobileStickyBarProps) {
  return (
    <>
      <div className="fixed bottom-4 inset-x-4 z-30 md:hidden max-w-sm mx-auto">
        <Button
          onClick={onOpenBooking}
          size="lg"
          className="w-full justify-between rounded-xl shadow-lg font-display text-xs"
        >
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-white live-dot" />
            <span>Book Doorstep Test</span>
          </span>
          <Badge variant="secondary" className="bg-white/20 text-white border-0 text-[10px] font-mono">
            20% OFF
          </Badge>
        </Button>
      </div>
      <div className="h-16 md:hidden" />
    </>
  );
}
