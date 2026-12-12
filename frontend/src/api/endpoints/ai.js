import { apiRequest } from '../client.js';

export function listChatConversations() {
  return apiRequest('/ai/conversations');
}

export function createChatConversation(title = 'Clearance Assistant') {
  return apiRequest('/ai/conversations', { method: 'POST', body: { title } });
}

export function listChatMessages(conversationId) {
  return apiRequest(`/ai/conversations/${conversationId}/messages`);
}

export function sendChatMessage(conversationId, content) {
  return apiRequest(`/ai/conversations/${conversationId}/messages`, {
    method: 'POST',
    body: { content },
  });
}

export function archiveChatConversation(conversationId) {
  return apiRequest(`/ai/conversations/${conversationId}/archive`, { method: 'POST' });
}
