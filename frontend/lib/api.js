// Central API helper — all calls to Express backend go through here
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

// Get token from localStorage (client-side only)
export const getToken = () => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
};

// Save token after login/register
export const setToken = (token) => localStorage.setItem('token', token);

// Remove token on logout
export const removeToken = () => localStorage.removeItem('token');

// Base fetch with auth header
async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = { ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}

// ── AUTH ──────────────────────────────────────────────────────────────────────
export const authAPI = {
  register:      (body)   => apiFetch('/api/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login:         (body)   => apiFetch('/api/auth/login',    { method: 'POST', body: JSON.stringify(body) }),
  getMe:         ()       => apiFetch('/api/auth/me'),
  updateAvatar:  (avatar) => apiFetch('/api/auth/avatar',   { method: 'PUT',  body: JSON.stringify({ avatar }) }),
  updateProfile: (bio)    => apiFetch('/api/auth/profile',  { method: 'PUT',  body: JSON.stringify({ bio }) }),
};

// ── POSTS ─────────────────────────────────────────────────────────────────────
export const postsAPI = {
  getAll:    (params = '') => apiFetch(`/api/posts${params}`),
  getBySlug: (slug)        => apiFetch(`/api/posts/${slug}`),
  getMy:     ()            => apiFetch('/api/posts/my'),
  create:    (formData)    => apiFetch('/api/posts', { method: 'POST', body: formData }),
  update:    (id, formData)=> apiFetch(`/api/posts/${id}`, { method: 'PUT', body: formData }),
  delete:    (id)          => apiFetch(`/api/posts/${id}`, { method: 'DELETE' }),
};

// ── ADMIN ─────────────────────────────────────────────────────────────────────
export const adminAPI = {
  getAllPosts:  ()         => apiFetch('/api/admin/posts'),
  getAllUsers:  ()         => apiFetch('/api/admin/users'),
  deletePost:  (id)       => apiFetch(`/api/admin/posts/${id}`,     { method: 'DELETE' }),
  changeRole:  (id, role) => apiFetch(`/api/admin/users/${id}/role`, { method: 'PUT', body: JSON.stringify({ role }) }),
  deleteUser:  (id)       => apiFetch(`/api/admin/users/${id}`,     { method: 'DELETE' }),
};

// ── HELPERS ───────────────────────────────────────────────────────────────────
export const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

export const CATEGORIES = [
  { value: 'all', label: 'All' },
  { value: 'technology', label: 'Technology' },
  { value: 'lifestyle', label: 'Lifestyle' },
  { value: 'travel', label: 'Travel' },
  { value: 'food', label: 'Food' },
  { value: 'health', label: 'Health' },
  { value: 'business', label: 'Business' },
  { value: 'education', label: 'Education' },
  { value: 'entertainment', label: 'Entertainment' },
  { value: 'other', label: 'Other' },
];
