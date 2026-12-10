import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import QRCode from "qrcode";
import {
  QrCode,
  Download,
  Printer,
  Plus,
  Trash2,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  UtensilsCrossed,
  Flame,
  ChefHat,
  Receipt,
  Smartphone,
  MessageCircle,
  Loader2,
  Clock,
} from "lucide-react";
import SEO from "@/components/seo/SEO";
import { trackLead, trackContact } from "@/utils/metaPixel";

interface MenuItem {
  id: string;
  name: string;
  price: string;
  category: string;
}

interface CompactMenuPayload {
  r: string; // restaurant name
  t: string; // tagline
  tb?: string; // table number
  w?: string; // whatsapp number
  c: string; // accent hex
  i: Array<[string, string, string]>; // [name, price, category]
}

const SAMPLE_ITEMS: MenuItem[] = [
  { id: "1", name: "Classic Masala Chai", price: "30", category: "Beverages" },
  { id: "2", name: "Cold Coffee with Ice Cream", price: "110", category: "Beverages" },
  { id: "3", name: "Paneer Tikka Sandwich", price: "140", category: "Snacks" },
  { id: "4", name: "Crispy Peri-Peri Fries", price: "120", category: "Snacks" },
  { id: "5", name: "Margherita Cheese Pizza", price: "220", category: "Mains" },
];

const THEME_PRESETS = [
  { name: "Trinetra Gold", hex: "#c5a880" },
  { name: "Terracotta", hex: "#c26d5c" },
  { name: "Emerald", hex: "#10b981" },
  { name: "Royal Indigo", hex: "#6366f1" },
];

const WA_NUMBER = "918810721068";
const FORMSPREE_ID = "mbdbqbwy";

