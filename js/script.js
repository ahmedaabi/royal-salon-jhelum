// Ticker: seamless loop ke liye content dohra dein
(function(){
  var track = document.getElementById('tickerTrack');
  track.innerHTML += track.innerHTML;
})();

// Abhi khula hai ya band — Pakistan time, rozana 10:00–20:00
(function(){
  try{
    var parts = new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Karachi',hour:'numeric',minute:'numeric',hour12:false}).formatToParts(new Date());
    var h=0,m=0;
    parts.forEach(function(p){ if(p.type==='hour')h=parseInt(p.value,10)%24; if(p.type==='minute')m=parseInt(p.value,10); });
    var mins = h*60+m, open = mins>=600 && mins<1200;
    var dot=document.getElementById('openDot'), txt=document.getElementById('openText'), line=document.getElementById('openLine');
    if(open){
      txt.textContent='Abhi khula hai · raat 8 bajay band hoga';
      line.innerHTML='<strong style="color:var(--wa-ink)">Abhi khula hai.</strong> Walk-in bhi aa sakti hain, lekin time book kar ke aana behtar hai. Band raat 8 bajay hoga.';
    }else{
      dot.classList.add('closed');
      txt.textContent='Abhi band hai · subah 10 bajay khulega';
      line.innerHTML='Abhi salon band hai, subah <strong>10 bajay</strong> khulega. Kal ka time abhi se WhatsApp par book kar sakti hain.';
    }
  }catch(e){}
})();

// Service tabs
(function(){
  var tabs=document.querySelectorAll('.tab');
  tabs.forEach(function(tab){
    tab.addEventListener('click',function(){
      tabs.forEach(function(t){t.setAttribute('aria-selected','false');});
      tab.setAttribute('aria-selected','true');
      document.querySelectorAll('.panel').forEach(function(p){p.classList.remove('active');});
      document.getElementById(tab.getAttribute('data-panel')).classList.add('active');
    });
  });
})();

// Booking -> WhatsApp message
(function(){
  var chips=Array.prototype.slice.call(document.querySelectorAll('#svcChips .chip'));
  var nameEl=document.getElementById('bookName'),
      dateEl=document.getElementById('bookDate'),
      timeEl=document.getElementById('bookTime'),
      preview=document.getElementById('msgPreview'),
      send=document.getElementById('waSend');
  var service=chips[0].getAttribute('data-service');

  try{
    var today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Karachi',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
    dateEl.min=today; dateEl.value=today;
  }catch(e){}

  function prettyDate(v){
    if(!v) return '';
    var d=new Date(v+'T12:00:00');
    return d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  }
  function update(){
    var lines=['Assalam-o-Alaikum, mujhe '+service+' book karna hai.'];
    var name=nameEl.value.trim();
    if(name) lines.push('Mera naam '+name+' hai.');
    var when=prettyDate(dateEl.value);
    if(when) lines.push('Din: '+when+(timeEl.value?', time '+timeEl.value:'')+'.');
    else if(timeEl.value) lines.push('Time: '+timeEl.value+'.');
    lines.push('Baraye meharbani bata dein ye time mil jayega ya nahi, aur aaj ki price kya hai. Shukriya!');
    var msg=lines.join('\n');
    preview.textContent=msg;
    send.href='https://wa.me/923259094208?text='+encodeURIComponent(msg);
  }
  function selectService(svc){
    chips.forEach(function(c){
      c.setAttribute('aria-pressed', c.getAttribute('data-service')===svc ? 'true' : 'false');
    });
    service=svc;
    update();
  }
  chips.forEach(function(c){
    c.addEventListener('click',function(){ selectService(c.getAttribute('data-service')); });
  });
  [nameEl,dateEl,timeEl].forEach(function(el){
    el.addEventListener('input',update);
    el.addEventListener('change',update);
  });
  document.querySelectorAll('[data-book-service]').forEach(function(btn){
    btn.addEventListener('click',function(){
      selectService(btn.getAttribute('data-book-service'));
      document.getElementById('book').scrollIntoView({behavior:'smooth'});
    });
  });
  update();
})();

// Mobile menu
(function(){
  var btn=document.getElementById('menuBtn'), links=document.getElementById('navLinks');
  if(!btn||!links) return;
  btn.addEventListener('click',function(){
    var open=links.classList.toggle('open');
    btn.setAttribute('aria-expanded', open?'true':'false');
    btn.setAttribute('aria-label', open?'Menu band karein':'Menu kholein');
  });
  links.querySelectorAll('a').forEach(function(a){
    a.addEventListener('click',function(){ links.classList.remove('open'); btn.setAttribute('aria-expanded','false'); btn.setAttribute('aria-label','Menu kholein'); });
  });
})();

// Gallery -> service tab
(function(){
  document.querySelectorAll('[data-open-panel]').forEach(function(item){
    item.addEventListener('click',function(){
      var tab=document.querySelector('.tab[data-panel="'+item.getAttribute('data-open-panel')+'"]');
      if(tab) tab.click();
      document.getElementById('services').scrollIntoView({behavior:'smooth'});
    });
  });
})();

// Reveal on scroll (reduced-motion safe)
(function(){
  var els=document.querySelectorAll('.sec-head,.facts-row p,.gal-item,.pack,.deal,.book-card,.preview-wrap,.visit-col,.faq details');
  if(!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  els.forEach(function(el){ el.classList.add('reveal'); });
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
  },{threshold:.05,rootMargin:'0px 0px 8% 0px'});
  els.forEach(function(el){ io.observe(el); });
})();
