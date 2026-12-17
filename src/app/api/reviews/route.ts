import { NextResponse } from "next/server";
import { INITIAL_REVIEWS } from "@/data/testsData";
import { getReviews, insertReview } from "@/lib/d1";

export const runtime = "nodejs";

export async function GET() {
  try {
    let reviews = await getReviews();
    if (reviews.length === 0) {
      for (const rev of [...INITIAL_REVIEWS].reverse()) {
        await insertReview(rev);
      }
      reviews = await getReviews();
    }
    return NextResponse.json({
      success: true,
      reviews,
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

    await insertReview(newRev);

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
