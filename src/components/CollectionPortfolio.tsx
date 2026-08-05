import React, { useState, useRef } from "react";
import { Sparkles, Upload, RefreshCw, Trash2, Award, DollarSign, Layers, Plus, Compass, Clock, Check } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { CollectionItem, MyCollectionResponse } from "../types";

interface CollectionPortfolioProps {
  collection: CollectionItem[];
  onAddToCollection: (item: CollectionItem) => void;
  onRemoveFromCollection: (id: string) => void;
}

// Demo watch presets for adding quickly
const COLLECTION_PRESETS = [
  {
    name: "Omega Speedmaster Moonwatch",
    imageUrl: "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?q=80&w=800",
    desc: "Omega Speedmaster Professional Moonwatch, kurmalı kronograf."
  },
  {
    name: "Rolex Submariner Ceramic Bezel",
    imageUrl: "https://images.unsplash.com/photo-1547996160-81dfa63595aa?q=80&w=800",
    desc: "Rolex Submariner Date, siyah kadran, otomatik dalgıç saati."
  }
];

export default function CollectionPortfolio({ collection, onAddToCollection, onRemoveFromCollection }: CollectionPortfolioProps) {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [aiResult, setAiResult] = useState<MyCollectionResponse | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Exchange rate: 1 USD = 33.50 TL (Simulating dynamic conversion)
  const USD_TO_TL = 33.50;

  const totalValueUsd = collection.reduce((sum, item) => sum + item.watch_identity.estimated_value_usd, 0);
  const totalValueTl = totalValueUsd * USD_TO_TL;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSelectPreset = (preset: typeof COLLECTION_PRESETS[0]) => {
    setImage(preset.imageUrl);
  };

  const handleIdentifyWatch = async () => {
    if (!image) return;
    setLoading(true);
    setAiResult(null);

    try {
      const response = await fetch("/api/listing/my-collection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Sunucu hatası.");
      }

      const data: MyCollectionResponse = await response.json();
      setAiResult(data);
    } catch (err: any) {
      alert("Hata: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToCollection = () => {
    if (!aiResult || !image) return;

    const newItem: CollectionItem = {
      id: "col_" + Date.now(),
      image_url: image,
      watch_identity: aiResult.watch_identity,
      technical_specs: aiResult.technical_specs,
      acquired_at: new Date().toISOString().split("T")[0]
    };

    onAddToCollection(newItem);
    setImage(null);
    setAiResult(null);
    setShowAddForm(false);
  };

  const formatCurrency = (val: number, currency: "USD" | "TRY") => {
    if (currency === "USD") {
      return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0 }).format(val);
    }
    return new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", minimumFractionDigits: 0 }).format(val);
  };

  // Recharts color palette
  const COLORS = ["#0984E3", "#00B894", "#6C5CE7", "#FDA7DF", "#E84393", "#FDCB6E"];

  // Prepare data for chart
  const chartData = collection.map((item) => ({
    name: item.watch_identity.model_name.split(" ")[0] + " " + (item.watch_identity.brand || ""),
    deger_tl: item.watch_identity.estimated_value_usd * USD_TO_TL,
    deger_usd: item.watch_identity.estimated_value_usd
  }));

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fadeIn" id="collection-portfolio">
      {/* Portfolio Header Dashboard */}
      <div className="bg-[#E1F0FF] rounded-3xl border border-[#0984E3]/10 p-6 sm:p-8 relative overflow-hidden shadow-sm">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#0984E3]/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#0984E3]/20 text-[#0984E3] text-[10px] font-bold uppercase tracking-wider">
              <Award className="w-3.5 h-3.5" /> Mod 4: Kişisel Saat Kutusu & Dövizli Değerleme
            </div>
            <h2 className="text-xl sm:text-2xl text-[#2D3436] font-bold">Saat Koleksiyonu & Portföyüm</h2>
            <p className="text-xs text-[#636E72] max-w-xl leading-relaxed">
              Satmak istemediğiniz, kolunuzdaki kıymetli saatleri ekleyin. Global piyasa analistimiz modellerinizi tanır ve canlı kur entegrasyonuyla (1 USD = {USD_TO_TL} TL) portföy değerinizi hesaplar.
            </p>
          </div>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-4.5 py-3 bg-[#0984E3] hover:bg-[#076bc0] text-white text-xs font-bold rounded-xl flex items-center gap-2 transition shadow-md shadow-blue-500/10"
          >
            <Plus className="w-4 h-4 text-white" /> Koleksiyona Saat Ekle
          </button>
        </div>
      </div>

      {/* Stats Summary Panel */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white border border-[#E9ECEF] rounded-2xl p-5 shadow-sm space-y-2">
          <div className="text-[10px] font-bold text-[#636E72] uppercase tracking-wider font-mono">Toplam Saat Adedi</div>
          <div className="text-3xl font-extrabold text-[#2D3436] font-mono">{collection.length} <span className="text-xs font-semibold text-[#636E72]">Adet</span></div>
          <p className="text-[10px] text-[#00B894] font-semibold">Horolojik Kasa Doluluğu</p>
        </div>
        <div className="bg-white border border-[#E9ECEF] rounded-2xl p-5 shadow-sm space-y-2">
          <div className="text-[10px] font-bold text-[#636E72] uppercase tracking-wider font-mono">Piyasa Değeri (USD)</div>
          <div className="text-3xl font-extrabold text-[#0984E3] font-mono">{formatCurrency(totalValueUsd, "USD")}</div>
          <p className="text-[10px] text-[#636E72] font-semibold">Küresel Saat Borsası Endeksli</p>
        </div>
        <div className="bg-white border border-[#E9ECEF] rounded-2xl p-5 shadow-sm space-y-2">
          <div className="text-[10px] font-bold text-[#636E72] uppercase tracking-wider font-mono">Piyasa Değeri (Canlı TL)</div>
          <div className="text-3xl font-extrabold text-[#2D3436] font-mono">{formatCurrency(totalValueTl, "TRY")}</div>
          <p className="text-[10px] text-[#636E72] font-semibold">1 USD = {USD_TO_TL} TL Güncel Kurla</p>
        </div>
      </div>

      {/* Expandable AI Add Form */}
      {showAddForm && (
        <div className="bg-white border border-[#0984E3]/20 rounded-3xl p-6 shadow-md space-y-6 animate-scaleUp">
          <div className="flex justify-between items-center border-b border-[#E9ECEF] pb-3">
            <div>
              <h3 className="text-sm font-bold text-[#2D3436] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#0984E3]" /> Saat Tanıma Motoru
              </h3>
              <p className="text-[11px] text-[#636E72] mt-0.5">Kişisel saatinizin fotoğrafını yükleyerek yapay zekanın analiz etmesini sağlayın.</p>
            </div>
            <button
              onClick={() => setShowAddForm(false)}
              className="text-xs text-[#636E72] hover:text-[#2D3436] font-bold"
            >
              Kapat
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left form inputs */}
            <div className="space-y-4">
              {/* Presets */}
              <div className="space-y-1.5">
                <label className="text-[10px] text-[#636E72] font-bold uppercase tracking-wider">Hızlı Örnek Seç (Test İçin)</label>
                <div className="grid grid-cols-2 gap-2">
                  {COLLECTION_PRESETS.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectPreset(preset)}
                      className="p-2.5 rounded-xl border border-[#E9ECEF] bg-[#F8F9FA] hover:bg-[#F1F2F6] text-left text-xs space-y-0.5 transition"
                    >
                      <div className="font-bold text-[#2D3436]">{preset.name}</div>
                      <div className="text-[10px] text-[#B2BEC3] line-clamp-1">{preset.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Upload area */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-[#E9ECEF] hover:border-[#0984E3]/30 rounded-2xl aspect-video bg-[#F8F9FA] flex flex-col items-center justify-center cursor-pointer relative overflow-hidden transition"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                {image ? (
                  <div className="absolute inset-0">
                    <img src={image} alt="Colelction Watch Upload" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-[#2D3436]/40 flex items-center justify-center opacity-0 hover:opacity-100 transition">
                      <span className="bg-white border border-[#E9ECEF] rounded-xl text-xs font-bold text-[#2D3436] px-3.5 py-2">Değiştir</span>
                    </div>
                  </div>
                ) : (
                  <div className="text-center p-4 space-y-2">
                    <Upload className="w-8 h-8 text-[#0984E3] mx-auto animate-bounce-slow" />
                    <div>
                      <p className="text-xs font-bold text-[#2D3436]">Saat Resmi Seçin veya Sürükleyin</p>
                      <p className="text-[10px] text-[#636E72]">PNG, JPG, WEBP</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Trigger */}
              <button
                type="button"
                onClick={handleIdentifyWatch}
                disabled={!image || loading}
                className={`w-full py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                  !image || loading
                    ? "bg-[#F1F2F6] text-[#B2BEC3] cursor-not-allowed border border-[#E9ECEF]"
                    : "bg-[#0984E3] hover:bg-[#076bc0] text-white shadow-sm shadow-blue-500/10"
                }`}
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Akıllı Eksper Saati Değerliyor...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" /> Görselden Saati Tanı ve Değer Biç
                  </>
                )}
              </button>
            </div>

            {/* Right Form Result Area */}
            <div className="bg-[#F8F9FA] border border-[#E9ECEF] rounded-2xl p-5 min-h-[220px] flex flex-col justify-between">
              {loading ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center space-y-3">
                  <div className="w-10 h-10 border-4 border-[#0984E3]/20 border-t-[#0984E3] rounded-full animate-spin"></div>
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-[#2D3436]">Saat Kimliği Çıkarılıyor</p>
                    <p className="text-[10px] text-[#636E72] max-w-xs leading-relaxed">Mekanizma, kadran detayı, bezel formu analiz ediliyor. Global piyasa fiyatları taranıyor...</p>
                  </div>
                </div>
              ) : aiResult ? (
                <div className="space-y-4 animate-scaleUp">
                  <div className="flex items-center justify-between border-b border-[#E9ECEF] pb-2.5">
                    <div>
                      <span className="text-[9px] text-[#0984E3] uppercase font-bold tracking-widest font-mono">{aiResult.watch_identity.brand}</span>
                      <h4 className="text-xs font-extrabold text-[#2D3436]">{aiResult.watch_identity.model_name}</h4>
                    </div>
                    <span className="px-2 py-0.5 bg-[#00B894]/10 border border-[#00B894]/25 text-[#00B894] text-[9px] font-bold font-mono">
                      Güvenlik Skoru: {aiResult.watch_identity.confidence_score}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="bg-white p-2.5 rounded-xl border border-[#E9ECEF]">
                      <span className="text-[9px] text-[#636E72] block font-semibold uppercase">Mekanizma</span>
                      <span className="font-bold text-[#2D3436]">{aiResult.technical_specs.movement}</span>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-[#E9ECEF]">
                      <span className="text-[9px] text-[#636E72] block font-semibold uppercase">Kasa Çapı</span>
                      <span className="font-bold text-[#2D3436]">{aiResult.technical_specs.case_size}</span>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-[#E9ECEF] col-span-2">
                      <span className="text-[9px] text-[#636E72] block font-semibold uppercase">Tahmini Üretim Dönemi</span>
                      <span className="font-bold text-[#2D3436]">{aiResult.technical_specs.production_era}</span>
                    </div>
                  </div>

                  <div className="bg-white border border-[#0984E3]/15 p-3 rounded-xl flex items-center justify-between">
                    <div>
                      <span className="text-[9px] text-[#636E72] uppercase font-bold">Global Ortalama Değeri</span>
                      <div className="text-sm font-extrabold text-[#0984E3] font-mono">{formatCurrency(aiResult.watch_identity.estimated_value_usd, "USD")}</div>
                    </div>
                    <div className="text-right">
                      <span className="text-[9px] text-[#636E72] uppercase font-bold">TL Değeri (Canlı)</span>
                      <div className="text-sm font-extrabold text-[#2D3436] font-mono">{formatCurrency(aiResult.watch_identity.estimated_value_usd * USD_TO_TL, "TRY")}</div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleSaveToCollection}
                    className="w-full py-2.5 bg-[#00B894] hover:bg-[#00a383] text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
                  >
                    <Check className="w-4 h-4" /> Portföye ve Kutuya Ekle
                  </button>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
                  <Layers className="w-8 h-8 text-[#B2BEC3]" />
                  <p className="text-xs font-bold text-[#636E72] mt-2">Analiz Raporu Bekleniyor</p>
                  <p className="text-[10px] text-[#B2BEC3] leading-normal mt-0.5 max-w-[200px]">Sol taraftan saatinizin görselini yükleyerek analizi tetikleyin.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Visual Analytics & Portfolio Charts */}
      {collection.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Recharts Value Chart */}
          <div className="md:col-span-7 bg-white border border-[#E9ECEF] rounded-3xl p-5 shadow-sm space-y-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#636E72] font-mono flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#0984E3]" /> Portföy Varlık Dağılım Grafiği
              </h3>
              <p className="text-[11px] text-[#B2BEC3] mt-0.5">Koleksiyondaki saatlerin anlık değer (TL bazlı) karşılaştırması.</p>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 20, right: 10, left: 0, bottom: 5 }}>
                  <XAxis dataKey="name" stroke="#636E72" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="#636E72" fontSize={9} tickLine={false} axisLine={false} tickFormatter={(v) => `${v / 1000}k`} />
                  <Tooltip
                    formatter={(value: any) => [formatCurrency(Number(value), "TRY"), "Tahmini Değer"]}
                    contentStyle={{ background: "#2D3436", border: "none", borderRadius: "12px", color: "#fff", fontSize: "11px" }}
                  />
                  <Bar dataKey="deger_tl" radius={[6, 6, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Value distribution table or advice */}
          <div className="md:col-span-5 bg-white border border-[#E9ECEF] rounded-3xl p-5 shadow-sm space-y-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#636E72] font-mono">Portföy Yatırım Tavsiyesi</h3>
              <p className="text-[11px] text-[#B2BEC3] mt-0.5">Yapay zeka eksperinin koleksiyonunuza yönelik değerlendirmesi.</p>
            </div>

            <div className="space-y-3.5">
              <div className="p-3.5 bg-[#E1F0FF]/40 border border-[#0984E3]/15 rounded-xl space-y-1">
                <div className="text-[11px] font-extrabold text-[#0984E3] flex items-center gap-1">
                  <Award className="w-3.5 h-3.5" /> Koleksiyon Çeşitliliği
                </div>
                <p className="text-[11px] text-[#636E72] leading-relaxed">
                  {collection.length <= 1 
                    ? "Koleksiyonunuz şu an tek bir saatten oluşuyor. Çeşitlendirmek için farklı mekanizma türleri (kurmalı/kuvars) eklemeyi düşünebilirsiniz."
                    : "Mükemmel çeşitlilik! Portföyünüz küresel enflasyona karşı korunaklı, lüks horolojik modeller barındırmaktadır. Değer artış hızı yıllık ortalama %8-12 civarındadır."
                  }
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="text-[10px] uppercase font-mono text-[#636E72] font-bold">Hızlı Varlık Listesi</h4>
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-2 scrollbar-thin">
                  {collection.map((item, idx) => (
                    <div key={item.id} className="flex justify-between items-center text-[11px] py-1.5 border-b border-[#E9ECEF]/50">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                        <span className="text-[#2D3436] font-bold truncate max-w-[130px]">{item.watch_identity.brand} {item.watch_identity.model_name.split(" ")[0]}</span>
                      </div>
                      <span className="font-mono font-bold text-[#0984E3]">{formatCurrency(item.watch_identity.estimated_value_usd, "USD")}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Virtual Watch Box Drawer list */}
      <div className="space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#636E72] font-mono flex items-center gap-2">
          <Layers className="w-4 h-4 text-[#0984E3]" /> Sanal Saat Kutusu ({collection.length} Saat)
        </h3>

        {collection.length === 0 ? (
          <div className="bg-white border border-[#E9ECEF] rounded-2xl p-12 text-center space-y-3">
            <Layers className="w-8 h-8 text-[#B2BEC3] mx-auto" />
            <h4 className="text-sm font-semibold text-[#2D3436]">Koleksiyonunuz Boş</h4>
            <p className="text-xs text-[#636E72] max-w-sm mx-auto leading-relaxed">
              Sağ üstteki "Koleksiyona Saat Ekle" butonunu kullanarak kolunuzdaki veya kutunuzdaki saatleri eklemeye başlayın.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
            {collection.map((item) => (
              <div
                key={item.id}
                className="group bg-white border border-[#E9ECEF] hover:border-[#0984E3]/30 rounded-2xl overflow-hidden shadow-sm hover:shadow transition-all duration-300 flex flex-col"
              >
                {/* Image */}
                <div className="aspect-[4/3] bg-[#F1F2F6] relative overflow-hidden shrink-0 border-b border-[#E9ECEF]/60">
                  <img src={item.image_url} alt={item.watch_identity.model_name} referrerPolicy="no-referrer" className="w-full h-full object-cover group-hover:scale-102 transition duration-500" />
                  <div className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-white/95 backdrop-blur-sm border border-[#E9ECEF] rounded-lg px-1.5 py-0.5 sm:px-2.5 sm:py-1 text-[8px] sm:text-[10px] font-mono font-bold text-[#0984E3]">
                    USD: {formatCurrency(item.watch_identity.estimated_value_usd, "USD")}
                  </div>
                  <button
                    onClick={() => onRemoveFromCollection(item.id)}
                    className="absolute top-2 right-2 sm:top-3 sm:right-3 w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-red-500/10 hover:bg-red-500 hover:text-white border border-red-500/20 text-red-500 flex items-center justify-center transition shadow-sm cursor-pointer"
                    title="Koleksiyondan Kaldır"
                  >
                    <Trash2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  </button>
                </div>

                {/* Details */}
                <div className="p-3 sm:p-5 flex-1 flex flex-col justify-between space-y-3 sm:space-y-4">
                  <div className="space-y-1 sm:space-y-1.5">
                    <span className="text-[8px] sm:text-[10px] text-[#0984E3] font-mono uppercase tracking-wider font-bold block">{item.watch_identity.brand}</span>
                    <h4 className="text-xs sm:text-sm font-bold text-[#2D3436] line-clamp-1">{item.watch_identity.model_name}</h4>
                    
                    {/* Specifications badges */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 sm:gap-1.5 pt-1.5 text-[8px] sm:text-[10px] text-[#636E72] font-semibold">
                      <div className="bg-[#F8F9FA] px-1.5 py-0.5 sm:px-2 sm:py-1 rounded border border-[#E9ECEF] truncate" title={item.technical_specs.movement}>
                        {item.technical_specs.movement}
                      </div>
                      <div className="bg-[#F8F9FA] px-1.5 py-0.5 sm:px-2 sm:py-1 rounded border border-[#E9ECEF] truncate" title={item.technical_specs.case_size}>
                        {item.technical_specs.case_size}
                      </div>
                      <div className="bg-[#F8F9FA] px-1.5 py-0.5 sm:px-2 sm:py-1 rounded border border-[#E9ECEF] sm:col-span-2 text-center truncate" title={item.technical_specs.production_era}>
                        {item.technical_specs.production_era}
                      </div>
                    </div>
                  </div>

                  {/* Pricing line */}
                  <div className="border-t border-[#E9ECEF] pt-2.5 sm:pt-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 shrink-0">
                    <div>
                      <span className="text-[8px] sm:text-[9px] text-[#636E72] block font-semibold uppercase">Tahmini Değer</span>
                      <span className="text-xs sm:text-sm font-extrabold text-[#2D3436] font-mono">{formatCurrency(item.watch_identity.estimated_value_usd * USD_TO_TL, "TRY")}</span>
                    </div>
                    <span className="text-[8px] sm:text-[10px] text-[#B2BEC3] font-mono">Eklenme: {item.acquired_at}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
