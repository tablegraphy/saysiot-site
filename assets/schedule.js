(function(){
  var t=new Date();
  function pad(n){return String(n).padStart(2,'0')}
  var iso=t.getFullYear()+'-'+pad(t.getMonth()+1)+'-'+pad(t.getDate());
  var up=(window.TG.schedule||[]).filter(function(e){return e.d>=iso});
  var W='일월화수목금토';
  function shortDate(d){var x=new Date(d+'T00:00:00');return d.slice(5).replace('-','.')+' ('+W[x.getDay()]+')'}
  function rows(list){
    var h='',cur='';
    list.forEach(function(e){
      var ym=e.d.slice(0,7).replace('-','.');
      if(ym!==cur){cur=ym;h+='<div class="m dim mh">'+ym+'</div>'}
      h+='<div><span class="m dim">'+shortDate(e.d)+'</span><span>'+esc(e.n)+'</span><span class="m dim r">'+[e.t,e.k].filter(Boolean).map(esc).join('  ·  ')+'</span></div>';
    });
    return h||'<div class="dim" style="display:block">예정된 일정이 없습니다.</div>';
  }
  $('#up').innerHTML=rows(up);

  /* 달력 */
  var y0=t.getFullYear(),m0=t.getMonth();
  var last=up.length?up[up.length-1].d:iso;
  var total=(parseInt(last.slice(0,4),10)-y0)*12+parseInt(last.slice(5,7),10)-1-m0;
  var mi=0;
  function draw(){
    var y=y0+Math.floor((m0+mi)/12),m=(m0+mi)%12;
    var ym=y+'-'+pad(m+1);
    $('#mn').textContent=y+'.'+pad(m+1);
    $('#pv').disabled=mi<=0;$('#nx').disabled=mi>=total;
    var first=new Date(y,m,1).getDay(),days=new Date(y,m+1,0).getDate();
    var h=[].map.call(W,function(w){return '<div class="wd m dim">'+w+'</div>'}).join('');
    for(var i=0;i<first;i++)h+='<div class="c e"></div>';
    for(var d=1;d<=days;d++){
      var ds=ym+'-'+pad(d);
      var ev=up.filter(function(e){return e.d===ds});
      h+='<div class="c'+(ds<iso?' past':'')+(ds===iso?' today':'')+'"><span class="m n">'+d+'</span>'
        +ev.map(function(e){return '<span class="ev"><b>'+esc(e.n)+'</b>'+(e.t?'<i class="m dim">'+esc(e.t.split('–')[0])+'</i>':'')+'</span><span class="dot">·</span>'}).join('')+'</div>';
    }
    var rest=(first+days)%7;if(rest)for(var j=rest;j<7;j++)h+='<div class="c e"></div>';
    $('#cal').innerHTML=h;
    $('#ml').innerHTML=rows(up.filter(function(e){return e.d.slice(0,7)===ym}));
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
})();
