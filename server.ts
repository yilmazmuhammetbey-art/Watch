import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Setup high body parser limits for handling high-res base64 watch photos
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Lazy initializer for Google GenAI SDK
let aiClient: GoogleGenAI | null = null;

function getAIClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not defined in the environment variables.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// -----------------------------------------------------------------------------
// API Endpoints
// -----------------------------------------------------------------------------

// API Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Saat Borsası Engine is running." });
});

/**
 * MOD 1: HIZLI İLANLAMA (Quick Listing Generation)
 * Accepts base64 images and a short merchant note.
 * Generates technical filters and a high-fidelity Turkish description using Gemini 3.5 Flash.
 */
app.post("/api/listing/quick", async (req, res) => {
  try {
    const { images, merchantNote, esnafName } = req.body;

    if (!images || !Array.isArray(images) || images.length === 0) {
      return res.status(400).json({ error: "En az bir adet saat fotoğrafı yüklemelisiniz." });
    }

    const ai = getAIClient();
    const contents: any[] = [];

    // Parse the base64 or URL images
    for (const imgSource of images) {
      let mimeType = "image/jpeg";
      let base64Data = "";

      if (imgSource.startsWith("http://") || imgSource.startsWith("https://")) {
        try {
          const fetchRes = await fetch(imgSource);
          const arrayBuffer = await fetchRes.arrayBuffer();
          const buffer = Buffer.from(arrayBuffer);
          base64Data = buffer.toString("base64");
          const contentType = fetchRes.headers.get("content-type");
          if (contentType) {
            mimeType = contentType;
          }
        } catch (fetchErr: any) {
          console.error("Failed to fetch image URL:", imgSource, fetchErr);
          return res.status(400).json({ error: `Görsel adresi indirilemedi: ${imgSource}` });
        }
      } else if (imgSource.includes(";base64,")) {
        const parts = imgSource.split(";base64,");
        mimeType = parts[0].replace("data:", "");
        base64Data = parts[1];
      } else {
        base64Data = imgSource;
      }

      contents.push({
        inlineData: {
          mimeType,
          data: base64Data,
        },
      });
    }

    // Add prompt part
    const promptText = `
Sen 'Saat Borsası' pazar yeri uygulamasının yapay zeka eksperisin.
Esnaf adı: ${esnafName || "Seçkin Saat"}
Esnafın kısa notu: "${merchantNote || "Belirtilmemiş"}"

Görevlerin:
1. Yüklenen saat fotoğraflarını ve esnafın notunu detaylı şekilde analiz et.
2. Saat meraklılarının (horoloji severlerin) diline uygun, son derece ilgi çekici, güven verici ve profesyonel bir Türkçe ilan açıklaması (listing_text) yaz. Saat terminolojisini (örn: Kondisyon, Kalibre, Bezel, Kadran, Lug, İndeks, Mekanizma vb.) doğru ve yerinde kullan. Esnaf adını ve onun güvencesini ön plana çıkar.
3. Uygulamanın filtre sistemini beslemek için teknik özellikleri çıkar (brand, model_family, movement, strap_type, case_material, case_diameter_mm, condition_score, box, papers).
4. Eğer fotoğrafta saatin arkasında veya kadran kenarında Seri Numarası (Serial Number) net görünüyorsa veya esnafın notunda belirtilmişse OCR ile oku ve "serial_number" olarak kaydet. Bulunamazsa null bırak.

Kurallar:
- movement için sadece şunlardan birini seçebilirsin: "Otomatik" / "Kurmalı" / "Kuvars" / "Solar" / "Kinetic"
- strap_type için sadece şunlardan birini seçebilirsin: "Çelik Bilezik" / "Deri" / "Kauçuk" / "NATO" / "Hasır"
- case_material için sadece şunlardan birini seçebilirsin: "Paslanmaz Çelik" / "Altın Kaplama" / "Titanyum" / "Seramik" / "Bronz"
- case_diameter_mm için sayısal değer (örn: 40, 42) çıkar, tespit edilemezse null bırak.
- condition_score için fotoğraflardaki çizik ve yıpranma durumuna göre 10 üzerinden tahmini bir skor üret (Örn: "8.5/10", "9/10").
- box ve papers esnaf notuna veya resimlere bakarak belirlensin. Notta 'kutu var' veya 'sertifika var' gibi ifadeleri hassas değerlendir.

Lütfen çıktıyı sadece JSON formatında döndür.
`;

    contents.push({ text: promptText });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: { parts: contents },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            mode: { type: Type.STRING },
            listing_text: { type: Type.STRING },
            filters: {
              type: Type.OBJECT,
              properties: {
                brand: { type: Type.STRING },
                model_family: { type: Type.STRING },
                movement: { type: Type.STRING },
                strap_type: { type: Type.STRING },
                case_material: { type: Type.STRING },
                case_diameter_mm: { type: Type.INTEGER, nullable: true },
                condition_score: { type: Type.STRING },
                box: { type: Type.BOOLEAN },
                papers: { type: Type.BOOLEAN },
                serial_number: { type: Type.STRING, nullable: true },
              },
              required: [
                "brand",
                "model_family",
                "movement",
                "strap_type",
                "case_material",
                "condition_score",
                "box",
                "papers"
              ],
            },
          },
          required: ["mode", "listing_text", "filters"],
        },
      },
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Gemini empty response received");
    }

    res.json(JSON.parse(resultText));
  } catch (error: any) {
    console.error("Mod 1 error:", error);
    res.status(500).json({
      error: "Yapay zeka ilan analizi sırasında bir hata oluştu.",
      details: error.message,
    });
  }
});

