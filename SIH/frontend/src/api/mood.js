import api from './axios';

// Log a new mood entry
export const logMood = async (moodData) => {
  const response = await api.post('/mood', moodData);
  return response.data;
};

// Get mood history
export const getMoodHistory = async (params = {}) => {
  const response = await api.get('/mood/history', { params });
  return response.data;
};

// Get mood statistics
export const getMoodStats = async () => {
  const response = await api.get('/mood/stats');
  return response.data;
};

// Get mood insights (placeholder for future implementation)
export const getMoodInsights = async () => {
  // This is a placeholder - in a real app, this would call an actual API endpoint
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        averageMood: 3.5,
        moodTrend: 'improving',
        commonTriggers: ['Work', 'Sleep', 'Exercise'],
        // Add more insights as needed
      });
    }, 500);
  });
};
