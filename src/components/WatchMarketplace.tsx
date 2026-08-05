import React, { useState, useEffect } from "react";
import { Search, SlidersHorizontal, ArrowUpDown, ShieldCheck, Box, FileText, Compass, Check, PhoneCall, Info, Heart, Sparkles, Send, Percent, Bell, X, AlertTriangle, RefreshCw, MapPin, Trash2, Plus, Award } from "lucide-react";
import { WatchListing, OfferManagementResponse, isTrustedEsnaf, StolenReport } from "../types";

interface WatchMarketplaceProps {
  listings: WatchListing[];
  currentEsnaf: { name: string; city: string };
  userCity: string;
  setUserCity: (city: string) => void;
  trustedEsnafs: string[];
  stolenReports: StolenReport[];
  onAddStolenReport: (report: StolenReport) => void;
  onRemoveStolenReport: (id: string) => void;
}

export default function WatchMarketplace({
  listings,
  currentEsnaf,
  userCity,
  setUserCity,
  trustedEsnafs,
  stolenReports,
  onAddStolenReport,
  onRemoveStolenReport
}: WatchMarketplaceProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("");
  const [selectedMovement, setSelectedMovement] = useState("");
  const [sortBy, setSortBy] = useState("latest"); // latest, oldest, price_asc, price_desc
  const [selectedWatch, setSelectedWatch] = useState<WatchListing | null>(null);

  // New local/esnaf filtration states
  const [selectedEsnafFilter, setSelectedEsnafFilter] = useState("");
  const [onlyMyCity, setOnlyMyCity] = useState(false);

  // Advanced detailed filters states
  const [showDetailedFilters, setShowDetailedFilters] = useState(false);
  const [selectedCity, setSelectedCity] = useState("");
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [selectedCondition, setSelectedCondition] = useState("");
  const [hasBox, setHasBox] = useState<boolean | null>(null);
  const [hasPapers, setHasPapers] = useState<boolean | null>(null);
  const [onlyTrustedEsnafs, setOnlyTrustedEsnafs] = useState(false);

  // User requested additional filters
  const [selectedStrap, setSelectedStrap] = useState("");
  const [selectedCaseMaterial, setSelectedCaseMaterial] = useState("");
  const [selectedOrigin, setSelectedOrigin] = useState("");

  // Stolen watch local states (for the moved stolen watch card)
  const [showStolenModal, setShowStolenModal] = useState(false);
  const [quickStolenSearch, setQuickStolenSearch] = useState("");
  const [quickStolenResult, setQuickStolenResult] = useState<{ found: boolean; message: string } | null>(null);
  const [stolenBrand, setStolenBrand] = useState("");
  const [stolenSerial, setStolenSerial] = useState("");
  const [stolenReporter, setStolenReporter] = useState("");
  const [stolenReward, setStolenReward] = useState("");
  const [showStolenForm, setShowStolenForm] = useState(false);

  // Inquiry form states inside watch detail modal
  const [contactTab, setContactTab] = useState<"inquiry" | "bargain">("inquiry");
  const [inquiryName, setInquiryName] = useState("");
  const [inquiryMessage, setInquiryMessage] = useState("");
  const [inquirySuccess, setInquirySuccess] = useState(false);

  // Bargain / Bid states
  const [bidName, setBidName] = useState("");
  const [bidPrice, setBidPrice] = useState("");
  const [loadingBid, setLoadingBid] = useState(false);
  const [bidResponse, setBidResponse] = useState<{
    success: boolean;
    is_reasonable: boolean;
    alert_message: string;
    full_offer_message?: string;
  } | null>(null);

  // Favorites states
  const [favorites, setFavorites] = useState<string[]>([]);

  // Esnaf Marketing Center States
  const [marketingWatchId, setMarketingWatchId] = useState("");
  const [discountPercent, setDiscountPercent] = useState("15");
  const [loadingCampaign, setLoadingCampaign] = useState(false);
  const [activeCampaign, setActiveCampaign] = useState<OfferManagementResponse | null>(null);

  // Load favorites
  useEffect(() => {
    const saved = localStorage.getItem("saat_borsasi_favorites");
    if (saved) {
      try {
        setFavorites(JSON.parse(saved));
      } catch (err) {
        setFavorites([]);
      }
    }
  }, []);

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    let updated: string[];
    if (favorites.includes(id)) {
      updated = favorites.filter((favId) => favId !== id);
    } else {
      updated = [...favorites, id];
    }
    setFavorites(updated);
    localStorage.setItem("saat_borsasi_favorites", JSON.stringify(updated));
  };

  // Trigger Esnaf Discount Campaign (Mod 3 - Durum A)
  const handleLaunchCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetWatch = listings.find((w) => w.id === marketingWatchId);
    if (!targetWatch) return;

    setLoadingCampaign(true);
    setActiveCampaign(null);

    try {
      const response = await fetch("/api/listing/offer-management", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          originalPrice: targetWatch.price_tl,
          watchName: targetWatch.title,
          discountPercent: Number(discountPercent) || 15,
          esnafName: currentEsnaf.name,
          bidPrice: null // Durum A
        })
      });

      if (!response.ok) {
        throw new Error("Kampanya başlatılırken sunucu hatası.");
      }

      const data: OfferManagementResponse = await response.json();
      setActiveCampaign(data);
    } catch (err: any) {
      alert("Hata: " + err.message);
    } finally {
      setLoadingCampaign(false);
    }
  };

  // Submit Buyer Bid / Bargain (Mod 3 - Durum B)
  const handleSubmitBid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWatch || !bidPrice) return;

    setLoadingBid(true);
    setBidResponse(null);

    try {
      const response = await fetch("/api/listing/offer-management", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          originalPrice: selectedWatch.price_tl,
          bidPrice: Number(bidPrice),
          watchName: selectedWatch.title,
          esnafName: selectedWatch.esnaf.name
        })
      });

      if (!response.ok) {
        throw new Error("Pazarlık kontrolü sırasında sunucu hatası.");
      }

      const data: OfferManagementResponse = await response.json();
      setBidResponse({
        success: true,
        is_reasonable: data.buyer_bid_check.is_reasonable,
        alert_message: data.buyer_bid_check.alert_message,
        full_offer_message: data.full_offer_message
      });
    } catch (err: any) {
      alert("Hata: " + err.message);
    } finally {
      setLoadingBid(false);
    }
  };

  // Helper to categorize watch brand origin
  const getBrandOrigin = (brand: string): string => {
    const swissBrands = ["Rolex", "Omega", "Cartier", "Tissot", "Longines", "Tudor", "Oris", "Swatch", "Audemars Piguet", "Patek Philippe", "Breitling", "IWC", "Tag Heuer", "Zenith", "Hamilton"];
    const japaneseBrands = ["Seiko", "Citizen", "Casio", "Orient", "Grand Seiko"];
    const germanBrands = ["Nomos", "Sinn", "Laco", "Junghans", "A. Lange & Söhne"];
    
    const b = (brand || "").toLowerCase().trim();
    if (swissBrands.some(x => x.toLowerCase() === b)) return "İsviçre";
    if (japaneseBrands.some(x => x.toLowerCase() === b)) return "Japonya";
    if (germanBrands.some(x => x.toLowerCase() === b)) return "Almanya";
    return "Diğer";
  };

  // Extract unique brands for filters
  const brands = Array.from(new Set(listings.map((l) => l.filters.brand))).filter(Boolean);

  // Apply filters
  const filteredListings = listings
    .filter((listing) => {
      const matchSearch =
        listing.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        listing.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        listing.filters.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
        listing.filters.model_family.toLowerCase().includes(searchTerm.toLowerCase());

      const matchBrand = selectedBrand ? listing.filters.brand === selectedBrand : true;
      const matchMovement = selectedMovement ? listing.filters.movement === selectedMovement : true;
      
      // Location / Esnaf filtering
      const matchEsnaf = selectedEsnafFilter ? listing.esnaf.name === selectedEsnafFilter : true;
      
      let matchCity = true;
      if (onlyMyCity) {
        matchCity = listing.esnaf.city.toLowerCase().includes(userCity.toLowerCase());
      } else if (selectedCity) {
        matchCity = listing.esnaf.city.toLowerCase().includes(selectedCity.toLowerCase());
      }

      // Price filtering
      const matchPriceMin = priceMin ? listing.price_tl >= parseFloat(priceMin) : true;
      const matchPriceMax = priceMax ? listing.price_tl <= parseFloat(priceMax) : true;

      // Condition filtering
      const matchCondition = selectedCondition ? listing.filters.condition_score === selectedCondition : true;

      // Box & Papers filtering
      const matchBox = hasBox !== null ? listing.filters.box === hasBox : true;
      const matchPapers = hasPapers !== null ? listing.filters.papers === hasPapers : true;

      // Trusted Esnafs filtering
      const matchTrusted = onlyTrustedEsnafs ? trustedEsnafs.includes(listing.esnaf.name) : true;

      // Strap Type, Case Material, and Brand Origin filtering
      const matchStrap = selectedStrap ? listing.filters.strap_type === selectedStrap : true;
      const matchCaseMaterial = selectedCaseMaterial ? listing.filters.case_material === selectedCaseMaterial : true;
      const matchOrigin = selectedOrigin ? getBrandOrigin(listing.filters.brand) === selectedOrigin : true;

      return (
        matchSearch &&
        matchBrand &&
        matchMovement &&
        matchEsnaf &&
        matchCity &&
        matchPriceMin &&
        matchPriceMax &&
        matchCondition &&
        matchBox &&
        matchPapers &&
        matchTrusted &&
        matchStrap &&
        matchCaseMaterial &&
        matchOrigin
      );
    })
    .sort((a, b) => {
      if (sortBy === "price_asc") return a.price_tl - b.price_tl;
      if (sortBy === "price_desc") return b.price_tl - a.price_tl;
      if (sortBy === "oldest") return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      // Default: latest (newest)
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(price);
  };

  const handleOpenDetail = (watch: WatchListing) => {
    setSelectedWatch(watch);
    setContactTab("inquiry");
    setInquiryName("");
    setInquiryMessage(`Merhaba, "${watch.title}" ilanınız ile ilgileniyorum. Saat hala satılık mı?`);
    setInquirySuccess(false);
    setBidName("");
    setBidPrice("");
    setBidResponse(null);
  };

  const handleSendInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    setInquirySuccess(true);
    setTimeout(() => {
      setInquirySuccess(false);
      setSelectedWatch(null);
    }, 2500);
  };

  const isAnyFilterActive =
    searchTerm !== "" ||
    selectedBrand !== "" ||
    selectedMovement !== "" ||
    selectedCity !== "" ||
    priceMin !== "" ||
    priceMax !== "" ||
    selectedCondition !== "" ||
    hasBox !== null ||
    hasPapers !== null ||
    onlyTrustedEsnafs ||
    onlyMyCity ||
    selectedEsnafFilter !== "" ||
    selectedStrap !== "" ||
    selectedCaseMaterial !== "" ||
    selectedOrigin !== "";

  const handleResetFilters = () => {
    setSearchTerm("");
    setSelectedBrand("");
    setSelectedMovement("");
    setSelectedCity("");
    setPriceMin("");
    setPriceMax("");
    setSelectedCondition("");
    setHasBox(null);
    setHasPapers(null);
    setOnlyTrustedEsnafs(false);
    setOnlyMyCity(false);
    setSelectedEsnafFilter("");
    setSelectedStrap("");
    setSelectedCaseMaterial("");
    setSelectedOrigin("");
  };

  // Extract unique esnafs from all listings
  const allEsnafs = Array.from(
    new Map(
      listings.map((item) => [
        item.esnaf.name,
        {
          name: item.esnaf.name,
          city: item.esnaf.city,
          rating: item.esnaf.rating || 4.8,
          verified: item.esnaf.verified,
        }
      ])
    ).values()
  );

  // Filter esnafs in user city vs other cities
  const localEsnafs = allEsnafs.filter((e) =>
    e.city.toLowerCase().includes(userCity.toLowerCase())
  );
  
  const hasLocalEsnafs = localEsnafs.length > 0;
  
  // Count active listings per esnaf
  const getListingCount = (esnafName: string) => {
    return listings.filter((l) => l.esnaf.name === esnafName).length;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn" id="watch-marketplace">
      
      {/* GRID: SAAT EKSPERLERİ & ÇALINTI SAAT HAVUZU */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 animate-fadeIn">
        
        {/* KUTU 1: SAAT EKSPERLERİ VE USTALARI */}
        <div className="bg-white border border-[#E9ECEF] rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col justify-between aspect-square transition-all duration-300 hover:shadow-md">
          <div className="space-y-2 sm:space-y-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-blue-50/80 border border-blue-100 flex items-center justify-center text-[#0984E3] shrink-0">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-[#0984E3]" />
            </div>
            <div className="space-y-1">
              <h3 className="text-[10px] sm:text-xs font-extrabold text-[#2D3436] uppercase tracking-wider">
                Saat Eksperleri & Ustaları
              </h3>
              <p className="text-[9px] sm:text-[10px] text-[#636E72] leading-normal line-clamp-4">
                Bu bölüm çok yakında lisanslı saat eksperleri ve uzman saat ustalarının profesyonel hizmetleriyle aktif hale gelecektir.
              </p>
            </div>
          </div>
          <div className="pt-2 border-t border-dashed border-[#E9ECEF] flex items-center justify-between">
            <span className="text-[8px] sm:text-[9px] bg-blue-50 text-[#0984E3] font-bold px-1.5 py-0.5 rounded-lg border border-blue-100 uppercase">
              Yakında
            </span>
            <span className="text-[8px] sm:text-[9px] text-[#0984E3] font-bold">
              Uzman ➔
            </span>
          </div>
        </div>

        {/* KUTU 2: ÇALINTI SAAT SORGULAMA & İHBAR HAVUZU */}
        <div className="bg-white border border-[#E9ECEF] rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col justify-between aspect-square transition-all duration-300 hover:shadow-md">
          <div className="space-y-2">
            <div className="flex justify-between items-start gap-1">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-red-50/80 border border-red-100 flex items-center justify-center text-red-600 shrink-0">
                <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <button
                type="button"
                onClick={() => setShowStolenModal(true)}
                className="text-[8px] sm:text-[10px] bg-red-50 hover:bg-red-100 text-red-600 border border-red-100 font-bold px-2 py-1 rounded-lg sm:rounded-xl transition shrink-0 cursor-pointer"
              >
                Yönet
              </button>
            </div>
            <div className="space-y-0.5">
              <h3 className="text-[10px] sm:text-xs font-extrabold text-[#2D3436] uppercase tracking-wider">
                Çalıntı Saat Sorgusu
              </h3>
              <p className="text-[9px] sm:text-[10px] text-[#636E72] leading-normal line-clamp-2">
                Saatlerin seri nosunu sorgulayın veya çalınan saatinizi ihbar edin.
              </p>
            </div>
          </div>

          {/* Quick inline search for serial numbers */}
          <div className="space-y-1.5">
            <div className="relative">
              <input
                type="text"
                placeholder="Seri No (Örn: RLX-99)"
                value={quickStolenSearch}
                onChange={(e) => {
                  setQuickStolenSearch(e.target.value);
                  if (!e.target.value) setQuickStolenResult(null);
                }}
                className="w-full text-[8px] sm:text-[10px] bg-[#F8F9FA] border border-[#E9ECEF] rounded-lg sm:rounded-xl pl-6 sm:pl-8 pr-12 sm:pr-14 py-1.5 sm:py-2 text-[#2D3436] placeholder-[#B2BEC3] focus:outline-none focus:bg-white focus:border-red-500/30 transition font-bold"
              />
              <Search className="absolute left-2 sm:left-2.5 top-1/2 transform -translate-y-1/2 w-3 h-3 text-slate-400" />
              <button
                type="button"
                onClick={() => {
                  if (!quickStolenSearch.trim()) {
                    setQuickStolenResult({ found: false, message: "Lütfen bir seri no girin." });
                    return;
                  }
                  const match = stolenReports.find(
                    (r) => r.serial_number.toLowerCase().trim() === quickStolenSearch.toLowerCase().trim()
                  );
                  if (match) {
                    setQuickStolenResult({
                      found: true,
                      message: `🚨 ÇALINTI! ${match.brand}`
                    });
                  } else {
                    setQuickStolenResult({
                      found: false,
                      message: `✅ Güvenli.`
                    });
                  }
                }}
                className="absolute right-0.5 sm:right-1 top-1/2 transform -translate-y-1/2 bg-[#2D3436] hover:bg-black text-white text-[7px] sm:text-[8px] font-bold px-1.5 py-0.5 sm:py-1 rounded sm:rounded-lg transition cursor-pointer"
              >
                Sorgula
              </button>
            </div>

            {quickStolenResult && (
              <div className={`p-1 rounded-lg text-[8px] sm:text-[9px] font-bold border transition duration-300 animate-scaleUp truncate ${
                quickStolenResult.found
                  ? "bg-red-50 border-red-200 text-red-700"
                  : "bg-green-50 border-green-200 text-green-700"
              }`}>
                {quickStolenResult.message}
              </div>
            )}
          </div>
        </div>

      </div>
      
      {/* Live Campaign Alert HUD (If esnaf triggers discount FOMO) */}
      {activeCampaign && (
        <div className="bg-amber-50 border border-amber-300 rounded-2xl p-5 relative shadow-md animate-scaleUp flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <button
            onClick={() => setActiveCampaign(null)}
            className="absolute top-3 right-3 text-[#636E72] hover:text-[#2D3436]"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
              <Bell className="w-5 h-5 animate-bounce" />
            </div>
            <div className="space-y-1 pr-6">
              <h4 className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                {activeCampaign.notification_title}
              </h4>
              <p className="text-[11px] text-amber-800 leading-normal">{activeCampaign.notification_body}</p>
              <div className="p-3 bg-white border border-amber-200 rounded-xl mt-2 text-[11px] text-slate-700 leading-relaxed italic">
                {activeCampaign.full_offer_message}
              </div>
            </div>
          </div>
          <div className="shrink-0 text-center bg-white border border-amber-200 p-3 rounded-xl min-w-[120px]">
            <span className="text-[9px] text-[#636E72] uppercase font-bold font-mono">Kampanya Süresi</span>
            <div className="text-xs font-extrabold text-red-500 font-mono">23sa 59dk 59sn</div>
            <span className="text-[9px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded font-bold font-mono block mt-1 uppercase">FOMO AKTİF</span>
          </div>
        </div>
      )}

      {/* Esnaf Artificial Intelligence Marketing HUD */}
      <div className="bg-white border border-[#E9ECEF] rounded-3xl p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-[#E9ECEF] pb-3">
          <div>
            <h3 className="text-xs font-extrabold text-[#2D3436] uppercase tracking-wider flex items-center gap-1.5">
              <Percent className="w-4.5 h-4.5 text-[#0984E3]" /> Kampanya & Pazarlama Merkezi (Esnaf Paneli)
            </h3>
            <p className="text-[10px] text-[#636E72] mt-0.5">Elinizdeki saatleri hızlı eritmek için favorileyen alıcılara anlık FOMO indirim kampanyası yollayın.</p>
          </div>
        </div>

        <form onSubmit={handleLaunchCampaign} className="flex flex-wrap items-center gap-4">
          <div className="flex-1 min-w-[200px]">
            <select
              required
              value={marketingWatchId}
              onChange={(e) => setMarketingWatchId(e.target.value)}
              className="w-full text-xs bg-[#F1F2F6] border border-transparent rounded-xl p-2.5 text-[#2D3436] focus:bg-white focus:outline-none focus:border-[#0984E3]/20 cursor-pointer"
            >
              <option value="">İndirim Uygulanacak Saati Seçin</option>
              {listings.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.title} ({formatPrice(w.price_tl)})
                </option>
              ))}
            </select>
          </div>

          <div className="w-32 shrink-0">
            <select
              value={discountPercent}
              onChange={(e) => setDiscountPercent(e.target.value)}
              className="w-full text-xs bg-[#F1F2F6] border border-transparent rounded-xl p-2.5 text-[#2D3436] focus:bg-white focus:outline-none focus:border-[#0984E3]/20 cursor-pointer"
            >
              <option value="5">%5 İndirim</option>
              <option value="10">%10 İndirim</option>
              <option value="15">%15 İndirim</option>
              <option value="20">%20 İndirim</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={!marketingWatchId || loadingCampaign}
            className={`px-4.5 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
              !marketingWatchId || loadingCampaign
                ? "bg-[#F1F2F6] text-[#B2BEC3] border border-[#E9ECEF]"
                : "bg-[#0984E3] hover:bg-[#076bc0] text-white shadow-sm"
            }`}
          >
            {loadingCampaign ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Hazırlanıyor...
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" /> FOMO İndirimi Başlat (Mod 3)
              </>
            )}
          </button>
        </form>
      </div>

      {/* Top Search & Filter Bar */}
      <div className="bg-white border border-[#E9ECEF] rounded-3xl p-5 shadow-sm space-y-4 animate-fadeIn">
        {/* Main Search Row */}
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          
          {/* Elegant Search Input */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 transform -translate-y-1/2 w-4.5 h-4.5 text-[#B2BEC3]" />
            <input
              type="text"
              placeholder="Marka, model, seri no veya ilan detayı ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full text-xs bg-[#F8F9FA] hover:bg-[#F1F2F6] border border-[#E9ECEF]/80 rounded-2xl pl-11 pr-10 py-3 text-[#2D3436] placeholder-[#B2BEC3] focus:outline-none focus:bg-white focus:border-[#0984E3] transition duration-300"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 rounded-full hover:bg-slate-200/60 flex items-center justify-center text-slate-400 hover:text-[#2D3436] transition"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Quick Actions Row */}
          <div className="flex items-center gap-2">
            
            {/* Detailed Filters Toggle Button */}
            <button
              type="button"
              onClick={() => setShowDetailedFilters(!showDetailedFilters)}
              className={`flex items-center gap-2 px-4.5 py-3 rounded-2xl text-xs font-bold border transition duration-300 shrink-0 cursor-pointer ${
                showDetailedFilters || isAnyFilterActive
                  ? "bg-[#E1F0FF] text-[#0984E3] border-[#0984E3]/30"
                  : "bg-[#F8F9FA] hover:bg-[#F1F2F6] border-[#E9ECEF]/80 text-[#636E72]"
              }`}
            >
              <SlidersHorizontal className="w-4 h-4 text-[#0984E3]" />
              <span>Detaylı Filtreleme</span>
              {isAnyFilterActive && (
                <span className="w-2 h-2 rounded-full bg-[#0984E3] animate-pulse"></span>
              )}
            </button>

            {/* Quick Reset Button */}
            {isAnyFilterActive && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="flex items-center justify-center p-3 bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 rounded-2xl transition duration-300 shrink-0"
                title="Tüm Filtreleri Temizle"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            )}

            {/* Sort Dropdown */}
            <div className="flex items-center gap-1.5 bg-[#F8F9FA] hover:bg-[#F1F2F6] border border-[#E9ECEF]/80 rounded-2xl px-3.5 py-3 shrink-0 transition duration-300">
              <ArrowUpDown className="w-4 h-4 text-[#0984E3]" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent text-[#2D3436] text-xs font-bold focus:outline-none cursor-pointer"
              >
                <option value="latest">En Yeni İlanlar</option>
                <option value="oldest">En Eski İlanlar</option>
                <option value="price_asc">Fiyat: Artan</option>
                <option value="price_desc">Fiyat: Azalan</option>
              </select>
            </div>

          </div>
        </div>

        {/* Detailed Filters Expandable Panel */}
        {showDetailedFilters && (
          <div className="pt-4 border-t border-[#E9ECEF]/60 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 animate-scaleUp">
            
            {/* Marka Filtresi */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-extrabold text-[#636E72] uppercase tracking-wider block">Marka</label>
              <div className="flex items-center gap-1.5 bg-[#F8F9FA] border border-[#E9ECEF]/80 rounded-xl px-3 py-2">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#0984E3]" />
                <select
                  value={selectedBrand}
                  onChange={(e) => setSelectedBrand(e.target.value)}
                  className="bg-transparent text-[#2D3436] text-xs font-semibold focus:outline-none cursor-pointer w-full"
                >
                  <option value="">Tüm Markalar</option>
                  {brands.map((brand) => (
                    <option key={brand} value={brand}>
                      {brand}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Şehir Filtresi */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-extrabold text-[#636E72] uppercase tracking-wider block">Şehir</label>
              <div className="flex items-center gap-1.5 bg-[#F8F9FA] border border-[#E9ECEF]/80 rounded-xl px-3 py-2">
                <MapPin className="w-3.5 h-3.5 text-[#0984E3]" />
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="bg-transparent text-[#2D3436] text-xs font-semibold focus:outline-none cursor-pointer w-full"
                >
                  <option value="">Tüm Şehirler</option>
                  {Array.from(new Set(listings.map((l) => l.esnaf.city.split(",")[0].trim())))
                    .filter(Boolean)
                    .map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            {/* Mekanizma Filtresi */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-extrabold text-[#636E72] uppercase tracking-wider block">Mekanizma</label>
              <div className="flex items-center gap-1.5 bg-[#F8F9FA] border border-[#E9ECEF]/80 rounded-xl px-3 py-2">
                <Compass className="w-3.5 h-3.5 text-[#0984E3]" />
                <select
                  value={selectedMovement}
                  onChange={(e) => setSelectedMovement(e.target.value)}
                  className="bg-transparent text-[#2D3436] text-xs font-semibold focus:outline-none cursor-pointer w-full"
                >
                  <option value="">Tüm Mekanizmalar</option>
                  <option value="Otomatik">Otomatik</option>
                  <option value="Kurmalı">Kurmalı</option>
                  <option value="Kuvars">Kuvars</option>
                  <option value="Solar">Solar</option>
                </select>
              </div>
            </div>

            {/* Kondisyon Filtresi */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-extrabold text-[#636E72] uppercase tracking-wider block">Kondisyon</label>
              <div className="flex items-center gap-1.5 bg-[#F8F9FA] border border-[#E9ECEF]/80 rounded-xl px-3 py-2">
                <Sparkles className="w-3.5 h-3.5 text-[#0984E3]" />
                <select
                  value={selectedCondition}
                  onChange={(e) => setSelectedCondition(e.target.value)}
                  className="bg-transparent text-[#2D3436] text-xs font-semibold focus:outline-none cursor-pointer w-full"
                >
                  <option value="">Tüm Kondisyonlar</option>
                  <option value="10/10">10/10 (Sıfır Ayarında)</option>
                  <option value="9/10">9/10 (Kusursuz / Çok Temiz)</option>
                  <option value="8/10">8/10 (Hafif Kılcal Çizikler Var)</option>
                  <option value="7/10">7/10 (Kullanım İzleri Mevcut)</option>
                </select>
              </div>
            </div>

            {/* Fiyat Aralığı (Min) */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-extrabold text-[#636E72] uppercase tracking-wider block">Min Fiyat (TL)</label>
              <input
                type="number"
                placeholder="Örn: 10000"
                value={priceMin}
                onChange={(e) => setPriceMin(e.target.value)}
                className="w-full text-xs bg-[#F8F9FA] hover:bg-[#F1F2F6] border border-[#E9ECEF]/80 rounded-xl px-3 py-2 focus:outline-none focus:bg-white focus:border-[#0984E3] transition text-[#2D3436] font-semibold"
              />
            </div>

            {/* Fiyat Aralığı (Max) */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-extrabold text-[#636E72] uppercase tracking-wider block">Max Fiyat (TL)</label>
              <input
                type="number"
                placeholder="Örn: 250000"
                value={priceMax}
                onChange={(e) => setPriceMax(e.target.value)}
                className="w-full text-xs bg-[#F8F9FA] hover:bg-[#F1F2F6] border border-[#E9ECEF]/80 rounded-xl px-3 py-2 focus:outline-none focus:bg-white focus:border-[#0984E3] transition text-[#2D3436] font-semibold"
              />
            </div>

            {/* Kutu & Belge Seçimleri */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-extrabold text-[#636E72] uppercase tracking-wider block">Kutu & Belge</label>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => setHasBox(hasBox === true ? null : true)}
                  className={`flex-1 py-2 text-[10px] font-bold rounded-xl border transition ${
                    hasBox === true
                      ? "bg-[#E1F0FF] border-[#0984E3]/30 text-[#0984E3]"
                      : "bg-[#F8F9FA] border-[#E9ECEF]/80 text-[#636E72]"
                  }`}
                >
                  Kutulu
                </button>
                <button
                  type="button"
                  onClick={() => setHasPapers(hasPapers === true ? null : true)}
                  className={`flex-1 py-2 text-[10px] font-bold rounded-xl border transition ${
                    hasPapers === true
                      ? "bg-[#E1F0FF] border-[#0984E3]/30 text-[#0984E3]"
                      : "bg-[#F8F9FA] border-[#E9ECEF]/80 text-[#636E72]"
                  }`}
                >
                  Belgeli
                </button>
              </div>
            </div>

            {/* Sadece Güvenilir Esnaflar */}
            <div className="space-y-1.5 flex flex-col justify-end">
              <button
                type="button"
                onClick={() => setOnlyTrustedEsnafs(!onlyTrustedEsnafs)}
                className={`w-full py-2 px-3 text-[10px] font-extrabold rounded-xl border transition flex items-center justify-center gap-1.5 ${
                  onlyTrustedEsnafs
                    ? "bg-green-50 border-green-200 text-green-700"
                    : "bg-[#F8F9FA] border-[#E9ECEF]/80 text-[#636E72]"
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Sadece Güvenilir Esnaflar
              </button>
            </div>

            {/* Kordon Türü */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-extrabold text-[#636E72] uppercase tracking-wider block">Kordon Türü</label>
              <div className="flex items-center gap-1.5 bg-[#F8F9FA] border border-[#E9ECEF]/80 rounded-xl px-3 py-2">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#0984E3]" />
                <select
                  value={selectedStrap}
                  onChange={(e) => setSelectedStrap(e.target.value)}
                  className="bg-transparent text-[#2D3436] text-xs font-semibold focus:outline-none cursor-pointer w-full"
                >
                  <option value="">Tüm Kordonlar</option>
                  <option value="Çelik Bilezik">Çelik Bilezik</option>
                  <option value="Deri">Deri Kordon</option>
                  <option value="Kauçuk">Kauçuk Kordon</option>
                  <option value="NATO">NATO Kordon</option>
                  <option value="Hasır">Hasır Kordon</option>
                  <option value="Silikon">Silikon Kordon</option>
                </select>
              </div>
            </div>

            {/* Kasa Malzemesi / Türü */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-extrabold text-[#636E72] uppercase tracking-wider block">Kasa / Türü</label>
              <div className="flex items-center gap-1.5 bg-[#F8F9FA] border border-[#E9ECEF]/80 rounded-xl px-3 py-2">
                <Box className="w-3.5 h-3.5 text-[#0984E3]" />
                <select
                  value={selectedCaseMaterial}
                  onChange={(e) => setSelectedCaseMaterial(e.target.value)}
                  className="bg-transparent text-[#2D3436] text-xs font-semibold focus:outline-none cursor-pointer w-full"
                >
                  <option value="">Tüm Malzemeler</option>
                  <option value="Paslanmaz Çelik">Paslanmaz Çelik</option>
                  <option value="Altın Kaplama">Altın Kaplama</option>
                  <option value="Titanyum">Titanyum</option>
                  <option value="Seramik">Seramik</option>
                  <option value="Bronz">Bronz</option>
                </select>
              </div>
            </div>

            {/* Menşei */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-extrabold text-[#636E72] uppercase tracking-wider block">Menşei</label>
              <div className="flex items-center gap-1.5 bg-[#F8F9FA] border border-[#E9ECEF]/80 rounded-xl px-3 py-2">
                <Compass className="w-3.5 h-3.5 text-[#0984E3]" />
                <select
                  value={selectedOrigin}
                  onChange={(e) => setSelectedOrigin(e.target.value)}
                  className="bg-transparent text-[#2D3436] text-xs font-semibold focus:outline-none cursor-pointer w-full"
                >
                  <option value="">Tüm Ülkeler</option>
                  <option value="İsviçre">İsviçre (Swiss Made)</option>
                  <option value="Japonya">Japonya</option>
                  <option value="Almanya">Almanya</option>
                  <option value="Diğer">Diğer Ülkeler</option>
                </select>
              </div>
            </div>

          </div>
        )}
      </div>

      {/* Active Location or Esnaf Filter Banner */}
      {isAnyFilterActive && (
        <div className="bg-[#E1F0FF]/40 border border-[#0984E3]/15 rounded-2xl p-3 flex items-center justify-between text-xs text-[#0984E3] font-semibold animate-fadeIn">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#0984E3]" />
            <span>
              Aktif filtreler uygulanıyor. {filteredListings.length} ilan bulundu.
            </span>
          </div>
          <button
            type="button"
            onClick={handleResetFilters}
            className="text-[10px] font-bold uppercase tracking-wider text-[#0984E3] hover:underline cursor-pointer bg-white px-2.5 py-1 rounded-lg border border-[#0984E3]/10"
          >
            Filtreleri Sıfırla
          </button>
        </div>
      )}

      {/* Watch Grid */}
      {filteredListings.length === 0 ? (
        <div className="bg-white border border-[#E9ECEF] rounded-2xl p-12 text-center space-y-3">
          <Info className="w-8 h-8 mx-auto text-[#B2BEC3]" />
          <h4 className="text-sm font-semibold text-[#2D3436]">Aradığınız Saat Bulunamadı</h4>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:gap-6">
          {filteredListings.map((watch) => (
            <div
              key={watch.id}
              onClick={() => handleOpenDetail(watch)}
              className="group bg-white border border-[#E9ECEF] hover:border-[#0984E3]/40 rounded-2xl overflow-hidden cursor-pointer shadow-sm hover:shadow-md transition-all duration-300 flex flex-col"
            >
              <div className="aspect-[4/3] bg-[#F1F2F6] relative overflow-hidden shrink-0 border-b border-[#E9ECEF]/60">
                <img
                  src={watch.image_url}
                  alt={watch.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                />
                
                {/* Favorites button */}
                <button
                  onClick={(e) => toggleFavorite(watch.id, e)}
                  className="absolute top-3 left-3 w-8 h-8 rounded-xl bg-white/90 backdrop-blur-sm border border-[#E9ECEF] flex items-center justify-center transition shadow-sm hover:bg-white text-red-500"
                >
                  <Heart className={`w-4.5 h-4.5 ${favorites.includes(watch.id) ? "fill-red-500" : ""}`} />
                </button>

                <span className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm border border-[#E9ECEF] text-[10px] font-mono font-bold text-[#0984E3] px-2.5 py-1 rounded-lg shadow-sm">
                  Kondisyon: {watch.filters.condition_score}
                </span>

                {trustedEsnafs.includes(watch.esnaf.name) && (
                  <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur-sm border border-[#0984E3]/20 text-[#0984E3] text-[9px] font-extrabold px-2.5 py-1 rounded-lg flex items-center gap-1 shadow-sm uppercase tracking-wider">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#0984E3]" /> GÜVENİLİR ESNAF
                  </div>
                )}
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-[#0984E3] font-mono tracking-wider uppercase font-bold">{watch.filters.brand}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg flex items-center gap-0.5 transition ${
                      watch.esnaf.city.toLowerCase().includes(userCity.toLowerCase())
                        ? "bg-green-50 text-[#00B894] border border-green-100"
                        : "text-[#636E72]"
                    }`}>
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span className="truncate max-w-[120px]">{watch.esnaf.city}</span>
                      {watch.esnaf.city.toLowerCase().includes(userCity.toLowerCase()) && (
                        <span className="text-[9px] font-extrabold uppercase ml-1 animate-pulse hidden sm:inline">(YAKINDA)</span>
                      )}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-[#2D3436] line-clamp-1 group-hover:text-[#0984E3] transition">
                    {watch.title}
                  </h3>
                  <p className="text-xs text-[#636E72] line-clamp-2 leading-relaxed">
                    {watch.description}
                  </p>
                </div>

                <div className="border-t border-[#E9ECEF] pt-3.5 flex items-center justify-between shrink-0">
                  <span className="text-sm font-extrabold text-[#0984E3] font-mono">{formatPrice(watch.price_tl)}</span>
                  <div className="flex gap-1.5">
                    {watch.filters.box && <Box className="w-3.5 h-3.5 text-[#B2BEC3]" title="Kutusu var" />}
                    {watch.filters.papers && <FileText className="w-3.5 h-3.5 text-[#B2BEC3]" title="Belgesi var" />}
                    <span className="text-[10px] bg-[#F1F2F6] text-[#636E72] px-2 py-0.5 rounded border border-[#E9ECEF] font-semibold">
                      {watch.filters.movement}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Immersive Detail Modal */}
      {selectedWatch && (
        <div className="fixed inset-0 bg-[#2D3436]/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-[#E9ECEF] rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col md:flex-row shadow-2xl animate-scaleUp">
            
            {/* Modal Image Column */}
            <div className="md:w-1/2 bg-[#F1F2F6] relative min-h-[250px] md:min-h-0 border-r border-[#E9ECEF]/60">
              <img src={selectedWatch.image_url} alt={selectedWatch.title} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
              <button
                onClick={() => setSelectedWatch(null)}
                className="absolute top-4 left-4 bg-white/95 hover:bg-[#F1F2F6] text-[#2D3436] border border-[#E9ECEF] px-3.5 py-2 rounded-xl text-xs font-bold transition shadow-sm z-10"
              >
                Kapat
              </button>
            </div>

            {/* Modal Content Column */}
            <div className="md:w-1/2 p-6 overflow-y-auto flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                
                {/* Brand & Esnaf Metadata */}
                <div className="flex items-center justify-between border-b border-[#E9ECEF] pb-3.5">
                  <div>
                    <span className="text-[10px] text-[#0984E3] font-mono uppercase font-bold block">{selectedWatch.filters.brand}</span>
                    <h2 className="text-lg font-bold text-[#2D3436] leading-snug">{selectedWatch.title}</h2>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] font-bold text-[#2D3436] flex items-center gap-1 justify-end">
                      <span>{selectedWatch.esnaf.name}</span>
                      {trustedEsnafs.includes(selectedWatch.esnaf.name) && (
                        <span className="text-[8px] bg-blue-50 text-[#0984E3] border border-blue-200 font-extrabold px-1.5 py-0.5 rounded-full" title="Güvenilir Esnaf">Güvenilir</span>
                      )}
                    </div>
                    <div className="text-[9px] text-[#636E72] font-bold font-mono mt-0.5">{selectedWatch.esnaf.city} • ★ {selectedWatch.esnaf.rating}</div>
                  </div>
                </div>

                {/* Price Display */}
                <div className="flex items-center justify-between bg-[#F8F9FA] p-4 rounded-2xl border border-[#E9ECEF]">
                  <span className="text-xs font-semibold text-[#636E72]">
                    {trustedEsnafs.includes(selectedWatch.esnaf.name) ? "Güvenilir Esnaf Fiyatı" : "Esnaf Satış Fiyatı"}
                  </span>
                  <span className="text-xl font-extrabold text-[#0984E3] font-mono">{formatPrice(selectedWatch.price_tl)}</span>
                </div>

                {/* AI Generative Description */}
                <div className="space-y-1">
                  <h4 className="text-[10px] uppercase font-mono text-[#636E72] font-bold tracking-wider">Eksper Açıklaması</h4>
                  <p className="text-xs text-[#2D3436] leading-relaxed max-h-[140px] overflow-y-auto pr-2 scrollbar-thin">
                    {selectedWatch.description}
                  </p>
                </div>

                {/* Technical Specifications Matrix */}
                <div className="space-y-2">
                  <h4 className="text-[10px] uppercase font-mono text-[#636E72] font-bold tracking-wider">Teknik Detaylar (Eksper Raporu)</h4>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div className="bg-[#F8F9FA] p-2 rounded-lg border border-[#E9ECEF] flex justify-between">
                      <span className="text-[#636E72]">Mekanizma</span>
                      <span className="text-[#2D3436] font-bold">{selectedWatch.filters.movement}</span>
                    </div>
                    <div className="bg-[#F8F9FA] p-2 rounded-lg border border-[#E9ECEF] flex justify-between">
                      <span className="text-[#636E72]">Kasa Çapı</span>
                      <span className="text-[#2D3436] font-bold">{selectedWatch.filters.case_diameter_mm ? `${selectedWatch.filters.case_diameter_mm} mm` : "Belirtilmemiş"}</span>
                    </div>
                    <div className="bg-[#F8F9FA] p-2 rounded-lg border border-[#E9ECEF] flex justify-between">
                      <span className="text-[#636E72]">Kasa Metal</span>
                      <span className="text-[#2D3436] font-bold truncate max-w-[90px]">{selectedWatch.filters.case_material}</span>
                    </div>
                    <div className="bg-[#F8F9FA] p-2 rounded-lg border border-[#E9ECEF] flex justify-between">
                      <span className="text-[#636E72]">Kordon</span>
                      <span className="text-[#2D3436] font-bold">{selectedWatch.filters.strap_type}</span>
                    </div>
                    <div className="bg-[#F8F9FA] p-2 rounded-lg border border-[#E9ECEF] flex justify-between col-span-2">
                      <span className="text-[#636E72]">Seri Numarası (OCR)</span>
                      <span className="text-[#0984E3] font-bold font-mono">{selectedWatch.filters.serial_number || "Okunamadı / Belirtilmedi"}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Inquiry & Bargaining Contact Section */}
              <div className="border-t border-[#E9ECEF] pt-4 space-y-4">
                
                {/* Contact Tabs */}
                <div className="flex border border-[#E9ECEF] rounded-xl overflow-hidden text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setContactTab("inquiry")}
                    className={`flex-1 py-2 text-center transition ${
                      contactTab === "inquiry" ? "bg-[#0984E3] text-white" : "bg-[#F8F9FA] text-[#636E72] hover:bg-[#F1F2F6]"
                    }`}
                  >
                    Bilgi Al & Mesaj Gönder
                  </button>
                  <button
                    type="button"
                    onClick={() => setContactTab("bargain")}
                    className={`flex-1 py-2 text-center transition flex items-center justify-center gap-1.5 ${
                      contactTab === "bargain" ? "bg-[#0984E3] text-white" : "bg-[#F8F9FA] text-[#636E72] hover:bg-[#F1F2F6]"
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500 animate-pulse" /> Akıllı Pazarlık Masası
                  </button>
                </div>

                {contactTab === "inquiry" ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-1.5 text-[11px] text-[#00B894] font-bold uppercase font-mono">
                      <Check className="w-4 h-4" /> {trustedEsnafs.includes(selectedWatch.esnaf.name) ? "Güvenilir Esnaf Güvencesi & Doğrulanmış Satış" : "Kayıtlı Esnaf Güvencesi & Güvenli Satış"}
                    </div>
                    {inquirySuccess ? (
                      <div className="p-3 bg-[#00B894]/10 border border-[#00B894]/20 rounded-xl text-[#00B894] text-xs font-semibold text-center animate-pulse">
                        📨 Mesajınız esnafa güvenle iletildi!
                      </div>
                    ) : (
                      <form onSubmit={handleSendInquiry} className="space-y-2.5">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            required
                            placeholder="Adınız Soyadınız"
                            value={inquiryName}
                            onChange={(e) => setInquiryName(e.target.value)}
                            className="flex-1 text-xs bg-[#F1F2F6] border border-[#E9ECEF] focus:bg-white rounded-xl p-2.5 text-[#2D3436] placeholder-[#B2BEC3] focus:outline-none focus:border-[#0984E3]/30 transition"
                          />
                        </div>
                        <textarea
                          required
                          value={inquiryMessage}
                          onChange={(e) => setInquiryMessage(e.target.value)}
                          rows={2}
                          className="w-full text-xs bg-[#F1F2F6] border border-[#E9ECEF] focus:bg-white rounded-xl p-2.5 text-[#2D3436] focus:outline-none focus:border-[#0984E3]/30 transition resize-none"
                        />
                        <button
                          type="submit"
                          className="w-full py-3 bg-[#0984E3] hover:bg-[#076bc0] text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm shadow-blue-500/10"
                        >
                          <PhoneCall className="w-3.5 h-3.5" /> {trustedEsnafs.includes(selectedWatch.esnaf.name) ? "Güvenilir Esnafla İletişime Geç" : "Esnafla İletişime Geç"}
                        </button>
                      </form>
                    )}
                  </div>
                ) : (
                  // BARGAINING TAB (Mod 3 - Durum B)
                  <div className="space-y-3">
                    <div className="flex items-center gap-1.5 text-[11px] text-[#0984E3] font-bold uppercase font-mono">
                      <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500" /> Pazarlık Masası
                    </div>

                    {bidResponse ? (
                      <div className="space-y-3 animate-scaleUp">
                        {bidResponse.is_reasonable ? (
                          <div className="p-3 bg-green-50 border border-green-200 rounded-xl space-y-2">
                            <div className="text-xs font-bold text-green-700 flex items-center gap-1">
                              <Check className="w-4 h-4" /> TEKLİF UYGUN & MAKBUL!
                            </div>
                            <p className="text-[11px] text-green-600 leading-normal font-medium">{bidResponse.alert_message || "Teklifiniz esnafımız tarafından makul karşılandı."}</p>
                            {bidResponse.full_offer_message && (
                              <div className="p-2.5 bg-white border border-green-100 rounded-lg text-[10px] text-slate-700 italic">
                                {bidResponse.full_offer_message}
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="p-3 bg-red-50 border border-red-200 rounded-xl space-y-1.5">
                            <div className="text-xs font-bold text-red-700 flex items-center gap-1.5">
                              <AlertTriangle className="w-4 h-4 text-red-500" /> ABSÜRT / ÖLÜCÜ TEKLİF UYARISI!
                            </div>
                            <p className="text-[11px] text-red-600 leading-normal">{bidResponse.alert_message}</p>
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => setBidResponse(null)}
                          className="w-full py-2 bg-[#F1F2F6] hover:bg-[#E9ECEF] border border-[#E9ECEF] text-[#636E72] text-xs font-bold rounded-xl transition"
                        >
                          Yeniden Teklif Ver
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={handleSubmitBid} className="space-y-2.5">
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            required
                            placeholder="Adınız Soyadınız"
                            value={bidName}
                            onChange={(e) => setBidName(e.target.value)}
                            className="text-xs bg-[#F1F2F6] border border-[#E9ECEF] focus:bg-white rounded-xl p-2.5 text-[#2D3436] placeholder-[#B2BEC3] focus:outline-none focus:border-[#0984E3]/30 transition"
                          />
                          <input
                            type="number"
                            required
                            placeholder="Teklifiniz (TL)"
                            value={bidPrice}
                            onChange={(e) => setBidPrice(e.target.value)}
                            className="text-xs bg-[#F1F2F6] border border-[#E9ECEF] focus:bg-white rounded-xl p-2.5 text-[#2D3436] placeholder-[#B2BEC3] focus:outline-none focus:border-[#0984E3]/30 transition font-mono font-bold"
                          />
                        </div>
                        <div className="text-[10px] text-[#636E72] leading-normal bg-slate-50 border border-slate-200 p-2.5 rounded-xl">
                          ℹ <b>Pazarlık Kuralı:</b> İlan fiyatının <b>%20'sinden</b> daha fazla indirim teklif eden ölücü pazarlıklar sistem tarafından doğrudan engellenerek esnafımızın emeği korunur.
                        </div>
                        <button
                          type="submit"
                          disabled={loadingBid}
                          className="w-full py-3 bg-[#2D3436] hover:bg-[#444] text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
                        >
                          {loadingBid ? (
                            <>
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Eksper Teklifi Değerlendiriyor...
                            </>
                          ) : (
                            <>
                              <Send className="w-3.5 h-3.5" /> Fiyat Teklifini Esnafa Sun
                            </>
                          )}
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ÇALINTI İHBAR HAVUZU MODAL */}
      {showStolenModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border border-red-100">
            {/* Modal Header */}
            <div className="p-6 border-b border-[#E9ECEF] flex items-center justify-between bg-red-50/50">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold text-[#2D3436] uppercase tracking-wider">Çalıntı Saat Sorgu & İhbar Havuzu</h3>
                  <p className="text-[10px] text-[#636E72] mt-0.5">Lüks saat hırsızlığını ve mağduriyetleri önlemek için ortak ihbar kayıtları.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowStolenModal(false);
                  setShowStolenForm(false);
                }}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 hover:text-[#2D3436] transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-4 flex-1">
              
              {/* Form trigger and summary stats */}
              <div className="flex items-center justify-between">
                <div className="text-[11px] font-bold text-slate-500">
                  Sistemde Toplam <span className="text-red-600 font-extrabold">{stolenReports.length} Aktif İhbar</span> Listeleniyor
                </div>
                <button
                  type="button"
                  onClick={() => setShowStolenForm(!showStolenForm)}
                  className="text-[10px] bg-red-600 hover:bg-red-700 text-white font-bold px-3 py-1.5 rounded-xl transition cursor-pointer"
                >
                  {showStolenForm ? "Kapat" : "+ Yeni İhbar Ekle"}
                </button>
              </div>

              {/* Form inside modal */}
              {showStolenForm && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!stolenBrand || !stolenSerial) {
                      alert("Lütfen marka ve seri numarası girin.");
                      return;
                    }
                    onAddStolenReport({
                      id: "stolen-" + Date.now(),
                      brand: stolenBrand,
                      serial_number: stolenSerial,
                      reporter_name: stolenReporter || "Anonim Sorumlu",
                      reported_at: new Date().toLocaleDateString("tr-TR"),
                      reward_tl: Number(stolenReward) || 0
                    });
                    setStolenBrand("");
                    setStolenSerial("");
                    setStolenReporter("");
                    setStolenReward("");
                    setShowStolenForm(false);
                  }}
                  className="p-4 bg-red-50/40 rounded-2xl border border-red-100 space-y-3.5 animate-scaleUp text-left"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[9px] font-extrabold text-[#636E72] uppercase tracking-wider block">Saat Markası</label>
                      <input
                        type="text"
                        required
                        placeholder="Örn: Rolex, Cartier, Omega"
                        value={stolenBrand}
                        onChange={(e) => setStolenBrand(e.target.value)}
                        className="w-full text-xs bg-white border border-[#E9ECEF] rounded-xl p-2.5 text-[#2D3436] focus:outline-none focus:border-red-500/40 transition font-semibold"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-extrabold text-[#636E72] uppercase tracking-wider block">Seri Numarası</label>
                      <input
                        type="text"
                        required
                        placeholder="Örn: SN-902931"
                        value={stolenSerial}
                        onChange={(e) => setStolenSerial(e.target.value)}
                        className="w-full text-xs bg-white border border-[#E9ECEF] rounded-xl p-2.5 text-[#2D3436] focus:outline-none focus:border-red-500/40 transition font-mono font-bold"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[9px] font-extrabold text-[#636E72] uppercase tracking-wider block">İhbar Sahibi (Opsiyonel)</label>
                      <input
                        type="text"
                        placeholder="Örn: Ahmet Güven"
                        value={stolenReporter}
                        onChange={(e) => setStolenReporter(e.target.value)}
                        className="w-full text-xs bg-white border border-[#E9ECEF] rounded-xl p-2.5 text-[#2D3436] focus:outline-none focus:border-red-500/40 transition font-semibold"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-extrabold text-[#636E72] uppercase tracking-wider block">Kurtarma Ödülü (TL, Opsiyonel)</label>
                      <input
                        type="number"
                        placeholder="Örn: 25000"
                        value={stolenReward}
                        onChange={(e) => setStolenReward(e.target.value)}
                        className="w-full text-xs bg-[#F8F9FA] border border-[#E9ECEF] rounded-xl p-2.5 text-[#2D3436] focus:outline-none focus:border-red-500/40 transition font-mono font-bold"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl transition cursor-pointer"
                  >
                    İhbarı Havuza Ekle & Yayınla
                  </button>
                </form>
              )}

              {/* List inside modal */}
              <div className="space-y-2 max-h-[40vh] overflow-y-auto pr-1 scrollbar-thin text-left">
                {stolenReports.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 text-xs font-semibold">
                    Aktif çalıntı ihbar kaydı bulunmuyor.
                  </div>
                ) : (
                  stolenReports.map((report) => (
                    <div
                      key={report.id}
                      className="p-3.5 bg-red-50/20 border border-red-100 rounded-2xl flex justify-between items-start text-xs hover:bg-red-50/30 transition duration-300"
                    >
                      <div className="space-y-1">
                        <div className="font-extrabold text-red-600 flex items-center gap-1.5 uppercase">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" /> {report.brand}
                        </div>
                        <div className="text-[10px] text-slate-700 font-mono">
                          SERİ NUMARASI: <span className="font-extrabold text-red-600 bg-red-50 px-1.5 py-0.5 rounded border border-red-100">{report.serial_number}</span>
                        </div>
                        <div className="text-[9px] text-[#636E72] font-semibold">
                          Bildiren: <span className="text-[#2D3436] font-bold">{report.reporter_name}</span> • {report.reported_at}
                        </div>
                      </div>
                      <div className="text-right flex flex-col items-end gap-1 shrink-0 ml-3">
                        {report.reward_tl > 0 && (
                          <span className="text-[9px] bg-amber-100 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-lg font-extrabold uppercase font-mono whitespace-nowrap">
                            Ödül: {formatPrice(report.reward_tl)}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm("Bu çalıntı kaydını kaldırmak istediğinize emin misiniz?")) {
                              onRemoveStolenReport(report.id);
                            }
                          }}
                          className="text-red-600 hover:text-red-900 hover:bg-red-50 p-1.5 rounded-lg transition cursor-pointer"
                          title="İhbarı Kaldır"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-[#E9ECEF] flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setShowStolenModal(false);
                  setShowStolenForm(false);
                }}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded-xl transition cursor-pointer"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
