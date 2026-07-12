import { useEffect, useRef, useCallback } from 'react';

export function useStoriesWebSocket(onUpdate) {
  const wsRef = useRef(null);
  const reconnectTimerRef = useRef(null);
  const reconnectAttemptsRef = useRef(0);
  const intentionalCloseRef = useRef(false);

  const connect = useCallback(() => {
    const token = localStorage.getItem('access_token');
    if (!token) return;
    intentionalCloseRef.current = false;
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${protocol}//${window.location.host}/ws/stories/?token=${token}`);
    wsRef.current = ws;

    ws.onopen = () => {
      reconnectAttemptsRef.current = 0;
      console.log('[stories-ws] connected');
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'story_update' && onUpdate) onUpdate(data.story);
      } catch {
        /* ignore malformed messages */
      }
    };

    ws.onclose = () => {
      console.log('[stories-ws] disconnected');
      if (!intentionalCloseRef.current) {
        reconnectAttemptsRef.current += 1;
        const delay = Math.min(1000 * 2 ** reconnectAttemptsRef.current, 30000);
        reconnectTimerRef.current = setTimeout(connect, delay);
      }
    };

    ws.onerror = (err) => {
      console.warn('[stories-ws] error', err);
      ws.close();
    };
  }, [onUpdate]);

  useEffect(() => {
    connect();
    return () => {
      intentionalCloseRef.current = true;
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
      if (wsRef.current) wsRef.current.close();
    };
  }, [connect]);

  return {};
}
