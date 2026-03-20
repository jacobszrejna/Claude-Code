import { createClient } from '@/lib/supabase/server';
import { ChatClient } from './ChatClient';

export default async function ChatPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Get user profile
  const { data: profile } = await supabase
    .from('users')
    .select('*')
    .eq('id', user!.id)
    .single();

  // Get all servers (global + enrolled schools)
  const { data: enrollments } = await supabase
    .from('school_enrollments')
    .select('school_id')
    .eq('student_id', user!.id);

  const enrolledSchoolIds = enrollments?.map(e => e.school_id) ?? [];

  const { data: servers } = await supabase
    .from('chat_servers')
    .select(`
      *,
      chat_channels(
        id, name, description, group_name, order_index,
        server_id
      )
    `)
    .or(
      `type.eq.global,school_id.in.(${enrolledSchoolIds.length > 0 ? enrolledSchoolIds.join(',') : 'null'})`
    )
    .order('created_at');

  return (
    <ChatClient servers={servers ?? []} currentUser={profile!} />
  );
}
