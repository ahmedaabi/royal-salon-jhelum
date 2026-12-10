// Ticker: repeat content for a seamless loop
(function(){
  var track = document.getElementById('tickerTrack');
  track.innerHTML += track.innerHTML;
})();

// Open or closed now — Pakistan time, daily 10:00-20:00
(function(){
  try{
    var parts = new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Karachi',hour:'numeric',minute:'numeric',hour12:false}).formatToParts(new Date());
    var h=0,m=0;
    parts.forEach(function(p){ if(p.type==='hour')h=parseInt(p.value,10)%24; if(p.type==='minute')m=parseInt(p.value,10); });
    var mins = h*60+m, open = mins>=600 && mins<1200;
    var dot=document.getElementById('openDot'), txt=document.getElementById('openText'), line=document.getElementById('openLine');
    if(open){
      txt.textContent='Open now · closes at 8 PM';
      line.innerHTML='<strong style="color:var(--wa-ink)">Open now.</strong> Walk-ins are welcome, but booking your time is better. We close at 8 PM.';
    }else{
      dot.classList.add('closed');
      txt.textContent='Closed now · opens at 10 AM';
      line.innerHTML='The salon is closed now and opens at <strong>10 AM</strong>. You can book tomorrow\'s time on WhatsApp now.';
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
    var lines=['Assalam-o-Alaikum, I want to book '+service+'.'];
    var name=nameEl.value.trim();
    if(name) lines.push('My name is '+name+'.');
    var when=prettyDate(dateEl.value);
    if(when) lines.push('Day: '+when+(timeEl.value?', time '+timeEl.value:'')+'.');
    else if(timeEl.value) lines.push('Time: '+timeEl.value+'.');
    lines.push('Please let me know if this time is available, and what the price is today. Thank you!');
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
    btn.setAttribute('aria-label', open?'Close menu':'Open menu');
  });
  links.querySelectorAll('a').forEach(function(a){
    a.addEventListener('click',function(){ links.classList.remove('open'); btn.setAttribute('aria-expanded','false'); btn.setAttribute('aria-label','Open menu'); });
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

// Writing animation: script text is revealed like handwriting
(function(){
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var heroWrites = document.querySelectorAll('.write-hero');
  if(reduced || !('IntersectionObserver' in window)){
    document.querySelectorAll('.write').forEach(function(el){ el.classList.add('in'); });
  }else{
    setTimeout(function(){
      heroWrites.forEach(function(el){ el.classList.add('in'); });
    }, 150);
    // Observe the parent: a fully clip-path-hidden element reports
    // intersectionRatio 0 to IntersectionObserver, so it can never trigger itself.
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting){
          (e.target._writeEls || []).forEach(function(el){ el.classList.add('in'); });
          io.unobserve(e.target);
        }
      });
    },{rootMargin:'0px 0px -8% 0px'});
    document.querySelectorAll('.write:not(.write-hero)').forEach(function(el){
      var parent = el.parentElement;
      if(!parent){ el.classList.add('in'); return; }
      if(!parent._writeEls){ parent._writeEls = []; io.observe(parent); }
      parent._writeEls.push(el);
    });
  }
})();

// Section headings: words rise in one by one
(function(){
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var heads = document.querySelectorAll('.sec-head h2');
  heads.forEach(function(h){
    var text = h.textContent.trim();
    h.setAttribute('aria-label', text);
    h.textContent = '';
    h.classList.add('split');
    text.split(/\s+/).forEach(function(word, i){
      var span = document.createElement('span');
      span.className = 'w';
      span.setAttribute('aria-hidden','true');
      span.textContent = word;
      span.style.transitionDelay = (i * 70) + 'ms';
      h.appendChild(span);
      h.appendChild(document.createTextNode(' '));
    });
  });
  if(!('IntersectionObserver' in window)){
    heads.forEach(function(h){ h.classList.add('words-in'); });
    return;
  }
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if(e.isIntersecting){ e.target.classList.add('words-in'); io.unobserve(e.target); }
    });
  },{threshold:.35});
  heads.forEach(function(h){ io.observe(h); });
})();

// Typewriter: services rotate in the hero
(function(){
  var el = document.getElementById('typeText');
  if(!el) return;
  var words = ['Bridal Signature Package','Keratin Treatment','Hydra Whitening Facial','Party Makeup','Manicure & Pedicure'];
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    el.textContent = 'Bridal, keratin, facials and nails';
    return;
  }
  var wi = 0, ci = 0, deleting = false, visible = true;
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(entries){ visible = entries[0].isIntersecting; })
      .observe(el);
  }
  function tick(){
    if(document.hidden || !visible){ setTimeout(tick, 600); return; }
    var word = words[wi];
    ci += deleting ? -1 : 1;
    el.textContent = word.slice(0, ci);
    var delay = deleting ? 30 : 62;
    if(!deleting && ci === word.length){ delay = 1700; deleting = true; }
    else if(deleting && ci === 0){ deleting = false; wi = (wi + 1) % words.length; delay = 380; }
    setTimeout(tick, delay);
  }
  setTimeout(tick, 700);
})();

// 3D tilt on text cards (mouse / trackpad only; touch keeps the flip-in)
(function(){
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if(!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var groups = [
    ['.hero-media', 5],
    ['.price-line div', 8],
    ['.facts-row p', 7],
    ['.pack', 7],
    ['.deal', 5],
    ['.gal-item', 8]
  ];
  groups.forEach(function(group){
    document.querySelectorAll(group[0]).forEach(function(el){
      var max = group[1], leaveTimer = null;
      el.classList.add('tilt');
      el.addEventListener('pointerenter', function(){
        clearTimeout(leaveTimer);
        el.classList.add('is-tilting');
      });
      el.addEventListener('pointermove', function(e){
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width;
        var y = (e.clientY - r.top) / r.height;
        el.style.setProperty('--mx', (x * 100) + '%');
        el.style.setProperty('--my', (y * 100) + '%');
        el.style.transform = 'perspective(900px) rotateX(' + ((0.5 - y) * max).toFixed(2) +
          'deg) rotateY(' + ((x - 0.5) * max).toFixed(2) + 'deg) translateY(-4px)';
      });
      el.addEventListener('pointerleave', function(){
        el.style.transform = '';
        leaveTimer = setTimeout(function(){ el.classList.remove('is-tilting'); }, 260);
      });
    });
  });
})();
