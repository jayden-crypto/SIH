import api from './axios';

// Get all posts
export const getPosts = async () => {
  const response = await api.get('/posts');
  return response.data;
};

// Create a new post
export const createPost = async (postData) => {
  const response = await api.post('/posts', postData);
  return response.data;
};

// Like a post
export const likePost = async (postId) => {
  const response = await api.post(`/posts/${postId}/like`);
  return response.data;
};

// Unlike a post
export const unlikePost = async (postId) => {
  const response = await api.delete(`/posts/${postId}/like`);
  return response.data;
};

// Report a post
export const reportPost = async (postId) => {
  const response = await api.post(`/posts/${postId}/report`);
  return response.data;
};

// Add a comment to a post
export const addComment = async (postId, comment) => {
  const response = await api.post(`/posts/${postId}/comments`, { comment });
  return response.data;
};

// Delete a post (only for post owner or admin)
export const deletePost = async (postId) => {
  const response = await api.delete(`/posts/${postId}`);
  return response.data;
};
