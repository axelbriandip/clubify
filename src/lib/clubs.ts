import type {
  ClubThemeMode,
  LogoOnDarkMode,
  LogoOnLightMode,
} from "@/lib/club-logo";
import type { AppLocale } from "@/lib/i18n/types";

export type PlanType = "BASICO" | "CLUB" | "PRO";
export type ClubStatus = "TRIAL" | "ACTIVO" | "SUSPENDIDO";

export const PLAN_TYPES: PlanType[] = ["BASICO", "CLUB", "PRO"];
export const CLUB_STATUSES: ClubStatus[] = ["TRIAL", "ACTIVO", "SUSPENDIDO"];

export const PLAN_LABELS: Record<PlanType, string> = {
  BASICO: "Base",
  CLUB: "Club",
  PRO: "Pro",
};

export const STATUS_LABELS: Record<ClubStatus, string> = {
  TRIAL: "Trial",
  ACTIVO: "Activo",
  SUSPENDIDO: "Suspendido",
};

export const SECTION_BANNER_KEYS = [
  "quienes_somos",
  "historia",
  "contacto",
  "planteles",
  "plantel_detalle",
  "noticias",
  "socios",
] as const;

export type SectionBannerKey = (typeof SECTION_BANNER_KEYS)[number];

export type SectionBannerSlot = {
  url: string;
  x: number;
  y: number;
  zoom: number;
};

export type SectionBanners = Partial<Record<SectionBannerKey, SectionBannerSlot>>;

export const VISIBLE_SECTION_KEYS = [
  "quienes_somos",
  "historia",
  "contacto",
  "planteles",
  "noticias",
  "socios",
  "sponsors",
] as const;

export type VisibleSectionKey = (typeof VISIBLE_SECTION_KEYS)[number];
export type VisibleSections = Partial<Record<VisibleSectionKey, boolean>>;

export const AUTHORITY_GENDERS = ["M", "F", "N"] as const;
export type AuthorityGender = (typeof AUTHORITY_GENDERS)[number];

export const DEFAULT_NEWS_IMAGE_MODES = ["AUTO", "CUSTOM"] as const;
export type DefaultNewsImageMode = (typeof DEFAULT_NEWS_IMAGE_MODES)[number];

export const CLUB_ABOUT_MAX_BLOCKS = 6;

export type Club = {
  id: string;
  name: string;
  short_name: string | null;
  slug: string;
  plan_type: PlanType;
  status: ClubStatus;
  plan_start_date: string | null;
  plan_end_date: string | null;
  next_payment_date: string | null;
  notes: string | null;
  logo_original_url: string | null;
  logo_white_url: string | null;
  logo_black_url: string | null;
  primary_color: string;
  secondary_color: string | null;
  custom_domain: string | null;
  featured_category_id: string | null;
  section_banner_url: string | null;
  section_banners: SectionBanners;
  locale: AppLocale;
  timezone: string;
  default_theme: ClubThemeMode;
  logo_on_light: LogoOnLightMode;
  logo_on_dark: LogoOnDarkMode;
  footer_tagline: string | null;
  visible_sections: VisibleSections | null;
  default_news_image_mode: DefaultNewsImageMode;
  default_news_image_url: string | null;
  created_at: string;
};

export type MatchType = "RESULTADO" | "PROXIMO";

export type HeroSlide = {
  id: string;
  club_id: string;
  image_url: string | null;
  image_x: number;
  image_y: number;
  image_zoom: number;
  title: string | null;
  text: string | null;
  button_text: string | null;
  button_url: string | null;
  display_order: number;
};

export type ClubRival = {
  id: string;
  club_id: string;
  name: string;
  logo_url: string | null;
  created_at: string;
};

export type MatchCategory = {
  id: string;
  club_id: string;
  name: string;
  created_at: string;
};

export type MatchSlot = {
  id: string;
  club_id: string;
  match_type: MatchType;
  display_order: number;
  match_category_id: string | null;
  category_name: string | null;
  season: string | null;
  league: string | null;
  tournament: string | null;
  stage: string | null;
  match_date: string | null;
  home_rival_id: string | null;
  home_name: string | null;
  home_logo_url: string | null;
  home_goals: number | null;
  away_rival_id: string | null;
  away_name: string | null;
  away_logo_url: string | null;
  away_goals: number | null;
};

