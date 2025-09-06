import api from './axios';

// Send a message to the AI chat
export const sendMessage = async (message) => {
  const response = await api.post('/chat', { message });
  return response.data;
};

// Get chat history
export const getChatHistory = async () => {
  const response = await api.get('/chat/history');
  return response.data;
};

// Clear chat history
export const clearChatHistory = async () => {
  // This is a client-side implementation
  // In a real app, you would call an API endpoint to clear the history
  return Promise.resolve({ success: true });
};
