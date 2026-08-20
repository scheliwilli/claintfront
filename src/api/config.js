const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

export function getApiUrl() {
  return API_URL.replace(/\/$/, '');
}

export function getWsUrl(dialogId) {
  const base = getApiUrl().replace(/^http/, 'ws');
  return `${base}/ws/dialog/${dialogId}`;
}
