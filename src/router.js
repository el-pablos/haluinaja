/**
 * HaluinAja — Simple client-side router
 * Uses History API for SPA navigation
 */

const routes = new Map();
let currentRoute = null;
let currentCleanup = null;

/**
 * Register a route handler
 * @param {string} pattern - Route pattern (e.g. '/', '/p/:id')
 * @param {function} handler - Returns HTMLElement or { element, cleanup }
 */
export function register(pattern, handler) {
  routes.set(pattern, handler);
}

/**
 * Match a path against a pattern and extract params
 */
function matchRoute(pattern, path) {
  if (pattern === path) return {};
  const patternParts = pattern.split('/');
  const pathParts = path.split('/');
  if (patternParts.length !== pathParts.length) return null;
  const params = {};
  for (let i = 0; i < patternParts.length; i++) {
    if (patternParts[i].startsWith(':')) {
      params[patternParts[i].slice(1)] = decodeURIComponent(pathParts[i]);
    } else if (patternParts[i] !== pathParts[i]) {
      return null;
    }
  }
  return params;
}

/**
 * Find matching route
 */
function findRoute(path) {
  // Try exact match first
  if (routes.has(path)) {
    return { handler: routes.get(path), params: {} };
  }
  // Try pattern matching
  for (const [pattern, handler] of routes) {
    const params = matchRoute(pattern, path);
    if (params) return { handler, params };
  }
  return null;
}

/**
 * Navigate to a path
 */
export function navigate(path) {
  if (path === window.location.pathname) {
    window.scrollTo(0, 0);
    return;
  }
  history.pushState({}, '', path);
  render();
}

/**
 * Replace current path (no history entry)
 */
export function replace(path) {
  history.replaceState({}, '', path);
  render();
}

/**
 * Render current route
 */
async function render() {
  const path = window.location.pathname || '/';
  const match = findRoute(path);

  // Cleanup previous route
  if (currentCleanup) {
    try { currentCleanup(); } catch {}
    currentCleanup = null;
  }

  const app = document.getElementById('app');
  if (!app) return;

  if (!match) {
    // 404 — redirect to home
    history.replaceState({}, '', '/');
    render();
    return;
  }

  currentRoute = path;
  window.scrollTo(0, 0);

  try {
    const result = await match.handler(match.params);
    if (result instanceof HTMLElement) {
      app.innerHTML = '';
      app.appendChild(result);
    } else if (result && result.element) {
      app.innerHTML = '';
      app.appendChild(result.element);
      currentCleanup = result.cleanup || null;
    }
  } catch (err) {
    console.error('Route render error:', err);
    app.innerHTML = '<div class="empty-state"><div class="icon">😅</div><div class="title">Ada yang salah</div><div class="desc">Coba refresh halaman</div></div>';
  }

  // Dispatch hydrated event
  window.dispatchEvent(new CustomEvent('haluinaja:routechange', { detail: { path } }));
}

/**
 * Initialize router
 */
export function initRouter() {
  window.addEventListener('popstate', render);
  render();
}

/**
 * Get current path
 */
export function getCurrentPath() {
  return window.location.pathname || '/';
}

/**
 * Create a link element that navigates via router
 */
export function link(path, children, className = '') {
  const a = document.createElement('a');
  a.href = path;
  a.className = className;
  if (typeof children === 'string') {
    a.textContent = children;
  } else if (Array.isArray(children)) {
    children.forEach(c => a.appendChild(c));
  } else if (children instanceof HTMLElement) {
    a.appendChild(children);
  }
  a.addEventListener('click', (e) => {
    e.preventDefault();
    navigate(path);
  });
  return a;
}
