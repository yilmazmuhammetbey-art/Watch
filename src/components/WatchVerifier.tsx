import React, { useState, useRef } from "react";
import { Clock, ShieldAlert, CheckCircle, XCircle, RefreshCw, Upload, HelpCircle, Eye, AlertTriangle } from "lucide-react";
import { TimeVerificationResponse } from "../types";

// Standard demo combinations representing different testing cases
const VERIFICATION_DEMOS = [
  {
    name: "Başarılı Doğrulama (Aynı Saat)",
    desc: "Aynı saatin, belirtilen 10:10 zamanında çekilmiş iki resmi.",
    image1: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?q=80&w=800",
    image2: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?q=80&w=800",
    targetTime1: "10:10",
    targetTime2: "10:10"
  },
  {
    name: "Hile Tespiti (Farklı Saatler)",
    desc: "İki resimde tamamen farklı marka/model saatler kullanılarak sistemi yanıltma testi.",
    image1: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?q=80&w=800", // Seiko green
    image2: "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?q=80&w=800", // Tissot blue
    targetTime1: "10:10",
    targetTime2: "10:10"
  },
  {
    name: "Zaman Uyuşmazlığı",
    desc: "Saatin üzerindeki gerçek zaman ile istenen hedef zamanların uyuşmaması durumu.",
    image1: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?q=80&w=800", // Seiko green (shows ~10:10)
    image2: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?q=80&w=800", // Seiko green (shows ~10:10)
    targetTime1: "10:10",
    targetTime2: "04:25" // Will fail since the watch actually shows 10:10
  }
];

interface WatchVerifierProps {
  onVerifySuccess?: (success: boolean) => void;
  hideHeader?: boolean;
}

