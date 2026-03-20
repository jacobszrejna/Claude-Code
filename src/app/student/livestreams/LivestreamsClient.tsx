'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatDateTime } from '@/lib/utils';

interface Livestream {
  id: string;
  title: string;
  description: string | null;
  status: string;
  scheduled_at: string | null;
  duration_minutes: number | null;
  schools: { name: string; emoji: string } | null;
  users: { full_name: string | null } | null;
}

interface Props {
  livestreams: Livestream[];
  registeredIds: string[];
  studentId: string;
}

const STATUS_BADGE: Record<string, 'default' | 'success' | 'info' | 'danger'> = {
  scheduled: 'info',
  live: 'success',
  ended: 'danger',
};

export function LivestreamsClient({ livestreams, registeredIds, studentId }: Props) {
  const [registered, setRegistered] = useState<Set<string>>(new Set(registeredIds));
  const [loading, setLoading] = useState<string | null>(null);

  async function toggleRegister(livestreamId: string) {
    setLoading(livestreamId);
    const supabase = createClient();

    if (registered.has(livestreamId)) {
      await supabase
        .from('livestream_registrations')
        .delete()
        .eq('livestream_id', livestreamId)
        .eq('student_id', studentId);
      setRegistered(prev => { const s = new Set(prev); s.delete(livestreamId); return s; });
    } else {
      await supabase
        .from('livestream_registrations')
        .insert({ livestream_id: livestreamId, student_id: studentId });
      setRegistered(prev => { const s = new Set(Array.from(prev)); s.add(livestreamId); return s; });
    }
    setLoading(null);
  }

  if (livestreams.length === 0) {
    return (
      <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-12 text-center">
        <p className="font-cinzel text-[#C9A84C] text-sm tracking-widest uppercase mb-3">No Livestreams</p>
        <p className="text-sm text-[#C8C4B8]">Upcoming livestreams will appear here</p>
      </div>
    );
  }

  const live = livestreams.filter(l => l.status === 'live');
  const scheduled = livestreams.filter(l => l.status === 'scheduled');
  const ended = livestreams.filter(l => l.status === 'ended');

  function LivestreamCard({ ls }: { ls: Livestream }) {
    const isRegistered = registered.has(ls.id);

    return (
      <div
        className={`bg-[#181818] border p-6 ${
          ls.status === 'live'
            ? 'border-[rgba(109,191,138,0.45)]'
            : 'border-[rgba(201,168,76,0.18)]'
        }`}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <Badge variant={STATUS_BADGE[ls.status] ?? 'default'}>{ls.status}</Badge>
              {ls.status === 'live' && (
                <span className="text-xs text-[#6DBF8A] font-cinzel animate-pulse">● STREAMING NOW</span>
              )}
            </div>
            <h3 className="font-cinzel text-sm tracking-wider uppercase text-[#F8F6F0] mb-2">
              {ls.title}
            </h3>
            <div className="text-xs text-[#C8C4B8] space-y-1">
              {ls.schools && <p>{ls.schools.emoji} {ls.schools.name}</p>}
              {ls.users?.full_name && <p>👤 {ls.users.full_name}</p>}
              {ls.scheduled_at && <p>📅 {formatDateTime(ls.scheduled_at)}</p>}
              {ls.duration_minutes && <p>⏱ {ls.duration_minutes} minutes</p>}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            {ls.status === 'live' && (
              <Button size="sm" variant="primary">
                Watch Live
              </Button>
            )}
            {ls.status === 'scheduled' && (
              <Button
                size="sm"
                variant={isRegistered ? 'outline' : 'primary'}
                loading={loading === ls.id}
                onClick={() => toggleRegister(ls.id)}
              >
                {isRegistered ? 'Unregister' : 'Register'}
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {live.length > 0 && (
        <div>
          <h2 className="font-cinzel text-xs tracking-widest uppercase text-[#6DBF8A] mb-3">
            Live Now
          </h2>
          <div className="space-y-3">
            {live.map(ls => <LivestreamCard key={ls.id} ls={ls} />)}
          </div>
        </div>
      )}

      {scheduled.length > 0 && (
        <div>
          <h2 className="font-cinzel text-xs tracking-widest uppercase text-[#C9A84C] mb-3">
            Upcoming
          </h2>
          <div className="space-y-3">
            {scheduled.map(ls => <LivestreamCard key={ls.id} ls={ls} />)}
          </div>
        </div>
      )}

      {ended.length > 0 && (
        <div>
          <h2 className="font-cinzel text-xs tracking-widest uppercase text-[#7A6230] mb-3">
            Past Sessions
          </h2>
          <div className="space-y-3">
            {ended.map(ls => <LivestreamCard key={ls.id} ls={ls} />)}
          </div>
        </div>
      )}
    </div>
  );
}
