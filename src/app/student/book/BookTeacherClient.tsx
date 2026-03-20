'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { formatDateTime } from '@/lib/utils';

interface TeacherUser {
  id: string;
  full_name: string | null;
  email: string;
}

interface Assignment {
  teacher_id: string;
  schools: { id: string; name: string; emoji: string } | null;
  users: TeacherUser | null;
}

interface Booking {
  id: string;
  scheduled_at: string;
  topic: string | null;
  status: string;
  duration_minutes: number;
  users: { full_name: string | null } | null;
  schools: { name: string; emoji: string } | null;
}

interface Props {
  assignments: Assignment[];
  myBookings: Booking[];
  studentId: string;
}

const STATUS_BADGE: Record<string, 'default' | 'success' | 'danger' | 'info' | 'warning'> = {
  pending: 'warning',
  confirmed: 'success',
  declined: 'danger',
  completed: 'info',
};

export function BookTeacherClient({ assignments, myBookings, studentId }: Props) {
  const [bookings, setBookings] = useState<Booking[]>(myBookings);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({
    scheduled_at: '',
    topic: '',
    duration_minutes: '45',
    notes: '',
  });

  // Deduplicate teachers (a teacher may be in multiple schools)
  const uniqueTeachers = assignments.reduce((acc, a) => {
    if (!acc.find(x => x.teacher_id === a.teacher_id)) acc.push(a);
    return acc;
  }, [] as Assignment[]);

  async function handleBook() {
    if (!selectedAssignment) return;
    setLoading(true);

    const supabase = createClient();
    const { data } = await supabase
      .from('bookings')
      .insert({
        teacher_id: selectedAssignment.teacher_id,
        student_id: studentId,
        school_id: selectedAssignment.schools?.id,
        scheduled_at: new Date(form.scheduled_at).toISOString(),
        duration_minutes: parseInt(form.duration_minutes),
        topic: form.topic || null,
        notes: form.notes || null,
        status: 'pending',
      })
      .select('*, users!bookings_teacher_id_fkey(full_name), schools(name, emoji)')
      .single();

    if (data) {
      setBookings(prev => [data, ...prev]);
      setSuccess(true);
      setSelectedAssignment(null);
      setForm({ scheduled_at: '', topic: '', duration_minutes: '45', notes: '' });
    }
    setLoading(false);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Book a session */}
      <div>
        <h2 className="font-cinzel text-xs tracking-widest uppercase text-[#C9A84C] mb-4">
          Available Teachers
        </h2>

        {uniqueTeachers.length === 0 ? (
          <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-8 text-center">
            <p className="text-sm text-[#C8C4B8]">Enroll in schools to access their teachers</p>
          </div>
        ) : (
          <div className="space-y-3 mb-6">
            {uniqueTeachers.map(assignment => {
              const schoolsForTeacher = assignments
                .filter(a => a.teacher_id === assignment.teacher_id)
                .map(a => a.schools)
                .filter(Boolean);

              return (
                <button
                  key={assignment.teacher_id}
                  onClick={() => { setSelectedAssignment(assignment); setSuccess(false); }}
                  className={`w-full flex items-center gap-4 p-4 text-left border transition-colors ${
                    selectedAssignment?.teacher_id === assignment.teacher_id
                      ? 'border-[#C9A84C] bg-[rgba(201,168,76,0.08)]'
                      : 'border-[rgba(201,168,76,0.18)] bg-[#181818] hover:border-[rgba(201,168,76,0.35)]'
                  }`}
                >
                  <div className="w-10 h-10 bg-[rgba(201,168,76,0.1)] border border-[rgba(201,168,76,0.3)] flex items-center justify-center flex-shrink-0">
                    <span className="font-cinzel text-[#C9A84C] font-bold text-sm">
                      {(assignment.users?.full_name ?? assignment.users?.email ?? 'T')[0].toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-[#F8F6F0] font-medium">
                      {assignment.users?.full_name ?? assignment.users?.email}
                    </p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {schoolsForTeacher.map(school => (
                        <span key={school?.id} className="text-xs text-[#7A6230]">
                          {school?.emoji} {school?.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Booking form */}
        {selectedAssignment && (
          <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-6">
            <h3 className="font-cinzel text-xs tracking-widest uppercase text-[#C9A84C] mb-4">
              Book Session with {selectedAssignment.users?.full_name}
            </h3>

            {success && (
              <div className="bg-[rgba(109,191,138,0.1)] border border-[rgba(109,191,138,0.3)] text-[#6DBF8A] px-4 py-3 text-sm mb-4">
                ✓ Booking request sent! The teacher will confirm shortly.
              </div>
            )}

            <div className="space-y-4">
              <Input
                label="Date & Time"
                type="datetime-local"
                value={form.scheduled_at}
                onChange={e => setForm(p => ({ ...p, scheduled_at: e.target.value }))}
              />
              <div>
                <label className="block font-cinzel text-xs tracking-widest uppercase text-[#C8C4B8] mb-2">Duration</label>
                <select
                  className="w-full bg-[#141414] border border-[rgba(201,168,76,0.18)] text-[#F8F6F0] px-4 py-3 text-sm font-inter focus:outline-none focus:border-[rgba(201,168,76,0.45)]"
                  value={form.duration_minutes}
                  onChange={e => setForm(p => ({ ...p, duration_minutes: e.target.value }))}
                >
                  <option value="30">30 minutes</option>
                  <option value="45">45 minutes</option>
                  <option value="60">60 minutes</option>
                  <option value="90">90 minutes</option>
                </select>
              </div>
              <Input
                label="Topic"
                placeholder="What would you like to discuss?"
                value={form.topic}
                onChange={e => setForm(p => ({ ...p, topic: e.target.value }))}
              />
              <div>
                <label className="block font-cinzel text-xs tracking-widest uppercase text-[#C8C4B8] mb-2">
                  Additional Notes (optional)
                </label>
                <textarea
                  className="w-full bg-[#141414] border border-[rgba(201,168,76,0.18)] text-[#F8F6F0] placeholder-[#C8C4B8] px-4 py-3 text-sm font-inter focus:outline-none focus:border-[rgba(201,168,76,0.45)] resize-none"
                  rows={3}
                  value={form.notes}
                  onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
                />
              </div>
            </div>

            <Button
              variant="primary"
              loading={loading}
              onClick={handleBook}
              className="w-full mt-4"
            >
              Send Booking Request
            </Button>
          </div>
        )}
      </div>

      {/* My Bookings */}
      <div>
        <h2 className="font-cinzel text-xs tracking-widest uppercase text-[#C9A84C] mb-4">
          My Bookings
        </h2>

        {bookings.length === 0 ? (
          <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-8 text-center">
            <p className="text-sm text-[#C8C4B8]">No bookings yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {bookings.map(booking => (
              <div
                key={booking.id}
                className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-4"
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <p className="text-sm text-[#F8F6F0]">
                      {(booking.users as { full_name: string | null } | null)?.full_name ?? 'Teacher'}
                    </p>
                    {booking.schools && (
                      <p className="text-xs text-[#7A6230]">
                        {booking.schools.emoji} {booking.schools.name}
                      </p>
                    )}
                  </div>
                  <Badge variant={STATUS_BADGE[booking.status] ?? 'default'}>
                    {booking.status}
                  </Badge>
                </div>
                <p className="text-xs text-[#C8C4B8]">
                  📅 {formatDateTime(booking.scheduled_at)} • ⏱ {booking.duration_minutes} min
                </p>
                {booking.topic && (
                  <p className="text-xs text-[#7A6230] mt-1">📌 {booking.topic}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
