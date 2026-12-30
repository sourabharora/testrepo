{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const pct=(x,d=1)=>{const r=+x.toFixed(d);return(r>0?'+':r<0?'−':'')+Math.abs(r).toFixed(d)+'%'};
const num=x=>x>=1000?Math.round(x).toLocaleString('en-US'):x>=100?x.toFixed(1):x.toFixed(2);
const chg=(a,b)=>(b/a-1)*100;
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}},load=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
/* Horizontal bars. rows: [label, value, text, class?] */
const bars=rows=>{const v=rows.map(r=>r[1]),lo=Math.min(0,...v),hi=Math.max(0,...v),s=(hi-lo)||1,z=-lo/s*100;
 return '<div class="rows">'+rows.map(([l,x,t,c=''])=>`<div class="row ${c=='tot'?'tot':''}"><span>${l}</span><span class="track"><i class="bar ${x<0?'neg':''} ${c}" style="width:${Math.abs(x)/s*100}%;left:${x<0?z-Math.abs(x)/s*100:z}%"></i><i class="zero" style="left:${z}%"></i></span><b>${t}</b></div>`).join('')+'</div>'};

/* Charts used inside articles: {{chart:name}} */
const last=6,CH={
 'nov-moves':()=>[['Energy',-20.0],['Precious metals',-8.7],['Fertilisers',-5.6],['Metals and minerals',-5.4],['Agriculture',-3.0]].map(([a,b])=>[a,b,pct(b)]),
 'still-up':()=>['brent','rubber','coal','cotton','cu','al','urea','pb','fe'].map(k=>[DATA[k].n,chg(DATA[k].p[1],DATA[k].p[last])]).sort((a,b)=>b[1]-a[1]).map(([a,b])=>[a,b,pct(b)]),
 'urea-gas':()=>[...[['Europe','gaseu'],['Japan LNG','lng'],['United States','gasus']].map(([n,k])=>{const x=DATA[k].p[last]*.58*36;return[n+' gas',x,'$'+Math.round(x)]}),['Urea price',414.4,'$414','ask']],
 'cbam':()=>[[2026,.975],[2027,.95],[2028,.9],[2029,.775],[2030,.515],[2031,.39],[2032,.265],[2033,.14],[2034,0]].map(([y,f])=>{const x=(1.5-1.1*f)*82.32;return[y,x,'€'+Math.round(x)]}),
 'revisions':()=>['gaseu','lng','sn','cu','wheat','brent','zn','al','pb','urea'].map(k=>[DATA[k].n,chg(DATA[k].a,DATA[k].f[1])]).sort((a,b)=>b[1]-a[1]).map(([a,b])=>[a,b,pct(b)])
};
$$('[data-chart]').forEach(e=>e.innerHTML=bars(CH[e.dataset.chart]()));

/* Price-rise checker */
$$('.checker').forEach((el,i)=>{const id=s=>`ck${i}-${s}`,st=load('checker')||{};
 let prod=PRODUCTS[st.prod]?st.prod:'Aluminium extrusion',base=[1,2,3,4].includes(+st.base)?+st.base:1,ask=Number.isFinite(st.ask)?st.ask:12,oth=Number.isFinite(st.oth)?st.oth:0;
 el.innerHTML=`<h2>Is the price rise justified?</h2><div class="fields">
 <label for="${id('p')}">Product<select id="${id('p')}">${Object.keys(PRODUCTS).map(p=>`<option>${p}</option>`).join('')}</select></label>
 <label for="${id('b')}">Current price agreed in<select id="${id('b')}">${[1,2,3,4].map(b=>`<option value="${b}">${PERIODS[b]}</option>`).join('')}</select></label>
 <label for="${id('a')}">Supplier asks for: <span data-a></span><input type="range" id="${id('a')}" min="-10" max="30" step="0.5"></label>
 <label for="${id('o')}">Labour, overhead and margin change, %<input type="number" id="${id('o')}" step="0.5" min="-50" max="100"></label></div>
 <p class="verdict" aria-live="polite"></p><div data-out></div>
 <p class="note">Input prices: World Bank, November 2026 average against the base quarter. Cost shares are illustrative; use your own should-cost model for a live negotiation.</p>`;
 const P=$('#'+id('p')),B=$('#'+id('b')),A=$('#'+id('a')),O=$('#'+id('o'));P.value=prod;B.value=base;A.value=ask;O.value=oth;
 const run=()=>{const a=+A.value,o=+O.value||0,mix=PRODUCTS[P.value];let sum=0,left=100;
  const rows=mix.map(([k,s])=>{const d=DATA[k],c=chg(d.p[+B.value],d.p[last])*s/100;sum+=c;left-=s;return[`${d.n} <small>(${s}%)</small>`,c,pct(c)]});
  const oc=left*o/100;sum+=oc;rows.push([`Everything else <small>(${left}%)</small>`,oc,pct(oc)]);
  $('[data-a]',el).textContent=pct(a);
  const gap=a-sum;$('.verdict',el).textContent=sum<-.05?`Input costs have fallen. They support ${pct(sum)}, not ${pct(a)}.`:gap>.05?`Inputs justify ${pct(sum)}. The other ${gap.toFixed(1)} points need evidence.`:`Inputs support ${pct(sum)}. This request is within cost.`;
  $('[data-out]',el).innerHTML=bars([...rows,['Justified by inputs',sum,pct(sum),'tot'],['Supplier request',a,pct(a),'ask']]);
  save('checker',{prod:P.value,base:+B.value,ask:a,oth:o})};
 el.addEventListener('input',run);run()});

