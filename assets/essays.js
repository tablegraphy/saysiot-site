(function(){
  var E=window.TG.essays||[];var PER=10;
  var box=$('#es'),rowsEl=$('#rows'),yc=$('#yc'),pg=$('#pg'),rd=$('#rd');
  var years=[];E.forEach(function(e){var y=e.d.slice(0,4);if(years.indexOf(y)<0)years.push(y)});
  var yr=years[0],page=0,cur=0;
  function inYear(){return E.map(function(e,i){return i}).filter(function(i){return E[i].d.slice(0,4)===yr})}
  function draw(){
    yc.innerHTML=years.map(function(y){return '<button type="button" data-y="'+y+'" aria-pressed="'+(y===yr)+'">'+y+'</button>'}).join('');
    var ids=inYear();var pages=Math.ceil(ids.length/PER);
    if(page>=pages)page=pages-1;
    rowsEl.innerHTML=ids.slice(page*PER,page*PER+PER).map(function(i){var e=E[i];
      return '<button type="button" data-i="'+i+'"'+(i===cur?' class="on"':'')+'><span class="m dim">'+e.d.replace(/-/g,'.')+'</span><span class="t">'+esc(e.f)+'</span><i class="b" style="width:'+Math.round(Math.min(e.n,2200)/2200*88)+'px"></i></button>'}).join('');
    var h='';for(var p=0;p<pages;p++)h+='<button type="button" data-p="'+p+'" aria-pressed="'+(p===page)+'">'+(p+1)+'</button>';
    pg.innerHTML=pages>1?h:'';
  }
  function show(i,scroll){
    if(i<0||i>=E.length)return;cur=i;var e=E[i];
    yr=e.d.slice(0,4);page=Math.floor(inYear().indexOf(i)/PER);draw();
    var ps=e.b.split(/\n{2,}/).map(function(p){return '<p>'+esc(p.trim())+'</p>'}).join('');
    rd.innerHTML='<button type="button" class="back m" id="back">← 목록</button><div class="meta m dim">'+e.d.replace(/-/g,'.')+'  ·  '+e.n.toLocaleString()+'자  ·  <a href="'+esc(e.u)+'" target="_blank" rel="noopener">인스타그램에서 보기 ↗</a></div>'+ps
      +'<div class="nv m"><button type="button" data-go="'+(i+1)+'"'+(i+1>=E.length?' hidden':'')+'>← 이전 글</button><button type="button" data-go="'+(i-1)+'"'+(i<=0?' hidden':'')+'>다음 글 →</button></div>';
    history.replaceState(null,'','#'+i);
    if(scroll){box.classList.add('reading');window.scrollTo(0,0)}
  }
  $('#idx').addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b)return;
    if(b.hasAttribute('data-i')){show(+b.getAttribute('data-i'),true)}
    else if(b.hasAttribute('data-y')){yr=b.getAttribute('data-y');page=0;draw()}
    else if(b.hasAttribute('data-p')){page=+b.getAttribute('data-p');draw()}
  });
  rd.addEventListener('click',function(e){
    if(e.target.id==='back'){box.classList.remove('reading');window.scrollTo(0,0);return}
    var g=e.target.closest('button[data-go]');if(g){show(+g.getAttribute('data-go'),true)}
  });
  var h=parseInt(location.hash.slice(1),10);
  show(isNaN(h)?0:h,false);
  if(!isNaN(h)&&window.innerWidth<=820)box.classList.add('reading');
})();
