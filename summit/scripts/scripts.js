/*
 * Copyright 2022 Adobe. All rights reserved.
 * This file is licensed to you under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License. You may obtain a copy
 * of the License at http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software distributed under
 * the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
 * OF ANY KIND, either express or implied. See the License for the specific language
 * governing permissions and limitations under the License.
 */

import { LIBS, EVENT_LIBS } from './utils.js';

const E_CONFIG = { cmsType: 'DA' };
const EVENT_BLOCKS_OVERRIDE = [
  // pick your own subset of blocks if preferred
];

const [{
  loadArea,
  setConfig,
  loadLana,
  loadIms,
  getConfig,
  getLocale,
}, {
  setEventConfig,
  decorateEvent,
  getSusiOptions,
  getMetadata,
  EVENT_BLOCKS,
  EVENT_BLOCKS_C2,
  processAutoBlockLinks,
  initMiloSiteRedesignOverride,
}] = await Promise.all([
  import(`${LIBS}/utils/utils.js`),
  import(`${EVENT_LIBS}/libs.js`),
]);

function decorateArea(area = document) {
  const eagerLoad = (parent, selector) => {
    const img = parent.querySelector(selector);
    img?.removeAttribute('loading');
  };

  (async function loadLCPImage() {
    const marquee = area.querySelector('.marquee');
    if (!marquee) {
      eagerLoad(area, 'img');
      return;
    }

    // First image of first row
    eagerLoad(marquee, 'div:first-child img');
    // Last image of last column of last row
    eagerLoad(marquee, 'div:last-child > div:last-child img');
  }());

  processAutoBlockLinks(area);
  initMiloSiteRedesignOverride();

  if (!getMetadata('event-id')) return;
  decorateEvent(area);
}

// Top-level pages (e.g. /summit) get images as ./media_..., which resolve to the domain root.
// Prefix them with the content root so they load from /summit/media_... like deeper pages do.
function replaceDotMedia(area = document) {
  const { prefix } = getLocale(getConfig().locales);
  const pathSeg = new URL(window.location).pathname.split('/').length;
  if ((prefix === '' && pathSeg >= 3) || (prefix !== '' && pathSeg >= 4)) return;
  const resetAttributeBase = (tag, attr) => {
    area.querySelectorAll(`${tag}[${attr}^="./media_"]`).forEach((el) => {
      el[attr] = new URL(`${getConfig().contentRoot}${el.getAttribute(attr).substring(1)}`, window.location).href;
    });
  };
  resetAttributeBase('img', 'src');
  resetAttributeBase('source', 'srcset');
}

const CODE_ROOT = '/summit';
const CONTENT_ROOT = '/summit';
const STYLES = `${CODE_ROOT}/styles/styles.css`;

const IS_C2 = getMetadata('foundation') === 'c2';