/* Price table and explorer */
const spark=p=>{const lo=Math.min(...p),hi=Math.max(...p),y=v=>20-(v-lo)/(hi-lo||1)*16;return`<svg viewBox="0 0 90 24" style="width:90px;height:24px;margin-left:auto" aria-hidden="true"><polyline fill="none" stroke="var(--blue)" stroke-width="2" stroke-linejoin="round" points="${p.map((v,i)=>PX[i]*5.6+2+','+y(v)).join(' ')}"/><circle cx="86" cy="${y(p[last])}" r="3" fill="var(--blue)"/></svg>`};
$$('.prices').forEach(el=>{const keys=el.dataset.keys?el.dataset.keys.split(','):Object.keys(DATA);
 const draw=g=>{$('.scroll',el).innerHTML=`<table><thead><tr><th>Commodity</th><th>Nov 2026</th><th>From Oct</th><th>From Q4 2025</th><th class="wide-only">Since Q3 2025</th></tr></thead><tbody>${keys.filter(k=>!g||DATA[k].g==g).map(k=>{const d=DATA[k],p=d.p;return`<tr><td>${d.n}<small>${d.u}</small></td><td>${num(p[last])}</td><td>${pct(chg(p[5],p[last]))}</td><td>${pct(chg(p[1],p[last]))}</td><td class="wide-only">${spark(p)}</td></tr>`}).join('')}</tbody></table>`};
 el.innerHTML=(el.dataset.keys?'':'<div class="chips"></div>')+'<div class="scroll"></div>';draw('');
 const c=$('.chips',el);if(c){c.innerHTML=['All','Energy','Metals','Fertilisers','Agriculture'].map((g,i)=>`<button aria-pressed="${!i}">${g}</button>`).join('');c.onclick=e=>{const b=e.target.closest('button');if(!b)return;$$('button',c).forEach(x=>x.setAttribute('aria-pressed',x==b));draw(b.textContent=='All'?'':b.textContent)}}});
$$('.explorer').forEach(el=>{
 el.innerHTML=`<div class="fields"><label for="ex-c">Commodity<select id="ex-c">${Object.keys(DATA).map(k=>`<option value="${k}">${DATA[k].n}</option>`).join('')}</select></label></div><p class="tip" aria-live="polite"></p><svg height="300" role="img" tabindex="0"></svg><h3 style="margin:28px 0 12px">World Bank forecast, annual average</h3><div data-f></div><p class="note"></p>`;
 const S=$('#ex-c'),svg=$('svg',el),tip=$('.tip',el);S.value='cu';let at=last,geo;
 const say=()=>{const d=DATA[S.value];tip.innerHTML=`<b>${num(d.p[at])}</b> ${d.u}, ${PERIODS[at]} average`;const h=$('.hair',svg),o=$('.dot',svg);if(h&&geo){const x=geo.x(at);h.setAttribute('x1',x);h.setAttribute('x2',x);o.setAttribute('cx',x);o.setAttribute('cy',geo.y(d.p[at]))}};
 const draw=()=>{const w=svg.clientWidth;if(!w)return;const p=DATA[S.value].p,max=Math.max(...p),raw=max*1.08/4,m=10**Math.floor(Math.log10(raw)),step=[1,2,2.5,5,10].find(k=>k*m>=raw)*m,top=step*4,L=58,R=22,T=12,H=300,Bm=30,x=i=>L+PX[i]/15*(w-L-R),y=v=>T+(1-v/top)*(H-T-Bm);geo={x,y};
  svg.setAttribute('viewBox',`0 0 ${w} ${H}`);svg.setAttribute('aria-label',DATA[S.value].n+' price, Q3 2025 to November 2026. Use left and right arrow keys to read values.');
  svg.innerHTML=[0,1,2,3,4].map(k=>`<line x1="${L}" x2="${w-R}" y1="${y(k*step)}" y2="${y(k*step)}" stroke="var(--line)"/><text x="${L-8}" y="${y(k*step)+4}" text-anchor="end">${(+(k*step).toFixed(2)).toLocaleString('en-US')}</text>`).join('')
  +PERIODS.map((t,i)=>i==5||(w<560&&(i==1||i==3))?'':`<text x="${x(i)}" y="${H-6}" text-anchor="${i==last?'end':i?'middle':'start'}">${w<560?t.replace(' 20'," '"):t}</text>`).join('')
  +`<line class="hair" y1="${T}" y2="${H-Bm}" stroke="var(--mute)"/><polyline fill="none" stroke="var(--blue)" stroke-width="2" stroke-linejoin="round" points="${p.map((v,i)=>x(i)+','+y(v)).join(' ')}"/><circle class="dot" r="5" fill="var(--blue)" stroke="var(--bg)" stroke-width="2"/>`;say()};
 const fc=()=>{const d=DATA[S.value];$('[data-f]',el).innerHTML=bars(d.f.map((v,i)=>[2026+i,v,num(v)]));$('.note',el).textContent=`${d.u}. In April 2026 the World Bank forecast ${num(d.a)} for 2027; by October that was ${num(d.f[1])} (${pct(chg(d.a,d.f[1]))}). Source: Commodity Markets Outlook, October 2026.`};
 S.oninput=()=>{at=last;draw();fc()};svg.onpointermove=e=>{if(!geo)return;const px=e.clientX-svg.getBoundingClientRect().left;at=PX.map((_,i)=>[Math.abs(geo.x(i)-px),i]).sort((a,b)=>a[0]-b[0])[0][1];say()};
 svg.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();at=Math.max(0,Math.min(last,at+d));say()}};
 const ro=new ResizeObserver(draw);ro.observe(svg);fc();say()});

