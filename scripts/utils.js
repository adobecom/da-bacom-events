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

const IMAGE_EXT = /\.(avif|gif|jpe?g|png|svg|webp)$/i;

function backgroundPicture(url, doc) {
  const { origin, pathname } = new URL(url, window.location.href);
  const base = `${origin}${pathname}`;
  const ext = pathname.split('.').pop().toLowerCase();
  const format = ext === 'jpeg' ? 'jpg' : ext;
  const picture = doc.createElement('picture');
  [['(min-width: 600px)', 2000], ['', 750]].forEach(([media, width]) => {
    const source = doc.createElement('source');
    source.type = 'image/webp';
    source.srcset = `${base}?width=${width}&format=webply&optimize=medium`;
    if (media) source.media = media;
    picture.append(source);
  });
  const img = doc.createElement('img');
  img.src = `${base}?width=2000&format=${format}&optimize=medium`;
  img.alt = '';
  img.loading = 'lazy';
  picture.append(img);
  return picture;
}

function metadataValue(key, value, doc) {
  const cell = doc.createElement('div');
  if (key === 'background' && /^https?:\/\//.test(value)) {
    const { pathname } = new URL(value);
    if (IMAGE_EXT.test(pathname)) {
      cell.append(backgroundPicture(value, doc));
    } else {
      const link = doc.createElement('a');
      link.href = value;
      link.textContent = value;
      cell.append(link);
    }
  } else {
    cell.textContent = value;
  }
  return cell;
}

/**
 * The delivery service for this site turns each Section Metadata block into
 * classes and data-* attributes on the section. Milo resets section classes and
 * only reads Section Metadata blocks, so rebuild the block before Milo runs.
 * Works on the page and on fragment documents.
 */
export function restoreSectionMetadata(doc = document) {
  if (doc?.nodeType !== Node.DOCUMENT_NODE) return;
  const main = doc.querySelector('body > main');
  const sections = main ? main.querySelectorAll(':scope > div') : doc.querySelectorAll('body > div');
  sections.forEach((section) => {
    if (section.querySelector(':scope > .section-metadata')) return;
    const rows = [];
    if (section.classList.length) rows.push(['style', [...section.classList].join(', ')]);
    Object.entries(section.dataset).forEach(([key, value]) => {
      rows.push([key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`), value]);
    });
    if (!rows.length) return;
    const block = doc.createElement('div');
    block.className = 'section-metadata';
    rows.forEach(([key, value]) => {
      const row = doc.createElement('div');
      const name = doc.createElement('div');
      name.textContent = key;
      row.append(name, metadataValue(key, value, doc));
      block.append(row);
    });
    section.removeAttribute('class');
    Object.keys(section.dataset).forEach((key) => { delete section.dataset[key]; });
    section.append(block);
  });
}

export const LIBS = setLibs();
export const EVENT_LIBS = setEventLibs();
