/* ============================================================
   ABSOLUT COACH 2 — LES ÉCRANS
   Une règle, tenue partout : aucune valeur de jauge n'arrive ici.
   Le moteur ne donne que des phrases (`dire`, `direCorps`,
   `direFraicheur`) et des directions (`m.mvt`). Les seuls chiffres
   affichés sont le score, la note de match, les minutes, les
   journées et le classement.
   ============================================================ */

const ANNEES = [
  { a:1962, ico:'📻', nom:"Années 60", sub:"Reims et Saint-Étienne, pas de remplaçants, des trains de nuit." },
  { a:1975, ico:'📺', nom:"Années 70", sub:"Le football total, les Verts, deux remplaçants." },
  { a:1987, ico:'📼', nom:"Années 80", sub:"Le carré magique, Bordeaux, des tacles par derrière." },
  { a:1998, ico:'💿', nom:"Années 90", sub:"Bosman, les droits télé, le mercato qui s'emballe." },
  { a:2008, ico:'📱', nom:"Années 2000", sub:"Lyon en série, les agents partout." },
  { a:2018, ico:'💻', nom:"Aujourd'hui", sub:"La data, les réseaux, les corps qui tiennent plus longtemps." },
];

let ETAPE = -1;
const NEW = { nom:"", poste:'M', annee:2018, num:10, origine:null, ambition:null, mode:null };

const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
const app = () => document.getElementById('app');
const ordinal = n => n === 1 ? "1<sup>re</sup>" : n + "<sup>e</sup>";

function pills(dit){
  if (!dit || !dit.length) return '';
  return `<span class="pills">${dit.map(d => { const m = String(d.t).match(RE_EMO);
    return `<i class="pill ${d.c || 'neutre'}">${m ? `<s>${m[1]}</s>` : '<s class="pt"></s>'}<span>${esc(m ? d.t.slice(m[0].length) : d.t)}</span></i>`; }).join('')}</span>`;
}
/* `onclick` nul = hors de portée : le bouton s'éteint et `note` dit ce qui manque.
   Montrer le prix de ce qu'on ne peut pas se payer est une information ; le cacher
   laisserait croire que ça n'existe pas. */
function optHTML(ico, titre, sub, dit, onclick, note){
  const off = !onclick;
  const nu = !ico || ico === '▸';
  return `<button class="opt${off ? ' off' : ''}${nu ? ' nu' : ''}"${off ? ' disabled' : ` onclick="${onclick}"`}>`
    + `${nu ? '' : `<span class="ico">${ico}</span>`}<span>`
    + `<b>${esc(titre)}</b>${sub ? `<span class="sub">${esc(sub)}</span>` : ''}`
    + `${note ? `<span class="sub manque">${esc(note)}</span>` : ''}${pills(dit)}</span></button>`;
}

/* L'ESSENTIEL EN UN COUP D'ŒIL (le propriétaire, 23/12/2026 : « je passe encore beaucoup
   de temps à chercher les infos du joueur, fraîcheur par exemple »). Six cases sur l'affiche
   du match : trois jauges, trois mots, avec une flèche quand ça a bougé. */
function casesJoueur(){
  const fr = S.etats.fraicheur, ment = S.moi.base.ment + S.moi.boost.ment, tete = ment - S.moi.pic.ment;
  const r = monPoste().length >= 2 ? monRang() : null, coach = S.liens.coach, cp = S.etats.corps;
  const cle = `${S.annee}-${S.journee}`, cur = { fr, tete, rang: r ? r.rang : null, coach };
  if (S.etatVuJ !== cle){ S.etatPrec = S.etatVu || null; S.etatVu = cur; S.etatVuJ = cle; }
  const p = S.etatPrec || {}, j = (nom, v, ton, f) => ({ nom, v: jaugeHTML(v, ton) }), b = (nom, t, ton, f) => ({ nom, ton, v:`<b>${esc(t)}${f || ''}</b>` });
  const pl = planDuCoach(), pi = pl && planInfo(pl);
  return [j('Fraîcheur', fr, fr > 72 ? 'ok' : fr > 58 ? 'moy' : 'mal'), j('Mental', clamp(100 + tete * 5, 3, 100), tete >= -7 ? 'ok' : tete >= -14 ? 'moy' : 'mal'),
    j('Le coach', clamp((coach - 25) * 1.8, 3, 100), coach >= 50 ? 'ok' : coach >= 40 ? 'moy' : 'mal'),
    S.etats.blessure > 0 ? b('Corps', `🩼 ${S.etats.blessure} journée${S.etats.blessure > 1 ? 's' : ''}`, 'mal') : S.etats.suspension > 0 ? b('Corps', `🟥 ${S.etats.suspension} match${S.etats.suspension > 1 ? 's' : ''}`, 'mal')
      : b('Corps', cp > 89 ? 'Rien ne fait mal' : cp > 80 ? 'Des douleurs' : cp > 71 ? 'Plus lent' : 'Il lâche', cp > 80 ? '' : cp > 71 ? 'moy' : 'mal'),
    r ? b('Ta place', `${rangOrd(r.rang)} sur ${r.sur}`, r.rang <= r.places ? '' : r.rang === r.places + 1 ? 'moy' : 'mal', fleche(r.rang, p.rang, 1, true)) : null,
    pi ? b('Son plan', pl.clarte === 'vague' ? 'Des bribes' : maj1(pi.st.nom), pl.clarte === 'vague' ? 'mal' : '') : null].filter(Boolean);
}
/* Les gestes : ce qu'un axe au plafond construit encore. */
const AXE_ICO = { tech:'⚽', phys:'💪', ment:'🧠', spec:'🎯' };
function lignesGestes(){
  const a = mesGestes();
  return ['tech', 'phys', 'ment', 'spec'].flatMap(k => gestesAxe(k).filter(g => a.includes(g.id)).map(g => ({ ico:AXE_ICO[k], t:g.nom })));
}
function direGestes(){
  const a = mesGestes(); if (!a.length) return null;
  const noms = [];
  ['tech', 'phys', 'ment', 'spec'].forEach(k => gestesAxe(k).forEach(g => { if (a.includes(g.id)) noms.push(g.nom); }));
  return noms.length ? `${noms.join(' · ')}. Quand un fait de match l'appelle, il t'ouvre une option plus sûre.` : null;
}
/* ---------------- la mi-temps ---------------- */
function ecranMiTemps(){
  const m = S.match, s = scoreA(m, 45), d = m.plan && direPlan(m.plan);
  return `${minuteHTML(m, 45, s.n, s.e, 'Mi-temps')}
    <h2>Quinze minutes dans le vestiaire</h2>
    ${d ? noteHTML('📋 ' + d) : ''}
    ${MITEMPS.map(o => optHTML(o.ico, o.l, null, o.dit, `choisirMiTemps('${o.id}')`)).join('')}`;
}

/* ---------------- rendu ---------------- */
function rendre(){
  const el = app(); if (!el) return;
  if (typeof VUE_PARTIES !== 'undefined' && VUE_PARTIES){ el.innerHTML = partiesHTML(); window.scrollTo(0, 0); return; }
  if (!S) { el.innerHTML = creationHTML(); window.scrollTo(0, 0); return; }
  const f = { semaine:ecranSemaine, arret:ecranArret, moment:ecranMoment, mitemps:ecranMiTemps,
    resultat:ecranResultat, bilan:ecranBilan, journal:ecranJournal,
    ete:ecranEte, offres:ecranOffres, mercato:ecranMercato, vie:ecranVie, treve:ecranTreve,
    carriere:ecranCarriere, tirage:ecranTirage, coeur:ecranCoeur, debut:ecranDebut,
    /* Le mode entraîneur·euse a ses écrans, pas ses copies : tout ce qui est
       commun (le classement, l'effectif, le film du match, les notes, le journal)
       est appelé par eux. */
    hiver:ecranHiver, cstrat:ecranCStrat, csemaine:ecranCSemaine, csamedi:ecranCSamedi, carret:ecranCArret, cmoment:ecranCMoment, cconsigne:ecranCConsigne,
    cresultat:ecranCResultat, cbilan:ecranCBilan, cvire:ecranCVire, cgendarme:ecranCGendarme,
    coffres:ecranCOffres, cmercato:ecranCMercato, cvie:ecranCVie,
    cprepa:ecranCPrepa, ctreve:ecranCTreve, ccarriere:ecranCCarriere, cappel:ecranCAppel }[S.ecran];
  PUCE_N = 0;
  el.innerHTML = (['tirage', 'coeur', 'debut'].includes(S.ecran) ? '' : S.mode === 'coach' ? cTopHTML() : topHTML())
    + (f ? f() : `<div class="card"><h2>Écran inconnu</h2><p class="sub">${esc(S.ecran)}</p></div>`);
  window.scrollTo(0, 0);
}
/* REDESSINER SANS REMONTER (le propriétaire, 21/12/2026 : « lorsqu'on appuie sur un
   bouton pour changer le tableau, ça nous remonte en haut de la page… après, je dois
   redescendre à chaque fois »). `rendre()` remonte en haut, et c'est juste quand on
   change d'étape ; un tri, un filtre, un onglet ou un réglage, eux, restent sur le
   même écran. On garde donc le bouton touché à la même hauteur à l'écran, retrouvé
   par son action (son `onclick`), et l'état des blocs repliés — sans quoi un bloc
   refermé au-dessus décalerait tout. Le bouton est retenu au moment du clic, parce
   que Safari ne donne pas le focus à un bouton qu'on touche.
   TOUT CE QUI RESTE SUR LA MÊME PAGE PASSE PAR ICI (le propriétaire, 30/12/2026 : « quand on
   achète un élément en boutique, très souvent ça referme toutes les fenêtres »). Un bloc se
   retrouve par son titre et non par son rang, une rangée qui défile garde sa position, une
   case ouverte le reste, et un article acheté n'a plus de bouton : c'est lui qu'on suit
   (`data-a`). `vers` : ce que l'action vient de changer, à montrer si c'est resté au-dessus. */
let DERNIER_BOUTON = null;
const nomBloc = d => d.dataset.n || [...((d.querySelector('summary') || d).childNodes)].filter(x => x.nodeName !== 'I').map(x => x.textContent).join('').replace(/\d+/g, '').trim();
const CASE_OUVERTE = '[aria-expanded="true"][onclick]', nomCase = b => b.getAttribute('onclick') + '|' + (b.dataset.staff || b.getAttribute('aria-label') || b.textContent.trim());
const ROULE = '.gens, .tris, .scrollx, .nav, .barre';
document.addEventListener('click', e => {
  DERNIER_BOUTON = e.target && e.target.closest ? e.target.closest('button') : null;
}, true);
function rendreSurPlace(vers){
  const el = app(); if (!el) return rendre();
  const tous = (r, q) => [...r.querySelectorAll(q)];
  const etat = {}; tous(el, 'details').forEach(d => { etat[nomBloc(d)] = d.open; });
  const cases = tous(el, CASE_OUVERTE).map(nomCase);
  const roule = tous(el, ROULE).map(x => x.scrollLeft);
  const b0 = DERNIER_BOUTON && el.contains(DERNIER_BOUTON) ? DERNIER_BOUTON : null;
  const action = b0 && b0.getAttribute('onclick');
  /* Le bouton, sinon l'article, sinon le bloc où il était. */
  const art = b0 && b0.closest('[data-a]'), bloc = b0 && b0.closest('details');
  const reperes = [b0 && [b0, () => tous(el, 'button').find(x => x.getAttribute('onclick') === action)],
    art && [art, () => tous(el, '[data-a]').find(x => x.dataset.a === art.dataset.a)],
    bloc && [bloc, () => tous(el, 'details').find(x => nomBloc(x) === nomBloc(bloc))]].filter(Boolean).map(([x, f]) => ({ haut: x.getBoundingClientRect().top, f }));
  const y = window.scrollY;
  rendre();
  tous(el, 'details').forEach(d => { const n = nomBloc(d); if (n in etat) d.open = etat[n]; });
  /* Le titre d'un volet est caché : fermé, il ne se rouvrirait plus. En passant d'un onglet à
     l'autre, l'effectif héritait de l'état du classement replié, et s'affichait vide. */
  tous(el, '.volet > details.fold').forEach(d => { d.open = true; });
  if (cases.length) tous(el, '[aria-expanded="false"][onclick]').forEach(b => { if (cases.includes(nomCase(b))) b.onclick(); });
  tous(el, ROULE).forEach((x, i) => { if (roule[i]) x.scrollLeft = roule[i]; });
  let fait = false;
  for (const r of reperes){ const x = r.f(); if (x && x.offsetParent){ window.scrollTo(0, window.scrollY + x.getBoundingClientRect().top - r.haut); fait = true; break; } }
  if (!fait) window.scrollTo(0, y);
  const v = vers && el.querySelector(vers); if (!v) return;
  const colle = el.querySelector('.mbandeau, .vbandeau'), sous = colle && getComputedStyle(colle).position === 'sticky' ? colle.offsetHeight + 8 : 8;
  const h = v.getBoundingClientRect().top; if (h < sous) window.scrollTo(0, Math.max(0, window.scrollY + h - sous));
}

/* ---------------- création ---------------- */
function creationHTML(){
  /* DEUX MÉTIERS, UNE SEULE CRÉATION. Le choix du mode est la première chose
     demandée, parce que tout ce qui suit en dépend : un poste et une origine de
     joueur·euse, ou une origine d'entraîneur·euse et un objectif. */
  if (ETAPE === -1 || NEW.mode == null) return `<div class="card">
    <div class="step">Création · qui tu es</div>
    <h2>De quel côté de la ligne</h2>
    <p class="narr">Deux métiers, un seul monde : les mêmes clubs, les mêmes joueurs, le même
      championnat. Ce qui change, c'est ce que tu as entre les mains.</p>
    ${optHTML('👟', "Joueur·euse", "Ton corps, ta place dans un onze, une carrière",
      [{c:'foot', t:"⚽ les faits de match"}, {c:'foot', t:"🏃 ton niveau, ton usure"}, {c:'risk', t:"🪑 et le banc quand ça va mal"}],
      "setMode('joueur')")}
    ${optHTML('📋', "Entraîneur·euse", "Vingt-deux personnes, une semaine, un président",
      [{c:'foot', t:"💬 des interlocuteurs"}, {c:'foot', t:"🚪 des décisions en cours de match"}, {c:'risk', t:"🏛️ et la porte quand ça va mal"}],
      "setMode('coach')")}
    ${typeof lesParties === 'function' && lesParties().length ? `<div class="btn-row"><button class="btn ghost" onclick="ouvrirParties()">📁 Mes parties</button></div>` : ''}
  </div>`;
  if (NEW.mode === 'coach') return cCreationHTML();
  if (ETAPE === 0) return `<div class="card">
    <div class="step">Création · étape 1 sur 4</div>
    <h2>Qui tu es, et quand</h2>
    <p class="narr">Un nom, un poste, une époque. Le reste, tu le découvriras en jouant.</p>
    <h3>Ton nom</h3>
    <input id="nom" class="txt" placeholder="Ton nom" value="${esc(NEW.nom)}" maxlength="24">
    <h3>Ton poste</h3>
    <div class="row">${POSTES.map(p => `<button class="chip${NEW.poste === p.id ? ' on' : ''}" onclick="setPoste('${p.id}')">${esc(p.nom)}</button>`).join('')}</div>
    <p class="sub" style="margin-top:6px">À ce poste, le quatrième axe s'appelle <b>${esc(POSTES.find(p => p.id === NEW.poste).spec)}</b>.</p>
    ${NEW.annee + 20 >= NUM_FIXES ? `<h3>Ton numéro préféré <span class="sub">fais glisser →</span></h3>${numChipsHTML(NEW.poste, NEW.num, 'setNum')}` : ''}
    <h3>Ton époque</h3>
    ${ANNEES.map(e => `<button class="opt${NEW.annee === e.a ? ' on' : ''}" onclick="setAnnee(${e.a})"><span class="ico">${e.ico}</span><span><b>${e.nom}</b><span class="sub">${esc(e.sub)}</span></span></button>`).join('')}
    <div class="btn-row"><button class="btn" onclick="etape(1)">Continuer</button></div>
  </div>`;

  if (ETAPE === 1) return `<div class="card">
    <div class="step">Création · étape 2 sur 4</div>
    <h2>Où tu as appris à jouer</h2>
    <p class="narr">Ton époque et ton poste sont derrière toi. Reste le plus lourd : d'où tu viens.</p>
    ${ORIGINES.map((o, i) => optHTML(o.ico, o.nom, o.sub, origineDit(o), `setOrigine(${i})`)).join('')}
    <div class="btn-row"><button class="btn ghost" onclick="etape(0)">Retour</button></div>
    <p class="sub">Une qualité et un défaut seront tirés au sort à la fin de la création. Tu ne les choisis pas, et ils te tiendront toute la carrière.</p>
  </div>`;

  /* L'ambition se dit à la table de la cuisine (28/12/2026) : la même question, un soir
     différent d'une partie à l'autre. */
  if (NEW.soir == null) NEW.soir = Math.floor(Math.random() * D_CUISINE.length);
  return `<div class="card scene s-cuisine">
    <div class="step">Création · étape 3 sur 4</div>
    <div class="lieu"><span>🍲</span>La table de la cuisine</div>
    <h2>La veille de ta signature</h2>
    ${causerHTML(D_CUISINE[NEW.soir])}
    ${AMBITIONS.map((a, i) => { const x = D_CUISINE_L[a.id]; return optHTML(a.ico, x.l, x.sub, [{ c:'neutre', t:x.dit }], `setAmbition(${i})`); }).join('')}
    <div class="btn-row"><button class="btn ghost" onclick="etape(1)">Retour</button></div>
  </div>`;
}
function origineDit(o){
  const d = [];
  Object.entries(o.axes).forEach(([a, v]) => d.push({ c: v > 0 ? 'foot' : 'risk', t: `${v > 0 ? '▲' : '▼'} ${AXE_NOM[a]}` }));
  Object.entries(o.liens || {}).forEach(([k, v]) => d.push({ c: v > 0 ? 'foot' : 'risk', t: `${v > 0 ? '▲' : '▼'} ${LIEN_NOM[k] || k}` }));
  return d;
}
function setMode(m){ NEW.mode = m; ETAPE = 0; rendre(); }
function setPoste(id){ if (NEW.num === MGR_NUM[NEW.poste] || !numChoix(id).includes(NEW.num)) NEW.num = MGR_NUM[id]; NEW.poste = id; rendreSurPlace(); }
function setNum(n){ NEW.num = n; rendreSurPlace(); }
function setAnnee(a){ NEW.annee = a; rendreSurPlace(); }
function etape(n){
  if (ETAPE === 0){ const i = document.getElementById('nom'); if (i) NEW.nom = i.value.trim(); }
  ETAPE = n; rendre();
}
function setOrigine(i){ NEW.origine = ORIGINES[i]; ETAPE = 2; rendre(); }
function setAmbition(i){
  NEW.ambition = AMBITIONS[i];
  if (!NEW.nom) NEW.nom = "Le joueur";
  nouvellePartie({ nom:NEW.nom, poste:NEW.poste, annee:NEW.annee, origine:NEW.origine, ambition:NEW.ambition });
  S.numPref = NEW.annee + 20 >= NUM_FIXES ? NEW.num : null; numSaison();
  S.apresCoeur = 'tirage'; S.ecran = 'coeur'; sauver(); rendre();
}

/* ---------------- ton club de cœur ----------------
   Le propriétaire, 26/12/2026 : « pour le club de cœur, ce que j'aurais fait, c'est en
   début de carrière pouvoir choisir ce club. Parce qu'on ne choisit pas le club dans
   lequel on commence ». Les clubs du pays, élite puis échelon inférieur, et une issue
   pour ne pas choisir : ce sera alors le club de tes débuts. En cours de saison, ton
   agent peut aller le chercher (l'arrêt `agentCible`). Partagé par les deux modes. */
function ecranCoeur(){
  const rang = l => (l || []).slice().sort((a, b) => b.force - a.force);
  const d1 = (S.division || 1) === 1 ? S.ligue.equipes : S.ligue.autre;
  const d2 = (S.division || 1) === 1 ? S.ligue.autre : S.ligue.equipes;
  const bloc = (titre, l) => l && l.length ? `<h3>${esc(titre)}</h3><div class="tris">${rang(l).map(e =>
    `<button class="tri${e.nom === S.club.nom ? ' on' : ''}" onclick="choisirCoeur(${esc(JSON.stringify(e.nom))})">${esc(e.nom)}</button>`).join('')}</div>` : '';
  return `<div class="card">
    <div class="step">${S.annee} · avant le premier jour</div>
    <div class="big-ico">❤️</div>
    <h2>Ton club de cœur</h2>
    <p class="narr">Tu ne choisis pas où tu commences : ce sera ${esc(S.club.nom)}. Mais tu sais pour qui tu as pleuré enfant. Ton agent s'en souviendra, le jour où tu voudras y aller.</p>
    ${bloc(nomDivision(1), d1)}${bloc(nomDivision(2), d2)}
    <div class="btn-row"><button class="btn ghost" onclick="choisirCoeur(null)">Pas de club en particulier</button></div>
  </div>`;
}
function choisirCoeur(nom){
  S.coeur = nom ? { nom, pays: S.pays || 'FR' } : null;
  if (nom) jrn('debut', nom === S.club.nom ? `Ton club de cœur, et c'est là que tu commences : ${nom}.` : `Ton club de cœur : ${nom}.`);
  const suite = S.apresCoeur || (S.mode === 'coach' ? 'csemaine' : 'tirage'); delete S.apresCoeur;
  if (suite === 'debut') return lancerDebut('cmercato');
  S.ecran = suite; sauver(); rendre();
}

/* ---------------- le tirage ----------------
   Le propriétaire, 27/09/2026 : « pour les qualités et défauts, il faut que ce
   soit dans la page de création qu'on les découvre. Une fois qu'on a choisi ce
   qu'on voulait pour la partie hors football, on doit les voir apparaître.
   C'est bien s'il y a une petite animation comme une roulette et tout. » Ils
   étaient révélés au fil des matchs, donc ils apparaissaient dans « Ta
   situation » sans qu'on sache ce qu'ils étaient. */
function ecranTirage(){
  setTimeout(lancerRoulette, 40);
  return `<div class="card">
    <div class="step">Création · étape 4 sur 4</div>
    <div class="big-ico">🎰</div>
    <h2>Ce qu'on ne t'a pas demandé</h2>
    <p class="narr">Un joueur ne choisit pas tout. Il y a ce que tu as depuis toujours,
      et ce qui te manquera toujours. On te le dit une fois, maintenant.</p>
    <div class="roul" id="rq"><span class="i">✨</span>
      <div><b id="rqn">—</b><span class="sub" id="rqd">Ta qualité</span></div></div>
    <div class="roul bad" id="rf"><span class="i">⚠️</span>
      <div><b id="rfn">—</b><span class="sub" id="rfd">Ton défaut</span></div></div>
    <p class="sub" id="rtxt" style="opacity:0">Quinze points en plus sur un axe, quinze en moins sur
      un autre, dans tes chiffres dès le premier match. Ça ne bougera plus : c'est ce que tu es.</p>
    <div class="btn-row" id="rbtn" style="opacity:0;pointer-events:none">
      <button class="btn" onclick="finirTirage()">Continuer</button></div>
  </div>`;
}
function lancerRoulette(){
  const q = QUALITES.find(x => x.id === S.moi.qual.id), f = DEFAUTS.find(x => x.id === S.moi.def.id);
  const poser = (id, it, cb) => {
    const n = document.getElementById(id + 'n'), d = document.getElementById(id + 'd');
    if (n){ n.textContent = it.nom; d.textContent = `${motAxe(it.axe)} — ${it.dit}`; }
    const box = document.getElementById(id); if (box) box.classList.add('pose');
    if (cb) cb();
  };
  const fini = () => ['rtxt', 'rbtn'].forEach(id => { const e = document.getElementById(id);
    if (e){ e.style.transition = 'opacity .5s'; e.style.opacity = '1'; e.style.pointerEvents = 'auto'; } });
  // on respecte ceux qui ne veulent pas d'animation
  const calme = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calme){ poser('rq', q); poser('rf', f); return fini(); }
  const tourner = (id, liste, cible, duree, cb) => {
    const n = document.getElementById(id + 'n'); if (!n) return cb();
    const t0 = Date.now();
    const tic = () => {
      const t = Date.now() - t0;
      if (t >= duree) return poser(id, cible, cb);
      n.textContent = liste[Math.floor(Math.random() * liste.length)].nom;
      // ça ralentit en arrivant : c'est ce qui fait la roulette
      setTimeout(tic, 55 + 240 * Math.pow(t / duree, 3));
    };
    tic();
  };
  tourner('rq', QUALITES, q, 1500, () => tourner('rf', DEFAUTS, f, 1500, fini));
}
function finirTirage(){ lancerDebut('semaine'); }

