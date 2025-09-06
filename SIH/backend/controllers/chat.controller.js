import { generateResponse } from '../services/llm.js';

// @desc    Send a message to the AI chat
// @route   POST /api/chat
// @access  Private
export const sendMessage = async (req, res) => {
  try {
    const { message } = req.body;
    
    if (!message || message.trim() === '') {
      return res.status(400).json({ message: 'Message is required' });
    }

    // Generate response using the LLM service
    const response = await generateResponse(message);
    
    // TODO: Save chat history to database
    
    res.json({
      reply: response,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ 
      message: 'Error processing your message',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get chat history
// @route   GET /api/chat/history
// @access  Private
export const getChatHistory = async (req, res) => {
  try {
    // TODO: Implement actual chat history retrieval from database
    const history = [
      {
        id: 1,
        message: 'Hello! How can I help you today?',
        sender: 'ai',
        timestamp: new Date(Date.now() - 60000).toISOString(),
      },
      {
        id: 2,
        message: 'I\'m feeling a bit overwhelmed with my studies.',
        sender: 'user',
        timestamp: new Date().toISOString(),
      },
    ];
    
    res.json(history);
  } catch (error) {
    console.error('Error fetching chat history:', error);
    res.status(500).json({ message: 'Error fetching chat history' });
  }
};
