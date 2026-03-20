'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { getDayName } from '@/lib/utils';

interface Availability {
  id: string;
  teacher_id: string;
  day_of_week: number;
  time_slot: string;
  is_available: boolean;
}

interface Props {
  initialAvailability: Availability[];
  teacherId: string;
}

const DAYS = [0, 1, 2, 3, 4, 5, 6];
const TIME_SLOTS = [
  '08:00', '09:00', '10:00', '11:00', '12:00',
  '13:00', '14:00', '15:00', '16:00', '17:00',
  '18:00', '19:00', '20:00',
];

export function CalendarClient({ initialAvailability, teacherId }: Props) {
  const [availability, setAvailability] = useState<Availability[]>(initialAvailability);

  function isAvailable(day: number, slot: string): boolean {
    return availability.some(a => a.day_of_week === day && a.time_slot === slot && a.is_available);
  }

  async function toggleSlot(day: number, slot: string) {
    const existing = availability.find(a => a.day_of_week === day && a.time_slot === slot);
    const supabase = createClient();

    if (existing) {
      const newVal = !existing.is_available;
      const { data } = await supabase
        .from('teacher_availability')
        .update({ is_available: newVal })
        .eq('id', existing.id)
        .select()
        .single();
      if (data) setAvailability(prev => prev.map(a => a.id === existing.id ? data : a));
    } else {
      const { data } = await supabase
        .from('teacher_availability')
        .insert({ teacher_id: teacherId, day_of_week: day, time_slot: slot, is_available: true })
        .select()
        .single();
      if (data) setAvailability(prev => [...prev, data]);
    }
  }

  const availableCount = availability.filter(a => a.is_available).length;

  return (
    <div>
      <div className="bg-[#181818] border border-[rgba(201,168,76,0.18)] p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <p className="font-cinzel text-xs tracking-widest uppercase text-[#C9A84C]">
            Weekly Schedule
          </p>
          <p className="text-xs text-[#C8C4B8]">
            {availableCount} slots available
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead>
              <tr>
                <th className="w-20 py-2" />
                {DAYS.map(day => (
                  <th key={day} className="font-cinzel text-xs tracking-widest uppercase text-[#C8C4B8] py-2 px-1">
                    {getDayName(day).slice(0, 3)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TIME_SLOTS.map(slot => (
                <tr key={slot}>
                  <td className="py-1 pr-4 text-xs text-[#7A6230] font-mono">{slot}</td>
                  {DAYS.map(day => {
                    const available = isAvailable(day, slot);
                    return (
                      <td key={day} className="py-1 px-1">
                        <button
                          onClick={() => toggleSlot(day, slot)}
                          className={`w-full h-8 transition-colors border ${
                            available
                              ? 'bg-[rgba(109,191,138,0.2)] border-[rgba(109,191,138,0.5)] hover:bg-[rgba(109,191,138,0.3)]'
                              : 'bg-[rgba(201,168,76,0.05)] border-[rgba(201,168,76,0.12)] hover:border-[rgba(201,168,76,0.3)]'
                          }`}
                          title={`${getDayName(day)} ${slot}`}
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center gap-6 mt-4 text-xs text-[#C8C4B8]">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-[rgba(109,191,138,0.2)] border border-[rgba(109,191,138,0.5)]" />
            Available
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-[rgba(201,168,76,0.05)] border border-[rgba(201,168,76,0.12)]" />
            Unavailable
          </div>
        </div>
      </div>

      <p className="text-xs text-[#7A6230]">
        Click any cell to toggle your availability. Students can book sessions during your available slots.
      </p>
    </div>
  );
}
