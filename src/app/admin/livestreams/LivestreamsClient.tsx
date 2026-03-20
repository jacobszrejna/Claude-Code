'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { formatDateTime } from '@/lib/utils';

interface Livestream {
  id: string;
  title: string;
  description: string | null;
  status: 'draft' | 'scheduled' | 'live' | 'ended';
  scheduled_at: string | null;
  duration_minutes: number | null;
  school_id: string;
  teacher_id: string;
  schools: { name: string; emoji: string } | null;
  users: { full_name: string | null; email: string } | null;
}

interface School { id: string; name: string; emoji: string }
interface Teacher { id: string; full_name: string | null; email: string }

interface Props {
  initialLivestreams: Livestream[];
  schools: School[];
  teachers: Teacher[];
}

const STATUS_BADGE: Record<string, 'default' | 'success' | 'warning' | 'danger' | 'info'> = {
  draft: 'default',
  scheduled: 'info',
  live: 'success',
  ended: 'danger',
};

export function LivestreamsClient({ initialLivestreams, schools, teachers }: Props) {
  const [livestreams, setLivestreams] = useState<Livestream[]>(initialLivestreams);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    school_id: '',
    teacher_id: '',
    scheduled_at: '',
    duration_minutes: '60',
    status: 'scheduled' as Livestream['status'],
  });

  function openCreate() {
    setForm({ title: '', description: '', school_id: '', teacher_id: '', scheduled_at: '', duration_minutes: '60', status: 'scheduled' });
    setShowModal(true);
  }

  async function handleSave() {
    setLoading(true);
    const supabase = createClient();
    const { data } = await supabase
      .from('livestreams')
      .insert({
        title: form.title,
        description: form.description || null,
        school_id: form.school_id,
        teacher_id: form.teacher_id || null,
        scheduled_at: form.scheduled_at || null,
        duration_minutes: parseInt(form.duration_minutes) || 60,
        status: form.status,
      })
      .select('*, schools(name, emoji), users(full_name, email)')
      .single();

    if (data) setLivestreams(prev => [data, ...prev]);
    setShowModal(false);
    setLoading(false);
  }

  async function updateStatus(id: string, status: Livestream['status']) {
    const supabase = createClient();
    const { data } = await supabase
      .from('livestreams')
      .update({ status })
      .eq('id', id)
      .select('*, schools(name, emoji), users(full_name, email)')
      .single();
    if (data) setLivestreams(prev => prev.map(l => l.id === id ? data : l));
  }

  return (
    <>
      <div className="flex justify-end mb-6">
        <Button variant="primary" onClick={openCreate}>+ Schedule Livestream</Button>
      </div>

      {livestreams.length === 0 ? (
        <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-12 text-center">
          <p className="font-cinzel text-[#C9A84C] text-sm tracking-widest uppercase mb-3">No Livestreams</p>
          <p className="text-[#C8C4B8] text-sm mb-6">Schedule your first live session</p>
          <Button variant="outline" onClick={openCreate}>Schedule Now</Button>
        </div>
      ) : (
        <div className="space-y-4">
          {livestreams.map(ls => (
            <div
              key={ls.id}
              className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-6 flex items-start justify-between gap-4"
            >
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <Badge variant={STATUS_BADGE[ls.status]}>{ls.status}</Badge>
                  <h3 className="font-cinzel text-sm tracking-wider uppercase text-[#F8F6F0]">
                    {ls.title}
                  </h3>
                </div>
                <div className="flex items-center gap-4 text-xs text-[#C8C4B8]">
                  <span>{ls.schools?.emoji} {ls.schools?.name}</span>
                  {ls.scheduled_at && <span>📅 {formatDateTime(ls.scheduled_at)}</span>}
                  {ls.duration_minutes && <span>⏱ {ls.duration_minutes} min</span>}
                  <span>👤 {ls.users?.full_name ?? ls.users?.email}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {ls.status === 'scheduled' && (
                  <Button size="sm" variant="primary" onClick={() => updateStatus(ls.id, 'live')}>
                    Go Live
                  </Button>
                )}
                {ls.status === 'live' && (
                  <Button size="sm" variant="outline" onClick={() => updateStatus(ls.id, 'ended')}>
                    End
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 px-4">
          <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] w-full max-w-lg p-8">
            <h3 className="font-cinzel text-sm tracking-widest uppercase text-[#C9A84C] mb-6">
              Schedule Livestream
            </h3>
            <div className="space-y-4">
              <Input
                label="Title"
                placeholder="e.g., Wealth Mastery Live Q&A"
                value={form.title}
                onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
              />
              <div>
                <label className="block font-cinzel text-xs tracking-widest uppercase text-[#C8C4B8] mb-2">School</label>
                <select
                  className="w-full bg-[#141414] border border-[rgba(201,168,76,0.18)] text-[#F8F6F0] px-4 py-3 text-sm font-inter focus:outline-none focus:border-[rgba(201,168,76,0.45)]"
                  value={form.school_id}
                  onChange={e => setForm(p => ({ ...p, school_id: e.target.value }))}
                >
                  <option value="">Select school...</option>
                  {schools.map(s => <option key={s.id} value={s.id}>{s.emoji} {s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block font-cinzel text-xs tracking-widest uppercase text-[#C8C4B8] mb-2">Teacher</label>
                <select
                  className="w-full bg-[#141414] border border-[rgba(201,168,76,0.18)] text-[#F8F6F0] px-4 py-3 text-sm font-inter focus:outline-none focus:border-[rgba(201,168,76,0.45)]"
                  value={form.teacher_id}
                  onChange={e => setForm(p => ({ ...p, teacher_id: e.target.value }))}
                >
                  <option value="">Select teacher...</option>
                  {teachers.map(t => <option key={t.id} value={t.id}>{t.full_name ?? t.email}</option>)}
                </select>
              </div>
              <Input
                label="Scheduled Date & Time"
                type="datetime-local"
                value={form.scheduled_at}
                onChange={e => setForm(p => ({ ...p, scheduled_at: e.target.value }))}
              />
              <Input
                label="Duration (minutes)"
                type="number"
                value={form.duration_minutes}
                onChange={e => setForm(p => ({ ...p, duration_minutes: e.target.value }))}
              />
            </div>
            <div className="flex gap-3 mt-8">
              <Button variant="primary" loading={loading} onClick={handleSave} className="flex-1">
                Schedule
              </Button>
              <Button variant="outline" onClick={() => setShowModal(false)}>Cancel</Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
