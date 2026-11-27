import { metric } from '@vercel/functions';

const ALLOWED_ACTIONS = new Set(['add', 'balance', 'services', 'status', 'test']);
const ALLOWED_PLATFORMS = new Set(['instagram', 'tiktok', 'youtube', 'facebook']);

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Cache-Control': 'no-store, max-age=0',
  };
}

function jsonResponse(payload, status = 200) {
  return Response.json(payload, {
    status,
    headers: corsHeaders(),
  });
}

function maskKey(key) {
  if (!key || typeof key !== 'string') return '';
  if (key.length <= 6) return '***';
  return `${key.slice(0, 3)}***${key.slice(-3)}`;
}

function isBlockedHost(hostname) {
  const host = hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    return true;
  }

  // Block private IPv4 ranges
  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const [, a, b] = ipv4Match.map(Number);
    if (
      a === 10 ||
      a === 127 ||
      a === 0 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168)
    ) {
      return true;
    }
  }
  return false;
}

function validateExternalApiUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') {
      return { valid: false, reason: 'يجب أن يبدأ رابط الـ API بـ https://' };
    }
    if (isBlockedHost(parsed.hostname)) {
      return { valid: false, reason: 'عنوان الخادم غير مسموح به لأسباب أمنية' };
    }
    return { valid: true, url: parsed.toString() };
  } catch {
    return { valid: false, reason: 'صيغة رابط الـ API غير صالحة' };
  }
}

async function parseRequestBody(request) {
  const contentType = (request.headers.get('content-type') || '').toLowerCase();
  if (contentType.includes('application/x-www-form-urlencoded')) {
    const text = await request.text();
    const params = new URLSearchParams(text);
    const obj = Object.fromEntries(params.entries());
    if (typeof obj.links === 'string') {
      try {
        obj.links = JSON.parse(obj.links);
      } catch {
        obj.links = obj.links
          .split(/[\n,]+/)
          .map((s) => s.trim())
          .filter(Boolean);
      }
    }
    return obj;
  }

  try {
    return await request.json();
  } catch {
    return null;
  }
}

function buildRotatedDripPlan({ link, links, quantity, runs, intervalMinutes }) {
  const cleanLinks = Array.isArray(links)
    ? links.map((item) => String(item).trim()).filter(Boolean)
    : [];
  const targets = cleanLinks.length > 0 ? cleanLinks : link ? [String(link).trim()] : [];

  const safeRuns = Math.max(1, Math.min(500, Number.parseInt(runs, 10) || 1));
  const safeInterval = Math.max(1, Math.min(10080, Number.parseInt(intervalMinutes, 10) || 10));
  const safeQtyPerRun = Math.max(1, Math.min(100000, Number.parseInt(quantity, 10) || 1));

  const now = Date.now();
  const schedulePreview = [];
  const perTargetSummary = new Map();

  for (let i = 0; i < targets.length; i += 1) {
    perTargetSummary.set(targets[i], { link: targets[i], allocatedRuns: 0, allocatedQuantity: 0 });
  }

  for (let runIndex = 0; runIndex < safeRuns; runIndex += 1) {
    const targetUrl = targets[runIndex % targets.length];
    const runAtMs = now + runIndex * safeInterval * 60 * 1000;
    const entry = perTargetSummary.get(targetUrl);
    entry.allocatedRuns += 1;
    entry.allocatedQuantity += safeQtyPerRun;

    if (schedulePreview.length < 24) {
      schedulePreview.push({
        run: runIndex + 1,
        link: targetUrl,
        quantity: safeQtyPerRun,
        intervalMinutes: safeInterval,
        scheduledAt: new Date(runAtMs).toISOString(),
      });
    }
  }

  return {
    targets,
    runs: safeRuns,
    interval: safeInterval,
    quantityPerRun: safeQtyPerRun,
    totalQuantity: safeRuns * safeQtyPerRun,
    totalDurationMinutes: (safeRuns - 1) * safeInterval,
    perTargetDistribution: Array.from(perTargetSummary.values()),
    schedulePreview,
  };
}

async function forwardSmmRequest(apiUrl, params) {
  const body = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') {
      body.set(k, String(v));
    }
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const upstream = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
      },
      body: body.toString(),
      signal: controller.signal,
    });

    const rawText = await upstream.text();
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = { raw: rawText.slice(0, 500) };
    }

    return {
      ok: upstream.ok && !parsed?.error,
      status: upstream.status,
      data: parsed,
    };
  } finally {
    clearTimeout(timeout);
  }
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: corsHeaders() });
}

