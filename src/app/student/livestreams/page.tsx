import { createClient } from '@/lib/supabase/server';
import { LivestreamsClient } from './LivestreamsClient';

export default async function StudentLivestreamsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const [{ data: livestreams }, { data: registrations }] = await Promise.all([
    supabase
      .from('livestreams')
      .select('*, schools(name, emoji), users(full_name), livestream_registrations(count)')
      .neq('status', 'draft')
      .order('scheduled_at', { ascending: true }),
    supabase
      .from('livestream_registrations')
      .select('livestream_id')
      .eq('student_id', user!.id),
  ]);

  const registeredIds = new Set(registrations?.map(r => r.livestream_id) ?? []);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="font-cinzel text-2xl font-bold tracking-widest uppercase text-[#F8F6F0] mb-2">
          Livestreams
        </h1>
        <div className="w-16 h-0.5 bg-[#C9A84C]" />
      </div>
      <LivestreamsClient
        livestreams={livestreams ?? []}
        registeredIds={Array.from(registeredIds)}
        studentId={user!.id}
      />
    </div>
  );
}
