document.addEventListener('DOMContentLoaded',function(){
  var header=document.querySelector('.site-header');
  function onScroll(){ if(header) header.classList.toggle('is-scrolled',window.scrollY>10); }
  window.addEventListener('scroll',onScroll,{passive:true}); onScroll();

  var toggle=document.querySelector('.navtoggle'),links=document.getElementById('primary-navigation');
  function setMenu(open){
    if(!toggle||!links)return;
    links.classList.toggle('open',open); if(header)header.classList.toggle('menu-open',open);
    toggle.setAttribute('aria-expanded',open?'true':'false');
    toggle.setAttribute('aria-label',open?'Close menu':'Open menu');
    toggle.textContent=open?'✕':'☰';
  }
  if(toggle&&links){
    toggle.addEventListener('click',function(){setMenu(!links.classList.contains('open'));});
    links.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){setMenu(false);});});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')setMenu(false);});
  }

  var rev=document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target);}});},{threshold:0,rootMargin:"0px 0px -8% 0px"});
    rev.forEach(function(el){io.observe(el);});
  } else rev.forEach(function(el){el.classList.add('visible');});

  var car=document.querySelector('.carousel');
  if(car){
    var slides=car.querySelectorAll('.slide'),dots=document.querySelectorAll('.carousel-dots button'),idx=0,timer;
    function show(i){
      idx=(i+slides.length)%slides.length;
      slides.forEach(function(s,k){s.classList.toggle('active',k===idx);s.setAttribute('aria-hidden',k===idx?'false':'true');});
      dots.forEach(function(d,k){d.classList.toggle('active',k===idx);d.setAttribute('aria-current',k===idx?'true':'false');});
    }
    function restart(){clearInterval(timer);if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)timer=setInterval(function(){show(idx+1);},4500);}
    var p=car.querySelector('.carousel-arrow.prev'),n=car.querySelector('.carousel-arrow.next');
    if(p)p.addEventListener('click',function(){show(idx-1);restart();});
    if(n)n.addEventListener('click',function(){show(idx+1);restart();});
    dots.forEach(function(d,k){d.addEventListener('click',function(){show(k);restart();});});
    var sx=null;car.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;},{passive:true});
    car.addEventListener('touchend',function(e){if(sx===null)return;var dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>40){show(idx+(dx<0?1:-1));restart();}sx=null;});
    restart();
  }

  if(document.querySelector('.gitem')){
    var lb=document.createElement('div');lb.className='lightbox';lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');
    lb.innerHTML='<div class="lightbox-inner"><button class="lightbox-close-btn" type="button" aria-label="Close">\u2715</button><div class="lb-frame"><img alt=""/><div class="lb-nav"><button class="lb-prev" type="button" aria-label="Previous photo">\u2039</button><button class="lb-next" type="button" aria-label="Next photo">\u203A</button></div></div><div class="lb-caption"><h3></h3><p></p></div></div>';
    document.body.appendChild(lb);
    var img=lb.querySelector('.lb-frame img'),h=lb.querySelector('h3'),d=lb.querySelector('p'),cur=0,items=[];
    function open(i){
      cur=(i+items.length)%items.length;var it=items[cur],im=it.querySelector('img'),cap=it.querySelector('.gcap');
      img.src=im.getAttribute('src');img.alt=im.alt;h.textContent=cap?cap.textContent:'';d.textContent=im.alt;
      lb.classList.add('open');document.body.style.overflow='hidden';
      var nx=items[(cur+1)%items.length].querySelector('img');if(nx){var pre=new Image();pre.src=nx.getAttribute('src');}
    }
    function close(){lb.classList.remove('open');document.body.style.overflow='';}
    document.addEventListener('click',function(e){
      var it=e.target.closest&&e.target.closest('.gitem');if(!it||it.classList.contains('gitem-pending'))return;
      var grid=it.closest('.gallery-grid');items=Array.prototype.slice.call((grid||document).querySelectorAll('.gitem'));open(items.indexOf(it));
    });
    lb.querySelector('.lightbox-close-btn').addEventListener('click',close);
    lb.querySelector('.lb-prev').addEventListener('click',function(){open(cur-1);});
    lb.querySelector('.lb-next').addEventListener('click',function(){open(cur+1);});
    lb.addEventListener('click',function(e){if(e.target===lb)close();});
    document.addEventListener('keydown',function(e){if(!lb.classList.contains('open'))return;if(e.key==='Escape')close();if(e.key==='ArrowRight')open(cur+1);if(e.key==='ArrowLeft')open(cur-1);});
    var tx=null;lb.addEventListener('touchstart',function(e){tx=e.touches[0].clientX;},{passive:true});
    lb.addEventListener('touchend',function(e){if(tx===null)return;var dx=e.changedTouches[0].clientX-tx;if(Math.abs(dx)>50)open(cur+(dx<0?1:-1));tx=null;});
  }

  /* Launch gallery: finds every /gallery/kelvin-book-launch (N).webp that exists and shows them 24 at a time */
  var grid=document.querySelector('.launch-gallery'),moreWrap=document.getElementById('galleryMoreWrap');
  if(grid&&moreWrap){
    var BASE='/gallery/',PREFIX='kelvin-book-launch',EXT='.webp',MAX=300,PAGE=24,found=[],shown=0,started=false;
    var moreBtn=document.getElementById('galleryMore'),count=document.getElementById('galleryCount');
    function url(n){return BASE+encodeURI(PREFIX+' ('+n+')'+EXT);}
    function exists(n){return fetch(url(n),{method:'HEAD'}).then(function(r){return r.ok;}).catch(function(){return false;});}
    function addTiles(){
      var end=Math.min(shown+PAGE,found.length);
      for(var i=shown;i<end;i++){
        var b=document.createElement('button');b.type='button';b.className='gitem';
        var im=document.createElement('img');im.src=url(found[i]);im.alt='Photo '+(i+1)+' from the book launch of This Is Our Country';im.loading='lazy';im.decoding='async';
        im.style.cssText='position:absolute;height:100%;width:100%;left:0;top:0;color:transparent;object-fit:cover';
        b.appendChild(im);grid.appendChild(b);
      }
      shown=end;count.textContent='Showing '+shown+' of '+found.length+' photos';
      moreWrap.hidden=false;moreBtn.style.display=shown<found.length?'':'none';
    }
    function scan(){
      if(started)return;started=true;var cache=null;
      try{cache=JSON.parse(sessionStorage.getItem('launchGalleryV1')||'null');}catch(e){}
      function finish(list){
        if(list.length<6)return; /* keep the original gallery if the new photos are not on the server */
        found=list;grid.innerHTML='';shown=0;addTiles();
      }
      if(cache&&cache.length){finish(cache);return;}
      var nums=[],res={},i=1,active=0;
      for(var n=1;n<=MAX;n++)nums.push(n);
      function next(){
        while(active<12&&i<=MAX){(function(n){active++;exists(n).then(function(ok){res[n]=ok;active--;next();});})(i++);}
        if(active===0&&i>MAX){
          var list=nums.filter(function(n){return res[n];});
          try{sessionStorage.setItem('launchGalleryV1',JSON.stringify(list));}catch(e){}
          finish(list);
        }
      }
      next();
    }
    moreBtn.addEventListener('click',addTiles);
    if('IntersectionObserver' in window){var go=new IntersectionObserver(function(es){if(es[0].isIntersecting){go.disconnect();scan();}},{rootMargin:'400px'});go.observe(grid);}else scan();
  }

  var form=document.querySelector('form');
  if(form&&document.getElementById('message')){
    var started=Date.now();
    form.addEventListener('submit',function(e){
      e.preventDefault();
      var n=document.getElementById('name').value,em=document.getElementById('email').value,m=document.getElementById('message').value;
      var btn=form.querySelector('button[type=submit]'),st=form.querySelector('.form-status'),hp=document.getElementById('website');
      function say(t,ok){if(st){st.textContent=t;st.style.color=ok?'':'#b91c1c';}}
      function mail(){window.location.href='mailto:author@kelvintadiwa.com?subject='+encodeURIComponent('Message from '+n)+'&body='+encodeURIComponent(m+'\n\n'+n+' ('+em+')');}
      btn.disabled=true;say('Sending...',true);
      fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:n,email:em,message:m,website:hp?hp.value:'',t:started})})
        .then(function(r){return r.json().catch(function(){return {ok:false};}).then(function(j){return {status:r.status,j:j};});})
        .then(function(x){
          if(x.j&&x.j.ok){form.reset();say('Thank you, your message has been sent. Kelvin will get back to you soon.',true);}
          else if(x.status===422||x.status===429){say(x.j.error||'Please check the form and try again.',false);}
          else{say('Opening your email app instead...',true);mail();}
        })
        .catch(function(){say('Opening your email app instead...',true);mail();})
        .then(function(){btn.disabled=false;});
    });
  }
});
