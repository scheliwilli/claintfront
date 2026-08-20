import { useEffect, useRef } from 'react';
import { getWsUrl } from '../api/config';
import { normalizeChunk } from '../api/dialogs';

export function useDialogSocket({ dialogId, enabled, onChunk, onOpen, onClose, onError }) {
  const socketRef = useRef(null);
  const handlersRef = useRef({ onChunk, onOpen, onClose, onError });

  useEffect(() => {
    handlersRef.current = { onChunk, onOpen, onClose, onError };
  }, [onChunk, onOpen, onClose, onError]);

  useEffect(() => {
    if (!enabled || !dialogId) return undefined;

    const ws = new WebSocket(getWsUrl(dialogId));
    socketRef.current = ws;

    ws.onopen = () => handlersRef.current.onOpen?.();
    ws.onclose = () => handlersRef.current.onClose?.();
    ws.onerror = () => handlersRef.current.onError?.(new Error('Ошибка WebSocket'));
    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        handlersRef.current.onChunk?.(normalizeChunk(data));
      } catch (error) {
        handlersRef.current.onError?.(error);
      }
    };

    return () => {
      if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
        ws.close();
      }
      socketRef.current = null;
    };
  }, [dialogId, enabled]);

  const sendText = (text) => {
    const ws = socketRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      throw new Error('Соединение ещё не установлено');
    }
    ws.send(text);
  };

  const close = () => {
    const ws = socketRef.current;
    if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
      ws.close();
    }
  };

  return { sendText, close, socketRef };
}
