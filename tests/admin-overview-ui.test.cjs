const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '../admin-overview.html'), 'utf8');

test('admin overview has a separate reduced norm category', () => {
  assert.match(html, /Администраторы с сокращённой нормой/);
  assert.match(html, /data-zone="reduced"/);
  assert.match(html, /zone==='reduced'\?item\.reduced_norm/);
  assert.match(html, /data\.reduced_norm_count/);
});

test('reduced norm admins have a visible card marker', () => {
  assert.match(html, /Сокращённая норма −50%/);
  assert.match(html, /class="norm-tag(?:['"]| standard)/);
});

test('admin overview inline scripts parse', () => {
  for (const [, script] of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)) {
    new vm.Script(script);
  }
});

test('overview renders the norm kind and effective numbers, including an actual zero', () => {
  const context = vm.createContext({esc:String});
  vm.runInContext(html.slice(html.indexOf('    function renderDailyNormTag('), html.indexOf('    function renderPeople(')), context);
  assert.match(context.renderDailyNormTag({daily_norm:{kind:'full',requirements:{reports:75,minutes:130,events:0}}}),
    /Полная норма · 75 реп\. · 130 мин\. · 0 МП/);
  assert.match(context.renderDailyNormTag({daily_norm:{kind:'reduced',requirements:{reports:38}}}), /Сокращённая норма −50% · 38 реп\./);
  assert.match(context.renderDailyNormTag({daily_norm:{kind:'not_applicable'}}), /Норма не применяется/);
  assert.match(context.renderDailyNormTag({daily_norm:{kind:'unavailable'}}), /Норма недоступна/);
});
