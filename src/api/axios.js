import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

export const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refresh = localStorage.getItem('refresh_token');
        const res = await axios.post(`${API_URL}/auth/jwt/refresh/`, {
          refresh,
        });
        localStorage.setItem('access_token', res.data.access);
        originalRequest.headers.Authorization = `Bearer ${res.data.access}`;
        return api(originalRequest);
      } catch {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: (credentials) => api.post('/users/auth/jwt/create/', credentials),
  register: (data) => api.post('/users/auth/users/', data),
  refresh: (refresh) => api.post('/users/auth/jwt/refresh/', { refresh }),
  me: () => api.get('/users/auth/users/me/'),
};

export const usersApi = {
  getUsers: () => api.get('/users/users/'),
  getUser: (id) => api.get(`/users/users/${id}/`),
  updateProfile: (id, data) => api.patch(`/users/users/${id}/`, data),
  follow: (id) => api.post(`/users/users/${id}/follow/`),
  getFollowers: (id) => api.get(`/users/users/${id}/followers/`),
  getFollowing: (id) => api.get(`/users/users/${id}/following/`),
  search: (query) => api.get(`/users/users/search/?q=${query}`),
};

export const postsApi = {
  getPosts: () => api.get('/posts/posts/'),
  getPost: (id) => api.get(`/posts/posts/${id}/`),
  createPost: (data) => api.post('/posts/posts/', data),
  react: (id, reactionType) => api.post(`/posts/posts/${id}/react/`, { reaction_type: reactionType }),
  getReactions: (id) => api.get(`/posts/posts/${id}/reactions/`),
  getComments: (postId) => api.get(`/posts/posts/${postId}/comments/`),
  createComment: (postId, data) => api.post('/posts/comments/', { ...data, post: postId }),
  addPoll: (postId, data) => api.post(`/posts/posts/${postId}/add_poll/`, data),
  vote: (postId, optionId) => api.post(`/posts/posts/${postId}/vote/`, { option_id: optionId }),
};

export const storiesApi = {
  getStories: () => api.get('/posts/stories/'),
  createStory: (data) => api.post('/posts/stories/', data),
  viewStory: (id) => api.post(`/posts/stories/${id}/view/`),
  myStories: () => api.get('/posts/stories/my_stories/'),
};

export const memoriesApi = {
  getMemories: () => api.get('/posts/memories/'),
};

export const friendshipsApi = {
  sendRequest: (userId) => api.post('/friendships/friendships/', { to_user: userId }),
  accept: (id) => api.post(`/friendships/friendships/${id}/accept/`),
  reject: (id) => api.post(`/friendships/friendships/${id}/reject/`),
  getFriends: () => api.get('/friendships/friendships/friends/'),
};

export const groupsApi = {
  getGroups: () => api.get('/groups/groups/'),
  getGroup: (id) => api.get(`/groups/groups/${id}/`),
  createGroup: (data) => api.post('/groups/groups/', data),
  joinGroup: (id) => api.post(`/groups/groups/${id}/join/`),
  leaveGroup: (id) => api.post(`/groups/groups/${id}/leave/`),
  myGroups: () => api.get('/groups/groups/my_groups/'),
  getGroupPosts: (groupId) => api.get(`/groups/group-posts/?group_id=${groupId}`),
  createGroupPost: (groupId, data) => api.post('/groups/group-posts/', { ...data, group: groupId }),
  getGroupEvents: (groupId) => api.get(`/groups/group-events/?group_id=${groupId}`),
  createGroupEvent: (groupId, data) => api.post('/groups/group-events/', { ...data, group: groupId }),
  attendGroupEvent: (id, status) => api.post(`/groups/group-events/${id}/attend/`, { status }),
};

export const pagesApi = {
  getPages: () => api.get('/pages/pages/'),
  getPage: (id) => api.get(`/pages/pages/${id}/`),
  createPage: (data) => api.post('/pages/pages/', data),
  followPage: (id) => api.post(`/pages/pages/${id}/follow/`),
  unfollowPage: (id) => api.post(`/pages/pages/${id}/unfollow/`),
  myPages: () => api.get('/pages/pages/my_pages/'),
  getPagePosts: (pageId) => api.get(`/pages/page-posts/?page_id=${pageId}`),
  createPagePost: (pageId, data) => api.post('/pages/page-posts/', { ...data, page: pageId }),
  getPageReviews: (pageId) => api.get(`/pages/page-reviews/?page_id=${pageId}`),
  createPageReview: (pageId, data) => api.post('/pages/page-reviews/', { ...data, page: pageId }),
};

export const eventsApi = {
  getEvents: () => api.get('/events/events/'),
  getEvent: (id) => api.get(`/events/events/${id}/`),
  createEvent: (data) => api.post('/events/events/', data),
  attendEvent: (id) => api.post(`/events/events/${id}/attend/`),
  declineEvent: (id) => api.post(`/events/events/${id}/decline/`),
  maybeEvent: (id) => api.post(`/events/events/${id}/maybe/`),
  myEvents: () => api.get('/events/events/my_events/'),
  upcomingEvents: () => api.get('/events/events/upcoming/'),
  getEventPosts: (eventId) => api.get(`/events/event-posts/?event_id=${eventId}`),
  createEventPost: (eventId, data) => api.post('/events/event-posts/', { ...data, event: eventId }),
};

export const marketplaceApi = {
  getCategories: () => api.get('/marketplace/categories/'),
  getListings: (params) => api.get('/marketplace/listings/', { params }),
  getListing: (id) => api.get(`/marketplace/listings/${id}/`),
  createListing: (data) => api.post('/marketplace/listings/', data),
  myListings: () => api.get('/marketplace/listings/my_listings/'),
  markSold: (id) => api.post(`/marketplace/listings/${id}/mark_sold/`),
  messageSeller: (id, data) => api.post(`/marketplace/listings/${id}/message/`, data),
  getListingMessages: (listingId) => api.get(`/marketplace/messages/?listing_id=${listingId}`),
  getListingReviews: (listingId) => api.get(`/marketplace/reviews/?listing_id=${listingId}`),
  createListingReview: (listingId, data) => api.post('/marketplace/reviews/', { ...data, listing: listingId }),
};

export const chatsApi = {
  getConversations: () => api.get('/chats/conversations/'),
  startConversation: (userId) => api.post('/chats/conversations/start/', { user_id: userId }),
  getMessages: (conversationId) => api.get(`/chats/messages/?conversation_id=${conversationId}`),
  sendMessage: (data) => api.post('/chats/messages/', data),
};

export const notificationsApi = {
  getNotifications: () => api.get('/notifications/notifications/'),
  markRead: (id) => api.post(`/notifications/notifications/${id}/mark_read/`),
  markAllRead: () => api.post('/notifications/notifications/mark_all_read/'),
};

export const newsApi = {
  getNews: (params) => api.get('/news/', { params: params || {} }),
};

export const searchApi = {
  globalSearch: (q) => api.get('/search/', { params: { q } }),
};
