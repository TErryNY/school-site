import type { AnnouncementCategory, EventCategory, Priority } from './types';

export const ANNOUNCEMENT_FILTERS: Array<{ key: AnnouncementCategory | 'all'; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'event', label: 'Events' },
  { key: 'academic', label: 'Academics' },
  { key: 'general', label: 'General Notices' },
  { key: 'urgent', label: 'Urgent' },
];

export const CATEGORY_BADGE: Record<AnnouncementCategory, string> = {
  event: 'bg-brand-100 text-brand-700',
  academic: 'bg-sunny-100 text-sunny-700',
  general: 'bg-slate-100 text-slate-600',
  urgent: 'bg-rose-100 text-rose-600',
};

export const PRIORITY_BADGE: Record<Priority, string> = {
  low: 'bg-slate-100 text-slate-500',
  normal: 'bg-brand-50 text-brand-600',
  high: 'bg-amber-100 text-amber-700',
  urgent: 'bg-rose-500 text-white',
};

export const EVENT_ACCENT: Record<EventCategory, string> = {
  sports: 'bg-emerald-500',
  'open-day': 'bg-brand-500',
  meeting: 'bg-violet-500',
  graduation: 'bg-sunny-500',
  holiday: 'bg-rose-400',
  tour: 'bg-teal-500',
  general: 'bg-slate-400',
};

export const EVENT_LABEL: Record<EventCategory, string> = {
  sports: 'Sports',
  'open-day': 'Open Day',
  meeting: 'Meeting',
  graduation: 'Graduation',
  holiday: 'Holiday',
  tour: 'School Tour',
  general: 'General',
};

export interface LearningArea {
  title: string;
  description: string;
  icon: string; // emoji glyph used as a friendly, accessible icon
}

export const LEARNING_AREAS: LearningArea[] = [
  { title: 'Early Literacy', description: 'Phonics, storytelling and a lifelong love of reading.', icon: '📚' },
  { title: 'Numeracy', description: 'Counting, shapes and playful early maths.', icon: '🔢' },
  { title: 'Creative Arts', description: 'Painting, crafts and imaginative self-expression.', icon: '🎨' },
  { title: 'Outdoor Play', description: 'Safe, supervised exploration and fresh air.', icon: '🌳' },
  { title: 'Music', description: 'Singing, rhythm and movement for joyful learning.', icon: '🎵' },
  { title: 'STEM Exploration', description: 'Hands-on discovery, building and curiosity.', icon: '🔬' },
  { title: 'Social Skills', description: 'Sharing, kindness and confident communication.', icon: '🤝' },
  { title: 'Physical Development', description: 'Gross and fine motor skills through active play.', icon: '⚽' },
];

export const GRADE_OPTIONS = ['Playgroup', 'Nursery', 'Reception', 'Grade R'];
export const TERM_OPTIONS = ['Term 1', 'Term 2', 'Term 3'];

export const GALLERY_TABS: Array<{ key: string; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'classrooms', label: 'Classrooms' },
  { key: 'outdoor-play', label: 'Outdoor Play' },
  { key: 'graduation', label: 'Graduation' },
  { key: 'learning-activities', label: 'Learning Activities' },
  { key: 'sports', label: 'Sports' },
  { key: 'events', label: 'Events' },
];

// School contact details (mirrored on the backend settings for editability).
export const SCHOOL = {
  name: 'Totally Kids Preparatory School',
  tagline: 'Nurturing world-class early education in a safe and inspiring environment.',
  address: 'Ibex Hill, Near American Embassy, Lusaka',
  phone: '+260777190130',
  email: 'info@totallykids.ac.zm',
  hours: '07:30 – 12:30',
  ageGroups: '1 – 5 Years',
  mapsQuery: 'Ibex Hill, Lusaka, Zambia',
};