/* ---------------- bandeau ---------------- */
const LIEN_NOM = { coach:"Le coach", vestiaire:"Le vestiaire", club:"Le club", supporters:"Le stade",
  agent:"Ton agent", selection:"La sélection", proches:"Les tiens" };
/* LES CASES RÉELLEMENT AFFICHÉES. « Le vestiaire » n'en est plus une : c'est, au
   mot près, **la moyenne des trois ententes de ligne**, déjà lisibles dans « Ta
   ligne » et dans l'effectif — et il ne pèse que −0,43 à +0,77 sur la force de
   l'équipe quand l'avantage du terrain en vaut 2,40. Une case qui redit une
   moyenne et ne décide de rien n'a pas sa place. Le moteur, lui, garde
   `vestiaire()` : deux familles d'arrêts s'y accrochent. */
/* LA SÉLECTION ENTRE DANS LES CASES (29/09/2026) : elle existait à 0 dans l'état
   et n'était lue nulle part — la seule jauge du jeu qui n'a jamais rien fait.
   Elle ne s'affiche qu'une fois qu'on t'a regardé : une case qui dit « rien »
   pendant six saisons est du bruit. */
const LIENS_VUS = ['coach', 'club', 'supporters', 'agent'];
function liensVus(){
  return (S.liens.selection || 0) >= 20 ? LIENS_VUS.concat('selection') : LIENS_VUS;
}
const LIEN_ICO = { coach:"🎽", vestiaire:"✊", club:"🏟️", supporters:"📣", agent:"🤝", selection:"🇫🇷",
  fraicheur:"🫁", blessure:"🩼", suspension:"🟥",
  def:"🛡️", mil:"🧭", att:"🎯", reserve:"🧱",
  /* Chaque axe porte l'icône de la séance qui le nourrit — la règle du 27/09/2026,
     pour qu'on n'ait jamais à deviner ce qu'une icône représente. Le corps prend
     celle de « Ton corps » dans la fiche. */
  tech:"⚽", phys:"💪", ment:"🧠", spec:"🎯", corps:"💪",
  /* `mental` et `promesse` tombaient sur la puce par défaut depuis le début. */
  mental:"🧠", promesse:"🤞", gens:"🧑‍🤝‍🧑" };

function topHTML(){
  // hors saison, la journée et le classement sont ceux de l'année d'avant : on ne
  // les affiche pas, on dit où on en est vraiment
  const hors = { ete:"L'été", offres:'Les offres', mercato:'Mercato', vie:'Ta vie', carriere:'La fin', bilan:'Le bilan' }[S.ecran];
  return hautHTML({ titre: nomCourt(S.club.nom), sous: hors ? `${S.moi.age} ans` : placeHTML(maPlace()),
    droite: hors ? `${hors} ${S.annee}` : `J${Math.min(S.journee + 1, JOURNEES)}` });
}
/* La place au classement, avec ce qu'elle a fait depuis la journée d'avant. */
function placeHTML(p){
  const cle = `${S.annee}-${classementTrie().reduce((n, e) => n + e.j, 0)}`, a = S.placeVu;
  if (!a || a.cle !== cle) S.placeVu = { cle, p, avant: a && a.cle.split('-')[0] === String(S.annee) ? a.p : null };
  const d = S.placeVu.avant == null ? 0 : S.placeVu.avant - p;
  return `${rangOrd(p)}${d ? ` <i class="${d > 0 ? 'up' : 'dn'}" style="font-style:normal">${d > 0 ? '▲' : '▼'}${Math.abs(d)}</i>` : ''}`;
}
function maPlace(){ return classementTrie().findIndex(x => x.nom === S.club.nom) + 1; }

/* ====================== SIGNALER UN PROBLÈME ======================
   Le propriétaire, 01/10/2026 : « ça serait bien un bouton pour signaler les
   problèmes comme ça ça t'envoie le screen avec le prompt de correction ».
   Le jeu est statique — pas de serveur à qui envoyer quoi que ce soit — donc le
   bouton **fabrique le message** et le passe à son téléphone (`navigator.share`)
   ou au presse-papiers. Il n'y a pas de capture d'image sans ajouter une
   bibliothèque extérieure à un jeu qui n'en a aucune ; à la place le rapport
   emporte **le texte réellement affiché**, qui est ce qui me sert vraiment :
   c'est avec ça qu'on a trouvé les 578 incohérences de minutes.
   Rien n'est sauvegardé : `RAP` vit le temps de la fenêtre. */
let RAP = null;

/* ====================== L'AIDE DE CET ÉCRAN ======================
   Le propriétaire, 24/12/2026 : « il y a de plus en plus d'explications dans
   l'affichage du jeu, et ça prend de plus en plus de place », puis : « chaque
   explication doit rester dans la page où elle était posée… il faut un bouton aide
   quand tu es dans la page Mercato, adapté au Mercato ». Donc pas d'aide générale :
   un **?** à côté du ⚠, seulement sur les écrans qui en ont une, et qui ne dit que
   ce qui concerne cet écran. Ce que la page affichait pour expliquer (une légende, une
   règle) vit ici ; ce qui décrit l'état du moment reste sur la page. */
function aideEffectif(){
  const c = S.mode === 'coach';
  return { t:"L'effectif", l:[
    "Une case par joueur. À droite, ce que tu as choisi de trier : sa moyenne au départ, ou ses buts, ses minutes, son âge" + (c ? ", sa valeur." : "."),
    ...(c ? ["Entouré en vert : le onze prévu pour le prochain match. Change l'idée (Plus fort, En forme, Tourner) et le vert se déplace."] : []),
    `Touche un joueur pour voir le reste : sa forme${c ? ', ses jambes, sa qualité, où il va (📈 ➡️ 📉), son contrat, sa valeur et son salaire' : ''}, et sa saison (⚽ buts · 👟 passes décisives · 🟨 🟥 cartons · minutes ; pour un gardien, ses arrêts et ses buts encaissés, 🥅 quand tu tries par buts).`,
    "La jauge à côté d'une ligne, c'est son entente. Touche le nom de la ligne pour la lire.",
    `À côté d'un nom : 🩼 blessé · 🟥 suspendu${c ? ' · 🪫 il enchaîne les matchs · 😤 il t\'en veut · 📄 son contrat finit en juin · 🏁 il arrête en juin · 📝 pas inscrit pour l\'Europe · 🏡 rentré chez lui quelques jours' : ' · 😤 il en veut au coach'}.`,
    "En gris clair : la saison passée, tant qu'il n'a pas rejoué. Une deuxième pression sur un tri renverse le sens."] };
}
/* Les onglets du bas et les cases à toucher : la même chose sur tous les écrans de semaine. */
function aideLire(o = []){
  return { t:"Lire l'écran", l:[
    "Touche une puce ou une case pour lire ce qu'elle dit. ▲ ▼ : mieux ou moins bien que la semaine dernière.",
    "Une jauge pleine, c'est bien. Orange, à surveiller ; rouge, ça se paie.",
    ...o,
    "En bas, les onglets : l'adversaire et le classement autour de lui, l'effectif, ta situation. Sur une tablette couchée, ils restent ouverts à droite."] };
}
/* Un arrêt n'a qu'une règle, et c'est celle de tout le jeu. */
function aideChoix(o = []){
  return { t:"Les choix", l:["Pastille bleue : ce que ça t'apporte. Pastille orange : ce que ça change dans ta vie. Pastille rouge : ce que ça coûte, et à qui.",
    "Une phrase dans une bulle : c'est quelqu'un qui te parle.",
    "Certains choix reviennent plus tard : dans quelques matchs, à la fin de la saison, ou des années après.", ...o] };
}
function aideNotes(){
  return { t:"D'où vient une note", l:[
    "On part de 5, puis on ajoute ce que le joueur a fait. Touche une note pour lire l'addition. Le calcul est le même pour tout le monde.",
    "Un but se partage entre le buteur et le passeur. Il vaut plus quand il change le match, et le passeur en prend davantage quand il n'y avait plus qu'à la pousser. Même facile, un but rapporte toujours au moins 0,8 et une passe décisive 0,45.",
    "Le même geste ne vaut pas pareil partout. Un défenseur gagne ses points sur ses duels et ses interceptions ; ses passes vers l'avant, plus faciles, rapportent peu. Pour un milieu, elles comptent vraiment.",
    "Les occasions, les arrêts et les occasions empêchées sont celles du match : c'est elles qui ont fait le score. Un but encaissé a un ou deux responsables.",
    S.mode === 'coach'
      ? "Le niveau d'un joueur et sa forme décident de ce qu'il réussit. Des jambes vides se voient après l'heure de jeu."
      : "Ton entraînement touche tes actions : le physique gagne les duels, la technique fait les passes, le poste lit le jeu, le mental évite les erreurs et tient quand ça tourne mal. La forme est ta réussite du moment, la fraîcheur ce qu'il te reste après l'heure de jeu.",
    "Un joueur entré en fin de match reste près de 5 : il n'a pas eu le temps. Le coach en tient compte, et la moyenne de la saison pèse les minutes.",
    "Près du 10, tout compte moitié moins."] };
}
function aideStyles(){
  return { t:"Les styles de jeu", l:[
    ...STYLES_JEU.map(k => `${STYLES_ADV[k].ico} ${maj1(STYLES_ADV[k].nom)} bat ${STYLE_BAT[k].map(x => STYLES_ADV[x].nom).join(' et ')}.`),
    "Le bon style vaut à peu près l'avantage du terrain. Une équipe bien plus forte gagne quand même le plus souvent, et un style mal maîtrisé ne donne presque rien."] };
}
function aidePastilles(){
  return { t:"Les notes du match", l:[
    "⚽ but · 👟 passe décisive · 🟨 🟥 cartons · 🩼 sorti blessé · 🧤 penalty arrêté · 🛡️ but sauvé · ❌ penalty manqué.",
    "Les minutes ne s'affichent que quand elles ne valent pas 90.",
    "« Avec la réserve » : ceux qui n'étaient pas dans le groupe ont joué avec la réserve. Leur note compte moins pour leur forme."] };
}
function aideEcran(){
  const e = S && S.ecran;
  if (!e) return null;
  if (e === 'semaine') return [
    aideLire(["Les points rouges : ce que la séance coûte à tes jambes samedi.",
      "🔥 Une grande rivalité compte double pour le stade et pour le club. ↩️ Ton ancien club ne t'a pas oublié."]),
    { t:"Le plan du coach", l:["📋 Il en a un pour chaque match, et il l'explique d'autant mieux qu'il te fait confiance : clair, flou, ou des bribes.",
      "Pendant le match, l'option 📋 le suit. Il est juste environ deux fois sur trois."] },
    { t:"Ceux qui t'entourent", l:["Leur icône est sur la séance qu'ils choisiraient, et leur raison dans la puce 🗣️. Chacun regarde autre chose, donc ils se contredisent.",
      "🧢 L'adjoint du club : ta place dans le onze. 💪 Ton préparateur : tes jambes. 🩹 Ton kiné : ce qui va casser. 🧠 Ton préparateur mental : ta tête. 🎥 Ton analyste : tes gestes. 🏡 Les tiens : eux.",
      "Ce qu'ils t'évitent ou t'apportent s'écrit après le match, et le bilan de la saison le compte."] },
    { t:"Ta situation", l:["« Ta place » ouvre toute la hiérarchie de ton poste, et ce qui te ferait monter.",
      "Le mental est une réserve : les coups durs la vident, surtout la séance mentale la remplit. Le physique ne rend pas de la fraîcheur, il la fait revenir plus vite.",
      "« Ta ligne » : ceux avec qui tu joues. Plus l'entente est bonne, plus elle sert ton poste."] },
    aideEurope(), aideStyles(), aideEffectif()];
  if (e === 'cstrat') return [aideStyles(), { t:"Les qualités des joueurs", l:[...QUALITES_JEU.map(q => `${q.ico} ${maj1(q.nom)} : fait pour ${q.styles.map(x => STYLES_ADV[x].nom).join(' et ')}.`), "Un joueur garde sa qualité toute sa carrière. Plus ton onze en compte qui vont à ton style, plus l'équipe est forte."] },
    { t:"Choisir", l:["🎥 : ton analyste compte, parmi les prochains adversaires, ceux que ce style de jeu gêne et ceux qu'il arrange. Le vrai chiffre est toujours dans sa fourchette ; meilleur il est, plus elle est serrée.", "✅ 🔧 : où vous en êtes dans ce style. 🧩 : combien de tes titulaires sont faits pour lui. Ça, tu le sais tout seul.", "Tu y reviens quatre fois par saison. Un style se maîtrise en le jouant : en changer, c'est repartir de plus bas."] }];
  if (e === 'csemaine' || e === 'csamedi') return [
    aideLire(["Sur le papier : le curseur est du côté du plus fort, nous à gauche, eux à droite. 👍 ou 👎 : votre style de jeu contre le leur.",
      "Les points rouges : ce que la séance coûte en jambes, de un à trois. Une semaine à deux matchs, préparer coûte encore plus.",
      "🔥 Une grande rivalité compte double pour le stade et le président. ⚔️ L'homme d'en face a pris ta place, ou il a été ton adjoint. ↩️ Ton ancien club. 💢 Un club que tu as laissé sans argent : il t'en veut dix ans, et son stade aussi."]),
    { t:"Ton onze", l:["Ton choix reste jusqu'à ce que tu le changes. 🔄 : qui entre et qui sort. Les noms affichés sont ceux qui joueront, sauf blessure.",
      "Le plus fort : le plus haut niveau, et rien d'autre. Le plus en forme : la jauge Forme. Tourner : la jauge Jambes, puis ceux qui attendent depuis trois matchs. À jauge égale, le meilleur joue.",
      "Les deux jauges sont dans l'effectif : trie par forme ou par jambes pour les comparer.",
      "⏳ : ceux qui attendent, et depuis combien de matchs. Un bon joueur qui ne commence jamais perd sa forme.",
      "🪫 : un joueur qui enchaîne les matchs. Il perd un peu de son niveau et se blesse plus. Un match sans jouer, une semaine de récupération ou la trêve le reposent.",
      "Une semaine à deux matchs, tu composes deux fois : mercredi d'abord, puis samedi une fois ce match joué."] },
    // le samedi d'une semaine à deux matchs, la séance est déjà choisie : on ne compose que le onze
    ...(e === 'csamedi' ? [] : [{ t:"Préparer un match", l:["Ça ne sert que pour ce match-là : la semaine d'après, il n'en reste rien.", "Contre leur manière de jouer, une seule des deux préparations est la bonne cette semaine. Personne ne te le dira à coup sûr : ton analyste 🎥 se trompe, et parfois il hésite (🎥?).", "L'une est plus risquée que l'autre : elle peut rapporter plus, ou se retourner contre vous. L'écran ne dit pas laquelle, à toi de le sentir.", "Bien préparer aide, sans jamais garantir le résultat. Le soir du match, l'écran dit ce que ça a donné.", "Une semaine à deux matchs, tu n'en prépares qu'un : mercredi ou samedi. L'autre se joue sans rien."] },
    { t:"Les chantiers", l:["Rien pour samedi, mais ils servent ensuite à tous les matchs. La barre se remplit à chaque séance ; pleine, le chantier est en place. 🔧 : les séances à faire d'affilée avant qu'il serve. Une fois en place (✅), un chantier paie à chaque match.",
      "Sans séance, il s'oublie : le nombre de semaines baisse d'une par semaine, celle-ci comprise. 🔁 : il va retomber, une séance le garde. Votre style tient un peu plus longtemps que le reste, parce que vous le jouez tous les samedis ; mais les adversaires finissent par le lire et les erreurs s'installent, donc il faut y revenir.",
      "Ce que chacun a donné, en place et sans lui, est compté dans Situation.",
      "Ton staff ne conseille plus un chantier en place, sauf la semaine où il va retomber.",
      ...CTRAVAUX.map(c => `${c.ico} ${c.nom} : ${c.quoi}.`),
      "Un nouveau, c'est une recrue de la saison, ou un joueur de vingt-deux ans ou moins hors de ton meilleur onze, tant qu'il n'a pas commencé dix matchs pour toi."] }]),
    aideEurope(),
    { t:"Le vestiaire", l:["🔥 Il peut prendre feu : deux joueurs pour une place, ceux qui ne jouent plus, un salaire qui sort, une série sans victoire, deux vedettes. Ça commence petit ; ce que tu fais au début décide si ça se propage.",
      "Tant que ça dure, les trois lignes s'éloignent chaque semaine. La cohésion en place le rend deux fois plus rare. 🧯 : c'est fini."] },
    { t:"Ton staff", l:["Chacun conseille d'après ce qu'il regarde. Son icône est sur le choix qu'il ferait, sa raison dans la puce 🗣️.",
      "🎥 L'analyste : la préparation qui gênera le plus l'adversaire. Il ne conseille jamais de chantier. Une semaine à deux matchs, il a un avis pour chacun : passe de Mercredi à Samedi pour le voir. 🎥? : il hésite, c'est à pile ou face.",
      "🧢 L'adjoint : ton onze, et le chantier qui fera le plus progresser l'équipe. Pendant le match, il te souffle un avis, et tes choix passent mieux.",
      "💪 Le préparateur : ce qui fatigue le moins, ou quand souffler. Il fait récupérer tout le monde plus vite.",
      "🩹 Le kiné : qui risque de casser. Avec lui, moins de blessés, et de retour plus tôt.",
      "Plus il a d'étoiles, plus il voit juste, jamais plus de huit fois sur dix ; sept pour l'analyste."] },
    { t:"Les jambes", l:["Elles reviennent d'autant plus vite qu'elles sont vides : travailler toutes les semaines laisse un groupe émoussé, pas vidé. Préparer sans arrêt, ou enchaîner les mercredis, peut le vider.",
      "Dès que la jauge est orange, chaque cran se paie samedi."] },
    { t:"Ta parole", l:["Un joueur à qui tu as promis de jouer entre tout seul dans ton onze de samedi, à la place de celui que l'écran nomme. Tu peux dire « pas samedi », tant qu'il reste assez de matchs.",
      "Seul le championnat compte, et un match où il est blessé ou suspendu ne compte pas.",
      "Tenue, il prolonge et le vestiaire te croit plus. Trahie, il s'en va en juin et le prochain demandera davantage."] },
    aideStyles(),
    aideEffectif()];
  if (e === 'arret') return [aideChoix(["Une promesse est jugée sur tes matchs suivants."])];
  if (e === 'carret') return [aideChoix(["Une parole donnée à un joueur se suit sur l'écran de la semaine, match après match."]), aideEffectif()];
  if (e === 'bilan') return [{ t:"Le bilan", l:["Touche une puce : ✅ ce que tu as gagné, ⚠️ ce que ça t'a coûté, 🎯 ton ambition (✅ tenue, ➖ presque, ❌ ratée), 📊 ce que tu as fait sur le terrain."] }, aideRecords(), aideEffectif()];
  if (e === 'cbilan') return [{ t:"Le bilan", l:["Touche une puce : 🏛️ ce que pense le président, 🎯 ton ambition (✅ tenue, ➖ presque, ❌ ratée), 👋 ceux qui partent en juin.",
      "💼 L'argent de l'an prochain suit tes objectifs. Le championnat décide de la masse salariale ; le championnat, la coupe et l'Europe décident du budget de transferts. Une moitié tenue, une moitié ratée : l'un monte, l'autre baisse."] }, aideGendarme(), aideRecords(), aideEffectif()];
  if (e === 'cgendarme') return [aideGendarme()];
  if (e === 'moment') return [{ t:"Les faits de match", l:[
    "📋 Suivre le plan du coach : il aime, et ça passe mieux quand le plan est clair et juste.",
    "⭐ Pour toi : le stade et ton agent aiment. Le coach, beaucoup moins, surtout si tu rates.",
    "✨ Un geste que tu as appris. Il réussit plus souvent que le reste, et quelqu'un le paie : l'écran dit qui.",
    "⚔️ En face : contre un joueur au-dessus des autres, l'option la plus osée passe moins souvent. Contre un plus faible, elle passe mieux.",
    "Quand c'est chaud, ton mental compte. Tes axes et le hasard tranchent, et tu ne sauras jamais si l'autre option aurait marché."] }];
  if (e === 'mitemps') return [{ t:"La mi-temps", l:["Tu décides comment tu joues les quarante-cinq minutes qui restent. Suivre la consigne ne plaît au coach que si son plan était le bon."] }, aideChoix()];
  if (e === 'cmoment') return [{ t:"Pendant le match", l:[
    "🔎 En face : leur façon de jouer rend une option meilleure que l'autre. Ce n'est pas la même d'un club à l'autre.",
    "✨ Une option de plus vient d'un chantier que tu as mené jusqu'au bout.",
    "Un bon adjoint fait passer tes choix plus souvent.",
    "Le même choix n'a pas le même prix dans un petit club et dans un grand."] }, aideChoix()];
  if (e === 'cconsigne') return [{ t:"Changer le match", l:["Le score ne bouge pas. Ce que tu choisis change la suite : plus de buts des deux côtés si tu ouvres, moins si tu fermes.",
    "🧢 Ce que ferait ton adjoint. Il ne regarde que le résultat, pas ceux qui attendent leur tour.",
    "Un changement est un vrai changement : l'écran nomme qui entre, qui sort, et pourquoi."] }];
  if (e === 'resultat' || e === 'cresultat') return [...(e === 'cresultat' ? [{ t:"Sous le score", l:["Ce que ton travail a donné ce soir : ta préparation (🎯), un but sur un corner ou un coup franc que vous avez travaillé (🚩), ton terrain quand ses lignes ont compté (📏), un but de fin de match dû à la condition (🏃), et le vestiaire si tu as dû t'en occuper (🔥 ou 🧯)."] }] : []), { t:"La ligne du match", l:["Vos moments au-dessus, les leurs en dessous. Touche-en un pour le lire.",
    "Un point doré plein : un choix qui a marché. Un point vide : un choix raté."] }, aideNotes(), aidePastilles()];
  if (e === 'offres') return [{ t:"Les offres", l:[
    "Elles arrivent une à la fois. Refuser la fait disparaître : la suivante peut être pire, ou ne pas venir. L'onglet ✍️ est ce que ton club propose pour que tu restes.",
    "Négocier : une seule tentative par offre. Un autre club peut raccrocher ; le tien refuse, et s'en souvient.",
    "🤝 ou ❤️ en tête : l'offre que ton agent est allé chercher, là où tu lui as dit de chercher pendant la saison. Les autres arrivent comme d'habitude."] }];
  if (e === 'hiver') return [{ t:"Janvier", l:["Chaque hiver, à partir de janvier 2000 : avant, on ne changeait pas de club en cours de saison.",
    "Ton club peut prendre quelqu'un à ton poste, ou laisser partir celui qui était devant toi. Ça compte dès samedi.",
    "Trouve-moi un club : plus d'appels. Meilleur est ton agent, moins ça se sait. Écoute : seulement ceux qui viennent d'eux-mêmes."] },
    { t:"Partir ou rester", l:["Là-bas, tout est à refaire : le coach, le vestiaire, le stade. Et tu ne joueras plus l'Europe cette saison : on ne la joue pas pour deux clubs.",
    "« Sur le papier » : c'est un championnat que tu ne connais pas encore, ta place est une estimation.",
    "En parler à ton coach peut te faire jouer plus, s'il tient à toi. Ton club, lui, n'aime pas ça."] }, aideStyles()];
  if (e === 'cappel') return [{ t:"Un club appelle en pleine saison", l:["Accepter, c'est prendre leur banc tout de suite, à la place où ils en sont, avec leurs objectifs et leur effectif.",
    "Refuser ne coûte rien. Partir quand tu as déjà un club se paie dans la presse."] }];
  if (e === 'journal') return [{ t:"Le journal", l:[
    "Une saison par bloc, la dernière en haut. Touche une saison pour l'ouvrir.",
    "Les boutons du haut choisissent ce que tu cherches, dans toutes les saisons à la fois. « Tout » ajoute aussi tes séances.",
    "Dans une saison, le plus récent est en haut."] }];
  if (e === 'cmercato' && typeof cAideMercato === 'function') return cAideMercato();
  if (e === 'coffres') return [
    { t:"Les offres", l:["Sous contrat, tu passes d'un club à l'autre par les onglets ; ✍️ est le tien. Libre, elles arrivent une à la fois : refuser la fait disparaître.",
      "Négocier : une seule tentative par offre.",
      "Un contrat dure un à trois ans. Partir avant la fin, c'est être racheté ; être viré avant la fin, c'est toucher une indemnité.",
      "🤝 ou ❤️ : l'offre que ton agent est allé chercher, là où tu lui as dit de chercher pendant la saison.",
      "🗞️ Ton nom est sali : tu as laissé un club dans le rouge. Pendant trois ans, moins de clubs appellent et les grands hésitent. 💢 Ce club-là n'appelle plus. Sa dette, elle, reste chez lui."] },
    { t:"Les moyens d'un club", l:[
    "Pour recruter : l'argent qu'il te donnerait cet été, avec le président et la direction que tu trouverais en arrivant.",
    "Salaires libres : ce qui reste sous le plafond qu'on te fixerait. En arrivant dans un club, il n'y a souvent rien : pour recruter, il faudra vendre.",
    "Staff : ce que l'enveloppe permet pour ton adjoint, ton analyste, ton préparateur, ton kiné et ton recruteur.",
    "Ce sont les chiffres d'avant le marché d'été, qui peut les déplacer un peu. « Environ » : un club étranger que tu ne connais pas encore."] }];
  if (e === 'treve' || e === 'vie') return [{ t:"La boutique", l:["Elle ouvre à la trêve d'hiver et en juin. La moitié de ton salaire tombe à la trêve, l'autre en juin.",
    "Pour six mois : dix-sept journées, quel que soit le moment où tu l'achètes.",
    "Tes gens : le prix affiché est leur salaire d'un an. Tu les paies jusqu'en juin en les prenant, puis chaque mois de juin. Chacun peut gagner une étoile par an, et tu ne paies que la différence.",
    "Tu peux aussi le faire pendant la saison, dans « Situation », case Ton staff. Si l'argent manque en juin, ils perdent des étoiles avant de partir.",
    "Ce qui restera après : tu ne le paies qu'une fois, et ça compte à la fin de ta carrière."] }, aideGens()];
  if (e === 'cprepa') return [{ t:"Ton staff", l:[
    "Il est payé par le club, sur une enveloppe qui suit tes résultats, comme la masse salariale.",
    "Les cinq postes sont toujours occupés. Ce que l'argent change, c'est la qualité, de ★ à ★★★★★. Ceux qui sont là restent si tu ne dis rien.",
    "Quelqu'un monte d'un cran par été. Pour aller plus vite, il faut prendre quelqu'un d'autre, et celui qui était là s'en va.",
    "Tu peux faire relever l'enveloppe de 30 % en négociant ton contrat."] }, aideGens()];
  if (e === 'cvie' || e === 'ctreve') return [{ t:"La boutique", l:[
    "Elle ouvre à la trêve d'hiver et en juin. La moitié de ton salaire tombe à la trêve, l'autre en juin.",
    "Ton adjoint, ton analyste, ton préparateur, ton kiné et ton recruteur sont payés par le club : tu les choisis à la préparation de l'été.",
    "Pour six mois : dix-sept journées, quel que soit le moment où tu l'achètes. Tes gens à toi : chaque année. Ce qui restera après : une seule fois."] }, aideGens()];
  return null;
}
function aideRecords(){
  return { t:"Le livre des records", l:["Il est commun à toutes tes parties, celles en cours et les anciennes. Effacer une partie n'efface pas ses records.",
    "Un record se juge à la fin de la saison. Les montants sont comparés à la valeur de leur époque."] };
}
function boutonAide(){
  return aideEcran() ? `<button class="rap" onclick="ouvrirAide()" title="Aide de cet écran">?</button> ` : '';
}
function ouvrirAide(){
  const a = aideEcran(); if (!a) return;
  fermerAide();
  const f = document.createElement('div');
  f.className = 'modal'; f.id = 'modalAide';
  f.onclick = ev => { if (ev.target === f) fermerAide(); };
  f.innerHTML = `<div class="card no-sticky"><h2>Aide</h2>
    ${/* un titre par sujet, on touche celui qu'on cherche ; un seul ouvert à la fois */''
      }${a.map((s, i) => `<details class="fold" name="aide"${i ? '' : ' open'}><summary>${esc(s.t)}</summary>${s.l.map(x => `<p class="narr" style="margin:0 0 7px">${esc(x)}</p>`).join('')}</details>`).join('')}
    <div class="btn-row"><button class="btn" onclick="fermerAide()">Fermer</button></div></div>`;
  document.body.appendChild(f);
}
function fermerAide(){ const f = document.getElementById('modalAide'); if (f) f.remove(); }
function ouvrirRapport(){
  /* On capture AVANT d'ouvrir la fenêtre : c'est l'écran sur lequel il était qui
     pose problème, pas celui du rapport. */
  const el = app();
  /* Un écran de semaine déplié fait trois mille caractères : on garde le haut, qui
     est là où est presque toujours le problème, et on dit qu'on a coupé. */
  const brut = el ? (el.innerText || '').trim() : '';
  RAP = { vu: brut.length > 1400 ? brut.slice(0, 1400) + "\n[… écran coupé ici]" : brut, note:'' };
  const f = document.createElement('div');
  f.className = 'modal'; f.id = 'modalRap';
  f.innerHTML = `<div class="card no-sticky">
    <h2>Signaler un problème</h2>
    <p class="sub">Ce que tu écris part avec l'écran que tu avais sous les yeux et l'état exact
      de la partie. Rien n'est envoyé tout seul : tu choisis où ça va.</p>
    <textarea id="rapNote" class="txt rapNote" rows="3"
      placeholder="Qu'est-ce qui cloche ? (une phrase suffit)"></textarea>
    <div class="btn-row">
      <button class="btn" onclick="envoyerRapport()">Copier (avec la sauvegarde, ${rapPoids()})</button>
      <button class="btn ghost" onclick="fermerRapport()">Annuler</button>
    </div>
    <p class="sub" id="rapEtat"></p>
    <details class="fold" style="margin-top:12px"><summary>Ce qui part avec</summary>
      <pre class="rapVu" id="rapApercu">${esc(rapportTexte(''))}</pre>
      <p class="sub">Ton message part en tête, puis ceci, puis <b>la sauvegarde entière</b>
        (${rapPoids()}) : elle porte toute la carrière et permet de rejouer la scène exacte.</p>
      <div class="btn-row"><button class="btn ghost" onclick="envoyerRapport(true)">Copier le rapport seul</button></div>
    </details>
  </div>`;
  // un clic à côté de la fiche ferme, comme partout ailleurs sur un téléphone
  f.addEventListener('click', e => { if (e.target === f) fermerRapport(); });
  document.body.appendChild(f);
  const t = document.getElementById('rapNote'); if (t) t.focus();
}
function fermerRapport(){
  const f = document.getElementById('modalRap'); if (f) f.remove();
  RAP = null;
}
function rapPoids(){
  try { const s = localStorage.getItem(CLE) || ''; return Math.round(s.length / 1024) + ' Ko'; }
  catch(e){ return '?' }
}
/* LA SAUVEGARDE PART PAR DÉFAUT (le propriétaire, 13/10/2026, en apprenant que le
   rapport n'emportait que dix lignes de journal : « c'est possible de changer
   ça ? »). Elle était derrière un deuxième bouton, lui-même replié dans « Ce qui
   part avec » : le rapport ordinaire laissait donc la carrière entière sur son
   téléphone, et c'est elle qui sert à rejouer une scène. Elle est maintenant dans
   le bouton principal, et le rapport *sans* elle est devenu l'option.
   Et l'ordre des trois chemins s'inverse : le presse-papiers passe devant le
   partage, parce qu'un partage de soixante kilo-octets peut être tronqué par la
   cible **sans le dire**, alors que le presse-papiers les tient ou refuse net. */
