import { createClient } from '@/lib/supabase/server';

export default async function TeacherDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const [
    { data: profile },
    { count: courseCount },
    { data: bookings, count: bookingCount },
    { data: assignments },
  ] = await Promise.all([
    supabase.from('users').select('*').eq('id', user!.id).single(),
    supabase.from('courses').select('*', { count: 'exact' }).eq('teacher_id', user!.id),
    supabase.from('bookings').select('*, users!bookings_student_id_fkey(full_name, email)', { count: 'exact' })
      .eq('teacher_id', user!.id)
      .eq('status', 'pending')
      .order('scheduled_at', { ascending: true })
      .limit(5),
    supabase.from('teacher_school_assignments').select('schools(id, name, emoji)').eq('teacher_id', user!.id),
  ]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const schools = assignments?.flatMap((a: any) => a.schools ? (Array.isArray(a.schools) ? a.schools : [a.schools]) : []) ?? [];

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <p className="font-cormorant text-[#C8C4B8] italic mb-1">Welcome back,</p>
        <h1 className="font-cinzel text-2xl font-bold tracking-widest uppercase text-[#F8F6F0] mb-2">
          {profile?.full_name ?? 'Teacher'}
        </h1>
        <div className="w-16 h-0.5 bg-[#C9A84C]" />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-5">
          <p className="font-cinzel text-xs tracking-widest uppercase text-[#C8C4B8] mb-2">My Courses</p>
          <p className="font-cinzel text-3xl font-bold text-[#C9A84C]">{courseCount ?? 0}</p>
        </div>
        <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-5">
          <p className="font-cinzel text-xs tracking-widest uppercase text-[#C8C4B8] mb-2">Pending Bookings</p>
          <p className="font-cinzel text-3xl font-bold text-[#6BAADF]">{bookingCount ?? 0}</p>
        </div>
        <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-5">
          <p className="font-cinzel text-xs tracking-widest uppercase text-[#C8C4B8] mb-2">Schools</p>
          <p className="font-cinzel text-3xl font-bold text-[#6DBF8A]">{schools.length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Schools */}
        <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-6">
          <h2 className="font-cinzel text-xs tracking-widest uppercase text-[#C9A84C] mb-4">
            Assigned Schools
          </h2>
          {schools.length === 0 ? (
            <p className="text-sm text-[#C8C4B8]">No schools assigned yet</p>
          ) : (
            <div className="space-y-3">
              {schools.map((school: { id: string; name: string; emoji: string }) => (
                <div
                  key={school.id}
                  className="flex items-center gap-3 py-2 border-b border-[rgba(201,168,76,0.08)] last:border-0"
                >
                  <span className="text-2xl">{school.emoji}</span>
                  <p className="font-cinzel text-sm tracking-wider text-[#F8F6F0]">{school.name}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pending Bookings */}
        <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-6">
          <h2 className="font-cinzel text-xs tracking-widest uppercase text-[#C9A84C] mb-4">
            Pending Booking Requests
          </h2>
          {!bookings || bookings.length === 0 ? (
            <p className="text-sm text-[#C8C4B8]">No pending bookings</p>
          ) : (
            <div className="space-y-3">
              {bookings.map((booking: {
                id: string;
                scheduled_at: string;
                topic: string | null;
                users: { full_name: string | null; email: string } | null;
              }) => (
                <div
                  key={booking.id}
                  className="py-2 border-b border-[rgba(201,168,76,0.08)] last:border-0"
                >
                  <p className="text-sm text-[#F8F6F0]">
                    {(booking.users as { full_name: string | null; email: string } | null)?.full_name ?? 'Student'}
                  </p>
                  <p className="text-xs text-[#C8C4B8] mt-0.5">
                    {new Date(booking.scheduled_at).toLocaleDateString()} • {booking.topic ?? 'General'}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
