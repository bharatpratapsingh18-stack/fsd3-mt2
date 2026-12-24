const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '');
const EVENTS_ENDPOINT = `${API_BASE_URL}/api/events`;

const parseResponse = async (response) => {
  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new Error(data?.message || `Request failed with status ${response.status}`);
  }

  return data;
};

export const getEvents = async (search = '', category = '') => {
  const params = new URLSearchParams();
  if (search.trim()) params.append('search', search.trim());
  if (category && category !== 'All') params.append('category', category);

  const queryString = params.toString();
  const url = queryString ? `${EVENTS_ENDPOINT}?${queryString}` : EVENTS_ENDPOINT;

  const response = await fetch(url);
  return parseResponse(response);
};

export const createEvent = async (eventData) => {
  const response = await fetch(EVENTS_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(eventData),
  });
  return parseResponse(response);
};

export const deleteEvent = async (id) => {
  const response = await fetch(`${EVENTS_ENDPOINT}/${id}`, {
    method: 'DELETE',
  });
  return parseResponse(response);
};