export type ClubAdminProfile = {
  id: string;
  club_id: string | null;
  role: "SUPERADMIN" | "ADMIN_CLUB";
  first_name: string | null;
  last_name: string | null;
  job_title: string | null;
  phone: string | null;
  email: string | null;
  is_active: boolean;
  created_at: string;
};

export type Payment = {
  id: string;
  club_id: string;
  amount: number;
  payment_date: string;
  period_covered: string | null;
  notes: string | null;
  created_at: string;
};

export const CLUB_COLUMNS =
  "id, name, short_name, slug, plan_type, status, plan_start_date, plan_end_date, next_payment_date, notes, logo_original_url, logo_white_url, logo_black_url, primary_color, secondary_color, custom_domain, featured_category_id, section_banner_url, section_banners, locale, timezone, default_theme, logo_on_light, logo_on_dark, footer_tagline, visible_sections, default_news_image_mode, default_news_image_url, created_at";

export const HERO_SLIDE_COLUMNS =
  "id, club_id, image_url, image_x, image_y, image_zoom, title, text, button_text, button_url, display_order";

export const CLUB_RIVAL_COLUMNS = "id, club_id, name, logo_url, created_at";

export const MATCH_CATEGORY_COLUMNS = "id, club_id, name, created_at";

export const MATCH_COLUMNS =
  "id, club_id, match_type, display_order, match_category_id, category_name, season, league, tournament, stage, match_date, home_rival_id, home_name, home_logo_url, home_goals, away_rival_id, away_name, away_logo_url, away_goals";

export type ClubAuthority = {
  id: string;
  club_id: string;
  first_name: string;
  last_name: string;
  gender: AuthorityGender;
  role: string | null;
  photo_url: string | null;
  display_order: number;
};

export type ClubAboutBlock = {
  id: string;
  club_id: string;
  subtitle: string | null;
  paragraph: string | null;
  display_order: number;
};

export type ClubHistoryMilestone = {
  id: string;
  club_id: string;
  date_label: string;
  title: string;
  subtitle: string | null;
  content: string | null;
  image_url: string | null;
  display_order: number;
};

export const SOCIAL_LINK_KEYS = [
  "instagram",
  "facebook",
  "x",
  "youtube",
  "tiktok",
  "whatsapp",
] as const;

export type SocialLinkKey = (typeof SOCIAL_LINK_KEYS)[number];
export type SocialLinks = Partial<Record<SocialLinkKey, string>>;

export type ClubContact = {
  club_id: string;
  address: string | null;
  map_url: string | null;
  contact1_phone: string | null;
  contact1_role: string | null;
  contact2_phone: string | null;
  contact2_role: string | null;
  email: string | null;
  social_links: SocialLinks;
};

export type MembershipFaq = {
  question: string;
  answer: string;
};

export type MembershipInfo = {
  club_id: string;
  subtitle: string | null;
  paragraph: string | null;
  benefits: string[];
  faqs: MembershipFaq[];
  join_url_or_phone: string | null;
};

export type SponsorCategory = {
  id: string;
  club_id: string;
  name: string;
  display_order: number;
};

export type Sponsor = {
  id: string;
  club_id: string;
  sponsor_category_id: string | null;
  name: string;
  logo_url: string | null;
  website_url: string | null;
  display_order: number;
};

export const CLUB_AUTHORITY_COLUMNS =
  "id, club_id, first_name, last_name, gender, role, photo_url, display_order";

export const CLUB_ABOUT_BLOCK_COLUMNS =
  "id, club_id, subtitle, paragraph, display_order";

export const CLUB_HISTORY_COLUMNS =
  "id, club_id, date_label, title, subtitle, content, image_url, display_order";

export const CLUB_CONTACT_COLUMNS =
  "club_id, address, map_url, contact1_phone, contact1_role, contact2_phone, contact2_role, email, social_links";

export const MEMBERSHIP_INFO_COLUMNS =
  "club_id, subtitle, paragraph, benefits, faqs, join_url_or_phone";

export const SPONSOR_CATEGORY_COLUMNS = "id, club_id, name, display_order";

export const SPONSOR_COLUMNS =
  "id, club_id, sponsor_category_id, name, logo_url, website_url, display_order";

