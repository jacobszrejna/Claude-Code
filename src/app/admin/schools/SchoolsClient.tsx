'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

interface School {
  id: string;
  name: string;
  description: string | null;
  emoji: string | null;
  slug: string | null;
  is_published: boolean;
  created_at: string;
}

interface Props {
  initialSchools: School[];
}

const SCHOOL_EMOJIS = ['⚔️', '💰', '🧠', '📜', '🌍', '⚗️', '🏛', '🌿', '🔮', '📿'];

export function SchoolsClient({ initialSchools }: Props) {
  const [schools, setSchools] = useState<School[]>(initialSchools);
  const [showModal, setShowModal] = useState(false);
  const [editingSchool, setEditingSchool] = useState<School | null>(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', emoji: '🏛', slug: '' });

  function openCreate() {
    setEditingSchool(null);
    setForm({ name: '', description: '', emoji: '🏛', slug: '' });
    setShowModal(true);
  }

  function openEdit(school: School) {
    setEditingSchool(school);
    setForm({
      name: school.name,
      description: school.description ?? '',
      emoji: school.emoji ?? '🏛',
      slug: school.slug ?? '',
    });
    setShowModal(true);
  }

  async function handleSave() {
    setLoading(true);
    const supabase = createClient();

    const payload = {
      name: form.name,
      description: form.description || null,
      emoji: form.emoji,
      slug: form.slug || form.name.toLowerCase().replace(/\s+/g, '-'),
    };

    if (editingSchool) {
      const { data } = await supabase
        .from('schools')
        .update(payload)
        .eq('id', editingSchool.id)
        .select()
        .single();
      if (data) setSchools(prev => prev.map(s => s.id === editingSchool.id ? data : s));
    } else {
      const { data } = await supabase
        .from('schools')
        .insert(payload)
        .select()
        .single();
      if (data) setSchools(prev => [data, ...prev]);
    }

    setShowModal(false);
    setLoading(false);
  }

  async function togglePublish(school: School) {
    const supabase = createClient();
    const { data } = await supabase
      .from('schools')
      .update({ is_published: !school.is_published })
      .eq('id', school.id)
      .select()
      .single();
    if (data) setSchools(prev => prev.map(s => s.id === school.id ? data : s));
  }

  async function deleteSchool(id: string) {
    if (!confirm('Delete this school? All courses and enrollments will be removed.')) return;
    const supabase = createClient();
    await supabase.from('schools').delete().eq('id', id);
    setSchools(prev => prev.filter(s => s.id !== id));
  }

  return (
    <>
      <div className="flex justify-end mb-6">
        <Button variant="primary" onClick={openCreate}>+ New School</Button>
      </div>

      {schools.length === 0 ? (
        <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-12 text-center">
          <p className="font-cinzel text-[#C9A84C] text-sm tracking-widest uppercase mb-3">No Schools Yet</p>
          <p className="text-[#C8C4B8] text-sm mb-6">Create your first school to get started</p>
          <Button variant="outline" onClick={openCreate}>Create First School</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {schools.map(school => (
            <div
              key={school.id}
              className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-6 hover:border-[rgba(201,168,76,0.35)] transition-colors"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{school.emoji}</span>
                  <div>
                    <h3 className="font-cinzel text-sm tracking-wider uppercase text-[#F8F6F0]">
                      {school.name}
                    </h3>
                    <p className="text-xs text-[#7A6230] mt-0.5">/{school.slug}</p>
                  </div>
                </div>
                <Badge variant={school.is_published ? 'success' : 'default'}>
                  {school.is_published ? 'Live' : 'Draft'}
                </Badge>
              </div>

              {school.description && (
                <p className="text-xs text-[#C8C4B8] mb-4 line-clamp-2">{school.description}</p>
              )}

              <div className="flex items-center gap-2 mt-4 pt-4 border-t border-[rgba(201,168,76,0.1)]">
                <Button size="sm" variant="ghost" onClick={() => openEdit(school)}>Edit</Button>
                <Button
                  size="sm"
                  variant={school.is_published ? 'outline' : 'primary'}
                  onClick={() => togglePublish(school)}
                >
                  {school.is_published ? 'Unpublish' : 'Publish'}
                </Button>
                <Button size="sm" variant="danger" onClick={() => deleteSchool(school.id)}>Delete</Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 px-4">
          <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] w-full max-w-lg p-8">
            <h3 className="font-cinzel text-sm tracking-widest uppercase text-[#C9A84C] mb-6">
              {editingSchool ? 'Edit School' : 'New School'}
            </h3>

            <div className="space-y-4">
              <Input
                label="School Name"
                placeholder="e.g., School of Wealth"
                value={form.name}
                onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
              />
              <Input
                label="Slug (URL)"
                placeholder="e.g., school-of-wealth"
                value={form.slug}
                onChange={e => setForm(p => ({ ...p, slug: e.target.value }))}
              />
              <div>
                <label className="block font-cinzel text-xs tracking-widest uppercase text-[#C8C4B8] mb-2">
                  Description
                </label>
                <textarea
                  className="w-full bg-[#141414] border border-[rgba(201,168,76,0.18)] text-[#F8F6F0] placeholder-[#C8C4B8] px-4 py-3 text-sm font-inter focus:outline-none focus:border-[rgba(201,168,76,0.45)] transition-colors resize-none"
                  rows={3}
                  placeholder="Describe this school..."
                  value={form.description}
                  onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                />
              </div>

              <div>
                <label className="block font-cinzel text-xs tracking-widest uppercase text-[#C8C4B8] mb-2">
                  Icon
                </label>
                <div className="flex flex-wrap gap-2">
                  {SCHOOL_EMOJIS.map(emoji => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setForm(p => ({ ...p, emoji }))}
                      className={`w-10 h-10 text-xl flex items-center justify-center border transition-colors ${
                        form.emoji === emoji
                          ? 'border-[#C9A84C] bg-[rgba(201,168,76,0.1)]'
                          : 'border-[rgba(201,168,76,0.18)] hover:border-[rgba(201,168,76,0.35)]'
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-8">
              <Button variant="primary" loading={loading} onClick={handleSave} className="flex-1">
                {editingSchool ? 'Save Changes' : 'Create School'}
              </Button>
              <Button variant="outline" onClick={() => setShowModal(false)}>Cancel</Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
