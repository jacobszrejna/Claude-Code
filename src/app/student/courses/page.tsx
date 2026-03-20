import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';

export default async function StudentCoursesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Get enrolled schools
  const { data: enrollments } = await supabase
    .from('school_enrollments')
    .select('school_id')
    .eq('student_id', user!.id);

  const enrolledSchoolIds = enrollments?.map(e => e.school_id) ?? [];

  // Get published courses in enrolled schools
  const { data: courses } = await supabase
    .from('courses')
    .select(`
      *,
      schools(id, name, emoji),
      users(full_name),
      course_modules(
        id, title, order_index,
        student_progress(id, completed)
      )
    `)
    .in('school_id', enrolledSchoolIds.length > 0 ? enrolledSchoolIds : ['none'])
    .eq('status', 'published')
    .order('created_at', { ascending: false });

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="font-cinzel text-2xl font-bold tracking-widest uppercase text-[#F8F6F0] mb-2">
          My Courses
        </h1>
        <div className="w-16 h-0.5 bg-[#C9A84C]" />
      </div>

      {!courses || courses.length === 0 ? (
        <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-12 text-center">
          <p className="font-cinzel text-[#C9A84C] text-sm tracking-widest uppercase mb-3">No Courses Yet</p>
          <p className="text-sm text-[#C8C4B8] mb-4">
            {enrolledSchoolIds.length === 0
              ? "Enroll in schools to access their courses"
              : "No published courses in your enrolled schools yet"
            }
          </p>
          {enrolledSchoolIds.length === 0 && (
            <Link href="/student/schools">
              <span className="text-xs font-cinzel tracking-wider uppercase text-[#C9A84C] hover:text-[#E8C96A] transition-colors">
                Browse Schools →
              </span>
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.map((course: {
            id: string;
            title: string;
            description: string | null;
            schools: { id: string; name: string; emoji: string } | null;
            users: { full_name: string | null } | null;
            course_modules: Array<{
              id: string;
              title: string;
              order_index: number;
              student_progress: Array<{ id: string; completed: boolean }>;
            }>;
          }) => {
            const totalModules = course.course_modules?.length ?? 0;
            const completedModules = course.course_modules?.filter(
              m => m.student_progress?.some(p => p.completed)
            ).length ?? 0;
            const progress = totalModules > 0 ? Math.round((completedModules / totalModules) * 100) : 0;

            return (
              <Link
                key={course.id}
                href={`/student/courses/${course.id}`}
                className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-6 hover:border-[rgba(201,168,76,0.35)] transition-colors block"
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <h3 className="font-cinzel text-sm tracking-wider uppercase text-[#F8F6F0] line-clamp-2">
                    {course.title}
                  </h3>
                </div>

                <p className="text-xs text-[#C8C4B8] mb-1">
                  {course.schools?.emoji} {course.schools?.name}
                </p>
                {course.users?.full_name && (
                  <p className="text-xs text-[#7A6230] mb-4">by {course.users.full_name}</p>
                )}

                {totalModules > 0 && (
                  <div>
                    <div className="flex items-center justify-between text-xs text-[#C8C4B8] mb-1">
                      <span>{completedModules}/{totalModules} lessons</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="h-1 bg-[rgba(201,168,76,0.1)]">
                      <div
                        className="h-full bg-[#C9A84C] transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
