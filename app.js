/* ==========================================================================
   SocialGrowth Hub — Application State, Multi-User Portal, Rotator & Engine
   ========================================================================== */

const STORAGE_KEY = 'sgh_platform_state_v1';

const PLATFORM_META = {
  instagram: { label: 'Instagram', dotClass: 'plat-instagram' },
  tiktok: { label: 'TikTok', dotClass: 'plat-tiktok' },
  youtube: { label: 'YouTube', dotClass: 'plat-youtube' },
  facebook: { label: 'Facebook', dotClass: 'plat-facebook' },
};

const TARGET_TYPE_LABELS = {
  likes: 'لايكات متدرجة',
  followers: 'متابعين متدرجين',
  both: 'متابعين + لايكات',
};

const ENGINE_LABELS = {
  hybrid: 'مختلط (Squad + API)',
  squad: 'تبادل الأصدقاء',
  api: 'موصل API التلقائي',
};

const STATUS_LABELS = {
  completed: { text: 'مكتمل', cls: 'status-completed' },
  api_scheduled: { text: 'مجدول عبر API', cls: 'status-active' },
  failed: { text: 'فشل', cls: 'status-failed' },
};

/* ---------- Utility Helpers ---------- */
function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeHttpUrl(raw) {
  try {
    const parsed = new URL(String(raw || '').trim());
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

function formatCountdown(msRemaining) {
  const totalSec = Math.max(0, Math.floor(msRemaining / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

function formatArabicTime(isoString) {
  try {
    return new Date(isoString).toLocaleTimeString('ar-EG', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return '--:--';
  }
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 4200);
}

/* ---------- Seed Data ---------- */
function createDefaultState() {
  const now = Date.now();
  const users = [
    {
      id: 'u_soliman',
      name: 'سليمان عبدالفتاح',
      username: 'soliman',
      email: 'soliman@squad.local',
      password: '123456',
      avatar: '👑',
      primaryPlatform: 'instagram',
      points: 260,
      assistsCount: 14,
      profiles: {
        instagram: { handle: '@soliman.dev', url: 'https://www.instagram.com/instagram/' },
        tiktok: { handle: '@soliman_tech', url: 'https://www.tiktok.com/@tiktok' },
        youtube: { handle: '@SolimanTech', url: 'https://www.youtube.com/@YouTube' },
        facebook: { handle: 'Soliman Page', url: 'https://www.facebook.com/meta' },
      },
      apiConfig: {
        apiUrl: '',
        apiKey: '',
        serviceLikes: '101',
        serviceFollowers: '202',
        dryRun: true,
      },
    },
    {
      id: 'u_ahmed',
      name: 'أحمد طارق',
      username: 'ahmed_tk',
      email: 'ahmed@squad.local',
      password: '123456',
      avatar: '🚀',
      primaryPlatform: 'tiktok',
      points: 185,
      assistsCount: 9,
      profiles: {
        instagram: { handle: '@ahmed.vibes', url: 'https://www.instagram.com/creators/' },
        tiktok: { handle: '@ahmed_clips', url: 'https://www.tiktok.com/@tiktok' },
        youtube: { handle: '@AhmedVlogs', url: 'https://www.youtube.com/@YouTubeCreators' },
        facebook: { handle: 'Ahmed Gaming', url: 'https://www.facebook.com/gaming' },
      },
      apiConfig: {
        apiUrl: '',
        apiKey: '',
        serviceLikes: '105',
        serviceFollowers: '210',
        dryRun: true,
      },
    },
    {
      id: 'u_youssef',
      name: 'يوسف كريم',
      username: 'youssef_yt',
      email: 'youssef@squad.local',
      password: '123456',
      avatar: '⚡',
      primaryPlatform: 'youtube',
      points: 150,
      assistsCount: 6,
      profiles: {
        instagram: { handle: '@youssef.studio', url: 'https://www.instagram.com/design/' },
        tiktok: { handle: '@youssef_edits', url: 'https://www.tiktok.com/@tiktok' },
        youtube: { handle: '@YoussefEdits', url: 'https://www.youtube.com/@YouTube' },
        facebook: { handle: 'Youssef Studio', url: 'https://www.facebook.com/facebook' },
      },
      apiConfig: {
        apiUrl: '',
        apiKey: '',
        serviceLikes: '112',
        serviceFollowers: '220',
        dryRun: true,
      },
    },
  ];

  const campaigns = [
    {
      id: 'cmp_seed_1',
      ownerId: 'u_ahmed',
      platform: 'tiktok',
      targetType: 'both',
      engineMode: 'hybrid',
      dailyTarget: 12,
      qtyPerRun: 1,
      intervalMinutes: 10,
      profileUrl: 'https://www.tiktok.com/@tiktok',
      profileCompleted: 2,
      videos: [
        { url: 'https://www.tiktok.com/@tiktok/video/7400000000000000001', completed: 2 },
        { url: 'https://www.tiktok.com/@tiktok/video/7400000000000000002', completed: 1 },
        { url: 'https://www.tiktok.com/@tiktok/video/7400000000000000003', completed: 1 },
      ],
      rotatorIndex: 1,
      completedTotal: 6,
      status: 'active',
      nextRunAt: now + 9 * 60 * 1000 + 42 * 1000,
      createdAt: new Date(now - 3600 * 1000).toISOString(),
    },
    {
      id: 'cmp_seed_2',
      ownerId: 'u_youssef',
      platform: 'youtube',
      targetType: 'likes',
      engineMode: 'squad',
      dailyTarget: 10,
      qtyPerRun: 1,
      intervalMinutes: 30,
      profileUrl: 'https://www.youtube.com/@YouTube',
      profileCompleted: 0,
      videos: [
        { url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', completed: 2 },
        { url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ', completed: 2 },
      ],
      rotatorIndex: 0,
      completedTotal: 4,
      status: 'active',
      nextRunAt: now + 21 * 60 * 1000 + 15 * 1000,
      createdAt: new Date(now - 7200 * 1000).toISOString(),
    },
    {
      id: 'cmp_seed_3',
      ownerId: 'u_soliman',
      platform: 'instagram',
      targetType: 'both',
      engineMode: 'hybrid',
      dailyTarget: 15,
      qtyPerRun: 1,
      intervalMinutes: 10,
      profileUrl: 'https://www.instagram.com/instagram/',
      profileCompleted: 3,
      videos: [
        { url: 'https://www.instagram.com/reel/C1exampleVideo1/', completed: 2 },
        { url: 'https://www.instagram.com/reel/C2exampleVideo2/', completed: 2 },
        { url: 'https://www.instagram.com/reel/C3exampleVideo3/', completed: 1 },
      ],
      rotatorIndex: 2,
      completedTotal: 8,
      status: 'active',
      nextRunAt: now + 6 * 60 * 1000 + 18 * 1000,
      createdAt: new Date(now - 5400 * 1000).toISOString(),
    },
  ];

  const logs = [
    {
      id: uid('log'),
      timestamp: new Date(now - 14 * 60 * 1000).toISOString(),
      platform: 'instagram',
      actionText: 'لايك فيديو #2 (تبادل الأصدقاء — أحمد طارق)',
      link: 'https://www.instagram.com/reel/C2exampleVideo2/',
      status: 'completed',
    },
    {
      id: uid('log'),
      timestamp: new Date(now - 9 * 60 * 1000).toISOString(),
      platform: 'tiktok',
      actionText: 'جدولة API (runs=4, interval=10m)',
      link: 'https://www.tiktok.com/@tiktok/video/7400000000000000001',
      status: 'api_scheduled',
    },
    {
      id: uid('log'),
      timestamp: new Date(now - 4 * 60 * 1000).toISOString(),
      platform: 'youtube',
      actionText: 'لايك فيديو #1 (تبادل الأصدقاء — سليمان)',
      link: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      status: 'completed',
    },
  ];

  return {
    currentUserId: null,
    autoTickEnabled: true,
    users,
    campaigns,
    logs,
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = createDefaultState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.users) || !Array.isArray(parsed.campaigns)) {
      return createDefaultState();
    }
    return parsed;
  } catch {
    return createDefaultState();
  }
}

let state = loadState();
let draftVideos = [
  'https://www.instagram.com/reel/demo-video-1/',
  'https://www.instagram.com/reel/demo-video-2/',
];
let selectedInterval = 10;
let isCustomInterval = false;
let activeTab = 'scheduler';

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getCurrentUser() {
  return state.users.find((u) => u.id === state.currentUserId) || null;
}

function getUserById(id) {
  return state.users.find((u) => u.id === id) || null;
}

function prependLog({ platform, actionText, link, status }) {
  state.logs.unshift({
    id: uid('log'),
    timestamp: new Date().toISOString(),
    platform,
    actionText,
    link,
    status,
  });
  if (state.logs.length > 120) {
    state.logs.length = 120;
  }
}

/* ---------- Campaign Step & Rotator Logic ---------- */
function resolveNextStepTarget(campaign) {
  const videos = campaign.videos || [];
  const hasVideos = videos.length > 0;
  const hasProfile = Boolean(campaign.profileUrl);

  if (campaign.targetType === 'followers' || (!hasVideos && hasProfile)) {
    return {
      stepKind: 'followers',
      label: 'متابعة الحساب الأساسي',
      url: campaign.profileUrl,
      videoIndex: -1,
      rewardPoints: 10,
    };
  }

  if (campaign.targetType === 'both' && hasProfile && hasVideos) {
    // Alternate periodically: every 3rd step targets profile followers, others rotate videos
    const isFollowTurn = (campaign.completedTotal + 1) % 3 === 0;
    if (isFollowTurn) {
      return {
        stepKind: 'followers',
        label: 'متابعة الحساب الأساسي',
        url: campaign.profileUrl,
        videoIndex: -1,
        rewardPoints: 10,
      };
    }
  }

  if (hasVideos) {
    const idx = campaign.rotatorIndex % videos.length;
    return {
      stepKind: 'likes',
      label: `لايك فيديو (${idx + 1} من ${videos.length})`,
      url: videos[idx].url,
      videoIndex: idx,
      rewardPoints: 5,
    };
  }

  return null;
}

function advanceCampaignStep(campaign, { executorName, viaLabel, logStatus = 'completed' }) {
  const step = resolveNextStepTarget(campaign);
  if (!step) return null;

  const qty = Math.max(1, Number(campaign.qtyPerRun) || 1);
  if (step.stepKind === 'followers') {
    campaign.profileCompleted = (campaign.profileCompleted || 0) + qty;
  } else if (step.videoIndex >= 0 && campaign.videos[step.videoIndex]) {
    campaign.videos[step.videoIndex].completed =
      (campaign.videos[step.videoIndex].completed || 0) + qty;
    campaign.rotatorIndex = (step.videoIndex + 1) % campaign.videos.length;
  }

  campaign.completedTotal = (campaign.completedTotal || 0) + qty;
  campaign.nextRunAt = Date.now() + Math.max(1, Number(campaign.intervalMinutes) || 10) * 60 * 1000;

  if (campaign.completedTotal >= campaign.dailyTarget) {
    campaign.status = 'completed';
  }

  prependLog({
    platform: campaign.platform,
    actionText: `${step.label} (${viaLabel}${executorName ? ` — ${executorName}` : ''})`,
    link: step.url,
    status: logStatus,
  });

  return step;
}

/* ---------- Serverless /api/drip Connector ---------- */
async function callDripApi(payload) {
  const inspectorStatus = document.getElementById('api-inspector-status');
  const inspectorOut = document.getElementById('api-inspector-output');
  if (inspectorStatus) {
    inspectorStatus.textContent = 'جاري الإرسال...';
    inspectorStatus.className = 'chip chip-cyan';
  }

  try {
    const response = await fetch('/api/drip', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await response.json();

    if (inspectorStatus) {
      inspectorStatus.textContent = `HTTP ${response.status} — ${data.ok ? 'نجاح' : 'تنبيه'}`;
      inspectorStatus.className = `chip ${data.ok ? 'chip-cyan' : 'chip-violet'}`;
    }
    if (inspectorOut) {
      inspectorOut.textContent = JSON.stringify(data, null, 2);
    }
    return { ok: response.ok && Boolean(data.ok), status: response.status, data };
  } catch (err) {
    const errorPayload = { ok: false, error: err?.message || 'تعذر الاتصال بـ /api/drip' };
    if (inspectorStatus) {
      inspectorStatus.textContent = 'خطأ اتصال';
      inspectorStatus.className = 'chip';
    }
    if (inspectorOut) {
      inspectorOut.textContent = JSON.stringify(errorPayload, null, 2);
    }
    return { ok: false, status: 0, data: errorPayload };
  }
}

async function dispatchCampaignViaApi(campaign) {
  const user = getCurrentUser();
  if (!user) return;
  const apiCfg = user.apiConfig || {};
  const links = (campaign.videos || []).map((v) => v.url).filter(Boolean);
  const serviceId =
    campaign.targetType === 'followers'
      ? apiCfg.serviceFollowers || '202'
      : apiCfg.serviceLikes || '101';

  const runs = Math.max(1, Math.ceil((campaign.dailyTarget - campaign.completedTotal) / (campaign.qtyPerRun || 1)));

  const res = await callDripApi({
    action: 'add',
    apiUrl: apiCfg.apiUrl || '',
    apiKey: apiCfg.apiKey || '',
    service: serviceId,
    link: campaign.profileUrl || links[0] || '',
    links: campaign.targetType === 'followers' ? [] : links,
    quantity: campaign.qtyPerRun || 1,
    runs,
    interval: campaign.intervalMinutes,
    platform: campaign.platform,
    targetType: campaign.targetType,
    dryRun: apiCfg.dryRun !== false || !apiCfg.apiUrl,
  });

  if (res.ok) {
    prependLog({
      platform: campaign.platform,
      actionText: `جدولة /api/drip (${res.data.mode === 'live' ? 'Live' : 'محاكاة'} | Order #${res.data.order} | runs=${runs}, interval=${campaign.intervalMinutes}m)`,
      link: links[0] || campaign.profileUrl,
      status: 'api_scheduled',
    });
    saveState();
    renderAll();
    showToast(`تم إرسال جدولة الـ Drip بنجاح (Order #${res.data.order})`, 'success');
  } else {
    prependLog({
      platform: campaign.platform,
      actionText: `فشل موصل /api/drip: ${res.data?.error || 'خطأ غير معروف'}`,
      link: links[0] || campaign.profileUrl,
      status: 'failed',
    });
    saveState();
    renderAll();
    showToast(res.data?.error || 'فشل الإرسال إلى /api/drip', 'error');
  }
}

/* ---------- Auth Handlers ---------- */
function renderQuickDemoUsers() {
  const container = document.getElementById('quick-demo-users');
  if (!container) return;
  container.innerHTML = state.users
    .slice(0, 3)
    .map(
      (u) => `
      <button type="button" class="demo-user-btn" data-quick-login="${escapeHtml(u.id)}">
        <span class="avatar">${escapeHtml(u.avatar)}</span>
        <strong>${escapeHtml(u.name)}</strong>
        <small>@${escapeHtml(u.username)} • 💎 ${u.points}</small>
      </button>
    `
    )
    .join('');

  container.querySelectorAll('[data-quick-login]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const userId = btn.getAttribute('data-quick-login');
      const found = getUserById(userId);
      if (found) {
        state.currentUserId = found.id;
        saveState();
        syncViewMode();
        showToast(`مرحباً بك يا ${found.name}!`, 'success');
      }
    });
  });
}

function setupAuthEvents() {
  document.querySelectorAll('[data-auth-tab]').forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-auth-tab');
      document.querySelectorAll('[data-auth-tab]').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById('login-form').classList.toggle('hidden', target !== 'login');
      document.getElementById('register-form').classList.toggle('hidden', target !== 'register');
    });
  });

  document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const iden = document.getElementById('login-identifier').value.trim().toLowerCase();
    const pass = document.getElementById('login-password').value;
    const found = state.users.find(
      (u) =>
        (u.username.toLowerCase() === iden || u.email.toLowerCase() === iden) &&
        u.password === pass
    );
    if (!found) {
      showToast('بيانات الدخول غير صحيحة. جرّب كلمة المرور 123456 للحسابات التجريبية.', 'error');
      return;
    }
    state.currentUserId = found.id;
    saveState();
    syncViewMode();
    showToast(`تم تسجيل الدخول كـ ${found.name}`, 'success');
  });

  document.getElementById('register-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('reg-name').value.trim();
    const username = document.getElementById('reg-username').value.trim().replace(/^@/, '');
    const email = document.getElementById('reg-email').value.trim().toLowerCase();
    const password = document.getElementById('reg-password').value;
    const primaryPlatform = document.getElementById('reg-platform').value;
    const avatar = document.getElementById('reg-avatar').value;

    if (!name || !username || !email || password.length < 4) {
      showToast('يرجى تعبئة جميع الحقول بشكل صحيح.', 'error');
      return;
    }
    const exists = state.users.some(
      (u) => u.username.toLowerCase() === username.toLowerCase() || u.email.toLowerCase() === email
    );
    if (exists) {
      showToast('اسم المستخدم أو البريد الإلكتروني مسجل مسبقاً.', 'error');
      return;
    }

    const newUser = {
      id: uid('u'),
      name,
      username,
      email,
      password,
      avatar,
      primaryPlatform,
      points: 150,
      assistsCount: 0,
      profiles: {
        instagram: { handle: '', url: '' },
        tiktok: { handle: '', url: '' },
        youtube: { handle: '', url: '' },
        facebook: { handle: '', url: '' },
      },
      apiConfig: {
        apiUrl: '',
        apiKey: '',
        serviceLikes: '101',
        serviceFollowers: '202',
        dryRun: true,
      },
    };

    state.users.push(newUser);
    state.currentUserId = newUser.id;
    saveState();
    syncViewMode();
    showToast(`تم إنشاء حساب ${name} وإضافة 150 نقطة ترحيبية!`, 'success');
  });

  document.getElementById('logout-btn').addEventListener('click', () => {
    state.currentUserId = null;
    saveState();
    syncViewMode();
  });
}

