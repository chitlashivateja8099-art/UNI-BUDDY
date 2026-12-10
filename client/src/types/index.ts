export type UserRole = 'Student' | 'Parent' | 'Applicant';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  authProvider: string;
  preferredUniversitySlug: string;
  preferredState: string;
  bio: string;
  isAdmin?: boolean;
  createdAt: string;
}

export interface GalleryPhoto {
  id: string;
  category: string;
  title: string;
  description: string;
  url: string;
  source: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  isRead: number;
  createdAt: string;
}

export interface University {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  location: string;
  city: string;
  state: string;
  country: string;
  type: string;
  established: number;
  accreditation: string;
  tagline: string;
  website: string;
  dataDisclaimer: string;
  courses: string[];
  admissionProcess: string;
  eligibility: string;
  feeStructure: string;
  scholarships: string;
  hostelFacilities: string;
  placementInfo: string;
  campusFacilities: string;
  contactInfo: {
    email?: string;
    phone?: string;
    address?: string;
  };
  gallery?: GalleryPhoto[];
}

export interface FaqItem {
  id: string;
  universitySlug: string;
  universityName?: string;
  universityShortName?: string;
  category: string;
  question: string;
  answer: string;
  isSample: number;
}

export interface SuggestedLink {
  label: string;
  to: string;
}

export interface ChatMessage {
  id: string;
  universitySlug: string | null;
  role: 'user' | 'assistant';
  content: string;
  aiMode: 'live' | 'demo';
  createdAt: string;
  suggestedLinks?: SuggestedLink[];
  followUpSuggestions?: string[];
}

export interface LanguageOption {
  code: string;
  label: string;
  nativeLabel: string;
  short: string;
}

export interface SystemStatus {
  sarvamConfigured?: boolean;
  missingCredentials?: string[];
  provider?: 'sarvam' | 'gemini' | 'demo';
  chatModel?: string;
  sttModel?: string;
  ttsModel?: string;
  speaker?: string;
  supportedLanguages?: LanguageOption[];
  geminiConfigured: boolean;
  mode: 'live' | 'demo';
  model: string;
  firebaseConfigured: boolean;
  database: string;
  enquiryDatabase?: string;
  universitiesCount: number;
}

export type EnquiryStatus = 'New' | 'In Review' | 'Contacted' | 'Counselled' | 'Closed';

export interface StudentEnquiry {
  id: string;
  enquiryCode: string;
  userId?: string | null;
  fullName: string;
  email: string;
  mobileNumber: string;
  preferredUniversitySlug: string;
  preferredUniversityName: string;
  interestedCourse: string;
  currentQualification: string;
  preferredLanguage: string;
  admissionYear: string;
  enquiryQuestion: string;
  status: EnquiryStatus;
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserQuestion {
  id: string;
  userName: string;
  universitySlug: string;
  universityName: string;
  category: string;
  question: string;
  status: string;
  createdAt: string;
}

export interface FeedbackItem {
  id: string;
  userName: string;
  userRole: UserRole;
  universitySlug: string | null;
  universityName: string | null;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface CampusBuilding {
  id: string;
  universitySlug: string;
  name: string;
  category: string;
  lat: number;
  lng: number;
  description: string;
  floorInfo: string;
  source: string;
}

export interface OsmPolygon {
  id: string;
  name: string;
  category: string;
  coords: [number, number][];
}

export interface OsmRoad {
  id: string;
  name: string;
  highway: string;
  coords: [number, number][];
}

export interface CampusMapMeta {
  centerLat: number;
  centerLng: number;
  zoom: number;
  bbox: [number, number, number, number];
  outlinePolygon: [number, number][];
  campusAreaLabel: string;
  dataTransparencyNote: string;
}

export interface CampusMapResponse {
  university: {
    slug: string;
    name: string;
    shortName: string;
    location: string;
    city: string;
    state: string;
    website: string;
  };
  mapMeta: CampusMapMeta;
  buildings: CampusBuilding[];
  osmPolygons: OsmPolygon[];
  osmRoads: OsmRoad[];
  osmStatus: {
    available: boolean;
    osmBuildingsCount: number;
    osmPolygonsCount: number;
    osmRoadsCount: number;
    note: string;
  };
  categories: string[];
}

export interface WalkingRoute {
  path: [number, number][];
  distanceMeters: number;
  durationMinutes: number;
  steps: string[];
  routeSource: string;
}

export interface MapAction {
  type: 'highlight' | 'route';
  universitySlug: string;
  buildingId: string;
  buildingName: string;
  category: string;
  lat: number;
  lng: number;
}
