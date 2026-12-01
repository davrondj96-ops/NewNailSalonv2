import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchMyUnreadAdminCount, supabase } from './supabase';

/**
 * Число непрочитанных ответов салона. Обновляется при новых сообщениях (Realtime),
 * при смене вкладки сайта и раз в минуту — на случай, если Realtime недоступен.
 */
export function useUnreadChat(currentTab: string): number {
  const { isAuthenticated } = useAuth();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isAuthenticated) {
      setCount(0);
      return;
    }
    let alive = true;
    const refresh = () => fetchMyUnreadAdminCount().then((n) => alive && setCount(n));
    refresh();
    const timer = window.setInterval(refresh, 60_000);
    const channel = supabase
      .channel(`unread-admin-messages-${Math.random().toString(36).slice(2)}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'chat_messages' }, () => refresh())
      .subscribe();
    return () => {
      alive = false;
      window.clearInterval(timer);
      supabase.removeChannel(channel);
    };
  }, [isAuthenticated]);

  // В открытом чате сообщения отмечаются прочитанными — значок сбрасываем
  useEffect(() => {
    if (currentTab === 'chat') setCount(0);
  }, [currentTab]);

  return count;
}
