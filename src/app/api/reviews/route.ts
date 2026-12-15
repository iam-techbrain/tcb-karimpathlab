import { NextResponse } from "next/server";
import { INITIAL_REVIEWS } from "@/data/testsData";
import { dbGetReviews, dbInsertReview } from "@/lib/db";
import { supabase } from "@/lib/supabase";

export const runtime = "nodejs";

export async function GET() {
  try {
    // 1. Try Supabase first
    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data && data.length > 0) {
      return NextResponse.json({
        success: true,
        source: "supabase",
        reviews: data.map((r: any) => ({
          id: r.id,
          name: r.name,
          location: r.location,
          rating: Number(r.rating),
          comment: r.comment,
          verified: Boolean(r.verified),
          date: r.date || "Just now",
        })),
      });
    }
  } catch {
    // fallback to SQLite below
  }

  try {
    // 2. SQLite fallback (seed initial reviews if fewer than 4)
    let localReviews = dbGetReviews();
    if (localReviews.length === 0) {
      for (const rev of [...INITIAL_REVIEWS].reverse()) {
        dbInsertReview(rev);
      }
      localReviews = dbGetReviews();
    } else if (!localReviews.some((r) => r.id === "rev-4")) {
      const fourth = INITIAL_REVIEWS.find((r) => r.id === "rev-4");
      if (fourth) {
        dbInsertReview(fourth);
        localReviews = dbGetReviews();
      }
    }
    return NextResponse.json({
      success: true,
      source: "sqlite",
      reviews: localReviews,
    });
  } catch {
    return NextResponse.json({
      success: true,
      source: "static",
      reviews: INITIAL_REVIEWS,
    });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, location, rating, comment } = body;

    if (!name || !comment || !rating) {
      return NextResponse.json(
        { error: "Name, rating and feedback comment are required" },
        { status: 400 }
      );
    }

    const numRating = Math.max(1, Math.min(5, parseInt(rating, 10) || 5));
    const id = `rev-${Date.now()}`;
    const newRev = {
      id,
      name: String(name).trim(),
      location: String(location || "Verified Patient").trim(),
      rating: numRating,
      comment: String(comment).trim(),
      verified: true,
      date: "Just now",
    };

    // Save to SQLite
    try {
      dbInsertReview(newRev);
    } catch {}

    // Save to Supabase
    try {
      await supabase.from("reviews").insert([
        {
          id: newRev.id,
          name: newRev.name,
          location: newRev.location,
          rating: newRev.rating,
          comment: newRev.comment,
          verified: newRev.verified,
          date: newRev.date,
        },
      ]);
    } catch {}

    return NextResponse.json({
      success: true,
      review: newRev,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to record review", details: error.message },
      { status: 500 }
    );
  }
}
