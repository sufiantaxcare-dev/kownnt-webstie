// @ts-nocheck
// The home page's motion and demos (new design, Dec 2026). Ported from the prototype's script
// (docs/prototype-v2/index.html) by tools/port-v2.mjs and tools/make-home-motion.mjs, then edited by hand.
// It works on the server-rendered markup of components/v2/home/*, once, after hydration.
import Lenis from 'lenis';
import qrcode from 'qrcode-generator';
import Lg from '@/lib/home-logic';
import { FILM, homeFaq } from '@/content/home-v2';

export type HomeConfig = {
  app: { status: 'soon' | 'live'; ios: string; android: string; page: string };
  notify: { action: string | null; field: string; email: string };
};

export function initHome(cfg: HomeConfig): void {
  if (document.documentElement.dataset.homeReady) return;
  document.documentElement.dataset.homeReady = '1';
var L=Lg, doc=document, root=doc.documentElement;
window.KowntLogic=Lg;
function $(s,c){return (c||doc).querySelector(s)}
function $$(s,c){return Array.prototype.slice.call((c||doc).querySelectorAll(s))}
var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
var finePointer=matchMedia('(pointer: fine)').matches;
root.classList.add('js');

/* App store config. Swap status to 'live' and fill the two links once Apple and Google approve. */
var APP=cfg.app;
var store=L.storeFor(navigator.userAgent,navigator.maxTouchPoints);
doc.body.setAttribute('data-store',store);

/* ---------- split headlines into word masks ---------- */
$$('[data-split]').forEach(function(h){
  h.setAttribute('aria-label',h.getAttribute('data-label')||h.textContent.replace(/\s+/g,' ').trim());
  var i=0;
  (function walk(node){
    Array.prototype.slice.call(node.childNodes).forEach(function(n){
      if(n.nodeType===3){
        var frag=doc.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function(part){
          if(!part)return;
          if(/^\s+$/.test(part)){frag.appendChild(doc.createTextNode(' '));return}
          var m=doc.createElement('span');m.className='wm2';m.setAttribute('aria-hidden','true');
          var w=doc.createElement('span');w.className='wi';w.style.setProperty('--i',i++);w.textContent=part;
          m.appendChild(w);frag.appendChild(m);
        });
        n.parentNode.replaceChild(frag,n);
      } else if(n.nodeType===1&&n.hasAttribute('data-nosplit')){
        /* keep this element whole (the rotating word) but let it rise with the rest */
        var m2=doc.createElement('span');m2.className='wm2';
        var w2=doc.createElement('span');w2.className='wi';w2.style.setProperty('--i',i++);
        n.parentNode.replaceChild(m2,n);w2.appendChild(n);m2.appendChild(w2);
      } else if(n.nodeType===1) walk(n);
    });
  })(h);
});

/* ---------- reveal on scroll ---------- */
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px',threshold:.12});
$$('[data-rv],[data-wipe],[data-split]').forEach(function(el){io.observe(el)});

/* ---------- hero: rotating last word ---------- */
var refreshRot=function(){};
(function(){
  var rot=$('.rot');if(!rot)return;
  var words=$$('span',rot),names=words.map(function(w){return w.textContent});
  function show(i){words.forEach(function(w,k){w.classList.toggle('on',k===i);w.classList.toggle('off',k<i)});rot.style.width=words[i].offsetWidth+'px'}
  var cur=names.length-1;
  if(reduced){show(cur)}else{
    cur=0;show(0);var tick=0;
    setTimeout(function step(){tick++;cur=L.wordAt(tick,names);show(cur);if(cur<names.length-1)setTimeout(step,1700)},2100);
  }
  refreshRot=function(){rot.style.width=words[cur].offsetWidth+'px'};
  if(doc.fonts&&doc.fonts.ready)doc.fonts.ready.then(refreshRot);
})();

/* ---------- prototype: switch between the three hero designs ---------- */
$$('[data-hero-set]').forEach(function(b){b.addEventListener('click',function(){
  var v=b.getAttribute('data-hero-set');$('#hero').setAttribute('data-v',v);
  $$('[data-hero-set]').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});
  refreshRot();onScroll();
})});

/* ---------- hero: the phone shows the real app screens in turn; the top card follows ---------- */
(function(){
  var shots=$$('#heroShots img'),chip=$('#chipLast'),i=0;
  var CARDS=[['£311,429.68','Cash in the bank · 7 accounts'],['Supplier Bill Run','−£120.00 · added to Sundry Expenses'],['Jul to Sep: approved','£39.19 to pay HMRC'],['£34,273.74','Revenue since 1 April']];
  function show(k){
    shots.forEach(function(im,j){im.setAttribute('data-on',String(j===k))});
    chip.innerHTML='<b></b><small class="num"></small>';$('b',chip).textContent=CARDS[k][0];$('small',chip).textContent=CARDS[k][1];
    chip.classList.remove('chip-swap');void chip.offsetWidth;chip.classList.add('chip-swap');
  }
  show(0);
  if(!reduced)setInterval(function(){if(doc.hidden)return;if($('#hero').getBoundingClientRect().bottom<0)return;i=(i+1)%shots.length;show(i)},3600);
  /* the summary card's bar fills once, after the hero has settled */
  var bar=$('#heroBar');if(reduced){bar.style.setProperty('--v','96.6%')}else{setTimeout(function(){bar.style.setProperty('--v','96.6%')},1300)}
})();

/* ---------- hero: gentle depth that follows the mouse ---------- */
(function(){
  if(reduced||!finePointer)return;
  var hero=$('.hero'),layers=[[$('.hero-photo'),-7],[$('.hero-laptop'),-5],[$('.hero-phone'),9],[$('.chip-a'),16],[$('.chip-b'),13]];
  var tx=0,ty=0,cx=0,cy=0,run=false;
  function step(){
    cx+=(tx-cx)*.08;cy+=(ty-cy)*.08;
    layers.forEach(function(p){p[0].style.translate=(cx*p[1]).toFixed(2)+'px '+(cy*p[1]).toFixed(2)+'px'});
    if(Math.abs(tx-cx)>.002||Math.abs(ty-cy)>.002)requestAnimationFrame(step);else run=false;
  }
  function go(){if(!run){run=true;requestAnimationFrame(step)}}
  hero.addEventListener('pointermove',function(e){if(innerWidth<=960)return;var r=hero.getBoundingClientRect();tx=L.clamp((e.clientX-r.left)/r.width*2-1,-1,1);ty=L.clamp((e.clientY-r.top)/r.height*2-1,-1,1);go()});
  hero.addEventListener('pointerleave',function(){tx=0;ty=0;go()});
})();


/* ---------- background shapes: only animate while on screen ---------- */
(function(){
  var els=$$('.deco,.shape');
  if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('run')});return}
  var dio=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('run',e.isIntersecting)})},{rootMargin:'80px 0px'});
  els.forEach(function(e){dio.observe(e)});
})();

