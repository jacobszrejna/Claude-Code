import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';

export default async function StudentHome() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const [
    { data: profile },
    { data: enrollments },
    { data: upcomingLivestreams },
    { data: pendingBookings },
  ] = await Promise.all([
    supabase.from('users').select('*').eq('id', user!.id).single(),
    supabase
      .from('school_enrollments')
      .select(`
        schools(
          id, name, emoji, description,
          courses(id, status)
        )
      `)
      .eq('student_id', user!.id),
    supabase
      .from('livestreams')
      .select('*, schools(name, emoji), users(full_name)')
      .in('status', ['scheduled', 'live'])
      .order('scheduled_at', { ascending: true })
      .limit(3),
    supabase
      .from('bookings')
      .select('*, users!bookings_teacher_id_fkey(full_name)')
      .eq('student_id', user!.id)
      .in('status', ['pending', 'confirmed'])
      .order('scheduled_at', { ascending: true })
      .limit(3),
  ]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const enrolledSchools = enrollments?.flatMap((e: any) => e.schools ? (Array.isArray(e.schools) ? e.schools : [e.schools]) : []) ?? [];

  return (
    <div className="p-8">
      {/* Hero */}
      <div
        className="relative mb-8 p-8 overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, rgba(201,168,76,0.1) 0%, rgba(10,10,10,0) 70%)',
          border: '1px solid rgba(201,168,76,0.18)',
        }}
      >
        <p className="font-cormorant text-[#C8C4B8] italic text-lg mb-1">Welcome back,</p>
        <h1 className="font-cinzel text-3xl font-bold tracking-widest uppercase text-[#F8F6F0] mb-2">
          {profile?.full_name ?? 'Scholar'}
        </h1>
        <p className="font-cormorant text-[#C9A84C] italic text-xl">Η ΓΝΩΣΗ ΕΙΝΑΙ ΔΥΝΑΜΗ</p>
        <div className="absolute right-8 bottom-8 text-6xl opacity-10">⬡</div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-5">
          <p className="font-cinzel text-xs tracking-widest uppercase text-[#C8C4B8] mb-2">Schools</p>
          <p className="font-cinzel text-3xl font-bold text-[#C9A84C]">{enrolledSchools.length}</p>
        </div>
        <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-5">
          <p className="font-cinzel text-xs tracking-widest uppercase text-[#C8C4B8] mb-2">Upcoming</p>
          <p className="font-cinzel text-3xl font-bold text-[#6BAADF]">{upcomingLivestreams?.length ?? 0}</p>
        </div>
        <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-5">
          <p className="font-cinzel text-xs tracking-widest uppercase text-[#C8C4B8] mb-2">Bookings</p>
          <p className="font-cinzel text-3xl font-bold text-[#6DBF8A]">{pendingBookings?.length ?? 0}</p>
        </div>
        <Link href="/student/schools" className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-5 hover:border-[rgba(201,168,76,0.35)] transition-colors group">
          <p className="font-cinzel text-xs tracking-widest uppercase text-[#C8C4B8] mb-2">Explore</p>
          <p className="font-cinzel text-sm text-[#C9A84C] group-hover:text-[#E8C96A] transition-colors">
            Browse Schools →
          </p>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Enrolled Schools */}
        <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-cinzel text-xs tracking-widest uppercase text-[#C9A84C]">My Schools</h2>
            <Link href="/student/schools" className="text-xs text-[#C8C4B8] hover:text-[#C9A84C] transition-colors">
              View All →
            </Link>
          </div>
          {enrolledSchools.length === 0 ? (
            <div className="text-center py-6">
              <p className="text-sm text-[#C8C4B8] mb-4">You haven&apos;t enrolled in any schools yet</p>
              <Link href="/student/schools">
                <span className="text-xs font-cinzel tracking-wider uppercase text-[#C9A84C] hover:text-[#E8C96A] transition-colors">
                  Browse Schools →
                </span>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {enrolledSchools.map((school: { id: string; name: string; emoji: string; description: string | null; courses: Array<{ id: string; status: string }> } | null) => {
                if (!school) return null;
                const publishedCourses = school.courses?.filter(c => c.status === 'published').length ?? 0;
                return (
                  <Link
                    key={school.id}
                    href={`/student/courses?school=${school.id}`}
                    className="flex items-center gap-3 py-2 border-b border-[rgba(201,168,76,0.08)] last:border-0 hover:opacity-80 transition-opacity"
                  >
                    <span className="text-2xl">{school.emoji}</span>
                    <div className="flex-1">
                      <p className="text-sm text-[#F8F6F0] font-cinzel tracking-wider">{school.name}</p>
                      <p className="text-xs text-[#7A6230]">{publishedCourses} courses</p>
                    </div>
                    <span className="text-[#C9A84C] text-xs">→</span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Upcoming Livestreams */}
        <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-cinzel text-xs tracking-widest uppercase text-[#C9A84C]">Upcoming Livestreams</h2>
            <Link href="/student/livestreams" className="text-xs text-[#C8C4B8] hover:text-[#C9A84C] transition-colors">
              View All →
            </Link>
          </div>
          {!upcomingLivestreams || upcomingLivestreams.length === 0 ? (
            <p className="text-sm text-[#C8C4B8] text-center py-6">No upcoming livestreams</p>
          ) : (
            <div className="space-y-3">
              {upcomingLivestreams.map((ls: {
                id: string;
                title: string;
                status: string;
                scheduled_at: string | null;
                schools: { name: string; emoji: string } | null;
                users: { full_name: string | null } | null;
              }) => (
                <div
                  key={ls.id}
                  className="py-3 border-b border-[rgba(201,168,76,0.08)] last:border-0"
                >
                  <div className="flex items-center gap-2 mb-1">
                    {ls.status === 'live' && (
                      <span className="text-xs text-[#6DBF8A] font-cinzel animate-pulse">● LIVE</span>
                    )}
                    <p className="text-sm text-[#F8F6F0]">{ls.title}</p>
                  </div>
                  <p className="text-xs text-[#C8C4B8]">
                    {ls.schools?.emoji} {ls.schools?.name}
                    {ls.scheduled_at && ` • ${new Date(ls.scheduled_at).toLocaleDateString()}`}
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
