import { NextResponse } from "next/server";
import { sendBookingToHubSpot } from "@/lib/hubspot";
import { insertBooking } from "@/lib/d1";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      refCode,
      fullName,
      mobile,
      testType,
      prefDate,
      timeSlot,
      address,
      price,
      originalPrice,
    } = body;

    if (!fullName || !mobile || !testType) {
      return NextResponse.json(
        { error: "Missing required patient fields (Full Name, Mobile & Test are required)" },
        { status: 400 }
      );
    }

    const bookingId =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `bk-${Date.now()}`;
    const bookingRef = refCode || `#KPL-${Math.floor(100000 + Math.random() * 900000)}`;
    const finalPrice = Number(price) || 0;
    const finalOrigPrice = Number(originalPrice) || finalPrice;

    await insertBooking({
      id: bookingId,
      refCode: bookingRef,
      fullName,
      mobile,
      testType,
      prefDate,
      timeSlot,
      address,
      price: finalPrice,
      originalPrice: finalOrigPrice,
      status: "Confirmed",
    });

    let hubspotResult = null;
    try {
      hubspotResult = await sendBookingToHubSpot({
        refCode: bookingRef,
        fullName,
        mobile,
        testType,
        prefDate,
        timeSlot,
        address,
        price: finalPrice,
        originalPrice: finalOrigPrice,
      });
    } catch (hsErr: any) {
      console.log("HubSpot forward error:", hsErr.message);
    }

    return NextResponse.json({
      success: true,
      refCode: bookingRef,
      message: "Patient sample collection booking confirmed and stored in database!",
      hubspot: hubspotResult,
    });
  } catch (error: any) {
    console.error("Booking API Error:", error);
    return NextResponse.json(
      { error: "Failed to process booking", details: error.message },
      { status: 500 }
    );
  }
}
