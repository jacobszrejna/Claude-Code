import { createClient } from '@/lib/supabase/server';
import { CalendarClient } from './CalendarClient';

export default async function CalendarPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: availability } = await supabase
    .from('teacher_availability')
    .select('*')
    .eq('teacher_id', user!.id);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="font-cinzel text-2xl font-bold tracking-widest uppercase text-[#F8F6F0] mb-2">
          Availability
        </h1>
        <div className="w-16 h-0.5 bg-[#C9A84C]" />
        <p className="text-sm text-[#C8C4B8] mt-3">
          Set your weekly availability for 1:1 student bookings
        </p>
      </div>
      <CalendarClient initialAvailability={availability ?? []} teacherId={user!.id} />
    </div>
  );
}
