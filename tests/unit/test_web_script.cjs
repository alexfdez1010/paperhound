// Dependency-free tests for the landing page scripts.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function page({ copyFails = false } = {}) {
  const classes = new Set();
  let onClick;
  let reset;
  let written;
  const copy = {
    textContent: 'Copy',
    disabled: false,
    dataset: { copy: 'uv tool install paperhound' },
    classList: {
      add: name => classes.add(name),
      remove: name => classes.delete(name),
      contains: name => classes.has(name),
    },
    addEventListener(name, handler) {
      assert.equal(name, 'click');
      onClick = handler;
    },
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../web/script.js'), 'utf8'), {
    document: {
      querySelectorAll(selector) {
        assert.equal(selector, '.copy-btn');
        return [copy];
      },
    },
    navigator: { clipboard: { async writeText(value) {
      if (copyFails) throw new Error('Clipboard unavailable');
      written = value;
    } } },
    setTimeout(handler) { reset = handler; },
  });
  return { copy, click: () => onClick(), written: () => written, reset: () => reset() };
}

test('copy preserves the exact command and resets its feedback', async () => {
  const p = page();
  await p.click();
  assert.equal(p.written(), 'uv tool install paperhound');
  assert.equal(p.copy.textContent, 'Copied');
  assert.equal(p.copy.disabled, true);
  p.reset();
  assert.equal(p.copy.textContent, 'Copy');
  assert.equal(p.copy.disabled, false);
});

test('clipboard failure offers manual copy and permits retry', async () => {
  const p = page({ copyFails: true });
  await p.click();
  assert.equal(p.copy.textContent, 'Select & copy');
  assert.equal(p.copy.classList.contains('copied'), false);
  p.reset();
  assert.equal(p.copy.disabled, false);
});

function loadAnalytics({ hostname = 'alexfdez1010.github.io', navigator = {}, doNotTrack } = {}) {
  const web = path.join(__dirname, '../../web');
  const html = fs.readFileSync(path.join(web, 'index.html'), 'utf8');
  const head = html.split('</head>')[0];
  const loaders = [...head.matchAll(/<script src="(analytics\.js)" defer><\/script>/g)];
  assert.equal(loaders.length, 1);

  const scripts = [];
  vm.runInNewContext(fs.readFileSync(path.join(web, loaders[0][1]), 'utf8'), {
    window: { location: { hostname }, doNotTrack },
    navigator,
    document: {
      createElement(tag) {
        assert.equal(tag, 'script');
        return { dataset: {} };
      },
      head: { appendChild: script => scripts.push(script) },
    },
  });
  return scripts;
}

test('production loads one Counterscale tracker with the production site ID', () => {
  assert.deepEqual(loadAnalytics(), [{
    id: 'counterscale-script',
    dataset: { siteId: 'alexfdez1010.github.io' },
    src: 'https://analytics.alejandrofernandezcamello.me/tracker.js',
  }]);
});

test('analytics stays off in previews and honors browser privacy preferences', () => {
  for (const options of [
    { hostname: 'localhost' },
    { hostname: 'preview.example' },
    { navigator: { doNotTrack: '1' } },
    { doNotTrack: 'yes' },
    { navigator: { globalPrivacyControl: true } },
  ]) {
    assert.deepEqual(loadAnalytics(options), [], JSON.stringify(options));
  }
});
