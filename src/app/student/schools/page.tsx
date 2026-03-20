import { createClient } from '@/lib/supabase/server';
import { SchoolsEnrollClient } from './SchoolsEnrollClient';

export default async function StudentSchoolsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const [{ data: allSchools }, { data: enrollments }] = await Promise.all([
    supabase
      .from('schools')
      .select(`
        *,
        courses(id, status),
        school_enrollments(count)
      `)
      .eq('is_published', true)
      .order('name'),
    supabase
      .from('school_enrollments')
      .select('school_id')
      .eq('student_id', user!.id),
  ]);

  const enrolledIds = new Set(enrollments?.map(e => e.school_id) ?? []);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="font-cinzel text-2xl font-bold tracking-widest uppercase text-[#F8F6F0] mb-2">
          Schools
        </h1>
        <div className="w-16 h-0.5 bg-[#C9A84C]" />
        <p className="text-sm text-[#C8C4B8] mt-3">
          Enroll in schools to access their courses, chat, and livestreams
        </p>
      </div>
      <SchoolsEnrollClient
        schools={allSchools ?? []}
        enrolledIds={Array.from(enrolledIds)}
        studentId={user!.id}
      />
    </div>
  );
}
