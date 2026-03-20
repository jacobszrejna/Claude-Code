import { createClient } from '@/lib/supabase/server';

export default async function StudentsPage() {
  const supabase = await createClient();

  const { data: students } = await supabase
    .from('users')
    .select(`
      *,
      school_enrollments(
        enrolled_at,
        schools(id, name, emoji)
      ),
      subscriptions(status, current_period_end)
    `)
    .eq('role', 'student')
    .order('created_at', { ascending: false });

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="font-cinzel text-2xl font-bold tracking-widest uppercase text-[#F8F6F0] mb-2">
          Students
        </h1>
        <div className="w-16 h-0.5 bg-[#C9A84C]" />
        <p className="text-[#C8C4B8] text-sm mt-3">
          {students?.length ?? 0} registered students
        </p>
      </div>

      {!students || students.length === 0 ? (
        <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-12 text-center">
          <p className="font-cinzel text-[#C9A84C] text-sm tracking-widest uppercase mb-3">No Students Yet</p>
          <p className="text-[#C8C4B8] text-sm">Students will appear here once they sign up</p>
        </div>
      ) : (
        <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[rgba(201,168,76,0.18)]">
                <th className="font-cinzel text-xs tracking-widest uppercase text-[#C8C4B8] text-left px-6 py-4">Student</th>
                <th className="font-cinzel text-xs tracking-widest uppercase text-[#C8C4B8] text-left px-6 py-4">Enrolled Schools</th>
                <th className="font-cinzel text-xs tracking-widest uppercase text-[#C8C4B8] text-left px-6 py-4">Subscription</th>
                <th className="font-cinzel text-xs tracking-widest uppercase text-[#C8C4B8] text-left px-6 py-4">Joined</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student: {
                id: string;
                full_name: string | null;
                email: string;
                created_at: string;
                school_enrollments: Array<{ enrolled_at: string; schools: { id: string; name: string; emoji: string } | null }>;
                subscriptions: Array<{ status: string; current_period_end: string | null }>;
              }) => (
                <tr
                  key={student.id}
                  className="border-b border-[rgba(201,168,76,0.08)] hover:bg-[rgba(201,168,76,0.02)] transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-[rgba(201,168,76,0.1)] border border-[rgba(201,168,76,0.3)] flex items-center justify-center text-xs font-cinzel text-[#C9A84C] font-bold">
                        {(student.full_name ?? student.email)[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm text-[#F8F6F0]">{student.full_name ?? 'No name'}</p>
                        <p className="text-xs text-[#C8C4B8]">{student.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {student.school_enrollments.length > 0
                        ? student.school_enrollments.map(e => (
                            <span
                              key={e.schools?.id}
                              className="text-xs bg-[rgba(201,168,76,0.08)] text-[#C9A84C] px-2 py-0.5 font-cinzel tracking-wider"
                            >
                              {e.schools?.emoji} {e.schools?.name}
                            </span>
                          ))
                        : <span className="text-xs text-[#7A6230]">None</span>
                      }
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {student.subscriptions[0] ? (
                      <span className={`text-xs font-cinzel tracking-wider uppercase ${
                        student.subscriptions[0].status === 'active' ? 'text-[#6DBF8A]' : 'text-[#DF6B6B]'
                      }`}>
                        {student.subscriptions[0].status}
                      </span>
                    ) : (
                      <span className="text-xs text-[#7A6230]">No subscription</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs text-[#C8C4B8]">
                      {new Date(student.created_at).toLocaleDateString()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
