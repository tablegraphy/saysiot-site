(function(){
  var ms=(window.TG.meetups||[]).slice().sort(function(a,b){return a.o-b.o});
  var demo=/[?&]demo=1/.test(location.search);
  function bookCount(n){var c=0;(window.TG.books||[]).forEach(function(b){var m=(b.m||[]).concat(demo?(b.demo||[]):[]);if(m.indexOf(n)>-1)c++});return c}
  function link(u){var ig=/instagram\.com\/([^\/?#]+)/.exec(u);return '<a href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(ig?'@'+ig[1]:u.replace(/^https?:\/\/(www\.)?/,'').replace(/\/$/,''))+' ↗</a>'}
  function item(m){
    var kv=[['기간',m.p],['시간',m.t],['장소',m.w]].filter(function(x){return x[1]}).map(function(x){return '<dt>'+x[0]+'</dt><dd>'+esc(x[1])+'</dd>'}).join('')+(m.h?'<dt>링크</dt><dd>'+link(m.h)+'</dd>':'');
    var bc=bookCount(m.n);
    return '<section class="mt" id="m'+m.o+'"><div><h3>'+esc(m.n)+'</h3><div class="m dim st">'+(['진행 중','종료','예정'].indexOf(m.s)>-1?esc(m.s):'')+'</div></div><div>'
      +'<div class="one">'+esc(m.l)+'</div><p>'+esc(m.i)+'</p>'
      +(kv?'<dl class="kv s">'+kv+'</dl>':'')
      +(bc?'<a class="bk m" href="'+hrefOf('books')+'?m='+encodeURIComponent(m.n)+(demo?'&demo=1':'')+(/[?&]c=/.test(location.search)?'&'+location.search.match(/c=[^&]*/)[0]:'')+'">함께 읽은 책 '+bc+'권 →</a>':'')
      +'</div></section>';
  }
  var reg=ms.filter(function(m){return m.k==='정기'}).sort(function(a,b){return (b.s==='진행 중')-(a.s==='진행 중')||a.o-b.o}),one=ms.filter(function(m){return m.k!=='정기'});
  $('#reg').innerHTML=reg.map(item).join('');
  $('#one').innerHTML=one.map(item).join('');
  if(/^#m\d+$/.test(location.hash)){var el=$(location.hash);if(el)el.scrollIntoView()}
})();
