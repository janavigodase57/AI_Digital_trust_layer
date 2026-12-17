const API_BASE = 'http://localhost:8000';

// Safe fetch wrapper that translates raw network 'Failed to fetch' errors into clear instructions
async function safeFetch(url, options = {}) {
  try {
    return await fetch(url, options);
  } catch (err) {
    if (err.name === 'TypeError' && (err.message === 'Failed to fetch' || err.message.includes('fetch'))) {
      throw new Error(
        'Backend server unreachable at http://localhost:8000. Please start the FastAPI backend (run start.bat or: cd backend && python -m uvicorn main:app --port 8000).'
      );
    }
    throw err;
  }
}

// Token storage in localStorage
export function getAuthToken() {
  return localStorage.getItem('trust_layer_token') || '';
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem('trust_layer_token', token);
  } else {
    localStorage.removeItem('trust_layer_token');
  }
}

export function clearAuthToken() {
  localStorage.removeItem('trust_layer_token');
}

// Helper to construct authenticated headers
function getHeaders(contentType = 'application/json') {
  const headers = {};
  if (contentType) {
    headers['Content-Type'] = contentType;
  }
  const token = getAuthToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

export async function checkBackendHealth() {
  try {
    const res = await fetch(`${API_BASE}/api/health`, { signal: AbortSignal.timeout(2500) });
    if (!res.ok) throw new Error('Health check failed');
    return await res.json();
  } catch (err) {
    return {
      status: 'Offline',
      backend_status: 'Unreachable',
      database_status: 'Disconnected',
      analysis_engine_status: 'Standby'
    };
  }
}

// Analysis API Endpoints
export async function analyzeURL(url) {
  const res = await fetch(`${API_BASE}/api/analyze/url`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ url })
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({ detail: 'Analysis failed' }));
    throw new Error(errData.detail || 'Failed to analyze URL');
  }
  return await res.json();
}

export async function analyzeEmail(sender_email, subject = '', body = '') {
  const res = await fetch(`${API_BASE}/api/analyze/email`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ sender_email, subject, body })
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({ detail: 'Email analysis failed' }));
    throw new Error(errData.detail || 'Failed to analyze email');
  }
  return await res.json();
}

export async function analyzeScreenshot(imageFile) {
  const formData = new FormData();
  formData.append('file', imageFile);

  const token = getAuthToken();
  const headers = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}/api/analyze/screenshot`, {
    method: 'POST',
    headers,
    body: formData
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({ detail: 'Screenshot analysis failed' }));
    throw new Error(errData.detail || 'Failed to analyze screenshot');
  }
  return await res.json();
}

export async function getDashboardStats() {
  const res = await safeFetch(`${API_BASE}/api/dashboard/stats`, {
    headers: getHeaders(null)
  });
  if (!res.ok) {
    throw new Error('Failed to fetch dashboard statistics');
  }
  return await res.json();
}

export async function getHistory(params = {}) {
  const query = new URLSearchParams();
  if (params.type && params.type !== 'all') query.append('type', params.type);
  if (params.risk_level && params.risk_level !== 'all') query.append('risk_level', params.risk_level);
  if (params.search) query.append('search', params.search);
  if (params.scope) query.append('scope', params.scope);

  const res = await safeFetch(`${API_BASE}/api/history?${query.toString()}`, {
    headers: getHeaders(null)
  });
  if (!res.ok) {
    throw new Error('Failed to fetch verification history');
  }
  return await res.json();
}

export async function getHistoryItem(id) {
  const res = await fetch(`${API_BASE}/api/history/${id}`, {
    headers: getHeaders(null)
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({ detail: 'Failed to fetch item' }));
    throw new Error(errData.detail || 'Failed to fetch history details');
  }
  return await res.json();
}

export async function deleteHistoryItem(id) {
  const res = await fetch(`${API_BASE}/api/history/${id}`, {
    method: 'DELETE',
    headers: getHeaders(null)
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({ detail: 'Failed to delete' }));
    throw new Error(errData.detail || 'Failed to delete history item');
  }
  return await res.json();
}

export async function clearAllHistory() {
  const res = await fetch(`${API_BASE}/api/history`, {
    method: 'DELETE',
    headers: getHeaders(null)
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({ detail: 'Failed to clear' }));
    throw new Error(errData.detail || 'Failed to clear history');
  }
  return await res.json();
}

// ==========================================
// Authentication & User Profile APIs
// ==========================================

export async function signupUser(username, email, password, full_name = '') {
  const res = await safeFetch(`${API_BASE}/api/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, email, password, full_name })
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({ detail: 'Signup failed' }));
    throw new Error(errData.detail || 'Registration failed');
  }
  const data = await res.json();
  if (data.access_token) {
    setAuthToken(data.access_token);
  }
  return data;
}