/**
 * MOD 2: ZAMAN DOĞRULAMA (Time Verification / Fraud Check)
 * Accepts two watch images, and two target times (e.g. "10:10", "04:25").
 * Verifies if hands match target times, and if both photos are of the exact same watch.
 */
app.post("/api/listing/verify-time", async (req, res) => {
  try {
    const { image1, image2, targetTime1, targetTime2 } = req.body;

    if (!image1 || !image2 || !targetTime1 || !targetTime2) {
      return res.status(400).json({
        error: "Eksik veri: Fotoğraf 1, Fotoğraf 2 ve her iki hedef zaman gönderilmelidir.",
      });
    }

    const ai = getAIClient();

    const processImageSource = async (imgSource: string) => {
      let mimeType = "image/jpeg";
      let base64Data = "";

      if (imgSource.startsWith("http://") || imgSource.startsWith("https://")) {
        try {
          const fetchRes = await fetch(imgSource);
          const arrayBuffer = await fetchRes.arrayBuffer();
          const buffer = Buffer.from(arrayBuffer);
          base64Data = buffer.toString("base64");
          const contentType = fetchRes.headers.get("content-type");
          if (contentType) {
            mimeType = contentType;
          }
        } catch (fetchErr: any) {
          console.error("Failed to fetch image URL in verification:", imgSource, fetchErr);
          throw new Error(`Görsel adresi indirilemedi: ${imgSource}`);
        }
      } else if (imgSource.includes(";base64,")) {
        const parts = imgSource.split(";base64,");
        mimeType = parts[0].replace("data:", "");
        base64Data = parts[1];
      } else {
        base64Data = imgSource;
      }
      return { mimeType, data: base64Data };
    };

    const img1Parsed = await processImageSource(image1);
    const img2Parsed = await processImageSource(image2);

    const parts = [
      {
        inlineData: {
          mimeType: img1Parsed.mimeType,
          data: img1Parsed.data,
        },
      },
      {
        inlineData: {
          mimeType: img2Parsed.mimeType,
          data: img2Parsed.data,
        },
      },
      {
        text: `
Sen 'Saat Borsası' dolandırıcılık tespit ve zaman doğrulama eksperisin.
Sana gönderilen iki fotoğrafı analiz et.

Girdiler:
- Fotoğraf 1 (İlk resim)
- Fotoğraf 2 (İkinci resim)
- Hedef Zaman 1 (Fotoğraf 1 için): "${targetTime1}"
- Hedef Zaman 2 (Fotoğraf 2 için): "${targetTime2}"

Görevlerin:
1. Fotoğraf 1'deki saatin kadranını, akrep ve yelkovanın pozisyonunu oku. Saatin kaçı gösterdiğini (HH:MM formatında) tespit et. Hedef Zaman 1 ("${targetTime1}") ile karşılaştır.
2. Fotoğraf 2'deki saatin kadranını, akrep ve yelkovanın pozisyonunu oku. Saatin kaçı gösterdiğini (HH:MM formatında) tespit et. Hedef Zaman 2 ("${targetTime2}") ile karşılaştır.
3. Her iki fotoğraftaki saatin aynı saat (kasa, kadran, kordon, bezel, indeksler vb.) olduğunu doğrula. Farklı saat fotoğrafları yüklenerek sistemin yanıltılmadığından emin ol.
4. Karar kriterleri:
   - "same_watch_confirmed" true olması için iki resimdeki saatin aynı model ve kadran olması şarttır.
   - "verification_successful" true olması için: "same_watch_confirmed" true olmalı, Fotoğraf 1'deki tespit edilen zaman Hedef Zaman 1 ile (ve Fotoğraf 2'deki zaman Hedef Zaman 2 ile) tam veya en fazla +-5 dakika toleransla eşleşmelidir.
   - Doğrulama başarılıysa "error_message" boş kalmalıdır. Başarısız ise Türkçe, esnafa saygılı ama net bir hata mesajı yazılmalıdır (Örn: "Birinci fotoğraftaki saat istenen 10:10 yerine 12:00'ı gösteriyor." veya "Fotoğraflardaki saatler birbiriyle uyuşmuyor.").

Çıktıyı kesinlikle aşağıdaki şemaya uygun bir JSON olarak döndür.
`,
      },
    ];

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            mode: { type: Type.STRING },
            verification_successful: { type: Type.BOOLEAN },
            detected_time_image_1: { type: Type.STRING },
            detected_time_image_2: { type: Type.STRING },
            same_watch_confirmed: { type: Type.BOOLEAN },
            error_message: { type: Type.STRING },
          },
          required: [
            "mode",
            "verification_successful",
            "detected_time_image_1",
            "detected_time_image_2",
            "same_watch_confirmed",
            "error_message"
          ],
        },
      },
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Gemini empty response received during verification");
    }

    res.json(JSON.parse(resultText));
  } catch (error: any) {
    console.error("Mod 2 error:", error);
    res.status(500).json({
      error: "Zaman doğrulama analizi sırasında bir hata oluştu.",
      details: error.message,
    });
  }
});