/* ---------- smooth scroll ---------- */
var lenis=null;
if(!reduced&&finePointer){lenis=new Lenis({duration:1.15,smoothWheel:true});(function raf(t){lenis.raf(t);requestAnimationFrame(raf)})(performance.now())}
$$('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(e){
  var id=a.getAttribute('href');if(id.length<2)return;var t=$(id);if(!t)return;e.preventDefault();
  if(lenis)lenis.scrollTo(t,{offset:id==='#top'?-200:-64});else t.scrollIntoView({behavior:reduced?'auto':'smooth'});
})});

/* ---------- scroll-driven pieces ---------- */
var tourPin=$('#tourPin'),tourTabs=$$('#tourTabs li'),tourImgs=$$('#lscr img'),tourOv=$$('#lscr .tov'),laptop=$('#laptop'),tourCam=$('#tourCam');
var TOUR_ZO=['100% 60%','0% 70%','50% 80%'];
var appPin=$('#appPin'),appSteps=$$('#appSteps li'),appImgs=$$('#appStack img'),appChips=$$('.app-stage .chip'),appArc=$('.app-stage .parc'),appDots=$$('.app-stage .pdot'),appPhone=$('.app-stage>.iphone');
var pars=$$('.par');
var tourStep=-1,appStep=-1;
function pinned(el){return el&&el.offsetParent!==null}
function setOn(list,i){list.forEach(function(el,k){el.setAttribute('data-on',String(k===i))})}
function update(){
  var vh=innerHeight;
  if(pinned(tourPin)){
    var r=tourPin.getBoundingClientRect(),p=L.pinProgress(r.top,r.height,vh),s=L.stepAt(p,3);
    if(s!==tourStep){tourStep=s;setOn(tourTabs,s);setOn(tourImgs,s);setOn(tourOv,s);
      tourImgs.forEach(function(im,k){im.dataset.pos=k<s?'prev':k>s?'next':'on'});tourCam.style.setProperty('--zo',TOUR_ZO[s])}
    var sub=L.clamp(p*3-s,0,1),ov=tourOv[s];
    if(ov){
      /* the VAT step scans all seven boxes first, then lights Box 5 */
      var th=s===1?[.04,.36,.5]:[.08,.3,.55];
      ov.dataset.a=String(reduced?3:sub<th[0]?0:sub<th[1]?1:sub<th[2]?2:3);
      ov.style.setProperty('--sp',(s===1?L.clamp((sub-.04)/.3,0,1):L.clamp((sub-.08)/.5,0,1)).toFixed(3))}
    /* camera: push in over the first half of a step, hold, ease back out before the next */
    var zi=L.clamp((sub-.1)/.4,0,1);zi=zi*zi*(3-2*zi);var zo=L.clamp((sub-.88)/.12,0,1);
    tourCam.style.setProperty('--z',reduced?0:(zi*(1-zo)).toFixed(3));
    tourTabs.forEach(function(li,k){li.querySelector('.track i').style.setProperty('--f',L.clamp(p*3-k,0,1))});
    /* laptop settles from 0.9 to 1 as the section arrives */
    var a=L.clamp(1-(r.top/vh),0,1);laptop.style.setProperty('--ls',(0.9+0.1*L.easeOutCubic(a)).toFixed(4));
    var lo=L.clamp((a-.1)/.75,0,1);laptop.style.setProperty('--lo',reduced?1:(1-(1-lo)*(1-lo)).toFixed(3));
  }
  if(pinned(appPin)){
    var r2=appPin.getBoundingClientRect(),p2=L.pinProgress(r2.top,r2.height,vh),s2=L.stepAt(p2,4);
    if(s2!==appStep){appStep=s2;setOn(appSteps,s2);setOn(appImgs,s2);appChips.forEach(function(c){c.setAttribute('data-on',String(+c.getAttribute('data-k')===s2))})}
    /* screens hold for most of a step, then glide to the next over its last 30% */
    var sub2=L.clamp(p2*4-s2,0,1),g=s2<3?L.clamp((sub2-.7)/.3,0,1):0;g=g*g*(3-2*g);var pos=s2+g;
    appImgs.forEach(function(im,k){var o=k-pos;im.style.setProperty('--o',o.toFixed(3));im.style.setProperty('--oa',Math.min(1,Math.abs(o)).toFixed(3))});
    appChips.forEach(function(c){var o=+c.getAttribute('data-k')-pos;c.style.setProperty('--o',o.toFixed(3));c.style.setProperty('--oa',Math.min(1,Math.abs(o)).toFixed(3));c.style.setProperty('--co',L.clamp(1-Math.abs(o)*2.5,0,1).toFixed(3))});
    appSteps.forEach(function(li,k){li.style.setProperty('--f',L.clamp(p2*4-k,0,1).toFixed(3))});
    if(appArc)appArc.style.strokeDashoffset=(100-p2*100).toFixed(2);
    appDots.forEach(function(d,k){d.classList.toggle('on',p2>=k/4-.001)});
    var e2=L.clamp(1-r2.top/vh,0,1);appPhone.style.setProperty('--pe',L.easeOutCubic(L.clamp((e2-.1)/.8,0,1)).toFixed(3));
    appPhone.style.setProperty('--pt',(Math.sin(g*Math.PI)*-7).toFixed(2));
  }
  if(!reduced&&innerWidth>900){pars.forEach(function(el){var b=el.getBoundingClientRect(),c=(b.top+b.height/2-vh/2);el.style.transform='translate3d(0,'+(c*+el.getAttribute('data-par')).toFixed(1)+'px,0)'})}
  else pars.forEach(function(el){el.style.transform=''});
  scrollPricing(vh);
  scrollMtd(vh);
  scrollFilm(vh);
}
/* MTD: the background calendar fills in, day by day, as the section scrolls up */
var mtdSec=q1('#mtd'),mtdDays=null;
function scrollMtd(vh){
  if(!mtdSec)return;mtdDays=mtdDays||qa('#mtd .m-calendar rect[width="19"]');
  var t=mtdSec.getBoundingClientRect().top,n=Math.round(L.clamp((vh-t)/(vh*1.4),0,1)*mtdDays.length);
  mtdDays.forEach(function(r,i){r.classList.toggle('lit',i<n)});
}
/* Pricing: the two cards swing in from each side and meet as they come up the screen */
var priceSec=q1('#pricing'),pricePlans=q1('#pricing .plans');
function scrollPricing(vh){
  if(reduced||!priceSec)return;
  var t=pricePlans.getBoundingClientRect().top,r=priceSec.getBoundingClientRect();
  var p=Math.min(1,Math.max(0,(vh-t)/(vh*.6)));
  priceSec.style.setProperty('--pp',L.easeOutCubic(p).toFixed(3));
  priceSec.style.setProperty('--pq',Math.min(1,Math.max(-1,(r.top+r.height/2-vh/2)/vh)).toFixed(3));
}
var ticking=false;
function onScroll(){if(!ticking){ticking=true;requestAnimationFrame(function(){ticking=false;update()})}}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);update();

