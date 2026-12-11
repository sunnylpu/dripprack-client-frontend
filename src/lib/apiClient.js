const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

let inMemoryAccessToken = null;
let refreshPromise = null;

export function getAccessToken() {
  return inMemoryAccessToken;
}

export function setAccessToken(token) {
  inMemoryAccessToken = token;
}

export function clearAccessToken() {
  inMemoryAccessToken = null;
}

/**
 * Core HTTP request runner with credentials: 'include', in-memory JWT, and auto-refresh
 */
async function request(endpoint, options = {}) {
  const url = endpoint.startsWith('http') ? endpoint : `${BASE_URL}${endpoint}`;

  const headers = {
    'Content-Type': 'application/json',
    'X-App-Client': 'customer',
    ...(options.headers || {})
  };

  if (inMemoryAccessToken && !headers['Authorization']) {
    headers['Authorization'] = `Bearer ${inMemoryAccessToken}`;
  }

  // Abort controller with timeout protection to prevent hanging connections
  const controller = new AbortController();
  const timeoutMs = options.timeout || 12000;
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const fetchOptions = {
    ...options,
    headers,
    credentials: 'include',
    signal: options.signal || controller.signal
  };

  let response;
  try {
    response = await fetch(url, fetchOptions);
  } finally {
    clearTimeout(timeoutId);
  }

  // If 401 Unauthorized and not an auth attempt itself, attempt silent refresh
  if (
    response.status === 401 &&
    !endpoint.includes('/auth/login') &&
    !endpoint.includes('/auth/register') &&
    !endpoint.includes('/auth/refresh')
  ) {
    try {
      if (!refreshPromise) {
        refreshPromise = (async () => {
          const res = await fetch(`${BASE_URL}/auth/refresh`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-App-Client': 'customer'
            },
            credentials: 'include'
          });
          if (!res.ok) {
            clearAccessToken();
            return null;
          }
          const json = await res.json();
          const newToken = json?.data?.accessToken;
          setAccessToken(newToken);
          return newToken;
        })().finally(() => {
          refreshPromise = null;
        });
      }

      const newToken = await refreshPromise;
      if (newToken) {
        headers['Authorization'] = `Bearer ${newToken}`;
        response = await fetch(url, { ...fetchOptions, headers });
      }
    } catch {
      clearAccessToken();
    }
  }

  const contentType = response.headers.get('content-type');
  const isJson = contentType && contentType.includes('application/json');
  const data = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    const error = new Error(data?.error?.message || data?.message || `Request failed with status ${response.status}`);
    error.status = response.status;
    error.code = data?.error?.code;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  config: {
    get: () => request('/config')
  },
  auth: {
    register: (body) => {
      let payload = { ...body };
      if (payload.name && (!payload.firstName || !payload.lastName)) {
        const parts = payload.name.trim().split(/\s+/);
        payload.firstName = parts[0] || 'Customer';
        payload.lastName = parts.slice(1).join(' ') || 'User';
        delete payload.name;
      }
      return request('/auth/register', { method: 'POST', body: JSON.stringify(payload) });
    },
    login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
    firebaseLogin: (body) => request('/auth/customer/firebase', { method: 'POST', body: JSON.stringify(body) }),
    getSession: () => request('/auth/session', { method: 'GET', timeout: 5000 }),
    refresh: () => request('/auth/refresh', { method: 'POST', timeout: 5000 }),
    logout: () => request('/auth/logout', { method: 'POST' }),
    getMe: () => request('/auth/me')
  },
  categories: {
    list: () => request('/categories')
  },
  collections: {
    list: (params = {}) => {
      const q = new URLSearchParams(params).toString();
      return request(`/collections${q ? `?${q}` : ''}`);
    },
    getBySlug: (slug) => request(`/collections/detail/${encodeURIComponent(slug)}`)
  },
  projects: {
    list: () => request('/projects'),
    getBySlug: (slug) => request(`/projects/detail/${encodeURIComponent(slug)}`)
  },
  products: {
    list: async (params = {}) => {
      const cleanParams = {};
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') cleanParams[k] = v;
      });
      if (cleanParams.sortBy && cleanParams.sortOrder) {
        if (!cleanParams.sortBy.includes(':')) {
          cleanParams.sortBy = `${cleanParams.sortBy}:${cleanParams.sortOrder}`;
        }
        delete cleanParams.sortOrder;
      } else if (cleanParams.sortBy && !cleanParams.sortBy.includes(':')) {
        cleanParams.sortBy = `${cleanParams.sortBy}:desc`;
      }
      const q = new URLSearchParams(cleanParams).toString();
      const res = await request(`/products${q ? `?${q}` : ''}`);
      if (res?.data?.products && !res.data.items) {
        res.data.items = res.data.products;
      }
      return res;
    },
    getByIdOrSlug: async (idOrSlug) => {
      const res = await request(`/products/${encodeURIComponent(idOrSlug)}`);
      if (res?.data?.product) {
        return { ...res, data: res.data.product };
      }
      return res;
    }
  },
  cart: {
    get: async () => {
      const res = await request('/cart');
      return { ...res, data: res?.data?.cart || res?.data };
    },
    addItem: async (productId, quantity = 1, selectedSize = 'M') => {
      const res = await request('/cart/items', { method: 'POST', body: JSON.stringify({ productId, quantity, selectedSize }) });
      return { ...res, data: res?.data?.cart || res?.data };
    },
    updateItem: async (productId, quantity) => {
      const res = await request(`/cart/items/${productId}`, { method: 'PATCH', body: JSON.stringify({ quantity }) });
      return { ...res, data: res?.data?.cart || res?.data };
    },
    removeItem: async (productId) => {
      const res = await request(`/cart/items/${productId}`, { method: 'DELETE' });
      return { ...res, data: res?.data?.cart || res?.data };
    },
    clear: async () => {
      const res = await request('/cart', { method: 'DELETE' });
      return { ...res, data: res?.data?.cart || res?.data };
    }
  },
  addresses: {
    list: async () => {
      const res = await request('/addresses');
      return { ...res, data: res?.data?.addresses || res?.data || [] };
    },
    create: async (body) => {
      const res = await request('/addresses', { method: 'POST', body: JSON.stringify(body) });
      return { ...res, data: res?.data?.address || res?.data };
    },
    update: async (id, body) => {
      const res = await request(`/addresses/${id}`, { method: 'PATCH', body: JSON.stringify(body) });
      return { ...res, data: res?.data?.address || res?.data };
    },
    delete: (id) => request(`/addresses/${id}`, { method: 'DELETE' }),
    setDefault: async (id) => {
      const res = await request(`/addresses/${id}/default`, { method: 'PATCH' });
      return { ...res, data: res?.data?.address || res?.data };
    }
  },
  orders: {
    getQuote: (addressId) =>
      request('/orders/quote', {
        method: 'POST',
        body: JSON.stringify({ addressId })
      }),
    create: (payload, idempotencyKey = crypto.randomUUID()) =>
      request('/orders', {
        method: 'POST',
        headers: { 'Idempotency-Key': idempotencyKey },
        body: JSON.stringify(payload)
      }),
    getMyOrders: (params = {}) => {
      const q = new URLSearchParams(params).toString();
      return request(`/orders/my-orders${q ? `?${q}` : ''}`);
    },
    getByReference: (reference) => request(`/orders/my-orders/${encodeURIComponent(reference)}`),
    cancel: (reference, reason) =>
      request(`/orders/my-orders/${encodeURIComponent(reference)}/cancel`, {
        method: 'POST',
        body: JSON.stringify({ reason })
      })
  },
  sections: {
    list: async (params = {}) => {
      const q = new URLSearchParams(params).toString();
      const res = await request(`/sections${q ? `?${q}` : ''}`);
      return { ...res, data: res?.data?.sections || res?.data || [] };
    },
    getByKey: async (key) => {
      const res = await request(`/sections/key/${encodeURIComponent(key)}`);
      return { ...res, data: res?.data?.section || res?.data };
    }
  },
  payments: {
    createIntent: async (orderReference) => {
      const res = await request('/payments/create-intent', {
        method: 'POST',
        body: JSON.stringify({ orderReference })
      });
      return { ...res, data: res?.data };
    }
  },
  newsletter: {
    subscribe: (payload) =>
      request('/newsletter/subscribe', {
        method: 'POST',
        body: JSON.stringify(payload)
      })
  }
};
