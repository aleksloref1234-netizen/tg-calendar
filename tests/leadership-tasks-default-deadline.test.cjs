const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(
  path.join(root, 'leadership-tasks-master-preview.html'),
  'utf8'
);
const script = fs.readFileSync(
  path.join(root, 'leadership-tasks-preview.js'),
  'utf8'
);

test('leadership tasks use midnight as the default deadline', () => {
  assert.match(html, /id="task-due"[^>]*value="00:00"/);
  assert.match(script, /const DEFAULT_DUE_TIME = '00:00'/);
  assert.doesNotMatch(script, /task\([^\n]+, '[0-2][0-9]:[0-5][0-9]',/);
  assert.doesNotMatch(script, /task-due'\)\.value \|\| '20:00'/);
});

test('returning after Moscow midnight follows today but preserves an intentional calendar selection', () => {
  const state = {displayedToday:'2026-12-01', dateMode:'2026-12-01', followToday:true, viewer:{role_id:'org'}};
  let today='2026-12-02', now=4000, fetched=0;
  const context = vm.createContext({state, PREVIEW_MODE:false, currentToday:()=>today, Date:{now:()=>now},
    lastLiveLoad:0, document:{hidden:false, getElementById:()=>null},
    loadLiveData() { fetched++; },
    renderIdentity(){}, renderBoard(){}, renderPersistenceStatus(){}, renderMasterRegistry(){},
  });
  vm.runInContext(script.slice(script.indexOf('  function renderAll() {'), script.indexOf('  function scheduleMoscowRollover()')), context);
  context.refreshVisiblePlan();
  assert.equal(state.dateMode, '2026-12-02');
  assert.equal(fetched, 1);
  context.lastLiveLoad=4000;
  context.refreshVisiblePlan();
  assert.equal(fetched, 1);
  state.followToday=false;
  state.dateMode='2026-12-02';
  today='2026-12-03';
  context.refreshVisiblePlan();
  assert.equal(state.dateMode, '2026-12-02');
  assert.equal(fetched, 2);
  context.document.hidden=true;
  now+=120000;
  context.refreshVisiblePlan();
  assert.equal(fetched, 2);
});

test('foreground and manual refresh share one in-flight bootstrap request', async () => {
  let count=0, finish;
  const context = vm.createContext({PREVIEW_MODE:false, liveLoad:null, lastLiveLoad:0, Date:{now:()=>123},
    fetchLivePlan() { count++; return new Promise(resolve=>{finish=resolve;}); }
  });
  vm.runInContext(script.slice(script.indexOf('  function loadLiveData('), script.indexOf('  async function fetchLivePlan(')), context);
  const first=context.loadLiveData(), second=context.loadLiveData({quiet:true});
  assert.equal(first, second);
  assert.equal(count, 1);
  finish();
  await first;
  assert.equal(context.liveLoad, null);
});