function encodeMenuPayload(payload: CompactMenuPayload): string {
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeMenuPayload(encoded: string): CompactMenuPayload | null {
  try {
    const padded = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as CompactMenuPayload;
    if (!parsed || typeof parsed.r !== "string" || !Array.isArray(parsed.i)) return null;
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Customer-facing mobile digital menu view when a generated QR code is scanned.
 */
function ScannedDigitalMenuView({ menu }: { menu: CompactMenuPayload }) {
  const grouped = useMemo(() => {
    const map = new Map<string, Array<{ name: string; price: string }>>();
    for (const [name, price, category] of menu.i) {
      const cat = category || "Menu";
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat)!.push({ name, price });
    }
    return Array.from(map.entries());
  }, [menu]);

  const cleanWa = (menu.w || "").replace(/\D/g, "");
  const waHref = cleanWa
    ? `https://wa.me/${cleanWa.length === 10 ? `91${cleanWa}` : cleanWa}?text=${encodeURIComponent(
        `Hi ${menu.r}, I scanned your QR menu${menu.tb ? ` (Table ${menu.tb})` : ""} and would like to place an order.`
      )}`
    : null;

  return (
    <div className="min-h-screen bg-[#0c0b0b] text-[#f5f2eb] pt-20 pb-16 px-4">
      <SEO
        title={`${menu.r} — Digital Menu | Trinetra`}
        description={`Explore ${menu.r}'s digital menu powered by Trinetra Restaurant OS.`}
        canonical="https://trinetradigitalsolution.com/free-qr-menu"
      />
      <div className="max-w-lg mx-auto">
        <div
          className="rounded-3xl border border-white/10 bg-[#141313] overflow-hidden shadow-2xl"
          style={{ borderTopColor: menu.c, borderTopWidth: "4px" }}
        >
          <div className="p-6 border-b border-white/10 text-center">
            {menu.tb && (
              <span
                className="inline-block px-3 py-1 rounded-full text-[11px] font-mono font-semibold uppercase tracking-widest mb-3"
                style={{ backgroundColor: `${menu.c}20`, color: menu.c }}
              >
                Table {menu.tb}
              </span>
            )}
            <h1 className="text-2xl sm:text-3xl font-bold font-display tracking-tight">
              {menu.r}
            </h1>
            {menu.t && <p className="text-sm text-white/60 mt-1">{menu.t}</p>}
          </div>

          <div className="p-6 space-y-6">
            {grouped.map(([category, items]) => (
              <div key={category}>
                <h2
                  className="text-xs font-mono uppercase tracking-[0.2em] font-semibold mb-3"
                  style={{ color: menu.c }}
                >
                  {category}
                </h2>
                <div className="space-y-2.5">
                  {items.map((item, idx) => (
                    <div
                      key={`${item.name}-${idx}`}
                      className="flex items-center justify-between py-2.5 px-3.5 rounded-xl bg-white/[0.03] border border-white/[0.06]"
                    >
                      <span className="text-sm font-medium text-white/90">{item.name}</span>
                      <span className="text-sm font-mono font-bold text-white">
                        ₹{item.price}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {waHref && (
            <div className="px-6 pb-6">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-12 rounded-xl flex items-center justify-center gap-2 font-semibold text-sm text-[#0c0b0b] transition-opacity hover:opacity-90"
                style={{ backgroundColor: menu.c }}
              >
                <MessageCircle className="w-4 h-4" />
                Order via WhatsApp
              </a>
            </div>
          )}

          <div className="px-6 py-4 bg-black/40 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/50">
            <span>Digital Menu powered by Trinetra</span>
            <Link
              to="/free-qr-menu"
              className="text-[#c5a880] hover:underline font-medium"
            >
              Create your own free QR menu →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

const QR_TOOL_SCHEMA = [
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Trinetra 1-Minute Free QR Menu Card Maker",
    url: "https://trinetradigitalsolution.com/free-qr-menu",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Any",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "INR",
    },
    publisher: {
      "@type": "Organization",
      name: "Trinetra Digital Solution",
      url: "https://trinetradigitalsolution.com",
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Trinetra Restaurant OS",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    description:
      "Complete Restaurant Operating System with live QR ordering, Kitchen Display System (KDS), POS, and billing. 6-Month Free Trial for the first 5 restaurants.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "INR",
      description: "6 Months Free Trial for the first 5 customers",
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "Is the 1-Minute QR Menu Card Maker really free?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes, creating and downloading your printable QR Menu Card is 100% free with no login or credit card required.",
        },
      },
      {
        "@type": "Question",
        name: "Who gets the 6-Month Free Trial of Trinetra Restaurant OS?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "The first 5 restaurants, cafes, or food outlets that claim early partner access receive 6 months of Trinetra Restaurant OS (live QR ordering, Kitchen Display, POS, and billing) completely free.",
        },
      },
    ],
  },
];

export default function FreeQrMenuPage() {
  const [searchParams] = useSearchParams();
  const encodedMenuParam = searchParams.get("m");
  const scannedMenu = useMemo(
    () => (encodedMenuParam ? decodeMenuPayload(encodedMenuParam) : null),
    [encodedMenuParam]
  );

  // Builder state
  const [restaurantName, setRestaurantName] = useState("Trinetra Cafe & Kitchen");
  const [tagline, setTagline] = useState("Freshly Brewed • Scan to View Menu");
  const [tableNumber, setTableNumber] = useState("04");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [accentColor, setAccentColor] = useState(THEME_PRESETS[0].hex);
  const [items, setItems] = useState<MenuItem[]>(SAMPLE_ITEMS);
  const [newItemName, setNewItemName] = useState("");
  const [newItemPrice, setNewItemPrice] = useState("");
  const [newItemCategory, setNewItemCategory] = useState("Specials");

  // QR & Conversion Flow state
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [downloaded, setDownloaded] = useState(false);

  // Trial claim form state
  const [ownerName, setOwnerName] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");
  const [submittingTrial, setSubmittingTrial] = useState(false);
  const [trialSubmitted, setTrialSubmitted] = useState(false);
  const [trialError, setTrialError] = useState<string | null>(null);

  const upsellRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  const menuUrl = useMemo(() => {
    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : "https://trinetradigitalsolution.com";
    const payload: CompactMenuPayload = {
      r: restaurantName.trim() || "My Restaurant",
      t: tagline.trim(),
      tb: tableNumber.trim() || undefined,
      w: whatsappNumber.trim() || undefined,
      c: accentColor,
      i: items
        .filter((item) => item.name.trim())
        .slice(0, 15)
        .map((item) => [item.name.trim(), item.price.trim() || "0", item.category.trim() || "Menu"]),
    };
    const encoded = encodeMenuPayload(payload);
    return `${origin}/free-qr-menu?m=${encoded}`;
  }, [restaurantName, tagline, tableNumber, whatsappNumber, accentColor, items]);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(menuUrl, {
      width: 520,
      margin: 2,
      color: {
        dark: "#111010",
        light: "#ffffff",
      },
      errorCorrectionLevel: "M",
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl("");
      });
    return () => {
      active = false;
    };
  }, [menuUrl]);

  if (scannedMenu) {
    return <ScannedDigitalMenuView menu={scannedMenu} />;
  }

  const handleAddItem = () => {
    if (!newItemName.trim()) return;
    setItems((prev) => [
      ...prev,
      {
        id: `${Date.now()}`,
        name: newItemName.trim(),
        price: newItemPrice.trim() || "99",
        category: newItemCategory.trim() || "Menu",
      },
    ]);
    setNewItemName("");
    setNewItemPrice("");
  };

  const handleRemoveItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleLoadSample = () => {
    setRestaurantName("Chai & Bite Cafe");
    setTagline("Fresh Snacks • Hot Chai • Fast Service");
    setTableNumber("01");
    setItems(SAMPLE_ITEMS);
  };

  const triggerRevealAndScroll = () => {
    setDownloaded(true);
    setTimeout(() => {
      upsellRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 150);
  };

  /**
   * Renders a print-ready Table-Tent PNG card on an offscreen canvas and triggers download.
   */
  const handleDownloadCardPng = async () => {
    if (!qrDataUrl) return;
    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 1260;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Background
    ctx.fillStyle = "#111010";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Top Accent Bar
    ctx.fillStyle = accentColor;
    ctx.fillRect(0, 0, canvas.width, 22);

    // Subtle Inner Border
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 3;
    ctx.strokeRect(36, 48, canvas.width - 72, canvas.height - 96);

    // Table badge
    if (tableNumber.trim()) {
      ctx.fillStyle = `${accentColor}28`;
      ctx.beginPath();
      ctx.roundRect(canvas.width / 2 - 110, 88, 220, 44, 22);
      ctx.fill();

      ctx.fillStyle = accentColor;
      ctx.font = "bold 22px monospace";
      ctx.textAlign = "center";
      ctx.fillText(`TABLE ${tableNumber.trim().toUpperCase()}`, canvas.width / 2, 118);
    }

    // Restaurant Name
    ctx.fillStyle = "#f5f2eb";
    ctx.font = "bold 48px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      (restaurantName.trim() || "My Restaurant").slice(0, 28),
      canvas.width / 2,
      tableNumber.trim() ? 195 : 145
    );

    // Tagline
    ctx.fillStyle = "rgba(245,242,235,0.68)";
    ctx.font = "24px sans-serif";
    ctx.fillText(
      (tagline.trim() || "Scan to view our digital menu").slice(0, 45),
      canvas.width / 2,
      tableNumber.trim() ? 242 : 192
    );

    // White QR Frame
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.roundRect(190, 290, 520, 520, 28);
    ctx.fill();

    // Draw QR image
    const qrImg = new Image();
    qrImg.onload = () => {
      ctx.drawImage(qrImg, 215, 315, 470, 470);

      // Scan Instruction
      ctx.fillStyle = accentColor;
      ctx.font = "bold 28px monospace";
      ctx.textAlign = "center";
      ctx.fillText("SCAN FOR DIGITAL MENU", canvas.width / 2, 880);

      ctx.fillStyle = "rgba(245,242,235,0.65)";
      ctx.font = "22px sans-serif";
      ctx.fillText(
        "Point your phone camera at the QR code",
        canvas.width / 2,
        925
      );

      // Mini Menu Highlights
      const previewItems = items.slice(0, 3);
      if (previewItems.length > 0) {
        ctx.fillStyle = "rgba(255,255,255,0.05)";
        ctx.beginPath();
        ctx.roundRect(110, 965, 680, 145, 18);
        ctx.fill();

        ctx.fillStyle = "rgba(245,242,235,0.5)";
        ctx.font = "bold 16px monospace";
        ctx.fillText("POPULAR ITEMS", canvas.width / 2, 998);

        previewItems.forEach((item, index) => {
          const y = 1032 + index * 28;
          ctx.fillStyle = "#f5f2eb";
          ctx.font = "20px sans-serif";
          ctx.textAlign = "left";
          ctx.fillText(item.name.slice(0, 32), 145, y);
          ctx.textAlign = "right";
          ctx.fillStyle = accentColor;
          ctx.fillText(`₹${item.price}`, 755, y);
        });
      }

      // Footer Branding
      ctx.fillStyle = "rgba(245,242,235,0.45)";
      ctx.font = "18px monospace";
      ctx.textAlign = "center";
      ctx.fillText("Menu powered by Trinetra Restaurant OS", canvas.width / 2, 1175);

      const link = document.createElement("a");
      const safeName = (restaurantName.trim() || "restaurant-qr-menu")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-");
      link.download = `${safeName}-qr-menu.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();

      triggerRevealAndScroll();
    };
    qrImg.src = qrDataUrl;
  };

  const handlePrintCard = () => {
    window.print();
    triggerRevealAndScroll();
  };

  const handleClaimTrial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ownerName.trim() || !ownerPhone.trim()) return;

    setSubmittingTrial(true);
    setTrialError(null);

    const payload = {
      name: ownerName.trim(),
      phone: ownerPhone.trim(),
      company: restaurantName.trim() || "Restaurant Inquiry",
      service: "Restaurant OS — 6-Month Free Trial (First 5 Customers)",
      message: `Claimed 6-Month Free Trial from 1-Min QR Menu Maker. Restaurant: ${restaurantName}, Items added: ${items.length}`,
      source: "qr-menu-upsell",
    };

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Primary API failed");
      setTrialSubmitted(true);
      trackLead();
    } catch {
      try {
        const fallback = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(payload),
        });
        if (!fallback.ok) throw new Error("Fallback failed");
        setTrialSubmitted(true);
        trackLead();
      } catch {
        setTrialError(
          "Could not submit automatically. Please tap WhatsApp below to claim your 6-Month Free Trial instantly."
        );
      }
    } finally {
      setSubmittingTrial(false);
    }
  };

  const waClaimUrl = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(
    `Hi Trinetra! Maine abhi aapka Free QR Menu banaya hai (${restaurantName}). Mujhe Restaurant OS ka 6-Month Free Trial (First 5 Customers Offer) claim karna hai!`
  )}`;

  return (
    <div className="min-h-screen bg-transparent text-ink-1 pt-24 pb-20 px-4 sm:px-6 overflow-x-hidden">
      <SEO
        title="Free 1-Minute QR Menu Maker | Trinetra Restaurant OS"
        description="Create a printable QR Menu Card for your cafe, restaurant, or food stall in 60 seconds — 100% Free, no login required. Upgrade to Trinetra Restaurant OS for 6 months free (first 5 restaurants)."
        canonical="https://trinetradigitalsolution.com/free-qr-menu"
        schema={QR_TOOL_SCHEMA}
      />

      <div className="max-w-[1200px] mx-auto space-y-14">
        {/* ── STAGE 1: ZERO-FRICTION HOOK HEADER ── */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-accent/10 border border-accent/25 text-accent text-xs font-mono font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            100% Free • No Login • Ready in 60 Seconds
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold font-display tracking-tight leading-tight">
            1-Minute Printable{" "}
            <span className="text-accent">QR Menu Card</span> Maker
          </h1>
          <p className="text-sm sm:text-base text-ink-2 leading-relaxed">
            Apne restaurant, cafe, ya food stall ka digital QR menu card turant banayein aur download karein. Customer scan karega toh phone par live menu khulega.
          </p>
        </div>

        {/* ── STAGE 2 & 3: BUILDER + LIVE TABLE-TENT PREVIEW ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Fast Builder Form */}
          <div className="lg:col-span-7 bg-[#111010] border border-border rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
              <div>
                <h2 className="text-lg font-bold font-display flex items-center gap-2">
                  <UtensilsCrossed className="w-5 h-5 text-accent" />
                  1. Enter Your Menu Details
                </h2>
                <p className="text-xs text-ink-3 mt-0.5">
                  Changes update your QR card live on the right.
                </p>
              </div>
              <button
                type="button"
                onClick={handleLoadSample}
                className="text-xs font-mono font-semibold px-3 py-1.5 rounded-lg border border-border bg-surface-1 hover:bg-surface-2 text-accent transition-colors"
              >
                Load Sample Cafe Menu
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-ink-3 mb-1.5">
                  Restaurant / Cafe Name *
                </label>
                <input
                  type="text"
                  value={restaurantName}
                  onChange={(e) => setRestaurantName(e.target.value)}
                  placeholder="e.g. Chai Sutta Point"
                  className="w-full h-11 px-3.5 rounded-lg bg-surface-1 border border-border text-sm text-ink-1 focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-ink-3 mb-1.5">
                  Table Number (Optional)
                </label>
                <input
                  type="text"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  placeholder="e.g. 04 or Counter"
                  className="w-full h-11 px-3.5 rounded-lg bg-surface-1 border border-border text-sm text-ink-1 focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-ink-3 mb-1.5">
                  Tagline
                </label>
                <input
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="Fresh Food • Scan for Menu"
                  className="w-full h-11 px-3.5 rounded-lg bg-surface-1 border border-border text-sm text-ink-1 focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-ink-3 mb-1.5">
                  WhatsApp for Orders (Optional)
                </label>
                <input
                  type="tel"
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  placeholder="e.g. 9876543210"
                  className="w-full h-11 px-3.5 rounded-lg bg-surface-1 border border-border text-sm text-ink-1 focus:outline-none focus:border-accent"
                />
              </div>
            </div>

            {/* Theme Color Picker */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-ink-3 mb-2">
                Card Accent Color
              </label>
              <div className="flex flex-wrap gap-2.5">
                {THEME_PRESETS.map((preset) => (
                  <button
                    key={preset.hex}
                    type="button"
                    onClick={() => setAccentColor(preset.hex)}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                      accentColor === preset.hex
                        ? "border-accent bg-accent/15 text-ink-1"
                        : "border-border bg-surface-1 text-ink-3 hover:text-ink-1"
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: preset.hex }}
                    />
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Menu Items */}
            <div className="space-y-3 pt-2 border-t border-border">
              <div className="flex items-center justify-between">
                <label className="text-xs font-mono uppercase tracking-wider text-ink-3">
                  Quick Menu Items ({items.length})
                </label>
                <span className="text-[11px] text-ink-3">
                  Scan karne par customer ko ye items dikhenge
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-12 gap-2">
                <input
                  type="text"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddItem()}
                  placeholder="Item name (e.g. Cold Coffee)"
                  className="col-span-2 sm:col-span-5 h-11 sm:h-10 px-3 rounded-lg bg-surface-1 border border-border text-sm text-ink-1 focus:outline-none focus:border-accent"
                />
                <input
                  type="text"
                  value={newItemPrice}
                  onChange={(e) => setNewItemPrice(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddItem()}
                  placeholder="Price (₹)"
                  className="col-span-1 sm:col-span-3 h-11 sm:h-10 px-3 rounded-lg bg-surface-1 border border-border text-sm text-ink-1 focus:outline-none focus:border-accent"
                />
                <input
                  type="text"
                  value={newItemCategory}
                  onChange={(e) => setNewItemCategory(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddItem()}
                  placeholder="Category"
                  className="col-span-1 sm:col-span-2 h-11 sm:h-10 px-3 rounded-lg bg-surface-1 border border-border text-sm text-ink-1 focus:outline-none focus:border-accent"
                />
                <button
                  type="button"
                  onClick={handleAddItem}
                  className="col-span-2 sm:col-span-2 h-11 sm:h-10 rounded-lg bg-accent text-[#111010] font-semibold text-xs flex items-center justify-center gap-1 hover:opacity-90 transition-opacity"
                >
                  <Plus className="w-4 h-4" />
                  Add
                </button>
              </div>

              <div className="max-h-52 overflow-y-auto space-y-2 pr-1">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between px-3 py-2 rounded-lg bg-surface-1 border border-border/60 text-sm"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-white/5 text-ink-3">
                        {item.category}
                      </span>
                      <span className="truncate font-medium">{item.name}</span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono font-semibold text-accent">
                        ₹{item.price}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item.id)}
                        className="text-ink-3 hover:text-red-400 transition-colors"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Live Printable Table-Tent Preview + Download */}
          <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-24">
            <div
              className="rounded-2xl bg-[#111010] border border-border p-6 text-center shadow-2xl relative overflow-hidden print:border-black print:bg-white print:text-black"
              style={{ borderTopColor: accentColor, borderTopWidth: "6px" }}
            >
              {tableNumber.trim() && (
                <span
                  className="inline-block px-3 py-1 rounded-full text-[11px] font-mono font-bold uppercase tracking-widest mb-3"
                  style={{ backgroundColor: `${accentColor}22`, color: accentColor }}
                >
                  Table {tableNumber}
                </span>
              )}

              <h3 className="text-2xl font-bold font-display tracking-tight">
                {restaurantName.trim() || "My Restaurant"}
              </h3>
              <p className="text-xs text-ink-3 mt-1">
                {tagline.trim() || "Scan to view our digital menu"}
              </p>

              <div className="my-5 inline-flex p-3.5 rounded-2xl bg-white shadow-lg">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt="Restaurant QR Menu Code"
                    className="w-48 h-48 sm:w-52 sm:h-52 object-contain"
                  />
                ) : (
                  <div className="w-48 h-48 flex items-center justify-center text-black/40">
                    <QrCode className="w-12 h-12 animate-pulse" />
                  </div>
                )}
              </div>

              <div
                className="text-xs font-mono font-bold uppercase tracking-[0.2em]"
                style={{ color: accentColor }}
              >
                Scan for Digital Menu
              </div>
              <p className="text-[11px] text-ink-3 mt-1">
                Point your phone camera at the QR code
              </p>

              <div className="mt-5 pt-4 border-t border-border/60 text-[11px] font-mono text-ink-3">
                Menu powered by Trinetra Restaurant OS
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 print:hidden">
              <button
                type="button"
                onClick={handleDownloadCardPng}
                className="h-12 px-5 rounded-xl bg-cta text-ink-inverse hover:bg-cta-hover font-semibold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-lg"
              >
                <Download className="w-4 h-4" />
                Download Card (PNG)
              </button>
              <button
                type="button"
                onClick={handlePrintCard}
                className="h-12 px-5 rounded-xl border border-border bg-surface-1 hover:bg-surface-2 text-ink-1 font-semibold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all"
              >
                <Printer className="w-4 h-4" />
                Print / Save PDF
              </button>
            </div>

            <div className="text-center print:hidden">
              <a
                href={menuUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-accent hover:underline font-mono"
              >
                Preview what customers see when they scan →
              </a>
            </div>
          </div>
        </div>

        {/* ── STAGE 4 & 5: PSYCHOLOGICAL CONTRAST + 6-MONTH FREE TRIAL (FIRST 5 CUSTOMERS) ── */}
        <div
          id="trial-claim"
          ref={upsellRef}
          className={`rounded-3xl border p-6 sm:p-10 transition-all duration-500 print:hidden ${
            downloaded
              ? "bg-[#181312] border-accent/60 shadow-[0_0_50px_rgba(197,168,128,0.12)]"
              : "bg-[#111010] border-border"
          }`}
        >
          {downloaded && (
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-semibold mb-4">
              <CheckCircle2 className="w-4 h-4" />
              Your QR Menu Card is Ready!
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left: The Contrast & Hook */}
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#c26d5c]/15 border border-[#c26d5c]/35 text-[#c26d5c] text-xs font-mono font-bold uppercase tracking-wider">
                <Flame className="w-3.5 h-3.5" />
                Limited Launch Offer • First 5 Customers Only
              </div>

              <h2 className="text-2xl sm:text-4xl font-bold font-display leading-tight">
                Want live ordering, kitchen display &amp; billing too?{" "}
                <span className="text-accent">
                  Upgrade to Trinetra Restaurant OS (6 Months Free Trial)
                </span>
              </h2>

              <p className="text-sm sm:text-base text-ink-2 leading-relaxed">
                Free QR Menu sirf menu dikhata hai — par{" "}
                <strong className="text-ink-1">Trinetra Restaurant OS</strong> aapke poore restaurant ko autopilot par chalata hai. Pehle <strong className="text-accent">5 restaurants</strong> ke liye full system <strong className="text-accent">6 months bilkul FREE</strong> hai.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="p-4 rounded-xl bg-surface-1 border border-border/70 space-y-1.5">
                  <Smartphone className="w-5 h-5 text-accent" />
                  <div className="text-sm font-semibold">Live Table Ordering</div>
                  <p className="text-xs text-ink-3">
                    Customer scan karke seedha order place kare.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-surface-1 border border-border/70 space-y-1.5">
                  <ChefHat className="w-5 h-5 text-accent" />
                  <div className="text-sm font-semibold">Kitchen Display (KDS)</div>
                  <p className="text-xs text-ink-3">
                    KOT parchi ki tension khatam — kitchen screen par live order.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-surface-1 border border-border/70 space-y-1.5">
                  <Receipt className="w-5 h-5 text-accent" />
                  <div className="text-sm font-semibold">POS &amp; Instant Billing</div>
                  <p className="text-xs text-ink-3">
                    Table status, split bill aur daily sales report 1 click me.
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Frictionless 2-Field Claim Card */}
            <div className="lg:col-span-5 bg-[#0e0d0d] border border-accent/30 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div>
                  <div className="text-xs font-mono uppercase tracking-wider text-accent font-semibold">
                    6 Months Free Trial
                  </div>
                  <div className="text-lg font-bold font-display">
                    Claim Early Partner Spot
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#c26d5c]/20 text-[#c26d5c] text-[11px] font-mono font-bold">
                  <Clock className="w-3 h-3" />
                  First 5 Only
                </span>
              </div>

              {trialSubmitted ? (
                <div className="py-6 text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                  <h3 className="text-lg font-bold">Spot Reserved! 🎉</h3>
                  <p className="text-xs text-ink-2 leading-relaxed">
                    Humne aapka <strong className="text-ink-1">{restaurantName}</strong> ke liye 6-Month Free Trial request receive kar liya hai. Hamari team aapko jaldi WhatsApp/Call par setup details bhejegi.
                  </p>
                  <a
                    href={waClaimUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackContact()}
                    className="inline-flex items-center justify-center gap-2 w-full h-11 rounded-xl bg-emerald-500 text-black font-semibold text-xs uppercase tracking-wider hover:opacity-90 transition-opacity"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Fast-Track on WhatsApp
                  </a>
                </div>
              ) : (
                <form onSubmit={handleClaimTrial} className="space-y-3.5">
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-ink-3 mb-1">
                      Restaurant Name
                    </label>
                    <input
                      type="text"
                      value={restaurantName}
                      onChange={(e) => setRestaurantName(e.target.value)}
                      required
                      className="w-full h-10 px-3 rounded-lg bg-surface-1 border border-border text-sm text-ink-1 focus:outline-none focus:border-accent"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-ink-3 mb-1">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      value={ownerName}
                      onChange={(e) => setOwnerName(e.target.value)}
                      required
                      placeholder="e.g. Rahul Verma"
                      className="w-full h-10 px-3 rounded-lg bg-surface-1 border border-border text-sm text-ink-1 focus:outline-none focus:border-accent"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-ink-3 mb-1">
                      WhatsApp / Phone Number *
                    </label>
                    <input
                      type="tel"
                      value={ownerPhone}
                      onChange={(e) => setOwnerPhone(e.target.value)}
                      required
                      placeholder="e.g. 9876543210"
                      className="w-full h-10 px-3 rounded-lg bg-surface-1 border border-border text-sm text-ink-1 focus:outline-none focus:border-accent"
                    />
                  </div>

                  {trialError && (
                    <p className="text-xs text-red-400">{trialError}</p>
                  )}

                  <button
                    type="submit"
                    disabled={submittingTrial}
                    className="w-full h-12 rounded-xl bg-cta text-ink-inverse hover:bg-cta-hover font-semibold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all disabled:opacity-60"
                  >
                    {submittingTrial ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Reserving Spot...
                      </>
                    ) : (
                      <>
                        Claim 6-Month Free Trial
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>

                  <a
                    href={waClaimUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackContact()}
                    className="w-full h-10 rounded-xl border border-border bg-surface-1 hover:bg-surface-2 text-ink-2 font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-400" />
                    Or Claim Directly on WhatsApp
                  </a>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
