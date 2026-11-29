(() => {
  'use strict';
  const page = document.documentElement;
  if (!page.hasAttribute('data-ac-winter')) return;

  function drawBrandDecorations(brand, logo) {
    // The decoration uses the original 1200 × 216 logo coordinates.
    // Its alpha silhouettes hide every cable segment routed behind a letter.
    const stops = [
      [33,69],[43,52],[61,58],[105,76],[167,84],[234,60],[295,74],[353,99],[418,86],[457,62],
      [505,70],[573,91],[624,100],[679,77],[734,63],[785,78],[842,96],[897,87],[949,63],[967,54],[979,68]
    ];
    const frontage = [[44,121],[200,258],[321,390],[468,548],[624,713],[806,882],[928,969]];
    function cableY(x) {
      const index = Math.max(0, Math.min(stops.length - 2, stops.findIndex(stop => stop[0] > x) - 1));
      if (x >= 979) return 68;
      const [start,a] = stops[index];
      const [end,b] = stops[index+1];
      const t = Math.max(0,Math.min(1,(x-start)/(end-start)));
      const span = end-start;
      const prev=stops[Math.max(0,index-1)], next=stops[Math.min(stops.length-1,index+2)];
      const m0=(b-prev[1])/(end-prev[0]), m1=(next[1]-a)/(next[0]-start);
      return (2*t**3-3*t**2+1)*a + (t**3-2*t**2+t)*m0*span + (-2*t**3+3*t**2)*b + (t**3-t**2)*m1*span;
    }
    const back = brand.querySelector('.w-garland-back');
    const front = brand.querySelector('.w-garland-front');
    function layWire(layer, segments) {
      const ctx = layer.querySelector('canvas').getContext('2d');
      if (!ctx) return;
      ctx.lineCap='round';
      ctx.lineJoin='round';
      function trace(start,end,color,width,offset){
        ctx.beginPath();
        ctx.moveTo(start,cableY(start)+offset(start));
        for(let x=start+1;x<=end;x++)ctx.lineTo(x,cableY(x)+offset(x));
        ctx.strokeStyle=color;
        ctx.lineWidth=width;
        ctx.stroke();
      }
      const twist = x => Math.sin(x * .255) * .85;
      for (const [start,end] of segments) {
        trace(start,end,'#30150d52',4.8,()=>2.7);
        trace(start,end,'#1c261f',3.6,x=>twist(x)+.58);
        trace(start,end,'#454b39',2.45,x=>-twist(x)-.55);
        trace(start,end,'#929580',.78,x=>-twist(x)-1.15);
      }
    }
    layWire(back,[[33,979]]);
    layWire(front,frontage);
    const bulbs = [
      [63,'gold'],[117,'red'],[178,'mint'],[231,'white'],[296,'gold'],[353,'red'],
      [419,'mint'],[492,'white'],[547,'gold'],[610,'red'],[665,'mint'],[724,'white'],
      [791,'gold'],[844,'red'],[903,'mint'],[954,'gold']
    ];
    for (const [i,[x,tone]] of bulbs.entries()) {
      const bulb = document.createElement('span');
      const socket = document.createElement('span');
      const glass = document.createElement('span');
      bulb.className='w-lamp';
      socket.className='w-socket';
      glass.className='w-glass';
      bulb.append(socket,glass);
      const above = frontage.some(([a,b]) => a <= x && x <= b);
      const angle = Math.atan2(cableY(x+2) - cableY(x-2),4) * 180 / Math.PI;
      bulb.dataset.tone=tone;
      bulb.style.setProperty('--i',i);
      bulb.style.setProperty('--x',x / 12 + '%');
      bulb.style.setProperty('--y',(cableY(x)-1) / 2.16 + '%');
      bulb.style.setProperty('--tilt',(angle*.65+(i%3-1)*7) + 'deg');
      (above ? front : back).querySelector('.w-bulbs').append(bulb);
    }
    const contact = brand.querySelector('.w-light-contact').getContext('2d');
    function shadeLogo(){
      if(!contact || !logo.naturalWidth)return;
      const tints={gold:'246,145,52',red:'198,56,47',mint:'64,161,121',white:'210,154,89'};
      for(const [x,tone] of bulbs){
        const y=cableY(x)+19;
        const color=tints[tone];
        const reflection=contact.createRadialGradient(x,y,0,x+2,y+2,30);
        reflection.addColorStop(0,'rgba('+color+',.28)');
        reflection.addColorStop(.5,'rgba('+color+',.12)');
        reflection.addColorStop(1,'rgba('+color+',0)');
        contact.fillStyle=reflection;
        contact.fillRect(x-30,y-30,62,62);
      }
      // Cast shadow is cut out by the real head silhouette, not the banner background.
      contact.lineWidth=12;
      contact.strokeStyle='#25090de8';
      contact.lineCap='round';
      contact.filter='blur(4px)';
      contact.stroke(new Path2D('M992 62 C1008 75 1044 71 1063 68 C1088 65 1129 55 1142 44'));
      contact.filter='none';
      contact.globalCompositeOperation='destination-in';
      contact.drawImage(logo,0,0,1200,216);
      contact.globalCompositeOperation='source-over';
    }
    if(logo.complete)shadeLogo();else logo.addEventListener('load',shadeLogo,{once:true});

    const ctx = brand.querySelector('.w-hat').getContext('2d');
    if (!ctx) return;
    ctx.scale(2,2);
    const cloth = new Path2D('M17 115 C22 104 25 83 38 59 C50 37 69 18 94 14 C116 10 130 17 140 32 C151 48 150 63 164 75 C178 87 195 91 205 101 C199 111 193 112 184 107 C177 104 173 103 167 103 C125 112 70 125 17 115 Z');
    const cuff = new Path2D('M13 110 C20 105 27 108 33 106 C40 107 44 105 51 105 C57 105 64 104 70 102 C75 103 82 101 88 101 C95 99 102 99 108 96 C115 96 119 95 125 92 C132 91 137 91 143 88 C150 87 153 85 159 85 C165 82 169 85 172 89 C178 92 174 96 178 100 C177 106 171 109 166 111 C161 115 154 114 148 118 C142 120 137 119 131 123 C124 124 119 124 113 127 C105 129 100 128 94 132 C88 132 81 133 75 135 C68 135 63 135 57 138 C50 137 44 139 37 139 C30 141 24 138 20 137 C15 136 12 131 12 127 C9 123 9 115 13 110 Z');
    function gradient(value,colors){colors.forEach(([offset,color])=>value.addColorStop(offset,color));return value;}
    function fill(path,paint){ctx.fillStyle=paint;ctx.fill(path);}
    let seed=914;
    function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
    function texture(path,x,y,w,h,n,fur) {
      ctx.save();ctx.clip(path);
      for(let i=0;i<n;i++){
        const px=x+random()*w,py=y+random()*h;
        const light=random()>.47;
        ctx.globalAlpha=random()*(fur ? .44 : .23);
        ctx.strokeStyle=light?(fur?'#fff9f0':'#fac2b8'):(fur?'#665866':'#460010');
        ctx.lineWidth=random()*(fur?1.15:.45)+.23;
        ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+(random()-.45)*(fur?4.4:2.6),py+(random()-.35)*(fur?3.9:1.35));ctx.stroke();
      }
      ctx.restore();
    }
    fill(cloth,gradient(ctx.createLinearGradient(45,22,143,116),[[0,'#a31b2b'],[.24,'#d82d3d'],[.42,'#b8182b'],[.7,'#8b0d20'],[1,'#4a0714']]));
    fill(cloth,gradient(ctx.createRadialGradient(76,36,3,73,44,59),[[0,'#ff8b825e'],[.44,'#ff574f3d'],[1,'#f7454400']]));
    fill(cloth,gradient(ctx.createRadialGradient(161,84,6,157,80,64),[[0,'#350411a6'],[.37,'#42051376'],[1,'#55061800']]));
    ctx.save();ctx.clip(cloth);
    function fold(path,width,color,blur){
      ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.filter='blur('+blur+'px)';ctx.stroke(new Path2D(path));ctx.filter='none';
    }
    fold('M116 31 C130 47 121 70 148 86 C161 94 177 97 194 103',10,'#4a091a9b',2);
    fold('M123 30 C133 48 130 66 154 82 C168 90 180 93 193 102',2.1,'#ef626249',1);
    fold('M58 93 C72 72 86 58 112 60',6,'#66061959',2.6);
    fold('M39 86 C52 53 75 34 106 25',2.1,'#ffad9253',2.1);
    fold('M27 103 C44 88 61 81 75 83',4.5,'#6e071c5b',2.2);
    fold('M75 93 C98 89 113 91 126 86',6,'#600c208f',2);
    ctx.restore();
    texture(cloth,15,10,190,110,4200,false);
    ctx.save();
    ctx.shadowColor='#28091185';ctx.shadowBlur=4;ctx.shadowOffsetY=2;
    fill(cuff,gradient(ctx.createLinearGradient(67,99,76,140),[[0,'#dad0ca'],[.3,'#fff7ec'],[.59,'#fbf2e8'],[.84,'#c9babe'],[1,'#93818b']]));
    ctx.restore();
    fill(cuff,gradient(ctx.createRadialGradient(35,114,0,49,116,82),[[0,'#fffdf9b7'],[1,'#fffffa00']]));
    fill(cuff,gradient(ctx.createRadialGradient(174,103,2,168,104,39),[[0,'#5b465981'],[.37,'#83687b51'],[1,'#96758300']]));
    texture(cuff,10,84,168,58,2000,true);
    const pom = new Path2D();
    for(let i=0;i<=95;i++){
      const a=(i%95)/95*Math.PI*2;const r=16+1.05*Math.sin(18*a)+1.5*Math.cos(11*a)+.9*Math.sin(29*a);
      const x=198+r*Math.cos(a),y=109+r*Math.sin(a)*.93;
      if(i===0)pom.moveTo(x,y);else pom.lineTo(x,y);
    }
    pom.closePath();
    fill(pom,gradient(ctx.createRadialGradient(192,102,1,200,112,22),[[0,'#fffdf4'],[.52,'#f3e9df'],[.82,'#c5b8b8'],[1,'#887f87']]));
    texture(pom,179,90,38,37,680,true);
  }

  function mount(logo) {
    if (!logo || logo.parentElement.classList.contains('winter-brand') ||
        !page.hasAttribute('data-ac-winter')) return;
    const emblem = document.createElement('span');
    emblem.className = 'winter-brand';
    const makeCanvas = (name, width, height) => {
      const canvas = document.createElement('canvas');
      canvas.className = name;
      canvas.width = width;
      canvas.height = height;
      canvas.setAttribute('aria-hidden', 'true');
      return canvas;
    };
    const garland = side => {
      const layer = document.createElement('span');
      layer.className = 'w-garland w-garland-' + side;
      layer.setAttribute('aria-hidden', 'true');
      const lamps = document.createElement('span');
      lamps.className = 'w-bulbs';
      layer.append(makeCanvas('w-wire',1200,216),lamps);
      return layer;
    };
    logo.closest('.home-brand')?.classList.add('winter-heading');
    logo.before(emblem);
    emblem.append(logo,garland('back'),makeCanvas('w-light-contact',1200,216),
      garland('front'),makeCanvas('w-hat',440,288));
    drawBrandDecorations(emblem,logo);
  }
  const app = document.getElementById('app-main');
  if (app) {
    const refresh = () => mount(app.querySelector('.home-brand > img'));
    refresh();
    // The shell replaces its page view as a single direct-child mutation.
    new MutationObserver(refresh).observe(app,{childList:true});
  } else {
    mount(document.querySelector('.top .brand > img.brand-logo'));
  }
})();