/* click a step to jump to it */
function jumpTo(pin,i,n){var top=pin.getBoundingClientRect().top+scrollY,run=pin.offsetHeight-innerHeight,y=top+run*((i+.5)/n);if(lenis)lenis.scrollTo(y);else scrollTo({top:y,behavior:reduced?'auto':'smooth'})}
tourTabs.forEach(function(li,i){li.addEventListener('click',function(){jumpTo(tourPin,i,3)});li.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();jumpTo(tourPin,i,3)}})});
var tApprove=$('#tApprove'),tApproved=false;
tApprove.addEventListener('click',function(){
  if(tApproved)return;tApproved=true;var done=691,total=714;
  $('#tCount').innerHTML='<b class="num">'+done+'</b> of '+total+' lines in the books';
  $('#tLeft').textContent=(total-done)+' to check';
  $('#tBar').style.setProperty('--v',(done/total*100).toFixed(1)+'%');
  tApprove.textContent='Approved ✓';tApprove.classList.add('done');
  $('.tov[data-k="0"] .hl').classList.add('done');
});
appSteps.forEach(function(li,i){li.addEventListener('click',function(){jumpTo(appPin,i,4)})});

/* ---------- Ask box: answers one question by itself the first time it is seen, then the visitor takes over ---------- */
var SUGG=['How much VAT do I owe?','What did I spend on materials?','What is my profit so far?'];
var askBody=$('#askBody'),askEmpty=$('#askEmpty'),askIn=$('#askIn'),busy=false;
SUGG.forEach(function(q){var b=doc.createElement('button');b.type='button';b.textContent=q;b.addEventListener('click',function(){ask(q)});$('#askSugg').appendChild(b)});
$('#askForm').addEventListener('submit',function(e){e.preventDefault();var q=askIn.value.trim();if(q){ask(q);askIn.value=''}});
function ask(q){
  if(busy)return;busy=true;
  askEmpty.hidden=true;$$('.q-b,.a-b',askBody).forEach(function(n){n.remove()});
  var qb=doc.createElement('div');qb.className='q-b';qb.textContent=q;askBody.appendChild(qb);
  var ans=L.askAnswer(q),ab=doc.createElement('div');ab.className='a-b';askBody.appendChild(ab);
  var p=doc.createElement('p');ab.appendChild(p);var dots=null;if(!reduced){dots=doc.createElement('div');dots.className='dots';dots.innerHTML='<i></i><i></i><i></i>';askBody.insertBefore(dots,ab)}
  var words=ans.text.split(' ');
  words.forEach(function(w,k){var s=doc.createElement('span');s.className='w';s.textContent=(k?' ':'')+w;p.appendChild(s)});
  var rows=null;
  if(ans.rows.length){rows=doc.createElement('div');rows.className='a-rows num';ans.rows.forEach(function(r){var d=doc.createElement('div');var a=doc.createElement('span');a.textContent=r[0];var b=doc.createElement('span');b.textContent=r[1];d.appendChild(a);d.appendChild(b);rows.appendChild(d)});ab.appendChild(rows)}
  var spans=$$('.w',p);
  if(reduced){spans.forEach(function(s){s.classList.add('in')});if(rows)rows.classList.add('in');busy=false;return}
  spans.forEach(function(s,k){setTimeout(function(){if(dots){dots.remove();dots=null}s.classList.add('in')},750+k*28)});
  setTimeout(function(){if(rows)rows.classList.add('in');busy=false},750+spans.length*28+150);
}

function qa(x,c){return Array.prototype.slice.call((c||document).querySelectorAll(x))}
function q1(x,c){return (c||document).querySelector(x)}
var asked=false;
['askForm','askSugg'].forEach(function(id){q1('#'+id).addEventListener('click',function(){asked=true},true)});
askIn.addEventListener('focus',function(){asked=true});
function autoAsk(){
  if(asked||busy)return;asked=true;var q=SUGG[0];
  if(reduced){ask(q);return}
  var k=0;askIn.classList.add('typing');
  (function t(){if(k<=q.length){askIn.value=q.slice(0,k++);setTimeout(t,38)}else{setTimeout(function(){askIn.classList.remove('typing');askIn.value='';ask(q)},350)}})();
}
onceInView(q1('#ask'),autoAsk,.55);
function onceInView(el,fn,th){
  if(!('IntersectionObserver' in window)){fn();return}
  var o=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){o.disconnect();fn()}})},{threshold:th||.4});o.observe(el);
}

/* ---------- Promo film: lights dim, ambient glow, scene strip, play cursor, pause chip, end card ---------- */
/* Plays from YouTube through the IFrame API (loaded on the first click), which reports time and state,
   so the scene bars, the pause chip and the end card work. YouTube's picture can't be read, so the
   ambient glow takes its colours from the current scene's still. */