export async function loginUser(username_or_email, password) {
  const res = await safeFetch(`${API_BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username_or_email, password })
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({ detail: 'Login failed' }));
    throw new Error(errData.detail || 'Authentication failed');
  }
  const data = await res.json();
  if (data.access_token) {
    setAuthToken(data.access_token);
  }
  return data;
}

export async function getCurrentUser() {
  const res = await fetch(`${API_BASE}/api/auth/me`, {
    headers: getHeaders(null)
  });
  if (!res.ok) {
    throw new Error('Failed to fetch user profile');
  }
  return await res.json();
}

export async function updateUserProfile(data) {
  const res = await fetch(`${API_BASE}/api/auth/profile`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({ detail: 'Update failed' }));
    throw new Error(errData.detail || 'Failed to update profile');
  }
  return await res.json();
}

export async function logoutUser() {
  try {
    await fetch(`${API_BASE}/api/auth/logout`, {
      method: 'POST',
      headers: getHeaders(null)
    });
  } catch (err) {
    // Continue even if network error
  } finally {
    clearAuthToken();
  }
}

// ==========================================
// Threat Alerts & Notifications APIs
// ==========================================

export async function getThreatAlerts(params = {}) {
  const query = new URLSearchParams();
  if (params.severity && params.severity !== 'all') query.append('severity', params.severity);
  if (params.unread_only) query.append('unread_only', 'true');
  if (params.limit) query.append('limit', params.limit);

  const res = await fetch(`${API_BASE}/api/alerts?${query.toString()}`, {
    headers: getHeaders(null)
  });
  if (!res.ok) {
    throw new Error('Failed to fetch threat alerts');
  }
  return await res.json();
}

export async function markAlertAsRead(alertId) {
  const res = await fetch(`${API_BASE}/api/alerts/${alertId}/read`, {
    method: 'PATCH',
    headers: getHeaders(null)
  });
  if (!res.ok) {
    throw new Error('Failed to update alert');
  }
  return await res.json();
}

export async function markAllAlertsAsRead() {
  const res = await fetch(`${API_BASE}/api/alerts/mark-all-read`, {
    method: 'POST',
    headers: getHeaders(null)
  });
  if (!res.ok) {
    throw new Error('Failed to mark all alerts read');
  }
  return await res.json();
}

export async function deleteThreatAlert(alertId) {
  const res = await fetch(`${API_BASE}/api/alerts/${alertId}`, {
    method: 'DELETE',
    headers: getHeaders(null)
  });
  if (!res.ok) {
    throw new Error('Failed to delete alert');
  }
  return await res.json();
}

// ==========================================
// Safe Link Preview APIs
// ==========================================

export async function previewLinkSafely(url) {
  const res = await fetch(`${API_BASE}/api/preview/link`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ url })
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({ detail: 'Preview analysis failed' }));
    throw new Error(errData.detail || 'Failed to inspect link safely');
  }
  return await res.json();
}

// ==========================================
// Email Protection Integration APIs
// ==========================================

export async function getEmailIntegrationStatus() {
  const res = await fetch(`${API_BASE}/api/email-integration/status`, {
    headers: getHeaders(null)
  });
  if (!res.ok) {
    throw new Error('Failed to load email integration status');
  }
  return await res.json();
}

export async function connectEmailProvider(provider, mode = 'demo', customEmail = '') {
  const query = new URLSearchParams({ provider, mode });
  if (customEmail) query.append('custom_email', customEmail);

  const res = await fetch(`${API_BASE}/api/email-integration/connect?${query.toString()}`, {
    method: 'POST',
    headers: getHeaders(null)
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({ detail: 'Connection failed' }));
    throw new Error(errData.detail || 'Failed to connect email provider');
  }
  return await res.json();
}

export async function disconnectEmailProvider(provider) {
  const res = await fetch(`${API_BASE}/api/email-integration/disconnect?provider=${encodeURIComponent(provider)}`, {
    method: 'POST',
    headers: getHeaders(null)
  });
  if (!res.ok) {
    throw new Error('Failed to disconnect email provider');
  }
  return await res.json();
}

export async function getIncomingEmailMessages() {
  const res = await fetch(`${API_BASE}/api/email-integration/messages`, {
    headers: getHeaders(null)
  });
  if (!res.ok) {
    throw new Error('Failed to retrieve email messages');
  }
  return await res.json();
}

export async function scanEmailMailbox() {
  const res = await fetch(`${API_BASE}/api/email-integration/scan`, {
    method: 'POST',
    headers: getHeaders(null)
  });
  if (!res.ok) {
    throw new Error('Failed to scan incoming mailbox');
  }
  return await res.json();
}

export async function quarantineEmailMessage(payload) {
  const res = await fetch(`${API_BASE}/api/email-integration/quarantine`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({ detail: 'Quarantine operation failed' }));
    throw new Error(errData.detail || 'Failed to quarantine email');
  }
  return await res.json();
}

export async function getQuarantinedEmails() {
  const res = await fetch(`${API_BASE}/api/email-integration/quarantined`, {
    headers: getHeaders(null)
  });
  if (!res.ok) {
    throw new Error('Failed to fetch quarantined emails');
  }
  return await res.json();
}

export async function restoreQuarantinedEmail(messageId) {
  const res = await fetch(`${API_BASE}/api/email-integration/restore?message_id=${encodeURIComponent(messageId)}`, {
    method: 'POST',
    headers: getHeaders(null)
  });
  if (!res.ok) {
    throw new Error('Failed to restore quarantined message');
  }
  return await res.json();
}

// ==========================================
// Advanced Security Expansion APIs (Isolated DB / Read-Only Trust DB)
// ==========================================

export async function getLearningQuestions(difficulty = 'All') {
  const res = await safeFetch(`${API_BASE}/api/advanced/learning/questions?difficulty=${encodeURIComponent(difficulty)}`, {
    headers: getHeaders(null)
  });
  if (!res.ok) throw new Error('Failed to load awareness challenges');
  return await res.json();
}

export async function submitLearningQuiz(difficulty, answers, guestSession = 'guest_learner') {
  const res = await safeFetch(`${API_BASE}/api/advanced/learning/submit`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ difficulty, answers, guest_session: guestSession })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Failed to submit quiz' }));
    throw new Error(err.detail || 'Quiz submission failed');
  }
  return await res.json();
}

export async function getLearningProgress(guestSession = 'guest_learner') {
  const res = await safeFetch(`${API_BASE}/api/advanced/learning/progress?guest_session=${encodeURIComponent(guestSession)}`, {
    headers: getHeaders(null)
  });
  if (!res.ok) throw new Error('Failed to fetch learning progress');
  return await res.json();
}

export async function inspectDomainIntelligence(urlOrDomain) {
  const res = await safeFetch(`${API_BASE}/api/advanced/domain-intel/inspect`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ url_or_domain: urlOrDomain })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Domain inspection failed' }));
    throw new Error(err.detail || 'Domain inspection failed');
  }
  return await res.json();
}

function triggerBlobDownload(blob, filename) {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}

export async function downloadPdfReportFromHistory(historyId, type = 'scan') {
  const res = await safeFetch(`${API_BASE}/api/advanced/reports/pdf/${historyId}`, {
    headers: getHeaders(null)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Failed to generate PDF report' }));
    throw new Error(err.detail || 'Failed to generate PDF report');
  }
  const blob = await res.blob();
  triggerBlobDownload(blob, `trust_layer_report_${type}_${historyId}.pdf`);
}

export async function downloadPdfReportFromAnalysis(analysisPayload) {
  const res = await safeFetch(`${API_BASE}/api/advanced/reports/pdf`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(analysisPayload)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Failed to generate PDF report' }));
    throw new Error(err.detail || 'Failed to generate PDF report');
  }
  const blob = await res.blob();
  const safeType = (analysisPayload.type || 'scan').toLowerCase().replace(/[^a-z0-9]/g, '');
  triggerBlobDownload(blob, `trust_layer_${safeType}_report.pdf`);
}

export async function getSmartAlerts(params = {}) {
  const query = new URLSearchParams();
  if (params.severity && params.severity !== 'all') query.append('severity', params.severity);
  if (params.vector_type && params.vector_type !== 'all') query.append('vector_type', params.vector_type);
  if (params.unread_only) query.append('unread_only', 'true');

  const res = await safeFetch(`${API_BASE}/api/advanced/alerts?${query.toString()}`, {
    headers: getHeaders(null)
  });
  if (!res.ok) throw new Error('Failed to load Smart Alerts');
  return await res.json();
}

export async function createSmartAlert(payload) {
  const res = await safeFetch(`${API_BASE}/api/advanced/alerts`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Failed to create smart alert' }));
    throw new Error(err.detail || 'Failed to create smart alert');
  }
  return await res.json();
}

export async function toggleSmartAlertRead(alertKey, isRead = true) {
  const res = await safeFetch(`${API_BASE}/api/advanced/alerts/${encodeURIComponent(alertKey)}/read?is_read=${isRead}`, {
    method: 'PATCH',
    headers: getHeaders(null)
  });
  if (!res.ok) throw new Error('Failed to update smart alert read state');
  return await res.json();
}

export async function markAllSmartAlertsRead() {
  const res = await safeFetch(`${API_BASE}/api/advanced/alerts/mark-all-read`, {
    method: 'POST',
    headers: getHeaders(null)
  });
  if (!res.ok) throw new Error('Failed to mark all smart alerts read');
  return await res.json();
}

export async function getSecurityAuditLogs(params = {}) {
  const query = new URLSearchParams();
  if (params.event_type && params.event_type !== 'all') query.append('event_type', params.event_type);
  if (params.status && params.status !== 'all') query.append('status', params.status);
  if (params.search) query.append('search', params.search);
  const res = await safeFetch(`${API_BASE}/api/advanced/audit-logs?${query.toString()}`, {
    headers: getHeaders(null)
  });
  if (!res.ok) throw new Error('Failed to fetch security audit logs');
  return await res.json();
}

export async function getComparableRecords() {
  const res = await safeFetch(`${API_BASE}/api/advanced/compare/records`, {
    headers: getHeaders(null)
  });
  if (!res.ok) throw new Error('Failed to load comparable analysis records');
  return await res.json();
}

export async function compareTwoReports(idA, idB) {
  const res = await safeFetch(`${API_BASE}/api/advanced/compare?id_a=${idA}&id_b=${idB}`, {
    headers: getHeaders(null)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Comparison failed' }));
    throw new Error(err.detail || 'Failed to compare reports');
  }
  return await res.json();
}

export async function getSecurityRecommendations() {
  const res = await safeFetch(`${API_BASE}/api/advanced/recommendations`, {
    headers: getHeaders(null)
  });
  if (!res.ok) throw new Error('Failed to fetch security recommendations');
  return await res.json();
}
