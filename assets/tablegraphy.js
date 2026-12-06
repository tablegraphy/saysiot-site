(function(){
  var T=window.TG.tg;var K={video:'영상',audio:'팟캐스트',offline:'오프라인',text:'책·글',online:'온라인'};
  function yt(u){var m=/youtu\.be\/([\w-]{11})/.exec(u||'');return m?m[1]:''}
  var ORDER=['video','offline','audio','online','text'];
  var list=$('#tw');
  function draw(){
    list.innerHTML=ORDER.map(function(k){
      var ws=T.works.filter(function(w){return w.k===k});if(!ws.length)return '';
      return '<div class="tg"><h3>'+(K[k]||k)+'</h3><div class="list">'+ws.map(function(w){
        var id=yt(w.u);
        var name=id?'<button type="button" class="vt" data-v="'+id+'" data-u="'+esc(w.u)+'" aria-expanded="false">'+esc(w.n)+' <span class="m">＋</span></button>'
          :w.u?'<a href="'+esc(w.u)+'" target="_blank" rel="noopener">'+esc(w.n)+' ↗</a>':esc(w.n);
        return '<div><span>'+name+'</span><span class="m dim r">'+[w.c,w.r].filter(Boolean).map(esc).join('<i class="sep"></i>')+'</span></div>';
      }).join('')+'</div></div>';
    }).join('');
  }
  function closeAll(){
    var o=list.querySelector('.vd');if(o)o.parentNode.removeChild(o);
    [].forEach.call(list.querySelectorAll('.vt[aria-expanded=true]'),function(b){b.setAttribute('aria-expanded','false');b.lastChild.textContent='＋';b.parentNode.parentNode.classList.remove('open')});
  }
  list.addEventListener('click',function(e){
    var b=e.target.closest('.vt');if(!b)return;
    var was=b.getAttribute('aria-expanded')==='true';closeAll();if(was)return;
    var row=b.parentNode.parentNode;row.classList.add('open');b.setAttribute('aria-expanded','true');b.lastChild.textContent='－';
    var d=document.createElement('div');d.className='vd';
    d.innerHTML='<iframe src="https://www.youtube-nocookie.com/embed/'+b.getAttribute('data-v')+'?rel=0" title="'+esc(b.textContent)+'" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>'
      +'<a class="m" href="'+esc(b.getAttribute('data-u'))+'" target="_blank" rel="noopener">유튜브에서 보기 ↗</a>';
    row.parentNode.insertBefore(d,row.nextSibling);
  });
  draw();
  $('#tp').textContent=T.partners+' 등';$('#ta').textContent=T.artists+' 등';$('#ti').textContent=T.interviewees+' 등';
})();
