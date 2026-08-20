import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { finishDialog } from '../api/dialogs';
import GradientButton from '../components/GradientButton';
import Header from '../components/Header';
import PhoneFrame from '../components/PhoneFrame';
import { useDialogSocket } from '../hooks/useDialogSocket';
import { createSpeechRecognizer, speakText, stopSpeaking } from '../utils/speech';
import './CallPage.css';

const SILENCE_MS = 1400;

export default function CallPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const dialog = location.state;

  const [messages, setMessages] = useState([]);
  const [status, setStatus] = useState('Подключение…');
  const [listening, setListening] = useState(false);
  const [clientSpeaking, setClientSpeaking] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [error, setError] = useState('');
  const [interim, setInterim] = useState('');
  const [canSpeak, setCanSpeak] = useState(false);

  const chatRef = useRef(null);
  const turnRef = useRef('user'); // user | client
  const bufferRef = useRef('');
  const clientBufferRef = useRef('');
  const silenceTimerRef = useRef(null);
  const recognitionRef = useRef(null);
  const wantListenRef = useRef(false);
  const currentClientIdRef = useRef(null);
  const spokeChunkRef = useRef(false);
  const ttsQueueRef = useRef(Promise.resolve());
  const finishingRef = useRef(false);

  const setTurn = (turn) => {
    turnRef.current = turn;
    setCanSpeak(turn === 'user');
  };

  const dialogId = dialog?.dialogId;
  const clientName = dialog?.clientName || 'Клиент';
  const clientGender = dialog?.clientGender || '';

  useEffect(() => {
    if (!dialogId) {
      navigate('/create-dialog', { replace: true });
    }
  }, [dialogId, navigate]);

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages, interim]);

  const stopListening = useCallback(() => {
    wantListenRef.current = false;
    setListening(false);
    try {
      recognitionRef.current?.stop();
    } catch {
      /* ignore */
    }
  }, []);

  const flushUserUtterance = useCallback(
    (sendText) => {
      const text = bufferRef.current.trim();
      bufferRef.current = '';
      setInterim('');
      if (!text || turnRef.current !== 'user') return;

      turnRef.current = 'client';
      setCanSpeak(false);
      stopListening();
      setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text }]);
      setStatus('Клиент отвечает…');

      try {
        sendText(text);
      } catch (err) {
        setError(err.message);
        setTurn('user');
        setStatus('Ошибка отправки');
      }
    },
    [stopListening]
  );

  const startListening = useCallback(
    (sendText) => {
      if (finishingRef.current || turnRef.current !== 'user') return;

      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        setError('Для живого диалога нужен Chrome/Edge с поддержкой Speech Recognition');
        setStatus('Говорите недоступно — введите текст вручную ниже');
        return;
      }

      wantListenRef.current = true;

      if (!recognitionRef.current) {
        try {
          recognitionRef.current = createSpeechRecognizer({
            onResult: ({ interim: nextInterim, finalText }) => {
              if (turnRef.current !== 'user') return;

              if (finalText) {
                bufferRef.current = `${bufferRef.current} ${finalText}`.trim();
              }
              setInterim(nextInterim || bufferRef.current);

              if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
              if (bufferRef.current.trim()) {
                silenceTimerRef.current = setTimeout(() => {
                  flushUserUtterance(sendText);
                }, SILENCE_MS);
              }
            },
            onError: (err) => {
              if (err === 'not-allowed') {
                setError('Разрешите доступ к микрофону');
              }
            },
            onEnd: () => {
              setListening(false);
              if (wantListenRef.current && turnRef.current === 'user' && !finishingRef.current) {
                try {
                  recognitionRef.current?.start();
                  setListening(true);
                } catch {
                  /* ignore restart races */
                }
              }
            },
          });
        } catch (err) {
          setError(err.message);
          return;
        }
      }

      try {
        recognitionRef.current.start();
        setListening(true);
        setStatus('Говорите…');
      } catch {
        /* already started */
        setListening(true);
        setStatus('Говорите…');
      }
    },
    [flushUserUtterance]
  );

  const enqueueSpeak = useCallback(
    (text) => {
      if (!text?.trim()) return;
      ttsQueueRef.current = ttsQueueRef.current
        .then(async () => {
          setClientSpeaking(true);
          await speakText(text, clientGender);
        })
        .catch(() => {
          /* continue queue */
        });
    },
    [clientGender]
  );

  const handleChunk = useCallback(
    (chunk) => {
      if (!chunk) return;

      if (chunk.content) {
        // accumulate incoming content into client buffer
        clientBufferRef.current = `${clientBufferRef.current}${chunk.content}`;

        // update UI message with accumulated buffer
        setMessages((prev) => {
          const id = currentClientIdRef.current;
          if (!id) {
            const newId = `c-${Date.now()}`;
            currentClientIdRef.current = newId;
            return [...prev, { id: newId, role: 'client', text: clientBufferRef.current }];
          }
          return prev.map((msg) => (msg.id === id ? { ...msg, text: clientBufferRef.current } : msg));
        });

        // extract complete sentences and enqueue them for TTS
        // sentences end with '.', '!' or '?'
        const sentenceRegex = /([\s\S]*?[.!?])\s*/g;
        let match;
        let lastIndex = 0;
        const text = clientBufferRef.current;
        while ((match = sentenceRegex.exec(text))) {
          const sentence = match[1].trim();
          if (sentence) {
            enqueueSpeak(sentence);
          }
          lastIndex = sentenceRegex.lastIndex;
        }

        // keep the remainder (partial sentence) in buffer
        clientBufferRef.current = text.slice(lastIndex);
      }

      if (chunk.isFinal) {
        const full = chunk.fullMessageContent?.trim();

        // if server provided full content, use it to replace message; otherwise use accumulated buffer
        const finalText = full || `${clientBufferRef.current}`.trim();

        if (finalText) {
          // if there's any remaining partial text (no terminator), speak it now
          if (clientBufferRef.current.trim()) {
            enqueueSpeak(clientBufferRef.current.trim());
          }

          setMessages((prev) => {
            const id = currentClientIdRef.current;
            if (!id) {
              return [...prev, { id: `c-${Date.now()}`, role: 'client', text: finalText }];
            }
            return prev.map((msg) => (msg.id === id ? { ...msg, text: finalText } : msg));
          });
        }

        // reset client buffer and id after TTS queue finishes
        clientBufferRef.current = '';
        currentClientIdRef.current = null;
        ttsQueueRef.current = ttsQueueRef.current.finally(() => {
          setClientSpeaking(false);
          if (!finishingRef.current) {
            setTurn('user');
            setStatus('Ваш ход — говорите');
            startListening(sendTextRef.current);
          }
        });
      }
    },
    [enqueueSpeak, startListening]
  );

  const sendTextRef = useRef(null);

  const { sendText, close } = useDialogSocket({
    dialogId,
    enabled: Boolean(dialogId),
    onChunk: handleChunk,
    onOpen: () => {
      setStatus('Соединение установлено — начинайте говорить');
      setTurn('user');
      startListening(sendTextRef.current);
    },
    onClose: () => {
      if (!finishingRef.current) setStatus('Соединение закрыто');
    },
    onError: (err) => setError(err.message || 'Ошибка сокета'),
  });

  sendTextRef.current = sendText;

  useEffect(() => {
    const warmVoices = () => window.speechSynthesis?.getVoices();
    warmVoices();
    window.speechSynthesis?.addEventListener?.('voiceschanged', warmVoices);
    return () => {
      window.speechSynthesis?.removeEventListener?.('voiceschanged', warmVoices);
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      wantListenRef.current = false;
      try {
        recognitionRef.current?.abort();
      } catch {
        /* ignore */
      }
      stopSpeaking();
    };
  }, []);

  const handleHangup = async () => {
    if (finishingRef.current || finishing) return;
    finishingRef.current = true;
    setFinishing(true);
    setStatus('Завершаем звонок…');
    stopListening();
    stopSpeaking();
    close();

    try {
      const report = await finishDialog(dialogId);
      navigate(`/report/${dialogId}`, { state: { report }, replace: true });
    } catch (err) {
      finishingRef.current = false;
      setFinishing(false);
      setError(err.message || 'Не удалось завершить диалог');
      setStatus('Не удалось получить отчёт');
    }
  };

  const handleManualSend = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = String(form.get('text') || '').trim();
    if (!text || turnRef.current !== 'user') return;
    bufferRef.current = text;
    event.currentTarget.reset();
    flushUserUtterance(sendText);
  };

  if (!dialogId) return null;

  return (
    <div className="app-shell">
      <Header active="dialogs" />
      <div className="page call-page">
        <div className="call-page__toolbar">
          <div className="call-page__status">
            <span className={`call-page__dot ${listening ? 'is-live' : ''} ${clientSpeaking ? 'is-talk' : ''}`} />
            {status}
          </div>
          <GradientButton variant="ghost" disabled={finishing} onClick={handleHangup}>
            Отчет
          </GradientButton>
        </div>

        <div className="call-page__stage">
          <PhoneFrame
            clientName={clientName}
            onHangup={handleHangup}
            speaking={clientSpeaking}
          />

          <section className="chat-panel">
            <h2 className="chat-panel__title">Диалог с клиентом</h2>
            <div className="chat-panel__messages" ref={chatRef}>
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`chat-bubble chat-bubble--${msg.role}`}
                >
                  {msg.text}
                </div>
              ))}
              {interim && canSpeak && (
                <div className="chat-bubble chat-bubble--user chat-bubble--interim">
                  {interim}
                </div>
              )}
            </div>

            <form className="chat-panel__fallback" onSubmit={handleManualSend}>
              <input
                name="text"
                className="chat-panel__input"
                placeholder="Если микрофон недоступен — введите реплику"
                disabled={finishing || !canSpeak}
              />
              <button type="submit" className="chat-panel__send" disabled={finishing || !canSpeak}>
                Отправить
              </button>
            </form>
          </section>
        </div>

        {error && <p className="error-text">{error}</p>}
      </div>
    </div>
  );
}
