const NON_PROD_HOSTS = ['.aem.', '.hlx.', '.stage.', 'local', '.da.'];

export function setLibs(location = window.location) {
  const { hostname, search } = location;
  if (!NON_PROD_HOSTS.some((i) => hostname.includes(i))) return '/libs';
  const branch = new URLSearchParams(search).get('milolibs') || 'main';
  if (!/^[a-zA-Z0-9_-]+$/.test(branch)) throw new Error('Invalid branch name.');
  if (branch === 'local') return 'http://localhost:6456/libs';
  if (branch === 'main' && hostname.includes('.stage.')) return '/libs';
  return branch.includes('--') ? `https://${branch}.aem.live/libs` : `https://${branch}--milo--adobecom.aem.live/libs`;
}

export function setEventLibs(location = window.location) {
  const version = 'v1';
  const { hostname, search } = location;
  if (!NON_PROD_HOSTS.some((i) => hostname.includes(i))) return `/event-libs/${version}`;
  const branch = new URLSearchParams(search).get('eventlibs') || 'main';
  if (!/^[a-zA-Z0-9_-]+$/.test(branch.replace('--', '-'))) throw new Error('Invalid branch name.');
  if (branch === 'local') return `http://localhost:3868/event-libs/${version}`;
  if (branch === 'main' && hostname.includes('.stage.')) return `/event-libs/${version}`;
  return branch.includes('--') ? `https://${branch}.aem.live/event-libs/${version}` : `https://${branch}--event-libs--adobecom.aem.live/event-libs/${version}`;
}

export const LIBS = setLibs();
export const EVENT_LIBS = setEventLibs();
