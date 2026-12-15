"use client";

import React, { useState, useEffect } from "react";
import {
  Star,
  MessageSquarePlus,
  CheckCircle2,
  X,
  ThumbsUp,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { INITIAL_REVIEWS } from "@/data/testsData";
import { ReviewItem } from "@/types/booking";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";

export default function Testimonials() {
  const [reviews, setReviews] = useState<ReviewItem[]>(INITIAL_REVIEWS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [comment, setComment] = useState("");
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    fetch("/api/reviews")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.reviews) && data.reviews.length > 0) {
          setReviews(data.reviews);
        }
      })
      .catch(() => {});
  }, []);

  // Auto-scroll every 4 seconds (pauses on hover or while writing a review)
  useEffect(() => {
    if (isPaused || isFormOpen || reviews.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % reviews.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [isPaused, isFormOpen, reviews.length]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + reviews.length) % reviews.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % reviews.length);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !comment.trim()) {
      setErrorMsg("Please enter your name and feedback comment.");
      return;
    }

    const locString = location.trim() || "Verified Patient";

    const localRev: ReviewItem = {
      id: `rev-${Date.now()}`,
      name: name.trim(),
      location: locString,
      rating,
      comment: comment.trim(),
      date: "Just now",
      verified: true,
    };

    setReviews((prev) => [localRev, ...prev]);
    setCurrentIndex(0);
    setSubmittedSuccess(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          location: locString,
          rating,
          comment: comment.trim(),
        }),
      });
      const data = await res.json();
      if (data.success && data.review) {
        setReviews((prev) => [data.review, ...prev.filter((r) => r.id !== localRev.id)]);
      }
    } catch {
      // fallback already added locally
    }

    setTimeout(() => {
      setName("");
      setLocation("");
      setComment("");
      setRating(5);
      setSubmittedSuccess(false);
      setIsFormOpen(false);
    }, 1800);
  };

  const visibleReviews = Array.from(
    { length: Math.min(4, reviews.length) },
    (_, offset) => reviews[(currentIndex + offset) % reviews.length]
  );

  return (
    <section id="reviews" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 scroll-mt-20">
      {/* Centered Header */}
      <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
        <p className="font-mono text-xs text-primary uppercase font-semibold tracking-wider">
          Patient Reviews
        </p>
        <h2 className="font-display font-extrabold text-2xl sm:text-4xl text-foreground">
          Trusted by 2,500+ Families
        </h2>
        <p className="text-muted-foreground text-xs sm:text-sm">
          Real feedback from patients who used our pathology &amp; blood testing service.
        </p>
      </div>

      {/* 4-Card Auto-Scroll Slider */}
      {visibleReviews.length > 0 && (
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {visibleReviews.map((rev) => (
              <Card key={rev.id} className="bg-white shadow-sm flex flex-col justify-between">
                <CardContent className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-0.5 text-amber-400">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                        ))}
                      </div>
                      {rev.verified && (
                        <Badge
                          variant="outline"
                          className="gap-1 text-[10px] font-mono text-primary border-primary/30 bg-emerald-50/50"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          Verified
                        </Badge>
                      )}
                    </div>

                    <p className="text-xs text-muted-foreground leading-relaxed italic">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  </div>

                  <div>
                    <Separator className="mb-3" />
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-foreground truncate">{rev.name}</span>
                      <span className="text-muted-foreground truncate">{rev.location}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Controls + Dots */}
          <div className="mt-5 flex items-center justify-center gap-4">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={handlePrev}
              aria-label="Previous reviews"
              className="h-8 w-8 rounded-full bg-white"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>

            <div className="flex items-center gap-1.5">
              {reviews.map((rev, idx) => (
                <button
                  key={rev.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Go to review ${idx + 1}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === currentIndex ? "w-6 bg-primary" : "w-2 bg-border hover:bg-muted-foreground/40"
                  }`}
                />
              ))}
            </div>

            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={handleNext}
              aria-label="Next reviews"
              className="h-8 w-8 rounded-full bg-white"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Centered Bottom Write a Review CTA */}
      <div className="mt-8 flex justify-center">
        <Button
          onClick={() => setIsFormOpen(!isFormOpen)}
          className="gap-2 font-display text-xs px-6"
        >
          <MessageSquarePlus className="w-4 h-4" />
          <span>{isFormOpen ? "Close Review Form" : "Write a Review"}</span>
        </Button>
      </div>

      {/* Review Form Below Button */}
      {isFormOpen && (
        <Card className="bg-white mt-6 max-w-2xl mx-auto shadow-sm">
          <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-4">
            <div>
              <CardTitle className="font-display text-lg">Share Your Experience</CardTitle>
              <CardDescription className="text-xs mt-1">
                Help other patients know about our service &amp; report speed.
              </CardDescription>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setIsFormOpen(false)} aria-label="Close">
              <X className="w-4 h-4" />
            </Button>
          </CardHeader>
          <Separator />
          <CardContent className="pt-6">
            {submittedSuccess ? (
              <div className="p-6 border border-primary/30 bg-emerald-50/40 rounded-xl text-center space-y-2">
                <CheckCircle2 className="w-10 h-10 text-primary mx-auto" />
                <p className="font-display font-bold text-base text-foreground">
                  Thank You for Your Valuable Review!
                </p>
                <p className="text-xs text-muted-foreground">
                  Your feedback has been posted.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold uppercase tracking-wider">Your Rating *</Label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const isFilled = star <= (hoverRating || rating);
                      return (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          className="p-1 focus:outline-none transition-transform hover:scale-110 cursor-pointer"
                        >
                          <Star
                            className={`w-6 h-6 ${
                              isFilled ? "fill-amber-400 text-amber-400" : "text-slate-300"
                            }`}
                          />
                        </button>
                      );
                    })}
                    <span className="text-xs font-medium text-muted-foreground ml-2">{rating}/5</span>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="revName" className="text-xs font-semibold uppercase tracking-wider">
                      Your Name *
                    </Label>
                    <Input
                      id="revName"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your name"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="revLocation" className="text-xs font-semibold uppercase tracking-wider">
                      Location
                    </Label>
                    <Input
                      id="revLocation"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="Enter your city or area"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="revComment" className="text-xs font-semibold uppercase tracking-wider">
                    Your Review *
                  </Label>
                  <Textarea
                    id="revComment"
                    rows={3}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share your experience with our sample collection & reports..."
                    required
                  />
                </div>

                {errorMsg && <p className="text-xs text-destructive font-semibold">{errorMsg}</p>}

                <div className="pt-1">
                  <Button type="submit" className="gap-2 font-display text-xs">
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span>Post Review</span>
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      )}
    </section>
  );
}
