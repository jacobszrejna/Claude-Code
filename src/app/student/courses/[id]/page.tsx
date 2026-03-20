import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import { CourseViewClient } from './CourseViewClient';

export default async function CourseViewPage({ params }: { params: { id: string } }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: course } = await supabase
    .from('courses')
    .select(`
      *,
      schools(id, name, emoji),
      users(full_name),
      course_modules(
        *,
        student_progress(id, completed, completed_at),
        course_materials(*)
      )
    `)
    .eq('id', params.id)
    .single();

  if (!course) notFound();

  // Sort modules by order_index
  const sortedModules = [...(course.course_modules ?? [])].sort(
    (a, b) => a.order_index - b.order_index
  );

  return (
    <div className="p-8">
      {/* Breadcrumb */}
      <div className="mb-6 text-xs text-[#7A6230] font-cinzel tracking-wider uppercase">
        {course.schools?.emoji} {course.schools?.name} / {course.title}
      </div>

      <div className="mb-6">
        <h1 className="font-cinzel text-2xl font-bold tracking-widest uppercase text-[#F8F6F0] mb-2">
          {course.title}
        </h1>
        <div className="w-16 h-0.5 bg-[#C9A84C] mb-3" />
        {course.description && (
          <p className="text-sm text-[#C8C4B8]">{course.description}</p>
        )}
        {course.users?.full_name && (
          <p className="text-xs text-[#7A6230] mt-2">Instructor: {course.users.full_name}</p>
        )}
      </div>

      <CourseViewClient
        modules={sortedModules}
        courseId={course.id}
        studentId={user!.id}
      />
    </div>
  );
}
