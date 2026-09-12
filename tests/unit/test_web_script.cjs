// Dependency-free tests for the web controls; no browser or network required.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function element(text = '') {
  const classes = new Set();
  return {
    textContent: text, hidden: true, disabled: false, dataset: {}, attrs: {}, listeners: {},
    classList: {
      add: name => classes.add(name), remove: name => classes.delete(name),
      contains: name => classes.has(name),
      toggle: (name, on) => on ? classes.add(name) : classes.delete(name),
    },
    setAttribute(name, value) { this.attrs[name] = value; },
    addEventListener(name, fn) { this.listeners[name] = fn; },
    click() { if (!this.disabled) return this.listeners.click(); },
  };
}

function page({ reduced = false, copyFails = false } = {}) {
  const elements = Object.fromEntries(
    ['motion-toggle', 'fetch-demo', 'demo-status', 'demo-command'].map(id => [id, element()]),
  );
  const root = element();
  const stage = element();
  const copy = element('Copy');
  copy.dataset.copy = 'uv tool install paperhound';
  const preference = { matches: reduced, addEventListener(_, fn) { this.change = fn; } };
  let written = '';
  let timerId = 0;
  const timers = new Map();
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../web/script.js'), 'utf8'), {
    window: { matchMedia: () => preference },
    document: {
      documentElement: root,
      getElementById: id => elements[id],
      querySelector: () => stage,
      querySelectorAll: () => [copy],
    },
    navigator: { clipboard: { async writeText(value) {
      if (copyFails) throw new Error('Clipboard unavailable');
      written = value;
    } } },
    setTimeout(fn, delay) { const id = ++timerId; timers.set(id, { fn, delay }); return id; },
    clearTimeout(id) { timers.delete(id); },
  });
  return {
    ...elements, root, stage, copy, preference, timers,
    written: () => written,
    advance() {
      const [id, timer] = [...timers].sort((a, b) => a[1].delay - b[1].delay)[0];
      timers.delete(id);
      timer.fn();
    },
  };
}

test('fetch shows search, inspect, and Markdown commands, then allows replay', () => {
  const p = page();
  assert.equal(p['fetch-demo'].hidden, false);
  p['fetch-demo'].click();
  assert.match(p['demo-command'].textContent, /search/);
  assert.equal(p['fetch-demo'].disabled, true);
  p['fetch-demo'].click();
  assert.equal(p.timers.size, 3);
  p.advance();
  assert.match(p['demo-command'].textContent, /show 1706\.03762/);
  p.advance();
  assert.match(p['demo-command'].textContent, /get 1706\.03762 -o attention\.md/);
  p.advance();
  assert.equal(p.timers.size, 0);
  assert.equal(p['fetch-demo'].disabled, false);
  assert.equal(p.stage.classList.contains('is-fetching'), false);
  p['fetch-demo'].click();
  assert.match(p['demo-command'].textContent, /search/);
});

test('pausing stops a running fetch and cancels pending updates', () => {
  const p = page();
  p['fetch-demo'].click();
  p['motion-toggle'].click();
  assert.equal(p.timers.size, 0);
  assert.equal(p['motion-toggle'].attrs['aria-pressed'], 'true');
  assert.equal(p.root.classList.contains('motion-enabled'), false);
  assert.equal(p.stage.classList.contains('is-fetching'), false);
  assert.match(p['demo-command'].textContent, /attention\.md/);
  p['fetch-demo'].click();
  assert.equal(p.timers.size, 0);
  p['motion-toggle'].click();
  assert.equal(p.root.classList.contains('motion-enabled'), true);
});

test('reduced motion exposes the final command without scheduling animation', () => {
  const p = page({ reduced: true });
  assert.equal(p['motion-toggle'].disabled, true);
  assert.equal(p.root.classList.contains('motion-enabled'), false);
  p['fetch-demo'].click();
  assert.equal(p.timers.size, 0);
  assert.match(p['demo-command'].textContent, /attention\.md/);
});

test('system motion changes stop an in-progress animation', () => {
  const p = page();
  p['fetch-demo'].click();
  p.preference.matches = true;
  p.preference.change();
  assert.equal(p.timers.size, 0);
  assert.equal(p['motion-toggle'].disabled, true);
  p.preference.matches = false;
  p.preference.change();
  assert.equal(p['motion-toggle'].disabled, false);
  assert.equal(p.root.classList.contains('motion-enabled'), true);
});

test('copy preserves the exact command and resets its feedback', async () => {
  const p = page();
  await p.copy.click();
  assert.equal(p.written(), 'uv tool install paperhound');
  assert.equal(p.copy.textContent, 'Copied');
  assert.equal(p.copy.disabled, true);
  p.advance();
  assert.equal(p.copy.textContent, 'Copy');
  assert.equal(p.copy.disabled, false);
});

test('clipboard failure offers manual copy and permits retry', async () => {
  const p = page({ copyFails: true });
  await p.copy.click();
  assert.equal(p.copy.textContent, 'Select & copy');
  assert.equal(p.copy.classList.contains('copied'), false);
  p.advance();
  assert.equal(p.copy.disabled, false);
});
