'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

interface Course {
  id: string;
  title: string;
  description: string | null;
  status: 'draft' | 'published' | 'archived';
  created_at: string;
  school_id: string;
  teacher_id: string;
  schools: { id: string; name: string; emoji: string } | null;
  users: { id: string; full_name: string | null; email: string } | null;
}

interface School { id: string; name: string; emoji: string }
interface Teacher { id: string; full_name: string | null; email: string }

interface Props {
  initialCourses: Course[];
  schools: School[];
  teachers: Teacher[];
}

const STATUS_BADGE: Record<string, 'default' | 'success' | 'warning' | 'danger'> = {
  draft: 'default',
  published: 'success',
  archived: 'danger',
};

export function CoursesClient({ initialCourses, schools, teachers }: Props) {
  const [courses, setCourses] = useState<Course[]>(initialCourses);
  const [showModal, setShowModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    school_id: '',
    teacher_id: '',
    status: 'draft' as Course['status'],
  });

  function openCreate() {
    setEditingCourse(null);
    setForm({ title: '', description: '', school_id: '', teacher_id: '', status: 'draft' });
    setShowModal(true);
  }

  function openEdit(course: Course) {
    setEditingCourse(course);
    setForm({
      title: course.title,
      description: course.description ?? '',
      school_id: course.school_id,
      teacher_id: course.teacher_id,
      status: course.status,
    });
    setShowModal(true);
  }

  async function handleSave() {
    setLoading(true);
    const supabase = createClient();

    const payload = {
      title: form.title,
      description: form.description || null,
      school_id: form.school_id,
      teacher_id: form.teacher_id || null,
      status: form.status,
    };

    if (editingCourse) {
      const { data } = await supabase
        .from('courses')
        .update(payload)
        .eq('id', editingCourse.id)
        .select('*, schools(id, name, emoji), users(id, full_name, email)')
        .single();
      if (data) setCourses(prev => prev.map(c => c.id === editingCourse.id ? data : c));
    } else {
      const { data } = await supabase
        .from('courses')
        .insert(payload)
        .select('*, schools(id, name, emoji), users(id, full_name, email)')
        .single();
      if (data) setCourses(prev => [data, ...prev]);
    }

    setShowModal(false);
    setLoading(false);
  }

  async function deleteCourse(id: string) {
    if (!confirm('Delete this course?')) return;
    const supabase = createClient();
    await supabase.from('courses').delete().eq('id', id);
    setCourses(prev => prev.filter(c => c.id !== id));
  }

  return (
    <>
      <div className="flex justify-end mb-6">
        <Button variant="primary" onClick={openCreate}>+ New Course</Button>
      </div>

      {courses.length === 0 ? (
        <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-12 text-center">
          <p className="font-cinzel text-[#C9A84C] text-sm tracking-widest uppercase mb-3">No Courses Yet</p>
          <p className="text-[#C8C4B8] text-sm mb-6">Create schools first, then add courses to them</p>
          <Button variant="outline" onClick={openCreate}>Create First Course</Button>
        </div>
      ) : (
        <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[rgba(201,168,76,0.18)]">
                <th className="font-cinzel text-xs tracking-widest uppercase text-[#C8C4B8] text-left px-6 py-4">Course</th>
                <th className="font-cinzel text-xs tracking-widest uppercase text-[#C8C4B8] text-left px-6 py-4">School</th>
                <th className="font-cinzel text-xs tracking-widest uppercase text-[#C8C4B8] text-left px-6 py-4">Teacher</th>
                <th className="font-cinzel text-xs tracking-widest uppercase text-[#C8C4B8] text-left px-6 py-4">Status</th>
                <th className="font-cinzel text-xs tracking-widest uppercase text-[#C8C4B8] text-left px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.map(course => (
                <tr
                  key={course.id}
                  className="border-b border-[rgba(201,168,76,0.08)] hover:bg-[rgba(201,168,76,0.02)] transition-colors"
                >
                  <td className="px-6 py-4">
                    <p className="text-sm text-[#F8F6F0]">{course.title}</p>
                    {course.description && (
                      <p className="text-xs text-[#C8C4B8] mt-0.5 line-clamp-1">{course.description}</p>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-[#C8C4B8]">
                      {course.schools?.emoji} {course.schools?.name ?? '—'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-[#C8C4B8]">
                      {course.users?.full_name ?? course.users?.email ?? '—'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={STATUS_BADGE[course.status]}>{course.status}</Badge>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="ghost" onClick={() => openEdit(course)}>Edit</Button>
                      <Button size="sm" variant="danger" onClick={() => deleteCourse(course.id)}>Delete</Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 px-4">
          <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] w-full max-w-lg p-8">
            <h3 className="font-cinzel text-sm tracking-widest uppercase text-[#C9A84C] mb-6">
              {editingCourse ? 'Edit Course' : 'New Course'}
            </h3>
            <div className="space-y-4">
              <Input
                label="Course Title"
                placeholder="e.g., The Art of Wealth Building"
                value={form.title}
                onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
              />
              <div>
                <label className="block font-cinzel text-xs tracking-widest uppercase text-[#C8C4B8] mb-2">Description</label>
                <textarea
                  className="w-full bg-[#141414] border border-[rgba(201,168,76,0.18)] text-[#F8F6F0] placeholder-[#C8C4B8] px-4 py-3 text-sm font-inter focus:outline-none focus:border-[rgba(201,168,76,0.45)] transition-colors resize-none"
                  rows={3}
                  placeholder="Course description..."
                  value={form.description}
                  onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                />
              </div>
              <div>
                <label className="block font-cinzel text-xs tracking-widest uppercase text-[#C8C4B8] mb-2">School</label>
                <select
                  className="w-full bg-[#141414] border border-[rgba(201,168,76,0.18)] text-[#F8F6F0] px-4 py-3 text-sm font-inter focus:outline-none focus:border-[rgba(201,168,76,0.45)] transition-colors"
                  value={form.school_id}
                  onChange={e => setForm(p => ({ ...p, school_id: e.target.value }))}
                >
                  <option value="">Select school...</option>
                  {schools.map(s => (
                    <option key={s.id} value={s.id}>{s.emoji} {s.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-cinzel text-xs tracking-widest uppercase text-[#C8C4B8] mb-2">Teacher</label>
                <select
                  className="w-full bg-[#141414] border border-[rgba(201,168,76,0.18)] text-[#F8F6F0] px-4 py-3 text-sm font-inter focus:outline-none focus:border-[rgba(201,168,76,0.45)] transition-colors"
                  value={form.teacher_id}
                  onChange={e => setForm(p => ({ ...p, teacher_id: e.target.value }))}
                >
                  <option value="">Select teacher...</option>
                  {teachers.map(t => (
                    <option key={t.id} value={t.id}>{t.full_name ?? t.email}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-cinzel text-xs tracking-widest uppercase text-[#C8C4B8] mb-2">Status</label>
                <select
                  className="w-full bg-[#141414] border border-[rgba(201,168,76,0.18)] text-[#F8F6F0] px-4 py-3 text-sm font-inter focus:outline-none focus:border-[rgba(201,168,76,0.45)] transition-colors"
                  value={form.status}
                  onChange={e => setForm(p => ({ ...p, status: e.target.value as Course['status'] }))}
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3 mt-8">
              <Button variant="primary" loading={loading} onClick={handleSave} className="flex-1">
                {editingCourse ? 'Save Changes' : 'Create Course'}
              </Button>
              <Button variant="outline" onClick={() => setShowModal(false)}>Cancel</Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
