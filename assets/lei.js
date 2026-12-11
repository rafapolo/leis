(function(){
'use strict';
var REPO='https://github.com/rafapolo/leis';
var W=1200,ROW=30,MAIN_X=30,LANE_X=58,X_DATE=84,X_HASH=166,X_MSG=270,X_BAR=682,X_STAT=742,S0=838,S1=1180,MSG_CHARS=66;
var MW=400,MROW=62,MMAIN=14,MLANE=32,MX=48,MS0=48,MS1=386,MMSG=50;
var SVG='xmlns="http://www.w3.org/2000/svg" font-family="ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"';
var SYM=['+','~','−'],KCLS=['add','mod','del'],VERB=['incluído','nova redação','revogado'];
var MESES='jan fev mar abr mai jun jul ago set out nov dez'.split(' ');
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function fmt(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.');}
function brDate(d,x){var p=d.split('-');return x?(+p[2])+' '+MESES[+p[1]-1]+' '+p[0]:p[0];}
function trunc(s,n){if(s.length<=n)return s;s=s.slice(0,n);var i=s.lastIndexOf(' ');if(i>n*0.6)s=s.slice(0,i);return s.replace(/[,;:]$/,'')+'…';}
var ABBR=[[/^Emenda Constitucional/,'EC'],[/^Emenda à Lei Orgânica/,'ELO'],[/^Emenda Regimental/,'ER'],[/^Emenda/,'Em.'],[/^Lei Complementar/,'LC'],[/^Lei Delegada/,'LD'],[/^Lei Adicional/,'LA'],[/^Decreto-Lei/,'DL'],[/^Decreto Legislativo/,'DLeg'],[/^Decreto/,'Dec.'],[/^Medida Provisória/,'MP'],[/^Resolução/,'Res.'],[/^Lei/,'Lei']];
function shortAct(n){var m=n.match(/^(.*?) nº (.*?)(?:\/(\d{4}))?$/);if(!m)return n;var t=m[1];for(var i=0;i<ABBR.length;i++){if(ABBR[i][0].test(t)){t=ABBR[i][1];break;}}return t+' '+m[2]+(m[3]?'/'+m[3].slice(2):'');}
function shortMsg(e,docN){
  var s=cleanE(e);if(!s)return 'Altera '+docN;
  s=s.replace(/^Altera[^;]{0,320}?,\s*(?:para|a fim de|com a finalidade de)\s+/i,'');
  s=s.replace(/\s+e dá outras providências\.?$/i,'.');
  var i=s.indexOf(';');if(i>0&&i<100)s=s.slice(0,i)+'.';
  return s.charAt(0).toUpperCase()+s.slice(1);
}
function cleanE(e){var s=(e||'').trim(),p;do{p=s;s=s.replace(/^\([^()]*\)\s*/,'').replace(/^(Vide|Vigência)\b[^.]*?(\.|$)\s*/i,'').trim();}while(s!==p);return s;}
function sx(a,M){return S0+(Math.max(1,Math.min(M,a))-1)/Math.max(1,M-1)*(S1-S0);}
function msx(a,M){return MS0+(Math.max(1,Math.min(M,a))-1)/Math.max(1,M-1)*(MS1-MS0);}
function blocks(c,t,maxt){
  var al=[c[0]/t*5,c[1]/t*5,c[2]/t*5],cnt=al.map(Math.floor),rem=5-cnt[0]-cnt[1]-cnt[2];
  [0,1,2].sort(function(a,b){return (al[b]-cnt[b])-(al[a]-cnt[a]);}).slice(0,rem).forEach(function(k){cnt[k]++;});
  var filled=Math.max(1,Math.min(5,Math.ceil(Math.log2(t+1)*5/Math.log2(maxt+1))));
  var seq=[];for(var k=0;k<3;k++)for(var j=0;j<cnt[k];j++)seq.push(k);
  var s2=[];for(var j=0;j<filled;j++)s2.push(seq[Math.min(seq.length-1,Math.floor(j*5/filled))]);
  [2,1,0].forEach(function(k){if(c[k]&&s2.indexOf(k)<0)s2[k===2?s2.length-1:Math.min(s2.length-1,1)]=k;});
  while(s2.length<5)s2.push(-1);return s2;
}
function guides(y0,y1,M,mobile){
  if(!M)return '';var s='',xs=[1,M];
  xs.forEach(function(a){var x=mobile?msx(a,M):sx(a,M);s+='<line class="rule" x1="'+x.toFixed(1)+'" x2="'+x.toFixed(1)+'" y1="'+y0+'" y2="'+y1+'"/>';});
  return s;
}

function header(doc,tot,n){
  var HH=164,h=[],o=function(s){h.push(s);};
  o('<svg '+SVG+' viewBox="0 0 '+W+' '+HH+'" class="d" role="img" aria-label="Cabeçalho">');
  o('<rect class="bg" width="'+W+'" height="'+HH+'"/>');
  o('<text class="h1" x="'+(MAIN_X-6)+'" y="38">'+esc(doc.n)+' <tspan style="font-weight:400;fill:var(--ink2)">('+esc(doc.w)+')</tspan> <tspan class="mono" style="font-weight:400;fill:var(--ink2)" font-size="16">git log</tspan></text>');
  o('<text class="sub" x="'+(MAIN_X-6)+'" y="60">'+esc(trunc(doc.e||doc.ti||'',150))+'</text>');
  var sum=tot[0]+tot[1]+tot[2];
  o('<text class="sub" x="'+(MAIN_X-6)+'" y="80">'+n+' normas alteradoras (branches) · '+fmt(sum)+' alterações marcadas no texto (commits) · '+doc.d.slice(0,4)+'–'+doc.c[doc.c.length-1].d.slice(0,4)+'</text>');
  var lx=MAIN_X-6;[['incluído',0],['redação dada',1],['revogado',2]].forEach(function(v){
    o('<rect class="'+KCLS[v[1]]+'" x="'+lx+'" y="92" width="10" height="10" rx="2"/>');var t=SYM[v[1]]+' '+v[0]+' ('+fmt(tot[v[1]])+')';
    o('<text class="lbl" x="'+(lx+15)+'" y="101">'+esc(t)+'</text>');lx+=15+t.length*6.2+18;});
  o('<text class="lbl" x="'+(lx+6)+'" y="101">Tamanho do nó = nº de alterações · clique numa linha para ver cada trecho alterado</text>');
  var hy=HH-22;
  o('<text class="ax" x="'+X_DATE+'" y="'+hy+'">DATA</text><text class="ax" x="'+X_HASH+'" y="'+hy+'">NORMA</text><text class="ax" x="'+X_MSG+'" y="'+hy+'">MENSAGEM (EMENTA)</text><text class="ax" x="'+X_BAR+'" y="'+hy+'">DIFFSTAT</text>');
  if(doc.m){
    o('<text class="ax" x="'+S0+'" y="'+(hy-16)+'">ARTIGOS TOCADOS (1 → '+doc.m+')</text>');
    o('<text class="ax" x="'+S0+'" y="'+hy+'">art. 1</text><text class="ax" x="'+S1+'" y="'+hy+'" text-anchor="end">'+doc.m+'</text>');
    o(guides(hy+4,HH,doc.m,false));
  }
  o('<line class="rule" x1="'+(MAIN_X-6)+'" x2="'+S1+'" y1="'+(HH-1)+'" y2="'+(HH-1)+'"/>');
  o('<path class="main" d="M'+MAIN_X+','+(HH-8)+' V'+HH+'"/><text class="ax mono" x="'+(MAIN_X-6)+'" y="'+(HH-12)+'">HEAD</text></svg>');
  // mobile: intro (rola) + eixo (fixo)
  var MH=176,mi=[],q=function(s){mi.push(s);};
  q('<svg '+SVG+' viewBox="0 0 '+MW+' 122" class="m" role="img" aria-label="Cabeçalho">');
  q('<rect class="bg" width="'+MW+'" height="122"/>');
  q('<text class="h1" x="12" y="32" font-size="19">'+esc(doc.n)+' <tspan class="mono" style="font-weight:400;fill:var(--ink2)" font-size="14">git log</tspan></text>');
  q('<text class="sub" x="12" y="52" font-size="12">'+esc(doc.w)+' · '+n+' normas alteradoras · '+fmt(sum)+' alterações</text>');
  q('<text class="sub" x="12" y="68" font-size="12">'+esc(trunc(doc.e||doc.ti||'',58))+'</text>');
  lx=12;[['incluído',0],['redação',1],['revogado',2]].forEach(function(v){
    q('<rect class="'+KCLS[v[1]]+'" x="'+lx+'" y="82" width="10" height="10" rx="2"/>');var t=SYM[v[1]]+' '+v[0]+' ('+fmt(tot[v[1]])+')';
    q('<text class="lbl" x="'+(lx+14)+'" y="91">'+esc(t)+'</text>');lx+=14+t.length*6+12;});
  q('<text class="lbl" x="12" y="112">Toque numa linha para ver cada trecho alterado.</text></svg>');
  o('<svg '+SVG+' viewBox="0 122 '+MW+' '+(MH-122)+'" class="m" role="img" aria-label="Eixo dos artigos">');
  o('<rect class="bg" y="122" width="'+MW+'" height="'+(MH-122)+'"/>');
  if(doc.m){
    o('<text class="ax" x="'+MS0+'" y="138">ARTIGOS TOCADOS</text>');
    o('<text class="ax" x="'+MS0+'" y="154">art. 1</text><text class="ax" x="'+MS1+'" y="154" text-anchor="end">'+doc.m+'</text>');
    o(guides(158,MH,doc.m,true));
  }
  o('<line class="rule" x1="4" x2="'+(MW-4)+'" y1="'+(MH-1)+'" y2="'+(MH-1)+'"/><path class="main" d="M'+MMAIN+','+(MH-8)+' V'+MH+'"/><text class="ax mono" x="4" y="'+(MH-12)+'">HEAD</text></svg>');
  return {fixed:h.join(''),intro:mi.join('')};
}

function rowSvgs(doc,c,maxt){
  var y=ROW/2,t=c.c[0]+c.c[1]+c.c[2],r=Math.min(9,3.2+Math.sqrt(t)*0.42),M=doc.m,s=[],p=function(x){s.push(x);};
  var hash=shortAct(c.n),date=c.x?c.d:c.d.slice(0,4)+' ≈',parts=[];for(var k=0;k<3;k++)if(c.c[k])parts.push(SYM[k]+c.c[k]);
  var msg=shortMsg(c.e,doc.n),aria=esc(c.n+' ('+c.w+'): '+msg);
  var arts=Object.keys(c.a);
  p('<svg '+SVG+' viewBox="0 0 '+W+' '+ROW+'" class="row d" role="button" tabindex="0" aria-expanded="false" aria-label="'+aria+'">');
  p('<rect class="hl" x="'+(MAIN_X-12)+'" y="0" width="'+(S1-MAIN_X+18)+'" height="'+ROW+'" rx="4"/>'+guides(0,ROW,M,false));
  p('<path class="main" d="M'+MAIN_X+',0 V'+ROW+'"/>');
  p('<path class="br" d="M'+MAIN_X+','+ROW+' C'+MAIN_X+','+(y+ROW*0.35)+' '+LANE_X+','+(y+ROW*0.35)+' '+LANE_X+','+y+' C'+LANE_X+','+(y-ROW*0.35)+' '+MAIN_X+','+(y-ROW*0.35)+' '+MAIN_X+',0"/>');
  p('<circle class="mdot" cx="'+MAIN_X+'" cy="0" r="2.5"/><circle class="dot" cx="'+LANE_X+'" cy="'+y+'" r="'+r.toFixed(1)+'"/>');
  p('<text class="date mono" x="'+X_DATE+'" y="'+(y+4)+'">'+date+'</text>');
  p('<text class="hash mono" x="'+X_HASH+'" y="'+(y+4)+'">'+esc(trunc(hash,14))+'</text>');
  p('<text class="msg" x="'+X_MSG+'" y="'+(y+4)+'">'+esc(trunc(msg,MSG_CHARS))+'</text>');
  blocks(c.c,t,maxt).forEach(function(k,j){p('<rect class="'+(k<0?'empty':KCLS[k])+'" x="'+(X_BAR+j*11)+'" y="'+(y-5)+'" width="9" height="10" rx="2"/>');});
  p('<text class="stat mono" x="'+X_STAT+'" y="'+(y+4)+'">'+parts.join(' ')+'</text>');
  p('<path class="chev" d="M'+(S0-14)+','+(y-4)+' l4,4 l-4,4"/><path class="chevd" d="M'+(S0-16)+','+(y-2)+' l4,4 l4,-4"/>');
  if(M){
    p('<rect class="track" x="'+S0+'" y="'+(y-0.5)+'" width="'+(S1-S0)+'" height="1"/>');
    arts.forEach(function(a){var ks=c.a[a],dom=ks.indexOf(Math.max.apply(null,ks)),n=ks[0]+ks[1]+ks[2],hh=Math.min(16,6+2.2*Math.sqrt(n));
      p('<rect class="'+KCLS[dom]+'" x="'+(sx(+a,M)-1.25).toFixed(1)+'" y="'+(y-hh/2).toFixed(1)+'" width="2.5" height="'+hh.toFixed(1)+'" rx="1"/>');});
  }
  p('</svg>');
  // mobile
  var my=18;
  p('<svg '+SVG+' viewBox="0 0 '+MW+' '+MROW+'" class="row m" role="button" tabindex="0" aria-expanded="false" aria-label="'+aria+'">');
  p('<rect class="hl" x="2" y="1" width="'+(MW-4)+'" height="'+(MROW-2)+'" rx="6"/>'+guides(MROW-16,MROW-2,M,true));
  p('<path class="main" d="M'+MMAIN+',0 V'+MROW+'"/>');
  p('<path class="br" d="M'+MMAIN+','+MROW+' C'+MMAIN+','+(my+22)+' '+MLANE+','+(my+18)+' '+MLANE+','+my+' C'+MLANE+','+(my-10)+' '+MMAIN+','+(my-10)+' '+MMAIN+',0"/>');
  p('<circle class="mdot" cx="'+MMAIN+'" cy="0" r="2.5"/><circle class="dot" cx="'+MLANE+'" cy="'+my+'" r="'+Math.min(8,3+Math.sqrt(t)*0.38).toFixed(1)+'"/>');
  p('<text class="hash mono" x="'+MX+'" y="'+(my+4)+'" font-size="13">'+esc(trunc(hash,14))+'</text>');
  p('<text class="date mono" x="'+(MX+112)+'" y="'+(my+4)+'">'+date+'</text>');
  p('<text class="stat mono" x="'+(MW-26)+'" y="'+(my+4)+'" text-anchor="end">'+parts.join(' ')+'</text>');
  p('<path class="chev" d="M'+(MW-16)+','+(my-4)+' l4,4 l-4,4"/><path class="chevd" d="M'+(MW-18)+','+(my-2)+' l4,4 l4,-4"/>');
  p('<text class="msg" x="'+MX+'" y="'+(my+21)+'" font-size="13">'+esc(trunc(msg,MMSG))+'</text>');
  if(M){
    p('<rect class="track" x="'+MS0+'" y="'+(MROW-9.5)+'" width="'+(MS1-MS0)+'" height="1"/>');
    arts.forEach(function(a){var ks=c.a[a],dom=ks.indexOf(Math.max.apply(null,ks)),n=ks[0]+ks[1]+ks[2],hh=Math.min(12,5+1.8*Math.sqrt(n));
      p('<rect class="'+KCLS[dom]+'" x="'+(msx(+a,M)-1).toFixed(1)+'" y="'+(MROW-9-hh/2).toFixed(1)+'" width="2" height="'+hh.toFixed(1)+'" rx="1"/>');});
  }
  p('</svg>');
  return s.join('');
}

function details(doc,c){
  var h='<p class="dhead"><b>'+esc(c.n)+' ('+esc(c.w)+'), de '+brDate(c.d,c.x)+(c.x?'':' (só o ano é conhecido)')+'.</b> '+esc(cleanE(c.e));
  if(c.u)h+=' <a href="'+esc(c.u)+'" target="_blank" rel="noopener">Fonte oficial ↗</a>';
  h+=' <a href="'+REPO+'/commits/main/'+esc(doc.p)+'?author='+encodeURIComponent(c.n+' ('+c.w+')')+'" target="_blank" rel="noopener">Commit no GitHub ↗</a></p><ul>';
  var LIM=400;
  c.t.slice(0,LIM).forEach(function(t){
    h+='<li><span class="k '+KCLS[t[0]]+'"></span><span class="sym">'+SYM[t[0]]+'</span><b>'+esc(t[1])+'</b> — '+VERB[t[0]]+(t[2]?': “'+esc(t[2])+'”':'.')+(t[3]?' <span class="note">(redação depois substituída)</span>':'')+'</li>';
  });
  h+='</ul>';
  if(c.t.length>LIM)h+='<p class="more">… e mais '+(c.t.length-LIM)+' alterações. Veja o commit no GitHub.</p>';
  return h;
}

function render(doc){
  var tot=[0,0,0],maxt=1;doc.c.forEach(function(c){for(var k=0;k<3;k++)tot[k]+=c.c[k];maxt=Math.max(maxt,c.c[0]+c.c[1]+c.c[2]);});
  var H=header(doc,tot,doc.c.length),list=doc.c.slice().reverse(),out=[];
  out.push('<nav class="topnav"><a href="./">← todas as normas</a><a href="'+REPO+'/commits/main/'+esc(doc.p)+'" target="_blank" rel="noopener">histórico no GitHub ↗</a><a href="'+REPO+'/blame/main/'+esc(doc.p)+'" target="_blank" rel="noopener">git blame ↗</a></nav>');
  out.push(H.intro,'<header class="sticky">',H.fixed,'</header><main>');
  list.forEach(function(c,i){out.push('<section class="c" data-i="'+i+'">'+rowSvgs(doc,c,maxt)+'<div class="det" hidden></div></section>');});
  // publicação
  var s='<svg '+SVG+' viewBox="0 0 '+W+' '+ROW+'" class="row d" role="button" tabindex="0" aria-expanded="false" aria-label="Publicação">'+
    '<rect class="hl" x="'+(MAIN_X-12)+'" y="0" width="'+(S1-MAIN_X+18)+'" height="'+ROW+'" rx="4"/>'+guides(0,ROW/2,doc.m,false)+
    '<path class="main" d="M'+MAIN_X+',0 V'+(ROW/2)+'"/><circle class="dot" cx="'+MAIN_X+'" cy="'+(ROW/2)+'" r="6" style="fill:var(--ink)"/>'+
    '<text class="date mono" x="'+X_DATE+'" y="'+(ROW/2+4)+'">'+(doc.x?doc.d:doc.d.slice(0,4)+' ≈')+'</text>'+
    '<text class="hash mono" x="'+X_HASH+'" y="'+(ROW/2+4)+'">'+esc(trunc(shortAct(doc.n),14))+'</text>'+
    '<text class="msg" x="'+X_MSG+'" y="'+(ROW/2+4)+'" style="font-weight:600">Initial commit: publicação</text>'+
    '<path class="chev" d="M'+(S0-14)+','+(ROW/2-4)+' l4,4 l-4,4"/><path class="chevd" d="M'+(S0-16)+','+(ROW/2-2)+' l4,4 l4,-4"/>'+
    (doc.m?'<rect class="track" x="'+S0+'" y="'+(ROW/2-3)+'" width="'+(S1-S0)+'" height="6" rx="3" style="fill:var(--graph);opacity:.35"/>':'')+'</svg>'+
    '<svg '+SVG+' viewBox="0 0 '+MW+' 40" class="row m" role="button" tabindex="0" aria-expanded="false" aria-label="Publicação">'+
    '<rect class="hl" x="2" y="1" width="'+(MW-4)+'" height="38" rx="6"/><path class="main" d="M'+MMAIN+',0 V20"/>'+
    '<circle class="dot" cx="'+MMAIN+'" cy="20" r="6" style="fill:var(--ink)"/>'+
    '<text class="hash mono" x="'+MX+'" y="16" font-size="13">'+esc(trunc(shortAct(doc.n),14))+'</text>'+
    '<text class="date mono" x="'+(MX+112)+'" y="16">'+(doc.x?doc.d:doc.d.slice(0,4)+' ≈')+'</text>'+
    '<path class="chev" d="M'+(MW-16)+',12 l4,4 l-4,4"/><path class="chevd" d="M'+(MW-18)+',14 l4,4 l4,-4"/>'+
    '<text class="msg" x="'+MX+'" y="33" font-size="13" style="font-weight:600">Initial commit: publicação</text></svg>';
  var d0='<p class="dhead"><b>'+esc(doc.ti||doc.n)+'</b> '+esc(doc.e||'')+(doc.u?' <a href="'+esc(doc.u)+'" target="_blank" rel="noopener">Fonte oficial ↗</a>':'')+
    ' <a href="'+REPO+'/blob/'+'main/'+esc(doc.p)+'" target="_blank" rel="noopener">Texto atual no GitHub ↗</a></p>';
  out.push('<section class="c root">'+s+'<div class="det root" hidden>'+d0+'</div></section></main>');
  out.push('<footer class="notes"><p>Fonte: texto consolidado no acervo <a href="https://github.com/Licitei/leis">Licitei/leis</a>. Cada nota “(Incluído / Redação dada / Revogado pela …)” conta como um commit, atribuído ao dispositivo em que aparece; trechos riscados contam e aparecem como “redação depois substituída”. Datas marcadas com ≈: a fonte só informa o ano.</p><p>Leitura automática das notas: números aproximados. O histórico completo, com cada versão do texto, está no repositório <a href="'+REPO+'">rafapolo/leis</a>.</p></footer>');
  var wrap=document.getElementById('wrap');wrap.innerHTML=out.join('');
  document.title=doc.n+' ('+doc.w+') · git log';
  wrap.addEventListener('click',onToggle);wrap.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('row')){e.preventDefault();toggle(e.target.parentNode);}});
  function onToggle(e){var r=e.target.closest&&e.target.closest('.row');if(r)toggle(r.parentNode);}
  function toggle(sec){
    var d=sec.querySelector('.det'),o=sec.classList.toggle('open');
    if(o&&!d.innerHTML&&sec.dataset.i!=null)d.innerHTML=details(doc,list[+sec.dataset.i]);
    d.hidden=!o;sec.querySelectorAll('.row').forEach(function(x){x.setAttribute('aria-expanded',o);});
  }
}

var p=new URLSearchParams(location.search).get('p');
var wrap=document.getElementById('wrap');
if(!p||!/^[\w\/.-]+$/.test(p)){wrap.innerHTML='<p class="loading">Norma não encontrada. <a href="./">Ver todas</a>.</p>';return;}
fetch('data/'+p+'.json').then(function(r){if(!r.ok)throw new Error(r.status);return r.json();}).then(render).catch(function(){
  wrap.innerHTML='<p class="loading">Não consegui carregar esta norma. <a href="./">Ver todas</a>.</p>';});
})();
