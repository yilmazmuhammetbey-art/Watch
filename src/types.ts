export interface Esnaf {
  name: string;
  city: string;
  rating: number;
  verified: boolean;
}

export interface WatchFilters {
  brand: string;
  model_family: string;
  movement: "Otomatik" | "Kurmalı" | "Kuvars" | "Solar" | "Kinetic" | string;
  strap_type: "Çelik Bilezik" | "Deri" | "Kauçuk" | "NATO" | "Hasır" | string;
  case_material: "Paslanmaz Çelik" | "Altın Kaplama" | "Titanyum" | "Seramik" | "Bronz" | string;
  case_diameter_mm: number | null;
  condition_score: string;
  box: boolean;
  papers: boolean;
  serial_number: string | null;
}

export interface WatchListing {
  id: string;
  title: string;
  description: string;
  price_tl: number;
  image_url: string;
  esnaf: Esnaf;
  filters: WatchFilters;
  created_at: string;
}

export interface QuickListingResponse {
  mode: "quick_listing";
  listing_text: string;
  filters: WatchFilters;
}

export interface TimeVerificationResponse {
  mode: "time_verification";
  verification_successful: boolean;
  detected_time_image_1: string;
  detected_time_image_2: string;
  same_watch_confirmed: boolean;
  error_message: string;
}

export interface OfferManagementResponse {
  mode: "offer_management";
  notification_title: string;
  notification_body: string;
  full_offer_message: string;
  buyer_bid_check: {
    is_reasonable: boolean;
    alert_message: string;
  };
}

export interface MyCollectionResponse {
  mode: "my_collection";
  watch_identity: {
    brand: string;
    model_name: string;
    estimated_value_usd: number;
    confidence_score: string;
  };
  technical_specs: {
    movement: string;
    case_size: string;
    production_era: string;
  };
}

export interface RadarSecurityResponse {
  mode: "radar_security";
  stolen_alert_flag: boolean;
  radar_tags: string[];
}

export interface CollectionItem {
  id: string;
  image_url: string;
  watch_identity: {
    brand: string;
    model_name: string;
    estimated_value_usd: number;
    confidence_score: string;
  };
  technical_specs: {
    movement: string;
    case_size: string;
    production_era: string;
  };
  acquired_at: string;
}

export interface StolenReport {
  id: string;
  brand: string;
  serial_number: string;
  reporter_name: string;
  reported_at: string;
  reward_tl: number;
}

export interface ActiveRadar {
  id: string;
  brand: string;
  max_price_tl: number;
  movement: string;
}

// Default list of designated trusted merchants (Güvenilir Esnaflar)
export const DEFAULT_TRUSTED_ESNAFS = [
  "Zaman Ustası Horoloji",
  "Kardeşler Saatçilik",
  "Asil Zaman Koleksiyonu",
  "Bursa Saray Saatçilik",
  "Özkan Kardeşler Horoloji"
];

export function isTrustedEsnaf(name: string, trustedList: string[]): boolean {
  if (!name) return false;
  return trustedList.some(t => t.toLowerCase().trim() === name.toLowerCase().trim());
}

