'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatDateTime } from '@/lib/utils';

interface Booking {
  id: string;
  scheduled_at: string;
  duration_minutes: number;
  topic: string | null;
  status: 'pending' | 'confirmed' | 'declined' | 'completed';
  meeting_link: string | null;
  notes: string | null;
  student: { id: string; full_name: string | null; email: string } | null;
  schools: { name: string; emoji: string } | null;
}

interface Props {
  initialBookings: Booking[];
  teacherId?: string;
}

const STATUS_BADGE: Record<string, 'default' | 'success' | 'danger' | 'info' | 'warning'> = {
  pending: 'warning',
  confirmed: 'success',
  declined: 'danger',
  completed: 'info',
};

const FILTERS = ['all', 'pending', 'confirmed', 'declined', 'completed'] as const;

export function BookingsClient({ initialBookings }: Props) {
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);
  const [filter, setFilter] = useState<typeof FILTERS[number]>('all');
  const [meetingLink, setMeetingLink] = useState('');
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const filtered = filter === 'all' ? bookings : bookings.filter(b => b.status === filter);

  async function updateStatus(id: string, status: Booking['status'], link?: string) {
    setLoading(true);
    const supabase = createClient();
    const payload: Record<string, string> = { status };
    if (link) payload.meeting_link = link;

    const { data } = await supabase
      .from('bookings')
      .update(payload)
      .eq('id', id)
      .select('*, student:users!bookings_student_id_fkey(id, full_name, email), schools(name, emoji)')
      .single();

    if (data) setBookings(prev => prev.map(b => b.id === id ? data : b));
    setConfirmingId(null);
    setMeetingLink('');
    setLoading(false);
  }

  return (
    <>
      {/* Filters */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {FILTERS.map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 font-cinzel text-xs tracking-wider uppercase transition-colors ${
              filter === f
                ? 'bg-[rgba(201,168,76,0.15)] border border-[#C9A84C] text-[#C9A84C]'
                : 'border border-[rgba(201,168,76,0.18)] text-[#C8C4B8] hover:border-[rgba(201,168,76,0.35)]'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-12 text-center">
          <p className="font-cinzel text-[#C9A84C] text-sm tracking-widest uppercase mb-2">No Bookings</p>
          <p className="text-sm text-[#C8C4B8]">
            {filter === 'all' ? 'No booking requests yet' : `No ${filter} bookings`}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(booking => (
            <div
              key={booking.id}
              className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <Badge variant={STATUS_BADGE[booking.status]}>{booking.status}</Badge>
                    <span className="text-sm text-[#F8F6F0] font-medium">
                      {booking.student?.full_name ?? booking.student?.email ?? 'Student'}
                    </span>
                  </div>
                  <div className="text-xs text-[#C8C4B8] space-y-1">
                    <p>📅 {formatDateTime(booking.scheduled_at)}</p>
                    <p>⏱ {booking.duration_minutes} minutes</p>
                    {booking.topic && <p>📌 {booking.topic}</p>}
                    {booking.schools && <p>{booking.schools.emoji} {booking.schools.name}</p>}
                    {booking.meeting_link && (
                      <a
                        href={booking.meeting_link}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#6BAADF] hover:underline block"
                      >
                        🔗 Join Meeting
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  {booking.status === 'pending' && (
                    <>
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => setConfirmingId(booking.id)}
                      >
                        Confirm
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => updateStatus(booking.id, 'declined')}
                      >
                        Decline
                      </Button>
                    </>
                  )}
                  {booking.status === 'confirmed' && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateStatus(booking.id, 'completed')}
                    >
                      Mark Complete
                    </Button>
                  )}
                </div>
              </div>

              {/* Confirm with meeting link */}
              {confirmingId === booking.id && (
                <div className="mt-4 pt-4 border-t border-[rgba(201,168,76,0.12)]">
                  <p className="font-cinzel text-xs tracking-widest uppercase text-[#C8C4B8] mb-2">
                    Meeting Link (optional)
                  </p>
                  <div className="flex gap-3">
                    <input
                      className="flex-1 bg-[#141414] border border-[rgba(201,168,76,0.18)] text-[#F8F6F0] px-4 py-2 text-sm font-inter focus:outline-none focus:border-[rgba(201,168,76,0.45)]"
                      placeholder="https://meet.google.com/..."
                      value={meetingLink}
                      onChange={e => setMeetingLink(e.target.value)}
                    />
                    <Button
                      size="sm"
                      variant="primary"
                      loading={loading}
                      onClick={() => updateStatus(booking.id, 'confirmed', meetingLink)}
                    >
                      Confirm
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setConfirmingId(null)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
