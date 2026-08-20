function isMaleGender(gender) {
  const value = String(gender || '').toLowerCase();
  return value.includes('муж') || value === 'male' || value === 'm';
}

function scoreVoice(voice, preferMale) {
  const name = `${voice.name} ${voice.lang}`.toLowerCase();
  let score = 0;
  if (voice.lang?.toLowerCase().startsWith('ru')) score += 10;
  if (preferMale) {
    if (/male|муж|yuri|yury|dmitri|dimitri|pavel|alexander|andrei|boris/.test(name)) score += 8;
    if (/female|жен|milena|irina|ksenia|tanya|elena|katya|anna/.test(name)) score -= 6;
  } else {
    if (/female|жен|milena|irina|ksenia|tanya|elena|katya|anna/.test(name)) score += 8;
    if (/male|муж|yuri|yury|dmitri|dimitri|pavel|alexander|andrei|boris/.test(name)) score -= 6;
  }
  return score;
}

export function pickVoice(gender) {
  if (!window.speechSynthesis) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const preferMale = isMaleGender(gender);
  return [...voices].sort((a, b) => scoreVoice(b, preferMale) - scoreVoice(a, preferMale))[0];
}

export function speakText(text, gender) {
  return new Promise((resolve, reject) => {
    if (!window.speechSynthesis || !text?.trim()) {
      resolve();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text.trim());
    utterance.lang = 'ru-RU';
    const voice = pickVoice(gender);
    if (voice) utterance.voice = voice;
    utterance.rate = 1.02;
    utterance.pitch = isMaleGender(gender) ? 0.85 : 1.15;

    utterance.onend = () => resolve();
    utterance.onerror = (event) => {
      if (event.error === 'interrupted' || event.error === 'canceled') {
        resolve();
        return;
      }
      reject(event.error || new Error('TTS error'));
    };

    window.speechSynthesis.speak(utterance);
  });
}

export function stopSpeaking() {
  if (window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}

export function createSpeechRecognizer({ onResult, onError, onEnd }) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    throw new Error('SpeechRecognition не поддерживается в этом браузере');
  }

  const recognition = new SpeechRecognition();
  recognition.lang = 'ru-RU';
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  recognition.onresult = (event) => {
    let interim = '';
    let finalText = '';
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const chunk = event.results[i][0].transcript;
      if (event.results[i].isFinal) finalText += `${chunk} `;
      else interim += chunk;
    }
    onResult?.({
      interim: interim.trim(),
      finalText: finalText.trim(),
    });
  };

  recognition.onerror = (event) => {
    if (event.error === 'aborted' || event.error === 'no-speech') return;
    onError?.(event.error);
  };

  recognition.onend = () => onEnd?.();

  return recognition;
}