var FILM_ID=FILM.youtubeId,filmSec=q1('#film'),filmFrame=q1('#film .film-frame'),filmLoop=q1('#film video.film-loop'),filmPlayer=q1('#film .film-player'),filmYt=q1('#film .film-yt'),filmChs=qa('#film .film-ch button'),filmAmb=q1('#film canvas.film-amb'),filmPoster=q1('#film .film-poster img');
var FILM_T=filmChs.map(function(b){return +b.dataset.t}),FILM_NAMES=filmChs.map(function(b){return b.querySelector('.meta').lastChild.textContent.trim()}),FILM_LEN=FILM.length;
var filmYT=null,filmReady=false,filmWant=null,filmState=-1,filmPoll=0,filmLastT=0;
if(filmLoop)filmLoop.muted=true;
function filmFmt(s){s=Math.max(0,Math.floor(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function filmScene(t){var k=0;FILM_T.forEach(function(s,i){if(s<=t)k=i});return k}
function filmNow(){try{return filmYT&&filmReady?filmYT.getCurrentTime()||0:filmLastT}catch(e){return filmLastT}}
function filmMark(t){
  filmLastT=t;
  var k=filmScene(t),len=FILM_LEN;
  filmChs.forEach(function(b,i){
    if(i===k)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');
    var a=FILM_T[i],z=i+1<FILM_T.length?FILM_T[i+1]:len;
    b.style.setProperty('--sp',L.clamp((t-a)/(z-a),0,1).toFixed(3));
  });
}
function filmTheatre(on){filmSec.classList.toggle('theatre',!!on)}
function filmApi(cb){
  if(window.YT&&window.YT.Player){cb();return}
  var prev=window.onYouTubeIframeAPIReady;
  window.onYouTubeIframeAPIReady=function(){if(typeof prev==='function')prev();cb()};
  if(!q1('script[src*="youtube.com/iframe_api"]')){var s=doc.createElement('script');s.src='https://www.youtube.com/iframe_api';s.async=true;doc.head.appendChild(s)}
}
function filmOnState(e){
  filmState=e.data;
  if(e.data===1){filmFrame.dataset.paused='false';filmFrame.dataset.ended='false';filmTheatre(true);if(!filmPoll)filmPoll=setInterval(function(){filmMark(filmNow())},250)}
  else{if(filmPoll){clearInterval(filmPoll);filmPoll=0}filmMark(filmNow())}
  if(e.data===2){
    var t=filmNow();if(t<0.2)return;
    q1('#film .ptime').textContent=filmFmt(t);
    q1('#film .pscene').textContent=FILM_NAMES[filmScene(t)];
    filmFrame.dataset.paused='true';
  }
  if(e.data===0){filmFrame.dataset.paused='false';filmFrame.dataset.ended='true';filmMark(FILM_LEN)}
}
function filmPlay(t){
  t=t||0;
  filmFrame.dataset.state='playing';filmFrame.dataset.ended='false';filmFrame.dataset.paused='false';
  filmTheatre(true);filmCursorOff();
  try{filmLoop.pause()}catch(e){}
  filmYt.href='https://www.youtube.com/watch?v='+FILM_ID+(t?'&t='+t:'');
  filmMark(t);
  if(filmYT){
    if(filmReady){filmYT.seekTo(t,true);filmYT.playVideo()}else filmWant=t;
    return;
  }
  filmWant=null;
  var host=doc.createElement('div');filmPlayer.textContent='';filmPlayer.appendChild(host);
  filmApi(function(){
    filmYT=new YT.Player(host,{
      host:'https://www.youtube-nocookie.com',videoId:FILM_ID,width:'100%',height:'100%',
      playerVars:{autoplay:1,rel:0,playsinline:1,modestbranding:1,start:t},
      events:{
        onReady:function(e){
          filmReady=true;
          try{var f=e.target.getIframe();f.title='kownt.ai film';f.setAttribute('allow','autoplay; encrypted-media; picture-in-picture; fullscreen')}catch(x){}
          if(filmWant!==null){e.target.seekTo(filmWant,true);filmWant=null}
          e.target.playVideo();
        },
        onStateChange:filmOnState
      }
    });
  });
}
/* ambient glow: a tiny copy of the picture, blurred behind the frame */
var filmCtx=filmAmb&&filmAmb.getContext('2d'),filmAmbT=null;
function filmAmbDraw(){
  if(!filmCtx)return;
  var src=null;
  if(filmFrame.dataset.state==='playing'){var cur=filmChs[filmScene(filmNow())];src=cur&&cur.querySelector('img')}
  else if(filmLoop.readyState>=2&&!filmLoop.paused)src=filmLoop;
  else if(filmPoster.complete&&filmPoster.naturalWidth)src=filmPoster;
  if(!src||(src.tagName==='IMG'&&!src.naturalWidth))return;
  try{filmCtx.drawImage(src,0,0,48,27);filmAmb.dataset.drawn=String((+filmAmb.dataset.drawn||0)+1)}catch(e){}
}
function filmAmbRun(on){
  if(on&&!filmAmbT&&!reduced)filmAmbT=setInterval(filmAmbDraw,160);
  if(!on&&filmAmbT){clearInterval(filmAmbT);filmAmbT=null}
}
/* play cursor that follows the pointer over the poster */
var filmCur=q1('#film .film-cursor'),filmCx=0,filmCy=0,filmTx=0,filmTy=0,filmCurRaf=0,filmFine=matchMedia('(hover:hover) and (pointer:fine)').matches;
function filmCursorOff(){if(filmCur)filmCur.classList.remove('on');filmFrame.classList.remove('has-cursor')}
function filmCurLoop(){
  filmCx+=(filmTx-filmCx)*.22;filmCy+=(filmTy-filmCy)*.22;
  filmCur.style.translate=filmCx.toFixed(1)+'px '+filmCy.toFixed(1)+'px';
  if(filmCur.classList.contains('on')||Math.abs(filmTx-filmCx)>.5)filmCurRaf=requestAnimationFrame(filmCurLoop);else filmCurRaf=0;
}
function filmPause(){try{if(filmYT&&filmReady&&filmState===1)filmYT.pauseVideo()}catch(e){}}
if(filmSec){
  /* poster title, one letter at a time */
  var ft=q1('#film .film-title'),k=0;
  ft.innerHTML=ft.getAttribute('aria-label').split(' ').map(function(w){return '<span class="w" aria-hidden="true">'+w.split('').map(function(c){return '<i style="--k:'+(k++)+'">'+c+'</i>'}).join('')+'</span>'}).join(' ');
  if(reduced)ft.classList.add('in');else onceInView(filmFrame,function(){ft.classList.add('in')},.45);

  q1('#film .film-play').addEventListener('click',function(){filmPlay(0)});
  q1('#film .film-again').addEventListener('click',function(){filmPlay(0)});
  filmChs.forEach(function(b){b.addEventListener('click',function(){filmPlay(+b.dataset.t)})});
  doc.addEventListener('keydown',function(e){if(e.key==='Escape'&&filmSec.classList.contains('theatre'))filmPause()});

  if(filmFine&&!reduced){
    var fp=q1('#film .film-poster');
    fp.addEventListener('pointermove',function(e){
      if(e.pointerType!=='mouse'||filmFrame.dataset.state!=='poster')return;
      var r=filmFrame.getBoundingClientRect(),sc=r.width/filmFrame.offsetWidth||1;
      filmTx=(e.clientX-r.left)/sc;filmTy=(e.clientY-r.top)/sc;
      if(!filmCur.classList.contains('on')){filmCx=filmTx;filmCy=filmTy;filmCur.classList.add('on');filmFrame.classList.add('has-cursor')}
      if(!filmCurRaf)filmCurRaf=requestAnimationFrame(filmCurLoop);
    });
    fp.addEventListener('pointerleave',filmCursorOff);
  }
  if('IntersectionObserver' in window){
    var filmIO=new IntersectionObserver(function(es){es.forEach(function(e){
      filmAmbRun(e.isIntersecting);
      if(e.isIntersecting){filmAmbDraw();if(!reduced&&filmFrame.dataset.state==='poster'){var p=filmLoop.play();if(p&&p.then)p.then(function(){filmLoop.classList.add('on')}).catch(function(){})}}
      else{filmLoop.pause();if(e.intersectionRatio<.2)filmPause()}
    })},{threshold:[0,.2]});
    filmIO.observe(filmFrame);
  }
  if(filmPoster.complete)filmAmbDraw();else filmPoster.addEventListener('load',filmAmbDraw);
}
function scrollFilm(vh){
  if(!filmSec)return;
  var r=filmFrame.getBoundingClientRect(),c=Math.abs(r.top+r.height/2-vh/2)/vh;
  var d=L.clamp(1-(c-.1)*2.4,0,1);
  if(filmSec.classList.contains('theatre'))d=Math.max(d,L.clamp(1-(c-.25)*1.6,0,1));
  filmSec.style.setProperty('--fd',(d*d*(3-2*d)).toFixed(3));
  filmSec.dataset.hdrDark=String(d>.6);
  if(reduced||innerWidth<=860){filmSec.style.setProperty('--fs','1');return}
  var p=L.clamp((vh-r.top)/(vh*.62),0,1);
  filmSec.style.setProperty('--fs',L.easeOutCubic(p).toFixed(3));
}

/* ---------- Receipts: snap, read, match ---------- */
var snap=q1('#snap'),snapBtns=qa('.snap-steps button[data-step]',snap),snapT=[];
function snapGo(n){snap.dataset.step=String(n);snapBtns.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.step===String(n)?'true':'false')})}
function snapStop(){snapT.forEach(clearTimeout);snapT=[]}
function snapPlay(){snapStop();snap.dataset.auto='on';if(reduced){snapGo(3);return}snapGo(1);snapT.push(setTimeout(function(){snapGo(2)},2400));snapT.push(setTimeout(function(){snapGo(3)},5000))}
snapBtns.forEach(function(b){b.addEventListener('click',function(){snapStop();snap.dataset.auto='off';snapGo(+b.dataset.step)})});
q1('.snap-replay',snap).addEventListener('click',snapPlay);
if(reduced)snapGo(3);else onceInView(snap,snapPlay,.45);

