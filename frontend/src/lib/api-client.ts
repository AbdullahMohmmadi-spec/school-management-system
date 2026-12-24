const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000';

function clearSessionAndGoToLogin() {
  sessionStorage.removeItem('accessToken');
  sessionStorage.removeItem('refreshToken');
  sessionStorage.removeItem('currentUser');
  window.location.assign('/login?session=expired');
}

export async function apiRequest(path: string, init: RequestInit = {}) {
  const accessToken = sessionStorage.getItem('accessToken');
  const headers = new Headers(init.headers);
  headers.set('Content-Type', 'application/json');
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);

  let response = await fetch(`${API_URL}${path}`, { ...init, headers });
  if (response.status !== 401) return response;

  const refreshToken = sessionStorage.getItem('refreshToken');
  if (!refreshToken) {
    clearSessionAndGoToLogin();
    throw new Error('ستاسې ناسته پای ته رسېدلې ده. بیا ننوتل وکړئ.');
  }

  const refreshResponse = await fetch(`${API_URL}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });
  if (!refreshResponse.ok) {
    clearSessionAndGoToLogin();
    throw new Error('ستاسې ناسته پای ته رسېدلې ده. بیا ننوتل وکړئ.');
  }

  const refreshed = (await refreshResponse.json()) as { accessToken?: string };
  if (!refreshed.accessToken) {
    clearSessionAndGoToLogin();
    throw new Error('نوی access token ترلاسه نه شو. بیا ننوتل وکړئ.');
  }
  sessionStorage.setItem('accessToken', refreshed.accessToken);
  headers.set('Authorization', `Bearer ${refreshed.accessToken}`);
  response = await fetch(`${API_URL}${path}`, { ...init, headers });
  if (response.status === 401) {
    clearSessionAndGoToLogin();
    throw new Error('ستاسې ناسته پای ته رسېدلې ده. بیا ننوتل وکړئ.');
  }
  return response;
}
