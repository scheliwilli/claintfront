import { apiRequest } from './client';

function pick(obj, ...keys) {
  for (const key of keys) {
    if (obj?.[key] !== undefined && obj?.[key] !== null) return obj[key];
  }
  return undefined;
}

export function normalizeDialog(raw = {}) {
  return {
    dialogId: Number(pick(raw, 'DialogId', 'dialog_id', 'dialogId') ?? 0),
    clientName: pick(raw, 'ClientName', 'client_name', 'clientName') || '',
    clientAge: String(pick(raw, 'ClientAge', 'client_age', 'clientAge') ?? ''),
    clientGender: pick(raw, 'ClientGender', 'client_gender', 'clientGender') || '',
    checklistPercentage: Number(
      pick(raw, 'ChecklistPercentage', 'checklist_percentage', 'checklistPercentage') ?? 0
    ),
    summary: pick(raw, 'Summary', 'summary') || '',
    mistakes: pick(raw, 'Mistakes', 'mistakes') || '',
    strengths: pick(raw, 'Strengths', 'strengths') || '',
    advices: pick(raw, 'Advices', 'advices') || '',
  };
}

export function normalizeChunk(raw = {}) {
  return {
    content: pick(raw, 'Content', 'content') || '',
    isFinal: Boolean(pick(raw, 'IsFinal', 'isFinal', 'is_final')),
    chunkIndex: Number(pick(raw, 'ChunkIndex', 'chunkIndex', 'chunk_index') ?? 0),
    fullMessageContent:
      pick(raw, 'FullMessageContent', 'fullMessageContent', 'full_message_content') || '',
  };
}

export async function createDialog({ warmthLevel, politenessLevel }) {
  const data = await apiRequest('/api/dialogs', {
    method: 'POST',
    body: JSON.stringify({
      warmth_level: warmthLevel,
      politeness_level: politenessLevel,
    }),
  });

  return {
    dialogId: Number(data.dialog_id),
    clientName: data.client_name || '',
    clientGender: data.client_gender || '',
  };
}

export async function finishDialog(dialogId) {
  const data = await apiRequest('/api/dialogs/finish', {
    method: 'POST',
    body: JSON.stringify({ dialog_id: Number(dialogId) }),
  });
  return normalizeDialog(data.result || data);
}

export async function getUserDialogs() {
  const data = await apiRequest('/api/user-dialogs');
  const list = data.dialogs || [];
  return list.map(normalizeDialog);
}
