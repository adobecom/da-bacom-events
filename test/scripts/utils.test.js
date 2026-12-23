import { expect } from '@esm-bundle/chai';
import { setLibs, setEventLibs } from '../../summit/scripts/utils.js';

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
