'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface Teacher {
  id: string;
  email: string;
  full_name: string | null;
  created_at: string;
  teacher_school_assignments: Array<{
    school_id: string;
    schools: { id: string; name: string; emoji: string } | null;
  }>;
}

interface School {
  id: string;
  name: string;
  emoji: string;
}

interface Props {
  initialTeachers: Teacher[];
  schools: School[];
}

export function TeachersClient({ initialTeachers, schools }: Props) {
  const [teachers, setTeachers] = useState<Teacher[]>(initialTeachers);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState<Teacher | null>(null);
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [selectedSchoolId, setSelectedSchoolId] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleInvite() {
    setLoading(true);
    const supabase = createClient();

    // Sign up user with teacher role
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, role: 'teacher' } },
    });

    if (!error) {
      setShowInviteModal(false);
      setEmail('');
      setFullName('');
      setPassword('');
      // Refresh
      const { data } = await supabase
        .from('users')
        .select('*, teacher_school_assignments(school_id, schools(id, name, emoji))')
        .eq('role', 'teacher')
        .order('created_at', { ascending: false });
      if (data) setTeachers(data);
    }
    setLoading(false);
  }

  async function handleAssign() {
    if (!showAssignModal || !selectedSchoolId) return;
    setLoading(true);
    const supabase = createClient();

    await supabase.from('teacher_school_assignments').insert({
      teacher_id: showAssignModal.id,
      school_id: selectedSchoolId,
    });

    const { data } = await supabase
      .from('users')
      .select('*, teacher_school_assignments(school_id, schools(id, name, emoji))')
      .eq('role', 'teacher')
      .order('created_at', { ascending: false });
    if (data) setTeachers(data);

    setShowAssignModal(null);
    setSelectedSchoolId('');
    setLoading(false);
  }

  async function removeAssignment(teacherId: string, schoolId: string) {
    const supabase = createClient();
    await supabase
      .from('teacher_school_assignments')
      .delete()
      .eq('teacher_id', teacherId)
      .eq('school_id', schoolId);

    setTeachers(prev => prev.map(t => {
      if (t.id !== teacherId) return t;
      return {
        ...t,
        teacher_school_assignments: t.teacher_school_assignments.filter(a => a.school_id !== schoolId),
      };
    }));
  }

  return (
    <>
      <div className="flex justify-end mb-6">
        <Button variant="primary" onClick={() => setShowInviteModal(true)}>+ Invite Teacher</Button>
      </div>

      {teachers.length === 0 ? (
        <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-12 text-center">
          <p className="font-cinzel text-[#C9A84C] text-sm tracking-widest uppercase mb-3">No Teachers Yet</p>
          <p className="text-[#C8C4B8] text-sm mb-6">Invite your first teacher to assign them to schools</p>
          <Button variant="outline" onClick={() => setShowInviteModal(true)}>Invite Teacher</Button>
        </div>
      ) : (
        <div className="space-y-4">
          {teachers.map(teacher => (
            <div
              key={teacher.id}
              className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-6 flex items-start justify-between"
            >
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-[rgba(201,168,76,0.1)] border border-[rgba(201,168,76,0.3)] flex items-center justify-center">
                    <span className="font-cinzel text-[#C9A84C] font-bold text-sm">
                      {(teacher.full_name ?? teacher.email)[0].toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-[#F8F6F0] font-medium">{teacher.full_name ?? 'No name'}</p>
                    <p className="text-xs text-[#C8C4B8]">{teacher.email}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {teacher.teacher_school_assignments.map(assignment => (
                    <div
                      key={assignment.school_id}
                      className="flex items-center gap-1 bg-[rgba(201,168,76,0.08)] border border-[rgba(201,168,76,0.2)] px-2 py-1"
                    >
                      <span className="text-xs">{assignment.schools?.emoji}</span>
                      <span className="text-xs text-[#C9A84C] font-cinzel tracking-wider">
                        {assignment.schools?.name}
                      </span>
                      <button
                        onClick={() => removeAssignment(teacher.id, assignment.school_id)}
                        className="ml-1 text-[#C8C4B8] hover:text-[#DF6B6B] text-xs"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                  {teacher.teacher_school_assignments.length === 0 && (
                    <span className="text-xs text-[#7A6230]">No schools assigned</span>
                  )}
                </div>
              </div>

              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowAssignModal(teacher)}
              >
                Assign School
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 px-4">
          <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] w-full max-w-md p-8">
            <h3 className="font-cinzel text-sm tracking-widest uppercase text-[#C9A84C] mb-6">
              Invite Teacher
            </h3>
            <div className="space-y-4">
              <Input label="Full Name" placeholder="Teacher's full name" value={fullName} onChange={e => setFullName(e.target.value)} />
              <Input label="Email" type="email" placeholder="teacher@email.com" value={email} onChange={e => setEmail(e.target.value)} />
              <Input label="Temporary Password" type="password" placeholder="min 6 characters" value={password} onChange={e => setPassword(e.target.value)} />
            </div>
            <div className="flex gap-3 mt-6">
              <Button variant="primary" loading={loading} onClick={handleInvite} className="flex-1">
                Send Invitation
              </Button>
              <Button variant="outline" onClick={() => setShowInviteModal(false)}>Cancel</Button>
            </div>
          </div>
        </div>
      )}

      {/* Assign School Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 px-4">
          <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] w-full max-w-md p-8">
            <h3 className="font-cinzel text-sm tracking-widest uppercase text-[#C9A84C] mb-2">
              Assign to School
            </h3>
            <p className="text-sm text-[#C8C4B8] mb-6">
              Assigning: <strong className="text-[#F8F6F0]">{showAssignModal.full_name ?? showAssignModal.email}</strong>
            </p>
            <div className="space-y-2">
              {schools
                .filter(s => !showAssignModal.teacher_school_assignments.some(a => a.school_id === s.id))
                .map(school => (
                  <button
                    key={school.id}
                    onClick={() => setSelectedSchoolId(school.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 border text-left transition-colors ${
                      selectedSchoolId === school.id
                        ? 'border-[#C9A84C] bg-[rgba(201,168,76,0.1)]'
                        : 'border-[rgba(201,168,76,0.18)] hover:border-[rgba(201,168,76,0.35)]'
                    }`}
                  >
                    <span>{school.emoji}</span>
                    <span className="text-sm text-[#F8F6F0] font-cinzel tracking-wider">{school.name}</span>
                  </button>
                ))}
            </div>
            <div className="flex gap-3 mt-6">
              <Button
                variant="primary"
                loading={loading}
                disabled={!selectedSchoolId}
                onClick={handleAssign}
                className="flex-1"
              >
                Assign
              </Button>
              <Button variant="outline" onClick={() => setShowAssignModal(null)}>Cancel</Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
