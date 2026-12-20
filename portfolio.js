(() => {
  const motion = window.YukiMotion.mount();
  const byId = id => document.getElementById(id);
  const header = document.querySelector('.mast');
  const menu = byId('menu');
  const progress = byId('progress');
  const pages = Array.from(document.querySelectorAll('nav a')).map(a=>[a,byId(a.hash.slice(1))]);
  byId('year').textContent = new Date().getFullYear();
  function toggle(open) {
    header.classList.toggle('open',open);
    menu.setAttribute('aria-expanded',String(open));
  }
  menu.addEventListener('click',()=>toggle(!header.classList.contains('open')));
  document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false);});
  document.addEventListener('focusin',e=>{if(!header.contains(e.target))toggle(false);});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && header.classList.contains('open')) {
      toggle(false);
      menu.focus();
    }
  });
  matchMedia('(max-width:900px)').addEventListener('change',()=>toggle(false));
  function position() {
    const height = document.documentElement.scrollHeight-innerHeight;
    progress.style.transform='scaleX('+Math.max(0,Math.min(1,scrollY/(height||1)))+')';
    header.classList.toggle('compact',scrollY>36);
    let active;
    for(const [link,section] of pages) {
      if(section && section.getBoundingClientRect().top < innerHeight*.36) active=link;
    }
    if(byId('contact')?.getBoundingClientRect().top < innerHeight*.55) active=null;
    pages.forEach(([link])=>{
      if(link===active) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  position();
  addEventListener('scroll',position,{passive:true});
  addEventListener('resize',position,{passive:true});
  if (!byId('projects')) return;

  const clock=byId('local');
  const format=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',hour:'2-digit',minute:'2-digit',timeZoneName:'short'});
  const time=()=>{clock.textContent=format.format(new Date());};
  time();
  setInterval(time,15000);

  const search=document.querySelector('.search input');
  const buttons=Array.from(document.querySelectorAll('[data-filter]'));
  const cards=Array.from(document.querySelectorAll('#projects article'));
  const message=byId('matches');
  let selected='all';
  const transitions=new Map();
  function showMatches() {
    const term=search.value.trim().toLowerCase();
    const before=new Map();
    for(const card of cards) {
      if(motion.active() && !card.hidden) before.set(card,card.getBoundingClientRect());
      transitions.get(card)?.cancel();
    }
    buttons.forEach(button=>button.setAttribute('aria-pressed',String(selected===button.dataset.filter)));
    for(const card of cards) {
      const desc=card.querySelector('.copy').textContent+' '+card.dataset.keywords;
      card.hidden=(selected!=='all' && selected!==card.dataset.category) || !desc.toLowerCase().includes(term);
    }
    const visible=cards.filter(card=>!card.hidden);
    message.textContent=!visible.length?'No matches. Try another word or category.':
      term ? visible.length+(visible.length===1?' project':' projects') : '';
    if(!motion.active()) return;
    visible.forEach((card,i)=>{
      const old=before.get(card);
      const next=card.getBoundingClientRect();
      const x=old?old.left-next.left:0;
      const y=old?old.top-next.top:14;
      if(old && !x && !y) return;
      const start=old && Math.abs(y)<innerHeight
        ? {translate:x+'px '+y+'px'} : {opacity:.24,scale:.96,translate:'0 14px'};
      transitions.set(card,motion.tween(card,[start,{translate:'0 0',opacity:1,scale:1}],
        {duration:360,delay:old ? 0 : i*32,fill:'backwards',easing:'cubic-bezier(.17,.85,.27,1)'}));
    });
  }
  for(const button of buttons) {
    button.addEventListener('click',()=>{
      if(button.dataset.filter===selected) return;
      const old=buttons.find(item=>item.dataset.filter===selected).getBoundingClientRect();
      const next=button.getBoundingClientRect();
      button.style.setProperty('--tab-x',old.left+(old.width-next.width)/2-next.left+'px');
      button.style.setProperty('--tab-y',old.top-next.top+'px');
      button.style.setProperty('--tab-size',String(old.width/Math.max(1,next.width)));
      selected=button.dataset.filter;
      showMatches();
    });
  }
  search.addEventListener('input',showMatches);
  showMatches();
  addEventListener('pageshow',event=>{if(event.persisted)showMatches();});

  if(!byId('metrics')) return;
  async function metrics() {
    try {
      const response=await fetch('https://api.github.com/users/YukiShinobi');
      if(!response.ok) return;
      const profile=await response.json();
      byId('metrics').querySelectorAll('dd').forEach(el=>el.textContent=Number(profile[el.id]).toLocaleString());
      byId('metrics').hidden=false;
    } catch { /* Keep the direct profile link available when offline. */ }
  }
  if ('IntersectionObserver' in window) {
    const observer=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting) { observer.disconnect(); metrics(); }
    },{rootMargin:'450px'});
    observer.observe(byId('github'));
  } else metrics();
  const chart=document.querySelector('#github img');
  chart.addEventListener('error',()=>{chart.closest('details').hidden=true;});
  const zone=byId('gamezone'), target=byId('target'), start=byId('startgame');
  let score=0, end=0, ticker;
  function move() {
    target.style.left=Math.random()*(zone.clientWidth-target.offsetWidth)+'px';
    target.style.top=Math.random()*(zone.clientHeight-target.offsetHeight)+'px';
  }
  function countdown() {
    const seconds=Math.max(0,Math.ceil((end-Date.now())/1000));
    byId('timer').textContent=seconds+'s';
    if(seconds) return;
    clearInterval(ticker);
    target.disabled=true;
    target.style.left=target.style.top='';
    start.disabled=false;
    start.textContent='Play again';
    byId('gamefeedback').textContent='You caught '+score+(score===1?' star.':' stars.')+(score>=20?' Challenge cleared!':'');
  }
  start.addEventListener('click',()=>{
    score=0;
    end=Date.now()+30000;
    start.disabled=true;
    target.disabled=false;
    byId('score').textContent='Score 0';
    byId('gamefeedback').textContent='Go!';
    move();
    target.focus({preventScroll:true});
    countdown();
    ticker=setInterval(countdown,200);
  });
  target.addEventListener('click',()=>{
    if(Date.now()>=end) return countdown();
    byId('score').textContent='Score '+(++score);
    motion.tween(target.firstElementChild,[{scale:.35,rotate:'-45deg'},{scale:1,rotate:'0deg'}],{duration:230});
    move();
  });
  addEventListener('resize',()=>{if(!target.disabled)move();});
})();