/* ---------- Navigation & View Sync ---------- */
function switchTab(tabName) {
  activeTab = tabName;
  document.querySelectorAll('.nav-pill').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-tab') === tabName);
  });
  document.querySelectorAll('.tab-panel').forEach((panel) => {
    panel.classList.toggle('active', panel.id === `tab-${tabName}`);
  });
}

function syncViewMode() {
  const user = getCurrentUser();
  const authPortal = document.getElementById('auth-portal');
  const appShell = document.getElementById('app-shell');

  if (!user) {
    authPortal.classList.remove('hidden');
    appShell.classList.add('hidden');
    renderQuickDemoUsers();
  } else {
    authPortal.classList.add('hidden');
    appShell.classList.remove('hidden');
    loadUserSettingsIntoForms(user);
    renderAll();
  }
}

/* ---------- Scheduler & Multi-Video Rotator ---------- */
function getSelectedPlatform() {
  const checked = document.querySelector('input[name="platform"]:checked');
  return checked ? checked.value : 'instagram';
}

function getEffectiveInterval() {
  if (isCustomInterval) {
    const val = Number.parseInt(document.getElementById('camp-custom-interval').value, 10);
    return Math.max(1, Math.min(1440, Number.isFinite(val) ? val : 15));
  }
  return selectedInterval;
}

