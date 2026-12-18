(function(){
  var demo=/[?&]demo=1/.test(location.search);
  var books=(window.TG.books||[]).map(function(b){b.mm=(b.m||[]).concat(demo?(b.demo||[]):[]);return b});
  var names=[];books.forEach(function(b){b.mm.forEach(function(n){if(names.indexOf(n)<0)names.push(n)})});
  var cur=new URLSearchParams(location.search).get('m')||'';
  var wall=$('#wall'),chips=$('#chips');if(/[?&]flush=1/.test(location.search))wall.classList.add('flush');
  var views=$('#views'),view='',drawnW=0;
  try{view=localStorage.getItem('sy_books_view')||''}catch(e){}
  if(view!=='shelf')view='cover';
  function num(b){return parseInt(String(b.id).replace(/\D/g,''),10)||0}
  function spine(b){
    var h=Math.round((b.kh||200)*.92),w=b.k?Math.max(9,Math.round(h*b.kr)):14,inner;
    if(b.k)inner='<img loading="lazy" alt="" src="'+esc(b.k)+'">';
    else{
      var v=b.v||0,s=(b.s||0)*.7,f=function(n){var k=(n+(b.h||0)/60)%6;return Math.round(255*(v-v*s*Math.max(0,Math.min(k,4-k,1))))};
      var c=b.f?[f(5),f(3),f(1)]:[214,207,189],fg=(.3*c[0]+.6*c[1]+.1*c[2])>140?'#222':'#f4efe2',bg='rgb('+c+')';
      if(b.kc){bg=b.kc[0];fg=b.kc[1]}
      inner='<span class="nop" style="background:'+esc(bg)+';color:'+esc(fg)+'"><i>'+esc(b.t.split(':')[0])+'</i></span>';
    }
    return{w:w,h:h,n:num(b),html:function(st){return '<button type="button" class="bk" data-id="'+esc(b.id)+'" aria-label="'+esc(b.t)+'" title="'+esc(b.t)+'" style="width:'+w+'px;height:'+h+'px;'+(st||'')+'">'+inner+'</button>'}};
  }
  /* 책장: 칸마다 폭을 채우고, 일부 칸은 끝에 한 권을 기대거나 몇 권을 눕혀 쌓는다. 번호로 정해서 열 때마다 같다 */
  function shelves(list,W){
    var q=list.map(spine),out='',i=0,k=0;
    while(i<q.length){
      var stack=[],lean=k%3!==2,sw=0,sh=0;
      if((k===1||k===5)&&q.length-i>8){stack=q.slice(i,i+3);i+=3;lean=false;stack.forEach(function(b){sw=Math.max(sw,b.h+8);sh+=b.w})}
      var cap=W-(stack.length?sw+8:0)-(lean?48:0)-(k*13%22),row=[],x=0;
      while(i<q.length){var g=q[i].n%4===0?1:0;if(row.length&&x+q[i].w+g>cap)break;row.push([q[i],g]);x+=q[i].w+g;i++}
      var tail='';
      if(lean&&i<q.length){
        var t=(11+k*5%7)*Math.PI/180,d=0,b;
        for(;;){
          b=q[i];var hp=row[row.length-1][0].h;
          d=b.h*Math.cos(t)>hp?hp*Math.tan(t):b.h*Math.sin(t);
          if(x+d+b.w*Math.cos(t)<=W||row.length<2)break;
          var last=row.pop();x-=last[0].w+last[1];i--;
        }
        if(x+d+b.w*Math.cos(t)<=W){i++;tail=b.html('margin-left:'+(d-row[row.length-1][1]).toFixed(1)+'px;transform-origin:0 100%;transform:rotate(-'+(t*180/Math.PI).toFixed(1)+'deg)')}
      }
      var top=sh,html='';
      row.forEach(function(r){top=Math.max(top,r[0].h);html+=r[0].html(r[1]?'margin-right:'+r[1]+'px':'')});
      if(tail)top=Math.max(top,q[i-1].h);
      html+=tail;
      if(stack.length){
        var st='<div class="stack">'+stack.map(function(b){return '<div style="width:'+b.h+'px;height:'+b.w+'px;margin-left:'+(b.n*5%9)+'px">'+b.html('transform-origin:0 0;transform:translateY('+b.w+'px) rotate(-90deg)')+'</div>'}).join('')+'</div>';
        html=k===5?st+'<div style="width:8px"></div>'+html:html+'<div style="width:8px"></div>'+st;
      }
      out+='<div class="shelf" style="height:'+(top+16)+'px">'+html+'</div>';k++;
    }
    return out;
  }
  function draw(){
    chips.innerHTML=names.length?['전체'].concat(names).map(function(n){var on=(n==='전체'&&!cur)||n===cur;return '<button type="button" data-n="'+esc(n==='전체'?'':n)+'" aria-pressed="'+on+'">'+esc(n)+'</button>'}).join(''):'';
    chips.hidden=!names.length;
    var list=books.filter(function(b){return !cur||b.mm.indexOf(cur)>-1});
    views.querySelectorAll('[data-v]').forEach(function(v){v.setAttribute('aria-pressed',v.getAttribute('data-v')===view)});
    wall.className='wall'+(view==='shelf'?' shelves':'')+(/[?&]flush=1/.test(location.search)?' flush':'');
    if(view==='shelf'){drawnW=wall.clientWidth;wall.innerHTML=shelves(list,drawnW||320);return}
    wall.innerHTML=list.map(function(b){
      return '<figure class="bk-i" data-id="'+esc(b.id)+'" style="--ar:'+b.ar+'">'+(b.f?'<img loading="lazy" alt="'+esc(b.t)+' 표지" src="'+imgBase+b.f+'" width="260" height="'+Math.round(260/b.ar)+'">':'<div class="ph" role="img" aria-label="'+esc(b.t)+'"></div>')
        +'<div class="t">'+esc(b.t)+'</div><div class="a">'+esc(b.a)+'</div>'
        +b.mm.map(function(n){return '<button type="button" class="l m" data-n="'+esc(n)+'">'+esc(n.replace(/^만드는 사이, /,''))+'</button>'}).join('')+'</figure>';
    }).join('');
  }
  SYX.addEventListener('click',function(e){var t=e.target.closest('[data-n]');if(!t)return;cur=t.getAttribute('data-n');draw();window.scrollTo(0,0)});
  views.addEventListener('click',function(e){var v=e.target.closest('[data-v]');if(!v)return;view=v.getAttribute('data-v');try{localStorage.setItem('sy_books_view',view)}catch(x){}draw()});
  window.addEventListener('resize',function(){if(view==='shelf'&&wall.isConnected&&wall.clientWidth!==drawnW)draw()});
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
    var f=e.target.closest('.bk-i,.bk');if(!f)return;
    var b=books.filter(function(x){return String(x.id)===f.getAttribute('data-id')})[0];if(b)open(b);
  });
  pop.addEventListener('click',function(e){if(!e.target.closest('figure')||e.target.closest('.l'))close()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
  draw();
})();
