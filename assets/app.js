(function(){
  var q=new URLSearchParams(location.search);var c=q.get('c');
  if(c)document.documentElement.setAttribute('data-c',c);
  var R=window.SYX=window.SYR||document;  /* 아임웹에 넣을 때는 그림자 DOM 루트, 그냥 열면 document */
  window.$=function(s,r){return(r||R).querySelector(s)};
  window.hrefOf=function(slug){return(window.SY_PATHS&&window.SY_PATHS[slug])||slug+'.html'};
  window.imgBase=(window.SY_BASE||'')+'img/books/';
  window.esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(m){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]})};
  window.fmtDate=function(d){var x=new Date(d+'T00:00:00');var w='일월화수목금토'[x.getDay()];return d.replace(/-/g,'.')+' ('+w+')'};
  window.keep=function(){var p=location.search.match(/[?&](c=[^&]*|demo=1)/g);return p?'?'+p.map(function(s){return s.replace(/^[?&]/,'')}).join('&'):''};
  R.querySelectorAll('a[data-keep]').forEach(function(a){a.href=a.getAttribute('href')+keep()});
})();