/* ---------- Accountant: the same entry, seen by either person ---------- */
var share=q1('#share'),shBtns=qa('.sh-tabs button',share),WHO={owner:'Signed in as Jordan, the owner',acct:'Signed in as your accountant'};
shBtns.forEach(function(b){b.addEventListener('click',function(){share.dataset.role=b.dataset.role;shBtns.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});q1('.who',share).textContent=WHO[b.dataset.role]})});
/* the conversation plays like a live chat: typing, sent, seen, reply, category changes, audit line */
var shParts=qa('[data-s]',share),shLis=qa('#acctList li'),shCat=q1('.cat',share),shT=[],shSt=-1;
var PRES={owner:'Your accountant is here',acct:'Jordan is here'};
function shRender(st){
  var was=shSt;shSt=st;share.dataset.st=String(st);
  shParts.forEach(function(el){var a=+el.dataset.s,e=el.dataset.e;el.classList.toggle('in',st>=a&&(e==null||st<=+e))});
  var done=st>=6;shCat.textContent=done?'Sundry Expenses':'Needs a category';shCat.classList.toggle('ok',done);
  share.classList.toggle('changed',st>=6&&st<9);
  if(done&&was<6&&was>=0&&!reduced){shCat.classList.remove('flash');void shCat.offsetWidth;shCat.classList.add('flash')}
  [3,5,7].forEach(function(n,i){if(shLis[i])shLis[i].classList.toggle('lit',st>=n)});
}
function shPlay(){
  shT.forEach(clearTimeout);shT=[];
  if(reduced){shRender(8);return}
  shRender(0);
  [[1,300],[2,1300],[3,2000],[4,2600],[5,3900],[6,4400],[7,4900],[8,5600]].forEach(function(p){shT.push(setTimeout(function(){shRender(p[0])},p[1]))});
}
q1('#shReplay').addEventListener('click',shPlay);
q1('#shThanks').addEventListener('click',function(){if(shSt!==8)return;shRender(9)});
shBtns.forEach(function(b){b.addEventListener('click',function(){q1('.pt',share).textContent=PRES[b.dataset.role]})});
shRender(0);
if(reduced)shPlay();else onceInView(share,shPlay,.5);
/* scroll depth for the accountant photo */
var shArt=share.closest('.fart');
function scrollShare(vh){
  if(reduced||innerWidth<=900){shArt.style.removeProperty('--sc');shArt.style.removeProperty('--sd');return}
  var r=shArt.getBoundingClientRect(),c=Math.max(-1,Math.min(1,(r.top+r.height/2-vh/2)/vh));
  shArt.style.setProperty('--sc',c.toFixed(3));shArt.style.setProperty('--sd',Math.max(0,c).toFixed(3));
}
addEventListener('scroll',function(){requestAnimationFrame(function(){scrollShare(innerHeight)})},{passive:true});scrollShare(innerHeight);

