const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = (name) => fs.readFileSync(path.resolve(__dirname, '..', name), 'utf8');

const pages = [
  'app', 'admin-overview', 'admin-task-marketplace', 'calls-calendar', 'calls-statistics',
  'candidate-center', 'complaints', 'dashboard', 'duties', 'inactive-overview', 'index',
  'leadership-tasks-master-preview', 'leadership-tasks-preview', 'leadership-tasks-team-preview',
  'logs', 'norm-check', 'norm-settings', 'recruitment-analytics', 'supervisors', 'training-center',
  'training-curator', 'training-editor', 'violations', 'webapp-settings',
];

test('published Mini App entry pages opt into the same versioned shell and module theme', () => {
  for (const page of pages) {
    const html = read(page + '.html');
    assert.match(html, /<html\b[^>]*\bdata-ac-theme="(?:shell|module|paper|tasks)"/, page);
    assert.match(html, /<link rel="stylesheet" href="yaroslavl-theme\.css\?v=20261119-1">/, page);
    assert.doesNotMatch(html, /<meta name="theme-color" content="(?!#08080a)/, page);
  }
  const css = read('yaroslavl-theme.css');
  assert.match(css, /--ac-red:\s*#d80000/);
  assert.match(css, /--ac-bg:\s*#08080a/);
  assert.match(css, /\.app-dock\s*\{[^}]*backdrop-filter:\s*blur\(/);
  assert.match(read('admin-app-modules.css'), /background:var\(--ac-canvas\)/);
  assert.match(read('admin-app-bridge.js'), /admin-app-modules\.css\?v=20261119-2/);
});

test('embedded dashboard keeps the shared card palette and distinct index zones', () => {
  const dashboard = read('dashboard.html');
  const modules = read('admin-app-modules.css');
  assert.match(dashboard, /admin-app-bridge\.js\?v=20261119-2/);
  assert.match(dashboard, /--accent-color:\s*var\(--ac-red-light\)/);
  for (const selector of ['.card', '.chart-container']) {
    assert.ok(dashboard.match(/[^{}]+\{[^{}]+\}/g).some(rule =>
      rule.trimStart().startsWith(selector + ' {') && rule.includes('background: var(--ac-card)')
    ), selector);
  }
  assert.match(modules, /\[data-admin-page="dashboard"\] :is\(\.card:not\(\.performance-card\),\.chart-container\)\{border-radius:20px\}/);
  assert.match(dashboard, /\.progress-bar-fill\s*\{[^}]+background: linear-gradient\(90deg, var\(--ac-red\)/);
  for (const zone of ['green', 'yellow', 'red']) assert.ok(dashboard.includes('.performance-card.zone-' + zone));
});

test('the approved Black Russia mark is a local, passive image with its original proportions', () => {
  const svg = read('yaroslavl-black-russia.svg');
  assert.match(svg, /viewBox="0 0 1200 216"/);
  assert.doesNotMatch(svg, /<script\b|<foreignObject\b|\bonload\s*=/i);
  const png = Buffer.from(svg.match(/data:image\/png;base64,([A-Za-z0-9+/=]+)"/)[1], 'base64');
  assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 216);
});

test('the training center header reuses the home logo and keeps its title and avatar', () => {
  const homeLogo = read('admin-app.js').match(/src="(yaroslavl-black-russia\.svg[^"]*)"/)[1];
  const training = read('training-center.html');
  const header = training.match(/<header class="top">([\s\S]*?)<\/header>/)[1];
  const image = header.match(/<img\b[^>]*>/)[0];
  assert.ok(image.includes('src="' + homeLogo + '"'));
  assert.match(image, /width="1200" height="216" alt="BLACK RUSSIA"/);
  assert.match(header, /<h1>Учебный центр<\/h1>/);
  assert.match(header, /id="avatar"/);
  assert.match(training, /\.brand-logo\{[^}]*width:min\(190px,100%\);height:auto/);
});

test('every themed entry has snow; only the pages with the mark load the decoration', () => {
  for (const page of pages) {
    const html = read(page + '.html');
    assert.match(html, /href="yaroslavl-winter\.css\?v=20261129-2"/, page);
    assert.match(html, /src="yaroslavl-winter\.js\?v=20261129-2" defer/, page);
    assert.equal(html.includes('yaroslavl-winter-brand.js'), ['app','training-center'].includes(page), page);
    assert.equal(html.includes('yaroslavl-winter-brand.css'), ['app','training-center'].includes(page), page);
  }
  new vm.Script(read('yaroslavl-winter-brand.js'));
});

function winterFixture({embed=false,parentSnow=false,date='2026-11-29T13:00:00Z',withBanners=false}={}) {
  const attributes=new Set(['data-ac-theme']);
  const events=new Map();
  const node=()=>({
    children:[],style:{setProperty(){}},attributes:new Map(),setAttribute(key,value){this.attributes.set(key,value);},removed:false,
    dataset:{},classes:new Set(),classList:{contains(key){return this.node.classes.has(key)},add(key){this.node.classes.add(key)}},
    append(...children){this.children.push(...children);},remove(){this.removed=true;},
  });
  const banner=makeNode(),course=makeNode();
  let courseBanner=makeNode(),observer=null;
  function makeNode(){const el=node();el.classList.node=el;return el;}
  course.querySelectorAll=()=>[courseBanner];
  const root={dataset:{},hasAttribute:name=>attributes.has(name),setAttribute:name=>attributes.add(name),
    removeAttribute:name=>attributes.delete(name),toggleAttribute(name,on){on?attributes.add(name):attributes.delete(name);}};
  const document={documentElement:root,body:makeNode(),hidden:false,createElement:makeNode,createElementNS:makeNode,createDocumentFragment:makeNode,
    querySelectorAll:()=>withBanners?[banner]:[],getElementById:id=>withBanners&&id==='courseView'?course:null,
    addEventListener(name,fn){events.set(name,fn);},removeEventListener(name){events.delete(name);}};
  let now=Date.parse(date);
  const window={};
  window.parent=embed?{document:{documentElement:{dataset:{acWinterSnow:parentSnow?'1':undefined}}}}:window;
  class Observer{constructor(callback){this.callback=callback;observer=this;}observe(el,options){this.node=el;this.options=options;}disconnect(){this.disconnected=true;}}
  vm.runInNewContext(read('yaroslavl-winter.js'),{window,document,MutationObserver:Observer,Date:{UTC:Date.UTC,now:()=>now}});
  return {attributes,document,root,events,banner,observer,replaceBanner(){courseBanner=makeNode();observer.callback();return courseBanner;},
    setDate(value){now=Date.parse(value);}};
}

test('snow is decorative, uses one layer across a shell and its iframe, and pauses offscreen', () => {
  const main=winterFixture();
  assert.equal(main.document.body.children.length,1);
  const layer=main.document.body.children[0];
  assert.equal(layer.children[0].children.length,24);
  assert.equal(main.root.dataset.acWinterSnow,'1');
  main.document.hidden=true;
  main.events.get('visibilitychange')();
  assert.ok(main.attributes.has('data-ac-winter-paused'));
  const embedded=winterFixture({embed:true,parentSnow:true});
  assert.ok(embedded.attributes.has('data-ac-winter'));
  assert.equal(embedded.document.body.children.length,0);
  assert.equal(winterFixture({embed:true}).document.body.children.length,1);
  const stylesheet=read('yaroslavl-winter.css');
  assert.match(stylesheet,/\.ac-winter-snow\s*\{[^}]*pointer-events:none/);
  assert.match(stylesheet,/prefers-reduced-motion:reduce/);
});

test('the seasonal layers stop after 14 January Moscow time, even on a resumed tab', () => {
  const edge='2027-01-14T21:00:00Z';
  const cold=winterFixture({date:edge});
  assert.ok(!cold.attributes.has('data-ac-winter'));
  assert.equal(cold.document.body.children.length,0);
  for(const embedded of [false,true]){
    const open=winterFixture({embed:embedded,parentSnow:true,date:'2027-01-14T20:59:59Z'});
    assert.ok(open.attributes.has('data-ac-winter'));
    open.setDate(edge);
    open.events.get('visibilitychange')();
    assert.ok(!open.attributes.has('data-ac-winter'));
    if(!embedded)assert.equal(open.document.body.children[0].removed,true);
  }
});

test('banner garlands are decorative and also follow newly rendered Academy banners', () => {
  const fixture=winterFixture({withBanners:true,embed:true,parentSnow:true});
  const ornament=fixture.banner.children[0];
  assert.equal(ornament.className,'ac-winter-banner-garland');
  assert.equal(ornament.attributes.get('aria-hidden'),'true');
  assert.equal(ornament.children.filter(node=>node.className==='ac-winter-banner-lamp').length,16);
  assert.equal(fixture.document.body.children.length,0);
  assert.equal(fixture.observer.options.subtree,undefined);
  const recreated=fixture.replaceBanner();
  fixture.observer.callback();
  assert.equal(recreated.children.length,1);
  fixture.setDate('2027-01-14T21:00:00Z');
  fixture.events.get('visibilitychange')();
  assert.ok(fixture.observer.disconnected);
});
