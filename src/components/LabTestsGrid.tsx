"use client";

import React, { useState, useMemo } from "react";
import {
  Activity,
  FlaskConical,
  TestTube2,
  Dna,
  HeartPulse,
  Thermometer,
  Award,
  ArrowRight,
  Search,
  Droplets,
  Clock,
  Utensils,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import { TEST_PACKAGES } from "@/data/testsData";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

interface LabTestsGridProps {
  onOpenBooking: (testName?: string) => void;
}

const CONDITION_FILTERS = [
  { id: "all", label: "All Tests" },
  { id: "blood", label: "Blood & Fever" },
  { id: "thyroid", label: "Thyroid" },
  { id: "liver", label: "Liver" },
  { id: "kidney", label: "Kidney" },
  { id: "heart", label: "Heart & Lipid" },
  { id: "full", label: "Full Body" },
];

function getTestLabMeta(test: any) {
  const lower = (test.name || "").toLowerCase();
  const isFullBody = Boolean(test.featured) || lower.includes("complete") || lower.includes("full");
  const needsFasting = lower.includes("lipid") || lower.includes("sugar") || isFullBody;

  let condition = "blood";
  if (isFullBody) condition = "full";
  else if (lower.includes("thyroid")) condition = "thyroid";
  else if (lower.includes("liver") || lower.includes("lft")) condition = "liver";
  else if (lower.includes("kidney") || lower.includes("kft")) condition = "kidney";
  else if (lower.includes("lipid") || lower.includes("heart")) condition = "heart";

  return {
    sample: isFullBody ? "Blood & Urine" : "Blood Sample",
    reportTime: isFullBody ? "12 Hours" : "6–12 Hours",
    fasting: needsFasting ? "10–12 Hr Fasting" : "No Fasting",
    condition,
  };
}

export default function LabTestsGrid({ onOpenBooking }: LabTestsGridProps) {
  const getTestIcon = (iconName: string) => {
    switch (iconName) {
      case "Activity":
        return <Activity className="w-5 h-5 text-primary" />;
      case "FlaskConical":
        return <FlaskConical className="w-5 h-5 text-primary" />;
      case "TestTube2":
        return <TestTube2 className="w-5 h-5 text-amber-600" />;
      case "Dna":
        return <Dna className="w-5 h-5 text-sky-600" />;
      case "HeartPulse":
        return <HeartPulse className="w-5 h-5 text-indigo-600" />;
      case "Thermometer":
        return <Thermometer className="w-5 h-5 text-rose-600" />;
      default:
        return <Award className="w-5 h-5 text-primary" />;
    }
  };

  const TESTS_PER_PAGE = 6;

  const [testList, setTestList] = useState<any[]>(TEST_PACKAGES);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCondition, setActiveCondition] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(TESTS_PER_PAGE);

  React.useEffect(() => {
    fetch("/api/admin/data")
      .then((res) => res.json())
      .then((data) => {
        if (data.services && data.services.length > 0) {
          setTestList(data.services);
        }
      })
      .catch(() => {});
  }, []);

  const filteredTests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return testList.filter((t) => {
      const meta = getTestLabMeta(t);
      const matchesCondition = activeCondition === "all" || meta.condition === activeCondition;
      const matchesSearch =
        !q ||
        (t.name || "").toLowerCase().includes(q) ||
        (t.description || "").toLowerCase().includes(q) ||
        (t.category || "").toLowerCase().includes(q) ||
        String(t.price || "").includes(q);
      return matchesCondition && matchesSearch;
    });
  }, [testList, searchQuery, activeCondition]);

  const regularTests = filteredTests.filter((t) => !t.featured);
  const totalPages = Math.max(1, Math.ceil(regularTests.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const visibleRegularTests = regularTests.slice(startIndex, startIndex + pageSize);
  const remainingAfterCurrent = Math.max(0, regularTests.length - (startIndex + visibleRegularTests.length));
  const featuredPackage = filteredTests.find((t) => t.featured);

  const goToPage = (page: number) => {
    const next = Math.max(1, Math.min(page, totalPages));
    setCurrentPage(next);
  };

  const handleLoadMore = () => {
    setPageSize((prev) => prev + TESTS_PER_PAGE);
    setCurrentPage(1);
  };

  return (
    <section id="tests" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 scroll-mt-20">
      <div className="text-center max-w-2xl mx-auto mb-8 space-y-2">
        <h2 className="font-display font-extrabold text-2xl sm:text-4xl text-foreground">
          Popular Tests &amp; Packages
        </h2>
        <p className="text-muted-foreground text-sm sm:text-base">
          Search by test name or filter by health condition — doorstep sample pickup &amp; NABL reports.
        </p>
      </div>

      {/* Search + Health Condition Filters */}
      <div className="max-w-3xl mx-auto mb-10 space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
              setPageSize(TESTS_PER_PAGE);
            }}
            placeholder="Search blood tests, CBC, Thyroid, LFT, KFT, Dengue..."
            className="pl-10 pr-10 h-11 bg-white"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setCurrentPage(1);
                setPageSize(TESTS_PER_PAGE);
              }}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1 rounded-full"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {CONDITION_FILTERS.map((filter) => (
            <Button
              key={filter.id}
              type="button"
              size="sm"
              variant={activeCondition === filter.id ? "default" : "outline"}
              onClick={() => {
                setActiveCondition(filter.id);
                setCurrentPage(1);
                setPageSize(TESTS_PER_PAGE);
              }}
              className="rounded-full text-xs h-8 px-3.5"
            >
              {filter.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Empty State */}
      {filteredTests.length === 0 ? (
        <Card className="bg-white max-w-md mx-auto text-center">
          <CardContent className="p-8 space-y-3">
            <p className="font-display font-bold text-base text-foreground">No matching tests found</p>
            <p className="text-xs text-muted-foreground">
              Try a different keyword or reset filters to view all lab tests.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchQuery("");
                setActiveCondition("all");
              }}
            >
              Show All Tests
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleRegularTests.map((test) => {
            const saved = test.originalPrice - test.price;
            const meta = getTestLabMeta(test);
            return (
              <Card
                key={test.id}
                className="bg-white flex flex-col justify-between hover:border-primary/40 transition-colors"
              >
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start mb-2">
                    <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center border border-emerald-100">
                      {getTestIcon(test.icon)}
                    </div>
                    <Badge
                      variant="outline"
                      className="text-primary border-primary/30 bg-emerald-50/50 font-mono text-[11px]"
                    >
                      {test.badge || "20% OFF"}
                    </Badge>
                  </div>
                  <CardTitle className="font-display text-lg">{test.name}</CardTitle>
                  <CardDescription className="text-xs">{test.description}</CardDescription>
                </CardHeader>

                <CardContent className="pt-0 space-y-4">
                  {/* Lab Metadata Pills */}
                  <div className="flex flex-wrap gap-2 text-[11px] text-muted-foreground">
                    <span className="inline-flex items-center gap-1 bg-muted/50 px-2 py-0.5 rounded-md">
                      <Droplets className="w-3 h-3 text-primary" />
                      {meta.sample}
                    </span>
                    <span className="inline-flex items-center gap-1 bg-muted/50 px-2 py-0.5 rounded-md">
                      <Clock className="w-3 h-3 text-primary" />
                      {meta.reportTime}
                    </span>
                    <span className="inline-flex items-center gap-1 bg-muted/50 px-2 py-0.5 rounded-md">
                      <Utensils className="w-3 h-3 text-primary" />
                      {meta.fasting}
                    </span>
                  </div>

                  <Separator />

                  <div className="flex items-baseline gap-2">
                    <span className="font-display font-bold text-2xl text-foreground">₹{test.price}</span>
                    <span className="text-xs text-muted-foreground line-through">₹{test.originalPrice}</span>
                    <span className="text-xs font-mono text-primary font-semibold ml-auto">
                      Save ₹{saved}
                    </span>
                  </div>
                </CardContent>

                <CardFooter>
                  <Button
                    variant="outline"
                    onClick={() => onOpenBooking(test.name)}
                    className="w-full gap-1.5 font-display"
                  >
                    <span>Book {test.name.split(" ")[0]} Test</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </CardFooter>
              </Card>
            );
          })}

          {/* Previous / Next Pagination + More Controls */}
          {(totalPages > 1 || pageSize > TESTS_PER_PAGE || regularTests.length > 0) && (
            <div className="sm:col-span-2 lg:col-span-3 space-y-3 pt-3">
              {(totalPages > 1 || pageSize > TESTS_PER_PAGE) && (
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {totalPages > 1 && (
                    <>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={safePage <= 1}
                        onClick={() => goToPage(safePage - 1)}
                        className="gap-1 font-display"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Previous</span>
                      </Button>

                      <div className="flex items-center gap-1">
                        {Array.from({ length: totalPages }, (_, idx) => idx + 1)
                          .filter(
                            (p) =>
                              p === 1 ||
                              p === totalPages ||
                              Math.abs(p - safePage) <= 1
                          )
                          .reduce<(number | "ellipsis")[]>((acc, p, idx, arr) => {
                            if (idx > 0 && p - arr[idx - 1] > 1) {
                              acc.push("ellipsis");
                            }
                            acc.push(p);
                            return acc;
                          }, [])
                          .map((item, idx) =>
                            item === "ellipsis" ? (
                              <span
                                key={`ellipsis-${idx}`}
                                className="px-2 text-xs text-muted-foreground select-none"
                              >
                                ...
                              </span>
                            ) : (
                              <Button
                                key={item}
                                type="button"
                                size="sm"
                                variant={item === safePage ? "default" : "outline"}
                                onClick={() => goToPage(item)}
                                className="w-8 h-8 p-0 font-mono text-xs"
                              >
                                {item}
                              </Button>
                            )
                          )}
                      </div>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={safePage >= totalPages}
                        onClick={() => goToPage(safePage + 1)}
                        className="gap-1 font-display"
                      >
                        <span>Next</span>
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </>
                  )}

                  {remainingAfterCurrent > 0 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleLoadMore}
                      className="font-display border-primary/40 text-primary hover:bg-emerald-50/60"
                    >
                      More (+{Math.min(TESTS_PER_PAGE, remainingAfterCurrent)})
                    </Button>
                  )}

                  {pageSize > TESTS_PER_PAGE && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setPageSize(TESTS_PER_PAGE);
                        setCurrentPage(1);
                      }}
                      className="text-xs text-muted-foreground hover:text-foreground"
                    >
                      Reset ({TESTS_PER_PAGE}/page)
                    </Button>
                  )}
                </div>
              )}

              <p className="text-center text-xs text-muted-foreground font-mono">
                {regularTests.length > 0
                  ? `Showing ${startIndex + 1}–${startIndex + visibleRegularTests.length} of ${regularTests.length} tests (Page ${safePage} of ${totalPages})`
                  : `Showing ${filteredTests.length} ${filteredTests.length === 1 ? "test" : "tests"}`}
                {searchQuery.trim() ? ` for "${searchQuery.trim()}"` : ""}
              </p>
            </div>
          )}

          {/* Featured Package */}
          {featuredPackage && (
            <Card
              id="packages"
              className="sm:col-span-2 lg:col-span-3 bg-white border-2 border-primary scroll-mt-24"
            >
              <CardContent className="p-6 sm:p-8 grid md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-8 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className="bg-primary text-white font-mono text-xs">{featuredPackage.badge}</Badge>
                    <Badge variant="secondary" className="font-mono text-xs">
                      20% OFF
                    </Badge>
                    <Badge variant="outline" className="font-mono text-[11px]">
                      Blood &amp; Urine · 10–12 Hr Fasting · 12 Hrs Report
                    </Badge>
                  </div>
                  <h3 className="font-display font-bold text-xl sm:text-2xl text-foreground">
                    {featuredPackage.name}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {featuredPackage.description}
                  </p>
                </div>

                <div className="md:col-span-4 text-left md:text-right space-y-3">
                  <div>
                    <span className="text-xs text-muted-foreground line-through block">
                      MRP ₹{featuredPackage.originalPrice}
                    </span>
                    <span className="font-display font-extrabold text-3xl text-foreground">
                      ₹{featuredPackage.price}
                    </span>
                  </div>
                  <Button onClick={() => onOpenBooking(featuredPackage.name)} className="w-full gap-2 font-display">
                    <span>Book Full Body Package</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </section>
  );
}