function rapportComplet(note){
  let s = ''; try { s = localStorage.getItem(CLE) || ''; } catch(e){}
  return rapportTexte(note) + (s ? "\n\n— LA SAUVEGARDE —\n" + s : '');
}
async function envoyerRapport(seul){
  const t = document.getElementById('rapNote');
  const note = t ? t.value : '';
  const txt = seul ? rapportTexte(note) : rapportComplet(note);
  const dit = m => { const e = document.getElementById('rapEtat'); if (e) e.textContent = m; };
  const ok = seul ? "Copié, sans la sauvegarde." : "Copié, avec la sauvegarde. Colle-le dans la conversation.";
  try { await navigator.clipboard.writeText(txt); dit(ok); return; }
  catch(e){ /* refusé — fréquent sur un téléphone : on tente le partage */ }
  try {
    if (navigator.share){ await navigator.share({ title:"Absolut Coach — un problème", text: txt }); dit("Envoyé."); return; }
  } catch(e){ /* partage annulé */ }
  /* Dernier recours : on le met à l'écran, sélectionné, et il copie à la main. */
  const a = document.getElementById('rapApercu');
  if (a){ a.textContent = txt; const r = document.createRange(); r.selectNodeContents(a);
    const s = getSelection(); s.removeAllRanges(); s.addRange(r);
    const d = a.closest('details'); if (d) d.open = true; }
  dit("Impossible de copier tout seul : le texte est sélectionné ci-dessous.");
}
/* Le rapport lui-même. Les chiffres sont permis ici : ce n'est pas le jeu, c'est
   l'outil qui sert à le réparer — la même exception que `labo.html`. */
function rapportTexte(note){
  const l = [];
  const d = new Date();
  const h = n => String(n).padStart(2, '0');
  l.push("PROBLÈME — ABSOLUT COACH 2");
  l.push(note ? "\n« " + note.trim() + " »" : "\n(rien d'écrit)");
  l.push("\n— OÙ —");
  l.push(`écran ${S ? S.ecran : 'création'} · mode ${S ? S.mode : '—'} · sauvegarde v${S ? S.v || VERSION : VERSION}`
    + ` · ${d.getFullYear()}-${h(d.getMonth() + 1)}-${h(d.getDate())} ${h(d.getHours())}:${h(d.getMinutes())}`);
  if (S) l.push(`${S.annee}-${S.annee + 1} · ${S.journee + 1}ᵉ journée sur ${JOURNEES} · ${S.club.nom}`
    + ` (force ${Math.round(S.club.force)}, ${abrDivision()})`);
  const det = S ? rapportDetail() : [];
  if (det.length){ l.push("\n— LE DÉTAIL —"); det.forEach(x => l.push(x)); }
  if (S) { l.push("\n— TOI —"); rapportToi().forEach(x => l.push(x)); }
  if (RAP && RAP.vu){ l.push("\n— CE QUI ÉTAIT À L'ÉCRAN —"); l.push(RAP.vu); }
  if (S && S.journal && S.journal.length){
    const n = Math.min(30, S.journal.length);
    l.push(`\n— LE JOURNAL : LES ${n} DERNIÈRES LIGNES SUR ${S.journal.length} —`);
    S.journal.slice(-n).forEach(j => l.push(`· ${j.txt || ''}`));
    if (S.journal.length > n) l.push("(le journal entier est dans la sauvegarde, à la fin)");
  }
  return l.join('\n');
}
function rapportToi(){
  const l = [];
  if (S.mode === 'coach'){
    l.push(`Entraîneur·euse, ${S.moi.age} ans · objectif ${S.objectif}ᵉ`);
    l.push(`axes : ${CAXES.map(a => `${a} ${Math.round(S.moi.base[a])}`).join(' · ')}`);
    l.push(`groupe : jambes ${Math.round(S.grp.fr)} · plan ${(S.grp.plan || 0).toFixed(1)} · condition ${cCondition().toFixed(1)}`
      + ` · chantiers ${Object.entries(cCh()).map(([k, v]) => k + ' ' + Math.round(v)).join(', ')}`
      + (S.prepSem ? ` · adversaire ${S.prepSem.style} (entraîneur ${S.prepSem.coach || '?'}), bonne ${S.prepSem.bonne}, staff ${S.prepSem.hint}` : '')
      + (S.prep ? ` · préparé ${S.prep.k} (${S.prep.bon ? 'bon' : 'faux'}${S.prep.pari ? ', pari' : ''})` : ''));
    l.push(`liens : ${CLIENS_VUS.map(k => `${k} ${Math.round(S.liens[k])}`).join(' · ')}`);
  } else {
    l.push(`${S.moi.posteNom}, ${S.moi.age} ans · fraîcheur ${Math.round(S.etats.fraicheur)} %`
      + ` · blessure ${S.etats.blessure} · suspension ${S.etats.suspension} · corps ${Math.round(S.etats.corps)}`);
    l.push(`axes : ${AXES.map(a => `${a} ${Math.round(S.moi.base[a])}${S.moi.boost[a] > .2 ? `(+${S.moi.boost[a].toFixed(1)})` : ''}`).join(' · ')}`
      + ` · pic ment ${Math.round(S.moi.pic.ment)} · plafonds ${AXES.map(a => Math.round(S.moi.plafond[a])).join('/')}`);
    l.push(`liens : ${Object.entries(S.liens).map(([k, v]) => `${k} ${Math.round(v)}`).join(' · ')}`);
    l.push(`lignes : ${LIGNES.map(k => `${k} ${Math.round(S.lignes[k])}`).join(' · ')}`);
  }
  return l;
}
/* Ce qu'il faut savoir de l'écran en cours — c'est la partie qui m'évite de
   deviner, et elle est écrite écran par écran parce qu'un fait de match et une
   offre de contrat n'ont rien à me dire de commun. */
