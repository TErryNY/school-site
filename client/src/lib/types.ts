export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'staff';
  last_login_at?: string | null;
  created_at?: string;
}

export type AnnouncementCategory = 'event' | 'academic' | 'general' | 'urgent';
export type Priority = 'low' | 'normal' | 'high' | 'urgent';
export type PublishStatus = 'draft' | 'published' | 'archived';

export interface Announcement {
  id: string;
  title: string;
  description: string;
  category: AnnouncementCategory;
  priority: Priority;
  status: PublishStatus;
  posted_at: string;
  publish_at?: string | null;
  expiry_date?: string | null;
  is_new?: boolean;
  created_at?: string;
}

export type EventCategory =
  | 'sports' | 'open-day' | 'meeting' | 'graduation' | 'holiday' | 'tour' | 'general';

export interface SchoolEvent {
  id: string;
  title: string;
  description?: string | null;
  category: EventCategory;
  start_date: string;
  end_date?: string | null;
  location?: string | null;
  all_day: boolean;
}

export type ApplicationStatus = 'pending' | 'reviewing' | 'approved' | 'rejected' | 'waitlisted';

export interface Application {
  id: string;
  application_number: string;
  parent_name: string;
  parent_phone: string;
  parent_email: string;
  child_name: string;
  date_of_birth?: string | null;
  age?: number | null;
  preferred_grade?: string | null;
  preferred_term?: string | null;
  previous_school?: string | null;
  medical_notes?: string | null;
  emergency_contact?: string | null;
  status: ApplicationStatus;
  admin_notes?: string | null;
  submitted_at: string;
  reviewed_at?: string | null;
}

export type BookingReason = 'admissions' | 'tour' | 'meeting';
export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

export interface Booking {
  id: string;
  parent_name: string;
  email: string;
  phone: string;
  reason: BookingReason;
  visit_date: string;
  visit_time: string;
  status: BookingStatus;
  notes?: string | null;
  created_at: string;
}

export interface Slot {
  time: string;
  available: boolean;
}

export type ReviewStatus = 'pending' | 'approved' | 'rejected';

export interface Review {
  id: string;
  name: string;
  child_grade?: string | null;
  rating: number;
  comment: string;
  photo_url?: string | null;
  status: ReviewStatus;
  is_featured: boolean;
  created_at: string;
}

export type GalleryCategory =
  | 'classrooms' | 'outdoor-play' | 'graduation' | 'learning-activities' | 'sports' | 'events';

export interface GalleryImage {
  id: string;
  title?: string | null;
  caption?: string | null;
  category: GalleryCategory;
  image_url: string;
  created_at?: string;
}

export type EnquiryStatus = 'new' | 'read' | 'replied' | 'closed';

export interface Enquiry {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  subject?: string | null;
  message: string;
  status: EnquiryStatus;
  reply?: string | null;
  replied_at?: string | null;
  created_at: string;
}

export interface ParentRecord {
  id: string;
  full_name: string;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  created_at: string;
  children: Array<{
    id: string;
    full_name: string;
    date_of_birth?: string | null;
    gender?: string | null;
  }>;
}

export interface Analytics {
  applications: {
    total: number;
    byStatus: Record<string, number>;
    pending: number;
    approved: number;
    byMonth: Array<{ month: string; count: number }>;
  };
  bookings: { total: number; pending: number };
  reviews: { total: number; pending: number; average: number };
  announcements: { published: number; draft: number };
  events: { upcoming: number };
  enquiries: { unread: number; total: number };
  parents: { total: number };
}

export interface SchoolSettings {
  school?: {
    name: string;
    tagline: string;
    address: string;
    phone: string;
    email: string;
    hours: string;
    ageGroups: string;
  };
  tour?: { videoUrl: string };
}