/* ---------- MTD: live VAT return ---------- */
var VAT=L.vatReturn({b1:263.21,b2:0,b4:224.02,b6:1316,b7:1866}),vatRows=q1('#vatRows');
VAT.rows.forEach(function(r){
  var d=doc.createElement('div');d.className='vrow'+(r.box===5?' hl':'');d.dataset.box=r.box;
  d.innerHTML='<button type="button" aria-expanded="false" aria-controls="vh'+r.box+'"><span class="bx">Box '+r.box+'</span><span class="lb"></span><span class="v num">'+L.formatMoney(0)+'</span><svg class="ico chev"><use href="#i-chev"/></svg></button><div class="help" id="vh'+r.box+'"><p></p></div>';
  q1('.lb',d).textContent=r.label;q1('.help p',d).textContent=r.help;
  d.style.setProperty('--i',String(vatRows.children.length));
  d.addEventListener('mouseenter',function(){vatOps(r.box)});d.addEventListener('mouseleave',function(){vatOps(0)});
  d.addEventListener('focusin',function(){vatOps(r.box)});d.addEventListener('focusout',function(){vatOps(0)});
  q1('button',d).addEventListener('click',function(){var open=!d.classList.contains('open');qa('.vrow.open',vatRows).forEach(function(x){x.classList.remove('open');q1('button',x).setAttribute('aria-expanded','false')});d.classList.toggle('open',open);this.setAttribute('aria-expanded',open?'true':'false')});
  vatRows.appendChild(d);
});
/* which boxes make up a total: Box 3 = Box 1 + Box 2, Box 5 = Box 3 − Box 4 */
var VAT_SUM={3:{1:'+',2:'+'},5:{3:'+',4:'−'}};
function vatOps(b){var m=VAT_SUM[b]||{};qa('.vrow',vatRows).forEach(function(x){var op=m[x.dataset.box];if(op)x.dataset.op=op;else delete x.dataset.op;x.classList.toggle('sum',!!VAT_SUM[b]&&+x.dataset.box===b)})}
var vatEl=q1('#vat'),vTrack=qa('.vat-track li'),vPill=q1('.vat-pill',vatEl),VPILL=vPill.textContent,vChip=q1('#vatChip'),VCHIP=vChip.innerHTML;
function trackSet(a){vTrack.forEach(function(l,i){l.classList.toggle('done',a[i]==='done');l.classList.toggle('now',a[i]==='now')})}
function vatCount(i,r,ms){var v=qa('.vrow .v',vatRows)[i],t0=performance.now();(function f(now){var k=L.easeOutCubic((now-t0)/ms);v.textContent=L.formatMoney(Math.round(r.value*100*k)/100);if(k<1)requestAnimationFrame(f)})(t0)}
function vatShow(){
  var rows=qa('.vrow',vatRows),vs=qa('.vrow .v',vatRows);
  if(reduced){VAT.rows.forEach(function(r,i){vs[i].textContent=L.formatMoney(r.value);rows[i].classList.add('in')});trackSet(['done','done','now']);vatEl.classList.add('turn');return}
  trackSet(['now','wait','wait']);
  setTimeout(function(){trackSet(['done','now','wait']);
    VAT.rows.forEach(function(r,i){setTimeout(function(){rows[i].classList.add('in');vatCount(i,r,700)},i*150)})},600);
  setTimeout(function(){trackSet(['done','done','now']);vatEl.classList.add('turn')},600+6*150+800);
}
if(!reduced)trackSet(['wait','wait','wait']);
if(reduced)vatShow();else onceInView(vatEl,vatShow,.4);
/* pretend submit: tick the declaration, send, see it sent; Start again resets the demo */
var vAgree=q1('#vatAgree'),vSub=q1('#vatSubmit');
vAgree.addEventListener('change',function(){vSub.disabled=!vAgree.checked});
vSub.addEventListener('click',function(){
  if(vatEl.dataset.sub!=='ready'||!vAgree.checked)return;
  vatEl.dataset.sub='sending';q1('.t',vSub).textContent='Sending to HMRC…';
  setTimeout(function(){vatEl.dataset.sub='sent';vPill.textContent='Submitted to HMRC';vPill.classList.add('ok');trackSet(['done','done','done']);
    q1('b',vChip).textContent='Return sent to HMRC';q1('small',vChip).textContent='Jul to Sep 2026';q1('#vatAgain').focus({preventScroll:true})},reduced?0:1400);
});
q1('#vatAgain').addEventListener('click',function(){
  vatEl.dataset.sub='ready';vAgree.checked=false;vSub.disabled=true;q1('.t',vSub).textContent='Submit to HMRC';
  vPill.textContent=VPILL;vPill.classList.remove('ok');trackSet(['done','done','now']);vChip.innerHTML=VCHIP;vAgree.focus({preventScroll:true});
});

/* ---------- Who it's for: picker, glow under the pointer ---------- */
var whoGrid=q1('#who .who-grid'),whoCards=qa('#who .who-card'),whoBtns=qa('#whoPick button');
whoBtns.forEach(function(b){b.addEventListener('click',function(){var k=b.dataset.who;whoGrid.dataset.pick=k;
  whoBtns.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
  whoCards.forEach(function(c){c.classList.toggle('picked',c.dataset.who===k)});
  if(k!=='all'&&innerWidth<=860){var c=q1('#who .who-card[data-who="'+k+'"]');if(c)c.scrollIntoView({block:'nearest',behavior:reduced?'auto':'smooth'})}})});
whoCards.forEach(function(c){
  c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')});
  onceInView(c,function(){c.classList.add('in')},.3);
});

/* ---------- Pricing: count up, businesses counter, firm slider ---------- */
var bizN=1,bizPrice=q1('#bizPrice'),PRICE=19;
function money0(n){return n%1?L.formatMoney(n):'£'+String(n).replace(/\B(?=(\d{3})+(?!\d))/g,',')}
function bizShow(bump){var t=L.planTotal(bizN,PRICE);bizPrice.textContent=money0(t.net);q1('#bizN').textContent=String(bizN);
  q1('#bizGross').textContent=L.formatMoney(t.gross)+' a month including VAT';
  q1('#bizUnit').textContent=bizN===1?'+ VAT a month, per business':'+ VAT a month for '+bizN+' businesses';
  q1('#bizMinus').disabled=bizN<=1;q1('#bizPlus').disabled=bizN>=20;
  if(bump&&!reduced){bizPrice.classList.add('bump');setTimeout(function(){bizPrice.classList.remove('bump')},220)}}
q1('#bizMinus').addEventListener('click',function(){if(bizN>1){bizN--;bizShow(true)}});
q1('#bizPlus').addEventListener('click',function(){if(bizN<20){bizN++;bizShow(true)}});
var firmN=q1('#firmN');
function firmShow(){var n=+firmN.value,t=L.planTotal(n,14.25);q1('#firmNLabel').textContent=n+(n===1?' client':' clients');
  firmN.setAttribute('aria-valuetext',n+(n===1?' client':' clients'));
  q1('#firmOut').textContent=L.formatMoney(t.net)+' + VAT a month';q1('#firmSave').textContent=L.formatMoney(L.firmSaving(n));
  firmN.style.setProperty('--fp',((n-1)/49*100).toFixed(1)+'%')}
var firmTouched=false;
firmN.addEventListener('input',function(){firmTouched=true;firmShow()});firmShow();
function firmSweep(){if(firmTouched)return;var t0=performance.now();
  (function f(now){if(firmTouched)return;var k=L.easeOutCubic((now-t0)/1400);firmN.value=String(1+Math.round(9*k));firmShow();if(k<1)requestAnimationFrame(f)})(t0)}
if(!reduced){firmN.value='1';firmShow()}
var planLis=qa('#pricing .plan ul li');
function pricingIn(){
  if(reduced){planLis.forEach(function(l){l.classList.add('in')});return}
  planLis.forEach(function(l,i){setTimeout(function(){l.classList.add('in')},250+i*70)});
  if(bizN!==1)return;var t0=performance.now();
  (function f(now){var k=L.easeOutCubic((now-t0)/900);if(bizN===1)bizPrice.textContent='£'+Math.round(19*k);if(k<1)requestAnimationFrame(f)})(t0);
}
onceInView(q1('#pricing .plans'),pricingIn,.3);
if(!reduced)onceInView(q1('#pricing .fcalc'),firmSweep,.6);

