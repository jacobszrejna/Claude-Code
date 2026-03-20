'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

interface Module {
  id: string;
  title: string;
  order_index: number;
}

interface Course {
  id: string;
  title: string;
  description: string | null;
  status: 'draft' | 'published' | 'archived';
  school_id: string;
  teacher_id: string;
  schools: { id: string; name: string; emoji: string } | null;
  course_modules: Module[];
}

interface School { id: string; name: string; emoji: string }

interface Props {
  initialCourses: Course[];
  schools: School[];
  teacherId: string;
}

const STATUS_BADGE: Record<string, 'default' | 'success' | 'danger'> = {
  draft: 'default',
  published: 'success',
  archived: 'danger',
};

export function TeacherCoursesClient({ initialCourses, schools, teacherId }: Props) {
  const [courses, setCourses] = useState<Course[]>(initialCourses);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [showModuleModal, setShowModuleModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [courseForm, setCourseForm] = useState({
    title: '', description: '', school_id: '', status: 'draft' as Course['status'],
  });
  const [moduleForm, setModuleForm] = useState({ title: '', description: '', video_url: '' });

  function openCreateCourse() {
    setCourseForm({ title: '', description: '', school_id: '', status: 'draft' });
    setShowCourseModal(true);
  }

  async function handleCreateCourse() {
    setLoading(true);
    const supabase = createClient();
    const { data } = await supabase
      .from('courses')
      .insert({
        title: courseForm.title,
        description: courseForm.description || null,
        school_id: courseForm.school_id,
        teacher_id: teacherId,
        status: courseForm.status,
      })
      .select('*, schools(id, name, emoji), course_modules(id, title, order_index)')
      .single();
    if (data) setCourses(prev => [data, ...prev]);
    setShowCourseModal(false);
    setLoading(false);
  }

  async function handleAddModule() {
    if (!selectedCourse) return;
    setLoading(true);
    const supabase = createClient();
    const nextIndex = selectedCourse.course_modules.length;
    const { data: module } = await supabase
      .from('course_modules')
      .insert({
        course_id: selectedCourse.id,
        title: moduleForm.title,
        description: moduleForm.description || null,
        video_url: moduleForm.video_url || null,
        order_index: nextIndex,
      })
      .select()
      .single();

    if (module) {
      const updated = {
        ...selectedCourse,
        course_modules: [...selectedCourse.course_modules, module],
      };
      setSelectedCourse(updated);
      setCourses(prev => prev.map(c => c.id === selectedCourse.id ? updated : c));
    }

    setModuleForm({ title: '', description: '', video_url: '' });
    setShowModuleModal(false);
    setLoading(false);
  }

  async function publishCourse(course: Course) {
    const supabase = createClient();
    const newStatus = course.status === 'published' ? 'draft' : 'published';
    const { data } = await supabase
      .from('courses')
      .update({ status: newStatus })
      .eq('id', course.id)
      .select('*, schools(id, name, emoji), course_modules(id, title, order_index)')
      .single();
    if (data) {
      setCourses(prev => prev.map(c => c.id === course.id ? data : c));
      if (selectedCourse?.id === course.id) setSelectedCourse(data);
    }
  }

  return (
    <>
      <div className="flex justify-end mb-6">
        <Button variant="primary" onClick={openCreateCourse}>+ New Course</Button>
      </div>

      {courses.length === 0 ? (
        <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-12 text-center">
          <p className="font-cinzel text-[#C9A84C] text-sm tracking-widest uppercase mb-3">No Courses Yet</p>
          <Button variant="outline" onClick={openCreateCourse}>Create First Course</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Course List */}
          <div className="lg:col-span-1 space-y-3">
            {courses.map(course => (
              <div
                key={course.id}
                onClick={() => setSelectedCourse(course)}
                className={`bg-[#181818] border p-4 cursor-pointer transition-colors ${
                  selectedCourse?.id === course.id
                    ? 'border-[#C9A84C]'
                    : 'border-[rgba(201,168,76,0.18)] hover:border-[rgba(201,168,76,0.35)]'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="font-cinzel text-xs tracking-wider uppercase text-[#F8F6F0] line-clamp-2">
                    {course.title}
                  </h3>
                  <Badge variant={STATUS_BADGE[course.status]}>{course.status}</Badge>
                </div>
                <p className="text-xs text-[#C8C4B8]">
                  {course.schools?.emoji} {course.schools?.name}
                </p>
                <p className="text-xs text-[#7A6230] mt-1">
                  {course.course_modules.length} modules
                </p>
              </div>
            ))}
          </div>

          {/* Course Detail */}
          <div className="lg:col-span-2">
            {selectedCourse ? (
              <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-6">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h2 className="font-cinzel text-sm tracking-widest uppercase text-[#F8F6F0] mb-1">
                      {selectedCourse.title}
                    </h2>
                    <p className="text-xs text-[#C8C4B8]">
                      {selectedCourse.schools?.emoji} {selectedCourse.schools?.name}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant={selectedCourse.status === 'published' ? 'outline' : 'primary'}
                      onClick={() => publishCourse(selectedCourse)}
                    >
                      {selectedCourse.status === 'published' ? 'Unpublish' : 'Publish'}
                    </Button>
                  </div>
                </div>

                {selectedCourse.description && (
                  <p className="text-sm text-[#C8C4B8] mb-6">{selectedCourse.description}</p>
                )}

                {/* Modules */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-cinzel text-xs tracking-widest uppercase text-[#C9A84C]">
                      Modules ({selectedCourse.course_modules.length})
                    </h3>
                    <Button size="sm" variant="outline" onClick={() => setShowModuleModal(true)}>
                      + Add Module
                    </Button>
                  </div>

                  {selectedCourse.course_modules.length === 0 ? (
                    <p className="text-sm text-[#C8C4B8] text-center py-8 border border-dashed border-[rgba(201,168,76,0.18)]">
                      No modules yet. Add your first lesson.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {selectedCourse.course_modules
                        .sort((a, b) => a.order_index - b.order_index)
                        .map((mod, i) => (
                          <div
                            key={mod.id}
                            className="flex items-center gap-3 p-3 bg-[#141414] border border-[rgba(201,168,76,0.1)]"
                          >
                            <span className="font-cinzel text-xs text-[#7A6230] w-6">{i + 1}</span>
                            <p className="text-sm text-[#F8F6F0] flex-1">{mod.title}</p>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-12 text-center">
                <p className="text-sm text-[#C8C4B8]">Select a course to view and manage its content</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Create Course Modal */}
      {showCourseModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 px-4">
          <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] w-full max-w-lg p-8">
            <h3 className="font-cinzel text-sm tracking-widest uppercase text-[#C9A84C] mb-6">New Course</h3>
            <div className="space-y-4">
              <Input
                label="Course Title"
                placeholder="e.g., Introduction to Wealth Building"
                value={courseForm.title}
                onChange={e => setCourseForm(p => ({ ...p, title: e.target.value }))}
              />
              <div>
                <label className="block font-cinzel text-xs tracking-widest uppercase text-[#C8C4B8] mb-2">Description</label>
                <textarea
                  className="w-full bg-[#141414] border border-[rgba(201,168,76,0.18)] text-[#F8F6F0] placeholder-[#C8C4B8] px-4 py-3 text-sm font-inter focus:outline-none focus:border-[rgba(201,168,76,0.45)] resize-none"
                  rows={3}
                  value={courseForm.description}
                  onChange={e => setCourseForm(p => ({ ...p, description: e.target.value }))}
                />
              </div>
              <div>
                <label className="block font-cinzel text-xs tracking-widest uppercase text-[#C8C4B8] mb-2">School</label>
                <select
                  className="w-full bg-[#141414] border border-[rgba(201,168,76,0.18)] text-[#F8F6F0] px-4 py-3 text-sm font-inter focus:outline-none focus:border-[rgba(201,168,76,0.45)]"
                  value={courseForm.school_id}
                  onChange={e => setCourseForm(p => ({ ...p, school_id: e.target.value }))}
                >
                  <option value="">Select school...</option>
                  {schools.map(s => <option key={s.id} value={s.id}>{s.emoji} {s.name}</option>)}
                </select>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <Button variant="primary" loading={loading} onClick={handleCreateCourse} className="flex-1">
                Create Course
              </Button>
              <Button variant="outline" onClick={() => setShowCourseModal(false)}>Cancel</Button>
            </div>
          </div>
        </div>
      )}

      {/* Add Module Modal */}
      {showModuleModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 px-4">
          <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] w-full max-w-lg p-8">
            <h3 className="font-cinzel text-sm tracking-widest uppercase text-[#C9A84C] mb-6">Add Module</h3>
            <div className="space-y-4">
              <Input
                label="Module Title"
                placeholder="e.g., Lesson 1: The Mindset of Wealth"
                value={moduleForm.title}
                onChange={e => setModuleForm(p => ({ ...p, title: e.target.value }))}
              />
              <Input
                label="Video URL (optional)"
                placeholder="https://..."
                value={moduleForm.video_url}
                onChange={e => setModuleForm(p => ({ ...p, video_url: e.target.value }))}
              />
              <div>
                <label className="block font-cinzel text-xs tracking-widest uppercase text-[#C8C4B8] mb-2">Description</label>
                <textarea
                  className="w-full bg-[#141414] border border-[rgba(201,168,76,0.18)] text-[#F8F6F0] placeholder-[#C8C4B8] px-4 py-3 text-sm font-inter focus:outline-none focus:border-[rgba(201,168,76,0.45)] resize-none"
                  rows={3}
                  value={moduleForm.description}
                  onChange={e => setModuleForm(p => ({ ...p, description: e.target.value }))}
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <Button variant="primary" loading={loading} onClick={handleAddModule} className="flex-1">
                Add Module
              </Button>
              <Button variant="outline" onClick={() => setShowModuleModal(false)}>Cancel</Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
