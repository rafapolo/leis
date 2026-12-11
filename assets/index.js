(function(){
'use strict';
var all=[],shown=0,cur=[],PAGE=60,sph='',q=document.getElementById('q'),list=document.getElementById('list'),more=document.getElementById('more'),count=document.getElementById('count');
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function fmt(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.');}
function norm(s){return s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();}
var maxT=1;
function item(x){
  var t=x.c[0]+x.c[1]+x.c[2],w=Math.max(4,Math.round(Math.log2(t+1)/Math.log2(maxT+1)*100));
  var seg=[['a',0],['m',1],['d',2]].filter(function(v){return x.c[v[1]];}).map(function(v){return '<span class="'+v[0]+'" style="flex:'+x.c[v[1]]+'"></span>';}).join('');
  return '<li class="item"><a href="lei.html?p='+encodeURIComponent(x.p).replace(/%2F/g,'/')+'">'+
    '<div><div class="t">'+esc(x.n)+' <span class="w">· '+esc(x.w)+'</span></div><div class="e">'+esc(x.e||'')+'</div></div>'+
    '<div class="viz"><div class="bar" style="width:'+w+'%">'+seg+'</div><div class="nums mono">+'+fmt(x.c[0])+' ~'+fmt(x.c[1])+' −'+fmt(x.c[2])+'</div></div>'+
    '<div class="per"><b>'+x.b+'</b> '+(x.b===1?'commit':'commits')+'<br>'+x.d.slice(0,4)+'–'+x.l.slice(0,4)+'</div></a></li>';
}
function apply(){
  var terms=norm(q.value.trim()).split(/\s+/).filter(Boolean);
  cur=all.filter(function(x){if(sph&&x.s!==sph)return false;for(var i=0;i<terms.length;i++)if(x._k.indexOf(terms[i])<0)return false;return true;});
  shown=0;list.innerHTML='';page();
  count.textContent=fmt(cur.length)+' normas'+(cur.length?' · ordenadas por nº de alterações':'');
}
function page(){
  list.insertAdjacentHTML('beforeend',cur.slice(shown,shown+PAGE).map(item).join(''));
  shown=Math.min(cur.length,shown+PAGE);more.hidden=shown>=cur.length;
  more.textContent='Mostrar mais ('+fmt(cur.length-shown)+' restantes)';
}
var tm;q.addEventListener('input',function(){clearTimeout(tm);tm=setTimeout(apply,120);});
document.querySelectorAll('.chip').forEach(function(b){b.addEventListener('click',function(){
  sph=b.dataset.s;document.querySelectorAll('.chip').forEach(function(c){c.setAttribute('aria-pressed',c===b);});apply();});});
more.addEventListener('click',page);
fetch('data/index.json').then(function(r){return r.json();}).then(function(d){
  all=d;all.forEach(function(x){x._k=norm([x.n,x.n.replace(/\./g,''),x.w,x.e,x.p].join(' '));maxT=Math.max(maxT,x.c[0]+x.c[1]+x.c[2]);});
  var h=new URLSearchParams(location.search).get('q');if(h)q.value=h;apply();
}).catch(function(){count.textContent='Não consegui carregar o índice.';});
})();
