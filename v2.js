// AAVANAS · page v2 : ciel étoilé, barre, onglets, frise, retour en haut.
(() => {
  const reduit = matchMedia('(prefers-reduced-motion: reduce)');
  document.documentElement.classList.add('anime');

  // Ciel étoilé (canvas), en pause hors écran et en mouvement réduit
  const toile = document.querySelector('.ciel');
  if (toile) {
    const ctx = toile.getContext('2d');
    let etoiles = [], w = 0, h = 0, visible = true, raf = 0;
    const graine = (() => { let n = 11; return () => (n = (n * 9301 + 49297) % 233280) / 233280; })();
    const taille = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = toile.clientWidth; h = toile.clientHeight;
      toile.width = w * dpr; toile.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const nb = Math.round((w * h) / 9000);
      etoiles = Array.from({ length: nb }, () => ({ x: graine() * w, y: graine() * h * 0.75, r: 0.4 + graine() * 1.3, p: graine() * Math.PI * 2, v: 0.4 + graine() * 1.2 }));
    };
    const etoileCouleur = getComputedStyle(document.documentElement).getPropertyValue('--clair').trim() || '#ECEDF2';
    const dessine = (t) => {
      ctx.clearRect(0, 0, w, h);
      for (const e of etoiles) {
        const a = reduit.matches ? 0.45 : 0.25 + 0.35 * (1 + Math.sin(e.p + (t / 1000) * e.v)) / 2;
        ctx.globalAlpha = a; ctx.fillStyle = etoileCouleur;
        ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2); ctx.fill();
      }
      if (visible && !reduit.matches) raf = requestAnimationFrame(dessine);
    };
    const relance = () => { cancelAnimationFrame(raf); dessine(performance.now()); };
    taille(); relance();
    addEventListener('resize', () => { taille(); relance(); });
    reduit.addEventListener('change', relance);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; relance(); }).observe(toile);
  }

  // Animations SVG : pause hors écran et en mouvement réduit
  const svgs = [...document.querySelectorAll('.faisceaux, .scene svg')];
  const regle = (s, actif) => (actif && !reduit.matches ? s.unpauseAnimations() : s.pauseAnimations());
  const io = new IntersectionObserver((es) => es.forEach((e) => regle(e.target, e.isIntersecting)));
  svgs.forEach((s) => io.observe(s));
  reduit.addEventListener('change', () => svgs.forEach((s) => regle(s, true)));

  // Barre qui se remplit au défilement, retour en haut avec progression
  const barre = document.querySelector('[data-barre]');
  const haut = document.querySelector('.haut');
  const avance = haut.querySelector('.avance');
  let attente = false;
  const majDefilement = () => {
    attente = false;
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    barre.classList.toggle('pleine', y > 40);
    haut.classList.toggle('visible', y > 700);
    avance.style.strokeDashoffset = (100 - (max > 0 ? y / max : 0) * 100).toFixed(2);
    frise();
  };
  addEventListener('scroll', () => { if (!attente) { attente = true; requestAnimationFrame(majDefilement); } }, { passive: true });

  // Titres qui apparaissent
  const titres = document.querySelectorAll('.titre');
  const ioT = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('vu'); ioT.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
  titres.forEach((t) => ioT.observe(t));

  // Frise : la ligne se remplit au rythme du défilement
  const liste = document.querySelector('[data-frise]');
  const etapes = liste ? [...liste.children] : [];
  function frise() {
    if (!liste) return;
    const r = liste.getBoundingClientRect(), repere = innerHeight * 0.6;
    const p = Math.min(1, Math.max(0, (repere - r.top) / r.height));
    liste.style.setProperty('--rempli', p.toFixed(3));
    etapes.forEach((li) => li.classList.toggle('vu', li.getBoundingClientRect().top < repere));
  }

  // Onglets des étapes : clavier, clic, défilement automatique doux
  const bloc = document.querySelector('[data-pas]');
  if (bloc) {
    const onglets = [...bloc.querySelectorAll('[role="tab"]')];
    const jauge = bloc.querySelector('.pas-jauge span');
    let actif = 0, minuteur = 0, auto = !reduit.matches && matchMedia('(min-width: 981px)').matches;
    const choisir = (i, focus) => {
      actif = (i + onglets.length) % onglets.length;
      onglets.forEach((o, k) => {
        const oui = k === actif;
        o.setAttribute('aria-selected', String(oui)); o.tabIndex = oui ? 0 : -1;
        document.getElementById(o.getAttribute('aria-controls')).hidden = !oui;
      });
      jauge.style.transform = `translateX(${actif * 100}%)`;
      if (focus) onglets[actif].focus();
    };
    const lance = () => { clearInterval(minuteur); if (auto) minuteur = setInterval(() => choisir(actif + 1), 5000); };
    const stoppe = () => { auto = false; clearInterval(minuteur); };
    onglets.forEach((o, i) => {
      o.addEventListener('click', () => { stoppe(); choisir(i); });
      o.addEventListener('keydown', (e) => {
        const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (d) { e.preventDefault(); stoppe(); choisir(actif + d, true); }
        if (e.key === 'Home') { e.preventDefault(); stoppe(); choisir(0, true); }
        if (e.key === 'End') { e.preventDefault(); stoppe(); choisir(onglets.length - 1, true); }
      });
    });
    bloc.addEventListener('mouseenter', () => clearInterval(minuteur));
    bloc.addEventListener('mouseleave', lance);
    bloc.addEventListener('focusin', stoppe);
    new IntersectionObserver(([e]) => (e.isIntersecting ? lance() : clearInterval(minuteur))).observe(bloc);
    choisir(0);
  }

  // Bandeau des fiches : bouton pause (toucher, clavier, souris)
  const defile = document.querySelector('[data-defile]');
  if (defile) {
    const btn = defile.querySelector('.defile-pause');
    btn.addEventListener('click', () => {
      const arret = defile.classList.toggle('arret');
      btn.setAttribute('aria-pressed', String(arret));
      btn.setAttribute('aria-label', arret ? 'Relancer le défilement des fiches' : 'Mettre en pause le défilement des fiches');
    });
  }

  // Lien vers une question de la FAQ : l'ouvrir en arrivant dessus
  const ouvre = () => { const d = location.hash && document.getElementById(location.hash.slice(1)); if (d && d.tagName === 'DETAILS') d.open = true; };
  addEventListener('hashchange', ouvre); ouvre();

  majDefilement();
})();
