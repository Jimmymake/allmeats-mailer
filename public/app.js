const state = {
  adminKey: localStorage.getItem('adminApiKey') || '',
  selectedOrganization: ''
};

const elements = {
  loginPanel: document.getElementById('loginPanel'),
  dashboard: document.getElementById('dashboard'),
  logoutButton: document.getElementById('logoutButton'),
  loginForm: document.getElementById('loginForm'),
  adminKeyInput: document.getElementById('adminKeyInput'),
  createKeyForm: document.getElementById('createKeyForm'),
  organizationInput: document.getElementById('organizationInput'),
  nameInput: document.getElementById('nameInput'),
  emailInput: document.getElementById('emailInput'),
  generatedKey: document.getElementById('generatedKey'),
  keysList: document.getElementById('keysList'),
  activityList: document.getElementById('activityList'),
  refreshKeysButton: document.getElementById('refreshKeysButton'),
  refreshActivitiesButton: document.getElementById('refreshActivitiesButton'),
  toast: document.getElementById('toast')
};

function adminHeaders() {
  return {
    'Content-Type': 'application/json',
    'x-admin-api-key': state.adminKey
  };
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.remove('hidden');
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    elements.toast.classList.add('hidden');
  }, 3200);
}

async function requestJson(url, options = {}) {
  const response = await fetch(url, options);
  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.ok === false) {
    throw new Error(data.error || 'Request failed.');
  }

  return data;
}

function setLoggedIn(isLoggedIn) {
  elements.loginPanel.classList.toggle('hidden', isLoggedIn);
  elements.dashboard.classList.toggle('hidden', !isLoggedIn);
  elements.logoutButton.classList.toggle('hidden', !isLoggedIn);
}

function formatDate(value) {
  if (!value) {
    return 'Never';
  }

  return new Date(value).toLocaleString();
}

function renderApiKeys(apiKeys) {
  if (apiKeys.length === 0) {
    elements.keysList.innerHTML = '<div class="meta">No organization keys yet.</div>';
    return;
  }

  elements.keysList.innerHTML = apiKeys.map((item) => `
    <article class="item">
      <div class="item-row">
        <div>
          <div class="item-title">${escapeHtml(item.organization)}</div>
          <div class="meta">${escapeHtml(item.name)}${item.email ? ` · ${escapeHtml(item.email)}` : ''}</div>
        </div>
        <button class="ghost" type="button" data-org="${escapeHtml(item.organization)}">View</button>
      </div>
      <div class="meta">Emails sent: ${item.emailCount || 0}</div>
      <div class="meta">Last used: ${formatDate(item.lastUsedAt)}</div>
      <div class="meta">Created: ${formatDate(item.createdAt)}</div>
    </article>
  `).join('');

  elements.keysList.querySelectorAll('button[data-org]').forEach((button) => {
    button.addEventListener('click', () => {
      state.selectedOrganization = button.dataset.org;
      loadActivities();
    });
  });
}

function renderActivities(activities) {
  if (activities.length === 0) {
    elements.activityList.innerHTML = '<div class="meta">No activity yet.</div>';
    return;
  }

  elements.activityList.innerHTML = activities.map((item) => `
    <article class="item">
      <div class="item-row">
        <div>
          <div class="item-title">${escapeHtml(item.title)}</div>
          <div class="meta">${escapeHtml(item.organization)} · ${escapeHtml(item.recipient)}</div>
        </div>
        <span class="status ${item.status === 'failed' ? 'failed' : ''}">${escapeHtml(item.status)}</span>
      </div>
      <div class="meta">When: ${formatDate(item.createdAt)}</div>
      ${item.messageId ? `<div class="meta">Message ID: ${escapeHtml(item.messageId)}</div>` : ''}
      ${item.error ? `<div class="meta">Error: ${escapeHtml(item.error)}</div>` : ''}
    </article>
  `).join('');
}

async function loadApiKeys() {
  const data = await requestJson('/api-keys', {
    headers: adminHeaders()
  });

  renderApiKeys(data.apiKeys || []);
}

async function loadActivities() {
  const params = new URLSearchParams({ limit: '100' });

  if (state.selectedOrganization) {
    params.set('organization', state.selectedOrganization);
  }

  const data = await requestJson(`/activities?${params.toString()}`, {
    headers: adminHeaders()
  });

  renderActivities(data.activities || []);
}

async function refreshDashboard() {
  await Promise.all([loadApiKeys(), loadActivities()]);
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

elements.loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  state.adminKey = elements.adminKeyInput.value.trim();

  try {
    await loadApiKeys();
    localStorage.setItem('adminApiKey', state.adminKey);
    setLoggedIn(true);
    await loadActivities();
    showToast('Logged in.');
  } catch (error) {
    showToast(error.message);
  }
});

elements.logoutButton.addEventListener('click', () => {
  state.adminKey = '';
  state.selectedOrganization = '';
  localStorage.removeItem('adminApiKey');
  setLoggedIn(false);
});

elements.createKeyForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  try {
    const data = await requestJson('/api-keys', {
      method: 'POST',
      headers: adminHeaders(),
      body: JSON.stringify({
        organization: elements.organizationInput.value,
        name: elements.nameInput.value,
        email: elements.emailInput.value
      })
    });

    elements.generatedKey.classList.remove('hidden');
    elements.generatedKey.innerHTML = `<strong>Generated API key:</strong><br>${escapeHtml(data.apiKey)}`;
    elements.createKeyForm.reset();
    await loadApiKeys();
    showToast('API key generated.');
  } catch (error) {
    showToast(error.message);
  }
});

elements.refreshKeysButton.addEventListener('click', () => {
  loadApiKeys().catch((error) => showToast(error.message));
});

elements.refreshActivitiesButton.addEventListener('click', () => {
  state.selectedOrganization = '';
  loadActivities().catch((error) => showToast(error.message));
});

if (state.adminKey) {
  setLoggedIn(true);
  refreshDashboard().catch(() => {
    localStorage.removeItem('adminApiKey');
    setLoggedIn(false);
  });
} else {
  setLoggedIn(false);
}