function renderVideoRotator() {
  const listEl = document.getElementById('video-rotator-list');
  const summaryEl = document.getElementById('rotator-summary-box');
  if (!listEl || !summaryEl) return;

  if (draftVideos.length === 0) {
    listEl.innerHTML = `<div class="empty-state">لم تتم إضافة روابط فيديوهات بعد. أضف رابط فيديو واحد على الأقل لتفعيل التوزيع بالتناوب.</div>`;
  } else {
    listEl.innerHTML = draftVideos
      .map(
        (url, idx) => `
      <div class="video-rotator-item">
        <div class="video-rotator-info">
          <span class="rotator-index">فيديو #${idx + 1}</span>
          <span class="video-url-text">${escapeHtml(url)}</span>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" data-remove-video="${idx}">حذف</button>
      </div>
    `
      )
      .join('');

    listEl.querySelectorAll('[data-remove-video]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number.parseInt(btn.getAttribute('data-remove-video'), 10);
        draftVideos.splice(idx, 1);
        renderVideoRotator();
      });
    });
  }

  const dailyTarget = Math.max(1, Number.parseInt(document.getElementById('camp-daily-target').value, 10) || 10);
  const qtyPerRun = Math.max(1, Number.parseInt(document.getElementById('camp-qty-per-run').value, 10) || 1);
  const interval = getEffectiveInterval();
  const targetType = document.getElementById('camp-target-type').value;
  const totalRuns = Math.ceil(dailyTarget / qtyPerRun);

  if (targetType === 'followers') {
    summaryEl.textContent = `خطة المتابعين: ${dailyTarget} متابع يومياً على الحساب الأساسي عبر ${totalRuns} دفعة (كل ${interval} دقيقة).`;
  } else if (draftVideos.length > 0) {
    const perVideo = (dailyTarget / draftVideos.length).toFixed(1).replace(/\.0$/, '');
    summaryEl.textContent = `التوزيع التلقائي بالتناوب: ${dailyTarget} عملية يومياً ÷ ${draftVideos.length} فيديوهات = ~${perVideo} لكل فيديو بالتساوي (دفعة كل ${interval} دقيقة).`;
  } else {
    summaryEl.textContent = `أضف روابط الفيديوهات لحساب حصة التوزيع المتساوية لكل فيديو (كل ${interval} دقيقة).`;
  }
}

