import React, { useState, useRef } from "react";
import { Upload, Sparkles, Check, RefreshCw, Layers, ShieldCheck, HelpCircle } from "lucide-react";
import { WatchListing, QuickListingResponse } from "../types";

interface QuickListingFormProps {
  onAddListing: (newListing: WatchListing) => void;
  currentEsnaf: { name: string; city: string };
  trustedEsnafs: string[];
}

// Preset watch models for fast testing
const QUICK_SAMPLES = [
  {
    name: "Seiko 5 Sports Orange Dial",
    note: "Turuncu kadran Seiko 5, çelik kordon, kutusu var fakat sertifikası kayıp. Çok temiz, sadece tokada kılcal çizikler var.",
    imageUrl: "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?q=80&w=800&auto=format&fit=crop"
  },
  {
    name: "Classic Gold Dress Watch",
    note: "Altın kaplama vintage dress watch, deri kordon, sıfır ayarında. Kutu ve sertifika maalesef yok. Kadran pürüzsüz.",
    imageUrl: "https://images.unsplash.com/photo-1612817159949-195b6eb9e31a?q=80&w=800&auto=format&fit=crop"
  }
];

export default function QuickListingForm({ onAddListing, currentEsnaf, trustedEsnafs = [] }: QuickListingFormProps) {
  const [image, setImage] = useState<string | null>(null);
  const [merchantNote, setMerchantNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [aiResult, setAiResult] = useState<QuickListingResponse | null>(null);
  const [priceTL, setPriceTL] = useState("12500");
  const [successMsg, setSuccessMsg] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Convert uploaded file to base64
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

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const selectSample = (sample: typeof QUICK_SAMPLES[0]) => {
    setImage(sample.imageUrl);
    setMerchantNote(sample.note);
  };

  const generateListing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!image) return;

    setLoading(true);
    setAiResult(null);
    setSuccessMsg("");

    try {
      const response = await fetch("/api/listing/quick", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          images: [image],
          merchantNote,
          esnafName: currentEsnaf.name,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Sunucu hatası oluştu.");
      }

      const data: QuickListingResponse = await response.json();
      setAiResult(data);
    } catch (err: any) {
      alert("Hata: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = () => {
    if (!aiResult || !image) return;

    const brand = aiResult.filters.brand || "Belirtilmemiş";
    const family = aiResult.filters.model_family || "Model";

    const newListing: WatchListing = {
      id: "lst_" + Date.now(),
      title: `${brand} ${family}`,
      description: aiResult.listing_text,
      price_tl: parseFloat(priceTL) || 0,
      image_url: image,
      esnaf: {
        name: currentEsnaf.name,
        city: currentEsnaf.city,
        rating: 4.9,
        verified: true,
      },
      filters: aiResult.filters,
      created_at: new Date().toISOString(),
    };

    onAddListing(newListing);
    setSuccessMsg("🎉 İlan başarıyla Saat Borsası pazar yerine eklendi!");
    
    // Reset form after a small delay
    setTimeout(() => {
      setImage(null);
      setMerchantNote("");
      setAiResult(null);
      setSuccessMsg("");
    }, 2500);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn" id="quick-listing-form">
      {/* Header Banner */}
      <div className="bg-[#E1F0FF] rounded-3xl border border-[#0984E3]/10 p-6 sm:p-8 relative overflow-hidden shadow-sm">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#0984E3]/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#0984E3]/20 text-[#0984E3] text-[10px] font-bold uppercase tracking-wider">
              <Sparkles className="w-3 h-3" /> Mod 1: Akıllı Hızlı İlanlama
            </div>
            <h2 className="text-xl sm:text-2xl text-[#2D3436] font-bold">Esnafa Özel Jet Hızıyla İlan</h2>
            <p className="text-xs text-[#636E72] max-w-xl leading-relaxed">
              Fotoğraf yükleyin, kısa bir not yazın; akıllı eksperimiz saati tanısın, teknik özellikleri çıkarsın ve profesyonel horolojik pazarlama metnini hazırlasın.
            </p>
          </div>
          <div className="flex items-center gap-3 bg-white/80 backdrop-blur-sm border border-[#E9ECEF] p-4 rounded-2xl self-start md:self-auto shadow-sm shrink-0">
            <ShieldCheck className="w-8 h-8 text-[#0984E3] shrink-0" />
            <div>
              <div className="text-[10px] text-[#636E72] font-semibold uppercase">Esnaf Sınıfı</div>
              <div className="text-xs font-bold text-[#2D3436]">{currentEsnaf.name}</div>
              {trustedEsnafs.includes(currentEsnaf.name) ? (
                <div className="text-[10px] text-[#0984E3] font-extrabold flex items-center gap-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0984E3] animate-pulse"></span>
                  Güvenilir Esnaf Yetkisi
                </div>
              ) : (
                <div className="text-[10px] text-[#636E72] font-semibold">Kayıtlı Esnaf Yetkisi</div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Left Side: Upload & Input */}
        <div className="md:col-span-5 space-y-6">
          <div className="bg-white border border-[#E9ECEF] rounded-3xl p-6 shadow-sm space-y-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#636E72] font-mono flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#0984E3]" /> 1. Saat Bilgileri
            </h3>

            {/* Quick Presets for Demo */}
            <div className="space-y-2">
              <label className="text-[11px] text-[#636E72] font-bold uppercase tracking-wider">Hızlı Örnek Yükle (Test İçin)</label>
              <div className="grid grid-cols-2 gap-2">
                {QUICK_SAMPLES.map((sample, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => selectSample(sample)}
                    className="text-left p-2.5 rounded-xl bg-[#F8F9FA] hover:bg-[#F1F2F6] border border-[#E9ECEF] transition text-xs space-y-1 group"
                  >
                    <div className="font-bold text-[#2D3436] truncate group-hover:text-[#0984E3] transition">{sample.name}</div>
                    <div className="text-[10px] text-[#636E72] line-clamp-1">{sample.note}</div>
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={generateListing} className="space-y-5">
              {/* Drag and Drop Zone */}
              <div className="space-y-2">
                <label className="text-[11px] text-[#636E72] font-bold uppercase tracking-wider">Saat Fotoğrafı</label>
                <div
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-5 flex flex-col items-center justify-center cursor-pointer transition relative min-h-[160px] overflow-hidden ${
                    dragActive ? "border-[#0984E3] bg-[#E1F0FF]/20" : "border-[#E9ECEF] bg-[#F8F9FA] hover:border-[#0984E3]/30"
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  {image ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-[#F8F9FA]">
                      <img src={image} alt="Yüklenen Saat" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-[#2D3436]/60 opacity-0 hover:opacity-100 flex items-center justify-center transition">
                        <p className="text-xs text-[#2D3436] bg-white px-3.5 py-2 rounded-xl border border-[#E9ECEF] font-bold">Fotoğrafı Değiştir</p>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center space-y-2 pointer-events-none">
                      <div className="w-10 h-10 rounded-full bg-white border border-[#E9ECEF] flex items-center justify-center mx-auto text-[#636E72]">
                        <Upload className="w-5 h-5 text-[#0984E3]" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#2D3436]">Resim Seçin veya Sürükleyin</p>
                        <p className="text-[10px] text-[#636E72] mt-0.5 font-medium">PNG, JPG, WEBP (Maks 10MB)</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Merchant Short Note */}
              <div className="space-y-1.5">
                <label className="text-[11px] text-[#636E72] font-bold uppercase tracking-wider flex items-center justify-between">
                  <span>Esnafın Kısa Notu</span>
                  <span className="text-[9px] text-[#B2BEC3] font-mono lowercase">tavsiye edilir</span>
                </label>
                <textarea
                  value={merchantNote}
                  onChange={(e) => setMerchantNote(e.target.value)}
                  placeholder="Örn: Seiko 5 Alpinist, kutulu, kondisyonu çok temiz, kordonda hafif yıpranma mevcut..."
                  rows={4}
                  className="w-full text-xs bg-[#F1F2F6] border border-transparent rounded-xl p-3 text-[#2D3436] placeholder-[#B2BEC3] focus:outline-none focus:bg-white focus:border-[#0984E3]/30 resize-none transition"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={!image || loading}
                className={`w-full py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition ${
                  !image || loading
                    ? "bg-[#F1F2F6] text-[#B2BEC3] cursor-not-allowed border border-[#E9ECEF]"
                    : "bg-[#0984E3] hover:bg-[#076bc0] text-white shadow-sm shadow-blue-500/10"
                }`}
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Akıllı Analiz Yapılıyor...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" /> İlan Analizini Başlat
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Right Side: AI Result & Customization */}
        <div className="md:col-span-7">
          {loading ? (
            <div className="bg-white border border-[#E9ECEF] rounded-3xl p-8 shadow-sm flex flex-col items-center justify-center min-h-[400px] text-center space-y-4">
              <div className="relative">
                <div className="w-16 h-16 rounded-full border-4 border-[#0984E3]/15 border-t-[#0984E3] animate-spin"></div>
                <Sparkles className="w-6 h-6 text-[#0984E3] absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 animate-pulse" />
              </div>
              <div className="space-y-1 max-w-sm">
                <h4 className="text-sm font-bold text-[#2D3436]">Akıllı Sistem Analiz Ediyor</h4>
                <p className="text-xs text-[#636E72] leading-relaxed">
                  Kadran tasarımı inceleniyor, indeks ve bezel yapıları ayrıştırılıyor, profesyonel horolojik ilan metni hazırlanıyor. Lütfen bekleyin...
                </p>
              </div>
            </div>
          ) : aiResult ? (
            <div className="bg-white border border-[#E9ECEF] rounded-3xl p-6 shadow-sm space-y-6 animate-fadeIn">
              <div className="flex items-center justify-between border-b border-[#E9ECEF] pb-4">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#636E72] font-mono">2. Teknik Eksper Raporu</h3>
                  <p className="text-xs text-[#B2BEC3] mt-0.5">Mükemmel! Teknik veriler ve ilan açıklaması hazır.</p>
                </div>
                <div className="px-3 py-1 rounded-lg bg-[#00B894]/10 border border-[#00B894]/25 text-[#00B894] text-[10px] font-bold font-mono flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" /> ANALİZ TAMAM
                </div>
              </div>

              {/* Title & Price */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] text-[#636E72] font-bold uppercase tracking-wider">Tespit Edilen Model Başlığı</label>
                  <input
                    type="text"
                    value={`${aiResult.filters.brand} ${aiResult.filters.model_family}`}
                    readOnly
                    className="w-full text-xs bg-[#F1F2F6] border border-[#E9ECEF] rounded-xl p-3 text-[#2D3436] font-bold focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] text-[#636E72] font-bold uppercase tracking-wider">Satış Fiyatı (TL)</label>
                  <input
                    type="number"
                    value={priceTL}
                    onChange={(e) => setPriceTL(e.target.value)}
                    className="w-full text-xs bg-[#F1F2F6] border border-[#0984E3]/20 rounded-xl p-3 text-[#0984E3] font-bold font-mono focus:outline-none focus:bg-white focus:border-[#0984E3]"
                  />
                </div>
              </div>

              {/* Technical Filters parsed by AI */}
              <div className="space-y-2.5">
                <label className="text-[11px] text-[#636E72] font-bold uppercase tracking-wider">Ayıklanan Teknik Özellikler</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  <div className="bg-[#F8F9FA] p-3 rounded-xl border border-[#E9ECEF]">
                    <span className="text-[9px] text-[#636E72] block uppercase font-bold">Marka</span>
                    <span className="text-xs text-[#2D3436] font-bold">{aiResult.filters.brand}</span>
                  </div>
                  <div className="bg-[#F8F9FA] p-3 rounded-xl border border-[#E9ECEF]">
                    <span className="text-[9px] text-[#636E72] block uppercase font-bold">Mekanizma</span>
                    <span className="text-xs text-[#2D3436] font-bold">{aiResult.filters.movement}</span>
                  </div>
                  <div className="bg-[#F8F9FA] p-3 rounded-xl border border-[#E9ECEF]">
                    <span className="text-[9px] text-[#636E72] block uppercase font-bold">Kordon</span>
                    <span className="text-xs text-[#2D3436] font-bold">{aiResult.filters.strap_type}</span>
                  </div>
                  <div className="bg-[#F8F9FA] p-3 rounded-xl border border-[#E9ECEF]">
                    <span className="text-[9px] text-[#636E72] block uppercase font-bold">Kasa Metal</span>
                    <span className="text-xs text-[#2D3436] font-bold">{aiResult.filters.case_material}</span>
                  </div>
                  <div className="bg-[#F8F9FA] p-3 rounded-xl border border-[#E9ECEF]">
                    <span className="text-[9px] text-[#636E72] block uppercase font-bold">Kasa Çapı</span>
                    <span className="text-xs text-[#2D3436] font-bold">
                      {aiResult.filters.case_diameter_mm ? `${aiResult.filters.case_diameter_mm} mm` : "Belirtilmemiş"}
                    </span>
                  </div>
                  <div className="bg-[#F8F9FA] p-3 rounded-xl border border-[#E9ECEF]">
                    <span className="text-[9px] text-[#636E72] block uppercase font-bold">Kondisyon</span>
                    <span className="text-xs text-[#0984E3] font-bold font-mono">{aiResult.filters.condition_score}</span>
                  </div>
                  <div className="bg-[#F8F9FA] p-3 rounded-xl border border-[#E9ECEF]">
                    <span className="text-[9px] text-[#636E72] block uppercase font-bold">Kutu</span>
                    <span className="text-xs text-[#2D3436] font-bold">{aiResult.filters.box ? "Mevcut ✅" : "Yok ❌"}</span>
                  </div>
                  <div className="bg-[#F8F9FA] p-3 rounded-xl border border-[#E9ECEF]">
                    <span className="text-[9px] text-[#636E72] block uppercase font-bold">Belge</span>
                    <span className="text-xs text-[#2D3436] font-bold">{aiResult.filters.papers ? "Mevcut ✅" : "Yok ❌"}</span>
                  </div>
                  <div className="bg-[#F8F9FA] p-3 rounded-xl border border-[#E9ECEF]">
                    <span className="text-[9px] text-[#636E72] block uppercase font-bold">Seri No (OCR)</span>
                    <span className="text-xs text-[#0984E3] font-bold font-mono truncate block" title={aiResult.filters.serial_number || "Okunamadı"}>
                      {aiResult.filters.serial_number || "Okunamadı"}
                    </span>
                  </div>
                </div>
              </div>

              {/* AI Written text */}
              <div className="space-y-1.5">
                <label className="text-[11px] text-[#636E72] font-bold uppercase tracking-wider">Profesyonel İlan Metni</label>
                <textarea
                  value={aiResult.listing_text}
                  onChange={(e) => setAiResult({ ...aiResult, listing_text: e.target.value })}
                  rows={8}
                  className="w-full text-xs bg-[#F1F2F6] border border-[#E9ECEF] focus:bg-white rounded-xl p-3 text-[#2D3436] focus:outline-none focus:border-[#0984E3]/30 leading-relaxed resize-none"
                />
              </div>

              {successMsg && (
                <div className="p-4 bg-[#00B894]/10 border border-[#00B894]/20 rounded-xl text-xs text-[#00B894] font-bold text-center animate-pulse">
                  {successMsg}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setAiResult(null)}
                  className="flex-1 py-3 bg-[#F1F2F6] hover:bg-[#E9ECEF] text-[#2D3436] border border-[#E9ECEF] rounded-xl text-xs font-bold transition"
                >
                  İptal Et
                </button>
                <button
                  type="button"
                  onClick={handlePublish}
                  className="flex-1 py-3 bg-[#0984E3] hover:bg-[#076bc0] text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm shadow-blue-500/10"
                >
                  <Check className="w-4 h-4" /> İlanı Pazar Yerinde Yayınla
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-[#E9ECEF] rounded-3xl p-8 shadow-sm flex flex-col items-center justify-center min-h-[400px] text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#F8F9FA] border border-[#E9ECEF] flex items-center justify-center text-[#B2BEC3]">
                <Sparkles className="w-6 h-6 text-[#0984E3]" />
              </div>
              <div className="space-y-1 max-w-xs">
                <h4 className="text-sm font-bold text-[#636E72]">Rapor Bekleniyor</h4>
                <p className="text-xs text-[#B2BEC3] leading-relaxed">
                  Sol panelden bir saat fotoğrafı ve esnaf notu yükleyip analizi başlattığınızda teknik rapor burada anlık olarak belirecektir.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