/* ---------- Security: live demos and pointer tilt ---------- */
qa('#security .fact').forEach(function(c){
  c.addEventListener('pointermove',function(e){if(reduced)return;var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    c.style.setProperty('--ty',((x-.5)*8).toFixed(2));c.style.setProperty('--tx',((.5-y)*8).toFixed(2));c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')});
  c.addEventListener('pointerleave',function(){c.style.setProperty('--ty','0');c.style.setProperty('--tx','0');c.style.setProperty('--mx','-400px');c.style.setProperty('--my','-400px')});
});
/* encrypted: scramble a bank line into what is stored, and back */
var fxEnc=q1('#fxEnc'),ENC={plain:'Supplier Bill Run −£120.00',cipher:'x7Qm9vLp2Ke8RtZ0aW4sNc1Yb6'},ENC_CH='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz0123456789+/=';
function encSet(st){
  fxEnc.dataset.state=st;q1('.fx-lab',fxEnc).textContent=st==='cipher'?'What is stored':'What you see';
  q1('button',fxEnc).textContent=st==='cipher'?'Show what you see':'Show what is stored';
  var v=q1('.fx-val',fxEnc),to=ENC[st];if(reduced){v.textContent=to;return}
  var t0=performance.now(),n=to.length;
  (function f(now){var t=(now-t0)/550,out='';for(var i=0;i<n;i++)out+=t>=(i+1)/n?to[i]:ENC_CH[Math.floor(Math.random()*ENC_CH.length)];v.textContent=out;if(t<1)requestAnimationFrame(f);else v.textContent=to})(t0);
}
q1('button',fxEnc).addEventListener('click',function(){encSet(fxEnc.dataset.state==='cipher'?'plain':'cipher')});
onceInView(fxEnc,function(){setTimeout(function(){if(fxEnc.dataset.state==='plain')encSet('cipher')},reduced?0:700)},.6);
/* read-only bank: trying to move money is blocked */
var fxBank=q1('#fxBank'),fxNo=q1('li.no',fxBank);
q1('.fx-try',fxBank).addEventListener('click',function(){fxBank.dataset.tried='true';fxNo.classList.remove('shake');void fxNo.offsetWidth;fxNo.classList.add('shake');this.textContent='Try again'});
/* two-step sign in: a 30-second code clock, and a code typed in on request */
var fxOtp=q1('#fxOtp'),otpI=qa('.otp i',fxOtp),otpT=[];
function otpTick(){var left=30-Math.floor(Date.now()/1000)%30;q1('.fx-left',fxOtp).textContent=left+'s';q1('.rg',fxOtp).style.strokeDashoffset=(100-left/30*100).toFixed(1)}
otpTick();setInterval(otpTick,1000);
q1('button',fxOtp).addEventListener('click',function(){
  var b=this;otpT.forEach(clearTimeout);otpT=[];
  if(fxOtp.dataset.state!=='out'){fxOtp.dataset.state='out';otpI.forEach(function(i){i.textContent='';i.classList.remove('f')});b.textContent='Send me a code';return}
  fxOtp.dataset.state='typing';b.textContent='Start again';
  var code=String(100000+Math.floor(Math.random()*900000));
  otpI.forEach(function(i,k){function put(){i.textContent=code[k];i.classList.add('f')}if(reduced)put();else otpT.push(setTimeout(put,250+k*140))});
  if(reduced)fxOtp.dataset.state='in';else otpT.push(setTimeout(function(){fxOtp.dataset.state='in'},250+6*140+250));
});
/* audit trail: a new entry arrives; editing an old one gets it flagged */
var fxAudit=q1('#fxAudit'),fxUl=q1('ul',fxAudit);
onceInView(fxAudit,function(){setTimeout(function(){var li=doc.createElement('li');li.className='new';li.innerHTML='<time>11:02</time><span>Invoice sent · Jordan</span>';fxUl.insertBefore(li,fxUl.firstChild)},reduced?0:900)},.6);
q1('button',fxAudit).addEventListener('click',function(){
  var last=fxUl.lastElementChild,on=fxAudit.dataset.edit!=='true';fxAudit.dataset.edit=String(on);
  last.classList.toggle('flag',on);var fl=q1('.fl',last);
  if(on&&!fl){fl=doc.createElement('em');fl.className='fl';fl.textContent='Flagged: changed after it was recorded';last.appendChild(fl)}
  if(!on&&fl)fl.remove();
  this.textContent=on?'Undo the edit':'Edit an old entry';
});

/* ---------- MTD deadline ---------- */
var seg=$$('#seg button');
var dueShown=null;
function dayText(n){return n===0?'Due today':n===1?'1 day':n+' days'}
function shortDate(d){return d.getDate()+' '+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getMonth()]}
function showDue(s){
  var now=new Date(),d=L.nextVatDue(now,s),days=L.daysUntil(now,d.due),q=L.quarterProgress(now,d.periodEnd,d.due);
  $('#dueDate').textContent=L.formatDate(d.due);
  $('#duePeriod').textContent='Quarter ending '+L.formatDate(d.periodEnd);
  var dd=$('#dueDays'),from=dueShown;dueShown=days;
  if(from===null||from===days||reduced)dd.textContent=dayText(days);
  else{var t0=performance.now();dd.classList.add('bump');(function f(now2){var k=L.easeOutCubic((now2-t0)/600),n=Math.round(from+(days-from)*k);dd.textContent=k<1?n+' days':dayText(days);if(k<1)requestAnimationFrame(f);else dd.classList.remove('bump')})(t0)}
  var pc=(q.p*100).toFixed(1)+'%',ec=(q.endAt*100).toFixed(1)+'%';
  $('#dtlFill').style.width=pc;$('#dtlNow').style.left=pc;$('#dtlEnd').style.left=ec;$('#dtlQ').style.left=ec;
  $('#dtlStart').textContent=shortDate(q.start);$('#dtlQ').textContent='Ends '+shortDate(d.periodEnd);$('#dtlDue').textContent='Due '+shortDate(d.due);
  seg.forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-s')===s))});
}
seg.forEach(function(b){b.addEventListener('click',function(){showDue(b.getAttribute('data-s'))})});
showDue('mar');

/* ---------- app status, store links, QR, notify ---------- */
function applyApp(){
  doc.body.setAttribute('data-app',APP.status);
  $$('[data-store-link]').forEach(function(a){a.href=L.storeLink(APP,a.getAttribute('data-store-link'))});
  $$('[data-app-set]').forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-app-set')===APP.status))});
  drawFaq();
}
function drawQr(){
  var box=$('#qrCode');
  if(typeof qrcode!=='function'){$('#qr').hidden=true;return}
  var q=qrcode(0,'M');q.addData(APP.page);q.make();
  box.innerHTML=q.createSvgTag({cellSize:4,margin:0,scalable:true});
}
$$('[data-app-set]').forEach(function(b){b.addEventListener('click',function(){APP.status=b.getAttribute('data-app-set');applyApp()})});
$$('[data-store-link]').forEach(function(a){a.addEventListener('click',function(e){
  /* prototype only: no real store links yet, so badges take you to the install row instead of leaving */
  if(a.getAttribute('href')===APP.page){e.preventDefault();var t=$('.install');if(lenis)lenis.scrollTo(t,{offset:-120});else t.scrollIntoView({behavior:reduced?'auto':'smooth'});if(APP.status==='soon')setTimeout(function(){$('#notifyIn').focus({preventScroll:true})},reduced?0:900)}
})});
$('#notify').addEventListener('submit',function(e){
  e.preventDefault();var v=$('#notifyIn').value.trim(),m=$('#notifyMsg');
  if(!L.validEmail(v)){m.className='notify-msg soon-only err';m.textContent='Please enter a full email address, like name@business.co.uk.';$('#notifyIn').focus();return}
  if(cfg.notify.action){
    /* the email service's own form address: post to it in a new tab, as the newsletter form does */
    var f=doc.createElement('form');f.method='post';f.action=cfg.notify.action;f.target='_blank';
    var i=doc.createElement('input');i.type='hidden';i.name=cfg.notify.field;i.value=v;f.appendChild(i);doc.body.appendChild(f);f.submit();f.remove();
    m.className='notify-msg soon-only ok';m.textContent='Thanks. We will email you once, the day the apps go live.';$('#notifyIn').value='';return;
  }
  /* no email service yet: open the visitor's email app with the message ready */
  location.href='mailto:'+cfg.notify.email+'?subject='+encodeURIComponent('Tell me when the kownt.ai apps are live')+'&body='+encodeURIComponent('Please email me at '+v+' when the kownt.ai iPhone and Android apps are available.');
  m.className='notify-msg soon-only ok';m.textContent='Your email app should open with the message ready. Press send and we will tell you the day the apps go live.';
});

/* ---------- FAQ: numbered questions arrive in turn, one open at a time, search, topics, related link, helpful check ---------- */
var FAQ_META=homeFaq(false).map(function(f){return {t:f.topic,go:f.link.href,gt:f.link.label}});
var faqQ='',faqT='all',faqSeen=false,faqTouched=false;
function faqItems(){return homeFaq(APP.status==='live').map(function(f){return [f.q,f.a]})}
function faqSetOpen(k){qa('#faqList .fq').forEach(function(d){var on=+d.getAttribute('data-k')===k;d.setAttribute('data-open',String(on));q1('button.fqb',d).setAttribute('aria-expanded',String(on))})}
function faqMark(el,text,q){
  el.textContent='';if(!q){el.textContent=text;return}
  var lo=text.toLowerCase(),i=0,j;
  while((j=lo.indexOf(q,i))>-1){el.appendChild(doc.createTextNode(text.slice(i,j)));var m=doc.createElement('mark');m.textContent=text.slice(j,j+q.length);el.appendChild(m);i=j+q.length}
  el.appendChild(doc.createTextNode(text.slice(i)));
}
function faqFilter(){
  var q=faqQ.trim().toLowerCase(),items=faqItems(),n=0;
  qa('#faqList .fq').forEach(function(d){
    var k=+d.getAttribute('data-k'),f=items[k],okT=faqT==='all'||FAQ_META[k].t===faqT,okQ=!q||(f[0]+' '+f[1]).toLowerCase().indexOf(q)>-1,on=okT&&okQ;
    d.classList.toggle('out',!on);if(on)n++;
    faqMark(q1('.ft',d),f[0],q);faqMark(q1('.fa p',d),f[1],q);
  });
  var c=$('#faqCount');c.textContent=(q||faqT!=='all')?(n===1?'1 question':n+' questions'):'';
  $('#faqNone').hidden=n>0;
  /* while searching, open the first match so its highlighted answer shows */
  if(q){var vis=qa('#faqList .fq:not(.out)');if(vis.length&&!vis.some(function(d){return d.getAttribute('data-open')==='true'}))faqSetOpen(+vis[0].getAttribute('data-k'))}
}
function drawFaq(){
  var fl=$('#faqList'),open=$$('.fq[data-open="true"]',fl).map(function(d){return d.getAttribute('data-k')});
  fl.textContent='';
  faqItems().forEach(function(f,i){
    var d=doc.createElement('div');d.className='fq'+(faqSeen?' in':'');d.setAttribute('data-k',i);d.style.setProperty('--i',String(i));
    var on=open.indexOf(String(i))>-1;d.setAttribute('data-open',String(on));
    var h=doc.createElement('h3'),b=doc.createElement('button');b.type='button';b.className='fqb';b.setAttribute('aria-expanded',String(on));b.setAttribute('aria-controls','fa'+i);b.id='fb'+i;
    var num=doc.createElement('span');num.className='fn';num.setAttribute('aria-hidden','true');num.textContent=(i<9?'0':'')+(i+1);b.appendChild(num);
    var t=doc.createElement('span');t.className='ft';t.textContent=f[0];b.appendChild(t);
    b.insertAdjacentHTML('beforeend','<span class="pmw" aria-hidden="true"><svg class="ico pm"><use href="#i-plus"/></svg></span>');h.appendChild(b);
    var a=doc.createElement('div');a.className='fa';a.id='fa'+i;a.setAttribute('role','region');a.setAttribute('aria-labelledby','fb'+i);
    var inner=doc.createElement('div'),p=doc.createElement('p');p.textContent=f[1];inner.appendChild(p);
    var ex=doc.createElement('div');ex.className='fextra';
    var go=doc.createElement('a');go.className='fgo';go.href=FAQ_META[i].go;go.innerHTML='<span></span><svg class="ico"><use href="#i-arrow"/></svg>';go.firstChild.textContent=FAQ_META[i].gt;
    ex.appendChild(go);inner.appendChild(ex);a.appendChild(inner);
    b.addEventListener('click',function(){faqTouched=true;faqSetOpen(d.getAttribute('data-open')==='true'?-1:i)});
    b.addEventListener('keydown',function(e){
      var bs=qa('#faqList .fq:not(.out) button.fqb'),k=bs.indexOf(b),to=-1;
      if(e.key==='ArrowDown')to=Math.min(bs.length-1,k+1);else if(e.key==='ArrowUp')to=Math.max(0,k-1);else if(e.key==='Home')to=0;else if(e.key==='End')to=bs.length-1;
      if(to>-1){e.preventDefault();bs[to].focus()}
    });
    d.appendChild(h);d.appendChild(a);fl.appendChild(d);
  });
  faqFilter();
}
(function(){
  var qi=$('#faqQ');
  qi.addEventListener('input',function(){faqQ=qi.value;faqTouched=true;$('#faqClear').hidden=!qi.value;faqFilter()});
  $('#faqClear').addEventListener('click',function(){qi.value='';faqQ='';this.hidden=true;faqFilter();qi.focus()});
  $$('#faqTopics button').forEach(function(b){b.addEventListener('click',function(){faqT=b.getAttribute('data-t');faqTouched=true;
    $$('#faqTopics button').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});faqFilter()})});
  function faqIn(){faqSeen=true;qa('#faqList .fq').forEach(function(d){d.classList.add('in')});
    setTimeout(function(){if(!faqTouched&&!qa('#faqList .fq[data-open="true"]').length)faqSetOpen(0)},reduced?0:900)}
  if(reduced)faqIn();else onceInView($('#faqList'),faqIn,.25);
})();
drawQr();applyApp();
}