function setupSchedulerEvents() {
  document.querySelectorAll('.platform-option').forEach((label) => {
    label.addEventListener('click', () => {
      document.querySelectorAll('.platform-option').forEach((el) => el.classList.remove('active'));
      label.classList.add('active');
      const radio = label.querySelector('input[type="radio"]');
      if (radio) radio.checked = true;
    });
  });

  document.querySelectorAll('[data-set-target]').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.getElementById('camp-daily-target').value = chip.getAttribute('data-set-target');
      renderVideoRotator();
    });
  });

  document.querySelectorAll('.interval-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.interval-pill').forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      const val = pill.getAttribute('data-interval');
      const customBox = document.getElementById('custom-interval-box');
      if (val === 'custom') {
        isCustomInterval = true;
        customBox.classList.remove('hidden');
      } else {
        isCustomInterval = false;
        selectedInterval = Number.parseInt(val, 10) || 10;
        customBox.classList.add('hidden');
      }
      renderVideoRotator();
    });
  });

  ['camp-daily-target', 'camp-qty-per-run', 'camp-custom-interval', 'camp-target-type'].forEach((id) => {
    document.getElementById(id).addEventListener('input', renderVideoRotator);
  });

  document.getElementById('fill-saved-profile-btn').addEventListener('click', () => {
    const user = getCurrentUser();
    if (!user) return;
    const plat = getSelectedPlatform();
    const saved = user.profiles?.[plat]?.url;
    if (saved) {
      document.getElementById('camp-profile-url').value = saved;
      showToast(`تم استيراد رابط حسابك على ${PLATFORM_META[plat].label}`, 'success');
    } else {
      showToast(`لا يوجد رابط محفوظ لحساب ${PLATFORM_META[plat].label} — يمكنك إضافته من الإعدادات.`, 'error');
    }
  });

  document.getElementById('add-video-btn').addEventListener('click', () => {
    const input = document.getElementById('new-video-url');
    const clean = safeHttpUrl(input.value);
    if (!clean) {
      showToast('يرجى إدخال رابط فيديو صالح يبدأ بـ https://', 'error');
      return;
    }
    draftVideos.push(clean);
    input.value = '';
    renderVideoRotator();
  });

  document.getElementById('toggle-bulk-videos-btn').addEventListener('click', () => {
    document.getElementById('bulk-videos-box').classList.toggle('hidden');
  });

  document.getElementById('apply-bulk-videos-btn').addEventListener('click', () => {
    const raw = document.getElementById('bulk-videos-input').value;
    const lines = raw
      .split(/\r?\n/)
      .map((l) => safeHttpUrl(l))
      .filter(Boolean);
    if (lines.length === 0) {
      showToast('لم يتم العثور على روابط صالحة في القائمة.', 'error');
      return;
    }
    draftVideos.push(...lines);
    document.getElementById('bulk-videos-input').value = '';
    document.getElementById('bulk-videos-box').classList.add('hidden');
    renderVideoRotator();
    showToast(`تمت إضافة ${lines.length} رابط فيديو إلى الموزع.`, 'success');
  });

  function createCampaignFromForm() {
    const user = getCurrentUser();
    if (!user) return null;

    const platform = getSelectedPlatform();
    const targetType = document.getElementById('camp-target-type').value;
    const engineMode = document.getElementById('camp-engine-mode').value;
    const dailyTarget = Math.max(1, Number.parseInt(document.getElementById('camp-daily-target').value, 10) || 10);
    const qtyPerRun = Math.max(1, Number.parseInt(document.getElementById('camp-qty-per-run').value, 10) || 1);
    const intervalMinutes = getEffectiveInterval();
    const profileUrl = safeHttpUrl(document.getElementById('camp-profile-url').value);

    if ((targetType === 'followers' || targetType === 'both') && !profileUrl) {
      showToast('يرجى إدخال رابط الحساب الأساسي للمتابعين.', 'error');
      return null;
    }
    if ((targetType === 'likes' || targetType === 'both') && draftVideos.length === 0) {
      showToast('يرجى إضافة رابط فيديو واحد على الأقل لتوزيع اللايكات.', 'error');
      return null;
    }

    const newCampaign = {
      id: uid('cmp'),
      ownerId: user.id,
      platform,
      targetType,
      engineMode,
      dailyTarget,
      qtyPerRun,
      intervalMinutes,
      profileUrl,
      profileCompleted: 0,
      videos: draftVideos.map((url) => ({ url, completed: 0 })),
      rotatorIndex: 0,
      completedTotal: 0,
      status: 'active',
      nextRunAt: Date.now() + intervalMinutes * 60 * 1000,
      createdAt: new Date().toISOString(),
    };

    state.campaigns.unshift(newCampaign);
    saveState();
    renderAll();
    return newCampaign;
  }

  document.getElementById('campaign-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const created = createCampaignFromForm();
    if (!created) return;
    showToast(`تمت جدولة الحملة بنجاح (دفعة كل ${created.intervalMinutes} دقيقة)!`, 'success');
    if (created.engineMode === 'api') {
      await dispatchCampaignViaApi(created);
    }
  });

  document.getElementById('dispatch-now-api-btn').addEventListener('click', async () => {
    const created = createCampaignFromForm();
    if (!created) return;
    await dispatchCampaignViaApi(created);
  });
}