/**
 * MOD 3: FAVORİLERE ÖZEL TEKLİF VE TEKLİF KONTROLÜ (Offer & Bargain Management)
 * Handles merchant discount campaigns (FOMO notification) and buyer bid viability check.
 */
app.post("/api/listing/offer-management", async (req, res) => {
  try {
    const { originalPrice, bidPrice, watchName, discountPercent, esnafName } = req.body;
    
    // Strict business rule for Durum B: if bidPrice is < 80% of original price, reject as "absürt/ölücü teklif"
    let bidIsReasonable = true;
    let alertMessage = "";
    if (bidPrice !== undefined && bidPrice !== null) {
      const minPriceAllowed = originalPrice * 0.8;
      if (bidPrice < minPriceAllowed) {
        bidIsReasonable = false;
        alertMessage = `Teklifiniz (${bidPrice} TL) ilandaki fiyatın (${originalPrice} TL) %20'sinden daha aşağıdadır (absürt/ölücü teklif). Esnaf dostu pazarımızda saatlerimizi değerinde alıp satmaya özen gösterelim.`;
      }
    }

    const ai = getAIClient();
    const prompt = `
Sen 'Saat Borsası' pazar yeri platformunun pazarlık ve pazarlama danışmanı yapay zekasısın.
İşlem yapacağımız saat: "${watchName || "Lüks Saat"}"
Orijinal İlan Fiyatı: ${originalPrice} TL
Alıcı Fiyat Teklifi: ${bidPrice ? `${bidPrice} TL` : "Teklif yok (Esnaf İndirimi Kampanyası)"}
Uygulanan İndirim Oranı: %${discountPercent || 15}
Esnaf Adı: "${esnafName || "Seçkin Saat"}"

Görevlerin:
1. Durum A (Esnaf İndirimi): Saati favorileyen kullanıcılara gönderilecek, 24 saat geçerli, aciliyet hissi uyandıran (FOMO) ve horolojik jargona uygun, Türkçe anlık bildirim başlığı (notification_title), bildirim gövdesi (notification_body - maksimum 120 karakter) ve içeride gösterilecek detaylı kampanya metni (full_offer_message) üret.
2. Durum B (Alıcı Teklifi): Eğer bir alıcı teklifi (bidPrice) varsa, teklif makullüğünü doğrula (Orijinal fiyatın %80'inin altındaysa reasonable=false, üstündeyse true). Teklif çok düşükse (absürt/ölücü teklif), alıcıyı kırmadan ama esnafı koruyan esprili veya nazik bir uyarı mesajı (alert_message) üret.

Çıktıyı kesinlikle aşağıdaki şemaya uygun bir JSON olarak döndür.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            mode: { type: Type.STRING },
            notification_title: { type: Type.STRING },
            notification_body: { type: Type.STRING },
            full_offer_message: { type: Type.STRING },
            buyer_bid_check: {
              type: Type.OBJECT,
              properties: {
                is_reasonable: { type: Type.BOOLEAN },
                alert_message: { type: Type.STRING }
              },
              required: ["is_reasonable", "alert_message"]
            }
          },
          required: ["mode", "notification_title", "notification_body", "full_offer_message", "buyer_bid_check"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) throw new Error("Gemini empty response received for offer management");
    
    const parsed = JSON.parse(resultText);
    
    // Override in code if our strict safety check fails
    if (!bidIsReasonable) {
      parsed.buyer_bid_check.is_reasonable = false;
      if (!parsed.buyer_bid_check.alert_message || parsed.buyer_bid_check.alert_message === "") {
        parsed.buyer_bid_check.alert_message = alertMessage;
      }
    }

    res.json(parsed);
  } catch (error: any) {
    console.error("Mod 3 error:", error);
    res.status(500).json({
      error: "Teklif yönetimi işlemi sırasında bir hata oluştu.",
      details: error.message
    });
  }
});

/**
 * MOD 4: KOLEKSİYONUM PORTFÖYÜ (Kullanıcı Saat Kutusu & Dövizli Değerleme)
 * Analyzes personal watch photos, detects models, estimates global USD values, and technical specs.
 */
app.post("/api/listing/my-collection", async (req, res) => {
  try {
    const { image, esnafName } = req.body;

    if (!image) {
      return res.status(400).json({ error: "Saat fotoğrafı gönderilmelidir." });
    }

    const ai = getAIClient();
    const contents: any[] = [];

    // Parse image
    let mimeType = "image/jpeg";
    let base64Data = "";

    if (image.startsWith("http://") || image.startsWith("https://")) {
      const fetchRes = await fetch(image);
      const arrayBuffer = await fetchRes.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      base64Data = buffer.toString("base64");
      const contentType = fetchRes.headers.get("content-type");
      if (contentType) mimeType = contentType;
    } else if (image.includes(";base64,")) {
      const parts = image.split(";base64,");
      mimeType = parts[0].replace("data:", "");
      base64Data = parts[1];
    } else {
      base64Data = image;
    }

    contents.push({
      inlineData: { mimeType, data: base64Data }
    });

    const promptText = `
Sen 'Saat Borsası' uygulamasının uzman saat eksperi ve global fiyat analistisin.
Kullanıcı satmak istemediği, kolundaki/kutusundaki saatin fotoğrafını yükledi ve 'Koleksiyonuma Ekle' dedi.

Görevlerin:
1. Görseldeki saatin marka (brand) ve tam model adı ve referans kodunu (model_name) tespit et.
2. Saatin global saat pazarındaki (Chrono24, eBay vb.) güncel tahmini piyasa değerini Amerikan Doları (USD) cinsinden sayısal bir değer olarak belirle (estimated_value_usd).
3. Modeli tanıma kesinlik oranını (confidence_score) "%X" formatında belirle.
4. Saatin mekanizmasını (movement), kasa çapını (case_size, örn: "41mm" veya "40mm") ve tahmini üretim dönemini (production_era, örn: "2010-2020" veya "Retro Vintage") çıkar.

Lütfen çıktıyı sadece JSON formatında döndür.
`;

    contents.push({ text: promptText });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: { parts: contents },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            mode: { type: Type.STRING },
            watch_identity: {
              type: Type.OBJECT,
              properties: {
                brand: { type: Type.STRING },
                model_name: { type: Type.STRING },
                estimated_value_usd: { type: Type.INTEGER },
                confidence_score: { type: Type.STRING }
              },
              required: ["brand", "model_name", "estimated_value_usd", "confidence_score"]
            },
            technical_specs: {
              type: Type.OBJECT,
              properties: {
                movement: { type: Type.STRING },
                case_size: { type: Type.STRING },
                production_era: { type: Type.STRING }
              },
              required: ["movement", "case_size", "production_era"]
            }
          },
          required: ["mode", "watch_identity", "technical_specs"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) throw new Error("Gemini empty response received for collection analysis");

    res.json(JSON.parse(resultText));
  } catch (error: any) {
    console.error("Mod 4 error:", error);
    res.status(500).json({
      error: "Koleksiyon saat analizi sırasında bir hata oluştu.",
      details: error.message
    });
  }
});

/**
 * MOD 5: RADAR VE GÜVENLİK KONTROLÜ (Otomatik Çalıntı & İstek Eşleştirme)
 * Checks the serial number against the stolen report database and maps tags to radars.
 */
app.post("/api/listing/radar-security", async (req, res) => {
  try {
    const { serialNumber, brand, priceTl, movement, stolenRegistry } = req.body;

    // Strict exact lookup match on serial numbers
    let isStolen = false;
    if (serialNumber && Array.isArray(stolenRegistry)) {
      isStolen = stolenRegistry.some(
        (item: any) =>
          item.serial_number &&
          item.serial_number.trim().toLowerCase() === serialNumber.trim().toLowerCase()
      );
    }

    const ai = getAIClient();
    const promptText = `
Sen 'Saat Borsası' güvenlik ve radar eşleştirme motorusun.
Yeni bir ilan açıldı ve güvenliğini doğrulamak istiyoruz.

Girdiler:
- Seri Numarası: "${serialNumber || "Okunamadı/Belirtilmedi"}"
- Marka: "${brand || "Belirtilmemiş"}"
- Fiyat (TL): ${priceTl || 0}
- Mekanizma: "${movement || "Belirtilmemiş"}"
- Çalıntı İhbar Listesi (Kayıtlı Seri Numaraları): ${JSON.stringify(stolenRegistry || [])}

Görevlerin:
1. Seri numarasını çalıntı ihbar havuzuyla karşılaştır. Eğer eşleşen bir çalıntı kaydı varsa veya şüpheli bir seri no kalıbıysa "stolen_alert_flag" değerini true yap.
2. Bu ilan için kullanıcı radarları (istek listeleri) ile eşleşecek teknik etiketler (radar_tags) üret. Format "kategori:değer" şeklinde olmalıdır. Örn:
   ["marka:${brand || "Genel"}", "fiyat:${priceTl ? (priceTl < 25000 ? "ekonomik" : priceTl < 100000 ? "orta" : "premium") : "belirsiz"}", "mekanizma:${movement || "belirsiz"}"]

Lütfen çıktıyı sadece JSON formatında döndür.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            mode: { type: Type.STRING },
            stolen_alert_flag: { type: Type.BOOLEAN },
            radar_tags: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["mode", "stolen_alert_flag", "radar_tags"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) throw new Error("Gemini empty response received for security audit");

    const parsed = JSON.parse(resultText);
    if (isStolen) {
      parsed.stolen_alert_flag = true;
    }

    res.json(parsed);
  } catch (error: any) {
    console.error("Mod 5 error:", error);
    res.status(500).json({
      error: "Radar ve güvenlik taraması sırasında bir hata oluştu.",
      details: error.message
    });
  }
});


// -----------------------------------------------------------------------------
// Vite or Static Assets Serving
// -----------------------------------------------------------------------------
async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development middleware mounted.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving compiled static files from dist.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Saat Borsası server is actively running on http://0.0.0.0:${PORT}`);
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err);
});
