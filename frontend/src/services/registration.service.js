const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '');
const REGISTRATIONS_ENDPOINT = `${API_BASE_URL}/api/registrations`;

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

export const getRegistrations = async () => {
  const response = await fetch(REGISTRATIONS_ENDPOINT);
  return parseResponse(response);
};

export const createRegistration = async (registrationData) => {
  const response = await fetch(REGISTRATIONS_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(registrationData),
  });
  return parseResponse(response);
};