/* ---------- Render Sections ---------- */
function renderHeaderAndKpis() {
  const user = getCurrentUser();
  if (!user) return;

  document.getElementById('header-user-points').textContent = user.points;
  document.getElementById('header-user-avatar').textContent = user.avatar;
  document.getElementById('header-user-name').textContent = user.name;
  document.getElementById('header-user-handle').textContent = `@${user.username}`;

  const myCampaigns = state.campaigns.filter((c) => c.ownerId === user.id);
  const myActive = myCampaigns.filter((c) => c.status === 'active');
  const myDailyCapacity = myActive.reduce((sum, c) => sum + (Number(c.dailyTarget) || 0), 0);
  const totalDelivered = myCampaigns.reduce((sum, c) => sum + (Number(c.completedTotal) || 0), 0);

  document.getElementById('kpi-active-campaigns').textContent = String(myActive.length);
  document.getElementById('kpi-daily-target').textContent = `الهدف اليومي: ${myDailyCapacity} عملية`;
  document.getElementById('kpi-points').textContent = String(user.points);
  document.getElementById('kpi-assists').textContent = `عمليات دعم للأصدقاء: ${user.assistsCount || 0}`;
  document.getElementById('kpi-delivered').textContent = String(totalDelivered);

  const apiLabel = user.apiConfig?.apiUrl ? 'متصل (Live)' : 'جاهز (محاكاة /api/drip)';
  document.getElementById('kpi-api-status').textContent = `الموصل: ${apiLabel}`;

  // Friend tasks badge
  const friendTasksCount = state.campaigns.filter(
    (c) =>
      c.status === 'active' &&
      c.ownerId !== user.id &&
      (c.engineMode === 'squad' || c.engineMode === 'hybrid')
  ).length;
  document.getElementById('squad-badge-count').textContent = String(friendTasksCount);
}

function renderMyCampaigns() {
  const user = getCurrentUser();
  const container = document.getElementById('my-campaigns-list');
  const countChip = document.getElementById('my-campaigns-count');
  if (!user || !container) return;

  const mine = state.campaigns.filter((c) => c.ownerId === user.id);
  countChip.textContent = `${mine.length} حملة`;

  if (mine.length === 0) {
    container.innerHTML = `<div class="empty-state">لا توجد حملات مجدولة لحسابك حتى الآن. أنشئ أول حملة من المجدول الذكي!</div>`;
    return;
  }

  container.innerHTML = mine
    .map((c) => {
      const plat = PLATFORM_META[c.platform] || PLATFORM_META.instagram;
      const pct = Math.min(100, Math.round((c.completedTotal / Math.max(1, c.dailyTarget)) * 100));
      const statusCls =
        c.status === 'active' ? 'status-active' : c.status === 'paused' ? 'status-paused' : 'status-completed';
      const statusText =
        c.status === 'active' ? 'نشطة' : c.status === 'paused' ? 'متوقفة مؤقتاً' : 'مكتملة اليوم';
      const nextStep = resolveNextStepTarget(c);

      return `
        <article class="campaign-card">
          <div class="campaign-card-head">
            <span class="plat-badge"><span class="plat-dot ${plat.dotClass}"></span> ${plat.label} • ${TARGET_TYPE_LABELS[c.targetType]}</span>
            <span class="status-pill ${statusCls}">${statusText}</span>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width: ${pct}%"></div></div>
          <div class="campaign-meta-row">
            <span>التقدم: <strong>${c.completedTotal} / ${c.dailyTarget}</strong> (${pct}%)</span>
            <span>الفاصل: <strong>كل ${c.intervalMinutes} د</strong> • ${ENGINE_LABELS[c.engineMode]}</span>
          </div>
          <div class="campaign-meta-row">
            <span>الفيديوهات بالموزع: <strong>${c.videos?.length || 0}</strong></span>
            <span>التالي: ${nextStep ? escapeHtml(nextStep.label) : '—'}</span>
          </div>
          <div class="campaign-actions">
            <button type="button" class="btn btn-ghost btn-sm" data-camp-toggle="${escapeHtml(c.id)}">
              ${c.status === 'active' ? 'إيقاف مؤقت' : 'تفعيل'}
            </button>
            <button type="button" class="btn btn-secondary btn-sm" data-camp-step="${escapeHtml(c.id)}">
              تنفيذ خطوة الآن
            </button>
            <button type="button" class="btn btn-outline btn-sm" data-camp-api="${escapeHtml(c.id)}">
              إرسال لـ /api/drip
            </button>
            <button type="button" class="btn btn-ghost btn-sm" data-camp-delete="${escapeHtml(c.id)}">
              حذف
            </button>
          </div>
        </article>
      `;
    })
    .join('');

  container.querySelectorAll('[data-camp-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cmp = state.campaigns.find((c) => c.id === btn.getAttribute('data-camp-toggle'));
      if (!cmp) return;
      if (cmp.status === 'completed') {
        cmp.completedTotal = 0;
        cmp.profileCompleted = 0;
        cmp.videos.forEach((v) => (v.completed = 0));
        cmp.status = 'active';
      } else {
        cmp.status = cmp.status === 'active' ? 'paused' : 'active';
      }
      cmp.nextRunAt = Date.now() + cmp.intervalMinutes * 60 * 1000;
      saveState();
      renderAll();
    });
  });

  container.querySelectorAll('[data-camp-step]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cmp = state.campaigns.find((c) => c.id === btn.getAttribute('data-camp-step'));
      if (!cmp) return;
      if (cmp.status === 'completed') {
        showToast('الحملة مكتملة لليوم بالفعل.', 'info');
        return;
      }
      const step = advanceCampaignStep(cmp, {
        executorName: user.name,
        viaLabel: 'تنفيذ يدوي',
        logStatus: 'completed',
      });
      if (step) {
        saveState();
        renderAll();
        showToast(`تم تنفيذ: ${step.label}`, 'success');
      }
    });
  });

  container.querySelectorAll('[data-camp-api]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const cmp = state.campaigns.find((c) => c.id === btn.getAttribute('data-camp-api'));
      if (cmp) await dispatchCampaignViaApi(cmp);
    });
  });

  container.querySelectorAll('[data-camp-delete]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-camp-delete');
      state.campaigns = state.campaigns.filter((c) => c.id !== id);
      saveState();
      renderAll();
      showToast('تم حذف الحملة.', 'info');
    });
  });
}

