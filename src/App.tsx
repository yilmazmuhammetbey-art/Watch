import React, { useState, useEffect } from "react";
import { Compass, Heart, PlusCircle, User, Clock, Layers, ShieldCheck, Radar, AlertTriangle, Bell, Info, X, Check, CheckCircle, RefreshCw, Upload, ShieldAlert, Award, Plus, MapPin, Trash2, Edit3, DollarSign, Tag, Settings, Sliders, Briefcase, TrendingUp, Sparkles, Zap, Shield } from "lucide-react";
import { WatchListing, CollectionItem, StolenReport, ActiveRadar, RadarSecurityResponse, DEFAULT_TRUSTED_ESNAFS, isTrustedEsnaf } from "./types";
import { INITIAL_LISTINGS } from "./initialListings";
import WatchMarketplace from "./components/WatchMarketplace";
import WatchVerifier from "./components/WatchVerifier";
import CollectionPortfolio from "./components/CollectionPortfolio";
import RadarSecurity from "./components/RadarSecurity";

// Initial presets for personal watch box/collection
const INITIAL_COLLECTION: CollectionItem[] = [
  {
    id: "col_1",
    image_url: "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?q=80&w=800",
    watch_identity: {
      brand: "Omega",
      model_name: "Speedmaster Moonwatch Professional",
      estimated_value_usd: 7200,
      confidence_score: "98%"
    },
    technical_specs: {
      movement: "Kurmalı Kronograf",
      case_size: "42mm",
      production_era: "2015-2022"
    },
    acquired_at: "2026-01-10"
  },
  {
    id: "col_2",
    image_url: "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?q=80&w=800",
    watch_identity: {
      brand: "Seiko",
      model_name: "Alpinist Automatic Orange",
      estimated_value_usd: 850,
      confidence_score: "95%"
    },
    technical_specs: {
      movement: "Otomatik",
      case_size: "39.5mm",
      production_era: "2020-Present"
    },
    acquired_at: "2026-03-24"
  }
];

// Initial Stolen watch database reports
const INITIAL_STOLEN_REPORTS: StolenReport[] = [
  {
    id: "stolen_1",
    brand: "Rolex",
    serial_number: "RLX-9988-STOLEN",
    reporter_name: "Özkan Kardeşler Horoloji",
    reported_at: "2026-06-15",
    reward_tl: 30000
  },
  {
    id: "stolen_2",
    brand: "Cartier",
    serial_number: "CRT-4411-STOLEN",
    reporter_name: "Ahmet Saray",
    reported_at: "2026-07-02",
    reward_tl: 20000
  }
];