function rapportDetail(){
  const l = [], m = S.match || S.dernier;
  /* Un fait d'entraîneur·euse n'a pas la forme d'un fait de joueur·euse : son texte
     est une fonction du contexte, déjà résolue dans `f.dit`, et il porte un titre. */
  const faitDit = f => {
    if (!f) return;
    const txt = f.q || f.dit || (typeof f.texte === 'string' ? f.texte : '');
    l.push(`fait : ${f.id}${f.titre ? ' — ' + f.titre : ''} · ${f.min}ᵉ minute`
      + `${f.axe ? ' · axe ' + f.axe : ''}${f.chaud ? ' · CHAUD' : ''}`);
    if (txt) l.push(`  « ${txt} »`);
    (f.opts || []).forEach((o, i) => l.push(`  [${i}] « ${o.l} »${o.p != null ? ` (p ${o.p})` : ''}`));
    if (f.choix) l.push(`  choisi : « ${f.choix} » → ${f.reussi ? 'réussi' : 'raté'} : « ${f.txt} »`);
  };
  const matchDit = () => {
    if (!m) return;
    if (m.jeuN) l.push(`  styles : nous ${m.jeuN.s} ${Math.round(m.jeuN.m)} · eux ${m.jeuE.s} ${Math.round(m.jeuE.m)} · occasions ${m.nbOcc ? m.nbOcc.n + '-' + m.nbOcc.e : '?'}`);
    l.push(`match : ${m.comp ? m.comp + ' tour ' + m.tour : 'championnat'}`
      + ` · ${m.adv && m.adv.nom ? m.adv.nom : m.adv} · ${m.bn}-${m.be}`
      + `${m.prolong ? ' a.p.' : ''}${m.tab ? ' t.a.b.' : ''}`);
    if (S.mode !== 'coach') l.push(`  toi : ${m.statut} · entré ${m.entree || 0}ᵉ · ${m.minutes} minutes`
      + `${m.sorti ? ` · sorti ${m.sorti}ᵉ` : ''}${m.note != null ? ` · note ${m.note}` : ''}`
      + ` · ${m.buts || 0} but(s), ${m.passes || 0} passe(s)`);
    if (m.chg && m.chg.length) l.push(`  changements : ${m.chg.map(c =>
      `${c.min}' ${c.sortant ? c.sortant.nom : '?'}>${c.entrant ? c.entrant.nom : '?'}`).join(' · ')}`);
    if (m.evs && m.evs.length) l.push(`  film : ${m.evs.map(e =>
      `${e.min}' ${e.type}${e.nous === false ? '(eux)' : ''}${e.qui ? ' ' + e.qui : ''}${e.moi ? ' [MOI]' : ''}`).join(' · ')}`);
    if (m.notes && m.notes.length) l.push(`  notes : ${m.notes.map(n =>
      `${n.nom} ${n.note}${n.min != null ? '/' + n.min + "'" : ''}`).join(' · ')}`);
    if (m.detail) l.push(`  ta note : 5 ${m.detail.map(([t, v]) => `${v > 0 ? '+' : ''}${v} ${t}`).join(' · ')}`);
  };
  if (S.ecran === 'debut' && S.debut && S.debut.vue){
    const v = S.debut.vue, s = dScene(v.id);
    l.push(`  la scène « ${v.id} » : ${s.titre(v.ctx)}`);
    s.opts(v.ctx).forEach(o => l.push(`    · ${o.l}`));
    if (v.fait) l.push(`  choisi : ${v.fait.l} → ${v.fait.suite}`);
  }
  else if (S.ecran === 'moment' || S.ecran === 'cmoment' || S.ecran === 'cconsigne' || S.ecran === 'mitemps'){
    faitDit(m && m.moments ? m.moments[S.momentIdx] : null);
    if (S.faitAnnexe) l.push("  (fait de mercredi : coupe ou Europe)");
    matchDit();
  }
  else if (S.ecran === 'resultat' || S.ecran === 'cresultat'){
    matchDit();
    (m && m.moments || []).forEach(faitDit);
    if (m && m.mvt && m.mvt.length) l.push(`  ce que ça change : ${m.mvt.map(x =>
      `${x.k || ''} ${x.up ? '↗' : '↘'} ${x.mot || ''}`).join(' · ')}`);
  }
  else if (S.ecran === 'arret' || S.ecran === 'carret'){
    const a = S.arret;
    if (a){
      l.push(`arrêt : ${a.id} — « ${a.titre} »`);
      l.push(`  « ${typeof a.texte === 'string' ? a.texte : (a.dit || '')} »`);
      (a.options || a.opts || []).forEach((o, i) => l.push(`  [${i}] « ${o.l} »`));
    }
  }
  else if (S.ecran === 'semaine' || S.ecran === 'csemaine' || S.ecran === 'csamedi'){
    const an = typeof matchAnnexe === 'function' ? matchAnnexe(S.journee) : null;
    l.push(`la semaine : ${an ? `un match de ${an.c} mercredi contre ${advMer(an).nom}` : 'pas de match en semaine'}`
      + `${S.eqJour ? ` · le coach t'a annoncé : ${S.eqJour.statut}` : ''}`);
    if (S.semaineArret) l.push(`  la semaine d'avant : « ${S.semaineArret.titre} » → « ${S.semaineArret.choix} »`);
  }
  else if (S.ecran === 'cappel' && S.appel){
    const a = S.appel;
    l.push(`appel : ${a.nom} · ${a.place}ᵉ · force ${a.force} · objectif ${a.objectif}ᵉ`
      + ` · coupe ${a.coupe ? `tour ${a.coupe.tour}, viser ${a.coupe.obj}` : 'sortis'}`
      + ` · salaire ${a.salaire} (le tien ${S.salaire}) · ${a.libre ? 'tu es libre' : 'sous contrat'}`);
  }
  else if (S.ecran === 'offres' || S.ecran === 'coffres'){
    const o = S.mode === 'coach' ? cOffreCourante() : offreCourante();
    /* `o.div` n'existe pas sur une offre d'entraîneur·euse (c'est `o.division`) : le
       rapport annonçait donc « D1 » quelle que soit la division. */
    if (o) l.push(`offre : ${o.nom} · force ${Math.round(o.force)} · D${o.div || o.division || 1}`
      + ` · ${o.ans} an(s) · salaire ${o.salaire} (le tien ${S.salaire})`
      + `${o.objectif ? ` · objectif ${o.objectif}ᵉ` : ''}`
      + `${o.promesse ? ` · promesse ${o.promesse}` : ''}${o.envie != null ? ` · envie ${o.envie}` : ''}`
      + ` · ${S.libre ? 'tu es libre' : 'ton club prolonge'}`);
    if (S.mode === 'coach') l.push(`  en attente : ${(S.offres || []).length - (S.offreIdx || 0) - 1}`
      + ` · cote ${Math.round(cCote())} · surperf ${Math.round(cSurperf() * 10) / 10}`
      + ` · appel ${Math.round(cAppel() * 100) / 100}`);
  }
  else if (S.ecran === 'bilan' || S.ecran === 'cbilan'){
    const b = S.bilan || {};
    l.push(`bilan : ${b.place || '?'}ᵉ · ${b.matchs || 0} matchs · note ${b.note == null ? '—' : b.note}`);
  }
  /* LES DEUX ÉCRANS DE L'INTERSAISON QUE LE RAPPORT NE SAVAIT PAS DÉCRIRE. Il n'y
     avait rien pour le mercato ni pour la vie, dans aucun des deux modes — or c'est
     exactement là qu'un chiffre d'argent peut mentir, et le rapport est l'outil avec
     lequel il me le dit. */
  else if (S.ecran === 'mercato' || S.ecran === 'cmercato'){
    const m = S.marche;
    if (S.mode === 'coach' && m){
      l.push(`mercato ${m.hiver ? "d'hiver" : "d'été"} : ${m.deck.length} dossiers · dossier ${(m.idx || 0) + 1}`
        + ` · budget ${m.budget} · masse ${Math.round(cMasse() * 1000) / 1000} / plafond ${Math.round(cPlafond() * 1000) / 1000}`
        + ` · effectif ${(S.equipe || []).length}`);
      const x = cCibleCourante();
      if (x) l.push(`  cible : ${x.nom} (${x.cle}) ${x.poste} ${x.age} ans · niv ${Math.round(x.niv)}`
        + ` · prix ${x.prix} · salaire ${x.sal}${x.faisable ? '' : ' · PAS FAISABLE'}`);
      const mq = x ? cManque(x) : null;
      if (arListe().length) l.push(`  ardoises : ${JSON.stringify(S.ardoises)}`);
      l.push(`  comptes : en trop ${rgExces()} · hérité ${rgEtat().herit} · aide ${rgEtat().aide} · passé ${JSON.stringify(rgEtat().hist)} · ${rgBan() || 'pas d\'interdiction'}`);
      if (mq) l.push(`  ce qui bloque : argent ${mq.argent} · masse ${mq.sal} · place ${mq.place ? 'oui' : 'non'}`);
      l.push(`  fenêtre : ${(m.in || []).length} arrivée(s), ${(m.out || []).length} départ(s)`);
    } else l.push(`mercato : ${(S.mercatoVu || []).length} mouvement(s) dans le monde`);
  }
  /* LA TRÊVE ET LA BOUTIQUE : c'est là qu'un prix peut mentir, donc le rapport les
     décrit au centime, comme il le fait du mercato. */
  else if (S.ecran === 'hiver'){
    const J = S.janvier || {}, m = J.club;
    l.push(`janvier : ${J.etape} · ${J.choix || 'rien choisi'}${J.su ? ' · su au club' : ''}${J.raison ? ` · « ${J.raison} »` : ''}`);
    if (m) l.push(`  au club : arrive ${m.arrive.nom} (${m.arrive.de || 'ailleurs'}), part ${m.part.nom} (${m.part.vers || 'ailleurs'})`);
    (J.offres || []).forEach((o, i) => l.push(`  ${i === J.idx ? '→' : ' '} ${o.nom} · force ${Math.round(o.force)} · ${o.pays || 'D' + o.div} · ${sous(o.salaire)} · ${o.devant} devant toi`));
  }
  else if (S.ecran === 'treve'){
    const t = S.treve || {};
    l.push(`trêve : ${t.fait ? t.fait.id : 'pas encore choisi'} · ${S.journee}e journée`
      + ` · fraîcheur ${Math.round(S.etats.fraicheur)} · corps ${Math.round(S.etats.corps)}`);
    l.push(`  compte ${S.argent} · salaire ${S.salaire} (max ${(S.vie || {}).salaireMax})`
      + ` · entretien ${(S.vie || {}).entretien || 0}`);
    l.push(`  staff : ${((S.vie || {}).achats || []).map(id => `${id} n${nivStaff(id)} ${pers(id).nom} lien ${Math.round(pers(id).lien)}`).join(', ') || 'rien'}`
      + ` · prix : ${BOUTIQUE.map(c => `${c.id} ${c.niv ? c.niv.map(x => x.prix).join('/') : coutAchat(c)}`).join(', ')}`);
    l.push(`  six mois : ${((S.vie || {}).petites || []).map(id => id + ' ' + restePetite(id)).join(', ') || 'rien'}`
      + ` · prix : ${PETITES.map(c => `${c.id} ${coutPetite(c)}`).join(', ')}`
      + ` · avance versée ${S.avance || 0}`);
    l.push(`  chantiers : ${((S.vie || {}).chantiers || []).map(x => x.id).join(', ') || 'rien'}`
      + ` · prix : ${CHANTIERS.map(c => `${c.id} ${coutChantier(c)}`).join(', ')}`);
  }
  else if (S.ecran === 'cgendarme'){ l.push(`comptes : ${JSON.stringify((S.regul || {}).dossier)}`); }
  else if (S.ecran === 'cprepa'){
    l.push(`préparation : ${S.prepa ? S.prepa.id : 'pas encore choisie'} · staff du club : ${cStaff().map(id => `${id} ${cNivStaff(id)}/5`).join(', ')}`
      + ` · enveloppe ${cEnveloppeStaff()} · engagé ${cMasseStaff()} · ${S.staffNote || ''}`);
  }
  else if (S.ecran === 'vie' || S.ecran === 'cvie' || S.ecran === 'ctreve'){
    const v = S.vie || {};
    const ch = S.mode === 'coach' ? CCHANTIERS : CHANTIERS;
    const dispo = S.mode === 'coach' ? cChantiersDispos() : chantiersDispos();
    l.push(`la vie : gagné ${v.gagne} cette saison${(v.primes || []).length ? ` (primes : ${v.primes.join(', ')})` : ''}`
      + ` · compte ${S.argent} · salaire ${S.salaire} (max ${v.salaireMax}) · proches ${Math.round(proches())}`);
    l.push(`  construit : ${(v.chantiers || []).map(x => x.id + (x.coule ? ' (coulé)' : '')).join(', ') || 'rien'}`);
    /* Les deux modes ont maintenant la même boutique, dans leurs mots : le rapport doit
       donc décrire les deux, sinon un prix qui ment ne me parviendrait jamais. */
    const bo = S.mode === 'coach' ? CBOUTIQUE : BOUTIQUE;
    const pt = S.mode === 'coach' ? CPETITES : PETITES;
    const cq = S.mode === 'coach' ? cCout : coutAchat;
    const pq = S.mode === 'coach' ? cCout : coutPetite;
    l.push(`  staff : ${(v.achats || []).join(', ') || 'rien'}`
      + ` · entretien ${v.entretien || 0} · prix : ${bo.map(c => `${c.id} ${cq(c)}`).join(', ')}`);
    l.push(`  six mois : ${(v.petites || []).map(id => id + ' ' + restePetite(id)).join(', ') || 'rien'}`
      + ` · prix : ${pt.map(c => `${c.id} ${pq(c)}`).join(', ')}`);
    if (S.ecran === 'ctreve') l.push(`  la trêve : avance ${S.avance || 0}`
      + ` · choisi ${(S.ctreve || {}).fait ? (S.ctreve.fait.id + ' → « ' + S.ctreve.suite + ' »') : 'rien encore'}`
      + ` · carnet ${S.bonusDossiers || 0} dossier(s) en plus`);
    l.push(`  possible : ${dispo.map(c => `${c.id} ${coutChantier(c)}`).join(', ') || 'rien'}`
      + ` · au catalogue : ${(ch || []).map(c => `${c.id} ${coutChantier(c)}`).join(', ')}`);
    if (v.fait) l.push(`  choisi : ${v.fait.id} → « ${v.suite} »`);
  }
  return l;
}


/* « Ta situation » en cases, pas en lignes. Le propriétaire, 27/09/2026 :
   « l'écran il est quand même très long… sur la page situation, si on a les bons
   icônes et mis dans la bonne forme, plutôt que tout faire par ligne, ça peut
   permettre de faire de la place. » Une case par chose, deux colonnes sur un
   téléphone, quatre sur un écran large : la fiche passe de quatorze lignes
   empilées à sept rangées.
   **Chaque icône est celle de la séance qui nourrit la chose** — ⚽ la technique,
   💪 le corps, 🧠 le mental, 🎯 ton poste — pour qu'on n'ait jamais à deviner. */
/* `pq` est la conséquence de la jauge, écrite sous la phrase : c'est la seule
   chose qu'on laisse passer en HTML ici, et elle est construite par le moteur, pas
   par une saisie. Tout le reste est échappé comme avant. */
let SIT_COLLECT = null;
function celSit(ico, nom, txt, cle, pq, o = {}){
  if (SIT_COLLECT) SIT_COLLECT.push({ ico, nom, txt, cle });
  const v = o.v == null ? null : clamp(o.v, 0, 100), ton = o.ton || (v == null ? '' : v >= 55 ? 'ok' : v >= 35 ? 'moy' : 'mal');
  return `<button class="ce" aria-expanded="false" onclick="direPuce(this)"><span class="k">${ico} ${esc(nom === "Les tiens" ? nom : maj1(nom.replace(/^(Le |La |L'|Les )/, "")))}<!--fl:${esc(nom)}--></span>${
    v == null ? `<b class="${ton}">${o.mot || ''}</b>` : jaugeHTML(v, ton)}<template>${detailHTML({ ico, nom, t: o.nu ? '' : txt, pq, html: o.html, lis: o.lis, avant: o.avant })}</template></button>`;
}
/* Une section de « Situation » : des cases qui se lisent d'un coup d'œil, et la phrase dessous
   quand on touche. Le propriétaire, 30/12/2026 : « un des trucs que j'ai bien aimé, c'est le
   fait de cacher les informations sous un bouton ». */
function secSit(titre, cases){
  const id = 'pu' + (++PUCE_N);
  return `<h3>${esc(titre)}</h3><div class="ces" data-d="${id}">${cases}</div><div class="dit" id="${id}" hidden></div>`;
}
const vDyn = nom => { const d = dynDe(nom); return { v: 50 + d * 22, ton: d >= .45 ? 'ok' : d > -1.2 ? 'moy' : 'mal' }; };
const avecAbsents = (phrase, n) => ({ ...motAbsents(n), ...(lignesAbsents().length ? { avant: phrase, lis: lignesAbsents() } : {}) });
const motAbsents = n => ({ mot: n ? `${n} absent${n > 1 ? 's' : ''}` : 'au complet', ton: n > 3 ? 'mal' : n > 1 ? 'moy' : '' });
/* « TA SITUATION » NE MONTRE PLUS QUE CE QUI A BOUGÉ (le propriétaire, 19/12/2026 :
   « il faut absolument alléger cette page-là, la page d'accueil il y a beaucoup
   d'infos »). Mesuré sur un téléphone : seize cases et trois lignes, 1 460 px avant le
   seul choix de la semaine, en entraîneur·euse — et d'une semaine sur l'autre, la plupart
   disent la même chose. On garde la photo des phrases de la semaine passée (`S.sitVu`,
   une fois par journée) et on ne remonte que celles qui ont changé, sans leur ligne
   d'explication ; tout le reste est replié, intact, sous « Toute ta situation ». */
/* CE QUI BOUGE SANS CHANGER DE MOT (le propriétaire, 22/12/2026 : « on voit jamais si
   ma fraîcheur est modifiée… si je suis passé troisième à quatrième dans la hiérarchie,
   on voit pas ces changements-là »). Deux défauts : (1) on ne comparait que les phrases,
   et une phrase est une bande — la fraîcheur peut perdre quinze points sans quitter
   « En jambes » ; (2) le rang au poste n'était pas une case, donc jamais comparé. Une
   case peut maintenant porter un nombre caché (`n`, jamais affiché) : s'il a bougé d'au
   moins `seuil`, la case remonte avec la direction en mots. `prio` range ce qui compte
   d'abord : ta place et tes jambes avant les jauges. */
function chiffreSit(nom, n, seuil, sens, prio, aff){
  const c = SIT_COLLECT && [...SIT_COLLECT].reverse().find(x => x.nom === nom);
  if (c && n != null && isFinite(n)) Object.assign(c, { n, seuil, sens, prio, aff });
}
const SENS_JAUGE = (h, b) => d => d > 0 ? h : b;
function sitCourte(complet, exclure){
  const cases = SIT_COLLECT || []; SIT_COLLECT = null;
  const cle = `${S.annee}-${S.journee}`;
  const now = {}; cases.forEach(c => { now[c.nom] = c.n == null ? c.txt : { t: c.txt, n: c.n }; });
  if (S.sitVuJ !== cle){ S.sitPrec = S.sitVu || null; S.sitVu = now; S.sitVuJ = cle; }
  const prec = S.sitPrec;
  /* une photo d'avant ce lot ne porte que des phrases : elle se lit toujours */
  const pt = v => v && typeof v === 'object' ? v.t : v;
  const pn = v => v && typeof v === 'object' ? v.n : null;
  const bouge = prec ? cases.map(c => {
    const a = prec[c.nom], an = pn(a);
    const d = c.n != null && an != null ? c.n - an : 0;
    const sens = c.sens && Math.abs(d) >= c.seuil ? c.sens(d, an, c.n) : '';
    return pt(a) === c.txt && !sens ? null : { ...c, sens };
  }).filter(Boolean).map((c, i) => ({ c, i }))
    .sort((x, y) => ((x.c.prio ?? 50) - (y.c.prio ?? 50)) || x.i - y.i).map(x => x.c)
    // la première semaine n'a rien à comparer : la phrase seule, jamais la direction
    : cases.filter(c => !c.cache).slice(0, 4).map(c => ({ ...c, sens: '' }));
  /* `exclure` : ce que l'affiche dit déjà ne remonte pas une deuxième fois. Quatre puces au
     plus : une icône, une flèche ou un nombre ; la phrase est dessous, quand on touche. */
  const puces = bouge.filter(c => !(exclure || []).includes(c.nom)).slice(0, 4).map(c => {
    const an = prec ? pn(prec[c.nom]) : null, d = c.n != null && an != null ? c.n - an : 0;
    return { ico:c.ico, nom:c.nom, t:`${(c.sens || '').trim()} ${c.txt}`.trim(),
      et: c.aff === 'nombre' ? c.n : Math.abs(d) < .4 ? '' : (d > 0) !== (c.aff === 'inverse') ? '<i class="up">▲</i>' : '<i class="dn">▼</i>' };
  });
  /* la flèche de chaque case : ce qui a bougé depuis la semaine dernière */
  cases.forEach(c => {
    const an = prec ? pn(prec[c.nom]) : null, d = c.n != null && an != null ? c.n - an : 0;
    complet = complet.replace(`<!--fl:${esc(c.nom)}-->`, c.aff === 'nombre' || Math.abs(d) < Math.max(.4, (c.seuil || 1) * .5) ? ''
      : (d > 0) !== (c.aff === 'inverse') ? '<i class="up">▲</i>' : '<i class="dn">▼</i>');
  });
  return { puces, complet };
}
function situation(){
  SIT_COLLECT = [];
  const gens = liensVus().map(k => celSit(LIEN_ICO[k], LIEN_NOM[k], dire(k), false, pourquoiLien(k), k === 'coach' ? { v:(S.liens.coach - 25) * 1.8, ton: S.liens.coach >= 50 ? 'ok' : S.liens.coach >= 40 ? 'moy' : 'mal' } : { v:S.liens[k] })).join('')
    /* Les tiens : la seule case de cette section qui ne parle pas de football, et
       celle qui décide de ce que ta tête encaisse. */
    + celSit('\u{1F3E1}', "Les tiens", direProches(), false, null, { v:(S.vie || {}).proches });
  /* Une seule ligne ici : celle qui te sert, avec son enjeu. Les trois ententes
     sont avec les joueurs, dans l'effectif — c'est là qu'elles ont des noms. */
  /* Le propriétaire, 27/09/2026 : « il y a un onglet attaque à côté de le club,
     le vestiaire, etc., j'ai pas trop compris ce qu'il faisait là. » Le libellé
     était le nom de la ligne, qui se lisait comme une jauge de plus ; c'est
     **ta ligne** qu'il faut annoncer, et la phrase dit laquelle. */
  const cle = LIGNE_CLE[S.moi.poste];
  const maLigne = celSit(LIEN_ICO[cle], "Ta ligne",
    `Avec ${LIGNE_LA[cle]} : ${minuscule(direLigne(cle))}${direTendance(cle)} ${ENJEU_LIGNE[S.moi.poste]}`, true, null, { v:cranLigne(S.lignes[cle]) });
  /* Les mots du joueur, pas les miens : blessure, corps, technique, mental.
     « Je comprends pas pourquoi on a des mots différents. » */
  /* Le groupe : c'est ce qui rend vingt-deux joueurs utiles plut\u00f4t que d\u00e9coratifs.
     Qui manque, et ce que \u00e7a co\u00fbte au onze de samedi. */
  // une seule case : qui manque, et ce que \u00e7a co\u00fbte au onze
  const grp = celSit('\u{1F465}', "Le groupe", direGroupe(), false, null, avecAbsents(direProfondeur(), S.equipe.filter(x => x.blesse > 0 || x.susp > 0).length));
  /* Le rang dans la hi\u00e9rarchie du poste, et la phrase qui nomme le levier le plus
     court : \u00ab je sais pas trop quoi faire pour entrer dedans \u00bb. */
  const fr = S.etats.fraicheur, tete = S.moi.base.ment + S.moi.boost.ment - S.moi.pic.ment, cp = S.etats.corps, ax = k => S.moi.base[k] + S.moi.boost[k];
  const rg = monPoste().length >= 2 ? monRang() : null;
  const toi = numCase()
    + (rg ? celSit('\u{1F3AF}', "Ta place", direRang(), false, null, { mot:`${rangOrd(rg.rang)} sur ${rg.sur}`, ton: rg.rang <= rg.places ? '' : rg.rang === rg.places + 1 ? 'moy' : 'mal', html:concurrenceHTML() }) : '')
    + celSit('\u{1FAC1}', "Fra\u00eecheur", direFraicheur() + " avant le match.", false, null, { v:fr, ton: fr > 72 ? 'ok' : fr > 58 ? 'moy' : 'mal' })
    + celSit('\u{1F9E0}', "Mental", direEncaisse(), false, null, { v:clamp(100 + tete * 5, 3, 100), ton: tete >= -7 ? 'ok' : tete >= -14 ? 'moy' : 'mal' })
    + celSit('\u{1F4AA}', "Physique", direFond(), false, null, { v:ax('phys') })
    + celSit('\u26bd', "Technique", direGeste(), false, null, { v:ax('tech') })
    + celSit('\u{1FA7C}', "Blessure", direCorps(), false, null, S.etats.blessure > 0 ? { mot:`${S.etats.blessure} journée${S.etats.blessure > 1 ? 's' : ''}`, ton:'mal' }
      : { mot: cp > 89 ? 'aucune' : cp > 80 ? 'des douleurs' : cp > 71 ? 'plus lent' : 'il lâche', ton: cp > 80 ? '' : cp > 71 ? 'moy' : 'mal' })
    + celSit('\u{1F5E3}\ufe0f', "Le staff", direStaff(), false, null, { mot:'son avis' })
    + (direGestes() ? celSit('\u2728', "Tes gestes", direGestes(), false, "Quand une action l'appelle, un geste t'ouvre une option de plus.", { mot:`${mesGestes().length} acquis`, lis:lignesGestes() }) : '');
  /* ========== EN DEHORS DU TERRAIN ==========
     « Je ne vois pas les pages des temps hors football » (le propriétaire, 02/10/2026).
     Les trois écrans hors football existaient et sortaient bien — une fois par an, en
     juin. Mais **pendant les trente-quatre journées, ton argent, ton staff et tes
     chantiers n'apparaissaient nulle part** : seule la case « Les tiens » parlait
     d'autre chose que de football. Trois cases de plus, lisibles chaque semaine, et
     chacune dit ce qu'elle change — sinon ce serait trois chiffres de plus. */
  const ach = (S.vie && S.vie.achats) || [];
  const pet = (S.vie && S.vie.petites) || [];
  const chs = ((S.vie && S.vie.chantiers) || []).filter(x => !x.coule);
  /* Ce qui bouge sans changer de mot : le nombre reste caché, seule la direction se dit. */
  liensVus().forEach(k => chiffreSit(LIEN_NOM[k], S.liens[k], 3,
    SENS_JAUGE("En hausse depuis la semaine dernière.", "En baisse depuis la semaine dernière."), 40));
  chiffreSit("Les tiens", S.vie && S.vie.proches, 3,
    SENS_JAUGE("Ça se resserre avec les tiens.", "Tu t'éloignes un peu des tiens."), 45);
  chiffreSit("Ta ligne", S.lignes[cle], 3,
    SENS_JAUGE("L'entente a monté cette semaine.", "L'entente a baissé cette semaine."), 30);
  chiffreSit("Fra\u00eecheur", S.etats.fraicheur, 6,
    SENS_JAUGE("Plus frais que la semaine dernière.", "Moins frais que la semaine dernière."), 10);
  chiffreSit("Mental", S.moi.base.ment, 1.5,
    SENS_JAUGE("Ta tête se recharge.", "Ta tête s'est entamée cette semaine."), 20);
  // ton rang au poste : c'est lui qui remonte le premier dans « ce qui a bougé »
  if (rg) chiffreSit("Ta place", rg.rang, 1, (d, a, b) => d < 0 ? `Tu passes de ${rangOrd(a)} \u00e0 ${rangOrd(b)}.` : `Tu recules de ${rangOrd(a)} \u00e0 ${rangOrd(b)}.`, 0, 'inverse');
  const hors = celSit('\u{1F4B0}', "Ton compte", `${sous(S.argent || 0)} de côté. `
      + (S.priseEnCharge && S.priseEnCharge === S.club.nom && ach.length ? `Ton club paie ton staff.`
        : S.vie && S.vie.entretien ? `Ton staff coûte ${sous(S.vie.entretien)} par an.`
        : `Tu peux engager quelqu'un quand tu veux, dans « Ton staff ».`), false, null, { mot:esc(sous(S.argent || 0)) })
    + celSit('\u{1F6CE}\ufe0f', "Ton staff", ach.map(id => {
        const c = BOUTIQUE.find(x => x.id === id); return c ? `${c.ico} ${pers(id).nom}${pers(id).absent ? ' (absent)' : pers(id).lien < G_SUIT ? ' (regarde ailleurs)' : ''} — ${quoiStaff(c)}` : ''; })
        .filter(Boolean).join(' · '), true, null, { mot: ach.length ? `${ach.length} personne${ach.length > 1 ? 's' : ''}` : 'personne',
          html: `<p class="l2">${esc(`${sous(S.argent || 0)} de côté. Touche quelqu'un pour voir le cran suivant.`)}</p>${staffJoueurHTML()}`, nu:true })
    + (pet.length ? celSit('\u{1F5D3}\ufe0f', "Pour six mois", pet.map(id => {
        const c = PETITES.find(x => x.id === id); return c ? `${c.ico} ${c.nom.toLowerCase()} — ${c.quoi}` : ''; })
        .filter(Boolean).join(' · '), true, null, { mot:`${pet.length} en cours`,
          lis: pet.map(id => { const c = PETITES.find(x => x.id === id); return c && { ico:c.ico, t:c.nom, s:maj1(c.quoi) }; }).filter(Boolean) }) : '')
    + (chs.length ? celSit('\u{1F3D7}\ufe0f', "Ce que tu as bâti", chs.map(x =>
        `${x.nom.toLowerCase()} (${x.annee})`).join(' · '), true, null, { mot:bati(chs, CHANTIERS).map(x => x.ico).join(' '), lis:bati(chs, CHANTIERS) }) : '');
  chiffreSit("Le groupe", S.equipe.filter(x => x.blesse > 0 || x.susp > 0).length, 1, () => ' ', 38, 'nombre');
  const dyn = celSit('\u{1F4C8}', "La dynamique", direDynamique(S.club.nom), false, POURQUOI_DYN, vDyn(S.club.nom));
  chiffreSit("La dynamique", dynDe(S.club.nom) * 10, 5, () => ' ', 35);
  return sitCourte(`<p class="sub">${esc(S.moi.nom)}, ${esc(S.moi.posteNom.toLowerCase())}, ${S.moi.age} ans · ${S.stats.matchs} match${S.stats.matchs > 1 ? 's' : ''}${S.stats.titus ? `, ${S.stats.titus} fois titulaire` : ''}${S.stats.buts ? ` · ${S.stats.buts} but${S.stats.buts > 1 ? 's' : ''}` : ''}${S.stats.notes.length ? ` · moyenne ${virg(moyenneNotes())}` : ''}</p>
    ${secSit("Toi", toi)}
    ${secSit("Autour de toi", gens + maLigne + grp + dyn)}
    ${secSit("En dehors du terrain", hors)}`,
    ["Fra\u00eecheur", "Mental", "Ta place", LIEN_NOM.coach]);
}

/* L'effectif, rang\u00e9 par ligne et en tuiles. Le propri\u00e9taire, 27/09/2026 :
   « peut-\u00eatre qu'on peut mettre une forme diff\u00e9rente pour sortir du sch\u00e9ma tableau
   ligne par ligne qui prend beaucoup de place et qui fait beaucoup d\u00e9filer. »
   Treize rang\u00e9es pleine largeur deviennent trois blocs de tuiles \u00e0 trois colonnes —
   et chaque bloc porte l'entente de sa ligne, l\u00e0 o\u00f9 elle a enfin des noms. */
const GROUPES = [['G', "Les gardiens", "\u{1F9E4}", null], ['D', "La d\u00e9fense", "\u{1F6E1}\ufe0f", 'def'],
  ['M', "Le milieu", "\u{1F9ED}", 'mil'], ['A', "L'attaque", "\u{1F3AF}", 'att']];
/* TRIER L'EFFECTIF SELON CE QU'ON CHERCHE (le propriétaire, 05/10/2026 : « j'aimerais
   bien pouvoir trier l'effectif en fonction de mes besoins — des fois j'ai besoin de
   trier par poste, des fois par note, des fois par valeur marchande ; c'est cool si on
   peut appuyer sur la colonne et ça permet de la trier dans un sens ou dans l'autre »).
   Les tuiles n'ont pas de colonnes à cliquer, donc ce sont des boutons : on appuie sur
   celui qu'on veut, et une deuxième fois pour renverser le sens. `par ligne` garde les
   quatre blocs (c'est la lecture de football) ; les autres aplatissent en une seule
   liste, parce que comparer les valeurs marchandes bloc par bloc ne veut rien dire.
   L'état vit **hors de la sauvegarde**, comme le tableau de bord de la 1.0 : c'est une
   façon de regarder, pas une donnée de carrière. */
let triEff = { cle:'ligne', sens:-1 }, effOuvert = false;
/* En été, personne n'a encore joué : on trie sur la saison passée plutôt que sur rien. */
const noteTri = x => x.moy != null ? x.moy : x.res != null ? x.res - 2 : sansSaison(x) ? x.prev.moy : -1;
const TRIS_EFF = [
  { cle:'ligne',  nom:"par ligne" },
  { cle:'note',   nom:"note",    v: noteTri },
  { cle:'buts',   nom:"buts",    v: x => sansSaison(x) ? (x.prev.b || 0) * 100 + (x.prev.p || 0) : (x.b || 0) * 100 + (x.p || 0) },
  { cle:'min',    nom:"minutes", v: x => sansSaison(x) ? (x.prev.min || 0) : (x.min || 0) },
  { cle:'age',    nom:"âge",     v: x => -x.age },
  { cle:'forme',  nom:"forme",   v: x => cFormeDe(jeuNom(x.nom)), coach:true },
  { cle:'jambes', nom:"jambes",  v: x => cJambesDe(jeuNom(x.nom)), coach:true },
  { cle:'valeur', nom:"valeur",  v: x => x.val || 0, coach:true },
];
function trisEffHTML(){
  return `<div class="tris">${TRIS_EFF.filter(t => !t.coach || S.mode === 'coach').map(t =>
    `<button class="tri${triEff.cle === t.cle ? ' on' : ''}" onclick="trierEff('${t.cle}')">${
      esc(t.nom)}${triEff.cle === t.cle && t.cle !== 'ligne'
        ? (triEff.sens < 0 ? ' \u2193' : ' \u2191') : ''}</button>`).join('')}</div>`;
}
function trierEff(cle){
  if (triEff.cle === cle && cle !== 'ligne') triEff.sens = -triEff.sens;
  else triEff = { cle, sens:-1 };
  effOuvert = true; rendreSurPlace();
}
/* LE ONZE PRÉVU, ENTOURÉ EN VERT (le propriétaire, 01/01/2027 : « dans l'effectif on pourrait
   entourer en vert le 11 titulaire prévu si on met l'équipe la plus forte, la plus en forme ou
   celle qui tourne »). Seulement quand un match se prépare. Les trois choix sont au-dessus : on
   en change, et le vert se déplace. Sur une tablette couchée ils sont déjà à côté. */
function onzePrevu(){
  if (S.mode !== 'coach') return null;
  const e = S.ecran;
  if (e === 'carret') return S.eqJour && (S.eqJour.onze || []).length ? { noms:S.eqJour.onze, t:'Ton onze de samedi' } : null;
  if (e !== 'csemaine' && e !== 'csamedi') return null;
  const mer = e === 'csemaine' && !!matchAnnexe(S.journee), c = cCompoDe(mer);
  return { noms: cOnzeCompo(c.id, mer).onze.map(x => x.nom), t:`Ton onze de ${mer ? 'mercredi' : 'samedi'}`, seg:`<div class="segonz">${cCompoSegHTML(mer)}</div>` };
}
function effectifHTML(){
  if (!S.equipe || !S.equipe.length) return '';
  const l = effectifTrie();
  /* Quatre groupes, pas trois : « dans l'onglet effectif il n'y a pas la colonne
     des gardiens » — ils étaient fondus dans la défense, dont ils partagent bien
     l'entente, mais pas le poste. L'entente reste sur les trois lignes. */
  /* La tuile est la même dans les deux lectures : par ligne, ou à plat une fois trié.
     Hors du rangement par ligne, elle porte son poste — sinon on ne sait plus qui est
     qui dans une liste de vingt-deux. */
  const t = TRIS_EFF.find(x => x.cle === triEff.cle) || TRIS_EFF[0];
  const vu = onzePrevu(), dedans = vu && new Set(vu.noms);
  const tuile = x => ligneEffHTML(x, t.cle, dedans && dedans.has(x.nom));
  const bloc = ([po, nom, ico, k]) => {
    const j = l.filter(x => x.poste === po);
    return j.length ? `${teteLigne(nom, ico, k)}<div class="efs">${j.map(tuile).join('')}</div>` : '';
  };
  const corps = t.cle === 'ligne' || (t.coach && S.mode !== 'coach')
    ? GROUPES.map(bloc).join('')
    : `<div class="efs">${l.slice().sort((a, b) => (t.v(b) - t.v(a)) * -triEff.sens).map(tuile).join('')}</div>`;
  return `<details class="fold"${effOuvert ? ' open' : ''}><summary>L'effectif</summary>
    ${vu ? `<p class="sub onz"><i></i>${esc(vu.t)}</p>${vu.seg || ''}` : ''}
    ${trisEffHTML()}
    ${corps}
    ${S.mode === 'coach' ? cPretesHTML() : ''}
  </details>`;
}
/* L'entente d'une ligne : une jauge, et la phrase quand on touche. */
function teteLigne(nom, ico, k){
  if (!k) return `<div class="lineHead">${ico} ${esc(nom)}</div>`;
  const v = S.lignes[k], d = tendanceLigne(k);
  return `<details class="lh" data-n="ligne-${k}"><summary>${ico} ${esc(nom)}${d > 1.6 ? '<i class="up">▲</i>' : d < -1.6 ? '<i class="dn">▼</i>' : ''}${jaugeHTML(cranLigne(v), v >= 55 ? 'ok' : v >= 35 ? 'moy' : 'mal')}</summary><p>${esc(direLigne(k) + direTendance(k) + (S.mode === 'coach' ? cMotReperes(k) : ''))}</p></details>`;
}
/* UN JOUEUR, UNE LIGNE ; LE RESTE QUAND ON TOUCHE (le propriétaire, 30/12/2026 : « pour la page
   effectif, tu peux faire un truc dans le même esprit »). À droite, ce qu'on a choisi de
   comparer : la note, ou les buts, les minutes, l'âge, la valeur. */
function ligneEffHTML(x, tri, onze){
  const ex = sansSaison(x), s = ex ? x.prev : x, note = ex ? x.prev.moy : x.moy;
  const jg = (nom, v) => `<span>${nom}${jaugeHTML(v, v >= 55 ? 'ok' : v >= 35 ? 'moy' : 'mal')}</span>`;
  const val = tri === 'forme' ? `<u class="jt">${jg('', cFormeDe(jeuNom(x.nom)))}</u>` : tri === 'jambes' ? `<u class="jt">${jg('', cJambesDe(jeuNom(x.nom)))}</u>` : tri === 'buts' ? x.poste === 'G' && s.be != null ? `🥅 ${s.be}` : `${s.b ? `⚽ ${s.b}` : ''}${s.p ? ` 👟 ${s.p}` : ''}` || '0' : tri === 'min' ? `${Math.round(s.min || 0)}′` : tri === 'age' ? `${x.age} ans`
    : tri === 'valeur' ? esc(sous(x.val || 0)) : note == null ? '—' : virg(note);
  const j = x.moi ? null : jeuNom(x.nom), f = x.moi ? (S.etats.forme - 72) / 5.6 : j ? j.forme || 0 : 0;
  const fin = S.mode === 'coach' && j && !j.pret && (j.retraite || cReste(j) <= 1);
  return `<details class="ef${x.moi ? ' me' : ''}${x.blesse || x.susp ? ' out' : ''}${onze ? ' onze' : ''}" name="effectif" data-n="${esc(x.nom)}"><summary><span><b>${esc(x.moi ? 'Toi' : x.nom)}</b>${
      j && j.conge ? ' 🏡' : x.blesse ? ' 🩼' : x.susp ? ' 🟥' : ''}${x.boude ? ' 😤' : ''}${x.cuit ? ' 🪫' : ''}${j && estHorsEurope(j) ? ' 📝' : ''}${fin ? (j.retraite ? ' 🏁' : ' 📄') : ''}${tri === 'ligne' ? '' : ` <i>${x.poste}</i>`}</span><strong class="${
      ex ? 'ex' : note != null && note < 5 && (tri === 'ligne' || tri === 'note') ? 'bas' : ''}">${val}</strong></summary>
    <div class="fj">${jg('Forme', 50 + f * 10)}${S.mode === 'coach' && j ? jg('Jambes', cJambesDe(j)) : ''}</div>
    <div class="lineup rangs">${tuileEffHTML(x, { ouvert:true, poste:true })}</div></details>`;
}
/* UNE TUILE EN TROIS LIGNES (le propriétaire, 21/12/2026 : « sur la même ligne, le nom
   du gars, le nombre de matchs joués et l'âge… on peut retirer le match en réserve,
   c'était une bonne idée mais ça sert à rien… dans la deuxième ligne les stats du
   joueur, et dans la troisième la valeur marchande et le salaire »). Partagée par
   l'effectif de la semaine et l'onglet Vendre du mercato, pour qu'elles ne divergent
   pas. La troisième ligne n'existe qu'en mode entraîneur·euse : un joueur·euse ne vend
   personne. `o.bas` remplace le contenu de cette ligne (le mercato y met la vente et le
   bouton). */
function tuileEffHTML(x, o = {}){
  const ex = sansSaison(x);
  const note = ex ? `<span class="n ex" title="la saison passée">${virg(x.prev.moy)}</span>`
    : `<span class="n">${x.moy == null ? '\u2014' : virg(x.moy)}</span>`;
  const etat = x.blesse ? ' \u{1FA7C}' : x.susp ? ' \u{1F7E5}' : x.boude ? ' \u{1F624}' : x.cuit ? ' \u{1FAAB}' : '';
  const t = `${o.poste ? `${esc(x.poste)} \u00b7 ` : ''}<span class="${ex ? 'ex' : ''}"${ex ? ' title="la saison passée"' : ''}>${ex ? x.prev.nb : (x.nb || 0)} m</span> \u00b7 ${x.age} ans`;
  const qui = x.moi ? 'toi' : S.mode === 'coach' && x.nom === dCapitaine() ? (x.part ? 'capitaine · part en juin' : 'capitaine') : x.rival ? 'ton poste' : x.part ? 'part en juin' : x.neuf ? 'nouveau' : x.monte && S.mode !== 'coach' ? 'il monte' : '';
  let bas = o.bas || '', suivi = '';
  if (S.mode === 'coach'){
    const j = (S.equipe || []).find(y => y.nom === x.nom);
    if (j) suivi = cLigneSuivi(j);
    if (!bas && j && typeof cSalDe === 'function') bas = `<span class="money">${j.pret ? '' : `<b>${esc(sous(x.val || 0))}</b> \u00b7 `}${esc(sous(cSalDe(j)))}/an</span>`;
  }
  return `<div class="${x.moi ? 'me' : ''}${x.blesse || x.susp ? ' out' : ''}">
      ${o.ouvert ? `<span class="l1"><span class="t">${t}</span></span>` : `<span class="l1"><b>${esc(x.nom)}</b>${etat} <span class="t">${t}</span></span>${note}`}
      ${statsJoueurHTML(x, qui)}
      ${suivi}
      ${bas ? `<span class="m">${bas}</span>` : ''}${o.pied || ''}
    </div>`;
}
/* CE QU'UN JOUEUR A FAIT DE SA SAISON (le propriétaire, 04/10/2026 : « j'aimerais
   bien savoir les stats des joueurs, qui fait des passes d[\u00e9cisives], etc. »).
   Le m\u00eame vocabulaire que les notes d'apr\u00e8s-match (\u26bd \u{1F45F} \u{1F7E8} \u{1F7E5}), parce que ce sont
   les **m\u00eames** faits : l'effectif ne peut donc pas contredire le film. Une ligne
   vide ne s'affiche pas \u2014 un gardien sans but n'a pas besoin d'un z\u00e9ro. */
const sansSaison = x => !x.nb && !x.min && x.res == null && !!x.prev;
function statsJoueurHTML(x, qui){
  const p = [];
  /* La saison passée, tant que la nouvelle n'a rien écrit (le propriétaire, 22/12/2026 :
     « remettre toutes les infos ») : les mêmes faits, lus sur la photo de l'été. Une
     photo d'avant ce lot n'a que buts et passes, le reste vaut alors zéro et se tait. */
  const s = sansSaison(x) ? x.prev : x;
  p.push(...motGardien(s));
  if (s.b) p.push(`\u26bd ${s.b}`);
  if (s.p) p.push(`\u{1F45F} ${s.p}`);
  if (s.ja) p.push(`\u{1F7E8} ${s.ja}`);
  if (s.ro) p.push(`\u{1F7E5} ${s.ro}`);
  if (s.min) p.push(`${Math.round(s.min)}\u2032`);
  if (qui) p.push(`<i>${qui}</i>`);
  if (S.mode === 'coach' && x.poste !== 'G'){ const q = qualiteDe(x.nom); p.push(`<span class="${q.styles.includes(cStrat().s) ? 'up' : ''}">${q.ico} ${q.nom}</span>`); }
  return p.length ? `<span class="f">${p.join(' \u00b7 ')}</span>` : '';
}
const virg = v => (Math.round(v * 10) / 10).toFixed(1).replace('.', ',');

/* LA FORME DES CINQ DERNIERS, DANS LE CLASSEMENT (19/12/2026). Elle entre dans la
   force de chaque club : on doit pouvoir lire qui arrive lancé et qui doute. */
function formeHTML(f){
  if (!f) return '';
  return `<span class="fo">${[...f].map(r => `<i class="f${r}">${r}</i>`).join('')}</span>`;
}
/* Les cinq derniers matchs en mots, nuls compris : « 2 victoires et 1 défaite sur les
   4 derniers » laissait le quatrième match nulle part. */
function serieMots(f){
  const n = c => (f.match(new RegExp(c, 'g')) || []).length;
  const v = n('V'), nu = n('N'), d = n('D');
  const parts = [v && `${v} victoire${v > 1 ? 's' : ''}`, nu && `${nu} nul${nu > 1 ? 's' : ''}`,
    d && `${d} défaite${d > 1 ? 's' : ''}`].filter(Boolean);
  const dit = parts.length > 1 ? parts.slice(0, -1).join(', ') + ' et ' + parts[parts.length - 1] : parts[0];
  return f.length === 1 ? `${dit} sur le dernier match` : `${dit} sur les ${f.length} derniers matchs`;
}
function direDynamique(nom){
  const f = formeDe(nom), d = dynDe(nom);
  if (!f.length) return "La saison commence : personne n'a encore d'élan.";
  const serie = serieMots(f);
  return d >= 1.2 ? `Tout vous sourit : ${serie}, bien mieux que ce que vous valez.`
    : d >= .45 ? `Ça tourne bien : ${serie}, mieux que prévu.`
    : d > -.45 ? `Ni élan ni doute : ${serie}, à peu près ce que vous valez.`
    : d > -1.2 ? `Ça coince : ${serie}, moins que ce que vous valez.`
    : `Plus rien ne passe : ${serie}, bien en dessous de ce que vous valez.`;
}
const POURQUOI_DYN = "Elle entre dans la force de l'équipe à chaque match, pour tous les clubs.";
function classementHTML(){
  const t = classementTrie();
  const N = t.length;
  return `<details class="fold"><summary>Le classement · ${esc(nomDivision())}</summary><div class="rank">
    ${t.map((e, i) => `<div${e.nom === S.club.nom ? ' style="border-color:var(--gold-dim)"' : ''}>
      <span class="m">${i + 1}</span><span>${esc(e.nom)}${formeHTML(e.f)}</span>
      <span class="tag">${e.mal ? `<b class="mal">⚖️ −${e.mal}</b> ` : ''}${e.pts} pts · ${e.j} j · ${e.v || 0}V ${e.n || 0}N ${e.d || 0}D · ${e.bp - e.bc > 0 ? '+' : ''}${e.bp - e.bc}</span></div>`).join('')}
  </div><p class="sub">${(S.pays || 'FR') !== 'FR'
    ? `Les ${MONTEES} derniers quittent l'élite. Si c'est ton club, il n'y a pas de division en dessous pour toi.`
    : (S.division || 1) === 1
    ? `Les ${MONTEES} derniers descendent en ${esc(nomDivision(2))}.`
    : `Les ${MONTEES} premiers montent en ${esc(nomDivision(1))}.`}</p></details>`;
}
/* LA FICHE ADVERSAIRE REMPLACE LE CLASSEMENT SUR L'ÉCRAN DE LA SEMAINE (le
   propriétaire, 21/12/2026 : « mon positionnement dans le classement, je le connais
   grâce aux infos qui sont en haut. Et quand je vais sur le classement, c'est surtout
   pour chercher la position de l'adversaire »). On y lit qui ils sont, d'où ils
   arrivent, qui compte chez eux, et le bout de classement qui nous sépare. Aucun
   niveau de joueur : ce sont les hommes à surveiller, pas des chiffres. Le classement
   entier reste replié au bas de la fiche. */
const POSTE_MOT = { G:"gardien", D:"défenseur", M:"milieu", A:"attaquant" };
function direElanAdv(nom){
  const f = formeDe(nom), d = dynDe(nom);
  if (!f.length) return null;
  const serie = serieMots(f);
  return d >= 1.2 ? `Ils arrivent lancés : ${serie}, bien mieux que ce qu'ils valent.`
    : d >= .45 ? `Ça tourne bien pour eux : ${serie}.`
    : d > -.45 ? `Ni élan ni doute : ${serie}.`
    : d > -1.2 ? `Ça coince chez eux : ${serie}.`
    : `Plus rien ne passe chez eux : ${serie}.`;
}
/* STYLE CONTRE STYLE, en une ligne, la même dans les deux modes. */
function duelHTML(adv, mer){
  const n = notreJeu(), e = jeuAdverse(adv, mer), d = duelStyles(n.s, e.s);
  return `<p class="sub" style="margin:0 0 6px">${d > 0 ? '🟢' : d < 0 ? '🔴' : '⚪'} ${esc(direDuel(n, e))}</p>`;
}
/* Ce que le match a donné comme occasions, sous le score. */

/* `info` : le match de mercredi. Un club d'Europe n'est pas au classement : on montre d'où il
   vient, ce qu'il vaut, et le groupe (le propriétaire, 01/01/2027). */
function ficheAdvHTML(adv, extra, info){
  const euro = info && info.c === 'euro', poule = euro && info.t < euroFmt().phase && !!advPhase(info.t);
  const t = classementTrie(), i = t.findIndex(e => e.nom === adv.nom);
  const moi = t.findIndex(e => e.nom === S.club.nom);
  const e = equipeAdv(adv.nom);
  const onze = [];
  if (e && e.sq) Object.entries(FORMATION).forEach(([po, k]) =>
    onze.push(...e.sq.filter(j => j.p === po).sort((a, b) => b.v - a.v).slice(0, k)));
  const forts = onze.sort((a, b) => b.v - a.v).slice(0, 3);
  const ligne = (x, k) => `<div${x.nom === S.club.nom ? ' class="nous"' : x.nom === adv.nom ? ' class="eux"' : ''}>
      <span class="m">${k + 1}</span><span>${esc(x.nom)}${formeHTML(x.f)}</span>
      <span class="tag">${x.mal ? `⚖️ −${x.mal} ` : ''}${x.pts} pts · ${x.bp - x.bc > 0 ? '+' : ''}${x.bp - x.bc}</span></div>`;
  const idx = [...new Set([i - 1, i, i + 1, moi].filter(k => k >= 0 && k < t.length))].sort((a, b) => a - b);
  let bout = '', prec = -1;
  idx.forEach(k => { if (prec >= 0 && k > prec + 1) bout += `<div class="saut">…</div>`; bout += ligne(t[k], k); prec = k; });
  const ent = t[i] || {}, elan = direElanAdv(adv.nom);
  return `<div class="fiche"><p style="margin:0 0 8px"><b>${esc(adv.nom)}</b> <span class="sub">${i >= 0 && ent.j ? `${ordinal(i + 1)} · ${ent.pts} pts` : adv.petit ? (adv.div === 2 ? 'un club de D2' : 'un petit club') : adv.div === 1 ? "un club de l'élite" : adv.euro ? `${esc(NOM_PAYS_EU[adv.pays] || '')}${adv.pays ? ', ' : ''}${esc(vautEuro(adv))}` : ''}</span>${formeHTML(ent.f)}</p>
    ${elan && i >= 0 ? `<p class="narr" style="margin:0 0 8px">${esc(elan)}</p>` : ''}
    ${euro && dejaJoue(adv.nom) ? `<p class="narr" style="margin:0 0 8px">${esc(dejaJoue(adv.nom))}</p>` : ''}
    ${duelHTML(adv, !!info)}${extra || ''}
    ${forts.length ? `<h3>Leurs hommes forts</h3><p class="sub" style="margin:-2px 0 10px">${forts.map(j => `<b>${esc(j.n)}</b>, ${POSTE_MOT[j.p] || ''}`).join(' · ')}</p>` : ''}
    ${poule ? `<h3>${euroFmt().id === 'poule' ? 'Le groupe' : 'Le classement'}</h3>${groupeHTML(adv.nom)}` : info ? `<h3>${info.c === 'euro' ? "L'Europe" : 'La coupe'}</h3>${tableauHTML(info.c)}` : i >= 0 ? `<div class="rank mini">${bout}</div>` : ''}
    ${info ? '' : classementHTML()}
  </div>`;
}
function liensJournal(){ return barreHTML([voletEff(), voletClas()]); }

/* LES DEUX MATCHS DE LA SEMAINE, DANS L'ORDRE ET À LA MÊME TAILLE (28/12/2026)  : le titre
   nommait samedi, et le mercredi tenait dans une petite ligne sans adversaire. */
/* Les noms en court, l'équipe qui reçoit d'abord. */
const titreMatch = (dom, nom) => { const a = nomCourt(S.club.nom), b = nomCourt(nom); return esc(dom ? `${a} – ${b}` : `${b} – ${a}`); };
function rdvSamedi(adv){
  const t = classementTrie().findIndex(e => e.nom === adv.nom) + 1, f = feuAffiche(adv);
  return { feu:!!f, quand:`Samedi, ${adv.dom ? 'chez vous' : 'chez eux'}`, droite: f ? esc(f.t) : t && S.journee ? `${esc(nomCourt(adv.nom))} ${rangOrd(t)}` : '', titre:titreMatch(adv.dom, adv.nom) };
}
function rdvs(adv){
  const m = direMercredi(); if (!m) return [rdvSamedi(adv)];
  if (m.ico === '🇫🇷') return [{ quand:'Avant samedi', droite:'loin de chez toi', titre:'🌍 Deux matchs en sélection' }, rdvSamedi(adv)];
  const info = matchAnnexe(S.journee), a = advMer(info), s = m.sous.split(' · ');
  const vaut = esc(String(s[1] || '').replace('de votre championnat', `de ${abrDivision()}`));
  return [{ quand:`Mercredi, ${info.finale ? 'la finale' : esc(info.c === 'euro' ? s[0] : minuscule(s[0]).replace(',', ''))} ${m.ico}`, droite:vaut, titre:titreMatch(info.dom, a.nom) }, rdvSamedi(adv)];
}
/* ---------------- la semaine ---------------- */
function ecranSemaine(){
  const adv = adversaire(S.journee), sit = situation(), f = feuAffiche(adv), pl = planDuCoach(), av = avisProches();
  const abs = S.etats.blessure > 0 ? `<b>Tu es à l'infirmerie</b> pour ${S.etats.blessure} journée${S.etats.blessure > 1 ? 's' : ''}. Ta semaine compte quand même.`
    : S.etats.suspension > 0 ? `<b>Tu es suspendu</b> pour ${S.etats.suspension} match${S.etats.suspension > 1 ? 's' : ''}. Tu t'entraînes sans jouer.` : '';
  return `${afficheHTML({ feu:!!f, rdv:rdvs(adv), cases:casesJoueur(), pied: f ? esc(f.pied) : '' })}
    ${abs ? `<div class="lack">${abs}</div>` : ''}
    ${gensMotHTML()}
    ${pucesHTML([...pucesCoupes(), ...sit.puces.slice(0, 3), pl && direPlan(pl) && { ico:'📋', et:'plan', nom:'Le plan du coach', t:direPlan(pl) },
      av.length && { ico:'🗣️', et:'avis', nom:'Les avis', html:avisHTML(av) }])}
    <div class="tuiles">${SEMAINES.map(s => tuileHTML({ ico:s.ico, nom:s.court, bas:s.bas, pips:s.pips, ton:s.axe ? '' : 'neutre',
      coin: av.filter(x => x.id === s.id).map(x => x.ico).join(''), onclick:`choisirSemaine('${s.id}')` })).join('')}</div>
    ${barreHTML([voletMer(), voletAdv(adv), voletEff(), voletSit(sit.complet)])}`;
}

/* Qui se bat avec toi pour la place — **tout le poste**, pas deux noms. Le
   propriétaire, 27/09/2026 : « si le titulaire se blesse, faut que le remplaçant
   devienne titulaire et que celui qui était hors du groupe passe dans le groupe
   pour compenser ; là il n'y a pas cette logique. » Maintenant elle se voit. */
function concurrenceHTML(){
  const l = monPoste();
  if (l.length < 2) return '';
  const places = FORMATION[S.moi.poste];
  let rang = 0;
  const lignes = l.map(x => {
    const dedans = x.dispo && rang < places;
    if (x.dispo) rang++;
    return `<div${x.moi ? ' class="me"' : ''}><span class="i">${
      !x.dispo ? (x.raison === 'suspendu' ? '\u{1F7E5}' : '\u{1FA7C}') : dedans ? '\u{1F7E2}' : '\u{1F518}'
    }</span><span>${esc(x.nom)}${x.moi ? ' <i>toi</i>' : ''}${
      !x.dispo ? ` <i>${esc(x.raison || '')}</i>` : dedans ? ' <i>dans le onze</i>' : ''}</span></div>`;
  }).join('');
  return ` ${esc(direCommentMonter())}<div class="words" style="margin-top:8px">${lignes}</div>`;
}

/* ---------------- un arrêt ---------------- */
function ecranArret(){
  const a = S.arret;
  return `<div class="card">
    <div class="big-ico">${voixDe(a)}</div>
    <h2>${esc(a.titre)}</h2>
    ${causerHTML(a.texte)}
    ${a.ici ? noteHTML(a.ici) : ''}
    ${a.options.map((o, i) => optHTML(o.ico || '▸', o.l, o.sub, o.dit, `choisirArret(${i})`)).join('')}
  </div>`;
}

/* ---------------- un fait de match ---------------- */
function ecranMoment(){
  const m = S.match, f = m.moments[S.momentIdx], s = scoreA(m, f.min), plan = f.opts.some(o => o.plan) && m.plan && direPlan(m.plan);
  return `${minuteHTML(m, f.min, s.n, s.e, m.mer && f.tab ? 'Tirs au but' : null)}
    <h2>${esc(f.q)}</h2>
    ${f.ctx ? `<div class="lack"><b style="display:inline">${esc(f.ctx)}</b> ${esc(direTete())}</div>` : ''}
    ${f.face || plan ? `<div class="dit">${lisHTML([f.face && { ico:'⚔️', s:f.face.t }, plan && { ico:'📋', s:plan }])}</div>` : ''}
    ${f.opts.map((o, i) => `<button class="opt${o.plan || o.geste || o.toi ? '' : ' nu'}" onclick="choisirMoment(${i})">${o.plan || o.geste || o.toi ? `<span class="ico">${o.plan ? '📋' : o.geste ? '✨' : '⭐'}</span>` : ''}<span><b>${esc(o.l)}</b>${tagsOpt(o)}</span></button>`).join('')}`;
}

/* Après le match : le plan était-il le bon, ce que tu en as fait, et ta mi-temps. Un
   match d'avant ce lot n'a pas de `plan` : la ligne se tait. */
function planResPuces(m){
  const i = m.plan && planInfo(m.plan);
  const mt = m.miTemps && { ico:'⏱️', mot:'pause', nom:`À la mi-temps, ${minuscule(m.miTemps.l)}`, t:m.miTemps.txt };
  if (!i) return [mt];
  const fs = (m.moments || []).filter(f => f.choixMoi != null);
  const suivi = fs.filter(f => f.plan).length, perso = fs.filter(f => f.toi).length;
  const toi = !m.minutes ? '' : suivi && !perso ? " Tu l'as suivi." : perso && !suivi ? " Toi, tu as joué pour toi."
    : suivi && perso ? " Tu l'as suivi, et tu as aussi joué pour toi." : '';
  return [{ ico:'📋', et: m.plan.bon ? '✅' : '❌', nom:`Le plan, « ${i.rp.l} »`, t:`${m.plan.bon ? i.rp.ok : i.rp.ko}${toi}` }, mt];
}
const occPuce = m => m.nbOcc ? { ico:'🥅', et:`${m.nbOcc.n}–${m.nbOcc.e}`, nom:'Occasions', t:`${m.nbOcc.n} pour vous, ${m.nbOcc.e} pour eux.` } : null;
/* Ce que dit une option avant le clic : dans le plan du coach, pour toi, ou ton geste. */
function tagsOpt(o){
  const t = [];
  if (o.plan) t.push({ t: "dans le plan", c: 'foot' });
  if (o.geste) t.push({ t: "ton geste", c: 'foot' });
  if (o.toi) t.push({ t: "pour toi", c: 'vie' });
  if (o.prix) t.push({ t: o.prix.t, c: 'risk' });
  if (o.dette) t.push({ t: "ta parole", c: 'vie' });
  if (o.trahit) t.push({ t: `✍️ ${o.trahit} attendait celui-là`, c: 'risk' });
  return t.length ? ' ' + pills(t) : '';
}
/* ---------------- le résultat ---------------- */
/* Le mercredi de coupe ou d'Europe : lu, pas opéré — « la coupe doit devenir
   jouable comme suite de décisions, pas de matchs à opérer ». Ce qu'on en retient
   à l'écran : le résultat, ton temps de jeu, et ce que ça coûte à samedi. */
const COMP_NOM = { coupe:"Coupe", euro:"Europe" };
/* LE RÉSULTAT SE DIT EN UN MOT. Il n'était porté que par la couleur du bloc, donc
   un 1-1 se lisait comme une victoire ou une défaite selon le ton — et un nul de
   phase de groupes ne se lisait pas du tout. Le mot vient du **score**, et la
   qualification (`a.suite`, décidée dans le moteur) dit la suite juste après : les
   tirs au but et la prolongation sont dans cette phrase-là, où elles décident
   vraiment de quelque chose. */
function motScore(a){
  return a.bn > a.be ? 'Victoire' : a.bn < a.be ? 'Défaite' : 'Match nul';
}
function enTeteAnnexe(a){
  return `${esc(nomTour(a.comp, a.tour))} · ${motScore(a)} ${a.bn}–${a.be} contre ${esc(a.adv)}`;
}
/* `a.suite` manque aux sauvegardes prises avant ce lot : on se taise plutôt que
   d'inventer une qualification depuis un état qui a déjà bougé. */
function suiteAnnexeHTML(a){
  return a.suite ? `<b>${esc(a.suite)}</b> ` : '';
}
function annexeHTML(a){
  if (!a) return '';
  const ton = a.res === 'V' ? 'gagne' : a.res === 'D' ? 'perdu' : '';
  const ico = a.comp === 'coupe' ? '🏅' : '⭐';
  return `<h3>Mercredi — ${COMP_NOM[a.comp]}</h3>
    <div class="bloc ${ton}"><span class="i">${ico}</span><div>
      <h4>${enTeteAnnexe(a)}</h4>
      <p class="narr" style="margin:0">${suiteAnnexeHTML(a)}${a.minutes
        ? `Tu as joué ${a.minutes} min, note ${virg(a.note)}${a.buts ? `, ${a.buts} but${a.buts > 1 ? 's' : ''}` : ''}${a.passes ? `, ${a.passes} passe${a.passes > 1 ? 's' : ''} décisive${a.passes > 1 ? 's' : ''}` : ''}. Samedi partira de plus loin.`
        : a.statut === 'banc' ? `Tu étais sur le banc et tu n'es pas entré.`
        : `Tu n'étais pas du voyage.`}</p></div></div>`;
}

/* LA FENÊTRE INTERNATIONALE, LUE APRÈS COUP. Deux matchs d'un bloc, comme le
   mercredi de coupe : on ne les opère pas, on en lit le résultat — et surtout ce
   qu'ils ont coûté aux jambes de samedi, qui est tout le sujet. */
function selecHTML(s){
  if (!s) return '';
  if (s.absent) return `<h3>La sélection</h3>
    <div class="bloc"><span class="i">🌍</span><div><h4>Tu n'es pas parti</h4>
      <p class="narr" style="margin:0">${s.absent === 'blessé' ? "Blessé" : "Suspendu"} : la trêve s'est jouée sans toi, et un autre a tenu ta place.${
        s.sorti ? ` <b>La liste suivante est sortie sans toi.</b>` : ''}</p></div></div>`;
  const ton = s.notes.length ? (s.notes.reduce((a, b) => a + b, 0) / s.notes.length >= 6.1 ? 'gagne' : '') : '';
  return `<h3>La sélection</h3>
    <div class="bloc ${ton}"><span class="i">🌍</span><div>
      <h4>${s.matchs.map(x => `${esc(x.adv)} ${x.bn}–${x.be}`).join(' · ')}</h4>
      <p class="narr" style="margin:0">${s.caps
        ? `${s.caps} sélection${s.caps > 1 ? 's' : ''}, ${s.mins} min${
            s.buts ? `, ${s.buts} but${s.buts > 1 ? 's' : ''}` : ''}${
            s.passes ? `, ${s.passes} passe${s.passes > 1 ? 's' : ''} décisive${s.passes > 1 ? 's' : ''}` : ''
          } — note ${s.matchs.filter(x => x.minutes).map(x => virg(x.note)).join(' et ')}. Samedi partira de plus loin.`
        : `Tu as fait les deux matchs sur le banc. Le voyage, pas le terrain.`}${
        s.sorti ? ` <b>La liste suivante est sortie sans toi.</b>` : ''}</p></div></div>`;
}

function ecranResultat(){
  const m = S.dernier, fin = S.journee + 1 >= JOURNEES, mer = !!m.mer, f = !mer && feuResultat(m);
  const ou = m.minutes ? (m.entree ? `Entré à la ${m.entree}ᵉ` : '')
    : m.statut === 'banc' ? "Resté sur le banc" : m.statut === 'blesse' ? "À l'infirmerie" : m.statut === 'suspendu' ? "Suspendu"
    : m.noteReserve != null ? `Hors du groupe. Avec la réserve, note ${virg(m.noteReserve)}.` : "Hors du groupe";
  return `${scoreHTML(m, { feu:!!f, quand: mer ? `${COMP_NOM[m.mer.c]}, ${esc(nomTour(m.mer.c, m.mer.t))}` : f ? esc(f) : '', droite:motScore(m), pied: [mer ? merBlocHTML(m) : '', ou].filter(Boolean).join('<br>') })}
    ${mer ? '' : annexeHTML(m.annexe) + selecHTML(m.selec)}
    ${mer ? tableauSoirHTML(m) : ''}
    ${axeHTML(m)}
    ${notesCourtesHTML(m)}
    ${filmEtNotesHTML(m)}
    ${mer ? '' : pucesHTML([m.arret && { ico:'💬', mot:'ton choix', nom:m.arret.titre, t:`« ${m.arret.choix} ».${m.arret.suite ? ` ${m.arret.suite}` : ''}` },
      m.seance && { ico:'🏋️', et: m.seance.mot === 'excellente' ? '✅' : m.seance.mot === 'pour rien' ? '❌' : '', nom:'Ta séance', t:m.seance.texte },
      ...planResPuces(m), occPuce(m), ...(m.gens || []).map(x => ({ ico:x.ico, et:'👍', nom:x.nom, t:x.t })), ...pucesMvt(m.mvt, LIEN_ICO)])}
    <div class="card"><div class="btn-row" style="margin-top:2px">${mer ? `<button class="btn" onclick="finirMercredi()">La suite de la semaine</button>`
      : `<button class="btn" onclick="apresMatch()">${fin ? "Le bilan de la saison" : "La semaine suivante"}</button>`}</div></div>`;
}
/* LE MERCREDI JOUÉ : ce qu'il décide (le tour, la qualification) en tête, puis ce
   qu'il coûte à samedi. Le score, le film et les notes viennent du même match que
   tout le reste de l'écran, donc ils ne peuvent pas se contredire. */
function merBlocHTML(m){
  const a = m.slim || { comp: m.mer.c, tour: m.mer.t, adv: m.adv.nom, bn: m.bn, be: m.be, res: m.res };
  /* Le match a été joué : le score et le résultat sont déjà en tête de l'écran. Pas de
     cadre ni de titre en double (le propriétaire, 24/12/2026 : « retirer le carré et
     garder le texte explicatif »). */
  const txt = `${suiteAnnexeHTML(a)}${m.minutes ? 'Samedi, tes jambes s\'en souviendront.' : ''}`;
  return txt;
}
/* Ce qu'un joueur a fait, à côté de sa note. Les minutes ne s'affichent que
   quand elles ne valent pas 90 — « l'économie d'affichage, je trouve que c'est
   une bonne idée » (le propriétaire, 27/09/2026) — donc ces pastilles sont la
   seule chose qui explique un joueur sorti sans remplaçant : l'expulsé.
   Le vocabulaire est celui de la 1.0 (⚽ 🅰️ 🟨 🟥 🩼) : « comme on avait fait avant ». */
function faitsHTML(f){
  if (!f) return '';
  const l = [];
  /* Au-delà de trois, on écrit le nombre (le propriétaire, 29/12/2026 : cinq passes
     décisives, trois 👟 à l'écran). */
  const fois = (i, n) => n > 3 ? `${i}×${n}` : i.repeat(n);
  if (f.b) l.push(fois('⚽', f.b));
  // le 🅰️ se lit comme un carton sur un téléphone : on prend le crampon
  if (f.p) l.push(fois('👟', f.p));
  // le penalty arrêté, le but sauvé et le penalty manqué : un fait de match qui
  // produit quelque chose doit se voir ici, pas seulement dans le film
  if (f.ar) l.push(fois('🧤', f.ar));
  if (f.sv) l.push(fois('🛡️', f.sv));
  if (f.pm) l.push('❌');
  if (f.j) l.push('🟨');
  if (f.r) l.push('🟥');
  if (f.bl) l.push('🩼');
  return l.length ? ` <span class="fa">${l.join('')}</span>` : '';
}
function filmLignes(m){
  const lignes = [];
  /* Un fait de match et l'événement qu'il a produit tiennent sur une ligne : le fait
     devient la légende de son but, de son arrêt, de son carton. */
  const legende = {}, fusionnes = new Set();
  (m.moments || []).forEach(f => {
    if (f.choix == null) return;
    const e = m.evs.find(x => x.fait === f.id);
    if (!e) return;
    legende[m.evs.indexOf(e)] = `${f.chaud ? '<b>Sous pression</b> · ' : ''}${esc(f.choix)} — ${esc(f.txt || '')}`;
    fusionnes.add(f);
  });
  const avecLegende = (i, l) => { if (legende[i] != null){ l.t += ` — <i>${legende[i]}</i>`; l.moi = true; } return l; };
  m.evs.forEach((e, i) => {
    const n0 = lignes.length;
    const eux = !e.nous, qui = e.qui || (eux ? `un joueur de ${m.adv.nom}` : "un coéquipier");
    if (e.type === 'but') lignes.push({ min:e.min, moi:!!(e.moi || e.passeMoi), fort:true, eux, ico:'⚽',
      t: (e.moi ? `<b>Ton but</b>` : e.passeMoi ? `But de ${esc(qui)}, <b>sur ta passe</b>`
        : eux ? `But de ${esc(qui)}`
        : e.passe ? `But de ${esc(qui)}, servi par ${esc(e.passe)}` : `But de ${esc(qui)}`)
        + (e.pen ? ` <i>sur penalty</i>` : '') + (e.prolong ? ` <i>en prolongation</i>` : '') + (e.note && !e.pen ? ` — <i>${esc(e.note)}</i>` : '') });
    if (e.type === 'jaune') lignes.push({ min:e.min, moi:!!e.moi, ico:'🟨', t: `${esc(e.moi ? S.moi.nom : qui)} averti` });
    if (e.type === 'rouge') lignes.push({ min:e.min, moi:!!e.moi, fort:true, eux, ico:'🟥', t: `${esc(e.moi ? S.moi.nom : qui)} exclu` });
    if (e.type === 'penalty') lignes.push({ min:e.min, moi:!!e.arrete, ico:'🎪',
      t: e.arrete ? `Penalty pour ${esc(m.adv.nom)} — <b>tu l'arrêtes</b>`
        : `Penalty pour ${esc(e.nous ? S.club.nom : m.adv.nom)}` });
    if (e.type === 'sauve') lignes.push({ min:e.min, moi:true, ico:'🛡️', t: `<b>Tu sauves un but</b>` });
    if (e.type === 'tab') lignes.push({ min:e.min, moi:true, ico:'🧤', t: `Tirs au but — <b>tu en sors un</b>` });
    if (e.type === 'penratee') lignes.push({ min:e.min, moi:!!e.moi, fort:true, eux, ico:'❌',
      t: e.moi ? `<b>Ton penalty</b> — manqué` : `Penalty manqué par ${esc(qui)}` });
    if (e.type === 'blessure') lignes.push({ min:e.min, moi:false, fort:true, ico:'🩼', t: `Sortie sur blessure — ${esc(qui)}` });
    if (lignes.length > n0) avecLegende(i, lignes[n0]);
  });
  // les changements ordinaires tiennent sur une ligne, à la fin ; les tiens et les tactiques sont dans le film
  const chgs = [];
  (m.chgVus || []).forEach(c => {
    // un changement de poste à poste ne se commente pas ; un changement tactique si
    const tact = c.tact ? ` <i>— ${c.pe === 'A' ? 'trois devant' : c.pe === 'D' ? 'on referme' : 'il change de plan'}</i>` : '';
    if (!c.moiE && !c.moiS && !c.tact) return void chgs.push(`${ordinal(c.min)} ${esc(c.e)} pour ${esc(c.s)}`);
    lignes.push({ min:c.min, moi: c.moiE || c.moiS, ico:'🔄',
      t: (c.moiE ? `<b>Tu entres</b>, ${esc(c.s)} sort`
        : c.moiS ? `<b>Tu sors</b>, ${esc(c.e)} entre`
        : `${esc(c.e)} entre, ${esc(c.s)} sort`) + tact });
  });
  m.moments.filter(f => !fusionnes.has(f)).forEach(f => lignes.push({ min:f.min, moi:true, point:true, rate:!f.reussi, ico: f.reussi ? '🎯' : '💨',
    t: `${f.chaud ? '<b>' + (f.reussi ? 'Sous pression' : 'Sous pression') + '</b> · ' : ''}${esc(f.choix)} — ${esc(f.txt || '')}` }));
  (m.faits || []).filter(f => f.consigne).forEach(f => lignes.push({ min:f.min, moi:true, point:true, ico:'📋', t: esc(f.choix) }));
  if (m.perduLeFil) lignes.push({ min:m.perduLeFil + 1, moi:true, ico:'🌫️',
    t: `<b>Tu as perdu le fil</b> — ${90 - m.perduLeFil >= 20 ? "vingt minutes à côté de la partie" : "la fin du match à côté de la partie"}` });
  lignes.sort((a, b) => a.min - b.min);
  if (chgs.length) lignes.push({ min:91, chgs });
  return lignes;
}
function filmHTML(m){
  const tout = filmLignes(m), lignes = tout.filter(l => !l.chgs), chgs = (tout.find(l => l.chgs) || { chgs:[] }).chgs;
  if (!tout.length) return `<div><span class="min">—</span><span>😐</span><span>Rien à raconter. Ça arrive.</span></div>`;
  return lignes.map(l => `<div${l.moi ? ' class="me"' : l.eux ? ' class="eux"' : ''}><span class="min">${ordinal(l.min)}</span><span>${l.ico}</span><span>${l.t}</span></div>`).join('')
    + (chgs.length ? `<div class="chgs"><span class="min"></span><span>🔄</span><span>${chgs.join(' · ')}</span></div>` : '');
}

