import { createClient } from '@/lib/supabase/server';
import { SchoolsClient } from './SchoolsClient';

export default async function SchoolsPage() {
  const supabase = await createClient();

  const { data: schools } = await supabase
    .from('schools')
    .select(`
      *,
      teacher_school_assignments(count),
      school_enrollments(count),
      courses(count)
    `)
    .order('created_at', { ascending: false });

  return (
    <div className="p-8">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="font-cinzel text-2xl font-bold tracking-widest uppercase text-[#F8F6F0] mb-2">
            Schools
          </h1>
          <div className="w-16 h-0.5 bg-[#C9A84C]" />
        </div>
      </div>
      <SchoolsClient initialSchools={schools ?? []} />
    </div>
  );
}