export default function WatchVerifier({ onVerifySuccess, hideHeader = false }: WatchVerifierProps) {
  const [targetTime1, setTargetTime1] = useState("10:10");
  const [targetTime2, setTargetTime2] = useState("04:25");
  const [image1, setImage1] = useState<string | null>(null);
  const [image2, setImage2] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TimeVerificationResponse | null>(null);
  const [activeDemoIdx, setActiveDemoIdx] = useState<number | null>(null);

  const fileInput1Ref = useRef<HTMLInputElement>(null);
  const fileInput2Ref = useRef<HTMLInputElement>(null);

  // Generate new random target times (standard round intervals to make setting easy)
  const rollRandomTimes = () => {
    const times = ["10:10", "04:25", "08:20", "11:50", "02:15", "09:45", "01:30"];
    const t1 = times[Math.floor(Math.random() * times.length)];
    let t2 = times[Math.floor(Math.random() * times.length)];
    while (t1 === t2) {
      t2 = times[Math.floor(Math.random() * times.length)];
    }
    setTargetTime1(t1);
    setTargetTime2(t2);
    setResult(null);
    setActiveDemoIdx(null);
  };

  const handleFileChange = (num: 1 | 2, e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        if (num === 1) setImage1(reader.result as string);
        else setImage2(reader.result as string);
      };
      reader.readAsDataURL(file);
      setActiveDemoIdx(null);
      setResult(null);
    }
  };

  const loadDemo = (idx: number) => {
    const demo = VERIFICATION_DEMOS[idx];
    setImage1(demo.image1);
    setImage2(demo.image2);
    setTargetTime1(demo.targetTime1);
    setTargetTime2(demo.targetTime2);
    setActiveDemoIdx(idx);
    setResult(null);
  };

  const executeVerification = async () => {
    if (!image1 || !image2) return;

    setLoading(true);
    setResult(null);

    try {
      const response = await fetch("/api/listing/verify-time", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image1,
          image2,
          targetTime1,
          targetTime2,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Doğrulama işlemi başarısız oldu.");
      }

      const data: TimeVerificationResponse = await response.json();
      setResult(data);
      if (onVerifySuccess) {
        onVerifySuccess(data.verification_successful);
      }
    } catch (err: any) {
      alert("Hata: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn" id="watch-verifier">
      {/* Title & Banner */}
      {!hideHeader && (
        <div className="bg-[#E1F0FF] rounded-3xl border border-[#0984E3]/10 p-6 sm:p-8 relative overflow-hidden shadow-sm">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#0984E3]/5 rounded-full blur-3xl pointer-events-none"></div>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#0984E3]/20 text-[#0984E3] text-[10px] font-bold uppercase tracking-wider">
                <Clock className="w-3 h-3" /> Mod 2: Zaman Doğrulama Modülü
              </div>
              <h2 className="text-xl sm:text-2xl text-[#2D3436] font-bold">Sahte İlan ve Dolandırıcılık Engelleme</h2>
              <p className="text-xs text-[#636E72] max-w-xl leading-relaxed">
                Kullanıcıların elinde saatin gerçekten fiziksel olarak bulunup bulunmadığını kanıtlamak için, sistem tarafından atanan rastgele zamanlara saatin ayarlanıp fotoğraflanması istenir. Sistemimiz akrep/yelkovanı ve saatin orijinalliğini anlık karşılaştırır.
              </p>
            </div>
            <button
              onClick={rollRandomTimes}
              className="px-4 py-2.5 bg-[#2D3436] hover:bg-[#444] text-white border-transparent text-xs font-bold rounded-xl flex items-center gap-1.5 transition self-start md:self-auto shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5 text-white animate-spin-slow" /> Rastgele Zaman Ata
            </button>
          </div>
        </div>
      )}

      {/* Target Times Indicator */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white border border-[#E9ECEF] rounded-2xl p-4 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E1F0FF] border border-[#0984E3]/15 flex items-center justify-center text-[#0984E3] font-bold">1</div>
            <div>
              <p className="text-[10px] text-[#636E72] uppercase tracking-wider font-bold">Birinci İstenen Zaman</p>
              <p className="text-[11px] text-[#B2BEC3] font-medium">Saat akrep/yelkovanı bu zamanı göstermeli</p>
            </div>
          </div>
          <span className="text-xl font-bold text-[#2D3436] font-mono tracking-wider bg-[#F1F2F6] px-3.5 py-1.5 rounded-xl border border-[#E9ECEF]">{targetTime1}</span>
        </div>
        <div className="bg-white border border-[#E9ECEF] rounded-2xl p-4 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E1F0FF] border border-[#0984E3]/15 flex items-center justify-center text-[#0984E3] font-bold">2</div>
            <div>
              <p className="text-[10px] text-[#636E72] uppercase tracking-wider font-bold">İkinci İstenen Zaman</p>
              <p className="text-[11px] text-[#B2BEC3] font-medium">Saat akrep/yelkovanı bu zamanı göstermeli</p>
            </div>
          </div>
          <span className="text-xl font-bold text-[#2D3436] font-mono tracking-wider bg-[#F1F2F6] px-3.5 py-1.5 rounded-xl border border-[#E9ECEF]">{targetTime2}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Left column: Controls and presets */}
        <div className="md:col-span-4 space-y-6">
          {/* Preset Demos */}
          <div className="bg-white border border-[#E9ECEF] rounded-3xl p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-1.5 text-[#2D3436] font-bold text-xs uppercase tracking-wider">
              <Eye className="w-4 h-4 text-[#0984E3]" /> Hızlı Test Senaryoları
            </div>
            <p className="text-xs text-[#636E72] leading-relaxed font-medium">
              Kendi saatinizin fotoğraflarını çekmek yerine, yapay zekanın dolandırıcılık tespit kabiliyetini görmek için hazır senaryoları yükleyebilirsiniz.
            </p>
            <div className="space-y-2.5">
              {VERIFICATION_DEMOS.map((demo, idx) => (
                <button
                  key={idx}
                  onClick={() => loadDemo(idx)}
                  className={`w-full text-left p-3 rounded-xl border transition text-xs flex flex-col gap-1 ${
                    activeDemoIdx === idx
                      ? "bg-[#E1F0FF] border-[#0984E3]/30 text-[#0984E3] font-semibold"
                      : "bg-[#F8F9FA] hover:bg-[#F1F2F6] border-[#E9ECEF] text-[#636E72] hover:text-[#2D3436]"
                  }`}
                >
                  <span className="font-bold">{demo.name}</span>
                  <span className="text-[10px] text-[#B2BEC3] leading-relaxed font-medium">{demo.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Action Trigger */}
          <button
            onClick={executeVerification}
            disabled={!image1 || !image2 || loading}
            className={`w-full py-3.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition uppercase tracking-wider ${
              !image1 || !image2 || loading
                ? "bg-[#F1F2F6] text-[#B2BEC3] cursor-not-allowed border border-[#E9ECEF]"
                : "bg-[#0984E3] hover:bg-[#076bc0] text-white shadow-sm shadow-blue-500/15"
            }`}
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" /> Yapay Zeka Taraması Sürüyor...
              </>
            ) : (
              <>
                <Clock className="w-4 h-4" /> Zamanı ve Orijinalliği Doğrula
              </>
            )}
          </button>
        </div>

        {/* Right column: Image upload and result analysis */}
        <div className="md:col-span-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Foto 1 */}
            <div className="space-y-2">
              <label className="text-[11px] text-[#636E72] font-bold uppercase tracking-wider block">Fotoğraf 1 ({targetTime1})</label>
              <div
                onClick={() => fileInput1Ref.current?.click()}
                className="aspect-square bg-white border-2 border-dashed border-[#E9ECEF] hover:border-[#0984E3]/30 rounded-2xl flex flex-col items-center justify-center cursor-pointer relative overflow-hidden transition"
              >
                <input
                  ref={fileInput1Ref}
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileChange(1, e)}
                  className="hidden"
                />
                {image1 ? (
                  <img src={image1} alt="Doğrulama Saat 1" referrerPolicy="no-referrer" className="w-full h-full object-cover animate-scaleUp" />
                ) : (
                  <div className="text-center p-4 space-y-2 text-[#636E72]">
                    <Upload className="w-6 h-6 mx-auto text-[#0984E3]" />
                    <p className="text-xs font-bold text-[#2D3436]">Fotoğraf 1 Seç</p>
                  </div>
                )}
              </div>
            </div>

            {/* Foto 2 */}
            <div className="space-y-2">
              <label className="text-[11px] text-[#636E72] font-bold uppercase tracking-wider block">Fotoğraf 2 ({targetTime2})</label>
              <div
                onClick={() => fileInput2Ref.current?.click()}
                className="aspect-square bg-white border-2 border-dashed border-[#E9ECEF] hover:border-[#0984E3]/30 rounded-2xl flex flex-col items-center justify-center cursor-pointer relative overflow-hidden transition"
              >
                <input
                  ref={fileInput2Ref}
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileChange(2, e)}
                  className="hidden"
                />
                {image2 ? (
                  <img src={image2} alt="Doğrulama Saat 2" referrerPolicy="no-referrer" className="w-full h-full object-cover animate-scaleUp" />
                ) : (
                  <div className="text-center p-4 space-y-2 text-[#636E72]">
                    <Upload className="w-6 h-6 mx-auto text-[#0984E3]" />
                    <p className="text-xs font-bold text-[#2D3436]">Fotoğraf 2 Seç</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* AI Analysis Result Panel */}
          {loading ? (
            <div className="bg-white border border-[#E9ECEF] rounded-3xl p-8 shadow-sm flex flex-col items-center justify-center min-h-[220px] text-center space-y-4">
              <div className="relative">
                <div className="w-12 h-12 rounded-full border-4 border-[#0984E3]/15 border-t-[#0984E3] animate-spin"></div>
                <Clock className="w-5 h-5 text-[#0984E3] absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 animate-pulse" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-[#2D3436]">Zaman ve Dolandırıcılık Analizi Çalışıyor</h4>
                <p className="text-xs text-[#636E72] max-w-md leading-relaxed">
                  Görsellerdeki saatin kasa formu, bezel detayları ve kadran renkleri eşleştiriliyor. Akrep ve yelkovanın açıları istenen zamanlarla karşılaştırılıyor.
                </p>
              </div>
            </div>
          ) : result ? (
            <div className={`bg-white border rounded-3xl p-6 shadow-sm space-y-5 animate-scaleUp border-2 ${
              result.verification_successful ? "border-[#00B894]/30" : "border-[#D63031]/30"
            }`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E9ECEF] pb-4">
                <div className="flex items-center gap-3">
                  {result.verification_successful ? (
                    <CheckCircle className="w-10 h-10 text-[#00B894] shrink-0" />
                  ) : (
                    <XCircle className="w-10 h-10 text-[#D63031] shrink-0" />
                  )}
                  <div>
                    <h3 className="text-xs font-bold text-[#2D3436] uppercase tracking-wider font-mono">
                      Analiz Sonucu: {result.verification_successful ? "DOĞRULANDI" : "REDDEDİLDİ"}
                    </h3>
                    <p className="text-xs text-[#636E72] mt-0.5">Saat Borsası AI Güvenlik Motoru Kararı</p>
                  </div>
                </div>
                <div className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest ${
                  result.verification_successful ? "bg-[#00B894]/10 text-[#00B894] border border-[#00B894]/20" : "bg-[#D63031]/10 text-[#D63031] border border-[#D63031]/20"
                }`}>
                  {result.verification_successful ? "GÜVENLİ İLAN" : "ŞÜPHELİ İLAN"}
                </div>
              </div>

              {/* Matrix of findings */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-[#F8F9FA] p-3 rounded-xl border border-[#E9ECEF] space-y-1">
                  <span className="text-[10px] text-[#636E72] uppercase block font-bold">Foto 1 Zamanı</span>
                  <span className="text-xs text-[#2D3436] font-bold font-mono flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#0984E3]" />
                    {result.detected_time_image_1}
                    <span className="text-[10px] font-medium text-[#B2BEC3]">(Hedef: {targetTime1})</span>
                  </span>
                </div>
                <div className="bg-[#F8F9FA] p-3 rounded-xl border border-[#E9ECEF] space-y-1">
                  <span className="text-[10px] text-[#636E72] uppercase block font-bold">Foto 2 Zamanı</span>
                  <span className="text-xs text-[#2D3436] font-bold font-mono flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#0984E3]" />
                    {result.detected_time_image_2}
                    <span className="text-[10px] font-medium text-[#B2BEC3]">(Hedef: {targetTime2})</span>
                  </span>
                </div>
                <div className="bg-[#F8F9FA] p-3 rounded-xl border border-[#E9ECEF] space-y-1">
                  <span className="text-[10px] text-[#636E72] uppercase block font-bold">Eşleşme Durumu</span>
                  <span className={`text-xs font-bold flex items-center gap-1.5 ${
                    result.same_watch_confirmed ? "text-[#00B894]" : "text-[#D63031]"
                  }`}>
                    {result.same_watch_confirmed ? (
                      <>
                        <CheckCircle className="w-3.5 h-3.5" /> Aynı Saat Onaylandı
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="w-3.5 h-3.5" /> Farklı Saatler Tespit Edildi!
                      </>
                    )}
                  </span>
                </div>
              </div>

              {/* Status messages / reasons */}
              {result.verification_successful ? (
                <div className="p-3.5 bg-[#00B894]/10 border border-[#00B894]/20 text-[#00B894] rounded-xl text-xs leading-relaxed font-semibold">
                  <strong>Harika Haber!</strong> Sistemimiz her iki görseldeki saatin de birebir aynı olduğunu doğruladı ve akrep/yelkovan açılarının hedef zamanlar ({targetTime1} ve {targetTime2}) ile tam uyuştuğunu onayladı. Bu ilan doğrulanmış ve güvenli olarak pazar yerinde yayınlanmaya hazırdır.
                </div>
              ) : (
                <div className="p-3.5 bg-[#D63031]/10 border border-[#D63031]/20 text-[#D63031] rounded-xl text-xs space-y-2 leading-relaxed">
                  <div className="font-bold flex items-center gap-1.5 text-[#D63031]">
                    <ShieldAlert className="w-4 h-4 shrink-0" /> Sistem Hata Raporu:
                  </div>
                  <p className="font-mono text-[#2D3436] bg-[#F8F9FA] p-2.5 rounded-xl border border-[#E9ECEF] text-xs">
                    {result.error_message || "Zamanlar hedef değerlerle veya saatler birbiriyle eşleşmedi."}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white border border-[#E9ECEF] rounded-3xl p-8 shadow-sm flex flex-col items-center justify-center min-h-[220px] text-center space-y-3">
              <ShieldAlert className="w-8 h-8 text-[#B2BEC3]" />
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold text-[#636E72]">Karar Mekanizması Bekleniyor</h4>
                <p className="text-[11px] text-[#B2BEC3] leading-relaxed">
                  Saat resimlerini yükleyin veya hazır bir hızlı senaryo seçip doğrulama butonuna tıklayın. Karar raporu burada anında üretilecektir.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
