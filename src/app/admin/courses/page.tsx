import { createClient } from '@/lib/supabase/server';
import { CoursesClient } from './CoursesClient';

export default async function CoursesPage() {
  const supabase = await createClient();

  const [{ data: courses }, { data: schools }, { data: teachers }] = await Promise.all([
    supabase
      .from('courses')
      .select(`
        *,
        schools(id, name, emoji),
        users(id, full_name, email)
      `)
      .order('created_at', { ascending: false }),
    supabase.from('schools').select('id, name, emoji').eq('is_published', true),
    supabase.from('users').select('id, full_name, email').eq('role', 'teacher'),
  ]);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="font-cinzel text-2xl font-bold tracking-widest uppercase text-[#F8F6F0] mb-2">
          Courses
        </h1>
        <div className="w-16 h-0.5 bg-[#C9A84C]" />
      </div>
      <CoursesClient
        initialCourses={courses ?? []}
        schools={schools ?? []}
        teachers={teachers ?? []}
      />
    </div>
  );
}