/* Generic calculators: remember inputs, recalculate on change */
const calc=(sel,key,fn)=>{const f=$(sel);if(!f)return;const ins=$$('input,select',f),s=load(key)||{};ins.forEach(i=>{if(s[i.id]!=null)i.value=s[i.id]});
 const run=()=>{const v={};ins.forEach(i=>v[i.id]=i.value);save(key,v);fn(i=>+v[i]||0,f)};f.addEventListener('input',run);f.addEventListener('submit',e=>e.preventDefault());run()};
const inr=x=>'₹'+Math.round(x).toLocaleString('en-IN');
calc('#clause','clause',(v,f)=>{const mv=v('cl-b')?chg(v('cl-b'),v('cl-n')):0,on=Math.abs(mv)>v('cl-d'),raw=on?mv*v('cl-s')/100:0,cap=v('cl-c'),adj=Math.max(-cap,Math.min(cap,raw)),p=v('cl-p')*(1+adj/100);
 $('.verdict',f).textContent=on?`New price ${inr(p)}, a change of ${pct(adj)}.`:`The price stays at ${inr(p)}. The index is inside the ${v('cl-d')}% dead band.`;
 $('[data-out]',f).innerHTML=bars([['Index movement',mv,pct(mv)],['After pass-through',raw,pct(raw)],['After cap and floor',adj,pct(adj),'tot']])});
calc('#landed','landed',(v,f)=>{const one=s=>{const fob=v(s+'-f')*v('ld-x'),fr=v(s+'-r')*v('ld-x'),ins=(fob+fr)*.01125,cif=fob+fr+ins,duty=cif*v(s+'-d')/100*1.1,inl=v(s+'-i'),fin=(cif+duty)*v('ld-w')/100*v(s+'-t')/365;return{'Goods, FOB':fob,'Freight and insurance':fr+ins,'Customs duty and surcharge':duty,'Inland and handling':inl,'Cost of money in transit':fin,t:fob+fr+ins+duty+inl+fin}},a=one('la'),b=one('lb'),d=Math.abs(a.t-b.t);
 $('.verdict',f).textContent=d<1?'Both origins land at the same cost.':`Origin ${a.t<b.t?'A':'B'} is cheaper by ${inr(d)} a tonne landed.`;
 $('[data-out]',f).innerHTML='<div class="scroll"><table><thead><tr><th>₹ per tonne</th><th>Origin A</th><th>Origin B</th></tr></thead><tbody>'+Object.keys(a).map(k=>k=='t'?`<tr><th>Landed cost</th><th>${inr(a.t)}</th><th>${inr(b.t)}</th></tr>`:`<tr><td>${k}</td><td>${inr(a[k])}</td><td>${inr(b[k])}</td></tr>`).join('')+'</tbody></table></div>'});

/* Topic filter on the insights page */
const tf=$('#topics');if(tf)tf.onclick=e=>{const b=e.target.closest('button');if(!b)return;$$('button',tf).forEach(x=>x.setAttribute('aria-pressed',x==b));$$('#all .item').forEach(i=>i.hidden=b.textContent!='All'&&i.dataset.t!=b.textContent)};
}
