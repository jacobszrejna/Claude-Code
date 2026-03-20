-- Golden Age Society Database Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users
CREATE TABLE users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  full_name text,
  role text CHECK (role IN ('admin', 'teacher', 'student')) NOT NULL DEFAULT 'student',
  avatar_url text,
  created_at timestamptz DEFAULT now()
);

-- Schools
CREATE TABLE schools (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  description text,
  emoji text,
  slug text UNIQUE,
  is_published boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- School Enrollments (students)
CREATE TABLE school_enrollments (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id uuid REFERENCES schools(id) ON DELETE CASCADE,
  student_id uuid REFERENCES users(id) ON DELETE CASCADE,
  enrolled_at timestamptz DEFAULT now(),
  UNIQUE(school_id, student_id)
);

-- Teacher School Assignments
CREATE TABLE teacher_school_assignments (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id uuid REFERENCES schools(id) ON DELETE CASCADE,
  teacher_id uuid REFERENCES users(id) ON DELETE CASCADE,
  assigned_at timestamptz DEFAULT now(),
  UNIQUE(school_id, teacher_id)
);

-- Courses
CREATE TABLE courses (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id uuid REFERENCES schools(id) ON DELETE CASCADE,
  teacher_id uuid REFERENCES users(id),
  title text NOT NULL,
  description text,
  status text CHECK (status IN ('draft', 'published', 'archived')) DEFAULT 'draft',
  created_at timestamptz DEFAULT now()
);

-- Course Modules
CREATE TABLE course_modules (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  course_id uuid REFERENCES courses(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  video_url text,
  duration_seconds integer,
  order_index integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Course Materials
CREATE TABLE course_materials (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  course_id uuid REFERENCES courses(id) ON DELETE CASCADE,
  module_id uuid REFERENCES course_modules(id) ON DELETE SET NULL,
  title text NOT NULL,
  type text CHECK (type IN ('video', 'pdf', 'audio', 'link')),
  url text,
  created_at timestamptz DEFAULT now()
);

-- Student Progress
CREATE TABLE student_progress (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id uuid REFERENCES users(id) ON DELETE CASCADE,
  module_id uuid REFERENCES course_modules(id) ON DELETE CASCADE,
  completed boolean DEFAULT false,
  completed_at timestamptz,
  UNIQUE(student_id, module_id)
);

-- Quizzes
CREATE TABLE quizzes (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  course_id uuid REFERENCES courses(id) ON DELETE CASCADE,
  module_id uuid REFERENCES course_modules(id) ON DELETE SET NULL,
  title text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE quiz_questions (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  quiz_id uuid REFERENCES quizzes(id) ON DELETE CASCADE,
  question text NOT NULL,
  options jsonb NOT NULL,
  correct_answer text NOT NULL,
  order_index integer
);

CREATE TABLE quiz_attempts (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  quiz_id uuid REFERENCES quizzes(id) ON DELETE CASCADE,
  student_id uuid REFERENCES users(id) ON DELETE CASCADE,
  answers jsonb,
  score integer,
  completed_at timestamptz DEFAULT now()
);

-- Chat (Discord-style)
CREATE TABLE chat_servers (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  type text CHECK (type IN ('global', 'school')),
  school_id uuid REFERENCES schools(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE chat_channels (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  server_id uuid REFERENCES chat_servers(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  group_name text,
  order_index integer,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE chat_messages (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  channel_id uuid REFERENCES chat_channels(id) ON DELETE CASCADE,
  sender_id uuid REFERENCES users(id) ON DELETE SET NULL,
  content text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Livestreams
CREATE TABLE livestreams (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id uuid REFERENCES schools(id) ON DELETE CASCADE,
  teacher_id uuid REFERENCES users(id),
  title text NOT NULL,
  description text,
  status text CHECK (status IN ('draft', 'scheduled', 'live', 'ended')) DEFAULT 'draft',
  scheduled_at timestamptz,
  duration_minutes integer,
  mux_stream_key text,
  mux_playback_id text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE livestream_registrations (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  livestream_id uuid REFERENCES livestreams(id) ON DELETE CASCADE,
  student_id uuid REFERENCES users(id) ON DELETE CASCADE,
  registered_at timestamptz DEFAULT now(),
  UNIQUE(livestream_id, student_id)
);

-- Teacher Availability & Bookings
CREATE TABLE teacher_availability (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  teacher_id uuid REFERENCES users(id) ON DELETE CASCADE,
  day_of_week integer CHECK (day_of_week BETWEEN 0 AND 6),
  time_slot text,
  is_available boolean DEFAULT true
);

CREATE TABLE bookings (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  teacher_id uuid REFERENCES users(id),
  student_id uuid REFERENCES users(id),
  school_id uuid REFERENCES schools(id),
  scheduled_at timestamptz NOT NULL,
  duration_minutes integer DEFAULT 45,
  topic text,
  status text CHECK (status IN ('pending', 'confirmed', 'declined', 'completed')) DEFAULT 'pending',
  meeting_link text,
  notes text,
  created_at timestamptz DEFAULT now()
);

-- Subscriptions
CREATE TABLE subscriptions (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  stripe_customer_id text,
  stripe_subscription_id text,
  status text CHECK (status IN ('active', 'cancelled', 'past_due')),
  current_period_end timestamptz,
  created_at timestamptz DEFAULT now()
);

-- ==========================================
-- ROW LEVEL SECURITY
-- ==========================================

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE schools ENABLE ROW LEVEL SECURITY;
ALTER TABLE school_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE teacher_school_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_servers ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE livestreams ENABLE ROW LEVEL SECURITY;
ALTER TABLE livestream_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE teacher_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

-- Helper function to get current user role
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS text AS $$
  SELECT role FROM users WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER;

-- Users policies
CREATE POLICY "Users can view their own profile" ON users
  FOR SELECT USING (id = auth.uid());

CREATE POLICY "Admins can view all users" ON users
  FOR SELECT USING (get_user_role() = 'admin');

CREATE POLICY "Users can update their own profile" ON users
  FOR UPDATE USING (id = auth.uid());

CREATE POLICY "Admins can manage all users" ON users
  FOR ALL USING (get_user_role() = 'admin');

-- Schools policies
CREATE POLICY "Anyone authenticated can view published schools" ON schools
  FOR SELECT USING (is_published = true OR get_user_role() = 'admin');

CREATE POLICY "Admins can manage schools" ON schools
  FOR ALL USING (get_user_role() = 'admin');

-- Courses policies
CREATE POLICY "Students can view published courses in enrolled schools" ON courses
  FOR SELECT USING (
    status = 'published' AND (
      get_user_role() = 'admin' OR
      get_user_role() = 'teacher' OR
      EXISTS (
        SELECT 1 FROM school_enrollments
        WHERE school_id = courses.school_id AND student_id = auth.uid()
      )
    )
  );

CREATE POLICY "Teachers can manage their own courses" ON courses
  FOR ALL USING (
    get_user_role() = 'admin' OR
    (get_user_role() = 'teacher' AND teacher_id = auth.uid())
  );

-- Course modules policies
CREATE POLICY "Students can view modules of accessible courses" ON course_modules
  FOR SELECT USING (
    get_user_role() = 'admin' OR
    get_user_role() = 'teacher' OR
    EXISTS (
      SELECT 1 FROM courses c
      JOIN school_enrollments se ON se.school_id = c.school_id
      WHERE c.id = course_modules.course_id
        AND se.student_id = auth.uid()
        AND c.status = 'published'
    )
  );

CREATE POLICY "Teachers and admins can manage modules" ON course_modules
  FOR ALL USING (
    get_user_role() = 'admin' OR
    EXISTS (
      SELECT 1 FROM courses WHERE id = course_modules.course_id AND teacher_id = auth.uid()
    )
  );

-- Student progress policies
CREATE POLICY "Students can manage their own progress" ON student_progress
  FOR ALL USING (student_id = auth.uid() OR get_user_role() = 'admin');

-- Chat policies
CREATE POLICY "Authenticated users can view servers" ON chat_servers
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Admins can manage chat servers" ON chat_servers
  FOR ALL USING (get_user_role() = 'admin');

CREATE POLICY "Authenticated users can view channels" ON chat_channels
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Admins can manage chat channels" ON chat_channels
  FOR ALL USING (get_user_role() = 'admin');

CREATE POLICY "Users can view messages in accessible channels" ON chat_messages
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can send messages" ON chat_messages
  FOR INSERT WITH CHECK (sender_id = auth.uid());

-- Bookings policies
CREATE POLICY "Teachers can view their bookings" ON bookings
  FOR SELECT USING (teacher_id = auth.uid() OR student_id = auth.uid() OR get_user_role() = 'admin');

CREATE POLICY "Students can create bookings" ON bookings
  FOR INSERT WITH CHECK (student_id = auth.uid());

CREATE POLICY "Teachers and admins can update bookings" ON bookings
  FOR UPDATE USING (teacher_id = auth.uid() OR get_user_role() = 'admin');

-- Teacher availability policies
CREATE POLICY "Anyone can view teacher availability" ON teacher_availability
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Teachers can manage their availability" ON teacher_availability
  FOR ALL USING (teacher_id = auth.uid() OR get_user_role() = 'admin');

-- School enrollments policies
CREATE POLICY "Students can view their own enrollments" ON school_enrollments
  FOR SELECT USING (student_id = auth.uid() OR get_user_role() = 'admin');

CREATE POLICY "Students can enroll themselves" ON school_enrollments
  FOR INSERT WITH CHECK (student_id = auth.uid());

CREATE POLICY "Students can unenroll themselves" ON school_enrollments
  FOR DELETE USING (student_id = auth.uid() OR get_user_role() = 'admin');

-- Subscriptions policies
CREATE POLICY "Users can view their own subscription" ON subscriptions
  FOR SELECT USING (user_id = auth.uid() OR get_user_role() = 'admin');

CREATE POLICY "Admins can manage subscriptions" ON subscriptions
  FOR ALL USING (get_user_role() = 'admin');

-- Teacher assignments policies
CREATE POLICY "Anyone can view teacher assignments" ON teacher_school_assignments
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Admins can manage teacher assignments" ON teacher_school_assignments
  FOR ALL USING (get_user_role() = 'admin');

-- Livestreams policies
CREATE POLICY "Authenticated users can view published livestreams" ON livestreams
  FOR SELECT USING (
    status != 'draft' OR
    teacher_id = auth.uid() OR
    get_user_role() = 'admin'
  );

CREATE POLICY "Teachers can manage their livestreams" ON livestreams
  FOR ALL USING (teacher_id = auth.uid() OR get_user_role() = 'admin');

-- Livestream registrations policies
CREATE POLICY "Students can manage their registrations" ON livestream_registrations
  FOR ALL USING (student_id = auth.uid() OR get_user_role() = 'admin');

-- Quizzes policies
CREATE POLICY "Students can view quizzes for enrolled courses" ON quizzes
  FOR SELECT USING (
    get_user_role() = 'admin' OR
    get_user_role() = 'teacher' OR
    EXISTS (
      SELECT 1 FROM courses c
      JOIN school_enrollments se ON se.school_id = c.school_id
      WHERE c.id = quizzes.course_id AND se.student_id = auth.uid()
    )
  );

CREATE POLICY "Teachers and admins can manage quizzes" ON quizzes
  FOR ALL USING (get_user_role() = 'admin' OR get_user_role() = 'teacher');

CREATE POLICY "Students can view quiz questions" ON quiz_questions
  FOR SELECT USING (auth.uid() IS NOT NULL);

CREATE POLICY "Teachers and admins can manage quiz questions" ON quiz_questions
  FOR ALL USING (get_user_role() = 'admin' OR get_user_role() = 'teacher');

CREATE POLICY "Students can manage their quiz attempts" ON quiz_attempts
  FOR ALL USING (student_id = auth.uid() OR get_user_role() = 'admin');

-- Course materials policies
CREATE POLICY "Students can view materials for enrolled courses" ON course_materials
  FOR SELECT USING (
    get_user_role() = 'admin' OR
    get_user_role() = 'teacher' OR
    EXISTS (
      SELECT 1 FROM courses c
      JOIN school_enrollments se ON se.school_id = c.school_id
      WHERE c.id = course_materials.course_id AND se.student_id = auth.uid()
    )
  );

CREATE POLICY "Teachers and admins can manage materials" ON course_materials
  FOR ALL USING (get_user_role() = 'admin' OR get_user_role() = 'teacher');

-- ==========================================
-- TRIGGER: Auto-create user profile on signup
-- ==========================================

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    COALESCE(NEW.raw_user_meta_data->>'role', 'student')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ==========================================
-- SEED DATA
-- ==========================================

-- Note: Demo users must be created via Supabase Auth first, then update their roles.
-- Run this after creating demo users through the signup flow or Supabase dashboard:

-- UPDATE users SET role = 'admin' WHERE email = 'admin@goldenagesociety.com';
-- UPDATE users SET role = 'teacher' WHERE email = 'remi@goldenagesociety.com';
-- UPDATE users SET role = 'student' WHERE email = 'marcus@goldenagesociety.com';

-- Seed initial chat server (global)
INSERT INTO chat_servers (id, name, type) VALUES
  (uuid_generate_v4(), 'Golden Age Society', 'global');
