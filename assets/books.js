(function(){
  var demo=/[?&]demo=1/.test(location.search);
  var books=(window.TG.books||[]).map(function(b){b.mm=(b.m||[]).concat(demo?(b.demo||[]):[]);return b});
  var names=[];books.forEach(function(b){b.mm.forEach(function(n){if(names.indexOf(n)<0)names.push(n)})});
  var cur=new URLSearchParams(location.search).get('m')||'';
  var wall=$('#wall'),chips=$('#chips');if(/[?&]flush=1/.test(location.search))wall.classList.add('flush');
  function draw(){
    chips.innerHTML=names.length?['전체'].concat(names).map(function(n){var on=(n==='전체'&&!cur)||n===cur;return '<button type="button" data-n="'+esc(n==='전체'?'':n)+'" aria-pressed="'+on+'">'+esc(n)+'</button>'}).join(''):'';
    chips.hidden=!names.length;
    var list=books.filter(function(b){return !cur||b.mm.indexOf(cur)>-1});
    wall.innerHTML=list.map(function(b){
      return '<figure class="bk-i" data-id="'+esc(b.id)+'" style="--ar:'+b.ar+'">'+(b.f?'<img loading="lazy" alt="'+esc(b.t)+' 표지" src="'+imgBase+b.f+'" width="260" height="'+Math.round(260/b.ar)+'">':'<div class="ph" role="img" aria-label="'+esc(b.t)+'"></div>')
        +'<div class="t">'+esc(b.t)+'</div><div class="a">'+esc(b.a)+'</div>'
        +b.mm.map(function(n){return '<button type="button" class="l m" data-n="'+esc(n)+'">'+esc(n.replace(/^만드는 사이, /,''))+'</button>'}).join('')+'</figure>';
    }).join('');
  }
  SYX.addEventListener('click',function(e){var t=e.target.closest('[data-n]');if(!t)return;cur=t.getAttribute('data-n');draw();window.scrollTo(0,0)});
  /* 표지를 누르면 작은 창 */
  var pop=document.createElement('div');pop.className='pop';pop.hidden=true;pop.tabIndex=-1;(SYX.host?SYX.querySelector('.sy'):document.body).appendChild(pop);
  function open(b){
    pop.innerHTML='<figure>'+(b.f?'<img alt="'+esc(b.t)+' 표지" src="'+imgBase+b.f+'">':'<div class="ph"></div>')
      +'<figcaption><b>'+esc(b.t)+'</b>'+(b.a?'<span>'+esc(b.a)+'</span>':'')+(b.p?'<span class="m dim">'+esc(b.p)+'</span>':'')
      +b.mm.map(function(n){return '<button type="button" class="l m" data-n="'+esc(n)+'">'+esc(n.replace(/^만드는 사이, /,''))+'</button>'}).join('')+'</figcaption></figure>';
    pop.hidden=false;document.body.style.overflow='hidden';pop.focus();
  }
  function close(){pop.hidden=true;document.body.style.overflow=''}
  wall.addEventListener('click',function(e){
    if(e.target.closest('.l'))return;
    var f=e.target.closest('.bk-i');if(!f)return;
    var b=books.filter(function(x){return String(x.id)===f.getAttribute('data-id')})[0];if(b)open(b);
  });
  pop.addEventListener('click',function(e){if(!e.target.closest('figure')||e.target.closest('.l'))close()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
  draw();
})();