export type MemberType = "PLAYER" | "STAFF";
export type DominantSide = "DERECHO" | "IZQUIERDO" | "AMBIDIESTRO";
export type SquadMemberGender = AuthorityGender;

export const SQUAD_MEMBER_GENDERS = AUTHORITY_GENDERS;

export type CareerHistoryItem = {
  club_name: string;
  logo_url: string | null;
  period: string;
};

export type Discipline = {
  id: string;
  club_id: string;
  name: string;
  display_order: number;
};

export type SquadCategory = {
  id: string;
  club_id: string;
  discipline_id: string;
  name: string;
  display_order: number;
};

export type DisciplineRoleGroup = {
  id: string;
  club_id: string;
  discipline_id: string;
  name: string;
  display_order: number;
  created_at: string;
};

export type DisciplineRole = {
  id: string;
  club_id: string;
  discipline_id: string;
  group_id: string | null;
  member_type: MemberType;
  name: string;
  display_order: number;
  created_at: string;
};

export type SquadMember = {
  id: string;
  club_id: string;
  category_id: string;
  member_type: MemberType;
  first_name: string;
  last_name: string;
  gender: SquadMemberGender;
  birth_date: string | null;
  role_id: string | null;
  position_or_role: string | null;
  jersey_number: number | null;
  photo_url: string | null;
  birth_city: string | null;
  birth_country: string | null;
  dominant_side: DominantSide | null;
  biography: string | null;
  career_history: CareerHistoryItem[];
  created_at: string;
};

export type SquadMemberCategory = {
  member_id: string;
  category_id: string;
  club_id: string;
};

export const ANALYTICS_SECTIONS = [
  "inicio",
  "club",
  "planteles",
  "noticias",
  "socios",
] as const;
export type AnalyticsSection = (typeof ANALYTICS_SECTIONS)[number];

export const ANALYTICS_METRICS = [
  "visits",
  "whatsapp_clicks",
  "share_clicks",
  "membership_clicks",
] as const;
export type AnalyticsMetric = (typeof ANALYTICS_METRICS)[number];

export type ClubAnalyticsDaily = {
  club_id: string;
  day: string;
  section: AnalyticsSection;
  visits: number;
  whatsapp_clicks: number;
  share_clicks: number;
  membership_clicks: number;
};

export type NewsCategory = {
  id: string;
  club_id: string;
  name: string;
  slug: string;
};

export type NewsItem = {
  id: string;
  club_id: string;
  category_id: string | null;
  title: string;
  slug: string;
  subtitle: string | null;
  summary: string | null;
  content: string | null;
  image_url: string | null;
  gallery_images: string[] | null;
  tags: string[];
  is_featured: boolean;
  is_published: boolean;
  published_at: string | null;
  created_at: string;
};

export const DISCIPLINE_COLUMNS = "id, club_id, name, display_order";

export const SQUAD_CATEGORY_COLUMNS =
  "id, club_id, discipline_id, name, display_order";

export const DISCIPLINE_ROLE_GROUP_COLUMNS =
  "id, club_id, discipline_id, name, display_order, created_at";

export const DISCIPLINE_ROLE_COLUMNS =
  "id, club_id, discipline_id, group_id, member_type, name, display_order, created_at";

export const SQUAD_MEMBER_COLUMNS =
  "id, club_id, category_id, member_type, first_name, last_name, gender, birth_date, role_id, position_or_role, jersey_number, photo_url, birth_city, birth_country, dominant_side, biography, career_history, created_at";

export const SQUAD_MEMBER_CATEGORY_COLUMNS =
  "member_id, category_id, club_id";

export const CLUB_ANALYTICS_DAILY_COLUMNS =
  "club_id, day, section, visits, whatsapp_clicks, share_clicks, membership_clicks";

export const NEWS_CATEGORY_COLUMNS = "id, club_id, name, slug";

export const NEWS_COLUMNS =
  "id, club_id, category_id, title, slug, subtitle, summary, content, image_url, gallery_images, tags, is_featured, is_published, published_at, created_at";

export const PROFILE_COLUMNS =
  "id, club_id, role, first_name, last_name, job_title, phone, email, is_active, created_at";

export const PAYMENT_COLUMNS =
  "id, club_id, amount, payment_date, period_covered, notes, created_at";
