"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Home,
  Activity,
  Building2,
  FlaskConical,
  Percent,
  Image as ImageIcon,
  Search,
  Plus,
  Trash2,
  Edit2,
  Save,
  LogOut,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Sliders,
  Upload,
  RefreshCw,
  Database,
  Copy,
  CalendarCheck,
  Menu,
  Check,
} from "lucide-react";
import { TestPackage, ConnectedHospital, PartnerLab } from "@/types/booking";
import { SUPABASE_SQL_SCHEMA } from "@/lib/schemaSql";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

type AdminNav =
  | "home"
  | "services"
  | "offers"
  | "logo"
  | "hospitals"
  | "labs"
  | "bookings"
  | "settings";

export default function AdminDashboardPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [activeNav, setActiveNav] = useState<AdminNav>("home");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Data states
  const [services, setServices] = useState<TestPackage[]>([]);
  const [hospitals, setHospitals] = useState<ConnectedHospital[]>([]);
  const [labs, setLabs] = useState<PartnerLab[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [dbInfo, setDbInfo] = useState<any>(null);
  const [showSqlModal, setShowSqlModal] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);
  const [syncingSupabase, setSyncingSupabase] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [bookingSearch, setBookingSearch] = useState("");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("all");

  // Logo state
  const [logoUrl, setLogoUrl] = useState<string>("/images/karim-logo.png");
  const [newLogoInput, setNewLogoInput] = useState<string>("");
  const [savingLogo, setSavingLogo] = useState(false);

  // Offer state
  const [globalOffer, setGlobalOffer] = useState({
    enabled: true,
    discountPercentage: 20,
    badgeText: "20% OFF",
    title: "FLAT 20% OFF ON ALL LAB PACKAGES",
  });
  const [applyingOffer, setApplyingOffer] = useState(false);

  // Hero Highlights state
  const [heroHighlights, setHeroHighlights] = useState<
    { id: string; title: string; subtitle: string; icon: string }[]
  >([
    { id: "hl-1", title: "Zero Home Fee", subtitle: "Free collection", icon: "CheckCircle2" },
    { id: "hl-2", title: "Fast Reports", subtitle: "6 to 12 Hours", icon: "Clock" },
    { id: "hl-3", title: "FLAT 20% OFF", subtitle: "All packages", icon: "BadgePercent" },
  ]);
  const [savingHighlights, setSavingHighlights] = useState(false);

  // Site Contact & Service Areas
  const [siteContact, setSiteContact] = useState({
    companyName: "Karim Path Lab",
    phlebotomist: "Saba Hussain",
    callingNumber: "+91 72772 69501",
    whatsappNumber: "917277269501",
    email: "sabakarim00786@gmail.com",
    address: "Jethuli, Patna, Bihar - 803201",
    description:
      "Registered diagnostic service headquartered in Patna, Bihar. Providing doorstep sample pick-up across all major service areas.",
  });
  const [serviceAreasJson, setServiceAreasJson] = useState<string>(
    JSON.stringify(
      {
        country: "India",
        states: [
          {
            name: "Bihar",
            cities: [
              {
                name: "Patna",
                areas: [
                  "Jethuli (803201)",
                  "Kankarbagh",
                  "Boring Road",
                  "Rajendra Nagar",
                  "Patna City",
                  "Danapur",
                  "Phulwari Sharif",
                ],
              },
            ],
          },
        ],
      },
      null,
      2
    )
  );
  const [savingSettings, setSavingSettings] = useState(false);

  // Modal state
  const [modalMode, setModalMode] = useState<"add" | "edit" | null>(null);
  const [modalType, setModalType] = useState<"service" | "hospital" | "lab">("service");
  const [savingModal, setSavingModal] = useState(false);

  const [serviceForm, setServiceForm] = useState<Partial<TestPackage>>({
    name: "",
    price: 320,
    originalPrice: 400,
    discountPercentage: 20,
    description: "",
    badge: "20% OFF",
    icon: "Activity",
    featured: false,
  });

  const [hospitalForm, setHospitalForm] = useState<Partial<ConnectedHospital>>({
    name: "",
    location: "",
    type: "Multi-Specialty Hospital",
    specialities: [],
    doctorNetworkCount: 20,
    badge: "Connected Partner",
    isFeatured: true,
  });
  const [specialitiesInput, setSpecialitiesInput] = useState("");

  const [labForm, setLabForm] = useState<Partial<PartnerLab>>({
    name: "",
    accreditation: "NABL & CAP Certified",
    category: "National Reference Laboratory",
    description: "",
    turnaroundTime: "6 – 12 Hours",
    badge: "Certified Partner",
    isFeatured: true,
  });

  const showToast = (type: "success" | "error", text: string) => {
    setStatusMessage({ type, text });
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const fetchData = async () => {
    try {
      const res = await fetch("/api/admin/data");
      const data = await res.json();
      if (data.services) setServices(data.services);
      if (data.hospitals) setHospitals(data.hospitals);
      if (data.labs) setLabs(data.labs);
      if (data.bookings) setBookings(data.bookings);
      if (data.database) setDbInfo(data.database);
      if (data.logoUrl) {
        setLogoUrl(data.logoUrl);
        setNewLogoInput(data.logoUrl);
      }
      if (data.globalOffer) setGlobalOffer(data.globalOffer);
      if (Array.isArray(data.heroHighlights)) setHeroHighlights(data.heroHighlights);
      if (data.siteContact) setSiteContact(data.siteContact);
      if (data.serviceAreas) setServiceAreasJson(JSON.stringify(data.serviceAreas, null, 2));
    } catch {
      showToast("error", "Failed to load live data from server");
    }
  };

  useEffect(() => {
    const checkAuthAndFetch = async () => {
      const clientAuth =
        typeof window !== "undefined" && localStorage.getItem("kpl_admin_auth") === "true";

      if (clientAuth) {
        setAuthenticated(true);
        setLoading(false);
        fetchData();
      }

      try {
        const res = await fetch("/api/admin/auth");
        const data = await res.json();

        if (!data.authenticated && !clientAuth) {
          router.replace("/admin/login");
          return;
        }
        setAuthenticated(true);
        setLoading(false);
        if (!clientAuth) {
          fetchData();
        }
      } catch {
        if (!clientAuth) {
          router.replace("/admin/login");
        }
      } finally {
        setLoading(false);
      }
    };
    checkAuthAndFetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/auth", { method: "DELETE" });
    } catch {}
    if (typeof window !== "undefined") {
      localStorage.removeItem("kpl_admin_auth");
    }
    router.push("/admin/login");
  };

  const handleSyncToSupabase = async () => {
    setSyncingSupabase(true);
    try {
      const res = await fetch("/api/admin/data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "sync_to_supabase" }),
      });
      const data = await res.json();
      if (data.success) {
        showToast("success", data.message || "Synced to Supabase!");
        await fetchData();
      } else {
        showToast("error", data.message || "Supabase sync requires SQL setup.");
      }
    } catch {
      showToast("error", "Supabase sync failed");
    } finally {
      setSyncingSupabase(false);
    }
  };

  const handleApplyDiscount = async (percentage: number) => {
    setApplyingOffer(true);
    try {
      const res = await fetch("/api/admin/data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "apply_discount",
          discountPercentage: percentage,
          globalOffer: {
            enabled: percentage > 0,
            discountPercentage: percentage,
            badgeText: percentage > 0 ? `${percentage}% OFF` : "Regular Price",
            title:
              percentage > 0
                ? `FLAT ${percentage}% OFF ON ALL LAB PACKAGES`
                : "Standard Diagnostic Rates",
          },
        }),
      });
      if (res.ok) {
        await fetchData();
        showToast("success", `Applied ${percentage}% discount across all tests.`);
      } else {
        showToast("error", "Failed to apply discount");
      }
    } catch {
      showToast("error", "Error applying discount");
    } finally {
      setApplyingOffer(false);
    }
  };

  const handleSaveHighlights = async () => {
    setSavingHighlights(true);
    try {
      const res = await fetch("/api/admin/data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "hero_highlights", heroHighlights }),
      });
      if (res.ok) {
        showToast("success", "Hero highlights updated!");
      } else {
        showToast("error", "Failed to save hero highlights");
      }
    } catch {
      showToast("error", "Error saving hero highlights");
    } finally {
      setSavingHighlights(false);
    }
  };

  const handleSaveLogo = async () => {
    setSavingLogo(true);
    try {
      const res = await fetch("/api/admin/data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "logo", logoUrl: newLogoInput }),
      });
      if (res.ok) {
        setLogoUrl(newLogoInput);
        showToast("success", "Brand logo updated!");
      } else {
        showToast("error", "Failed to update logo");
      }
    } catch {
      showToast("error", "Error updating logo");
    } finally {
      setSavingLogo(false);
    }
  };

  const handleLogoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        setNewLogoInput(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    let parsedAreas: any;
    try {
      parsedAreas = JSON.parse(serviceAreasJson);
    } catch {
      showToast("error", "Invalid JSON in Service Areas Tree.");
      return;
    }

    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "site_settings",
          siteContact,
          serviceAreas: parsedAreas,
        }),
      });
      if (res.ok) {
        showToast("success", "Settings & Service Areas saved!");
      } else {
        showToast("error", "Failed to save settings");
      }
    } catch {
      showToast("error", "Error saving settings");
    } finally {
      setSavingSettings(false);
    }
  };

  const handleUpdateBookingStatus = async (id: string, status: string) => {
    try {
      const res = await fetch("/api/admin/data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "booking", item: { id, status } }),
      });
      if (res.ok) {
        setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
        showToast("success", "Booking status updated!");
      }
    } catch {
      showToast("error", "Failed to update booking");
    }
  };

  const handleDeleteItem = async (type: "service" | "hospital" | "lab" | "booking", id: string) => {
    try {
      const res = await fetch(`/api/admin/data?type=${type}&id=${id}`, { method: "DELETE" });
      if (res.ok) {
        await fetchData();
        showToast("success", "Item deleted.");
      } else {
        showToast("error", "Failed to delete item");
      }
    } catch {
      showToast("error", "Error deleting item");
    }
  };

  const openAddModal = (type: "service" | "hospital" | "lab") => {
    setModalType(type);
    setModalMode("add");
    if (type === "service") {
      setServiceForm({
        id: `srv-${Date.now()}`,
        name: "",
        price: 320,
        originalPrice: 400,
        discountPercentage: globalOffer.discountPercentage || 20,
        description: "",
        badge: globalOffer.badgeText || "20% OFF",
        icon: "Activity",
        featured: false,
      });
    } else if (type === "hospital") {
      setHospitalForm({
        id: `hosp-${Date.now()}`,
        name: "",
        location: "",
        type: "Multi-Specialty Hospital",
        specialities: [],
        doctorNetworkCount: 20,
        badge: "Connected Partner",
        isFeatured: true,
      });
      setSpecialitiesInput("Cardiology, Pathology");
    } else {
      setLabForm({
        id: `lab-${Date.now()}`,
        name: "",
        accreditation: "NABL & CAP Certified",
        category: "Reference Lab",
        description: "",
        turnaroundTime: "6 – 12 Hours",
        badge: "Certified Partner",
        isFeatured: true,
      });
    }
  };

  const openEditModal = (type: "service" | "hospital" | "lab", item: any) => {
    setModalType(type);
    setModalMode("edit");
    if (type === "service") {
      setServiceForm(item);
    } else if (type === "hospital") {
      setHospitalForm(item);
      setSpecialitiesInput((item.specialities || []).join(", "));
    } else {
      setLabForm(item);
    }
  };

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingModal(true);
    try {
      let itemPayload: any = {};
      if (modalType === "service") itemPayload = serviceForm;
      else if (modalType === "hospital") {
        itemPayload = {
          ...hospitalForm,
          specialities: specialitiesInput
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
        };
      } else {
        itemPayload = labForm;
      }

      const res = await fetch("/api/admin/data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: modalType, item: itemPayload }),
      });

      if (res.ok) {
        await fetchData();
        setModalMode(null);
        showToast("success", "Saved successfully!");
      } else {
        showToast("error", "Failed to save item");
      }
    } catch {
      showToast("error", "Error saving item");
    } finally {
      setSavingModal(false);
    }
  };

  const navItems: { id: AdminNav; label: string; icon: React.ReactNode; count?: number | string }[] = [
    { id: "home", label: "Overview", icon: <Home className="w-4 h-4" /> },
    { id: "services", label: "Lab Tests", icon: <Activity className="w-4 h-4" />, count: services.length },
    { id: "offers", label: "Offers & Highlights", icon: <Percent className="w-4 h-4" />, count: `${globalOffer.discountPercentage}%` },
    { id: "bookings", label: "Bookings", icon: <CalendarCheck className="w-4 h-4" />, count: bookings.length },
    { id: "hospitals", label: "Hospitals", icon: <Building2 className="w-4 h-4" />, count: hospitals.length },
    { id: "labs", label: "Partner Labs", icon: <FlaskConical className="w-4 h-4" />, count: labs.length },
    { id: "logo", label: "Brand Logo", icon: <ImageIcon className="w-4 h-4" /> },
    { id: "settings", label: "Settings", icon: <Sliders className="w-4 h-4" /> },
  ];

  const filteredServices = services.filter(
    (s) =>
      (s.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.description || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredBookings = bookings.filter((b) => {
    const q = bookingSearch.toLowerCase();
    const matchText =
      !q ||
      (b.fullName || "").toLowerCase().includes(q) ||
      (b.mobile || "").toLowerCase().includes(q) ||
      (b.refCode || "").toLowerCase().includes(q);
    const matchStatus = bookingStatusFilter === "all" || b.status === bookingStatusFilter;
    return matchText && matchStatus;
  });

  if (loading || !authenticated) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center text-xs text-muted-foreground">
        Loading admin dashboard...
      </div>
    );
  }

  const SidebarContent = (
    <div className="flex flex-col h-full bg-white">
      <div className="h-16 px-4 flex items-center gap-2.5 border-b border-border shrink-0">
        <div className="w-8 h-8 rounded-full overflow-hidden border border-border shrink-0">
          <Image src={logoUrl} alt="Logo" width={32} height={32} className="w-full h-full object-cover" unoptimized />
        </div>
        <div className="min-w-0">
          <p className="font-display font-bold text-sm text-foreground truncate">{siteContact.companyName}</p>
          <p className="text-[11px] text-primary font-medium">Admin Portal</p>
        </div>
      </div>

      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="space-y-1">
          {navItems.map((item) => {
            const active = activeNav === item.id;
            return (
              <Button
                key={item.id}
                variant={active ? "default" : "ghost"}
                onClick={() => {
                  setActiveNav(item.id);
                  setMobileNavOpen(false);
                }}
                className={`w-full justify-between h-9 px-3 text-xs font-medium ${
                  active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                {item.count !== undefined && (
                  <Badge
                    variant={active ? "secondary" : "outline"}
                    className={`text-[10px] px-1.5 py-0 font-mono ${
                      active ? "bg-white/20 text-white border-0" : ""
                    }`}
                  >
                    {item.count}
                  </Badge>
                )}
              </Button>
            );
          })}
        </nav>
      </ScrollArea>

      <div className="p-3 border-t border-border space-y-2 shrink-0">
        <Button variant="outline" size="sm" asChild className="w-full justify-start gap-2 text-xs">
          <Link href="/">
            <ExternalLink className="w-3.5 h-3.5 text-primary" />
            View Live Website
          </Link>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLogout}
          className="w-full justify-start gap-2 text-xs text-destructive hover:text-destructive hover:bg-destructive/10"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </Button>
      </div>
    </div>
  );

  return (
    <div
      className="min-h-screen flex bg-white text-foreground"
      style={
        {
          "--primary": "221 83% 53%",
          "--primary-foreground": "0 0% 100%",
          "--ring": "221 83% 53%",
          "--accent": "214 100% 97%",
          "--accent-foreground": "221 83% 40%",
        } as React.CSSProperties
      }
    >
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 border-r border-border shrink-0 h-screen sticky top-0">
        {SidebarContent}
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Header */}
        <header className="h-16 border-b border-border bg-white px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="lg:hidden h-9 w-9">
                  <Menu className="w-4 h-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-64 bg-white">
                <SheetHeader className="sr-only">
                  <SheetTitle>Admin Navigation</SheetTitle>
                </SheetHeader>
                {SidebarContent}
              </SheetContent>
            </Sheet>
            <h1 className="font-display font-bold text-base sm:text-lg text-foreground">
              {navItems.find((n) => n.id === activeNav)?.label || "Admin"}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant="outline" className="hidden sm:inline-flex text-primary border-primary/30 bg-blue-50/50 text-xs font-mono">
              {globalOffer.discountPercentage}% OFF Active
            </Badge>
            <Button variant="outline" size="sm" onClick={fetchData} className="gap-1.5 text-xs">
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Refresh</span>
            </Button>
          </div>
        </header>

        {/* Body */}
        <ScrollArea className="flex-1">
          <main className="p-4 sm:p-6 max-w-6xl mx-auto space-y-6">
            {statusMessage && (
              <div
                className={`p-3.5 rounded-lg border text-xs font-medium flex items-center gap-2 ${
                  statusMessage.type === "success"
                    ? "bg-blue-50 border-primary/30 text-primary"
                    : "bg-destructive/10 border-destructive/30 text-destructive"
                }`}
              >
                {statusMessage.type === "success" ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{statusMessage.text}</span>
              </div>
            )}

            {/* TAB: OVERVIEW */}
            {activeNav === "home" && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                  <Card className="bg-white shadow-card">
                    <CardContent className="p-4">
                      <p className="text-[11px] font-mono text-muted-foreground uppercase">Tests</p>
                      <p className="font-display font-bold text-2xl text-foreground mt-1">{services.length}</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-white shadow-card">
                    <CardContent className="p-4">
                      <p className="text-[11px] font-mono text-muted-foreground uppercase">Discount</p>
                      <p className="font-display font-bold text-2xl text-primary mt-1">
                        {globalOffer.discountPercentage}%
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-white shadow-card">
                    <CardContent className="p-4">
                      <p className="text-[11px] font-mono text-muted-foreground uppercase">Hospitals</p>
                      <p className="font-display font-bold text-2xl text-foreground mt-1">{hospitals.length}</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-white shadow-card">
                    <CardContent className="p-4">
                      <p className="text-[11px] font-mono text-muted-foreground uppercase">Partner Labs</p>
                      <p className="font-display font-bold text-2xl text-foreground mt-1">{labs.length}</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-white shadow-card col-span-2 sm:col-span-1">
                    <CardContent className="p-4">
                      <p className="text-[11px] font-mono text-muted-foreground uppercase">Bookings</p>
                      <p className="font-display font-bold text-2xl text-foreground mt-1">{bookings.length}</p>
                    </CardContent>
                  </Card>
                </div>

                {/* Database Sync Card */}
                <Card className="bg-white shadow-card border-primary/20">
                  <CardContent className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Database className="w-4 h-4 text-primary" />
                        <h2 className="font-display font-bold text-base text-foreground">
                          Database &amp; Cloud Sync
                        </h2>
                        <Badge variant="outline" className="text-[10px] font-mono text-primary border-primary/30">
                          {dbInfo?.activeSource || "SQLite + Supabase"}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Sync local SQLite tables with Supabase Cloud or copy the SQL schema.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button variant="outline" size="sm" onClick={() => setShowSqlModal(true)} className="text-xs">
                        View SQL Schema
                      </Button>
                      <Button size="sm" onClick={handleSyncToSupabase} disabled={syncingSupabase} className="gap-1.5 text-xs">
                        <RefreshCw className={`w-3.5 h-3.5 ${syncingSupabase ? "animate-spin" : ""}`} />
                        <span>{syncingSupabase ? "Syncing..." : "Sync to Supabase"}</span>
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Recent Tests Table */}
                <Card className="bg-white shadow-card">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                    <div>
                      <CardTitle className="font-display text-base">Live Tests &amp; Pricing</CardTitle>
                      <CardDescription className="text-xs">Current rates shown on the website</CardDescription>
                    </div>
                    <Button size="sm" onClick={() => openAddModal("service")} className="gap-1.5 text-xs">
                      <Plus className="w-3.5 h-3.5" />
                      Add Test
                    </Button>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Test Name</TableHead>
                          <TableHead className="text-right">MRP</TableHead>
                          <TableHead className="text-right">Offer Price</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {services.slice(0, 6).map((s) => (
                          <TableRow key={s.id}>
                            <TableCell className="font-medium text-xs">{s.name}</TableCell>
                            <TableCell className="text-right text-xs text-muted-foreground line-through">
                              ₹{s.originalPrice}
                            </TableCell>
                            <TableCell className="text-right text-xs font-bold text-primary">
                              ₹{s.price}
                            </TableCell>
                            <TableCell className="text-right">
                              <Button variant="ghost" size="icon" onClick={() => openEditModal("service", s)} className="h-8 w-8">
                                <Edit2 className="w-3.5 h-3.5" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* TAB: LAB TESTS */}
            {activeNav === "services" && (
              <Card className="bg-white shadow-card">
                <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <CardTitle className="font-display text-lg">Lab Tests &amp; Packages</CardTitle>
                    <CardDescription className="text-xs">Manage tests, prices, and badges</CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="relative w-56">
                      <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                      <Input
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search tests..."
                        className="pl-8 h-9 text-xs"
                      />
                    </div>
                    <Button size="sm" onClick={() => openAddModal("service")} className="gap-1.5 text-xs">
                      <Plus className="w-3.5 h-3.5" />
                      Add Test
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Test Name</TableHead>
                        <TableHead>Badge</TableHead>
                        <TableHead className="text-right">MRP</TableHead>
                        <TableHead className="text-right">Price</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredServices.map((s) => (
                        <TableRow key={s.id}>
                          <TableCell>
                            <p className="font-medium text-xs text-foreground">{s.name}</p>
                            <p className="text-[11px] text-muted-foreground truncate max-w-xs">{s.description}</p>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-[10px] font-mono">
                              {s.badge || "20% OFF"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right text-xs text-muted-foreground line-through">
                            ₹{s.originalPrice}
                          </TableCell>
                          <TableCell className="text-right text-xs font-bold text-primary">
                            ₹{s.price}
                          </TableCell>
                          <TableCell className="text-right space-x-1">
                            <Button variant="ghost" size="icon" onClick={() => openEditModal("service", s)} className="h-8 w-8">
                              <Edit2 className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteItem("service", s.id)}
                              className="h-8 w-8 text-destructive hover:text-destructive"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            )}

            {/* TAB: OFFERS & HERO HIGHLIGHTS */}
            {activeNav === "offers" && (
              <div className="space-y-6">
                <Card className="bg-white shadow-card">
                  <CardHeader>
                    <CardTitle className="font-display text-lg">Global Discount Controller</CardTitle>
                    <CardDescription className="text-xs">
                      Apply a percentage discount across all tests automatically
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                      {[20, 15, 25, 30, 0].map((pct) => {
                        const isSelected = globalOffer.discountPercentage === pct;
                        return (
                          <Button
                            key={pct}
                            variant={isSelected ? "default" : "outline"}
                            disabled={applyingOffer}
                            onClick={() => handleApplyDiscount(pct)}
                            className="h-auto py-3 flex-col items-start gap-0.5"
                          >
                            <span className="font-mono font-bold text-sm">
                              {pct === 0 ? "0% (MRP)" : `${pct}% OFF`}
                            </span>
                            <span className={`text-[10px] ${isSelected ? "text-white/80" : "text-muted-foreground"}`}>
                              {pct === 20 ? "Recommended" : pct === 0 ? "Reset" : "Apply all"}
                            </span>
                          </Button>
                        );
                      })}
                    </div>

                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Test Name</TableHead>
                          <TableHead className="text-right">MRP</TableHead>
                          <TableHead className="text-right">Final Price</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {services.map((s) => (
                          <TableRow key={s.id}>
                            <TableCell className="text-xs font-medium">{s.name}</TableCell>
                            <TableCell className="text-right text-xs text-muted-foreground line-through">
                              ₹{s.originalPrice}
                            </TableCell>
                            <TableCell className="text-right text-xs font-bold text-primary">
                              ₹{s.price}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>

                {/* Hero Highlights Manager */}
                <Card className="bg-white shadow-card">
                  <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <CardTitle className="font-display text-lg">Hero Highlights Manager</CardTitle>
                      <CardDescription className="text-xs">
                        Add, edit, or remove highlight cards shown below the Hero section
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setHeroHighlights((prev) => [
                            ...prev,
                            {
                              id: `hl-${Date.now()}`,
                              title: "New Highlight",
                              subtitle: "Short detail",
                              icon: "CheckCircle2",
                            },
                          ])
                        }
                        className="gap-1.5 text-xs"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        disabled={savingHighlights}
                        onClick={handleSaveHighlights}
                        className="gap-1.5 text-xs"
                      >
                        <Save className="w-3.5 h-3.5" />
                        {savingHighlights ? "Saving..." : "Save Highlights"}
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {heroHighlights.map((hl, idx) => (
                      <div key={hl.id} className="grid sm:grid-cols-12 gap-3 items-center p-3 rounded-lg border border-border">
                        <div className="sm:col-span-4">
                          <Input
                            value={hl.title}
                            onChange={(e) => {
                              const val = e.target.value;
                              setHeroHighlights((prev) =>
                                prev.map((item, i) => (i === idx ? { ...item, title: val } : item))
                              );
                            }}
                            placeholder="Title"
                            className="h-9 text-xs"
                          />
                        </div>
                        <div className="sm:col-span-4">
                          <Input
                            value={hl.subtitle}
                            onChange={(e) => {
                              const val = e.target.value;
                              setHeroHighlights((prev) =>
                                prev.map((item, i) => (i === idx ? { ...item, subtitle: val } : item))
                              );
                            }}
                            placeholder="Subtitle"
                            className="h-9 text-xs"
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <Select
                            value={hl.icon}
                            onValueChange={(val) =>
                              setHeroHighlights((prev) =>
                                prev.map((item, i) => (i === idx ? { ...item, icon: val } : item))
                              )
                            }
                          >
                            <SelectTrigger className="h-9 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="CheckCircle2">Checkmark</SelectItem>
                              <SelectItem value="Clock">Clock</SelectItem>
                              <SelectItem value="BadgePercent">Discount</SelectItem>
                              <SelectItem value="ShieldCheck">Shield</SelectItem>
                              <SelectItem value="TestTube2">Test Tube</SelectItem>
                              <SelectItem value="FlaskConical">Lab Flask</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="sm:col-span-1 flex justify-end">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => setHeroHighlights((prev) => prev.filter((_, i) => i !== idx))}
                            className="h-8 w-8 text-destructive hover:text-destructive"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            )}

            {/* TAB: BOOKINGS */}
            {activeNav === "bookings" && (
              <Card className="bg-white shadow-card">
                <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <CardTitle className="font-display text-lg">Patient Bookings</CardTitle>
                    <CardDescription className="text-xs">Manage sample collection requests</CardDescription>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative w-48">
                      <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                      <Input
                        value={bookingSearch}
                        onChange={(e) => setBookingSearch(e.target.value)}
                        placeholder="Search patient..."
                        className="pl-8 h-9 text-xs"
                      />
                    </div>
                    <Select value={bookingStatusFilter} onValueChange={setBookingStatusFilter}>
                      <SelectTrigger className="w-40 h-9 text-xs">
                        <SelectValue placeholder="Filter status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Statuses</SelectItem>
                        <SelectItem value="Pending Confirmation">Pending Confirmation</SelectItem>
                        <SelectItem value="Confirmed">Confirmed</SelectItem>
                        <SelectItem value="Sample Collected">Sample Collected</SelectItem>
                        <SelectItem value="Report Sent">Report Sent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Ref</TableHead>
                        <TableHead>Patient</TableHead>
                        <TableHead>Test</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredBookings.map((b) => (
                        <TableRow key={b.id}>
                          <TableCell className="font-mono text-xs">{b.refCode}</TableCell>
                          <TableCell>
                            <p className="font-medium text-xs">{b.fullName}</p>
                            <p className="text-[11px] text-muted-foreground">{b.mobile}</p>
                          </TableCell>
                          <TableCell className="text-xs">{b.testType}</TableCell>
                          <TableCell>
                            <Select
                              value={b.status || "Pending Confirmation"}
                              onValueChange={(val) => handleUpdateBookingStatus(b.id, val)}
                            >
                              <SelectTrigger className="h-8 w-44 text-xs">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Pending Confirmation">Pending Confirmation</SelectItem>
                                <SelectItem value="Confirmed">Confirmed</SelectItem>
                                <SelectItem value="Sample Collected">Sample Collected</SelectItem>
                                <SelectItem value="Report Sent">Report Sent</SelectItem>
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteItem("booking", b.id)}
                              className="h-8 w-8 text-destructive hover:text-destructive"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                      {filteredBookings.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center text-xs text-muted-foreground py-8">
                            No bookings found.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            )}

            {/* TAB: HOSPITALS */}
            {activeNav === "hospitals" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-display font-bold text-lg">Connected Hospitals</h2>
                    <p className="text-xs text-muted-foreground">Manage partner hospitals</p>
                  </div>
                  <Button size="sm" onClick={() => openAddModal("hospital")} className="gap-1.5 text-xs">
                    <Plus className="w-3.5 h-3.5" />
                    Add Hospital
                  </Button>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {hospitals.map((h) => (
                    <Card key={h.id} className="bg-white shadow-card">
                      <CardHeader className="pb-2">
                        <CardTitle className="font-display text-base">{h.name}</CardTitle>
                        <CardDescription className="text-xs">{h.location}</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <p className="text-xs text-primary font-medium">{h.type}</p>
                        <div className="flex items-center justify-end gap-1 pt-2 border-t border-border">
                          <Button variant="ghost" size="sm" onClick={() => openEditModal("hospital", h)} className="text-xs h-8">
                            <Edit2 className="w-3.5 h-3.5 mr-1" /> Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteItem("hospital", h.id)}
                            className="text-xs h-8 text-destructive hover:text-destructive"
                          >
                            <Trash2 className="w-3.5 h-3.5 mr-1" /> Delete
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: PARTNER LABS */}
            {activeNav === "labs" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-display font-bold text-lg">Partner Diagnostic Labs</h2>
                    <p className="text-xs text-muted-foreground">Manage reference laboratories</p>
                  </div>
                  <Button size="sm" onClick={() => openAddModal("lab")} className="gap-1.5 text-xs">
                    <Plus className="w-3.5 h-3.5" />
                    Add Lab
                  </Button>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {labs.map((l) => (
                    <Card key={l.id} className="bg-white shadow-card">
                      <CardHeader className="pb-2">
                        <CardTitle className="font-display text-base">{l.name}</CardTitle>
                        <CardDescription className="text-xs">{l.accreditation}</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <p className="text-xs text-muted-foreground">{l.description}</p>
                        <div className="flex items-center justify-end gap-1 pt-2 border-t border-border">
                          <Button variant="ghost" size="sm" onClick={() => openEditModal("lab", l)} className="text-xs h-8">
                            <Edit2 className="w-3.5 h-3.5 mr-1" /> Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteItem("lab", l.id)}
                            className="text-xs h-8 text-destructive hover:text-destructive"
                          >
                            <Trash2 className="w-3.5 h-3.5 mr-1" /> Delete
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: BRAND LOGO */}
            {activeNav === "logo" && (
              <Card className="bg-white shadow-card max-w-xl">
                <CardHeader>
                  <CardTitle className="font-display text-lg">Brand Logo Manager</CardTitle>
                  <CardDescription className="text-xs">Upload or paste a logo URL</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full overflow-hidden border border-border bg-white shrink-0">
                      <Image
                        src={newLogoInput || logoUrl}
                        alt="Preview"
                        width={64}
                        height={64}
                        className="w-full h-full object-cover"
                        unoptimized
                      />
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleLogoFileUpload}
                      className="hidden"
                    />
                    <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} className="gap-1.5 text-xs">
                      <Upload className="w-3.5 h-3.5" />
                      Upload Image
                    </Button>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs">Logo URL</Label>
                    <Input value={newLogoInput} onChange={(e) => setNewLogoInput(e.target.value)} className="text-xs" />
                  </div>

                  <Button onClick={handleSaveLogo} disabled={savingLogo} className="gap-1.5 text-xs">
                    <Save className="w-3.5 h-3.5" />
                    {savingLogo ? "Saving..." : "Save Logo"}
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* TAB: SETTINGS */}
            {activeNav === "settings" && (
              <Card className="bg-white shadow-card">
                <CardHeader>
                  <CardTitle className="font-display text-lg">Site Settings &amp; Service Areas</CardTitle>
                  <CardDescription className="text-xs">
                    Manage company name, calling &amp; WhatsApp numbers, email, and Service Coverage Tree JSON
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSaveSettings} className="space-y-5">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label className="text-xs">Company Name</Label>
                        <Input
                          value={siteContact.companyName}
                          onChange={(e) => setSiteContact({ ...siteContact, companyName: e.target.value })}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs">Phlebotomist / Contact Person</Label>
                        <Input
                          value={siteContact.phlebotomist}
                          onChange={(e) => setSiteContact({ ...siteContact, phlebotomist: e.target.value })}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs">Calling Number</Label>
                        <Input
                          value={siteContact.callingNumber}
                          onChange={(e) => setSiteContact({ ...siteContact, callingNumber: e.target.value })}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs">WhatsApp Number (no +)</Label>
                        <Input
                          value={siteContact.whatsappNumber}
                          onChange={(e) => setSiteContact({ ...siteContact, whatsappNumber: e.target.value })}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs">Email</Label>
                        <Input
                          type="email"
                          value={siteContact.email}
                          onChange={(e) => setSiteContact({ ...siteContact, email: e.target.value })}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs">Headquarter Address</Label>
                        <Input
                          value={siteContact.address}
                          onChange={(e) => setSiteContact({ ...siteContact, address: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs">Contact Description</Label>
                      <Textarea
                        rows={2}
                        value={siteContact.description}
                        onChange={(e) => setSiteContact({ ...siteContact, description: e.target.value })}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs">Service Coverage Tree (JSON)</Label>
                      <Textarea
                        rows={10}
                        value={serviceAreasJson}
                        onChange={(e) => setServiceAreasJson(e.target.value)}
                        className="font-mono text-xs"
                      />
                    </div>

                    <Button type="submit" disabled={savingSettings} className="gap-1.5 text-xs">
                      <Save className="w-3.5 h-3.5" />
                      {savingSettings ? "Saving..." : "Save Settings"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}
          </main>
        </ScrollArea>

        {/* Footer */}
        <footer className="border-t border-border bg-white px-6 py-3 flex items-center justify-between text-xs text-muted-foreground">
          <span>© {new Date().getFullYear()} {siteContact.companyName}</span>
          <span>{dbInfo?.activeSource || "SQLite + Supabase"}</span>
        </footer>
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={modalMode !== null} onOpenChange={(open) => !open && setModalMode(null)}>
        <DialogContent className="bg-white sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display">
              {modalMode === "add" ? "Add" : "Edit"}{" "}
              {modalType === "service" ? "Lab Test" : modalType === "hospital" ? "Hospital" : "Partner Lab"}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Changes sync immediately to the live database.
            </DialogDescription>
          </DialogHeader>
          <Separator />
          <form onSubmit={handleSaveModal} className="space-y-4">
            {modalType === "service" && (
              <>
                <div className="space-y-1.5">
                  <Label className="text-xs">Test Name</Label>
                  <Input
                    required
                    value={serviceForm.name || ""}
                    onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs">Original MRP (₹)</Label>
                    <Input
                      type="number"
                      required
                      value={serviceForm.originalPrice || 0}
                      onChange={(e) => setServiceForm({ ...serviceForm, originalPrice: Number(e.target.value) })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Offer Price (₹)</Label>
                    <Input
                      type="number"
                      required
                      value={serviceForm.price || 0}
                      onChange={(e) => setServiceForm({ ...serviceForm, price: Number(e.target.value) })}
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Description</Label>
                  <Textarea
                    rows={3}
                    value={serviceForm.description || ""}
                    onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
                  />
                </div>
              </>
            )}

            {modalType === "hospital" && (
              <>
                <div className="space-y-1.5">
                  <Label className="text-xs">Hospital Name</Label>
                  <Input
                    required
                    value={hospitalForm.name || ""}
                    onChange={(e) => setHospitalForm({ ...hospitalForm, name: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Location</Label>
                  <Input
                    required
                    value={hospitalForm.location || ""}
                    onChange={(e) => setHospitalForm({ ...hospitalForm, location: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Specialities (comma separated)</Label>
                  <Input
                    value={specialitiesInput}
                    onChange={(e) => setSpecialitiesInput(e.target.value)}
                  />
                </div>
              </>
            )}

            {modalType === "lab" && (
              <>
                <div className="space-y-1.5">
                  <Label className="text-xs">Lab Name</Label>
                  <Input
                    required
                    value={labForm.name || ""}
                    onChange={(e) => setLabForm({ ...labForm, name: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Accreditation</Label>
                  <Input
                    required
                    value={labForm.accreditation || ""}
                    onChange={(e) => setLabForm({ ...labForm, accreditation: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Description</Label>
                  <Textarea
                    rows={3}
                    value={labForm.description || ""}
                    onChange={(e) => setLabForm({ ...labForm, description: e.target.value })}
                  />
                </div>
              </>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setModalMode(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={savingModal}>
                {savingModal ? "Saving..." : "Save"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* SQL Schema Dialog */}
      <Dialog open={showSqlModal} onOpenChange={setShowSqlModal}>
        <DialogContent className="bg-white sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-display">Supabase SQL Schema</DialogTitle>
            <DialogDescription className="text-xs">
              Run this in your Supabase SQL Editor to create all tables.
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="h-72 rounded-lg border border-border bg-muted/30 p-4">
            <pre className="text-[11px] font-mono whitespace-pre-wrap">{SUPABASE_SQL_SCHEMA}</pre>
          </ScrollArea>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                navigator.clipboard.writeText(SUPABASE_SQL_SCHEMA);
                setCopiedSql(true);
                setTimeout(() => setCopiedSql(false), 2000);
              }}
              className="gap-1.5 text-xs"
            >
              {copiedSql ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedSql ? "Copied!" : "Copy SQL"}
            </Button>
            <Button onClick={() => setShowSqlModal(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