function renderSquadQueue() {
  const user = getCurrentUser();
  const grid = document.getElementById('squad-queue-grid');
  if (!user || !grid) return;

  const ownerFilter = document.getElementById('squad-filter-owner').value;
  const platFilter = document.getElementById('squad-filter-platform').value;
  const typeFilter = document.getElementById('squad-filter-type').value;

  const items = state.campaigns
    .filter((c) => c.status === 'active' && (c.engineMode === 'squad' || c.engineMode === 'hybrid'))
    .filter((c) => {
      if (ownerFilter === 'friends') return c.ownerId !== user.id;
      if (ownerFilter === 'mine') return c.ownerId === user.id;
      return true;
    })
    .filter((c) => platFilter === 'all' || c.platform === platFilter)
    .map((c) => ({ campaign: c, step: resolveNextStepTarget(c) }))
    .filter(({ step }) => {
      if (!step) return false;
      if (typeFilter === 'all') return true;
      return step.stepKind === typeFilter;
    });

  if (items.length === 0) {
    grid.innerHTML = `<div class="empty-state">لا توجد مهام مطابقة للفلاتر الحالية في طابور تبادل الأصدقاء.</div>`;
    return;
  }

  grid.innerHTML = items
    .map(({ campaign, step }) => {
      const owner = getUserById(campaign.ownerId);
      const isMine = campaign.ownerId === user.id;
      const plat = PLATFORM_META[campaign.platform] || PLATFORM_META.instagram;
      const safeUrl = safeHttpUrl(step.url);

      return `
        <article class="squad-card">
          <div class="squad-card-top">
            <div class="squad-owner">
              <div class="squad-owner-avatar">${escapeHtml(owner?.avatar || '👤')}</div>
              <div>
                <strong>${escapeHtml(owner?.name || 'صديق')}</strong>
                <small dir="ltr">@${escapeHtml(owner?.username || 'friend')}</small>
              </div>
            </div>
            <span class="plat-badge"><span class="plat-dot ${plat.dotClass}"></span> ${plat.label}</span>
          </div>

          <div class="squad-target-box">
            <div class="squad-target-title">${escapeHtml(step.label)}</div>
            <div class="squad-target-url">${escapeHtml(safeUrl)}</div>
          </div>

          <div class="campaign-meta-row">
            <span>الدفعة القادمة: <strong>${formatCountdown(campaign.nextRunAt - Date.now())}</strong></span>
            <span>${isMine ? 'مهمتك (اختبار ذاتي)' : `المكافأة: +${step.rewardPoints} نقطة 💎`}</span>
          </div>

          <button type="button" class="btn ${isMine ? 'btn-secondary' : 'btn-emerald'} btn-full" data-execute-squad="${escapeHtml(campaign.id)}">
            ${step.stepKind === 'followers' ? '👤 تنفيذ المتابعة وفتح الرابط' : '❤️ تنفيذ اللايك وفتح الرابط'}
          </button>
        </article>
      `;
    })
    .join('');

  grid.querySelectorAll('[data-execute-squad]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cmp = state.campaigns.find((c) => c.id === btn.getAttribute('data-execute-squad'));
      if (!cmp) return;
      const step = resolveNextStepTarget(cmp);
      if (!step) return;

      const safeUrl = safeHttpUrl(step.url);
      if (safeUrl) {
        window.open(safeUrl, '_blank', 'noopener,noreferrer');
      }

      const isMine = cmp.ownerId === user.id;
      advanceCampaignStep(cmp, {
        executorName: user.name,
        viaLabel: isMine ? 'تنفيذ ذاتي' : 'تبادل الأصدقاء',
        logStatus: 'completed',
      });

      if (!isMine) {
        user.points = (user.points || 0) + step.rewardPoints;
        user.assistsCount = (user.assistsCount || 0) + 1;
        const owner = getUserById(cmp.ownerId);
        if (owner && owner.points >= 2) {
          owner.points -= 2;
        }
        showToast(`أحسنت! تم فتح الرابط واحتساب +${step.rewardPoints} نقطة لرصيدك 💎`, 'success');
      } else {
        showToast('تم فتح الرابط وتنفيذ خطوة من حملتك بنجاح.', 'info');
      }

      saveState();
      renderAll();
    });
  });
}

