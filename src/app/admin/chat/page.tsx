import { createClient } from '@/lib/supabase/server';
import { AdminChatClient } from './AdminChatClient';

export default async function AdminChatPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from('users')
    .select('*')
    .eq('id', user!.id)
    .single();

  const { data: servers } = await supabase
    .from('chat_servers')
    .select('*, chat_channels(id, name, description, group_name, order_index, server_id)')
    .order('created_at');

  return (
    <AdminChatClient servers={servers ?? []} currentUser={profile!} />
  );
}
