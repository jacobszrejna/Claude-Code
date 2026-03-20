import { createClient } from '@/lib/supabase/server';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

async function getStats(supabase: Awaited<ReturnType<typeof createClient>>) {
  const [schools, courses, teachers, students] = await Promise.all([
    supabase.from('schools').select('id', { count: 'exact' }),
    supabase.from('courses').select('id', { count: 'exact' }),
    supabase.from('users').select('id', { count: 'exact' }).eq('role', 'teacher'),
    supabase.from('users').select('id', { count: 'exact' }).eq('role', 'student'),
  ]);

  return {
    schools: schools.count ?? 0,
    courses: courses.count ?? 0,
    teachers: teachers.count ?? 0,
    students: students.count ?? 0,
  };
}

export default async function AdminDashboard() {
  const supabase = await createClient();
  const stats = await getStats(supabase);

  const { data: recentStudents } = await supabase
    .from('users')
    .select('id, full_name, email, created_at')
    .eq('role', 'student')
    .order('created_at', { ascending: false })
    .limit(5);

  const { data: recentCourses } = await supabase
    .from('courses')
    .select('id, title, status, created_at, schools(name)')
    .order('created_at', { ascending: false })
    .limit(5);

  const statCards = [
    { label: 'Total Schools', value: stats.schools, color: '#C9A84C', icon: '🏛' },
    { label: 'Total Courses', value: stats.courses, color: '#6BAADF', icon: '📚' },
    { label: 'Teachers', value: stats.teachers, color: '#6DBF8A', icon: '👤' },
    { label: 'Students', value: stats.students, color: '#E8C96A', icon: '🎓' },
  ];

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-cinzel text-2xl font-bold tracking-widest uppercase text-[#F8F6F0] mb-2">
          Dashboard
        </h1>
        <div className="w-16 h-0.5 bg-[#C9A84C]" />
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map(stat => (
          <Card key={stat.label} className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-cinzel text-xs tracking-widest uppercase text-[#C8C4B8] mb-2">
                  {stat.label}
                </p>
                <p className="font-cinzel text-3xl font-bold" style={{ color: stat.color }}>
                  {stat.value}
                </p>
              </div>
              <span className="text-2xl">{stat.icon}</span>
            </div>
          </Card>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Students */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Students</CardTitle>
          </CardHeader>
          <CardContent>
            {recentStudents && recentStudents.length > 0 ? (
              <div className="space-y-3">
                {recentStudents.map(student => (
                  <div
                    key={student.id}
                    className="flex items-center justify-between py-2 border-b border-[rgba(201,168,76,0.08)] last:border-0"
                  >
                    <div>
                      <p className="text-sm text-[#F8F6F0]">{student.full_name || 'No name'}</p>
                      <p className="text-xs text-[#C8C4B8]">{student.email}</p>
                    </div>
                    <p className="text-xs text-[#7A6230]">
                      {new Date(student.created_at).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#C8C4B8]">No students yet</p>
            )}
          </CardContent>
        </Card>

        {/* Recent Courses */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Courses</CardTitle>
          </CardHeader>
          <CardContent>
            {recentCourses && recentCourses.length > 0 ? (
              <div className="space-y-3">
                {recentCourses.map((course: { id: string; title: string; status: string; created_at: string; schools: { name: string } | { name: string }[] | null }) => (
                  <div
                    key={course.id}
                    className="flex items-center justify-between py-2 border-b border-[rgba(201,168,76,0.08)] last:border-0"
                  >
                    <div>
                      <p className="text-sm text-[#F8F6F0]">{course.title}</p>
                      <p className="text-xs text-[#C8C4B8]">
                        {Array.isArray(course.schools) ? course.schools[0]?.name : course.schools?.name ?? 'No school'}
                      </p>
                    </div>
                    <span className={`text-xs font-cinzel tracking-wider uppercase px-2 py-0.5 ${
                      course.status === 'published'
                        ? 'text-[#6DBF8A] bg-[rgba(109,191,138,0.1)]'
                        : 'text-[#C8C4B8] bg-[rgba(200,196,184,0.1)]'
                    }`}>
                      {course.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#C8C4B8]">No courses yet</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