/* ---------------- le bilan ---------------- */
function ecranBilan(){
  const b = S.bilan, st = S.stats, act = saisonActHTML(), L = l => l.map(t => `<div>${esc(t)}</div>`).join('');
  const cp = S.coupe && S.coupe.gagnee ? '🏆 gagnée' : S.coupe && S.coupe.hist.length ? TOURS_COUPE[S.coupe.hist[S.coupe.hist.length - 1].t] : '—';
  const eu = finEuro();
  const cas = (k, x) => `<div><span class="k">${k}</span><b>${esc(maj1(String(x)))}</b></div>`, s = S.selec;
  return `<div class="aff"><div class="l" style="align-items:center"><span class="gr" style="color:var(--cream)">${st.notes.length ? virg(b.note) : '—'} de moyenne</span><span class="d">${rangOrd(b.pos)} ${esc(abrDivision())}</span></div>
      <div class="cases">${cas('Matchs', `${st.matchs}, dont ${st.titus} titulaire`)}${S.moi.poste === 'G' ? st.gar && !st.gar.sGj ? cas('Arrêts, encaissés', `${st.gar.sAr} 🧤 ${st.gar.sBE} 🥅`) : cas('Faits de match', `${b.faitsOk || 0} sur ${b.faits || 0}`) : cas('Buts, passes', `${st.buts} ⚽ ${st.passes} 👟`)}${cas(eu ? 'Coupe · Europe' : 'Coupe', eu ? `${cp} · ${eu}` : cp)}</div></div>
    ${recordsBilanHTML()}
    ${pucesHTML([{ ico:'✅', et:b.gagne.length, nom:'Ce que tu as gagné', html:`<b>Ce que tu as gagné.</b>${L(b.gagne)}` }, { ico:'⚠️', et:b.perdu.length, nom:"Ce que ça t'a coûté", html:`<b>Ce que ça t'a coûté.</b>${L(b.perdu)}` },
      b.ambition && { ico:'🎯', et: b.ambition.note > 0 ? '✅' : b.ambition.note < 0 ? '❌' : '➖', nom:b.ambition.nom || "Ce que tu étais venu chercher", t:b.ambition.mot },
      { ico:'➡️', mot:'la suite', nom:'Ce qui vient', html:`<b>Ce qui vient.</b>${L(b.suite)}` }, act && { ico:'📊', mot:'terrain', nom:'Ta saison sur le terrain', html:act },
      s && (s.caps || s.notes.length) && { ico:'🌍', et:s.caps, nom:'La sélection', t:`${s.caps} sélection${s.caps > 1 ? 's' : ''}${s.buts ? `, ${s.buts} but${s.buts > 1 ? 's' : ''}` : ''}. ${s.dedans ? "Tu es toujours dans leurs plans." : "Ils ne t'ont pas gardé."}` },
      gensSaison() && { ico:'🤝', mot:'tes gens', nom:'Tes gens cette saison', html:gensSaison() }])}
    ${parcoursHTML()}${livreHTML()}
    ${barreHTML([voletEff(), voletClas()])}
    <div class="card"><div class="btn-row" style="margin-top:2px"><button class="btn" onclick="ouvrirEte()">L'été →</button></div></div>`;
}

