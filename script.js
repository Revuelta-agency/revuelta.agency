document.addEventListener('DOMContentLoaded',()=>{const b=document.querySelector('.menu-toggle');const n=document.getElementById('main-nav');if(b&&n){b.addEventListener('click',()=>{let open=n.classList.toggle('open');b.setAttribute('aria-expanded',String(open));b.textContent=open?'CERRAR ×':'MENÚ +'});n.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{n.classList.remove('open');b.setAttribute('aria-expanded','false');b.textContent='MENÚ +'}));}});
// Hero carousel: controls work without a server; respect reduced motion.
document.addEventListener('DOMContentLoaded',()=>{
 const hero=document.querySelector('.hero-visual'); if(!hero)return;
 const slides=[...hero.querySelectorAll('.hero-slide')], count=hero.querySelector('.slide-count'), caption=hero.querySelector('.slide-caption'), toggle=hero.querySelector('.slide-toggle');
 if(!slides.length)return;
 let current=0,timer=null,playing=!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const show=(next)=>{current=(next+slides.length)%slides.length;slides.forEach((s,i)=>s.classList.toggle('is-active',i===current));caption.textContent=slides[current].dataset.caption;count.textContent=String(current+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0');};
 const refresh=()=>{clearInterval(timer);timer=null;if(playing&&!document.hidden)timer=setInterval(()=>show(current+1),5500);toggle.textContent=playing?'Ⅱ':'▶';toggle.setAttribute('aria-label',playing?'Pausar carrusel':'Reproducir carrusel');};
 hero.querySelector('.slide-prev').addEventListener('click',()=>{show(current-1);refresh()});hero.querySelector('.slide-next').addEventListener('click',()=>{show(current+1);refresh()});toggle.addEventListener('click',()=>{playing=!playing;refresh()});document.addEventListener('visibilitychange',refresh);show(0);refresh();
});

// Optional media and analytics: nothing loads before a corresponding choice.
document.addEventListener('DOMContentLoaded',()=>{
 const id=window.REVUELTA_CONFIG?.analyticsId||'';
 const hasAnalytics=/^G-[A-Z0-9]+$/i.test(id)&&['www.revuelta.agency','revuelta.agency'].includes(location.hostname);
 const key='revuelta-privacy-v1-'+(hasAnalytics?id:'no-analytics');
 let choice=null, pending=null, analyticsLoaded=false;
 try { const old=JSON.parse(localStorage.getItem(key));if(old&&Date.now()-old.at<365*86400000)choice=old; }catch(e){}
 const prefix=location.pathname.includes('/trabajos/')?'../':'';
 // A relative policy path also works when previewed on a local server.
 const banner=document.createElement('aside'); banner.className='privacy-banner';banner.hidden=true;banner.setAttribute('aria-labelledby','privacy-heading');
 banner.innerHTML=`<h2 id="privacy-heading">Tu privacidad.</h2><p class="privacy-copy"></p><p><a href="${prefix}cookies.html">Política de cookies</a></p><div class="privacy-actions"><button type="button" data-p="reject">Rechazar todo</button><button type="button" data-p="accept">Aceptar todo</button><button type="button" data-p="config" aria-expanded="false">Configurar</button></div><div class="privacy-options" hidden><label><input type="checkbox" data-v> Vídeos externos de YouTube</label>${hasAnalytics?'<label><input type="checkbox" data-a> Analítica de visitas (Google Analytics)</label>':''}<div class="privacy-actions"><button type="button" data-p="save">Guardar selección</button></div></div>`;
 document.body.append(banner);
 const copy=banner.querySelector('.privacy-copy'),opts=banner.querySelector('.privacy-options'),config=banner.querySelector('[data-p=config]'),v=banner.querySelector('[data-v]'),a=banner.querySelector('[data-a]');
 const show=(fromVideo=false,focus=false)=>{banner.hidden=false;copy.textContent=fromVideo?'Autoriza los vídeos externos de YouTube para reproducir este trabajo. Puedes hacerlo sin aceptar la analítica.':('Usamos contenido externo de YouTube'+(hasAnalytics?' y, si lo autorizas, Google Analytics para medir visitas.':'.')+' Puedes aceptar, rechazar o elegir tus preferencias.');v.checked=!!choice?.video;if(a)a.checked=!!choice?.analytics;opts.hidden=!fromVideo;config.setAttribute('aria-expanded',String(fromVideo));if(focus)banner.querySelector('[data-p=reject]').focus();};
 function ga(){window.dataLayer=window.dataLayer||[];window.dataLayer.push(arguments);}
 function enableAnalytics(){if(!hasAnalytics||!choice?.analytics||analyticsLoaded)return;analyticsLoaded=true;window.gtag=ga;ga('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});ga('js',new Date());ga('config',id,{allow_google_signals:false,allow_ad_personalization_signals:false,cookie_expires:31536000,cookie_update:false});const t=document.createElement('script');t.async=true;t.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(id);document.head.append(t);}
 function event(name,params){if(analyticsLoaded&&choice?.analytics)ga('event',name,params);}
 function play(player){const button=player.querySelector('.video-trigger'),stage=player.querySelector('.player-stage');if(stage.querySelector('iframe'))return;const frame=document.createElement('iframe');frame.title=player.dataset.title;frame.src='https://www.youtube-nocookie.com/embed/'+encodeURIComponent(player.dataset.video)+'?autoplay=1&rel=0&vq=hd1080';frame.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';stage.replaceChildren(frame);stage.hidden=false;button.hidden=true;frame.focus();event('video_request',{video_title:player.dataset.title,video_id:player.dataset.video});}
 function save(video,analytics){const was=choice?.analytics;choice={video:!!video,analytics:hasAnalytics&&!!analytics,at:Date.now()};try{localStorage.setItem(key,JSON.stringify(choice));}catch(e){}banner.hidden=true;
  if(!choice.video){document.querySelectorAll('.home-player').forEach(player=>{const stage=player.querySelector('.player-stage');stage.replaceChildren();stage.hidden=true;player.querySelector('.video-trigger').hidden=false;});}
  if(was&&!choice.analytics&&analyticsLoaded){window['ga-disable-'+id]=true;ga('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});for(const cookie of document.cookie.split(';')){const name=cookie.split('=')[0].trim();if(/^_ga($|_)/.test(name)){for(const domain of ['',location.hostname,'.revuelta.agency','revuelta.agency'])document.cookie=name+'=; Max-Age=0; Path=/'+(domain?'; Domain='+domain:'');}}location.reload();return;}
  enableAnalytics();const next=pending;pending=null;if(choice.video&&next)play(next);
 }
 banner.addEventListener('click',e=>{const action=e.target.closest('[data-p]')?.dataset.p;if(action==='reject')save(false,false);if(action==='accept')save(true,true);if(action==='save')save(v.checked,!!a?.checked);if(action==='config'){opts.hidden=!opts.hidden;config.setAttribute('aria-expanded',String(!opts.hidden));}});
 document.querySelectorAll('[data-privacy-open]').forEach(button=>button.addEventListener('click',()=>{pending=null;show(false,true);opts.hidden=false;config.setAttribute('aria-expanded','true');}));
 document.querySelectorAll('.home-player').forEach(player=>{player.querySelector('.video-trigger').addEventListener('click',()=>{if(choice?.video)play(player);else{pending=player;show(true,true);}});});
 document.querySelectorAll('a[href^="mailto:"]').forEach(el=>el.addEventListener('click',()=>event('contact_email_click',{})));
 document.querySelectorAll('.footer-socials a').forEach(el=>el.addEventListener('click',()=>event('social_click',{network:el.href.includes('linkedin')?'linkedin':'instagram'})));
 document.querySelectorAll('.work-row-link,.hover-link').forEach(el=>el.addEventListener('click',()=>event('case_click',{case_path:el.getAttribute('href')})));
 if(!choice)show();else enableAnalytics();
 const ox=document.querySelector('.oxfam-original');if(ox){const fail=()=>{ox.hidden=true;ox.style.display='none';ox.parentElement.querySelector('.oxfam-fallback').hidden=false};ox.addEventListener('error',fail);if(ox.complete&&!ox.naturalWidth)fail();}
});

// Native collaborative-model animation. No third-party player or tracking.
document.addEventListener('DOMContentLoaded',()=>{
 const video=document.getElementById('collab-video');if(!video)return;
 const button=document.querySelector('.collab-play');const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 let visible=false,manualPause=false,loaded=false;
 const load=()=>{if(!loaded){loaded=true;const source=video.querySelector('source');source.src=source.dataset.src;video.load();}video.muted=true;};
 const update=()=>{const paused=video.paused;button.textContent=paused?'REPRODUCIR ▶':'PAUSAR Ⅱ';button.setAttribute('aria-label',(paused?'Reproducir':'Pausar')+' animación del modelo colaborativo');};
 const play=()=>{load();const p=video.play();if(p&&p.catch)p.catch(update);};
 const sync=()=>{if(visible&&!document.hidden&&!manualPause&&!reduced.matches)play();else video.pause();};
 video.addEventListener('play',update);video.addEventListener('pause',update);video.addEventListener('error',update);
 button.addEventListener('click',()=>{if(video.paused){manualPause=false;play();}else{manualPause=true;video.pause();}});
 if('IntersectionObserver' in window){const obs=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting&&entries[0].intersectionRatio>=.35;sync();},{threshold:[0,.35]});obs.observe(video);}
 document.addEventListener('visibilitychange',sync);reduced.addEventListener?.('change',sync);update();
});