// Add any config options.
const CONFIG = {
  codeRoot: CODE_ROOT,
  contentRoot: CONTENT_ROOT,
  imsClientId: 'bacom',
  imsScope: 'AdobeID,openid,gnav,pps.read,firefly_api,additional_info.roles,read_organizations,account_cluster.read',
  uniqueSiteId: 'da-bacom-events',
  local: {
    pdfViewerClientId: '3b685312b5784de6943647df19f1f492',
    pdfViewerReportSuite: 'adbadobedxqa',
  },
  page: {
    pdfViewerClientId: 'ce759fc714064892aec63d71b39b6f3e',
    pdfViewerReportSuite: 'adbadobedxqa',
  },
  live: {
    pdfViewerClientId: 'c4728f7d1a344f74b04252d1259a986c',
    pdfViewerReportSuite: 'adbadobedxqa',
  },
  stage: {
    edgeConfigId: '7d1ba912-10b6-4384-a8ff-4bfb1178e869',
    pdfViewerClientId: '1573324fdb644866b51580fbaa5b6465',
    pdfViewerReportSuite: 'adbadobedxqa',
  },
  prod: {
    edgeConfigId: '65acfd54-d9fe-405c-ba04-8342d6782ab0',
    pdfViewerClientId: '16769f4e1e7b4e3b94c1ed23eafb8870',
    pdfViewerReportSuite: 'adbadobenonacdcprod,adbadobedxprod,adbadobeprototype',
  },
  locales: {
    '': { ietf: 'en-US', tk: 'hah7vzn.css' },
    africa: { ietf: 'en', tk: 'hah7vzn.css', base: '' },
    ara: { ietf: 'ar', tk: 'qxw8hzm.css', dir: 'rtl' },
    at: { ietf: 'de-AT', tk: 'hah7vzn.css', exl: 'de', base: 'de' },
    au: { ietf: 'en-AU', tk: 'hah7vzn.css' },
    be_en: { ietf: 'en-BE', tk: 'hah7vzn.css', base: '' },
    be_fr: { ietf: 'fr-BE', tk: 'hah7vzn.css', exl: 'fr', base: 'fr' },
    be_nl: { ietf: 'nl-BE', tk: 'qxw8hzm.css', exl: 'nl' },
    bg: { ietf: 'bg-BG', tk: 'qxw8hzm.css', base: '' },
    br: { ietf: 'pt-BR', tk: 'hah7vzn.css', exl: 'pt-br', base: 'pt' },
    ca_fr: { ietf: 'fr-CA', tk: 'hah7vzn.css', exl: 'fr', base: 'fr' },
    ca: { ietf: 'en-CA', tk: 'hah7vzn.css', base: '' },
    ch_de: { ietf: 'de-CH', tk: 'hah7vzn.css', exl: 'de', base: 'de' },
    ch_fr: { ietf: 'fr-CH', tk: 'hah7vzn.css', exl: 'fr', base: 'fr' },
    ch_it: { ietf: 'it-CH', tk: 'hah7vzn.css', exl: 'it', base: 'it' },
    cn: { ietf: 'zh-CN', tk: 'qxw8hzm', exl: 'zh-hans', base: '' },
    cy_en: { ietf: 'en-CY', tk: 'hah7vzn.css' },
    cz: { ietf: 'cs-CZ', tk: 'qxw8hzm.css', base: '' },
    de: { ietf: 'de-DE', tk: 'hah7vzn.css', exl: 'de' },
    dk: { ietf: 'da-DK', tk: 'qxw8hzm.css', base: '' },
    ee: { ietf: 'et-EE', tk: 'qxw8hzm.css', base: '' },
    el: { ietf: 'el', tk: 'qxw8hzm.css' },
    es: { ietf: 'es-ES', tk: 'hah7vzn.css', exl: 'es' },
    fi: { ietf: 'fi-FI', tk: 'qxw8hzm.css', base: '' },
    fr: { ietf: 'fr-FR', tk: 'hah7vzn.css', exl: 'fr' },
    gr_el: { ietf: 'el', tk: 'qxw8hzm.css' },
    gr_en: { ietf: 'en-GR', tk: 'hah7vzn.css', base: '' },
    hk_en: { ietf: 'en-HK', tk: 'hah7vzn.css', base: '' },
    hk_zh: { ietf: 'zh-HK', tk: 'jay0ecd', exl: 'zh-hant' },
    hu: { ietf: 'hu-HU', tk: 'qxw8hzm.css' },
    id_en: { ietf: 'en', tk: 'hah7vzn.css', base: '' },
    id_id: { ietf: 'id', tk: 'qxw8hzm.css' },
    ie: { ietf: 'en-GB', tk: 'hah7vzn.css', base: '' },
    il_en: { ietf: 'en-IL', tk: 'hah7vzn.css', base: '' },
    il_he: { ietf: 'he', tk: 'qxw8hzm.css', dir: 'rtl' },
    in_hi: { ietf: 'hi', tk: 'qxw8hzm.css' },
    in: { ietf: 'en-IN', tk: 'hah7vzn.css' },
    it: { ietf: 'it-IT', tk: 'hah7vzn.css', exl: 'it' },
    jp: { ietf: 'ja-JP', tk: 'dvg6awq', exl: 'ja' },
    kr: { ietf: 'ko-KR', tk: 'qjs5sfm', exl: 'ko' },
    la: { ietf: 'es-LA', tk: 'hah7vzn.css', exl: 'es', base: 'es' },
    langstore: { ietf: 'en-US', tk: 'hah7vzn.css' },
    lt: { ietf: 'lt-LT', tk: 'qxw8hzm.css' },
    lu_de: { ietf: 'de-LU', tk: 'hah7vzn.css', exl: 'de', base: 'de' },
    lu_en: { ietf: 'en-LU', tk: 'hah7vzn.css', base: '' },
    lu_fr: { ietf: 'fr-LU', tk: 'hah7vzn.css', exl: 'fr', base: 'fr' },
    lv: { ietf: 'lv-LV', tk: 'qxw8hzm.css' },
    mena_ar: { ietf: 'ar', tk: 'qxw8hzm.css', dir: 'rtl' },
    mena_en: { ietf: 'en', tk: 'hah7vzn.css', base: '' },
    mt: { ietf: 'en-MT', tk: 'hah7vzn.css' },
    my_en: { ietf: 'en-GB', tk: 'hah7vzn.css', base: '' },
    my_ms: { ietf: 'ms', tk: 'qxw8hzm.css' },
    nl: { ietf: 'nl-NL', tk: 'qxw8hzm.css', exl: 'nl', base: '' },
    no: { ietf: 'no-NO', tk: 'qxw8hzm.css', base: '' },
    nz: { ietf: 'en-GB', tk: 'hah7vzn.css', base: '' },
    ph_en: { ietf: 'en', tk: 'hah7vzn.css', base: '' },
    ph_fil: { ietf: 'fil-PH', tk: 'qxw8hzm.css' },
    pl: { ietf: 'pl-PL', tk: 'qxw8hzm.css', base: '' },
    pt: { ietf: 'pt-PT', tk: 'hah7vzn.css', exl: 'pt-br' },
    ro: { ietf: 'ro-RO', tk: 'qxw8hzm.css', base: '' },
    ru: { ietf: 'ru-RU', tk: 'qxw8hzm.css', base: '' },
    se: { ietf: 'sv-SE', tk: 'qxw8hzm.css', exl: 'sv', base: '' },
    sg: { ietf: 'en-SG', tk: 'hah7vzn.css', base: '' },
    si: { ietf: 'sl-SI', tk: 'qxw8hzm.css', base: '' },
    sk: { ietf: 'sk-SK', tk: 'qxw8hzm.css', base: '' },
    th_en: { ietf: 'en', tk: 'hah7vzn.css', base: '' },
    th_th: { ietf: 'th', tk: 'lqo2bst.css' },
    tr: { ietf: 'tr-TR', tk: 'qxw8hzm.css', base: '' },
    tw: { ietf: 'zh-TW', tk: 'jay0ecd', exl: 'zh-hant', base: '' },
    ua: { ietf: 'uk-UA', tk: 'qxw8hzm.css', base: '' },
    uk: { ietf: 'en-GB', tk: 'hah7vzn.css' },
    vn_en: { ietf: 'en-GB', tk: 'hah7vzn.css', base: '' },
    vn_vi: { ietf: 'vi', tk: 'qxw8hzm.css' },
  },
  geoRouting: 'on',
  productionDomain: 'business.adobe.com',
  prodDomains: ['business.adobe.com', 'www.adobe.com', 'helpx.adobe.com'],
  autoBlocks: [
    { iframe: 'https://adobe-ideacloud.forgedx.com' },
    { iframe: 'https://adobe.ideacloud.com' },
  ],
  htmlExclude: [
    /business\.adobe\.com\/(\w\w(_\w\w)?\/)?blog(\/.*)?/,
    /experience\.adobe\.com(\/.*)?/,
    /coworker-teams\.adobe\.com(\/.*)?/,
  ],
  useDotHtml: false,
  dynamicNavKey: 'bacom',
  stageDomainsMap: {
    'business.stage.adobe.com': {
      'business.adobe.com': 'origin',
      'helpx.adobe.com': 'helpx.stage.adobe.com',
    },
    '.business-graybox.adobe.com': { 'business.adobe.com': 'origin' },
  },
  jarvis: {
    id: 'BACOMChat1-Worldwide',
    version: '1.0',
    onDemand: false,
  },
  atvCaptionsKey: 'bacom',
  mepLingoCountryToRegion: {
    africa: ['ke', 'mu', 'ng', 'za'],
    la: ['ag', 'ar', 'bo', 'cl', 'co', 'cr', 'cu', 'do', 'ec', 'gt', 'hn', 'mx', 'ni', 'pa', 'pe', 'pr', 'py', 'sv', 'uy', 've', 'tt', 'jm', 'bb'],
    mena_en: ['ae', 'af', 'bh', 'dz', 'eg', 'iq', 'ir', 'jo', 'kw', 'lb', 'ly', 'ma', 'om', 'ps', 'qa', 'sa', 'sy', 'tn', 'ye'],
  },
  lingoProjectSuccessLogging: 'on',
  onlybanner: true,
  adobeid: {
    enableGuestAccounts: true,
    enableGuestTokenForceRefresh: true,
    enableGuestBotDetection: false,
    api_parameters: { check_token: { guest_allowed: true } },
    onTokenExpired: () => {
      window.location.reload();
    },
  },
  miloLibs: LIBS,
  decorateArea,
  signInContext: getSusiOptions(),
  externalLibs: [
    IS_C2
      ? { base: `${EVENT_LIBS}/c2`, blocks: EVENT_BLOCKS_C2 }
      : {
        base: EVENT_LIBS,
        blocks: EVENT_BLOCKS_OVERRIDE.length ? EVENT_BLOCKS_OVERRIDE : EVENT_BLOCKS,
      },
    // Add more in order of precedence (first match wins):
  ],
};