/* ---------------- la trêve ---------------- */
/* LE PARCOURS, UNE LIGNE PAR SAISON, DANS LES DEUX MODES (le propriétaire, 28/12/2026 :
   « dans la page de l'été où on a les propositions de club, tu peux remettre le
   parcours aussi ? »). Une seule fabrique : le bilan, les offres, la fin de carrière et
   les titres du journal lisent les mêmes lignes. */
function trophees(a){
  return `${a.pos === 1 && a.div !== 2 && !a.vire && !a.parti ? ' 🏆' : ''}${a.coupe ? ' 🏅' : ''}${a.euro ? ' ⭐' : ''}`;
}
const drapeauDe = a => a.pays && a.pays !== 'FR' ? (PAYS[a.pays] || {}).dr + ' ' : '';
const saisonCourte = an => `${String(an).slice(2)}-${String(an + 1).slice(2)}`;
function ligneSaison(a){
  const coach = S.mode === 'coach';
  const place = a.pos ? rangOrd(a.pos) + (a.div === 2 ? ' D2' : '') : '';
  const dit = coach
    ? [`${a.v}V ${a.n}N ${a.d}D`, `objectif ${rangOrd(a.objectif)}`, a.vire ? 'remercié en route' : a.parti ? `parti à la ${a.journee}ᵉ journée` : '', arSaison(a) ? '💢 laissé dans le rouge' : '']
    : [place, `${a.matchs} match${a.matchs > 1 ? 's' : ''}`, a.be != null ? `${a.be} encaissé${a.be > 1 ? 's' : ''}` : '', a.buts ? `${a.buts} but${a.buts > 1 ? 's' : ''}` : ''];
  return `<div><span class="p">${saisonCourte(a.annee)}</span>
    <span>${drapeauDe(a)}${esc(a.club)}${trophees(a)} <i>${dit.filter(Boolean).join(' · ')}</i></span>
    <span class="n">${coach ? place : a.note == null ? '—' : virg(a.note)}</span></div>`;
}
/* TA QUALITÉ ET TON DÉFAUT NE CHANGENT JAMAIS (28/12/2026) : ils n'ont rien à faire dans
   « Ta situation », qui dit ce qui bouge. Ils sont avec le parcours et en tête du journal,
   dans les deux modes. */
