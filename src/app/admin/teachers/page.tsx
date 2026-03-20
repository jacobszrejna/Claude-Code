import { createClient } from '@/lib/supabase/server';
import { TeachersClient } from './TeachersClient';

export default async function TeachersPage() {
  const supabase = await createClient();

  const [{ data: teachers }, { data: schools }] = await Promise.all([
    supabase
      .from('users')
      .select(`
        *,
        teacher_school_assignments(
          school_id,
          schools(id, name, emoji)
        )
      `)
      .eq('role', 'teacher')
      .order('created_at', { ascending: false }),
    supabase
      .from('schools')
      .select('id, name, emoji')
      .eq('is_published', true),
  ]);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="font-cinzel text-2xl font-bold tracking-widest uppercase text-[#F8F6F0] mb-2">
          Teachers
        </h1>
        <div className="w-16 h-0.5 bg-[#C9A84C]" />
      </div>
      <TeachersClient initialTeachers={teachers ?? []} schools={schools ?? []} />
    </div>
  );
}
