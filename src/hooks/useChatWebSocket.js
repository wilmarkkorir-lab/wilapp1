import { useEffect, useRef, useCallback } from 'react';

export function useChatWebSocket(conversationId, options = {}) {
  const wsRef = useRef(null);
  const reconnectTimerRef = useRef(null);
  const reconnectAttemptsRef = useRef(0);
  const intentionalCloseRef = useRef(false);
  const { onMessage, onTypingStart, onTypingStop, onReadReceipt } = options;

  const connect = useCallback(() => {
    if (!conversationId) return;
    const token = localStorage.getItem('access_token');
    if (!token) return;

    intentionalCloseRef.current = false;
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${protocol}//${window.location.host}/ws/chat/${conversationId}/?token=${token}`);
    wsRef.current = ws;

    ws.onopen = () => {
      reconnectAttemptsRef.current = 0;
    };

    ws.onmessage = (event) => {
      let data;
      try {
        data = JSON.parse(event.data);
      } catch {
        return;
      }

      if (data.type === 'chat_message' && onMessage) {
        onMessage(data.message);
      } else if (data.type === 'typing_start' && onTypingStart) {
        onTypingStart(data);
      } else if (data.type === 'typing_stop' && onTypingStop) {
        onTypingStop(data);
      } else if (data.type === 'read_receipt' && onReadReceipt) {
        onReadReceipt(data);
      }
    };

    ws.onclose = () => {
      if (!intentionalCloseRef.current && conversationId) {
        reconnectAttemptsRef.current += 1;
        const delay = Math.min(1000 * 2 ** reconnectAttemptsRef.current, 30000);
        reconnectTimerRef.current = setTimeout(() => {
          if (!intentionalCloseRef.current) {
            connect();
          }
        }, delay);
      }
    };

    ws.onerror = () => {
      ws.close();
    };
  }, [conversationId, onMessage, onTypingStart, onTypingStop, onReadReceipt]);

  useEffect(() => {
    connect();
    return () => {
      intentionalCloseRef.current = true;
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [connect]);

  const send = useCallback((payload) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(payload));
    }
  }, []);

  return { send };
}
