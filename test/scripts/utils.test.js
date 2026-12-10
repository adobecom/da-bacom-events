import { expect } from '@esm-bundle/chai';
import { setLibs, setEventLibs, restoreSectionMetadata } from '../../scripts/utils.js';

describe('Milo libs', () => {
  it('Uses /libs on prod and ignores milolibs', () => {
    const location = { hostname: 'business.adobe.com', search: '?milolibs=foo' };
    expect(setLibs(location)).to.equal('/libs');
  });

  it('Defaults to milo main on aem.live', () => {
    const location = { hostname: 'main--da-bacom-events--adobecom.aem.live', search: '' };
    expect(setLibs(location)).to.equal('https://main--milo--adobecom.aem.live/libs');
  });

  it('Uses /libs on stage when on main', () => {
    const location = { hostname: 'business.stage.adobe.com', search: '' };
    expect(setLibs(location)).to.equal('/libs');
  });

  it('Supports milolibs branch, local and forked values', () => {
    const base = { hostname: 'localhost' };
    expect(setLibs({ ...base, search: '?milolibs=foo' })).to.equal('https://foo--milo--adobecom.aem.live/libs');
    expect(setLibs({ ...base, search: '?milolibs=local' })).to.equal('http://localhost:6456/libs');
    expect(setLibs({ ...base, search: '?milolibs=awesome--milo--forkedowner' })).to.equal('https://awesome--milo--forkedowner.aem.live/libs');
  });

  it('Rejects invalid milolibs branch names', () => {
    expect(() => setLibs({ hostname: 'localhost', search: '?milolibs=a/b' })).to.throw('Invalid branch name.');
  });
});

describe('Event libs', () => {
  it('Uses versioned /event-libs on prod and ignores eventlibs', () => {
    const location = { hostname: 'business.adobe.com', search: '?eventlibs=foo' };
    expect(setEventLibs(location)).to.equal('/event-libs/v1');
  });

  it('Defaults to event-libs main on aem.live', () => {
    const location = { hostname: 'main--da-bacom-events--adobecom.aem.live', search: '' };
    expect(setEventLibs(location)).to.equal('https://main--event-libs--adobecom.aem.live/event-libs/v1');
  });

  it('Supports eventlibs branch, local and forked values', () => {
    const base = { hostname: 'localhost' };
    expect(setEventLibs({ ...base, search: '?eventlibs=foo' })).to.equal('https://foo--event-libs--adobecom.aem.live/event-libs/v1');
    expect(setEventLibs({ ...base, search: '?eventlibs=local' })).to.equal('http://localhost:3868/event-libs/v1');
    expect(setEventLibs({ ...base, search: '?eventlibs=a--event-libs--fork' })).to.equal('https://a--event-libs--fork.aem.live/event-libs/v1');
  });

  it('Rejects invalid eventlibs branch names', () => {
    expect(() => setEventLibs({ hostname: 'localhost', search: '?eventlibs=a/b' })).to.throw('Invalid branch name.');
  });
});

describe('restoreSectionMetadata', () => {
  const parse = (html) => new DOMParser().parseFromString(html, 'text/html');
  const rows = (block) => [...block.children].map((row) => [
    row.children[0].textContent,
    row.children[1],
  ]);

  it('Rebuilds style, anchor and tab rows from a delivered page section', () => {
    const doc = parse('<body><main><div class="container four-up spacing-md-top" data-anchor="online-agenda" data-tab="agenda,2"><p>Hi</p></div></main></body>');
    restoreSectionMetadata(doc);
    const section = doc.querySelector('main > div');
    expect(section.getAttribute('class')).to.equal(null);
    expect(Object.keys(section.dataset)).to.have.length(0);
    const block = section.querySelector(':scope > .section-metadata');
    expect(block).to.exist;
    const result = rows(block).map(([key, cell]) => [key, cell.textContent]);
    expect(result).to.deep.equal([
      ['style', 'container, four-up, spacing-md-top'],
      ['anchor', 'online-agenda'],
      ['tab', 'agenda,2'],
    ]);
  });

  it('Turns a video background into a link and an image background into a picture', () => {
    const video = 'https://main--da-bacom-events--adobecom.aem.page/drafts/summit/media_1.mp4#_autoplay';
    const image = 'https://main--da-bacom-events--adobecom.aem.page/drafts/summit/media_2.jpg?width=750&format=jpg&optimize=medium';
    const doc = parse(`<body><main><div class="dark" data-background="${video}"></div><div data-background="${image}"></div></main></body>`);
    restoreSectionMetadata(doc);
    const [first, second] = doc.querySelectorAll('main > div');
    const link = first.querySelector('.section-metadata a');
    expect(link.getAttribute('href')).to.equal(video);
    const img = second.querySelector('.section-metadata picture img');
    expect(img.getAttribute('src')).to.equal('https://main--da-bacom-events--adobecom.aem.page/drafts/summit/media_2.jpg?width=2000&format=jpg&optimize=medium');
    expect(second.querySelectorAll('.section-metadata picture source')).to.have.length(2);
  });

  it('Handles fragment documents and leaves authored or plain sections alone', () => {
    const doc = parse('<body><div class="four-up"></div><div><p>Plain</p></div><div class="dark"><div class="section-metadata"><div><div>style</div><div>dark</div></div></div></div></body>');
    restoreSectionMetadata(doc);
    const [grid, plain, authored] = doc.querySelectorAll('body > div');
    expect(rows(grid.querySelector('.section-metadata'))[0][1].textContent).to.equal('four-up');
    expect(plain.querySelector('.section-metadata')).to.equal(null);
    expect(authored.querySelectorAll('.section-metadata')).to.have.length(1);
  });

  it('Ignores elements that are not documents', () => {
    const el = document.createElement('div');
    el.innerHTML = '<div class="rich-content"></div>';
    restoreSectionMetadata(el);
    expect(el.querySelector('.section-metadata')).to.equal(null);
  });
});