export async function GET() {
  return jsonResponse({
    ok: true,
    service: 'SocialGrowth Hub — Serverless Drip-Feed Connector',
    standard: 'SMM Panel API v2',
    endpoint: '/api/drip',
    supportedActions: Array.from(ALLOWED_ACTIONS),
    requiredFieldsForAdd: ['link (or links[])', 'quantity', 'runs', 'interval'],
    optionalFields: ['apiUrl', 'apiKey', 'service', 'platform', 'targetType', 'dryRun'],
    timestamp: new Date().toISOString(),
  });
}

export async function POST(request) {
  const startedAt = performance.now();
  let metricMode = 'simulation';

  try {
    const body = await parseRequestBody(request);
    if (!body || typeof body !== 'object') {
      metric('drip.dispatched', 1, { outcome: 'bad_request', mode: metricMode, action: 'unknown' });
      return jsonResponse({ ok: false, error: 'صيغة الطلب غير صالحة (JSON أو Form مطلوب)' }, 400);
    }

    const action = String(body.action || 'add').toLowerCase();
    if (!ALLOWED_ACTIONS.has(action)) {
      metric('drip.dispatched', 1, { outcome: 'bad_request', mode: metricMode, action: 'invalid' });
      return jsonResponse({ ok: false, error: `الأمر غير مدعوم: ${action}` }, 400);
    }

    const apiUrl = String(body.apiUrl || '').trim();
    const apiKey = String(body.apiKey || '').trim();
    const isDemoOrDryRun = Boolean(body.dryRun) || !apiUrl || apiUrl.toLowerCase() === 'demo';
    metricMode = isDemoOrDryRun ? 'simulation' : 'live';

    // Handle balance / test connection / services / status
    if (action === 'test' || action === 'balance' || action === 'services' || action === 'status') {
      if (isDemoOrDryRun) {
        metric('drip.dispatched', 1, { outcome: 'success', mode: 'simulation', action });
        return jsonResponse({
          ok: true,
          mode: 'simulation',
          action,
          balance: '125.50',
          currency: 'USD',
          message: 'الاتصال بوضع المحاكاة الآمن يعمل بنجاح ومستعد لاستقبال أوامر Drip-Feed.',
          checkedAt: new Date().toISOString(),
        });
      }

      const urlCheck = validateExternalApiUrl(apiUrl);
      if (!urlCheck.valid) {
        metric('drip.dispatched', 1, { outcome: 'validation_error', mode: 'live', action });
        return jsonResponse({ ok: false, error: urlCheck.reason }, 400);
      }
      if (!apiKey) {
        metric('drip.dispatched', 1, { outcome: 'validation_error', mode: 'live', action });
        return jsonResponse({ ok: false, error: 'مفتاح الـ API (apiKey) مطلوب للاتصال المباشر.' }, 400);
      }

      const smmAction = action === 'test' ? 'balance' : action;
      const upstreamPayload = {
        key: apiKey,
        action: smmAction,
        ...(action === 'status' && body.order ? { order: body.order } : {}),
      };

      const result = await forwardSmmRequest(urlCheck.url, upstreamPayload);
      metric('drip.dispatched', 1, {
        outcome: result.ok ? 'success' : 'upstream_error',
        mode: 'live',
        action,
      });

      return jsonResponse(
        {
          ok: result.ok,
          mode: 'live',
          action: smmAction,
          upstreamStatus: result.status,
          response: result.data,
          checkedAt: new Date().toISOString(),
        },
        result.ok ? 200 : 502
      );
    }

    // action === 'add' (SMM Panel API v2 Drip-Feed)
    const platform = ALLOWED_PLATFORMS.has(String(body.platform || '').toLowerCase())
      ? String(body.platform).toLowerCase()
      : 'instagram';
    const targetType = String(body.targetType || 'likes');
    const service = String(body.service || '101').trim();
    const runs = Number.parseInt(body.runs, 10);
    const interval = Number.parseInt(body.interval, 10);
    const quantity = Number.parseInt(body.quantity, 10);

    if (!Number.isFinite(runs) || runs < 1 || runs > 500) {
      metric('drip.dispatched', 1, { outcome: 'validation_error', mode: metricMode, action });
      return jsonResponse({ ok: false, error: 'معامل runs يجب أن يكون رقماً بين 1 و 500.' }, 400);
    }
    if (!Number.isFinite(interval) || interval < 1 || interval > 10080) {
      metric('drip.dispatched', 1, { outcome: 'validation_error', mode: metricMode, action });
      return jsonResponse({ ok: false, error: 'معامل interval بالدقائق يجب أن يكون بين 1 و 10080.' }, 400);
    }

    const plan = buildRotatedDripPlan({
      link: body.link,
      links: body.links,
      quantity: Number.isFinite(quantity) && quantity > 0 ? quantity : 1,
      runs,
      intervalMinutes: interval,
    });

    if (plan.targets.length === 0) {
      metric('drip.dispatched', 1, { outcome: 'validation_error', mode: metricMode, action });
      return jsonResponse({ ok: false, error: 'يجب توفير رابط واحد على الأقل (link أو links).' }, 400);
    }

    const smmPayloads = plan.perTargetDistribution.map((dist) => ({
      key: isDemoOrDryRun ? 'SIMULATION_KEY' : maskKey(apiKey),
      action: 'add',
      service,
      link: dist.link,
      quantity: plan.quantityPerRun,
      runs: dist.allocatedRuns,
      interval: plan.interval * (plan.targets.length > 1 ? plan.targets.length : 1),
    }));

    if (isDemoOrDryRun) {
      const simOrderId = Math.floor(100000 + Math.random() * 900000);
      metric('drip.dispatched', 1, { outcome: 'success', mode: 'simulation', action });
      return jsonResponse({
        ok: true,
        mode: 'simulation',
        standard: 'SMM Panel API v2',
        order: simOrderId,
        platform,
        targetType,
        summary: {
          runs: plan.runs,
          intervalMinutes: plan.interval,
          quantityPerRun: plan.quantityPerRun,
          totalQuantity: plan.totalQuantity,
          totalDurationMinutes: plan.totalDurationMinutes,
          rotatedLinksCount: plan.targets.length,
        },
        perTargetDistribution: plan.perTargetDistribution,
        schedulePreview: plan.schedulePreview,
        smmPayloads,
        dispatchedAt: new Date().toISOString(),
      });
    }

    // Live SMM Panel API v2 dispatch
    const urlCheck = validateExternalApiUrl(apiUrl);
    if (!urlCheck.valid) {
      metric('drip.dispatched', 1, { outcome: 'validation_error', mode: 'live', action });
      return jsonResponse({ ok: false, error: urlCheck.reason }, 400);
    }
    if (!apiKey) {
      metric('drip.dispatched', 1, { outcome: 'validation_error', mode: 'live', action });
      return jsonResponse({ ok: false, error: 'مفتاح الـ API مطلوب للإرسال المباشر.' }, 400);
    }

    const upstreamResults = [];
    for (const dist of plan.perTargetDistribution) {
      const effectiveInterval = plan.interval * (plan.targets.length > 1 ? plan.targets.length : 1);
      const upstreamRes = await forwardSmmRequest(urlCheck.url, {
        key: apiKey,
        action: 'add',
        service,
        link: dist.link,
        quantity: plan.quantityPerRun,
        runs: dist.allocatedRuns,
        interval: effectiveInterval,
      });
      upstreamResults.push({
        link: dist.link,
        runs: dist.allocatedRuns,
        interval: effectiveInterval,
        ...upstreamRes,
      });
    }

    const allSucceeded = upstreamResults.every((r) => r.ok);
    metric('drip.dispatched', 1, {
      outcome: allSucceeded ? 'success' : 'partial_or_error',
      mode: 'live',
      action,
    });

    return jsonResponse(
      {
        ok: allSucceeded,
        mode: 'live',
        standard: 'SMM Panel API v2',
        order: upstreamResults[0]?.data?.order ?? null,
        orders: upstreamResults.map((r) => ({ link: r.link, order: r.data?.order ?? null, ok: r.ok, data: r.data })),
        summary: {
          runs: plan.runs,
          intervalMinutes: plan.interval,
          quantityPerRun: plan.quantityPerRun,
          totalQuantity: plan.totalQuantity,
          rotatedLinksCount: plan.targets.length,
        },
        smmPayloads,
        dispatchedAt: new Date().toISOString(),
      },
      allSucceeded ? 200 : 502
    );
  } catch (error) {
    console.error('Error in /api/drip handler:', error);
    metric('drip.dispatched', 1, { outcome: 'error', mode: metricMode, action: 'exception' });
    return jsonResponse(
      {
        ok: false,
        error: error?.name === 'AbortError' ? 'انتهت مهلة الاتصال بخادم الـ SMM الخارجي.' : 'حدث خطأ غير متوقع في الخادم.',
      },
      500
    );
  } finally {
    metric('drip.duration_ms', performance.now() - startedAt, { mode: metricMode });
  }
}