const MILO_CONFIG = setConfig({ ...CONFIG });
setEventConfig(E_CONFIG, MILO_CONFIG);

// loadIms() memoizes internally, so downstream MEP/GNAV/martech calls reuse this promise.
loadIms().catch(() => {});

replaceDotMedia(document);

// Decorate the page with site specific needs.
decorateArea();

/*
 * ------------------------------------------------------------
 * Edit below at your own risk
 * ------------------------------------------------------------
 */

(function loadStyles() {
  const stylesPrefix = IS_C2 ? '/c2' : '';
  const paths = [`${LIBS}${stylesPrefix}/styles/styles.css`];
  if (STYLES) { paths.push(STYLES); }
  // Page-wide C2 styles from event-libs - separate from Milo's own C2 styles.css above.
  if (IS_C2) { paths.push(`${EVENT_LIBS}/c2/styles/c2-global.css`); }
  paths.forEach((path) => {
    const link = document.createElement('link');
    link.setAttribute('rel', 'stylesheet');
    link.setAttribute('href', path);
    document.head.appendChild(link);
  });
}());

export default async function loadPage() {
  await loadLana({
    clientId: 'bacom',
    tags: 'bacom',
    endpoint: 'https://business.adobe.com/lana/ll',
    endpointStage: 'https://business.stage.adobe.com/lana/ll',
  });
  try {
    await loadArea();
  } catch (e) {
    window.lana?.log(`Error in loadArea():\n${JSON.stringify(e, null, 2)}`);
  }
  const { eventsDelayedActions } = await import(`${EVENT_LIBS}/libs.js`);
  eventsDelayedActions();
}

(async function loadDa() {
  const daPreview = new URL(window.location.href).searchParams.get('dapreview');
  if (!daPreview) return;
  const origin = daPreview === 'local' ? 'http://localhost:3000' : 'https://da.live';
  // eslint-disable-next-line import/no-unresolved
  import(`${origin}/scripts/dapreview.js`).then(({ default: daPreviewLoader }) => daPreviewLoader(async () => {
    processAutoBlockLinks(document);
    await loadPage();
  }));
}());

(async function init() {
  await loadPage();
}());
