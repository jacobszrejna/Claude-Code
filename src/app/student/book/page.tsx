import { createClient } from '@/lib/supabase/server';
import { BookTeacherClient } from './BookTeacherClient';

export default async function BookTeacherPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Get enrolled schools
  const { data: enrollments } = await supabase
    .from('school_enrollments')
    .select('school_id')
    .eq('student_id', user!.id);

  const enrolledSchoolIds = enrollments?.map(e => e.school_id) ?? [];

  // Get teachers assigned to enrolled schools
  const { data: assignments } = await supabase
    .from('teacher_school_assignments')
    .select(`
      teacher_id,
      schools(id, name, emoji),
      users!teacher_school_assignments_teacher_id_fkey(id, full_name, email, avatar_url)
    `)
    .in('school_id', enrolledSchoolIds.length > 0 ? enrolledSchoolIds : ['none']);

  // Get my bookings
  const { data: myBookings } = await supabase
    .from('bookings')
    .select('*, users!bookings_teacher_id_fkey(full_name), schools(name, emoji)')
    .eq('student_id', user!.id)
    .order('scheduled_at', { ascending: false })
    .limit(5);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="font-cinzel text-2xl font-bold tracking-widest uppercase text-[#F8F6F0] mb-2">
          Book a Teacher
        </h1>
        <div className="w-16 h-0.5 bg-[#C9A84C]" />
        <p className="text-sm text-[#C8C4B8] mt-3">
          Schedule a 1:1 session with a teacher from your enrolled schools
        </p>
      </div>
      <BookTeacherClient
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        assignments={(assignments ?? []) as any}
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        myBookings={(myBookings ?? []) as any}
        studentId={user!.id}
      />
    </div>
  );
}