function renderTrackerProgress() {
  const user = getCurrentUser();
  const grid = document.getElementById('tracker-progress-grid');
  if (!user || !grid) return;

  const activeOrMine = state.campaigns.filter((c) => c.ownerId === user.id || c.status === 'active');
  if (activeOrMine.length === 0) {
    grid.innerHTML = `<div class="empty-state">لا توجد حملات قيد التتبع حالياً.</div>`;
    return;
  }

  grid.innerHTML = activeOrMine
    .map((c) => {
      const owner = getUserById(c.ownerId);
      const plat = PLATFORM_META[c.platform] || PLATFORM_META.instagram;
      const totalPct = Math.min(100, Math.round((c.completedTotal / Math.max(1, c.dailyTarget)) * 100));
      const videos = c.videos || [];
      const perVideoTarget = videos.length > 0 ? Math.max(1, Math.ceil(c.dailyTarget / videos.length)) : 1;
      const activeIdx = videos.length > 0 ? c.rotatorIndex % videos.length : -1;

      const videoBarsHtml = videos
        .map((v, idx) => {
          const vPct = Math.min(100, Math.round(((v.completed || 0) / perVideoTarget) * 100));
          return `
            <div class="video-progress-item">
              <div class="video-progress-head">
                <span class="video-url-text">فيديو #${idx + 1}: ${escapeHtml(v.url)}</span>
                <span>
                  ${idx === activeIdx && c.status === 'active' ? '<span class="next-pointer-tag">التالي</span> ' : ''}
                  <strong>${v.completed || 0} / ${perVideoTarget}</strong>
                </span>
              </div>
              <div class="progress-track"><div class="progress-fill" style="width: ${vPct}%"></div></div>
            </div>
          `;
        })
        .join('');

      return `
        <article class="tracker-camp-card">
          <div class="campaign-card-head">
            <span class="plat-badge"><span class="plat-dot ${plat.dotClass}"></span> ${plat.label} • ${escapeHtml(owner?.name || '')}</span>
            <span class="mono-digits chip">${c.status === 'active' ? formatCountdown(c.nextRunAt - Date.now()) : 'مكتمل'}</span>
          </div>
          <div class="campaign-meta-row">
            <span>التقدم العام للحملة</span>
            <strong>${c.completedTotal} / ${c.dailyTarget} (${totalPct}%)</strong>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width: ${totalPct}%"></div></div>

          ${
            c.profileUrl
              ? `<div class="campaign-meta-row">
                  <span>الحساب الأساسي (متابعين):</span>
                  <strong>${c.profileCompleted || 0} منفذ</strong>
                </div>`
              : ''
          }

          ${videos.length > 0 ? `<div class="video-progress-list">${videoBarsHtml}</div>` : ''}
        </article>
      `;
    })
    .join('');
}

function renderActivityLogs() {
  const tbody = document.getElementById('activity-log-tbody');
  if (!tbody) return;

  const platFilter = document.getElementById('log-filter-platform').value;
  const statusFilter = document.getElementById('log-filter-status').value;
  const query = document.getElementById('log-search').value.trim().toLowerCase();

  const rows = state.logs.filter((log) => {
    if (platFilter !== 'all' && log.platform !== platFilter) return false;
    if (statusFilter !== 'all' && log.status !== statusFilter) return false;
    if (
      query &&
      !log.actionText.toLowerCase().includes(query) &&
      !log.link.toLowerCase().includes(query)
    ) {
      return false;
    }
    return true;
  });

  if (rows.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:var(--text-secondary);padding:24px;">لا توجد عمليات مطابقة في السجل الزمني.</td></tr>`;
    return;
  }

  tbody.innerHTML = rows
    .map((log) => {
      const plat = PLATFORM_META[log.platform] || PLATFORM_META.instagram;
      const st = STATUS_LABELS[log.status] || STATUS_LABELS.completed;
      const safeUrl = safeHttpUrl(log.link);
      return `
        <tr>
          <td class="mono-digits">${escapeHtml(formatArabicTime(log.timestamp))}</td>
          <td><span class="plat-badge"><span class="plat-dot ${plat.dotClass}"></span> ${plat.label}</span></td>
          <td>${escapeHtml(log.actionText)}</td>
          <td>
            ${
              safeUrl
                ? `<a class="table-link" href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(safeUrl)}</a>`
                : '<span>—</span>'
            }
          </td>
          <td><span class="status-pill ${st.cls}">${st.text}</span></td>
        </tr>
      `;
    })
    .join('');
}

function updateLiveCountdowns() {
  const user = getCurrentUser();
  if (!user) return;

  const now = Date.now();
  const activeCampaigns = state.campaigns.filter((c) => c.status === 'active');

  // Auto-tick processing when countdown reaches zero
  if (state.autoTickEnabled) {
    let changed = false;
    for (const cmp of activeCampaigns) {
      if (cmp.nextRunAt <= now) {
        const isApi = cmp.engineMode === 'api';
        advanceCampaignStep(cmp, {
          executorName: isApi ? 'SMM API Auto' : 'المجدول الحي',
          viaLabel: isApi ? 'دفعة API تلقائية' : 'دفعة مجدولة تلقائياً',
          logStatus: isApi ? 'api_scheduled' : 'completed',
        });
        changed = true;
      }
    }
    if (changed) {
      saveState();
      renderAll();
    }
  }

  const nextCmp = state.campaigns
    .filter((c) => c.status === 'active')
    .sort((a, b) => a.nextRunAt - b.nextRunAt)[0];

  const heroCountdown = document.getElementById('hero-countdown');
  const heroNextTarget = document.getElementById('hero-next-target');
  const spotlightCountdown = document.getElementById('spotlight-countdown');
  const spotlightTitle = document.getElementById('spotlight-title');
  const spotlightDesc = document.getElementById('spotlight-desc');

  if (!nextCmp) {
    heroCountdown.textContent = '--:--';
    heroNextTarget.textContent = 'لا توجد دفعات مجدولة حالياً';
    spotlightCountdown.textContent = '00:00';
    spotlightTitle.textContent = 'لا توجد حملات نشطة';
    spotlightDesc.textContent = 'أنشئ حملة من المجدول الذكي لتبدأ الدفعات التلقائية فوراً.';
    return;
  }

  const formatted = formatCountdown(nextCmp.nextRunAt - now);
  const step = resolveNextStepTarget(nextCmp);
  const plat = PLATFORM_META[nextCmp.platform]?.label || nextCmp.platform;

  heroCountdown.textContent = formatted;
  heroNextTarget.textContent = `${plat}: ${step ? step.label : 'دفعة قادمة'}`;
  spotlightCountdown.textContent = formatted;
  spotlightTitle.textContent = `الدفعة القادمة: ${plat} — ${step ? step.label : ''}`;
  spotlightDesc.textContent = step?.url ? `الرابط التالي في التناوب: ${step.url}` : '';
}