function ceQueTuEsHTML(){
  const m = S.moi || {}, coach = S.mode === 'coach';
  const q = (coach ? CQUALITES : QUALITES).find(x => m.qual && x.id === m.qual.id);
  const f = (coach ? CDEFAUTS : DEFAUTS).find(x => m.def && x.id === m.def.id);
  const axe = x => coach ? CAXE_MOT[x.axe] : motAxe(x.axe);
  const c = (ico, x, ton) => x && { ico, t:x.nom, m:axe(x), s: coach ? x.t : x.dit, ton };
  return q || f ? lisHTML([c('⭐', q), c('🔻', f)]) : '';
}
function parcoursLignes(){
  return `${ceQueTuEsHTML()}<div class="notes parcours">${((S.carriere && S.carriere.annees) || []).map(ligneSaison).join('')}</div>`;
}
/* Une carrière de gardien se compte en arrêts et en buts encaissés, à condition que toutes ses
   saisons les portent : un total qui oublie des années serait faux. */
function garCarriere(){
  const l = (S.carriere && S.carriere.annees) || [];
  if (S.mode === 'coach' || !S.moi || S.moi.poste !== 'G' || !l.length || l.some(a => a.matchs && a.be == null)) return null;
  const t = k => l.reduce((a, y) => a + (y[k] || 0), 0);
  return { ar:t('ar'), be:t('be'), cs:t('cs') };
}
function parcoursHTML(ouvert){
  const c = S.carriere;
  if (!c || !(c.annees || []).length) return '';
  const nb = (n, m) => n ? `${n} ${m}${n > 1 ? 's' : ''}` : '';
  const moy = S.mode === 'coach' ? null : moyCarriere();
  const gar = garCarriere();
  const bas = S.mode === 'coach'
    ? [c.virages ? `${c.virages} fois remercié` : 'jamais remercié']
    : [`${c.matchs} matchs`, ...(gar ? motGardien(gar) : []), nb(c.buts, 'but'), nb(c.passes, 'passe') && nb(c.passes, 'passe') + ' déc.',
      moy == null ? '' : `${virg(Math.round(moy * 100) / 100)} de moyenne`];
  return `<details class="fold"${ouvert ? ' open' : ''}><summary>Ton parcours <i>${[nb(c.saisons, 'saison'), nb(c.clubs.length, 'club'),
      nb(c.titres, 'titre'), nb(c.coupes, 'coupe'), c.europes ? `${c.europes} Europe${c.europes > 1 ? 's' : ''}` : ''].filter(Boolean).join(' · ')}</i></summary>
    ${parcoursLignes()}
    <p class="sub" style="margin:6px 0 0">${bas.filter(Boolean).join(' · ')}</p></details>`;
}
function ecranEte(){
  return `<div class="big-ico">☀️</div><h2>Six semaines à toi</h2>
    <p class="narr">Ce que tu choisis, tu le portes toute la saison prochaine.</p>
    ${ETE.map(e => optHTML(e.ico, e.nom, null, e.dit, `choisirEte('${e.id}')`)).join('')}`;
}
/* Les offres, une à la fois : on ne sait jamais si la suivante sera meilleure. */
function motClub(o){
  const f = o.force == null ? o : o.force;
  const d = o.div || (S.division || 1);
  const liste = d === (S.division || 1) ? (S.ligue.equipes || []) : (S.ligue.autre || []);
  const l = liste.map(x => x.force).sort((a, b) => b - a);
  const r = l.filter(x => x > f).length + 1;
  if (d === 2) return r <= 3 ? "Ils jouent la montée, et ils ont ce qu'il faut pour."
    : r <= 9 ? "Un club de l'échelon inférieur, ambitieux sans plus."
    : "Ils joueront le maintien, un étage plus bas.";
  return r <= 2 ? "Ils jouent le titre, et ils le disent."
    : r <= 6 ? "Le haut du tableau, et l'Europe en ligne de mire."
    : r <= 12 ? "Un club installé, sans histoire."
    : "Ils joueront le maintien, et ils le savent.";
}
function motPlace(f){
  const d = niveau() - f;
  return d >= 5 ? "Tu joues, et tout de suite. Ils t'appellent pour ça."
    : d >= -2 ? "Tu auras ta chance. À toi d'en faire quelque chose."
    : "Tu devras la prendre. Ils ont mieux que toi à ton poste.";
}
/* Ce que vaut une proposition, en mots : jamais « 12 % de plus », toujours ce que
   ça change pour toi. */
function motSalaire(v){
  const r = v / Math.max(.004, S.salaire || .004);
  return r > 1.8 ? "Et ils mettent le paquet : tu n'as jamais vu une somme pareille."
    : r > 1.15 ? "Ils paient mieux que ce que tu touches aujourd'hui."
    : r > .85 ? "Côté salaire, ce sera à peu près pareil."
    : "Tu y perdrais de l'argent, et ils le savent.";
}
/* Le bouton pour arrêter quand on l'a décidé. Il vit sur l'écran des offres parce que
   c'est le seul moment où l'on choisit déjà où l'on joue l'année suivante — et il est en
   deux temps, sur le même bouton, pour qu'une carrière ne parte pas sur un clic de
   travers. `fn` est `raccrocher` ou `cRaccrocher` selon le mode. */
function raccrocherHTML(fn){
  if (!S.raccroche) return `<div class="btn-row">
    <button class="btn ghost" onclick="${fn}()">🏁 Raccrocher</button></div>`;
  /* Le bouton qui reste sous le doigt est celui qui **annule** : un double-tap sur le
     premier ne peut plus terminer une carrière. Arrêter demande d'aller chercher
     l'autre, qui est ailleurs et qui est rouge. */
  return `<p class="sub">Un clic de plus et c'est fini : la carrière s'arrête là et tu lis
    ce qu'il en reste.</p>
    <div class="btn-row">
      <button class="btn" onclick="annulerRaccroche()">Non, je continue</button></div>
    <div class="btn-row">
      <button class="btn danger" onclick="${fn}()">🏁 Oui, j'arrête ma carrière</button></div>`;
}
/* LA NÉGOCIATION, À L'ÉCRAN — partagée par les deux modes. Avant : ce que ton agent
   lit, et les deux demandes possibles. Après : la réponse du club, qui reste affichée
   tant qu'on regarde cette offre. Une seule tentative par offre. */
function negoDitHTML(){
  return S.negoDit ? noteHTML('📵 ' + S.negoDit, 'mal') : '';
}
function negoHTML(o){
  if (o.nego) return noteHTML('🤝 ' + o.nego.t);
  const coach = S.mode === 'coach', cl = clauseNego(), plus = Math.round(o.salaire * (1 + NEGO_PLUS) * 1000) / 1000;
  const b = (t, s, q) => `<button onclick="negocier('${q}')">${esc(t)}<small>${esc(s)}</small></button>`;
  /* La clause du coach fait doublon avec une promesse « carte blanche » : on ne la propose pas. */
  const l = [b('💰 Demander plus', `${sous(plus)}/an`, 'plus')];
  if (!(coach && o.promesse === 'budget')) l.push(b(`${cl.ico} ${cl.t}`, coach ? 'plus pour recruter' : 'le coach part de plus haut', 'clause'));
  if (coach && !(o.actuel && S.staffClause === S.club.nom)){ const cs = clauseNego('staff'); l.push(b(`${cs.ico} ${cs.t}`, 'une enveloppe plus grande', 'staff')); }
  return `<h3>Négocier, une seule fois</h3>
    <p class="sub">🤝 ${esc(motAgentNego(o))} ${o.actuel ? 'Ils peuvent refuser net' : 'Ils peuvent raccrocher'}, et ${coach ? 'le président' : 'le club'} s'en souviendra.</p>
    <div class="deux">${l.map((x, i) => l.length === 3 && !i ? x.replace('<button', '<button class="large"') : x).join('')}</div>`;
}
/* Ce que ton agent n'a pas obtenu, et ce qu'il est allé chercher : dits sur l'écran des
   offres, dans les deux modes. */
