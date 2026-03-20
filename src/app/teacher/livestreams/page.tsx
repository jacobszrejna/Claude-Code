import { createClient } from '@/lib/supabase/server';
import { TeacherLivestreamsClient } from './TeacherLivestreamsClient';

export default async function TeacherLivestreamsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const [{ data: livestreams }, { data: assignments }] = await Promise.all([
    supabase
      .from('livestreams')
      .select('*, schools(name, emoji)')
      .eq('teacher_id', user!.id)
      .order('created_at', { ascending: false }),
    supabase
      .from('teacher_school_assignments')
      .select('schools(id, name, emoji)')
      .eq('teacher_id', user!.id),
  ]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const schools = assignments?.flatMap((a: any) => a.schools ? (Array.isArray(a.schools) ? a.schools : [a.schools]) : []) ?? [];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="font-cinzel text-2xl font-bold tracking-widest uppercase text-[#F8F6F0] mb-2">
          My Livestreams
        </h1>
        <div className="w-16 h-0.5 bg-[#C9A84C]" />
      </div>
      <TeacherLivestreamsClient
        initialLivestreams={livestreams ?? []}
        schools={schools}
        teacherId={user!.id}
      />
    </div>
  );
}
