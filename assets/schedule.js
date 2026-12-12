/* 일정은 구글 캘린더 '3. 사이시옷 (오피셜)'을 앱스 스크립트(일정 연동)로 읽어 온다.
   캘린더에 있는 것만 나오고, 설명에 #비공개 를 쓰거나 비공개로 둔 일정은 나가지 않는다. 고치면 최대 5분 안에 반영.
   앱스 스크립트가 느릴 때가 있어(1~15초), 지난번에 받은 일정을 브라우저에 저장해 두었다가 먼저 보여 주고 뒤에서 새로 확인한다. */
(function(){
  var FEED='https://script.google.com/macros/s/AKfycbwkEZBCbtO9WwwqO6nmuU3hp5gWSS3qfIOrUP_ZhAqy5EOcnkMYmeZmLaBXBSeplKK5/exec';
  var KEY='sy_feed_v1';
  function conv(j){return (j.events||[]).map(function(e){return {d:e.date,end:e.endDate||'',t:(e.time||'').replace(/\s*–\s*/,'–'),n:e.title,k:e.category||''}})}
  function up(c){var d=new Date(),p=function(n){return String(n).padStart(2,'0')},iso=d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());return JSON.stringify(c.filter(function(e){return (e.end||e.d)>=iso}))}
  var cached=null,shown='';
  try{cached=localStorage.getItem(KEY)}catch(e){}
  if(!cached&&window.SY_SEED_CAL)cached=window.SY_SEED_CAL;
  if(cached){try{var c0=conv(JSON.parse(cached));run(c0);shown=up(c0)}catch(e){cached=null}}
  if(!cached)$('#up').innerHTML='<div class="dim" style="display:block">일정을 불러오는 중입니다.</div>';
  fetch(FEED).then(function(r){return r.text()}).then(function(txt){
    var j=JSON.parse(txt);
    try{localStorage.setItem(KEY,txt)}catch(e){}
    var c1=conv(j);if(up(c1)!==shown)run(c1);
  }).catch(function(){
    if(!cached)$('#up').innerHTML='<div class="dim" style="display:block">일정을 불러오지 못했습니다.</div>';
  });
})();
function run(all){
  var t=new Date();
  function pad(n){return String(n).padStart(2,'0')}
  var iso=t.getFullYear()+'-'+pad(t.getMonth()+1)+'-'+pad(t.getDate());
  var up=all.filter(function(e){return (e.end||e.d)>=iso}).sort(function(a,b){return (a.d+a.t)<(b.d+b.t)?-1:1});
  var W='일월화수목금토';
  function shortDate(d){var x=new Date(d+'T00:00:00');return d.slice(5).replace('-','.')+' ('+W[x.getDay()]+')'}
  function rows(list){
    var h='',cur='';
    list.forEach(function(e){
      var ym=e.d.slice(0,7).replace('-','.');
      if(ym!==cur){cur=ym;h+='<div class="m dim mh">'+ym+'</div>'}
      h+='<div><span class="m dim">'+shortDate(e.d)+'</span><span>'+esc(e.n)+'</span><span class="m dim r">'+[e.end?'~ '+e.end.slice(5).replace('-','.'):'',e.t,e.k==='정기'?'정기 모임':e.k].filter(Boolean).map(esc).join('  ·  ')+'</span></div>';
    });
    return h||'<div class="dim" style="display:block">예정된 일정이 없습니다.</div>';
  }
  var lim=new Date(t.getFullYear(),t.getMonth(),t.getDate()+14);var limIso=lim.getFullYear()+'-'+pad(lim.getMonth()+1)+'-'+pad(lim.getDate());
  $('#up').innerHTML=rows(up.filter(function(e){return e.d<=limIso}));  /* 목록은 오늘부터 2주, 나머지는 달력 */

  /* 달력 */
  var y0=t.getFullYear(),m0=t.getMonth();
  var last=up.reduce(function(m,e){var x=e.end||e.d;return x>m?x:m},iso);
  var total=(parseInt(last.slice(0,4),10)-y0)*12+parseInt(last.slice(5,7),10)-1-m0;
  var mi=0;
  function span(e){return (Date.parse((e.end||e.d)+'T00:00:00Z')-Date.parse(e.d+'T00:00:00Z'))/864e5+1}
  var lng=up.filter(function(e){return e.end&&span(e)>=3}).sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:0});
  function draw(){
    var y=y0+Math.floor((m0+mi)/12),m=(m0+mi)%12;
    var ym=y+'-'+pad(m+1);
    $('#mn').textContent=y+'.'+pad(m+1);
    $('#pv').disabled=mi<=0;$('#nx').disabled=mi>=total;
    var first=new Date(y,m,1).getDay(),days=new Date(y,m+1,0).getDate();
    var h=[].map.call(W,function(w){return '<div class="wd m dim">'+w+'</div>'}).join('');
    for(var i=0;i<first;i++)h+='<div class="c e"></div>';
    /* 3일 이상 일정은 칸마다 글자를 반복하지 않고, 그 주를 가로지르는 선으로 */
    var wks=[];
    for(var w=0;w<Math.ceil((first+days)/7);w++){
      var a=ym+'-'+pad(Math.max(1,w*7-first+1)),b=ym+'-'+pad(Math.min(days,w*7+7-first));
      wks.push(lng.filter(function(e){return e.d<=b&&(e.end||e.d)>=a}));
    }
    for(var d=1;d<=days;d++){
      var ds=ym+'-'+pad(d),col=(first+d-1)%7,wl=wks[Math.floor((first+d-1)/7)];
      var ev=up.filter(function(e){return e.d<=ds&&ds<=(e.end||e.d)&&lng.indexOf(e)<0});  /* 1~2일 일정은 기간의 모든 칸에 */
      h+='<div class="c'+(ds<iso?' past':'')+(ds===iso?' today':'')+'"><span class="m n">'+d+'</span>'
        +wl.map(function(e){
          if(!(e.d<=ds&&ds<=e.end))return '<span class="ln x"></span>';
          return '<span class="ln'+(e.d===ds?' st':'')+(e.end===ds?' en':'')+'"><u>'+((e.d===ds||col===0||d===1)?esc(e.n):'')+'</u></span>';
        }).join('')
        +ev.map(function(e){return '<span class="ev"><b>'+esc(e.n)+'</b>'+(e.t?'<i class="m dim">'+esc(e.t.split('–')[0])+'</i>':'')+'</span><span class="dot">·</span>'}).join('')+'</div>';
    }
    var rest=(first+days)%7;if(rest)for(var j=rest;j<7;j++)h+='<div class="c e"></div>';
    $('#cal').innerHTML=h;
    $('#ml').innerHTML=rows(up.filter(function(e){return e.d.slice(0,7)<=ym&&ym<=(e.end||e.d).slice(0,7)}));
  }
  $('#pv').onclick=function(){if(mi>0){mi--;draw()}};
  $('#nx').onclick=function(){if(mi<total){mi++;draw()}};
  var tabs=SYX.querySelectorAll('.tabs button');
  [].forEach.call(tabs,function(b){b.onclick=function(){
    var v=b.getAttribute('data-v');
    [].forEach.call(tabs,function(x){x.setAttribute('aria-pressed',x===b)});
    $('#lv').hidden=v!=='list';$('#cv').hidden=v!=='cal';
    if(v==='cal')draw();
  }});
  if(!$('#cv').hidden)draw();
}