function agentEchecHTML(){
  const e = S.agentEchec;
  return e && e.annee === S.annee ? noteHTML('🤝 ' + e.t) : '';
}
function cibleHTML(o){
  return o && o.cible ? parleHTML(motCible(o)) : '';
}
function ecranOffres(){
  const o = offreCourante();
  const ent = offreEntrante();
  const reste = (S.offres || []).length - (S.offreIdx || 0);
  if (!o) return `<div class="card">
    <div class="big-ico">📞</div>
    <h2>Plus personne n'appelle</h2>
    ${negoDitHTML()}${agentEchecHTML()}
    <p class="narr">${S.negoDit ? `Il n'y a plus d'autre proposition.`
      : `${esc(S.club.nom)} n'a pas prolongé, et aucun club n'est venu. Il va falloir trouver autre chose.`}</p>
    ${situationTete()}
    <div class="btn-row"><button class="btn" onclick="finCarriere('personne')">Arrêter là</button></div>
  </div>${parcoursHTML(true)}${liensJournal()}`;
  /* Sous contrat, deux onglets : le club qui appelle (une offre à la fois, comme
     avant) et ton club. Sans appel, on est directement chez ton club. */
  const onglets = !S.libre && ent ? `<div class="tris">
    <button class="tri${o.actuel ? '' : ' on'}" onclick="voirOffreClub(false)">📞 ${ent.pays ? (PAYS[ent.pays] || {}).dr + ' ' : ''}${esc(ent.nom)}</button>
    <button class="tri${o.actuel ? ' on' : ''}" onclick="voirOffreClub(true)">✍️ Ton club</button></div>` : '';
  if (o.actuel){
    const r = S.salaire ? o.salaire / S.salaire : 1;
    const nb = S.stats.notes.length;
    return `<div class="card">
    <div class="step">${ent ? (reste > 1 ? "Des clubs ont appelé" : "Un club a appelé") : S.negoDit ? "Plus d'autre proposition" : "Personne d'autre n'a appelé"}</div>
    ${onglets}
    <div class="big-ico">✍️</div>
    <h2>Ton club · ${esc(o.nom)}</h2>
    ${negoDitHTML()}${agentEchecHTML()}
    ${cibleHTML(o)}
    <p class="narr">Ce que ${esc(o.nom)} met sur la table pour que tu restes. Le montant suit ce que le club pense de toi.${ent || S.negoDit ? '' : ' Aucun autre club n\'a appelé cet été : tu as une saison pour changer ça.'}</p>
    ${quatHTML([{ k:'Pour rester', v:`${esc(sous(o.salaire))}/an${r >= 1.06 ? ' ▲' : r <= .94 ? ' ▼' : ''}`, s:`tu touches ${esc(sous(S.salaire || 0))}` },
      { k:'Ta saison', v:`${S.stats.matchs} match${S.stats.matchs > 1 ? 's' : ''}`, s: nb ? `${virg(moyenneNotes())} de moyenne` : '' },
      { k:'La division', v:esc(nomDivision(o.div)) }, { k:'Le club', v:esc(dire('club')) }])}
    ${situationTete()}
    ${negoHTML(o)}
    <p class="sub">${ent ? `L'offre de ${esc(ent.nom)} est dans l'autre onglet : rester, c'est la laisser.` : "Si tu restes, c'est à ce prix-là."}</p>
    <div class="btn-row"><button class="btn" onclick="resterAuClub()">Rester à ${esc(o.nom)}</button></div>
    ${raccrocherHTML('raccrocher')}
  </div>${parcoursHTML(true)}${liensJournal()}`;
  }
  const club = S.libre ? null : offreClub();
  return `<div class="card">
    <div class="step">${reste > 1 ? "Une proposition parmi d'autres" : 'Une proposition'}</div>
    ${onglets}
    <div class="big-ico">📞</div>
    <h2>${esc(o.nom)}</h2>
    ${quatHTML([o.salaire && { k:'Salaire', v:`${esc(sous(o.salaire))}/an`, s:`${o.ans} ans, tu touches ${esc(sous(S.salaire || 0))}` },
      { k:'La division', v: o.pays ? `${PAYS[o.pays].dr} ${esc(nomChampionnat(o.pays, S.annee))}` : esc(nomDivision(o.div)) },
      club && { k:'Ton club propose', v:`${esc(sous(club.salaire))}/an`, s:'pour rester' }])}
    ${cibleHTML(o)}${passeHTML(o)}
    ${o.pays ? `<div class="dit"><div class="dh">🧳 Changer de pays</div>${pills(effetsEtranger(o))}</div>` : ''}
    ${negoDitHTML()}${agentEchecHTML()}
    <div class="dit">${lisHTML([{ ico:'🏟️', s:motClub(o) }, { ico:'🎯', s:motPlace(o.force) }, o.salaire && { ico:'💰', s:motSalaire(o.salaire) }])}</div>
    ${situationTete()}
    ${negoHTML(o)}
    ${S.libre ? `<p class="sub">${esc(S.club.nom)} n'a pas prolongé : tu n'as pas de club si tu refuses tout.</p>`
      : ''}
    <div class="btn-row">
      <button class="btn ghost" onclick="passerOffre()">Refuser</button>
      <button class="btn" onclick="signerOffre()">Signer</button></div>
    ${raccrocherHTML('raccrocher')}
  </div>${parcoursHTML(true)}${liensJournal()}`;
}
/* ================== L'ÉCRAN DU MERCATO ==================
   Le mercato d'un joueur n'est pas un marché qu'on opère, c'est un marché qu'on
   **subit** : on lit qui arrive, qui part, ce que ça fait à sa place dans la
   hiérarchie du poste — puis on décide quoi en faire. L'écran est donc une lecture
   suivie d'une décision, et après la décision, ce qu'elle a produit. */
function mvtHTML(l, sens){
  return `<div class="mvts">${l.map(m => `<div class="${sens}">
    <span class="i">${sens === 'in' ? '⬅' : '➡'}</span>
    <span><b>${esc(m.nom)}</b> <i>${esc(POSTES.find(p => p.id === (m.poste || m.p)) ? POSTES.find(p => p.id === (m.poste || m.p)).nom.toLowerCase() : '')}${m.age ? `, ${m.age} ans` : ''} — ${sens === 'in'
      ? (m.retour ? `rentre de son prêt à ${esc(m.de)} : ${esc(m.bilan)}` : m.cle === 'pret' ? `arrive en prêt ${esc(cDe(m.de))}` : m.de ? `arrive de ${esc(m.de)}${m.div && m.div !== (S.division || 1) ? ` (${esc(abrDivision(m.div))})` : ''}`
        : m.via ? `arrive de ${esc(m.via)}` : m.etranger ? "arrive de l'étranger" : 'sort du centre de formation')
      : (m.vers ? `part à ${esc(m.vers)}${m.div && m.div !== (S.division || 1) ? ` (${esc(abrDivision(m.div))})` : ''}`
        : m.age >= 33 && !m.libre ? 'raccroche' : "part à l'étranger")}${m.somme ? ` · <b>${esc(m.somme)}</b>` : ''}</i></span>
  </div>`).join('')}</div>`;
}
function ecranMercato(){
  const M = S.mercato || {};
  /* Les arrivées : celles qui viennent d'un club nommé le disent, les autres sortent
     du centre de formation — c'est la même liste, et elle ne mélange rien. */
  const achats = {};
  (M.achats || []).forEach(a => achats[a.nom] = a);
  const arrivees = (M.arrivees || []).map(a => ({ ...a, ...(achats[a.nom] || {}) }));
  const ventes = {};
  (M.ventes || []).forEach(v => ventes[v.nom] = v);
  const departs = (M.partis || []).map(x => ventes[x.nom] || x);
  const bouge = arrivees.length || departs.length;
  const fait = !!M.choix;
  return `<div class="card no-sticky">
    <div class="big-ico">🔁</div>
    <h2>${fait ? esc(M.choix.nom) : "L'été de ton club"}</h2>
    ${fait ? causerHTML(M.suite) : `<p class="narr">${M.reste
      ? `Le groupe que tu retrouveras en août n'est pas celui que tu as quitté en mai.`
      : `Tu arrives. Le vestiaire, lui, était déjà là.`}</p>`}
    ${bouge ? `<h3>Ce que le club a fait</h3>
      ${arrivees.length ? mvtHTML(arrivees, 'in') : ''}
      ${departs.length ? mvtHTML(departs, 'out') : ''}` : `<p class="sub">Rien n'a bougé au club cet été.</p>`}
    <h3>Ta place</h3>
    <p class="narr">${esc(direMercatoPlace())}</p>
    ${(M.montent || []).length || (M.descendent || []).length ? `<h3>Les divisions</h3>
      <p class="sub">${(M.montent || []).length ? `Montent : ${esc((M.montent || []).join(', '))}.` : ''}
        ${(M.descendent || []).length ? ` Descendent : ${esc((M.descendent || []).join(', '))}.` : ''}</p>` : ''}
    ${(M.ailleurs || []).length ? `<details class="fold"><summary>Le mercato des autres</summary>
      <div class="mvts">${M.ailleurs.map(m => `<div>
        <span class="i">🔁</span><span><b>${esc(m.nom)}</b> <i>${m.age} ans — ${esc(m.de || m.via || "l'étranger")} → ${esc(m.vers || "l'étranger")}</i></span></div>`).join('')}</div>
      </details>` : ''}
    ${fait ? `<div class="btn-row"><button class="btn" onclick="finirMercato()">La saison qui vient →</button></div>`
      : `<h3>Ce que tu fais de juillet</h3>
        ${MERCATO_CHOIX.map(c => optHTML(c.ico, c.nom, null, c.dit, `choisirMercato('${c.id}')`)).join('')}`}
  </div>`;
}

/* ================== L'ÉCRAN DE LA VIE ==================
   Le dernier temps de l'intersaison, et le seul qui ne parle pas de football. C'est
   ici que l'argent devient quelque chose : ce que la saison a rapporté, ce qu'il y a
   sur le compte, ce qu'on en fait — et les chantiers, qui sont la seule chose du jeu
   qui survit à la carrière. */
/* ========== LA BOUTIQUE, À L'ÉCRAN ==========
   Un seul bloc, deux endroits : l'été (l'écran de la vie) et la trêve d'hiver. Il montre
   ce qu'on a déjà — parce que c'est ça qu'on ne voyait nulle part — puis ce qui est en
   vente, et il grise ce qu'on ne peut pas se payer au lieu de le cacher : savoir qu'une
   école de foot coûte trois fois ce qu'on a est une information. */
/* LE BANDEAU DE LA VIE (le propriétaire, 21/12/2026 : « garder la ligne du haut comme
   on a fait pour le mercato, où il y a les infos importantes qui restent… et après le
   reste défile en dessous. Et du coup j'ai toujours l'information dont j'ai besoin sous
   les yeux quand je veux faire le choix »). Partagé par les deux modes, sur l'écran de
   la vie et sur la trêve : ce que la saison rapporte, ce qu'on a de côté, ce qu'on a
   déjà (et ce que ça coûte chaque année), ce qu'on a construit. Il remplace les trois
   tuiles du haut et la liste « Ce que tu as déjà construit », qui disaient la même chose. */
function vieBandeauHTML(o){
  const ico = l => l.length
    ? `<span class="vicos">${l.map(x => `<span title="${esc(x.nom)}">${esc(x.ico)}</span>`).join('')}</span>`
    : `<i class="sub">rien</i>`;
  const ent = (S.vie && S.vie.entretien) || 0;
  return `<div class="mbandeau vbandeau">
    <span class="mcase"><i class="ml">${esc(o.saisonLabel)}</i><span>💶 <b class="money">${esc(sous(o.saison || 0))}</b></span></span>
    <span class="mcase"><i class="ml">De côté</i><span>🏦 <b class="money">${esc(sous(S.argent || 0))}</b></span></span>
    <span class="mcase"><i class="ml">Déjà à toi</i>${ico(o.possede)}${ent ? `<i class="sub mtol">${esc(sous(ent))} par an</i>` : ''}</span>
    <span class="mcase"><i class="ml">Construit</i>${ico(o.construit)}</span>
  </div>`;
}
function vieBandeauJoueur(saison, label){
  const v = S.vie || {};
  return vieBandeauHTML({ saison, saisonLabel: label,
    possede: [...BOUTIQUE.filter(c => aAchat(c.id)).map(c => ({ ico:c.ico, nom:nomStaff(c) })),
      ...PETITES.filter(c => aPetite(c.id)).map(c => ({ ico:c.ico, nom:c.nom }))],
    construit: (v.chantiers || []).filter(x => !x.coule)
      .map(x => ({ ico:(CHANTIERS.find(c => c.id === x.id) || {}).ico || '✅', nom:x.nom })) });
}
/* LA BOUTIQUE EN RAYONS (29/12/2026) : mille mots à l'écran, deux fois par saison. Trois
   blocs repliés, avec ce qui est à ta portée écrit dessus ; un article dit son prix et ce
   qu'il change. */
/* `prix` : ce qu'on affiche quand ce n'est pas la somme à payer tout de suite (un salaire). */
function articleHTML(c, q, prise, onclick, suffixe, prix, non){
  const peut = !non && q <= (S.argent || 0);
  return prise ? `<div class="mvts" data-a="${esc(c.nom)}"><div class="in"><span class="i">${esc(c.ico)}</span>
      <span><b>${esc(c.nom)}</b> <i>${esc(suffixe || c.quoi || '')}</i></span></div></div>`
    : `<div data-a="${esc(c.nom)}">` + optHTML(c.ico, c.nom, prix || sous(q), c.dit, peut ? onclick : null,
        peut ? '' : non || `Il te manque ${sous(Math.round((q - (S.argent || 0)) * 1000) / 1000)}.`) + '</div>';
}
function rayonHTML(titre, l){
  const n = l.filter(x => x.ok).length, p = l.filter(x => x.pris).length;
  return `<details class="fold"><summary>${esc(titre)} <i>${[p ? `${p} à toi` : '', n ? `${n} à ta portée` : 'rien à ta portée'].filter(Boolean).join(' · ')}</i></summary>${l.map(x => x.html).join('')}</details>`;
}
/* TON STAFF, ET LE CRAN D'APRÈS (le propriétaire, 30/12/2026 : « je ne peux pas améliorer mon
   staff en mode joueur »). Une rangée par métier, la même dans la boutique et dans « Situation »,
   toute l'année : qui c'est, ce qu'il change, ses étoiles, et le prix du cran suivant. On touche
   la rangée pour voir ce que ça donnerait ; rien ne se paie du premier coup. */
function staffJoueurHTML(){
  const paye = clubPaieStaff();
  const rang = c => {
    const n = nivStaff(c.id), x = niveauDe(c, n + 1), p = n ? pers(c.id) : null, q = x ? coutMonter(c.id, n + 1) : 0, att = n && x && aGrandi(c.id), ok = x && !att && q <= (S.argent || 0);
    const mal = p && (p.absent || p.lien < G_SUIT);
    return `<button class="li${mal ? ' mal' : ''}${n ? '' : ' vide'}" data-staff="${c.id}" aria-expanded="false" onclick="direStaffPlus(this)"><span class="i">${c.ico}</span><span>${
      p ? `<b>${esc(p.nom)}</b> <u>${esc(gMeta(c.id).m)}</u><small>${esc(p.absent ? "absent en ce moment" : maj1(quoiStaff(c)) + (p.lien < G_SUIT ? ", mais il regarde ailleurs" : ''))}</small>`
        : `<b>${esc(maj1(gMeta(c.id).m))}</b><small>Personne pour l'instant</small>`}</span><em>${n ? '★'.repeat(n) + '☆'.repeat(c.niv.length - n) : '☆'.repeat(c.niv.length)}<span class="cran${ok ? ' ok' : ''}">${
      att ? 'une étoile par an' : x ? `${n ? '⬆️' : '＋'} ${esc(sous(x.prix))} par an` : 'au maximum'}</span></em></button><div class="plus" hidden>${
      x ? articleHTML({ ico: n ? '⬆️' : c.ico, nom:x.nom, dit:[{ c:'foot', t:`✨ ${x.quoi}` },
        ...(n ? [{ c:'neutre', t:`💶 au lieu de ${sous(salaireStaff(c))} par an` }] : []),
        ...(paye ? [{ c:'foot', t:"🏟️ ton club prend la suite en juin" }] : []),
        ...(att ? [] : [{ c:'risk', t:`💰 ${sous(q)} aujourd'hui, jusqu'en juin` }])] }, q, false, `monterStaffBoutique('${c.id}')`, null, `${sous(x.prix)} par an`, att ? `${p.prenom} a déjà progressé cette année. La suite l'été prochain.` : '')
        : `<p class="sub">Il n'y a pas mieux.</p>`}</div>`;
  };
  const a = BOUTIQUE.filter(c => nivStaff(c.id)), b = BOUTIQUE.filter(c => !nivStaff(c.id));
  return `<div class="lis stf">${a.concat(b).map(rang).join('')}</div>`;
}
function direStaffPlus(b){
  const o = b.getAttribute('aria-expanded') === 'true';
  [...b.parentElement.children].forEach(x => { if (x.dataset.staff) x.setAttribute('aria-expanded', 'false'); else x.hidden = true; });
  b.setAttribute('aria-expanded', String(!o)); b.nextElementSibling.hidden = o;
}
/* Après un achat, on reste où l'on était : la case rouverte, la même rangée au même endroit. */
function apresAchatStaff(id, t){
  const q = () => [...document.querySelectorAll(`[data-staff="${id}"]`)].find(x => x.offsetParent), b0 = q(), haut = b0 ? b0.getBoundingClientRect().top : null;
  rendreSurPlace();
  if (!q()){ const c = [...document.querySelectorAll('.ce')].find(x => (x.querySelector('template') || {}).innerHTML && x.querySelector('template').innerHTML.includes('data-staff=')); if (c) direPuce(c); }
  const b1 = q(); if (!b1) return;
  if (haut != null) window.scrollTo(0, window.scrollY + b1.getBoundingClientRect().top - haut);
  b1.insertAdjacentHTML('afterend', `<p class="sub fait">✅ ${esc(t)}</p>`);
}
function boutiqueHTML(){
  const ch = (S.vie && S.vie.chantiers) || [];
  const art = (c, q, prise, onclick, suffixe) => ({ html: articleHTML(c, q, prise, onclick, suffixe), pris: prise, ok: !prise && q <= (S.argent || 0) });
  return `<h3>La boutique</h3>
    ${rayonHTML("Pour six mois", PETITES.map(c => art(c, coutPetite(c), aPetite(c.id), `acheterPetite('${c.id}')`,
      aPetite(c.id) ? `${c.quoi} — ${motReste(c.id)}` : null)))}
    ${rayonHTML("Tes gens, payés chaque année", BOUTIQUE.map((c, i) => { const x = niveauDe(c, nivStaff(c.id) + 1);
      return { pris: nivStaff(c.id) > 0, ok: !!x && !(nivStaff(c.id) && aGrandi(c.id)) && coutMonter(c.id, nivStaff(c.id) + 1) <= (S.argent || 0), html: i ? '' : staffJoueurHTML() }; }))}
    ${rayonHTML("Ce qui restera après", CHANTIERS.map(c => { const d = ch.find(x => x.id === c.id);
      return art(c, coutChantier(c), !!d, `choisirVie('${c.id}')`,
        d ? `depuis ${d.annee}${d.coule ? ' — a coulé' : ''}` : null); }))}`;
}
/* La réserve, derrière un clic : trois ou quatre noms qu'on ne lit pas chaque semaine. */


/* ========== LA TRÊVE D'HIVER ==========
   Le temps où l'on souffle au milieu de la saison. Il n'existait pas : trente-quatre
   journées d'affilée et un seul bilan en juin. On y lit la demi-saison, la boutique
   ouvre, et on décide de quinze jours. */
/* ---------------- un club appelle en janvier ---------------- */
function ecranTreve(){
  const t = S.treve || {};
  const fait = !!t.fait;
  const cl = classementTrie();
  const pos = cl.findIndex(e => e.nom === S.club.nom) + 1;
  const moy = moyenneNotes();
  return `<div class="card no-sticky">
    ${vieBandeauJoueur(S.avance || 0, "Versé à la trêve")}
    <div class="big-ico">${fait ? '🧳' : '❄️'}</div>
    <h2>${fait ? esc(t.fait.nom) : "Quinze jours sans match"}</h2>
    ${fait ? causerHTML(t.suite)
      : ''}
    <div class="stats">
      <div><div class="v">${S.stats.matchs}</div><div class="k">matchs</div></div>
      <div><div class="v">${S.stats.titus}</div><div class="k">titulaire</div></div>
      <div><div class="v">${S.stats.notes.length ? virg(Math.round(moy * 10) / 10) : '—'}</div><div class="k">moyenne</div></div>
      <div><div class="v">${pos || '—'}<span class="sur">ᵉ</span></div><div class="k">${esc(nomDivision())}</div></div>
    </div>
    ${t.suiteAchat ? `<p class="sub">${esc(t.suiteAchat)}</p>` : ''}
    ${fait ? `${boutiqueHTML()}
        <div class="btn-row"><button class="btn" onclick="finirTreve()">La reprise →</button></div>`
      : `<h3>Ces quinze jours</h3>
        ${TREVE.map(c => optHTML(c.ico, c.nom, null, c.dit, `choisirTreve('${c.id}')`)).join('')}`}
  </div>${liensJournal()}`;
}
function ecranVie(){
  const v = S.vie || { chantiers:[] };
  const fait = !!v.fait;
  const dispo = chantiersDispos();
  const primes = (v.primes || []);
  return `<div class="card no-sticky">
    ${vieBandeauJoueur(v.gagne || 0, "Cette saison")}
    <div class="big-ico">${fait ? '🤝' : '🏡'}</div>
    <h2>${fait ? esc(v.fait.nom) : "Ce que tu fais de tout ça"}</h2>
    ${fait ? causerHTML(v.suite) : ''}
    <div class="dit">${lisHTML([{ ico:'🏡', s:direProches() }, primes.length && { ico:'💶', s:`Tes primes : ${primes.join(', ')}.` }])}</div>
    ${gensEteHTML()}
    ${v.suiteAchat ? `<p class="sub">${esc(v.suiteAchat)}</p>` : ''}
    ${fait ? `${boutiqueHTML()}
        <div class="btn-row"><button class="btn" onclick="finirVie()">La saison qui vient →</button></div>`
      : `<h3>Et cette année</h3>
        ${VIE_CHOIX.map(c => optHTML(c.ico, c.nom, null,
          PART_VIE[c.id] ? ditAvecPrix(c.dit, prixVie(PART_VIE[c.id], baseVie()).q) : c.dit,
          `choisirVie('${c.id}')`)).join('')}
        ${boutiqueHTML()}`}
  </div>`;
}

/* Ce que l'été a changé en toi, en mots : jamais un chiffre d'axe à l'écran. */
function situationTete(){
  const g = S.progres || {};
  const monte = AXES.filter(a => g[a] > .8), baisse = AXES.filter(a => g[a] < -.8);
  const mot = { tech:'la technique', phys:'le physique', ment:'le mental', spec:'ton poste' };
  const l = [];
  if (monte.length) l.push(`Tu as pris de l'épaisseur : ${monte.map(a => mot[a]).join(', ')}.`);
  if (baisse.length) l.push(`Ça s'en va, aussi : ${baisse.map(a => mot[a]).join(', ')}.`);
  if (!l.length) l.push("Une année pour rien de plus, ni rien de moins.");
  if (S.partis && S.partis.length) l.push(`Au club : ${esc(S.partis.join(', '))} ${S.partis.length > 1 ? 'sont partis' : 'est parti'}.`);
  return `<p class="sub">${l.join(' ')}</p>`;
}
/* ---------------- le bilan de carrière ---------------- */
/* CE QU'IL RESTE QUAND LE FOOTBALL S'ARRÊTE. C'était le problème de fond du jeu
   (« on ne s'attache pas vraiment aux carrières, c'est un peu sans effet sauf quand
   c'est le jackpot ») : il n'y avait rien à lire ici que des chiffres de football. */
function vieFinaleHTML(){
  const v = S.vie || { chantiers:[] }, c = S.carriere || {};
  const amb = AMBITIONS.find(x => x.id === S.moi.ambition);
  const traces = (v.chantiers || []).filter(x => !x.coule);
  let jugement = '';
  if (amb){
    if (amb.id === 'gagner') jugement = c.titres + (c.coupes || 0) + (c.europes || 0) >= 3
      ? "Tu étais venu pour l'armoire à trophées. Elle est pleine."
      : c.titres + (c.coupes || 0) ? "Tu étais venu pour gagner. Tu as gagné, moins que tu ne l'avais rêvé."
      : "Tu étais venu pour gagner, et tu n'as rien gagné. Il faudra vivre avec.";
    else if (amb.id === 'proches') jugement = proches() >= 65
      ? "Tu voulais rester près des tiens. Ils sont toujours là, et ils savent pourquoi."
      : proches() >= 45 ? "Tu voulais rester près des tiens. Le métier en a pris une partie."
      : "Tu voulais rester près des tiens, et le football a tout pris.";
    else if (amb.id === 'argent') jugement = `Tu étais le premier de la famille à vivre de ça. Tu auras gagné ${esc(sous(c.gagne || 0))}.`;
    else jugement = traces.length >= 2
      ? "Tu voulais construire autre chose. Il en reste plus que des feuilles de match."
      : traces.length ? "Tu voulais construire autre chose. Il en reste une."
      : "Tu voulais construire autre chose, et tu n'as rien construit.";
  }
  return `<div class="bloc ${traces.length ? 'gagne' : ''}"><span class="i">🏡</span><div>
    <h4>Ce que tu laisses</h4>
    ${jugement ? `<p class="narr" style="margin:0 0 6px">${jugement}</p>` : ''}
    ${traces.length ? `<div class="mvts" style="margin:6px 0 0">${traces.map(x => `<div class="in">
      <span class="i">${esc((CHANTIERS.find(y => y.id === x.id) || {}).ico || '✅')}</span>
      <span><b>${esc(x.nom)}</b> <i>${esc(x.trace || '')}</i></span></div>`).join('')}</div>` : ''}
    <p class="sub" style="margin:6px 0 0">${esc(sous(S.argent || 0))} de côté · ${esc(direProches())}</p>
  </div></div>`;
}
function ecranCarriere(){
  const c = S.carriere || { saisons:0, matchs:0, buts:0, passes:0, titres:0, clubs:[], annees:[] };
  const moy = moyCarriere(), gar = garCarriere();
  const meilleure = (c.annees || []).slice().sort((a, b) => (b.note || 0) - (a.note || 0))[0];
  return `<div class="card no-sticky">
    <div class="step">${S.annee} · ${S.moi.age} ans · c'est fini</div>
    <div class="big-ico">🏁</div>
    <h2>Ce qu'il restera</h2>
    <p class="narr">${S.fin && S.fin.raison === 'tu as raccroché'
      ? "Tu t'es arrêté au moment que tu avais choisi. Tout le monde n'a pas ce luxe."
      : S.fin && S.fin.raison === 'personne'
      ? "Personne n'a rappelé. On ne décide pas toujours du moment."
      : "Tu as fait le tour. Il y a un âge où le corps tranche à ta place."}</p>
    <div class="stats">
      <div><div class="v">${c.saisons}</div><div class="k">saisons</div></div>
      <div><div class="v">${c.matchs}</div><div class="k">matchs</div></div>
      ${gar ? `<div><div class="v">${gar.ar}</div><div class="k">arrêts</div></div>
      <div><div class="v">${gar.cs}</div><div class="k">sans encaisser</div></div>` : `<div><div class="v">${c.buts}</div><div class="k">buts</div></div>
      <div><div class="v">${c.passes}</div><div class="k">passes déc.</div></div>`}
      <div><div class="v">${moy == null ? '—' : virg(Math.round(moy * 100) / 100)}</div><div class="k">moyenne</div></div>
      ${c.faits ? `<div><div class="v">${c.faitsOk}<span class="sur">/${c.faits}</span></div>
        <div class="k">faits de match</div></div>` : ''}
      <div><div class="v">${c.titres}${c.coupes ? `+${c.coupes}` : ''}${c.europes ? `+${c.europes}` : ''}</div>
        <div class="k">${[c.titres ? 'championnat' : '', c.coupes ? 'coupe' : '', c.europes ? 'europe' : ''].filter(Boolean).join(' · ') || 'trophée'}</div></div>
      ${c.caps ? `<div><div class="v">${c.caps}${c.butsSelec ? `·${c.butsSelec}` : ''}</div>
        <div class="k">sélections${c.butsSelec ? ' · buts' : ''}</div></div>` : ''}
    </div>
    ${meilleure ? `<div class="bloc gagne"><span class="i">⭐</span><div><h4>Ta saison</h4>
      <p class="narr" style="margin:0">${meilleure.annee}-${meilleure.annee + 1} à ${esc(meilleure.club)} : ${meilleure.matchs} matchs, ${gar ? motGardien(meilleure).slice(0, 2).join(', ') : `${meilleure.buts} but${meilleure.buts > 1 ? 's' : ''}`}${meilleure.note == null ? '' : `, ${virg(meilleure.note)} de moyenne`}${meilleure.pos ? `, ${rangOrd(meilleure.pos)} du championnat` : ''}.</p></div></div>` : ''}
    <h3>Saison par saison</h3>
    ${parcoursLignes()}
    <p class="sub">Les clubs : ${esc((c.clubs || []).join(', ')) || '—'}.</p>
    ${(c.pays || []).length > 1 ? `<p class="sub">Les pays : ${(c.pays || [])
      .map(p => `${(PAYS[p] || {}).dr || ''} ${esc(nomPays(p).replace(/^(la |l')/, ''))}`).join(' · ')}.</p>` : ''}
    ${debutFinalHTML()}
    ${filFinalHTML()}
    ${vieFinaleHTML()}
    ${gensFinalHTML()}
    <div class="btn-row"><button class="btn ghost" onclick="ouvrirJournal()">📓 Le journal</button>
      <button class="btn" onclick="recommencer()">Une autre carrière</button></div>
  </div>`;
}

/* ---------------- le journal ---------------- */
/* LE JOURNAL SE FEUILLETTE PAR SAISON (le propriétaire, 28/12/2026 : « le journal, il
   est très très dense, c'est compliqué de retrouver les infos »). Mesuré : 170 lignes
   par saison, dont les trois quarts sont des séances, des faits de match et des scores.
   Une saison est un bloc replié dont le titre est la ligne du parcours, et un filtre
   choisit ce qu'on y cherche ; au départ, seulement ce qui a changé la carrière. */
const JRN_ICO = { debut:'🎬', vestiaire:'✊', semaine:'🏋️', arret:'💬', moment:'⚡', match:'⚽', decouverte:'✨',
  saison:'🗓️', ete:'☀️', offre:'📞', mercato:'🔁', division:'🪜', argent:'💰', vie:'🏡', fin:'🏁',
  club:'🧢', coach:'📋', coupe:'🏅', euro:'⭐', trophee:'🏆', selection:'🎽', pays:'🧳', poste:'🎯', treve:'❄️' };
const JRN_FILTRES = [
  { id:'essentiel', t:"L'essentiel", k:['debut', 'saison', 'offre', 'pays', 'division', 'trophee', 'poste', 'coach', 'fin'] },
  { id:'matchs', t:"Résultats", k:['match', 'coupe', 'euro', 'trophee', 'selection'] },
  { id:'choix', t:"Choix", k:['arret', 'vestiaire', 'ete', 'treve'] },
  { id:'terrain', t:"En match", k:['moment'] },
  { id:'mercato', t:"Mercato", k:['mercato', 'club', 'offre'] },
  { id:'vie', t:"Argent et vie", k:['argent', 'vie'] },
  { id:'tout', t:"Tout", k:null }];
/* Une façon de regarder, pas une donnée de carrière : hors de la sauvegarde. */
let jrnFiltre = 'essentiel';
function filtrerJournal(id){ jrnFiltre = id; rendreSurPlace(); }
/* La ligne de journal sans ce que la colonne de gauche dit déjà. */
const jrnTexte = x => esc(String(x.txt || '').replace(/^J\d+ · /, ''));
function jrnTitre(annee){
  const l = ((S.carriere && S.carriere.annees) || []).filter(a => a.annee === annee);
  const der = l[l.length - 1];
  if (!der) return annee === S.annee ? `${esc(S.club.nom)} <i>en cours</i>` : '';
  const clubs = l.map(a => a.club).filter((x, i, t) => t.indexOf(x) === i);
  return `${clubs.map(esc).join(' → ')}${l.map(trophees).join('')} <i>${der.vire ? 'remercié' : der.pos ? rangOrd(der.pos) + (der.div === 2 ? ' D2' : '') : ''}</i>`;
}
function ecranJournal(){
  const f = JRN_FILTRES.find(x => x.id === jrnFiltre) || JRN_FILTRES[0];
  const ans = [];
  (S.journal || []).forEach(x => {
    let g = ans.find(y => y.annee === x.annee);
    if (!g){ g = { annee:x.annee, jours:[] }; ans.push(g); }
    if (f.k && !f.k.includes(x.type)) return;
    /* Un paquet par journée, dans l'ordre où c'est arrivé : l'été d'avant et l'été
       d'après portent le même numéro, donc on ne regroupe que ce qui se suit. */
    const j = x.j > JOURNEES ? 'été' : 'J' + x.j;
    let d = g.jours[g.jours.length - 1];
    if (!d || d.j !== j){ d = { j, l:[] }; g.jours.push(d); }
    d.l.push(x);
  });
  ans.reverse();
  return `<div class="card no-sticky">
    <h2>Le journal</h2>
    <details class="fold saison"><summary><b>Ce que tu es</b> ta qualité et ton défaut</summary>${ceQueTuEsHTML()}</details>
    <div class="tris">${JRN_FILTRES.map(x =>
      `<button class="tri${x.id === f.id ? ' on' : ''}" onclick="filtrerJournal('${x.id}')">${x.t}</button>`).join('')}</div>
    ${ans.map((g, i) => {
      const n = g.jours.reduce((a, d) => a + d.l.length, 0);
      return `<details class="fold saison"${i === 0 ? ' open' : ''}><summary><b>${saisonCourte(g.annee)}</b> ${jrnTitre(g.annee)}</summary>
        ${n ? `<div class="jrn">${g.jours.slice().reverse().map(d => d.l.map((x, k) =>
          `<div><span class="d">${k ? '' : d.j}</span><span>${JRN_ICO[x.type] || '•'}</span><span>${jrnTexte(x)}</span></div>`).join('')).join('')}</div>`
          : `<p class="sub" style="margin:0">Rien de ce côté-là cette saison.</p>`}</details>`;
    }).join('')}
    <div class="btn-row"><button class="btn" onclick="fermerJournal()">Revenir</button></div>
    <p class="sub" style="margin:12px 0 0">Les coulisses : <a href="labo.html" style="color:var(--gold-dim)">le banc d'essai</a>,
      qui rejoue des saisons en accéléré pour vérifier qu'aucune option n'écrase les autres.</p>
  </div>`;
}
let RETOUR = 'semaine';
function ouvrirJournal(){ jrnFiltre = 'essentiel'; RETOUR = S.ecran; S.ecran = 'journal'; rendre(); }
function fermerJournal(){ S.ecran = RETOUR; rendre(); }

function recommencer(){
  /* Une carrière finie reste dans « Mes parties » : on peut la relire. */
  nouvellePartieACote();
}

/* ---------------- démarrage ---------------- */
function demarrer(){
  CLE = cleActive();
  const d = charger();
  if (d){ S = d;
    /* DEUX MODES, DEUX REPRISES. `syncClubSq()` et `niveau()` lisent `S.moi.base.tech`
       et ajoutent une ligne « moi » à l'effectif du club : appliqués à une partie
       d'entraîneur·euse, le premier inventait un joueur qui n'existe pas et le second
       rendait NaN. Chaque mode relit sa propre partie. */
    if (S.mode === 'coach'){
      if (S.ecran === 'journal') S.ecran = 'csemaine';
      cLireEffectif();
      if (!S.salaire) poserSalaire(cSalaire());
      if (S.objectif == null) cPoserObjectif();
      if (S.vie) cMajEntretien();
      cReparerJuin();
      if (S.marche && !S.marche.fini) { cCalerDemandes(S.marche.demandes); rivNettoyer(); }   // un mercato ouvert avant le 01/01/2027
    } else {
      if (S.ecran === 'journal') S.ecran = 'semaine';
      /* Ton club n'a qu'un effectif : le tien. Une sauvegarde d'avant le mercato en
         portait deux (le fantôme de la ligue et le vrai) ; c'est ici que ça se règle. */
      if (S.equipe && S.equipe.length) syncClubSq();
      /* Le salaire d'une carrière d'avant l'argent : ce qu'elle vaudrait aujourd'hui. */
      if (!S.salaire) poserSalaire(salaireDe(niveau(), S.moi.age, S.club.force, S.division || 1));
      if (S.vie) majEntretien();   // le staff se paie au salaire depuis le 31/12/2026
    } }
  /* Une création abandonnée, ou une partie illisible : on montre les autres plutôt que
     l'écran vide d'une première fois. */
  else if (typeof lesParties === 'function' && lesParties().length) VUE_PARTIES = true;
  rendre();
  if (typeof remplirLivre === 'function') remplirLivre().catch(() => {});
}
