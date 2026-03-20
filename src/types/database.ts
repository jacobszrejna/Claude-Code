export type UserRole = 'admin' | 'teacher' | 'student';

export interface User {
  id: string;
  email: string;
  full_name: string | null;
  role: UserRole;
  avatar_url: string | null;
  created_at: string;
}

export interface School {
  id: string;
  name: string;
  description: string | null;
  emoji: string | null;
  slug: string | null;
  is_published: boolean;
  created_at: string;
}

export interface SchoolEnrollment {
  id: string;
  school_id: string;
  student_id: string;
  enrolled_at: string;
}

export interface TeacherSchoolAssignment {
  id: string;
  school_id: string;
  teacher_id: string;
  assigned_at: string;
}

export interface Course {
  id: string;
  school_id: string;
  teacher_id: string;
  title: string;
  description: string | null;
  status: 'draft' | 'published' | 'archived';
  created_at: string;
}

export interface CourseModule {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  video_url: string | null;
  duration_seconds: number | null;
  order_index: number;
  created_at: string;
}

export interface CourseMaterial {
  id: string;
  course_id: string;
  module_id: string | null;
  title: string;
  type: 'video' | 'pdf' | 'audio' | 'link';
  url: string | null;
  created_at: string;
}

export interface StudentProgress {
  id: string;
  student_id: string;
  module_id: string;
  completed: boolean;
  completed_at: string | null;
}

export interface Quiz {
  id: string;
  course_id: string;
  module_id: string | null;
  title: string;
  created_at: string;
}

export interface QuizQuestion {
  id: string;
  quiz_id: string;
  question: string;
  options: Record<string, string>;
  correct_answer: string;
  order_index: number | null;
}

export interface QuizAttempt {
  id: string;
  quiz_id: string;
  student_id: string;
  answers: Record<string, string> | null;
  score: number | null;
  completed_at: string;
}

export interface ChatServer {
  id: string;
  name: string;
  type: 'global' | 'school';
  school_id: string | null;
  created_at: string;
}

export interface ChatChannel {
  id: string;
  server_id: string;
  name: string;
  description: string | null;
  group_name: string | null;
  order_index: number | null;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  channel_id: string;
  sender_id: string;
  content: string;
  created_at: string;
  sender?: User;
}

export interface Livestream {
  id: string;
  school_id: string;
  teacher_id: string;
  title: string;
  description: string | null;
  status: 'draft' | 'scheduled' | 'live' | 'ended';
  scheduled_at: string | null;
  duration_minutes: number | null;
  mux_stream_key: string | null;
  mux_playback_id: string | null;
  created_at: string;
}

export interface LivestreamRegistration {
  id: string;
  livestream_id: string;
  student_id: string;
  registered_at: string;
}

export interface TeacherAvailability {
  id: string;
  teacher_id: string;
  day_of_week: number;
  time_slot: string;
  is_available: boolean;
}

export interface Booking {
  id: string;
  teacher_id: string;
  student_id: string;
  school_id: string;
  scheduled_at: string;
  duration_minutes: number;
  topic: string | null;
  status: 'pending' | 'confirmed' | 'declined' | 'completed';
  meeting_link: string | null;
  notes: string | null;
  created_at: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  status: 'active' | 'cancelled' | 'past_due';
  current_period_end: string | null;
  created_at: string;
}
