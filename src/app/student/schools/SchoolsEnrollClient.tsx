'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface School {
  id: string;
  name: string;
  description: string | null;
  emoji: string | null;
  courses: Array<{ id: string; status: string }>;
}

interface Props {
  schools: School[];
  enrolledIds: string[];
  studentId: string;
}

export function SchoolsEnrollClient({ schools, enrolledIds, studentId }: Props) {
  const [enrolled, setEnrolled] = useState<Set<string>>(new Set(enrolledIds));
  const [loading, setLoading] = useState<string | null>(null);

  async function toggleEnroll(schoolId: string) {
    setLoading(schoolId);
    const supabase = createClient();

    if (enrolled.has(schoolId)) {
      await supabase
        .from('school_enrollments')
        .delete()
        .eq('school_id', schoolId)
        .eq('student_id', studentId);
      setEnrolled(prev => { const s = new Set(prev); s.delete(schoolId); return s; });
    } else {
      await supabase
        .from('school_enrollments')
        .insert({ school_id: schoolId, student_id: studentId });
      setEnrolled(prev => { const s = new Set(Array.from(prev)); s.add(schoolId); return s; });
    }
    setLoading(null);
  }

  if (schools.length === 0) {
    return (
      <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-12 text-center">
        <p className="font-cinzel text-[#C9A84C] text-sm tracking-widest uppercase mb-3">No Schools Available</p>
        <p className="text-sm text-[#C8C4B8]">Schools will appear here once the admin publishes them</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {schools.map(school => {
        const isEnrolled = enrolled.has(school.id);
        const publishedCourses = school.courses?.filter(c => c.status === 'published').length ?? 0;

        return (
          <div
            key={school.id}
            className={`bg-[#181818] border p-6 transition-colors ${
              isEnrolled
                ? 'border-[rgba(201,168,76,0.45)]'
                : 'border-[rgba(201,168,76,0.18)] hover:border-[rgba(201,168,76,0.3)]'
            }`}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{school.emoji}</span>
                <div>
                  <h3 className="font-cinzel text-sm tracking-wider uppercase text-[#F8F6F0]">
                    {school.name}
                  </h3>
                  <p className="text-xs text-[#7A6230] mt-0.5">{publishedCourses} courses</p>
                </div>
              </div>
              {isEnrolled && <Badge variant="success">Enrolled</Badge>}
            </div>

            {school.description && (
              <p className="text-xs text-[#C8C4B8] mb-4 line-clamp-3">{school.description}</p>
            )}

            <Button
              size="sm"
              variant={isEnrolled ? 'outline' : 'primary'}
              loading={loading === school.id}
              onClick={() => toggleEnroll(school.id)}
              className="w-full"
            >
              {isEnrolled ? 'Unenroll' : 'Enroll Now'}
            </Button>
          </div>
        );
      })}
    </div>
  );
}