function renderAll() {
  renderHeaderAndKpis();
  renderVideoRotator();
  renderMyCampaigns();
  renderSquadQueue();
  renderTrackerProgress();
  renderActivityLogs();
  updateLiveCountdowns();
}

/* ---------- Settings & Social Profiles ---------- */
function loadUserSettingsIntoForms(user) {
  const api = user.apiConfig || {};
  document.getElementById('set-api-url').value = api.apiUrl || '';
  document.getElementById('set-api-key').value = api.apiKey || '';
  document.getElementById('set-service-likes').value = api.serviceLikes || '101';
  document.getElementById('set-service-followers').value = api.serviceFollowers || '202';
  document.getElementById('set-dry-run').checked = api.dryRun !== false;

  const p = user.profiles || {};
  document.getElementById('prof-ig-handle').value = p.instagram?.handle || '';
  document.getElementById('prof-ig-url').value = p.instagram?.url || '';
  document.getElementById('prof-tt-handle').value = p.tiktok?.handle || '';
  document.getElementById('prof-tt-url').value = p.tiktok?.url || '';
  document.getElementById('prof-yt-handle').value = p.youtube?.handle || '';
  document.getElementById('prof-yt-url').value = p.youtube?.url || '';
  document.getElementById('prof-fb-handle').value = p.facebook?.handle || '';
  document.getElementById('prof-fb-url').value = p.facebook?.url || '';

  document.getElementById('auto-tick-toggle').checked = state.autoTickEnabled !== false;
}

function setupSettingsAndFilterEvents() {
  document.getElementById('toggle-api-key-btn').addEventListener('click', () => {
    const input = document.getElementById('set-api-key');
    const isPass = input.type === 'password';
    input.type = isPass ? 'text' : 'password';
    document.getElementById('toggle-api-key-btn').textContent = isPass ? 'إخفاء' : 'إظهار';
  });

  document.getElementById('api-settings-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const user = getCurrentUser();
    if (!user) return;
    user.apiConfig = {
      apiUrl: document.getElementById('set-api-url').value.trim(),
      apiKey: document.getElementById('set-api-key').value.trim(),
      serviceLikes: document.getElementById('set-service-likes').value.trim() || '101',
      serviceFollowers: document.getElementById('set-service-followers').value.trim() || '202',
      dryRun: document.getElementById('set-dry-run').checked,
    };
    saveState();
    renderHeaderAndKpis();
    showToast('تم حفظ إعدادات موصل الـ API بنجاح.', 'success');
  });

  document.getElementById('test-api-btn').addEventListener('click', async () => {
    const apiUrl = document.getElementById('set-api-url').value.trim();
    const apiKey = document.getElementById('set-api-key').value.trim();
    const dryRun = document.getElementById('set-dry-run').checked || !apiUrl;
    const res = await callDripApi({ action: 'test', apiUrl, apiKey, dryRun });
    showToast(res.ok ? 'اتصال /api/drip ناجح!' : res.data?.error || 'تعذر الاختبار', res.ok ? 'success' : 'error');
  });

  document.getElementById('sample-drip-btn').addEventListener('click', async () => {
    const apiUrl = document.getElementById('set-api-url').value.trim();
    const apiKey = document.getElementById('set-api-key').value.trim();
    const dryRun = document.getElementById('set-dry-run').checked || !apiUrl;
    const service = document.getElementById('set-service-likes').value.trim() || '101';

    const res = await callDripApi({
      action: 'add',
      apiUrl,
      apiKey,
      service,
      links: [
        'https://www.instagram.com/reel/sample-video-1/',
        'https://www.instagram.com/reel/sample-video-2/',
      ],
      quantity: 1,
      runs: 10,
      interval: 10,
      platform: 'instagram',
      targetType: 'likes',
      dryRun,
    });
    showToast(
      res.ok ? `تمت جدولة عينة Drip-Feed (Order #${res.data.order})` : res.data?.error || 'فشل الإرسال',
      res.ok ? 'success' : 'error'
    );
  });

  document.getElementById('social-profiles-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const user = getCurrentUser();
    if (!user) return;
    user.profiles = {
      instagram: {
        handle: document.getElementById('prof-ig-handle').value.trim(),
        url: safeHttpUrl(document.getElementById('prof-ig-url').value),
      },
      tiktok: {
        handle: document.getElementById('prof-tt-handle').value.trim(),
        url: safeHttpUrl(document.getElementById('prof-tt-url').value),
      },
      youtube: {
        handle: document.getElementById('prof-yt-handle').value.trim(),
        url: safeHttpUrl(document.getElementById('prof-yt-url').value),
      },
      facebook: {
        handle: document.getElementById('prof-fb-handle').value.trim(),
        url: safeHttpUrl(document.getElementById('prof-fb-url').value),
      },
    };
    saveState();
    showToast('تم حفظ روابط حساباتك الاجتماعية بنجاح.', 'success');
  });

  // Filters & Tracker controls
  ['squad-filter-owner', 'squad-filter-platform', 'squad-filter-type'].forEach((id) => {
    document.getElementById(id).addEventListener('change', renderSquadQueue);
  });
  ['log-filter-platform', 'log-filter-status'].forEach((id) => {
    document.getElementById(id).addEventListener('change', renderActivityLogs);
  });
  document.getElementById('log-search').addEventListener('input', renderActivityLogs);

  document.getElementById('auto-tick-toggle').addEventListener('change', (e) => {
    state.autoTickEnabled = e.target.checked;
    saveState();
  });

  document.getElementById('export-logs-btn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state.logs, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `social-growth-logs-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById('clear-logs-btn').addEventListener('click', () => {
    state.logs = [];
    saveState();
    renderActivityLogs();
    showToast('تم مسح السجل الزمني.', 'info');
  });

  document.querySelectorAll('.nav-pill').forEach((pill) => {
    pill.addEventListener('click', () => switchTab(pill.getAttribute('data-tab')));
  });
}

/* ---------- Bootstrap ---------- */
function init() {
  setupAuthEvents();
  setupSchedulerEvents();
  setupSettingsAndFilterEvents();
  syncViewMode();
  setInterval(updateLiveCountdowns, 1000);
}

init();
