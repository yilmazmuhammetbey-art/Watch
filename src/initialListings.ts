import { WatchListing } from "./types";

export const INITIAL_LISTINGS: WatchListing[] = [
  {
    id: "lst_1",
    title: "Seiko Prospex Alpinist 'Sarb017' Yeşil Kadran",
    description: "Koleksiyonerlerin gözdesi, meşhur yeşil kadranlı Seiko Alpinist. İç bezel pusula halkası aktif çalışmaktadır. 6R15 otomatik kalibreye sahip olup, kondisyonu son derece yüksektir. Orijinal kahverengi deri kordonu sıfır ayarında durmaktadır. Kutusu ve sertifikası eksiksizdir.",
    price_tl: 24500,
    image_url: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?q=80&w=800&auto=format&fit=crop",
    esnaf: {
      name: "Zaman Ustası Horoloji",
      city: "İstanbul, Kadıköy",
      rating: 4.9,
      verified: true
    },
    filters: {
      brand: "Seiko",
      model_family: "Alpinist",
      movement: "Otomatik",
      strap_type: "Deri",
      case_material: "Paslanmaz Çelik",
      case_diameter_mm: 39.5,
      condition_score: "9.2/10",
      box: true,
      papers: true,
      serial_number: "6R15-00E0"
    },
    created_at: "2026-07-15T10:00:00Z"
  },
  {
    id: "lst_2",
    title: "Tissot PRX Powermatic 80 Mavi Kadran",
    description: "En popüler entegre bilezikli spor-klasik saatlerden Tissot PRX. 80 saatlik güç rezervi ile ünlü Powermatic 80 mekanizmaya sahiptir. Güneş ışını desenli mavi kadranı harika bir optik şölen sunar. Sadece birkaç kez özel günlerde takılmış, kılcal çizik dahi bulunmayan nadide bir kondisyondadır.",
    price_tl: 19800,
    image_url: "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?q=80&w=800&auto=format&fit=crop",
    esnaf: {
      name: "Kardeşler Saatçilik",
      city: "Ankara, Çankaya",
      rating: 4.8,
      verified: true
    },
    filters: {
      brand: "Tissot",
      model_family: "PRX",
      movement: "Otomatik",
      strap_type: "Çelik Bilezik",
      case_material: "Paslanmaz Çelik",
      case_diameter_mm: 40,
      condition_score: "9.8/10",
      box: true,
      papers: true,
      serial_number: "T137407A"
    },
    created_at: "2026-07-16T14:30:00Z"
  },
  {
    id: "lst_3",
    title: "Omega Speedmaster Professional Moonwatch",
    description: "Uzay tarihine adını yazdırmış efsanevi Moonwatch. Safir kristal camlı ve arkası açık (sandwich) versiyonudur. Kurmalı efsanevi Calibre 3861 mekanizmaya ev sahipliği yapar. Çelik bileziği ve kasa formu kusursuzdur. Türkiye faturalı, garantisi devam etmektedir.",
    price_tl: 285000,
    image_url: "https://images.unsplash.com/photo-1547996160-81dfa63595aa?q=80&w=800&auto=format&fit=crop",
    esnaf: {
      name: "Asil Zaman Koleksiyonu",
      city: "İstanbul, Nişantaşı",
      rating: 5.0,
      verified: true
    },
    filters: {
      brand: "Omega",
      model_family: "Speedmaster",
      movement: "Kurmalı",
      strap_type: "Çelik Bilezik",
      case_material: "Paslanmaz Çelik",
      case_diameter_mm: 42,
      condition_score: "9.5/10",
      box: true,
      papers: true,
      serial_number: "89764521"
    },
    created_at: "2026-07-16T18:20:00Z"
  },
  {
    id: "lst_4",
    title: "Hamilton Khaki Field Mechanical 38mm",
    description: "Gerçek bir askeri miras. Hamilton Khaki Field, mat kumlanmış çelik kasası ve yeşil NATO kordonu ile sadelik ve dayanıklılık sunar. H-50 mekanizması elle kurulur ve tam 80 saat güç rezervi vardır. Kadranı hatasız, kondisyonu mükemmeldir.",
    price_tl: 14200,
    image_url: "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?q=80&w=800&auto=format&fit=crop",
    esnaf: {
      name: "Ege Antika & Saat",
      city: "İzmir, Konak",
      rating: 4.7,
      verified: false
    },
    filters: {
      brand: "Hamilton",
      model_family: "Khaki Field",
      movement: "Kurmalı",
      strap_type: "NATO",
      case_material: "Paslanmaz Çelik",
      case_diameter_mm: 38,
      condition_score: "8.8/10",
      box: true,
      papers: false,
      serial_number: "H69439931"
    },
    created_at: "2026-07-17T09:15:00Z"
  },
  {
    id: "lst_5",
    title: "Longines HydroConquest Automatic Blue",
    description: "Seramik bezelli, şık mavi kadrana sahip prestijli bir dalgıç saati. 300 metre su geçirmezlik, kilitli tepe ve dalgıç uzatmalı çelik bilezik. Günlük kullanım için hem spor hem klasik kıyafetlerle harika uyum sağlar. Kılcal çizikler dışında tamamen temiz durumdadır.",
    price_tl: 48500,
    image_url: "https://images.unsplash.com/photo-1539874754764-5a96559165b0?q=80&w=800&auto=format&fit=crop",
    esnaf: {
      name: "Bursa Saray Saatçilik",
      city: "Bursa, Osmangazi",
      rating: 4.9,
      verified: true
    },
    filters: {
      brand: "Longines",
      model_family: "HydroConquest",
      movement: "Otomatik",
      strap_type: "Çelik Bilezik",
      case_material: "Paslanmaz Çelik",
      case_diameter_mm: 41,
      condition_score: "9.0/10",
      box: true,
      papers: true,
      serial_number: "L37814966"
    },
    created_at: "2026-07-14T11:45:00Z"
  }
];
