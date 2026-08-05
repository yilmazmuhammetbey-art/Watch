import React, { useState } from "react";
import { ShieldCheck, Radar, Search, AlertTriangle, Plus, Trash2, Tag, RefreshCw, CheckCircle, Flame } from "lucide-react";
import { StolenReport, ActiveRadar, RadarSecurityResponse } from "../types";

interface RadarSecurityProps {
  stolenReports: StolenReport[];
  activeRadars: ActiveRadar[];
  onAddStolenReport: (report: StolenReport) => void;
  onRemoveStolenReport: (id: string) => void;
  onAddRadar: (radar: ActiveRadar) => void;
  onRemoveRadar: (id: string) => void;
}

export default function RadarSecurity({
  stolenReports,
  activeRadars,
  onAddStolenReport,
  onRemoveStolenReport,
  onAddRadar,
  onRemoveRadar
}: RadarSecurityProps) {
  // Stolen Report states
  const [stolenBrand, setStolenBrand] = useState("");
  const [stolenSerial, setStolenSerial] = useState("");
  const [stolenReporter, setStolenReporter] = useState("");
  const [stolenReward, setStolenReward] = useState("");
  const [showStolenForm, setShowStolenForm] = useState(false);

  // Radar states
  const [radarBrand, setRadarBrand] = useState("");
  const [radarMaxPrice, setRadarMaxPrice] = useState("");
  const [radarMovement, setRadarMovement] = useState("Otomatik");
  const [showRadarForm, setShowRadarForm] = useState(false);

  // AI Security Sandbox state (letting users manually verify)
  const [testSerial, setTestSerial] = useState("");
  const [testBrand, setTestBrand] = useState("");
  const [testPrice, setTestPrice] = useState("");
  const [testMovement, setTestMovement] = useState("Otomatik");
  const [loadingTest, setLoadingTest] = useState(false);
  const [testResult, setTestResult] = useState<RadarSecurityResponse | null>(null);
  const [matchedRadars, setMatchedRadars] = useState<ActiveRadar[]>([]);

  const handleAddStolen = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stolenBrand || !stolenSerial) return;

    const newReport: StolenReport = {
      id: "stolen_" + Date.now(),
      brand: stolenBrand,
      serial_number: stolenSerial.trim(),
      reporter_name: stolenReporter || "Anonim Esnaf",
      reported_at: new Date().toISOString().split("T")[0],
      reward_tl: Number(stolenReward) || 0
    };

    onAddStolenReport(newReport);
    setStolenBrand("");
    setStolenSerial("");
    setStolenReporter("");
    setStolenReward("");
    setShowStolenForm(false);
  };

  const handleAddRadar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!radarBrand || !radarMaxPrice) return;

    const newRadar: ActiveRadar = {
      id: "radar_" + Date.now(),
      brand: radarBrand,
      max_price_tl: Number(radarMaxPrice),
      movement: radarMovement
    };

    onAddRadar(newRadar);
    setRadarBrand("");
    setRadarMaxPrice("");
    setShowRadarForm(false);
  };

  // Run AI security test
  const handleRunSecurityTest = async () => {
    if (!testSerial && !testBrand) return;
    setLoadingTest(true);
    setTestResult(null);
    setMatchedRadars([]);

    try {
      const response = await fetch("/api/listing/radar-security", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serialNumber: testSerial,
          brand: testBrand,
          priceTl: Number(testPrice) || 0,
          movement: testMovement,
          stolenRegistry: stolenReports
        })
      });

      if (!response.ok) {
        throw new Error("Taramada sunucu hatası.");
      }

      const data: RadarSecurityResponse = await response.json();
      setTestResult(data);

      // Simple matchmaking with active radars using tags or brand
      const matched = activeRadars.filter((radar) => {
        const matchBrand = radar.brand.toLowerCase() === testBrand.toLowerCase();
        const priceNum = Number(testPrice) || 0;
        const matchPrice = priceNum <= radar.max_price_tl;
        const matchMove = radar.movement === testMovement;
        return matchBrand && matchPrice && matchMove;
      });
      setMatchedRadars(matched);

    } catch (err: any) {
      alert("Hata: " + err.message);
    } finally {
      setLoadingTest(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(price);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fadeIn" id="radar-security-screen">
      {/* Top Banner */}
      <div className="bg-[#E1F0FF] rounded-3xl border border-[#0984E3]/10 p-6 sm:p-8 relative overflow-hidden shadow-sm">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#0984E3]/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#0984E3]/20 text-[#0984E3] text-[10px] font-bold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" /> Mod 5: Otomatik Çalıntı & İstek Eşleştirme
            </div>
            <h2 className="text-xl sm:text-2xl text-[#2D3436] font-bold">Borsa Radarı & Güvenlik</h2>
            <p className="text-xs text-[#636E72] max-w-xl leading-relaxed">
              Saat pazar yerindeki güvenliği en üst düzeye çıkarın. Seri numarasından çalıntı tespiti yapın ve aradığınız kriterdeki saatler piyasaya düştüğünde anında haberdar olmak için yeni radarlar kurun.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Security Sandbox (Tester) */}
        <div className="lg:col-span-7 bg-white border border-[#E9ECEF] rounded-3xl p-6 shadow-sm space-y-6">
          <div>
            <h3 className="text-sm font-bold text-[#2D3436] flex items-center gap-2">
              <Radar className="w-5 h-5 text-[#0984E3]" /> Güvenlik & Radar Test Laboratuvarı
            </h3>
            <p className="text-xs text-[#636E72] mt-0.5">Sistemin çalıntı kontrolünü ve radar etiketleme mekanizmasını test edin.</p>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#636E72] uppercase font-mono">Saat Markası</label>
                <input
                  type="text"
                  placeholder="Örn: Rolex, Seiko"
                  value={testBrand}
                  onChange={(e) => setTestBrand(e.target.value)}
                  className="w-full text-xs bg-[#F1F2F6] border border-[#E9ECEF] focus:bg-white rounded-xl p-3 text-[#2D3436] placeholder-[#B2BEC3] focus:outline-none focus:border-[#0984E3]/30 transition"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#636E72] uppercase font-mono">Seri Numarası (OCR)</label>
                <input
                  type="text"
                  placeholder="Örn: RX-9988-STOLEN"
                  value={testSerial}
                  onChange={(e) => setTestSerial(e.target.value)}
                  className="w-full text-xs bg-[#F1F2F6] border border-[#E9ECEF] focus:bg-white rounded-xl p-3 text-[#2D3436] placeholder-[#B2BEC3] focus:outline-none focus:border-[#0984E3]/30 transition"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#636E72] uppercase font-mono">Fiyat (TL)</label>
                <input
                  type="number"
                  placeholder="Örn: 275000"
                  value={testPrice}
                  onChange={(e) => setTestPrice(e.target.value)}
                  className="w-full text-xs bg-[#F1F2F6] border border-[#E9ECEF] focus:bg-white rounded-xl p-3 text-[#2D3436] placeholder-[#B2BEC3] focus:outline-none focus:border-[#0984E3]/30 transition"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#636E72] uppercase font-mono">Mekanizma</label>
                <select
                  value={testMovement}
                  onChange={(e) => setTestMovement(e.target.value)}
                  className="w-full text-xs bg-[#F1F2F6] border border-[#E9ECEF] focus:bg-white rounded-xl p-3 text-[#636E72] focus:outline-none focus:border-[#0984E3]/30 transition cursor-pointer"
                >
                  <option value="Otomatik">Otomatik</option>
                  <option value="Kurmalı">Kurmalı</option>
                  <option value="Kuvars">Kuvars</option>
                  <option value="Solar">Solar</option>
                  <option value="Kinetic">Kinetic</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleRunSecurityTest}
              disabled={(!testSerial && !testBrand) || loadingTest}
              className={`w-full py-3.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                (!testSerial && !testBrand) || loadingTest
                  ? "bg-[#F1F2F6] text-[#B2BEC3] cursor-not-allowed border border-[#E9ECEF]"
                  : "bg-[#2D3436] hover:bg-[#444] text-white"
              }`}
            >
              {loadingTest ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> Güvenlik Taraması Yapılıyor...
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" /> Tarayıcıyı Çalıştır (Mod 5)
                </>
              )}
            </button>
          </div>

          {/* Test Results Output */}
          {testResult && (
            <div className="p-5 rounded-2xl border animate-scaleUp space-y-4 bg-slate-50 border-slate-200">
              <div className="flex justify-between items-center">
                <span className="text-[10px] uppercase font-mono font-bold text-[#636E72]">Tarama Sonuç Raporu</span>
                <span className="text-[9px] bg-blue-50 border border-blue-200 text-[#0984E3] px-2 py-0.5 rounded font-mono font-bold">MODE: RADAR_SECURITY</span>
              </div>

              {/* Stolen Alert Box */}
              {testResult.stolen_alert_flag ? (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5 animate-pulse" />
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-red-700">⚠️ ÇALINTI SAAT ALARMI DETEKTED!</h4>
                    <p className="text-[10px] text-red-600 leading-normal">
                      Girilen seri numarası ("{testSerial}") çalıntı ihbar havuzumuzdaki çalıntı bir kayıtla veya son derece şüpheli bir veri kalıbıyla eşleşti. İlan yayını otomatik olarak askıya alındı ve esnaf bilgilendirildi.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-green-50 border border-green-200 rounded-xl flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-green-700">✓ SAAT GÜVENLİ (Temiz Kayıt)</h4>
                    <p className="text-[10px] text-green-600 leading-normal">
                      Seri numarası çalıntı kayıtlarında bulunmadı. Saatiniz "Saat Borsası" esnaf etiketiyle yayına girmeye hazır ve güvenlidir.
                    </p>
                  </div>
                </div>
              )}

              {/* Matched Radars Box */}
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-[#636E72] uppercase font-mono block">Eşleşen Aktif Alıcı Radarları</span>
                {matchedRadars.length > 0 ? (
                  <div className="space-y-1.5">
                    {matchedRadars.map((rad) => (
                      <div key={rad.id} className="p-3 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1.5 text-blue-800 font-bold">
                          <Flame className="w-4 h-4 text-orange-500" /> {rad.brand} Radarı Tetiklendi!
                        </div>
                        <span className="font-semibold text-blue-700">Bütçe: {formatPrice(rad.max_price_tl)} • {rad.movement}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[10px] text-[#B2BEC3]">Bu ilan kriterleriyle eşleşen aktif bir alıcı radarı bulunamadı.</p>
                )}
              </div>

              {/* AI Extracted Tags */}
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-[#636E72] uppercase font-mono block">Sistem Tarafından Üretilen Radar Etiketleri</span>
                <div className="flex flex-wrap gap-2">
                  {testResult.radar_tags.map((tag, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1 bg-white border border-[#E9ECEF] text-[10px] font-mono text-[#2D3436] px-2.5 py-1 rounded-lg">
                      <Tag className="w-3 h-3 text-[#0984E3]" /> {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Radars and Stolen Reports management */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Section: Aktif Alıcı Radarları */}
          <div className="bg-white border border-[#E9ECEF] rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-sm font-bold text-[#2D3436] flex items-center gap-1.5">
                  <Radar className="w-4.5 h-4.5 text-[#0984E3]" /> Aktif Radarlarım
                </h3>
                <p className="text-[10px] text-[#636E72] mt-0.5">Aradığınız kriterleri kurun, saat düştüğünde sistem eşleştirsin.</p>
              </div>
              <button
                onClick={() => setShowRadarForm(!showRadarForm)}
                className="text-[10px] bg-[#E1F0FF] text-[#0984E3] border border-transparent font-bold px-2.5 py-1 rounded-lg hover:bg-blue-100 transition"
              >
                {showRadarForm ? "Kapat" : "Radar Kur"}
              </button>
            </div>

            {/* Expandable Radar form */}
            {showRadarForm && (
              <form onSubmit={handleAddRadar} className="p-4 bg-[#F8F9FA] rounded-2xl border border-[#E9ECEF] space-y-3 animate-scaleUp">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-[#636E72] uppercase">Aranan Marka</label>
                  <input
                    type="text"
                    required
                    placeholder="Örn: Rolex, Seiko, Casio"
                    value={radarBrand}
                    onChange={(e) => setRadarBrand(e.target.value)}
                    className="w-full text-xs bg-white border border-[#E9ECEF] rounded-lg p-2 text-[#2D3436] focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-[#636E72] uppercase">Maks Fiyat (TL)</label>
                    <input
                      type="number"
                      required
                      placeholder="Örn: 50000"
                      value={radarMaxPrice}
                      onChange={(e) => setRadarMaxPrice(e.target.value)}
                      className="w-full text-xs bg-white border border-[#E9ECEF] rounded-lg p-2 text-[#2D3436] focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-[#636E72] uppercase">Mekanizma</label>
                    <select
                      value={radarMovement}
                      onChange={(e) => setRadarMovement(e.target.value)}
                      className="w-full text-xs bg-white border border-[#E9ECEF] rounded-lg p-2 text-[#636E72] focus:outline-none"
                    >
                      <option value="Otomatik">Otomatik</option>
                      <option value="Kurmalı">Kurmalı</option>
                      <option value="Kuvars">Kuvars</option>
                      <option value="Solar">Solar</option>
                    </select>
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full py-2 bg-[#0984E3] hover:bg-[#076bc0] text-white text-xs font-bold rounded-xl transition"
                >
                  Radarı Aktifleştir
                </button>
              </form>
            )}

            {/* Radars List */}
            <div className="space-y-2 max-h-56 overflow-y-auto pr-2 scrollbar-thin">
              {activeRadars.length === 0 ? (
                <p className="text-[11px] text-[#B2BEC3] text-center py-4">Kayıtlı aktif radarınız yok.</p>
              ) : (
                activeRadars.map((radar) => (
                  <div key={radar.id} className="p-3 bg-[#F1F2F6]/50 border border-[#E9ECEF] rounded-xl flex justify-between items-center text-xs">
                    <div>
                      <div className="font-bold text-[#2D3436] flex items-center gap-1.5">
                        <Radar className="w-3.5 h-3.5 text-[#0984E3]" /> {radar.brand}
                      </div>
                      <div className="text-[10px] text-[#636E72] mt-0.5">
                        Maks bütçe: {formatPrice(radar.max_price_tl)} • {radar.movement}
                      </div>
                    </div>
                    <button
                      onClick={() => onRemoveRadar(radar.id)}
                      className="text-[#636E72] hover:text-red-500 p-1.5 transition"
                      title="Radarı Sil"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
