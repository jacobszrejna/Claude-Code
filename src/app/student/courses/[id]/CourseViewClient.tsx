'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';

interface Material {
  id: string;
  title: string;
  type: string;
  url: string | null;
}

interface Progress {
  id: string;
  completed: boolean;
  completed_at: string | null;
}

interface Module {
  id: string;
  title: string;
  description: string | null;
  video_url: string | null;
  order_index: number;
  duration_seconds: number | null;
  student_progress: Progress[];
  course_materials: Material[];
}

interface Props {
  modules: Module[];
  courseId?: string;
  studentId: string;
}

export function CourseViewClient({ modules, studentId }: Props) {
  const [activeModule, setActiveModule] = useState<Module | null>(modules[0] ?? null);
  const [progress, setProgress] = useState<Record<string, boolean>>(
    Object.fromEntries(
      modules.map(m => [m.id, m.student_progress?.some(p => p.completed) ?? false])
    )
  );

  const completedCount = Object.values(progress).filter(Boolean).length;
  const progressPercent = modules.length > 0
    ? Math.round((completedCount / modules.length) * 100)
    : 0;

  async function markComplete(moduleId: string) {
    const supabase = createClient();
    const current = progress[moduleId];

    if (!current) {
      const { error } = await supabase
        .from('student_progress')
        .upsert({
          student_id: studentId,
          module_id: moduleId,
          completed: true,
          completed_at: new Date().toISOString(),
        });
      if (!error) setProgress(prev => ({ ...prev, [moduleId]: true }));
    } else {
      await supabase
        .from('student_progress')
        .update({ completed: false, completed_at: null })
        .eq('student_id', studentId)
        .eq('module_id', moduleId);
      setProgress(prev => ({ ...prev, [moduleId]: false }));
    }
  }

  if (modules.length === 0) {
    return (
      <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-12 text-center">
        <p className="text-sm text-[#C8C4B8]">No lessons added to this course yet</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Module List */}
      <div className="lg:col-span-1">
        {/* Progress */}
        <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-4 mb-4">
          <div className="flex items-center justify-between text-xs text-[#C8C4B8] mb-2">
            <span className="font-cinzel tracking-wider uppercase">Progress</span>
            <span>{completedCount}/{modules.length} lessons</span>
          </div>
          <div className="h-1.5 bg-[rgba(201,168,76,0.1)]">
            <div
              className="h-full bg-[#C9A84C] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <p className="text-right text-xs text-[#C9A84C] mt-1">{progressPercent}%</p>
        </div>

        <div className="space-y-1">
          {modules.map((mod, i) => (
            <button
              key={mod.id}
              onClick={() => setActiveModule(mod)}
              className={`w-full flex items-start gap-3 p-3 text-left transition-colors border ${
                activeModule?.id === mod.id
                  ? 'border-[#C9A84C] bg-[rgba(201,168,76,0.08)]'
                  : 'border-[rgba(201,168,76,0.1)] bg-[#181818] hover:border-[rgba(201,168,76,0.25)]'
              }`}
            >
              <div className={`w-5 h-5 flex-shrink-0 flex items-center justify-center border mt-0.5 text-xs ${
                progress[mod.id]
                  ? 'bg-[rgba(109,191,138,0.2)] border-[#6DBF8A] text-[#6DBF8A]'
                  : 'border-[rgba(201,168,76,0.3)] text-[#7A6230]'
              }`}>
                {progress[mod.id] ? '✓' : i + 1}
              </div>
              <p className={`text-sm line-clamp-2 ${
                activeModule?.id === mod.id ? 'text-[#F8F6F0]' : 'text-[#C8C4B8]'
              }`}>
                {mod.title}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Module Content */}
      <div className="lg:col-span-2">
        {activeModule && (
          <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-6">
            <div className="flex items-start justify-between gap-4 mb-6">
              <h2 className="font-cinzel text-base tracking-wider uppercase text-[#F8F6F0]">
                {activeModule.title}
              </h2>
              <Button
                size="sm"
                variant={progress[activeModule.id] ? 'outline' : 'primary'}
                onClick={() => markComplete(activeModule.id)}
              >
                {progress[activeModule.id] ? '✓ Completed' : 'Mark Complete'}
              </Button>
            </div>

            {/* Video */}
            {activeModule.video_url && (
              <div className="mb-6 bg-[#0A0A0A] border border-[rgba(201,168,76,0.1)] aspect-video flex items-center justify-center">
                <video
                  src={activeModule.video_url}
                  controls
                  className="w-full h-full"
                />
              </div>
            )}

            {/* Description */}
            {activeModule.description && (
              <p className="text-sm text-[#C8C4B8] mb-6">{activeModule.description}</p>
            )}

            {/* Materials */}
            {activeModule.course_materials && activeModule.course_materials.length > 0 && (
              <div>
                <h3 className="font-cinzel text-xs tracking-widest uppercase text-[#C9A84C] mb-3">
                  Materials
                </h3>
                <div className="space-y-2">
                  {activeModule.course_materials.map(material => (
                    <a
                      key={material.id}
                      href={material.url ?? '#'}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-3 p-3 bg-[#141414] border border-[rgba(201,168,76,0.1)] hover:border-[rgba(201,168,76,0.3)] transition-colors"
                    >
                      <span className="text-sm">
                        {material.type === 'pdf' ? '📄' :
                         material.type === 'video' ? '🎬' :
                         material.type === 'audio' ? '🎧' : '🔗'}
                      </span>
                      <span className="text-sm text-[#F8F6F0]">{material.title}</span>
                      <span className="text-xs text-[#7A6230] ml-auto uppercase">{material.type}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
