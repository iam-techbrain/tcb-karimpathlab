import { NextResponse } from "next/server";
import {
  getServices,
  upsertService,
  deleteService,
  applyDiscountToAll,
  getHospitals,
  upsertHospital,
  deleteHospital,
  getPartnerLabs,
  upsertPartnerLab,
  deletePartnerLab,
  getSetting,
  setSetting,
  getBookings,
  updateBookingStatus,
  deleteBooking,
  getSubscriptionPlans,
  upsertSubscriptionPlan,
  deleteSubscriptionPlan,
  getDatabaseStats,
  forceReseedD1,
} from "@/lib/d1";
import defaultServiceAreas from "@/data/serviceAreas.json";

export const runtime = "nodejs";

export async function GET() {
  try {
    const [
      services,
      hospitals,
      labs,
      bookings,
      subscriptionPlans,
      logoUrl,
      globalOffer,
      heroHighlights,
      siteContact,
      serviceAreas,
      dbStats,
    ] = await Promise.all([
      getServices(),
      getHospitals(),
      getPartnerLabs(),
      getBookings(),
      getSubscriptionPlans(),
      getSetting("logo_url", "/images/karim-logo.png"),
      getSetting("global_offer", {
        enabled: true,
        discountPercentage: 20,
        badgeText: "20% OFF",
        title: "FLAT 20% OFF ON ALL LAB PACKAGES",
      }),
      getSetting("hero_highlights", [
        { id: "hl-1", title: "Zero Home Fee", subtitle: "Free collection", icon: "CheckCircle2" },
        { id: "hl-2", title: "Fast Reports", subtitle: "6 to 12 Hours", icon: "Clock" },
        { id: "hl-3", title: "FLAT 20% OFF", subtitle: "All packages", icon: "BadgePercent" },
      ]),
      getSetting("site_contact", {
        companyName: "Karim Path Lab",
        phlebotomist: "Saba Hussain",
        callingNumber: "+91 72772 69501",
        whatsappNumber: "917277269501",
        email: "sabakarim00786@gmail.com",
        address: "Jethuli, Patna, Bihar - 803201",
        description:
          "Registered diagnostic service headquartered in Patna, Bihar. Providing sample collection across all major service areas.",
      }),
      getSetting("service_areas", defaultServiceAreas),
      getDatabaseStats(),
    ]);

    return NextResponse.json({
      services,
      hospitals,
      labs,
      bookings,
      subscriptionPlans,
      logoUrl,
      globalOffer,
      heroHighlights,
      siteContact,
      serviceAreas,
      database: dbStats,
      databaseSource: dbStats.activeSource,
      updatedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("Database query error:", error);
    return NextResponse.json(
      { error: "Database query failed", details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      type,
      item,
      logoUrl,
      globalOffer,
      heroHighlights,
      siteContact,
      serviceAreas,
      action,
      discountPercentage,
    } = body;

    if (action === "seed_database" || action === "sync_to_d1") {
      const result = await forceReseedD1();
      const dbStats = await getDatabaseStats();
      return NextResponse.json({
        success: true,
        message: `Database seeded & verified on ${result.source}!`,
        database: dbStats,
      });
    }

    if (type === "logo" || logoUrl !== undefined) {
      const newLogo = item?.logoUrl || logoUrl || "/images/karim-logo.png";
      await setSetting("logo_url", newLogo);
    }

    if (type === "offer" || globalOffer !== undefined || action === "apply_discount") {
      const existing = await getSetting("global_offer", {
        enabled: true,
        discountPercentage: 20,
        badgeText: "20% OFF",
        title: "FLAT 20% OFF ON ALL LAB PACKAGES",
      });
      const targetOffer = globalOffer || item || existing;
      const disc =
        discountPercentage !== undefined
          ? Number(discountPercentage)
          : Number(targetOffer.discountPercentage || 20);
      targetOffer.discountPercentage = disc;
      targetOffer.badgeText = disc > 0 ? `${disc}% OFF` : "Regular Price";
      targetOffer.enabled = disc > 0;

      await setSetting("global_offer", targetOffer);
      await applyDiscountToAll(disc);
    }

    if (type === "hero_highlights" || heroHighlights !== undefined) {
      const nextHighlights = Array.isArray(heroHighlights)
        ? heroHighlights
        : Array.isArray(item)
        ? item
        : [];
      await setSetting("hero_highlights", nextHighlights);
    }

    if (type === "site_settings" || siteContact !== undefined || serviceAreas !== undefined) {
      if (siteContact !== undefined) await setSetting("site_contact", siteContact);
      if (serviceAreas !== undefined) await setSetting("service_areas", serviceAreas);
    }

    if (type && item) {
      if (type === "service") {
        await upsertService(item);
      } else if (type === "hospital") {
        await upsertHospital(item);
      } else if (type === "lab") {
        await upsertPartnerLab(item);
      } else if (type === "booking" && item.id && item.status) {
        await updateBookingStatus(item.id, item.status);
      } else if (type === "subscription") {
        await upsertSubscriptionPlan(item);
      }
    }

    const [services, hospitals, labs, bookings, subscriptionPlans, database] = await Promise.all([
      getServices(),
      getHospitals(),
      getPartnerLabs(),
      getBookings(),
      getSubscriptionPlans(),
      getDatabaseStats(),
    ]);

    return NextResponse.json({
      success: true,
      message: "Database updated and stored successfully",
      database,
      services,
      hospitals,
      labs,
      bookings,
      subscriptionPlans,
    });
  } catch (error: any) {
    console.error("Database write error:", error);
    return NextResponse.json(
      { error: "Failed to store in database", details: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");
    const id = searchParams.get("id");

    if (!type || !id) {
      return NextResponse.json({ error: "Missing type or id parameter" }, { status: 400 });
    }

    if (type === "service") await deleteService(id);
    else if (type === "hospital") await deleteHospital(id);
    else if (type === "lab") await deletePartnerLab(id);
    else if (type === "booking") await deleteBooking(id);
    else if (type === "subscription") await deleteSubscriptionPlan(id);

    const [services, hospitals, labs, bookings, subscriptionPlans, database] = await Promise.all([
      getServices(),
      getHospitals(),
      getPartnerLabs(),
      getBookings(),
      getSubscriptionPlans(),
      getDatabaseStats(),
    ]);

    return NextResponse.json({
      success: true,
      message: `${type} deleted from database permanently`,
      services,
      hospitals,
      labs,
      bookings,
      subscriptionPlans,
      database,
    });
  } catch (error: any) {
    console.error("Database delete error:", error);
    return NextResponse.json(
      { error: "Failed to delete from database", details: error.message },
      { status: 500 }
    );
  }
}