// Initial active Radars
const INITIAL_RADARS: ActiveRadar[] = [
  {
    id: "radar_1",
    brand: "Rolex",
    max_price_tl: 350000,
    movement: "Otomatik"
  },
  {
    id: "radar_2",
    brand: "Seiko",
    max_price_tl: 25000,
    movement: "Otomatik"
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<"marketplace" | "favorites" | "add_watch" | "profile">("marketplace");
  const [addOption, setAddOption] = useState<"collection" | "listing">("listing");
  const [profileSubTab, setProfileSubTab] = useState<"collection" | "my_listings" | "radar" | "settings">("collection");
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [editingPriceVal, setEditingPriceVal] = useState<string>("");
  const [listings, setListings] = useState<WatchListing[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);

  // User City Location States
  const [userCity, setUserCity] = useState<string>(() => {
    return localStorage.getItem("saat_borsasi_user_city") || "İstanbul";
  });
  const [showHeaderCityMenu, setShowHeaderCityMenu] = useState(false);

  const handleSetUserCity = (city: string) => {
    setUserCity(city);
    localStorage.setItem("saat_borsasi_user_city", city);
  };

  // Mod 4 & 5 States
  const [collection, setCollection] = useState<CollectionItem[]>([]);
  const [stolenReports, setStolenReports] = useState<StolenReport[]>([]);
  const [activeRadars, setActiveRadars] = useState<ActiveRadar[]>([]);

  // Scanning alerts
  const [safetyLogAlert, setSafetyLogAlert] = useState<{
    type: "stolen" | "radar";
    title: string;
    message: string;
  } | null>(null);

  // Custom merchant state to showcase esnaf customization
  const [currentEsnaf, setCurrentEsnaf] = useState({
    name: "Özkan Kardeşler Horoloji",
    city: "İstanbul, Fatih"
  });

  // Trusted Esnafs (Güvenilir Esnaflar) managed by the system administrator (user)
  const [trustedEsnafs, setTrustedEsnafs] = useState<string[]>(() => {
    const saved = localStorage.getItem("saat_borsasi_trusted_esnafs");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return DEFAULT_TRUSTED_ESNAFS;
      }
    }
    return DEFAULT_TRUSTED_ESNAFS;
  });

  const handleToggleTrustedEsnaf = (name: string) => {
    setTrustedEsnafs((prev) => {
      let updated;
      const cleanName = name.trim();
      const exists = prev.some(t => t.toLowerCase() === cleanName.toLowerCase());
      if (exists) {
        updated = prev.filter(t => t.toLowerCase() !== cleanName.toLowerCase());
      } else {
        updated = [...prev, cleanName];
      }
      localStorage.setItem("saat_borsasi_trusted_esnafs", JSON.stringify(updated));
      return updated;
    });
  };

  // Load listings, collections, stolen reports, radars from localStorage or defaults
  useEffect(() => {
    // 1. Listings
    const savedListings = localStorage.getItem("saat_borsasi_listings");
    if (savedListings) {
      try {
        setListings(JSON.parse(savedListings));
      } catch (err) {
        setListings(INITIAL_LISTINGS);
      }
    } else {
      setListings(INITIAL_LISTINGS);
      localStorage.setItem("saat_borsasi_listings", JSON.stringify(INITIAL_LISTINGS));
    }

    // 2. Favorites
    const savedFavorites = localStorage.getItem("saat_borsasi_favorites");
    if (savedFavorites) {
      try {
        setFavorites(JSON.parse(savedFavorites));
      } catch (err) {
        setFavorites([]);
      }
    }

    // 3. Collections
    const savedCollection = localStorage.getItem("saat_borsasi_collection");
    if (savedCollection) {
      try {
        setCollection(JSON.parse(savedCollection));
      } catch (err) {
        setCollection(INITIAL_COLLECTION);
      }
    } else {
      setCollection(INITIAL_COLLECTION);
      localStorage.setItem("saat_borsasi_collection", JSON.stringify(INITIAL_COLLECTION));
    }

    // 4. Stolen Reports
    const savedStolen = localStorage.getItem("saat_borsasi_stolen");
    if (savedStolen) {
      try {
        setStolenReports(JSON.parse(savedStolen));
      } catch (err) {
        setStolenReports(INITIAL_STOLEN_REPORTS);
      }
    } else {
      setStolenReports(INITIAL_STOLEN_REPORTS);
      localStorage.setItem("saat_borsasi_stolen", JSON.stringify(INITIAL_STOLEN_REPORTS));
    }

    // 5. Radars
    const savedRadars = localStorage.getItem("saat_borsasi_radars");
    if (savedRadars) {
      try {
        setActiveRadars(JSON.parse(savedRadars));
      } catch (err) {
        setActiveRadars(INITIAL_RADARS);
      }
    } else {
      setActiveRadars(INITIAL_RADARS);
      localStorage.setItem("saat_borsasi_radars", JSON.stringify(INITIAL_RADARS));
    }
  }, []);

  // Update favorites locally and triggers sync
  const handleToggleFavorite = (id: string) => {
    let updated: string[];
    if (favorites.includes(id)) {
      updated = favorites.filter((favId) => favId !== id);
    } else {
      updated = [...favorites, id];
    }
    setFavorites(updated);
    localStorage.setItem("saat_borsasi_favorites", JSON.stringify(updated));
  };

  // Handler to add a listing (triggers automatic safety scans)
  const handleAddListing = async (newListing: WatchListing) => {
    const updated = [newListing, ...listings];
    setListings(updated);
    localStorage.setItem("saat_borsasi_listings", JSON.stringify(updated));

    // AUTOMATIC SECURITY SCAN (Mod 5: Radar & Güvenlik Kontrolü)
    const serial = newListing.filters.serial_number;
    try {
      const response = await fetch("/api/listing/radar-security", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serialNumber: serial,
          brand: newListing.filters.brand,
          priceTl: newListing.price_tl,
          movement: newListing.filters.movement,
          stolenRegistry: stolenReports
        })
      });

      if (response.ok) {
        const checkResult: RadarSecurityResponse = await response.json();

        if (checkResult.stolen_alert_flag) {
          setSafetyLogAlert({
            type: "stolen",
            title: "⚠️ KRİTİK GÜVENLİK ALARMI: Çalıntı Şüphesi!",
            message: `Eklenen saatin seri numarası (${serial || "Okunamadı"}) çalıntı ihbar havuzumuzdaki çalıntı kayıtlarıyla veya son derece şüpheli bir şablonla eşleşti! İlan askıya alındı.`
          });
        } else {
          // Check if matches active radars
          const matches = activeRadars.filter((rad) => {
            const matchBrand = rad.brand.toLowerCase() === newListing.filters.brand.toLowerCase();
            const matchPrice = newListing.price_tl <= rad.max_price_tl;
            const matchMove = rad.movement === newListing.filters.movement;
            return matchBrand && matchPrice && matchMove;
          });

          if (matches.length > 0) {
            setSafetyLogAlert({
              type: "radar",
              title: "🔔 ALICI RADARI TETİKLENDİ!",
              message: `Yayınlanan "${newListing.filters.brand} ${newListing.filters.model_family}" saati, ${matches.length} alıcının kurduğu aktif satın alma radarı kriterleriyle eşleşti! Alıcılara anlık bildirim yollandı.`
            });
          }
        }
      }
    } catch (err) {
      console.error("Automatic security check error:", err);
    }

    // Redirect to marketplace to view newly added listing
    setActiveTab("marketplace");
  };

  // Listings CRUD & Practical Actions
  const handleDeleteListing = (id: string) => {
    if (confirm("Bu saati pazar yeri satış listesinden kaldırmak istediğinize emin misiniz?")) {
      const updated = listings.filter((l) => l.id !== id);
      setListings(updated);
      localStorage.setItem("saat_borsasi_listings", JSON.stringify(updated));
    }
  };

  const handleUpdatePrice = (id: string) => {
    const numPrice = Number(editingPriceVal);
    if (!numPrice || isNaN(numPrice) || numPrice <= 0) return;
    const updated = listings.map((l) => (l.id === id ? { ...l, price_tl: numPrice } : l));
    setListings(updated);
    localStorage.setItem("saat_borsasi_listings", JSON.stringify(updated));
    setEditingPriceId(null);
    setEditingPriceVal("");
  };

  const handleQuickDiscount = (id: string, percentage: number) => {
    const updated = listings.map((l) => {
      if (l.id === id) {
        const discounted = Math.round(l.price_tl * (1 - percentage / 100));
        return { ...l, price_tl: discounted };
      }
      return l;
    });
    setListings(updated);
    localStorage.setItem("saat_borsasi_listings", JSON.stringify(updated));
  };

  // Collection CRUD
  const handleAddToCollection = (item: CollectionItem) => {
    const updated = [item, ...collection];
    setCollection(updated);
    localStorage.setItem("saat_borsasi_collection", JSON.stringify(updated));
  };

  const handleRemoveFromCollection = (id: string) => {
    const updated = collection.filter((item) => item.id !== id);
    setCollection(updated);
    localStorage.setItem("saat_borsasi_collection", JSON.stringify(updated));
  };

  // Stolen Reports CRUD
  const handleAddStolenReport = (report: StolenReport) => {
    const updated = [report, ...stolenReports];
    setStolenReports(updated);
    localStorage.setItem("saat_borsasi_stolen", JSON.stringify(updated));
  };

  const handleRemoveStolenReport = (id: string) => {
    const updated = stolenReports.filter((item) => item.id !== id);
    setStolenReports(updated);
    localStorage.setItem("saat_borsasi_stolen", JSON.stringify(updated));
  };

  // Radars CRUD
  const handleAddRadar = (radar: ActiveRadar) => {
    const updated = [radar, ...activeRadars];
    setActiveRadars(updated);
    localStorage.setItem("saat_borsasi_radars", JSON.stringify(updated));
  };

  const handleRemoveRadar = (id: string) => {
    const updated = activeRadars.filter((rad) => rad.id !== id);
    setActiveRadars(updated);
    localStorage.setItem("saat_borsasi_radars", JSON.stringify(updated));
  };

  // Helper to change merchant profile
  const changeEsnaf = () => {
    const names = [
      { name: "Saray Antika & Saat", city: "Bursa, Osmangazi" },
      { name: "Koleksiyoner Ali Bey", city: "Ankara, Çankaya" },
      { name: "Ege Zaman Tasarımları", city: "İzmir, Konak" },
      { name: "Özkan Kardeşler Horoloji", city: "İstanbul, Fatih" },
      { name: "Bireysel Kullanıcı (Esnaf Değil)", city: "İstanbul, Kadıköy" }
    ];
    const currentIdx = names.findIndex(n => n.name === currentEsnaf.name);
    const nextIdx = (currentIdx + 1) % names.length;
    setCurrentEsnaf(names[nextIdx]);
  };

  // Detailed Manual Listing Form States (for creating a listing under Ekle)
  const [newBrand, setNewBrand] = useState("Seiko");
  const [newModel, setNewModel] = useState("5 Sports GMT");
  const [newMovement, setNewMovement] = useState("Otomatik");
  const [newCaseDiameter, setNewCaseDiameter] = useState("42.5");
  const [newCaseMaterial, setNewCaseMaterial] = useState("Paslanmaz Çelik");
  const [newStrap, setNewStrap] = useState("Çelik Bilezik");
  const [newCondition, setNewCondition] = useState("9/10");
  const [newPrice, setNewPrice] = useState("18500");
  const [newSerial, setNewSerial] = useState("SN-884422");
  const [newBox, setNewBox] = useState(true);
  const [newPapers, setNewPapers] = useState(true);
  const [newDescription, setNewDescription] = useState("Kutulu ve belgeli, sıfır gibi tertemiz Seiko GMT. Herhangi bir çiziği yoktur.");
  const [newImage, setNewImage] = useState("https://images.unsplash.com/photo-1524592094714-0f0654e20314?q=80&w=800");
  
  const [isEsnafListing, setIsEsnafListing] = useState(true);
  const [timeVerified, setTimeVerified] = useState(false);
  const [showListingSuccess, setShowListingSuccess] = useState(false);

  // Sync esnaf listing toggle with selected currentEsnaf
  useEffect(() => {
    const isEsnaf = currentEsnaf.name !== "Bireysel Kullanıcı (Esnaf Değil)";
    setIsEsnafListing(isEsnaf);
  }, [currentEsnaf]);

  const handleManualPublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEsnafListing && !timeVerified) {
      alert("Lütfen önce saatin elinizde bulunduğunu doğrulamak için Zaman Doğrulama aşamasını tamamlayın.");
      return;
    }

    const brandName = newBrand || "Belirtilmemiş";
    const modelFamily = newModel || "Model";

    const newListing: WatchListing = {
      id: "lst_" + Date.now(),
      title: `${brandName} ${modelFamily}`,
      description: newDescription,
      price_tl: parseFloat(newPrice) || 0,
      image_url: newImage || "https://images.unsplash.com/photo-1524592094714-0f0654e20314?q=80&w=800",
      esnaf: {
        name: isEsnafListing ? currentEsnaf.name : "Bireysel Üye (Doğrulanmış)",
        city: currentEsnaf.city,
        rating: isEsnafListing ? 4.9 : 5.0,
        verified: isEsnafListing,
      },
      filters: {
        brand: brandName,
        model_family: modelFamily,
        movement: newMovement,
        strap_type: newStrap,
        case_material: newCaseMaterial,
        case_diameter_mm: parseFloat(newCaseDiameter) || null,
        condition_score: newCondition,
        box: newBox,
        papers: newPapers,
        serial_number: newSerial || null,
      },
      created_at: new Date().toISOString(),
    };

    handleAddListing(newListing);
    setShowListingSuccess(true);
    setTimeout(() => {
      setShowListingSuccess(false);
      setActiveTab("marketplace");
    }, 2000);
  };

  // Personal Collections Quick Manual Add state
  const [colBrand, setColBrand] = useState("Omega");
  const [colModel, setColModel] = useState("Seamaster Diver 300M");
  const [colValueUsd, setColValueUsd] = useState("5800");
  const [colMovement, setColMovement] = useState("Otomatik Co-Axial");
  const [colCaseSize, setColCaseSize] = useState("42mm");
  const [colEra, setColEra] = useState("2020-Present");
  const [colImage, setColImage] = useState("https://images.unsplash.com/photo-1547996160-81dfa63595aa?q=80&w=800");
  const [showColSuccess, setShowColSuccess] = useState(false);

  const handleManualAddToCollection = (e: React.FormEvent) => {
    e.preventDefault();
    const item: CollectionItem = {
      id: "col_" + Date.now(),
      image_url: colImage || "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?q=80&w=800",
      watch_identity: {
        brand: colBrand,
        model_name: colModel,
        estimated_value_usd: parseFloat(colValueUsd) || 0,
        confidence_score: "99%"
      },
      technical_specs: {
        movement: colMovement,
        case_size: colCaseSize,
        production_era: colEra
      },
      acquired_at: new Date().toISOString().split("T")[0]
    };

    handleAddToCollection(item);
    setShowColSuccess(true);
    setTimeout(() => {
      setShowColSuccess(false);
      setActiveTab("profile");
    }, 2000);
  };

  const favoritedListings = listings.filter((item) => favorites.includes(item.id));

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#2D3436] font-sans antialiased selection:bg-[#E1F0FF] selection:text-[#0984E3] pb-28">
      
      {/* Background security notification toast */}
      {safetyLogAlert && (
        <div className="fixed bottom-24 right-6 z-50 max-w-sm bg-white border border-[#E9ECEF] rounded-2xl shadow-2xl p-4.5 animate-scaleUp">
          <div className="flex items-start gap-3">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
              safetyLogAlert.type === "stolen" ? "bg-red-500 text-white" : "bg-blue-500 text-white"
            }`}>
              {safetyLogAlert.type === "stolen" ? <AlertTriangle className="w-4.5 h-4.5" /> : <Bell className="w-4.5 h-4.5" />}
            </div>
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-[#2D3436]">{safetyLogAlert.title}</h4>
              <p className="text-[11px] text-[#636E72] leading-normal">{safetyLogAlert.message}</p>
            </div>
          </div>
          <div className="flex justify-end mt-3 border-t border-[#E9ECEF]/60 pt-2">
            <button
              onClick={() => setSafetyLogAlert(null)}
              className="text-[10px] text-[#0984E3] font-bold uppercase tracking-wider hover:underline"
            >
              Anladım
            </button>
          </div>
        </div>
      )}

      {/* Modern High-Contrast Top Navigation Header */}
      <header className="sticky top-0 bg-white/90 backdrop-blur-md border-b border-[#E9ECEF] h-16 z-30 px-6 sm:px-10 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-[#0984E3] rounded-xl flex items-center justify-center text-white shadow-md shadow-blue-500/10">
            <Clock className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-base tracking-tight uppercase text-[#2D3436]">Saat Borsası</h1>
          </div>
        </div>

        {/* Current profile widget in header */}
        <div className="flex items-center gap-3">
          <div className="text-right hidden xs:block">
            <div className="text-[9px] text-[#636E72] font-semibold uppercase">Aktif Profil</div>
            <div className="text-xs font-bold text-[#2D3436] max-w-[150px] truncate">{currentEsnaf.name}</div>
          </div>
          <button
            onClick={changeEsnaf}
            className="px-3 py-1.5 bg-[#F1F2F6] hover:bg-[#E9ECEF] border border-[#E9ECEF] text-xs font-bold rounded-xl transition"
            title="Bireysel / Esnaf Hesabı Değiştir"
          >
            Profil Değiştir ⇄
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="p-4 sm:p-6 md:p-8 max-w-5xl mx-auto space-y-8">
        
        {/* TAB 1: ANA SAYFA (Watch Marketplace) */}
        {activeTab === "marketplace" && (
          <WatchMarketplace
            listings={listings}
            currentEsnaf={currentEsnaf}
            userCity={userCity}
            setUserCity={handleSetUserCity}
            trustedEsnafs={trustedEsnafs}
            stolenReports={stolenReports}
            onAddStolenReport={handleAddStolenReport}
            onRemoveStolenReport={handleRemoveStolenReport}
          />
        )}

        {/* TAB 2: FAVORİLER */}
        {activeTab === "favorites" && (
          <div className="space-y-6 animate-fadeIn">
            {/* Header */}
            <div className="bg-[#FFF0F2] rounded-3xl border border-red-200/40 p-6 sm:p-8 relative overflow-hidden shadow-sm">
              <div className="absolute top-0 right-0 w-64 h-64 bg-red-500/5 rounded-full blur-3xl pointer-events-none"></div>
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-red-200 text-red-500 text-[10px] font-bold uppercase tracking-wider">
                  <Heart className="w-3.5 h-3.5 fill-red-500 text-red-500" /> Favori Saatleriniz
                </div>
                <h2 className="text-xl sm:text-2xl text-[#2D3436] font-bold">Takibinizdeki İlanlar</h2>
                <p className="text-xs text-[#636E72] max-w-xl leading-relaxed">
                  İlginizi çeken, pazarlık yapmayı düşündüğünüz veya kampanya indirimlerini beklediğiniz favori ilanlarınızı buradan anlık takip edin.
                </p>
              </div>
            </div>

            {favoritedListings.length === 0 ? (
              <div className="bg-white border border-[#E9ECEF] rounded-2xl p-16 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-red-50 border border-red-100 flex items-center justify-center mx-auto text-red-400">
                  <Heart className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-[#2D3436]">Henüz Favori İlan Yok</h4>
                  <p className="text-xs text-[#636E72] max-w-xs mx-auto leading-relaxed">
                    Borsa pazar yerindeki saat ilanlarında bulunan kalp butonlarına tıklayarak ilgilendiğiniz saatleri bu listeye ekleyebilirsiniz.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab("marketplace")}
                  className="px-4 py-2 bg-[#0984E3] hover:bg-[#076bc0] text-white text-xs font-bold rounded-xl transition"
                >
                  Pazar Yerini Gez
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:gap-6 max-w-4xl mx-auto">
                {favoritedListings.map((watch) => (
                  <div
                    key={watch.id}
                    className="bg-white border border-[#E9ECEF] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between"
                  >
                    <div className="aspect-[4/3] bg-[#F1F2F6] relative overflow-hidden">
                      <img src={watch.image_url} alt={watch.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      <button
                        onClick={() => handleToggleFavorite(watch.id)}
                        className="absolute top-3 left-3 w-8 h-8 rounded-xl bg-white/90 backdrop-blur-sm border border-red-100 flex items-center justify-center text-red-500 shadow-sm"
                      >
                        <Heart className="w-4.5 h-4.5 fill-red-500 text-red-500" />
                      </button>
                      <span className="absolute bottom-3 right-3 bg-black/75 backdrop-blur-sm text-[10px] text-white font-mono font-bold px-2 py-0.5 rounded">
                        ★ {watch.esnaf.name.split(" ")[0]}
                      </span>
                    </div>
                    <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                      <div>
                        <span className="text-[9px] text-[#0984E3] font-mono tracking-wider uppercase font-bold block">{watch.filters.brand}</span>
                        <h3 className="text-xs sm:text-sm font-bold text-[#2D3436] line-clamp-1">{watch.title}</h3>
                        <p className="text-[11px] text-[#636E72] line-clamp-1 mt-0.5">{watch.description}</p>
                      </div>
                      <div className="border-t border-[#E9ECEF] pt-2 flex items-center justify-between">
                        <span className="text-xs sm:text-sm font-mono font-extrabold text-[#0984E3]">
                          {new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", minimumFractionDigits: 0 }).format(watch.price_tl)}
                        </span>
                        <button
                          onClick={() => setActiveTab("marketplace")}
                          className="text-[10px] text-[#0984E3] font-bold uppercase hover:underline"
                        >
                          Detaylar ➔
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: SAAT & İLAN EKLEME (Ekle) */}
        {activeTab === "add_watch" && (
          <div className="space-y-6 animate-fadeIn">
            
            {/* Tab Inner Segmented Toggle Option */}
            <div className="flex bg-white border border-[#E9ECEF] p-1.5 rounded-2xl max-w-md mx-auto shadow-sm">
              <button
                type="button"
                onClick={() => setAddOption("listing")}
                className={`flex-1 py-2.5 text-center text-xs font-bold rounded-xl transition ${
                  addOption === "listing"
                    ? "bg-[#0984E3] text-white shadow-sm"
                    : "text-[#636E72] hover:bg-[#F1F2F6] hover:text-[#2D3436]"
                }`}
              >
                Pazar Yerine İlan Gir
              </button>
              <button
                type="button"
                onClick={() => setAddOption("collection")}
                className={`flex-1 py-2.5 text-center text-xs font-bold rounded-xl transition ${
                  addOption === "collection"
                    ? "bg-[#0984E3] text-white shadow-sm"
                    : "text-[#636E72] hover:bg-[#F1F2F6] hover:text-[#2D3436]"
                }`}
              >
                Koleksiyona Saat Ekle
              </button>
            </div>

            {/* OPTION A: PAZAR YERİNE İLAN GİRİŞİ */}
            {addOption === "listing" && (
              <div className="max-w-3xl mx-auto bg-white border border-[#E9ECEF] rounded-3xl p-6 sm:p-8 shadow-sm space-y-8">
                
                <div className="border-b border-[#E9ECEF] pb-4">
                  <h2 className="text-lg font-bold text-[#2D3436]">Yeni Saat İlanı Yayınlayın</h2>
                  <p className="text-xs text-[#636E72] mt-0.5">Aşağıdaki alanları detaylı doldurarak saatinizi güvenle satışa sunun.</p>
                </div>

                {showListingSuccess ? (
                  <div className="p-6 bg-[#00B894]/10 border border-[#00B894]/25 rounded-2xl text-[#00B894] font-bold text-center space-y-2 animate-scaleUp">
                    <CheckCircle className="w-10 h-10 mx-auto text-[#00B894] animate-bounce" />
                    <h3 className="text-sm font-extrabold">İlanınız Başarıyla Yayınlandı!</h3>
                    <p className="text-xs text-[#00B894]/80 font-medium">Borsa pazar yerine yönlendiriliyorsunuz...</p>
                  </div>
                ) : (
                  <form onSubmit={handleManualPublish} className="space-y-6">
                    
                    {/* General Inputs Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-[#636E72]">Marka</label>
                        <input
                          type="text"
                          required
                          value={newBrand}
                          onChange={(e) => setNewBrand(e.target.value)}
                          className="w-full text-xs bg-[#F1F2F6] border border-[#E9ECEF] focus:bg-white rounded-xl p-3 text-[#2D3436] font-semibold focus:outline-none focus:border-[#0984E3]/30 transition"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-[#636E72]">Model Serisi</label>
                        <input
                          type="text"
                          required
                          value={newModel}
                          onChange={(e) => setNewModel(e.target.value)}
                          className="w-full text-xs bg-[#F1F2F6] border border-[#E9ECEF] focus:bg-white rounded-xl p-3 text-[#2D3436] font-semibold focus:outline-none focus:border-[#0984E3]/30 transition"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-[#636E72]">Mekanizma</label>
                        <select
                          value={newMovement}
                          onChange={(e) => setNewMovement(e.target.value)}
                          className="w-full text-xs bg-[#F1F2F6] border border-[#E9ECEF] focus:bg-white rounded-xl p-3 text-[#2D3436] font-semibold focus:outline-none cursor-pointer"
                        >
                          <option value="Otomatik">Otomatik</option>
                          <option value="Kurmalı">Kurmalı</option>
                          <option value="Kuvars">Kuvars</option>
                          <option value="Solar">Solar</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-[#636E72]">Kasa Çapı (mm)</label>
                        <input
                          type="text"
                          value={newCaseDiameter}
                          onChange={(e) => setNewCaseDiameter(e.target.value)}
                          placeholder="Örn: 40"
                          className="w-full text-xs bg-[#F1F2F6] border border-[#E9ECEF] focus:bg-white rounded-xl p-3 text-[#2D3436] font-semibold focus:outline-none focus:border-[#0984E3]/30 transition"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-[#636E72]">Kondisyon Puanı</label>
                        <input
                          type="text"
                          value={newCondition}
                          onChange={(e) => setNewCondition(e.target.value)}
                          placeholder="Örn: 9/10"
                          className="w-full text-xs bg-[#F1F2F6] border border-[#E9ECEF] focus:bg-white rounded-xl p-3 text-[#2D3436] font-semibold focus:outline-none focus:border-[#0984E3]/30 transition"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-[#636E72]">Satış Fiyatı (TL)</label>
                        <input
                          type="number"
                          required
                          value={newPrice}
                          onChange={(e) => setNewPrice(e.target.value)}
                          className="w-full text-xs bg-[#F1F2F6] border border-[#0984E3]/20 focus:bg-white rounded-xl p-3 text-[#0984E3] font-bold font-mono focus:outline-none focus:border-[#0984E3] transition"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-[#636E72]">Kasa Malzemesi</label>
                        <input
                          type="text"
                          value={newCaseMaterial}
                          onChange={(e) => setNewCaseMaterial(e.target.value)}
                          className="w-full text-xs bg-[#F1F2F6] border border-[#E9ECEF] focus:bg-white rounded-xl p-3 text-[#2D3436] font-semibold focus:outline-none transition"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-[#636E72]">Kordon Tipi</label>
                        <input
                          type="text"
                          value={newStrap}
                          onChange={(e) => setNewStrap(e.target.value)}
                          className="w-full text-xs bg-[#F1F2F6] border border-[#E9ECEF] focus:bg-white rounded-xl p-3 text-[#2D3436] font-semibold focus:outline-none transition"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-[#636E72]">Seri Numarası (Varsa)</label>
                        <input
                          type="text"
                          value={newSerial}
                          onChange={(e) => setNewSerial(e.target.value)}
                          placeholder="Örn: SN-993822"
                          className="w-full text-xs bg-[#F1F2F6] border border-[#E9ECEF] focus:bg-white rounded-xl p-3 text-[#2D3436] font-semibold focus:outline-none transition"
                        />
                      </div>
                    </div>

                    {/* Box and Papers Checks */}
                    <div className="flex gap-6 items-center bg-[#F8F9FA] p-4 rounded-2xl border border-[#E9ECEF]">
                      <span className="text-[10px] font-bold uppercase text-[#636E72]">Kutu & Belge Durumu:</span>
                      <label className="flex items-center gap-2 text-xs font-semibold text-[#2D3436] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newBox}
                          onChange={(e) => setNewBox(e.target.checked)}
                          className="w-4 h-4 text-[#0984E3] rounded focus:ring-0 cursor-pointer"
                        />
                        Kutusu Var
                      </label>
                      <label className="flex items-center gap-2 text-xs font-semibold text-[#2D3436] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newPapers}
                          onChange={(e) => setNewPapers(e.target.checked)}
                          className="w-4 h-4 text-[#0984E3] rounded focus:ring-0 cursor-pointer"
                        />
                        Sertifikası Var
                      </label>
                    </div>

                    {/* Description */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-[#636E72]">İlan Açıklaması</label>
                      <textarea
                        required
                        value={newDescription}
                        onChange={(e) => setNewDescription(e.target.value)}
                        rows={3}
                        className="w-full text-xs bg-[#F1F2F6] border border-[#E9ECEF] focus:bg-white rounded-xl p-3 text-[#2D3436] focus:outline-none transition resize-none leading-relaxed"
                      />
                    </div>

                    {/* Image URL input */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-[#636E72]">Saat Fotoğraf Linki (URL)</label>
                      <input
                        type="text"
                        value={newImage}
                        onChange={(e) => setNewImage(e.target.value)}
                        className="w-full text-xs bg-[#F1F2F6] border border-[#E9ECEF] focus:bg-white rounded-xl p-3 text-[#2D3436] focus:outline-none transition"
                      />
                    </div>

                    {/* Account Type Warning */}
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
                      <div>
                        <span className="text-xs font-extrabold text-[#2D3436] block">Yayıncı Sınıfı</span>
                        <span className="text-[10px] text-[#636E72]">
                          {isEsnafListing 
                            ? (trustedEsnafs.includes(currentEsnaf.name) 
                              ? `Güvenilir Esnaf Yetkili Hesap: ${currentEsnaf.name}` 
                              : `Kayıtlı Esnaf Hesabı: ${currentEsnaf.name}`) 
                            : "Bireysel Kullanıcı (Zaman doğrulaması zorunludur)"}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-[#636E72]">Esnaf Hesabı</span>
                        <input
                          type="checkbox"
                          checked={isEsnafListing}
                          onChange={(e) => setIsEsnafListing(e.target.checked)}
                          className="w-9 h-5 bg-gray-200 rounded-full appearance-none cursor-pointer checked:bg-blue-600 relative after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all checked:after:translate-x-4"
                        />
                      </div>
                    </div>

                    {/* INTEGRATED TIME VERIFICATION: Only for non-esnaf accounts */}
                    {!isEsnafListing && (
                      <div className="p-5 bg-amber-50/50 border border-amber-300/40 rounded-2xl space-y-4">
                        <div className="space-y-1">
                          <h4 className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                            <Clock className="w-4 h-4 text-amber-600" /> Zaman Doğrulama (Bireysel İlanlar İçin Zorunlu)
                          </h4>
                          <p className="text-[10px] text-amber-800 leading-normal">
                            Bireysel ilanların sahte olmadığını ve saatin fiziksel olarak elinizde olduğunu kanıtlamak için akıllı zaman doğrulamayı başarıyla tamamlamanız gerekir.
                          </p>
                        </div>

                        {/* Embeded verifier component */}
                        <WatchVerifier
                          hideHeader={true}
                          onVerifySuccess={(success) => setTimeVerified(success)}
                        />

                        {timeVerified ? (
                          <div className="p-3 bg-green-100/70 border border-green-200 rounded-xl text-green-800 text-[11px] font-bold text-center">
                            ✓ Zaman Doğrulama Başarılı! Saatin elinizde olduğu akıllı eksperimiz tarafından onaylandı. İlanı yayınlayabilirsiniz.
                          </div>
                        ) : (
                          <div className="p-3 bg-amber-100/70 border border-amber-200 rounded-xl text-amber-800 text-[11px] font-semibold text-center">
                            ⚠ Lütfen yukarıda istenen zamanlara göre iki saat fotoğrafı yükleyip doğrulamayı çalıştırın.
                          </div>
                        )}
                      </div>
                    )}

                    {/* Submit manual advertisement button */}
                    <button
                      type="submit"
                      disabled={!isEsnafListing && !timeVerified}
                      className={`w-full py-3.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                        (!isEsnafListing && !timeVerified)
                          ? "bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200"
                          : "bg-[#0984E3] hover:bg-[#076bc0] text-white shadow-md shadow-blue-500/10"
                      }`}
                    >
                      <Check className="w-4 h-4 text-white" /> İlanı Pazar Yerinde Yayınla {isEsnafListing && trustedEsnafs.includes(currentEsnaf.name) && "(Güvenilir Esnaf)"}
                    </button>

                  </form>
                )}
              </div>
            )}

            {/* OPTION B: KOLEKSİYONA SAAT EKLEME */}
            {addOption === "collection" && (
              <div className="max-w-2xl mx-auto bg-white border border-[#E9ECEF] rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
                <div className="border-b border-[#E9ECEF] pb-4">
                  <h2 className="text-lg font-bold text-[#2D3436]">Koleksiyonunuza Saat Ekleyin</h2>
                  <p className="text-xs text-[#636E72] mt-0.5">Kişisel saat kutunuza ekleyeceğiniz saatin detaylarını doldurun.</p>
                </div>

                {showColSuccess ? (
                  <div className="p-6 bg-green-50 border border-green-200 rounded-2xl text-green-700 font-bold text-center space-y-1 animate-scaleUp">
                    <Check className="w-8 h-8 text-green-500 mx-auto" />
                    <h3 className="text-sm font-extrabold">Saat Koleksiyonunuza Eklendi!</h3>
                    <p className="text-[11px] text-green-600/80">Kişisel kutunuza ve portföy sayfanıza yönlendiriliyorsunuz...</p>
                  </div>
                ) : (
                  <form onSubmit={handleManualAddToCollection} className="space-y-5">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-[#636E72]">Saat Markası</label>
                        <input
                          type="text"
                          required
                          value={colBrand}
                          onChange={(e) => setColBrand(e.target.value)}
                          className="w-full text-xs bg-[#F1F2F6] border border-[#E9ECEF] focus:bg-white rounded-xl p-3 text-[#2D3436] font-semibold focus:outline-none transition"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-[#636E72]">Model & Referans</label>
                        <input
                          type="text"
                          required
                          value={colModel}
                          onChange={(e) => setNewModel(e.target.value)}
                          className="w-full text-xs bg-[#F1F2F6] border border-[#E9ECEF] focus:bg-white rounded-xl p-3 text-[#2D3436] font-semibold focus:outline-none transition"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-[#636E72]">Piyasa Değeri (USD)</label>
                        <input
                          type="number"
                          required
                          value={colValueUsd}
                          onChange={(e) => setColValueUsd(e.target.value)}
                          className="w-full text-xs bg-[#F1F2F6] border border-[#E9ECEF] focus:bg-white rounded-xl p-3 text-[#0984E3] font-bold focus:outline-none transition"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-[#636E72]">Mekanizma</label>
                        <input
                          type="text"
                          value={colMovement}
                          onChange={(e) => setColMovement(e.target.value)}
                          className="w-full text-xs bg-[#F1F2F6] border border-[#E9ECEF] focus:bg-white rounded-xl p-3 text-[#2D3436] focus:outline-none transition"
                        />
                      </div>
                      <div className="space-y-1 col-span-2 sm:col-span-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-[#636E72]">Kasa Çapı</label>
                        <input
                          type="text"
                          value={colCaseSize}
                          onChange={(e) => setColCaseSize(e.target.value)}
                          className="w-full text-xs bg-[#F1F2F6] border border-[#E9ECEF] focus:bg-white rounded-xl p-3 text-[#2D3436] focus:outline-none transition"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-[#636E72]">Tahmini Üretim Yılı / Dönemi</label>
                        <input
                          type="text"
                          value={colEra}
                          onChange={(e) => setColEra(e.target.value)}
                          className="w-full text-xs bg-[#F1F2F6] border border-[#E9ECEF] focus:bg-white rounded-xl p-3 text-[#2D3436] focus:outline-none transition"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-[#636E72]">Saat Fotoğrafı (URL)</label>
                        <input
                          type="text"
                          value={colImage}
                          onChange={(e) => setColImage(e.target.value)}
                          className="w-full text-xs bg-[#F1F2F6] border border-[#E9ECEF] focus:bg-white rounded-xl p-3 text-[#2D3436] focus:outline-none transition"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3.5 bg-[#00B894] hover:bg-[#00a383] text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm shadow-green-500/10"
                    >
                      <Plus className="w-4 h-4 text-white" /> Saati Koleksiyon Kutuma Ekle
                    </button>
                  </form>
                )}
              </div>
            )}

          </div>
        )}

        {/* TAB 4: PROFiLİM (Elevated Functional, Practical & Simple Profile Dashboard) */}
        {activeTab === "profile" && (
          <div className="space-y-6 animate-fadeIn">
            
            {/* 1. HERO PROFILE CARD */}
            <div className="bg-white border border-[#E9ECEF] rounded-3xl p-5 sm:p-6 shadow-sm space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E9ECEF] pb-5">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-[#0984E3] to-[#00B894] rounded-2xl flex items-center justify-center text-white text-lg font-bold shadow-md shadow-blue-500/15 shrink-0">
                    {currentEsnaf.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-base sm:text-lg font-extrabold text-[#2D3436] leading-tight">{currentEsnaf.name}</h2>
                      <button
                        onClick={changeEsnaf}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-[#636E72] hover:text-[#2D3436] text-[10px] font-bold rounded-lg transition cursor-pointer flex items-center gap-1 shrink-0"
                        title="Farklı Esnaf / Bireysel Hesaba Geç"
                      >
                        <RefreshCw className="w-3 h-3" /> Hesap Değiştir
                      </button>
                    </div>
                    <p className="text-xs text-[#636E72] font-semibold mt-0.5 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#0984E3]" /> {currentEsnaf.city} • <span className="text-amber-500 font-bold">★ 4.9</span>
                    </p>
                    <div className="mt-1.5">
                      {trustedEsnafs.includes(currentEsnaf.name) ? (
                        <span className="inline-flex items-center gap-1 bg-blue-50 border border-blue-200/60 text-[#0984E3] text-[9px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider">
                          <CheckCircle className="w-3 h-3" /> Güvenilir Esnaf Statüsü Aktif
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 bg-slate-100 border border-slate-200 text-[#636E72] text-[9px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider">
                          <Info className="w-3 h-3" /> Standart Kayıtlı Hesap
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Total Portfolio Highlight */}
                <div className="bg-[#F8F9FA] border border-[#E9ECEF] rounded-2xl p-3.5 sm:px-5 sm:py-3 flex sm:flex-col justify-between sm:justify-center items-center sm:items-end gap-2 sm:gap-0 shrink-0">
                  <span className="text-[10px] text-[#636E72] font-bold uppercase tracking-wider">Toplam Portföy Değeri</span>
                  <div className="text-right">
                    <div className="text-sm sm:text-base font-extrabold text-[#00B894] font-mono">
                      {new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", minimumFractionDigits: 0 }).format(
                        collection.reduce((acc, item) => acc + item.watch_identity.estimated_value_usd * 33.50, 0)
                      )}
                    </div>
                    <div className="text-[10px] text-[#636E72] font-mono">
                      (~${collection.reduce((acc, item) => acc + item.watch_identity.estimated_value_usd, 0).toLocaleString()} USD)
                    </div>
                  </div>
                </div>
              </div>

              {/* 4 Clickable Quick Metric Buttons / Segmented Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <button
                  type="button"
                  onClick={() => setProfileSubTab("collection")}
                  className={`p-3 rounded-2xl border transition text-left flex flex-col justify-between gap-1.5 cursor-pointer ${
                    profileSubTab === "collection"
                      ? "bg-blue-50/70 border-[#0984E3] shadow-sm text-[#0984E3]"
                      : "bg-[#F8F9FA] border-transparent hover:border-[#E9ECEF] text-[#2D3436]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider opacity-75">Koleksiyonum</span>
                    <Layers className={`w-4 h-4 ${profileSubTab === "collection" ? "text-[#0984E3]" : "text-slate-400"}`} />
                  </div>
                  <div className="text-base sm:text-lg font-extrabold font-mono">{collection.length} <span className="text-xs font-normal text-slate-500">Saat</span></div>
                </button>

                <button
                  type="button"
                  onClick={() => setProfileSubTab("my_listings")}
                  className={`p-3 rounded-2xl border transition text-left flex flex-col justify-between gap-1.5 cursor-pointer ${
                    profileSubTab === "my_listings"
                      ? "bg-blue-50/70 border-[#0984E3] shadow-sm text-[#0984E3]"
                      : "bg-[#F8F9FA] border-transparent hover:border-[#E9ECEF] text-[#2D3436]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider opacity-75">İlanlarım</span>
                    <Tag className={`w-4 h-4 ${profileSubTab === "my_listings" ? "text-[#0984E3]" : "text-slate-400"}`} />
                  </div>
                  <div className="text-base sm:text-lg font-extrabold font-mono">
                    {listings.filter(l => l.esnaf.name === currentEsnaf.name).length} <span className="text-xs font-normal text-slate-500">Aktif</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setProfileSubTab("radar")}
                  className={`p-3 rounded-2xl border transition text-left flex flex-col justify-between gap-1.5 cursor-pointer ${
                    profileSubTab === "radar"
                      ? "bg-blue-50/70 border-[#0984E3] shadow-sm text-[#0984E3]"
                      : "bg-[#F8F9FA] border-transparent hover:border-[#E9ECEF] text-[#2D3436]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider opacity-75">Radarım</span>
                    <Radar className={`w-4 h-4 ${profileSubTab === "radar" ? "text-[#0984E3]" : "text-slate-400"}`} />
                  </div>
                  <div className="text-base sm:text-lg font-extrabold font-mono">{activeRadars.length} <span className="text-xs font-normal text-slate-500">Alarm</span></div>
                </button>

                <button
                  type="button"
                  onClick={() => setProfileSubTab("settings")}
                  className={`p-3 rounded-2xl border transition text-left flex flex-col justify-between gap-1.5 cursor-pointer ${
                    profileSubTab === "settings"
                      ? "bg-blue-50/70 border-[#0984E3] shadow-sm text-[#0984E3]"
                      : "bg-[#F8F9FA] border-transparent hover:border-[#E9ECEF] text-[#2D3436]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider opacity-75">Ayarlar</span>
                    <Settings className={`w-4 h-4 ${profileSubTab === "settings" ? "text-[#0984E3]" : "text-slate-400"}`} />
                  </div>
                  <div className="text-xs sm:text-sm font-bold truncate">Şehir & Esnaf</div>
                </button>
              </div>
            </div>

            {/* 2. SUB-TAB CONTENT PANELS */}
            {profileSubTab === "collection" && (
              <div className="space-y-4 animate-fadeIn">
                <div className="flex items-center justify-between bg-white px-5 py-3 rounded-2xl border border-[#E9ECEF] shadow-2xs">
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-[#0984E3]" />
                    <h3 className="text-xs font-extrabold text-[#2D3436] uppercase tracking-wider">Kişisel Saat Kutunuz & Portföy Analizi</h3>
                  </div>
                  <button
                    onClick={() => {
                      setActiveTab("add_watch");
                      setAddOption("collection");
                    }}
                    className="text-[10px] bg-[#00B894] hover:bg-[#00a383] text-white font-bold px-3 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Koleksiyona Saat Ekle
                  </button>
                </div>
                <CollectionPortfolio
                  collection={collection}
                  onAddToCollection={handleAddToCollection}
                  onRemoveFromCollection={handleRemoveFromCollection}
                />
              </div>
            )}

            {profileSubTab === "my_listings" && (
              <div className="space-y-4 animate-fadeIn">
                <div className="flex items-center justify-between bg-white px-5 py-3 rounded-2xl border border-[#E9ECEF] shadow-2xs">
                  <div className="flex items-center gap-2">
                    <Tag className="w-4 h-4 text-[#0984E3]" />
                    <h3 className="text-xs font-extrabold text-[#2D3436] uppercase tracking-wider">Aktif Satış İlanlarınız</h3>
                  </div>
                  <button
                    onClick={() => {
                      setActiveTab("add_watch");
                      setAddOption("listing");
                    }}
                    className="text-[10px] bg-[#0984E3] hover:bg-[#076bc0] text-white font-bold px-3 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Yeni İlan Yayınla
                  </button>
                </div>

                {(() => {
                  const myActiveListings = listings.filter(l => l.esnaf.name === currentEsnaf.name);
                  if (myActiveListings.length === 0) {
                    return (
                      <div className="bg-white border border-[#E9ECEF] rounded-3xl p-12 text-center space-y-4">
                        <div className="w-12 h-12 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center mx-auto text-[#0984E3]">
                          <Tag className="w-6 h-6" />
                        </div>
                        <div className="space-y-1">
                          <h4 className="text-sm font-bold text-[#2D3436]">Bu Hesap Adına Aktif İlan Bulunmuyor</h4>
                          <p className="text-xs text-[#636E72] max-w-xs mx-auto leading-relaxed">
                            "{currentEsnaf.name}" profiliyle pazar yerinde şu an yayında olan bir saatiniz yok. Hemen ücretsiz ilan verebilirsiniz.
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            setActiveTab("add_watch");
                            setAddOption("listing");
                          }}
                          className="px-4 py-2.5 bg-[#0984E3] hover:bg-[#076bc0] text-white text-xs font-bold rounded-xl transition cursor-pointer inline-flex items-center gap-1.5"
                        >
                          <Plus className="w-4 h-4" /> Saat Satış İlanı Oluştur
                        </button>
                      </div>
                    );
                  }
                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {myActiveListings.map((watch) => (
                        <div key={watch.id} className="bg-white border border-[#E9ECEF] rounded-2xl p-4 shadow-sm space-y-3 flex flex-col justify-between hover:border-[#0984E3]/40 transition">
                          <div className="flex items-start gap-3.5">
                            <img src={watch.image_url} alt={watch.title} referrerPolicy="no-referrer" className="w-20 h-20 rounded-xl object-cover bg-slate-100 shrink-0 border border-[#E9ECEF]" />
                            <div className="space-y-1 min-w-0 flex-1">
                              <div className="flex items-center justify-between">
                                <span className="text-[9px] font-mono font-extrabold text-[#0984E3] uppercase bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100">{watch.filters.brand}</span>
                                <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">● Yayında</span>
                              </div>
                              <h4 className="text-xs sm:text-sm font-bold text-[#2D3436] truncate">{watch.title}</h4>
                              <p className="text-[10px] text-[#636E72] font-mono">Konum: {watch.location_city}</p>
                            </div>
                          </div>

                          {/* Price & Quick Edit Section */}
                          <div className="bg-[#F8F9FA] p-2.5 rounded-xl border border-[#E9ECEF] flex items-center justify-between">
                            <div>
                              <span className="text-[9px] text-[#636E72] font-semibold block uppercase">Satış Fiyatı</span>
                              {editingPriceId === watch.id ? (
                                <div className="flex items-center gap-1 mt-0.5">
                                  <input
                                    type="number"
                                    value={editingPriceVal}
                                    onChange={(e) => setEditingPriceVal(e.target.value)}
                                    placeholder="Yeni TL"
                                    className="w-24 text-xs font-mono font-bold p-1 bg-white border border-[#0984E3] rounded-md focus:outline-none"
                                    autoFocus
                                  />
                                  <button
                                    onClick={() => handleUpdatePrice(watch.id)}
                                    className="p-1 bg-[#00B894] text-white rounded-md hover:bg-[#00a383] text-[10px] font-bold"
                                    title="Kaydet"
                                  >
                                    ✓
                                  </button>
                                  <button
                                    onClick={() => setEditingPriceId(null)}
                                    className="p-1 bg-slate-200 text-slate-600 rounded-md hover:bg-slate-300 text-[10px] font-bold"
                                    title="İptal"
                                  >
                                    ✕
                                  </button>
                                </div>
                              ) : (
                                <span className="text-xs sm:text-sm font-extrabold text-[#2D3436] font-mono">
                                  {new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", minimumFractionDigits: 0 }).format(watch.price_tl)}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleQuickDiscount(watch.id, 5)}
                                className="px-2 py-1 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-[9px] font-extrabold rounded-lg transition cursor-pointer flex items-center gap-1"
                                title="Fiyatı Anında %5 İndir ve Dikkat Çek"
                              >
                                <Zap className="w-3 h-3 text-amber-500 fill-amber-500" /> %5 İndir
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingPriceId(watch.id);
                                  setEditingPriceVal(watch.price_tl.toString());
                                }}
                                className="p-1.5 bg-white hover:bg-slate-100 border border-[#E9ECEF] text-slate-600 rounded-lg transition cursor-pointer"
                                title="Fiyatı Düzenle"
                                >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteListing(watch.id)}
                                className="p-1.5 bg-red-50 hover:bg-red-500 hover:text-white border border-red-200 text-red-600 rounded-lg transition cursor-pointer"
                                title="İlanı Yayından Kaldır"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            )}

            {profileSubTab === "radar" && (
              <div className="space-y-4 animate-fadeIn">
                <div className="flex items-center justify-between bg-white px-5 py-3 rounded-2xl border border-[#E9ECEF] shadow-2xs">
                  <div className="flex items-center gap-2">
                    <Radar className="w-4 h-4 text-[#0984E3]" />
                    <h3 className="text-xs font-extrabold text-[#2D3436] uppercase tracking-wider">Alıcı Radarı & Çalıntı Güvenliği</h3>
                  </div>
                </div>
                <RadarSecurity
                  stolenReports={stolenReports}
                  activeRadars={activeRadars}
                  onAddStolenReport={handleAddStolenReport}
                  onRemoveStolenReport={handleRemoveStolenReport}
                  onAddRadar={handleAddRadar}
                  onRemoveRadar={handleRemoveRadar}
                />
              </div>
            )}

            {profileSubTab === "settings" && (
              <div className="space-y-6 animate-fadeIn">
                
                {/* Şehir Konum Ayarı Card */}
                <div className="bg-white border border-[#E9ECEF] rounded-3xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center gap-2.5 border-b border-[#E9ECEF] pb-3">
                    <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#0984E3] flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-xs font-extrabold text-[#2D3436] uppercase tracking-wider">Yaşadığınız Şehir ve Konum</h3>
                      <p className="text-[10px] text-[#636E72] mt-0.5">Bulunduğunuz şehri seçerek yakınınızdaki fırsatları ve esnaf ilanlarını öne çıkarın.</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-2">
                      {["İstanbul", "Ankara", "İzmir", "Bursa", "Antalya", "Adana", "Trabzon"].map((city) => (
                        <button
                          key={city}
                          type="button"
                          onClick={() => handleSetUserCity(city)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                            userCity === city
                              ? "bg-[#0984E3] text-white shadow-sm"
                              : "bg-[#F8F9FA] hover:bg-slate-200 border border-[#E9ECEF] text-[#2D3436]"
                          }`}
                        >
                          {userCity === city ? "✓ " + city : city}
                        </button>
                      ))}
                    </div>

                    <div className="pt-2">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-[#636E72] block mb-1">Farklı Şehir Girişi</label>
                      <div className="flex items-center gap-2 max-w-sm">
                        <input
                          type="text"
                          placeholder="Örn: Gaziantep, Muğla..."
                          value={userCity}
                          onChange={(e) => handleSetUserCity(e.target.value)}
                          className="flex-1 text-xs bg-[#F8F9FA] border border-[#E9ECEF] focus:bg-white rounded-xl p-2.5 text-[#2D3436] font-bold focus:outline-none focus:border-[#0984E3] transition"
                        />
                        <div className="bg-[#00B894]/10 border border-[#00B894]/20 text-[#00B894] text-[10px] font-bold px-3 py-2.5 rounded-xl flex items-center gap-1 shrink-0">
                          <CheckCircle className="w-3.5 h-3.5" /> Kaydedildi
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Güvenilir Esnaf Yönetim Card */}
                <div className="bg-white border border-[#E9ECEF] rounded-3xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center gap-2.5 border-b border-[#E9ECEF] pb-3">
                    <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                      <Award className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-xs font-extrabold text-[#2D3436] uppercase tracking-wider">Güvenilir Esnaf Yetki Paneli</h3>
                      <p className="text-[10px] text-[#636E72] mt-0.5">Pazar yerinde "Güvenilir Esnaf" rozetine sahip olacak saat ustalarını ve mağazaları yönetin.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {Array.from(new Set([
                      ...listings.map(l => l.esnaf.name),
                      "Özkan Kardeşler Horoloji",
                      "Zaman Ustası Horoloji",
                      "Kardeşler Saatçilik",
                      "Asil Zaman Koleksiyonu",
                      "Ege Antika & Saat",
                      "Bursa Saray Saatçilik"
                    ])).filter(name => name && name !== "Bireysel Üye (Doğrulanmış)" && name !== "Bireysel Kullanıcı (Esnaf Değil)").map((esnafName) => {
                      const isTrusted = trustedEsnafs.includes(esnafName);
                      return (
                        <div
                          key={esnafName}
                          className={`p-3 rounded-2xl border transition flex items-center justify-between gap-2.5 ${
                            isTrusted
                              ? "bg-blue-50/40 border-[#0984E3]/30 shadow-2xs"
                              : "bg-[#F8F9FA]/60 border-[#E9ECEF] hover:bg-slate-100"
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-bold text-[#2D3436] truncate">{esnafName}</div>
                            <div className="text-[9px] text-[#636E72] font-semibold mt-0.5 flex items-center gap-1">
                              {isTrusted ? <span className="text-[#0984E3] font-bold">★ Güvenilir Esnaf</span> : "Standart Satıcı"}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleToggleTrustedEsnaf(esnafName)}
                            className={`text-[9px] font-extrabold px-2.5 py-1.5 rounded-xl transition cursor-pointer shrink-0 ${
                              isTrusted
                                ? "bg-[#0984E3] text-white hover:bg-[#076bc0]"
                                : "bg-white border border-[#E9ECEF] text-[#636E72] hover:bg-slate-50"
                            }`}
                          >
                            {isTrusted ? "Yetki Al" : "Yetki Ver"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>
            )}

          </div>
        )}

      </main>

      {/* Floating Bottom Navigation Tab Bar (Swiss/Modern Minimal Floating Style) */}
      <div className="fixed bottom-4 inset-x-0 z-40 px-4">
        <nav className="max-w-md mx-auto rounded-2xl border border-gray-200/70 shadow-xl bg-white/95 backdrop-blur-md px-6 py-2.5 flex justify-between items-center transition-all duration-300">
          
          {/* Tab 1: Ana Sayfa */}
          <button
            onClick={() => setActiveTab("marketplace")}
            className={`flex flex-col items-center gap-1 p-1 cursor-pointer transition ${
              activeTab === "marketplace" ? "text-[#0984E3]" : "text-gray-400 hover:text-gray-600"
            }`}
          >
            <Compass className="w-5 h-5" />
            <span className="text-[9px] font-bold tracking-tight">Pazar Yeri</span>
          </button>

          {/* Tab 2: Favoriler */}
          <button
            onClick={() => setActiveTab("favorites")}
            className={`flex flex-col items-center gap-1 p-1 cursor-pointer transition ${
              activeTab === "favorites" ? "text-red-500" : "text-gray-400 hover:text-gray-600"
            }`}
          >
            <Heart className={`w-5 h-5 ${activeTab === "favorites" ? "fill-red-500" : ""}`} />
            <span className="text-[9px] font-bold tracking-tight">Favoriler</span>
          </button>

          {/* Tab 3: Ekle */}
          <button
            onClick={() => {
              setActiveTab("add_watch");
              // reset time verified states on open
              setTimeVerified(false);
            }}
            className={`flex flex-col items-center gap-1 p-1 cursor-pointer transition ${
              activeTab === "add_watch" ? "text-[#0984E3]" : "text-gray-400 hover:text-gray-600"
            }`}
          >
            <PlusCircle className="w-5 h-5" />
            <span className="text-[9px] font-bold tracking-tight">Saat Ekle</span>
          </button>

          {/* Tab 4: Profilim */}
          <button
            onClick={() => setActiveTab("profile")}
            className={`flex flex-col items-center gap-1 p-1 cursor-pointer transition ${
              activeTab === "profile" ? "text-[#0984E3]" : "text-gray-400 hover:text-gray-600"
            }`}
          >
            <User className="w-5 h-5" />
            <span className="text-[9px] font-bold tracking-tight">Profilim</span>
          </button>

        </nav>
      </div>

    </div>
  );
}
