import { createClient } from '@/lib/supabase/server';
import { BookingsClient } from './BookingsClient';

export default async function BookingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: bookings } = await supabase
    .from('bookings')
    .select(`
      *,
      student:users!bookings_student_id_fkey(id, full_name, email),
      schools(name, emoji)
    `)
    .eq('teacher_id', user!.id)
    .order('scheduled_at', { ascending: true });

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="font-cinzel text-2xl font-bold tracking-widest uppercase text-[#F8F6F0] mb-2">
          Bookings
        </h1>
        <div className="w-16 h-0.5 bg-[#C9A84C]" />
      </div>
      <BookingsClient initialBookings={bookings ?? []} teacherId={user!.id} />
    </div>
  );
}
