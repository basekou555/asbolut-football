/* ========== LE MOIS DE JANVIER (joueur·euse) ==========
   (le propriétaire, 30/12/2026 : « T'es sûr d'avoir mis le mercato d'hiver pour les joueurs ? »,
   puis « code le mois de janvier »). Il existait, mais on ne le voyait pas : une offre un hiver
   sur trois, et rien à l'écran les autres années. Désormais, chaque hiver où l'époque a un
   mercato : ton club bouge à ton poste, ton agent te demande ce que tu veux, et si personne
   n'appelle l'écran dit pourquoi.
   Règle tenue : ce que l'écran annonce est vrai. Celui qui arrive ou qui part est un vrai
   joueur d'un vrai club, et il change ta place dès la semaine d'après. */
const JANVIER = [
  { id:'cherche', ico:'📞', nom:"Trouve-moi un club",
    dit:[{ c:'foot', t:"🚪 jusqu'à trois clubs, ici ou à l'étranger" }, { c:'risk', t:"🎽 si ça se sait, ton coach t'en voudra" }] },
  { id:'ecoute', ico:'👂', nom:"Écoute ce qui se présente",
    dit:[{ c:'foot', t:"🤫 personne ne le saura" }, { c:'risk', t:"🔇 peut-être rien du tout" }] },
  { id:'reste', ico:'🤝', nom:"Je reste",
    dit:[{ c:'foot', t:"🎽 ton coach et ton club l'apprennent" }, { c:'risk', t:"📞 ton agent, un peu moins" }] },
];
function jaOuvert(){ return typeof eraHasWinterMercato === 'function' && !!eraHasWinterMercato(S.annee + 1); }
/* Ta saison jusqu'ici, vue par ceux qui recrutent. */
function jaCas(){
  if (S.stats.titus < S.journee * .35) return 'peu';
  return S.stats.notes.length >= 8 && moyenneNotes() >= 6 ? 'haut' : 'lat';
}
function ouvrirJanvier(){
  if (!jaOuvert() || !(S.ligue.equipes || []).length) return false;
  const avant = monRang().rang, m = jaMouvement();
  S.janvier = { etape:'agent', club:m, avant, offres:[], idx:0 };
  S.ecran = 'hiver'; return true;
}

/* ---------- ce que ton club fait à ton poste ---------- */
/* Ceux dont une histoire en cours parle encore ne s'en vont pas en plein hiver. */
function jaIntouchable(nom){
  if (nom === S.capitaine) return true;
  return JSON.stringify([S.debut, S.fils, S.eleve, S.dette, S.froid, S.oublis, S.promesses, S.duels]).includes(`"${nom}"`);
}
function jaRanger(l){
  const nb = S.moi.poste === 'G' ? 1 : 2;
  l.sort((a, b) => b.niv - a.niv);
  S.concurrents = l.slice(0, nb);
  S.equipe = S.equipe.filter(j => j.poste !== S.moi.poste).concat(l.slice(nb));
}
function jaJoueur(j){
  return { nom:j.n, poste:j.p, age:j.a, niv:Math.round(j.v), pot:j.t, forme:0, blesse:0, susp:0, prog:0, note:null, noteR:null, rancune:0,
    sum:0, nb:0, sW:0, sumR:0, nbR:0, sB:0, sP:0, sJ:0, sRC:0, sMin:0 };
}
function jaMouvement(){
  const e = monClub(), po = S.moi.poste; if (!e) return null;
  const l = S.concurrents.concat(S.equipe.filter(j => j.poste === po));
  l.forEach(j => { j.poste = po; j.susp = j.susp || 0; });
  const n = niveau(), cas = jaCas(), long = S.etats.blessure > 5, moitie = po === 'G' ? .5 : 1;
  const pArr = (long ? .5 : cas === 'peu' ? .16 : cas === 'lat' ? .26 : .12) * moitie;
  const devant = l.filter(j => j.niv > n && !jaIntouchable(j.nom));
  const pDep = devant.length ? (cas === 'peu' ? .3 : .2) * moitie : 0;
  const r = Math.random(), autres = sansRival(S.ligue.equipes).filter(x => x.nom !== S.club.nom), pris = nomsPris();
  let out = null;
  if (r < pArr){
    const sort = l.filter(j => !jaIntouchable(j.nom)).sort((a, b) => a.niv - b.niv)[0]; if (!sort) return null;
    const c = [];
    autres.filter(x => x.force <= e.force + 2).forEach(x => { const q = x.sq.filter(j => j.p === po);
      if (q.length > FORMATION[po]) q.forEach(j => { if (j.v >= e.force - 1 && j.v <= e.force + 6 && !j.pr) c.push({ x, j }); }); });
    const k = c.length && Math.random() < .75 ? pick(c) : null;
    const nv = k ? k.j : recrue(po, e.force + rnd(0, 5), pris);
    if (k){ k.x.sq.splice(k.x.sq.indexOf(k.j), 1); quitter(k.j, k.x.nom, e.nom);
      k.x.sq.push({ n:sort.nom, p:po, a:sort.age, v:sort.niv, t:sort.pot == null ? potDe(sort.niv, sort.age) : sort.pot });
      k.x.force = forceEffectif(k.x.sq); }
    jaRanger(l.filter(j => j !== sort).concat(jaJoueur(nv)));
    out = { arrive:{ nom:nv.n, poste:po, age:nv.a, de:k ? k.x.nom : null, etranger:!k }, part:{ nom:sort.nom, poste:po, age:sort.age, vers:k ? k.x.nom : null, libre:true },
      fort: nv.v > n, long };
    jrn('mercato', `En janvier, ${S.club.nom} prend ${nv.n} à ton poste${k ? ` (${k.x.nom})` : ", venu de l'étranger"}. ${sort.nom} s'en va.`);
  } else if (r < pArr + pDep){
    const j = devant.sort((a, b) => b.niv - a.niv)[0];
    const c = autres.filter(x => x.force >= e.force - 1 && x.sq.filter(q => q.p === po && q.v > j.niv).length < FORMATION[po]);
    const x = c.length && Math.random() < .7 ? pick(c) : null;
    quitter(j, e.nom, x && x.nom);
    if (x){ x.sq.push({ n:j.nom, p:po, a:j.age, v:j.niv, t:j.pot == null ? potDe(j.niv, j.age) : j.pot }); pousserDehors(x, po, []); x.force = forceEffectif(x.sq); }
    const g = jeuneDuCentre(po, e, pris);
    jaRanger(l.filter(q => q !== j).concat(jaJoueur(g)));
    out = { arrive:{ nom:g.n, poste:po, age:g.a, de:null }, part:{ nom:j.nom, poste:po, age:j.age, vers:x ? x.nom : null, libre:true }, vide:true };
    jrn('mercato', `En janvier, ${j.nom}, qui était devant toi, part ${x ? `à ${x.nom}` : "à l'étranger"}.`);
  }
  if (out) syncClubSq();
  return out;
}

/* ---------- ce que tu demandes à ton agent ---------- */
function choisirJanvier(id){
  const J = S.janvier; if (!J || J.etape !== 'agent') return;
  if (id === 'reste'){
    S.liens.coach = clamp(S.liens.coach + 4); S.liens.club = clamp(S.liens.club + 4); S.liens.agent = clamp(S.liens.agent - 5);
    jrn('offre', `Janvier : tu fais savoir que tu restes à ${S.club.nom}.`);
    return jaFinir();
  }
  J.choix = id; J.etape = 'offres'; J.idx = 0;
  Object.assign(J, jaOffres(id));
  /* Un agent qu'on écoute sait se taire ; un agent qui a peu de portes doit frapper partout. */
  if (id === 'cherche' && Math.random() < clamp(.5 - (S.liens.agent - 50) * .006, .2, .75)){
    J.su = true; S.liens.coach = clamp(S.liens.coach - 9); S.liens.club = clamp(S.liens.club - 6); }
  jrn('offre', `Janvier : ${id === 'cherche' ? "ton agent te cherche un club" : "ton agent écoute"}. ${J.offres.length
    ? `${J.offres.map(o => o.nom).join(', ')} appelle${J.offres.length > 1 ? 'nt' : ''}.` : "Personne n'appelle."}${J.su ? ` Ça s'est su au club.` : ''}`);
  sauver(); rendre();
}
/* Combien sont devant toi là-bas. Un championnat jamais vu n'a pas encore d'effectifs : on lit
   ta place sur le niveau du club, et l'écran le dit (« sur le papier »). */
function jaDevant(e){
  const n = niveau(), po = S.moi.poste;
  if (e.sq) return e.sq.filter(j => j.p === po && j.v > n).length;
  const d = n - e.force; return d >= 2 ? 0 : d >= -1 ? Math.max(0, FORMATION[po] - 1) : d >= -3 ? FORMATION[po] : FORMATION[po] + 1;
}
function jaOffres(mode){
  const cas = jaCas(), places = FORMATION[S.moi.poste], F = S.club.force, cherche = mode === 'cherche';
  if (S.etats.blessure > 5) return { offres:[], raison:"Tu es à l'infirmerie. Personne ne signe un blessé en janvier." };
  const ici = sansRival(S.ligue.equipes).filter(e => e.nom !== S.club.nom).map(e => ({ nom:e.nom, force:e.force, sq:e.sq, div:S.division || 1 }));
  if (cas === 'peu' || (S.division || 1) === 2) sansRival(S.ligue.autre || []).forEach(e =>
    ici.push({ nom:e.nom, force:e.force, sq:e.sq, div:(S.division || 1) === 1 ? 2 : 1 }));
  const dk = typeof decadeKey === 'function' ? decadeKey(S.annee) : '10';
  const loin = candidatsEtrangers(dk).map(e => { const w = (S.mondes || {})[e.pays], v = w && (w.ligue.equipes || []).find(x => x.nom === e.nom);
    return { ...e, force: v ? v.force : e.force, sq: v ? v.sq : null, div:1 }; });
  const ok = e => { const d = jaDevant(e);
    return cas === 'peu' ? d < places && e.force > F - 14
      : cas === 'haut' ? d <= places && e.force > F + (cherche ? -4 : 1.5)
      : d < places && Math.abs(e.force - F) < (cherche ? 8 : 5); };
  // un même nom peut être deux fois dans le vivier d'un pays : un club n'appelle qu'une fois
  const vus = new Set([S.club.nom]), seul = e => !vus.has(e.nom) && !!vus.add(e.nom);
  const A = ici.filter(ok).filter(seul), B = loin.filter(ok).filter(seul);
  if (!A.length && !B.length) return { offres:[], raison: cas === 'haut' ? `${S.club.nom} fait partie des plus forts : personne au-dessus n'avait besoin de toi.`
    : "Les clubs à ta portée ont déjà mieux que toi à ton poste." };
  const ag = (S.liens.agent - 50) * .004;
  const p1 = (cherche ? { peu:.95, haut:.85, lat:.75 } : { peu:.7, haut:.42, lat:.25 })[cas] + ag;
  let nb = Math.random() < p1 ? 1 : 0;
  if (nb && Math.random() < (cherche ? .6 : .3) + ag) nb++;
  if (nb > 1 && Math.random() < (cherche ? .5 : .2) + ag) nb++;
  const offres = [];
  while (offres.length < nb && (A.length || B.length)){
    const l = !A.length || (B.length && Math.random() < (offres.length ? .5 : .2)) ? B : A;
    /* celui qui te ferait jouer : plutôt un bon club ; celui d'au-dessus : plutôt le plus proche */
    l.sort((a, b) => cas === 'peu' ? b.force - a.force : a.force - b.force);
    const e = l.splice(Math.floor(Math.random() * Math.min(l === B ? 8 : 4, l.length)), 1)[0];
    offres.push(jaOffre(e, cas));
  }
  return { offres, raison: nb ? null : cherche ? "Ton agent a appelé partout. Ceux qui te suivent préfèrent attendre juin."
    : cas === 'haut' ? "On parle de toi, mais ceux qui te suivent attendent juin." : "Le téléphone n'a pas sonné. Personne n'avait un trou à ton poste." };
}
function jaOffre(e, cas){
  const n = niveau(), places = FORMATION[S.moi.poste], d = jaDevant(e), haut = e.force > S.club.force + 1.5;
  const ico = { peu:["Ils ont compté tes minutes avant de t'appeler. « Ici, tu commences samedi. »", "« On a besoin de quelqu'un maintenant, pas d'un nom. Tu viens, tu joues. »"],
    haut:["Leur directeur sportif a vu tes derniers matchs. « On n'attend pas juin. »", "« En juin, tu seras trop cher. On préfère parler ce soir. »"],
    lat:["Un blessé pour six mois, et ton nom en haut de leur liste. Ils veulent une réponse avant la reprise.", "Leur coach t'a demandé, toi, et personne d'autre."] }[cas === 'haut' && !haut ? 'lat' : cas];
  const f = jaPlace(d, places, !e.sq);
  return { nom:e.nom, force:e.force, pays:e.pays || null, div:e.div, cas, ans:ri(1, 3), style: styleDe(cStyleClub(e.nom).adn), devant:d,
    salaire: Math.round(Math.max((S.salaire || 0) * (cas === 'peu' ? .85 : 1.05), salaireDe(n, S.moi.age, e.force, e.div, e.pays) * rnd(.9, cas === 'haut' ? 1.45 : 1.2)) * 1000) / 1000,
    place:f, texte:pick(ico) };
}
function jaPlace(d, places, papier){
  if (papier) return d < places ? "Sur le papier, tu es dans leur onze." : d === places ? "Sur le papier, tu es juste derrière leurs titulaires." : "Sur le papier, il y a mieux que toi.";
  return d < places ? (d ? `Dans leur onze : ${d === 1 ? 'un seul est' : `${d} sont`} devant toi.` : "Personne n'est devant toi.") : "Il faudra prendre la place de quelqu'un.";
}
function voirJanvier(i){ if (S.janvier && S.janvier.offres[i]){ S.janvier.idx = i; sauver(); rendreSurPlace(); } }

/* ---------- partir, ou rester ---------- */
/* Tu arrives au milieu d'une saison déjà jouée sans toi : les autres ont leurs points. */
function jaAutomne(){
  S.ligue.N = S.ligue.equipes.length;
  S.ligue.classement = Object.fromEntries(S.ligue.equipes.map(e => [e.nom, { pts:0, j:0, v:0, n:0, d:0, bp:0, bc:0 }]));
  for (let k = 0; k < S.journee; k++) autresMatchs(true);
}
function signerJanvier(){
  const J = S.janvier, o = J && J.offres[J.idx]; if (!o || S.ecran !== 'hiver') return;
  const vieux = S.club.nom, avant = S.salaire || 0;
  S.janvier = null; S.match = null;
  installer(o);
  if (!S.ligue.classement[S.club.nom] || !S.ligue.classement[S.club.nom].j) jaAutomne();
  poserSalaire(o.salaire); S.contrat = o.ans + 1;
  // une moitié de saison à chaque prix : la première est déjà tombée à la trêve
  S.avance = Math.round(((S.avance || 0) + (o.salaire - avant) / 2) * 1000) / 1000;
  /* On vient te chercher en plein hiver parce qu'on a besoin de toi tout de suite. */
  S.liens.coach = clamp(S.liens.coach + 8);
  if (!o.pays) S.liens.supporters = clamp(S.liens.supporters * .5 + 24);
  S.brassard = 0; S.promesses = []; S.eqJour = null; S.planJ = null; S.sansJouer = 0; S.offreClub = null;
  S.selecVue = null; S.advMer = null;
  // les flèches comparent à la semaine d'avant : celle d'avant était dans un autre club
  S.placeVu = null; S.sitVu = null; S.sitPrec = null; S.sitVuJ = null;
  if (S.debut) S.debut.court = false;
  /* Tu n'as pas joué leur automne : en coupe, ils y sont encore ou non ; en Europe, on ne
     joue pas pour deux clubs la même saison. */
  const k = J_COUPE.filter(j => j < S.journee).length; let la = true;
  for (let t = 0; t < k && la; t++) la = Math.random() < (t < 2 ? .8 : .5);
  S.coupe = { vivant: la, tour: k, hist: [], gagnee:false };
  S.euro = { engage:false, vivant:false, tour:0, pts:0, hist:[], gagnee:false };
  jrn('offre', `Tu quittes ${vieux} en janvier pour ${o.nom} : ${sous(o.salaire)} par an.`);
  S.ecran = 'semaine'; sauver(); rendre();
}
function refuserJanvier(quoi){
  const J = S.janvier; if (!J) return;
  const o = J.offres[J.idx], n = J.offres.length;
  if (o && quoi === 'dire'){
    const tient = Math.random() < clamp(.35 + (S.liens.coach - 45) * .012, .12, .85);
    S.liens.club = clamp(S.liens.club - 6);
    S.liens.coach = clamp(S.liens.coach + (tient ? 9 : -5));
    const suite = tient ? "« Je ne te laisse pas partir. »" : "« La porte était ouverte. »";
    jrn('offre', `Tu dis non à ${o.nom}, et tu l'as dit au coach. ${suite}`);
    S.semaineArret = { titre:`${o.nom} t'a appelé`, choix:"aller le dire au coach", suite: (tient ? "Il a posé son stylo : " : "Il n'a pas levé les yeux : ") + suite };
  } else if (o){
    S.liens.club = clamp(S.liens.club + (J.su ? 2 : 6)); S.liens.supporters = clamp(S.liens.supporters + 3); S.liens.agent = clamp(S.liens.agent - 6);
    jrn('offre', `Tu dis non à ${n > 1 ? `${n} clubs` : o.nom}, et tu restes.`);
  }
  jaFinir();
}
function jaFinir(){ S.janvier = null; S.ecran = 'semaine'; sauver(); rendre(); }

/* ---------- l'écran ---------- */
/* Une partie arrêtée sur l'ancien écran d'hiver garde l'offre qu'elle montrait. */
function jaLu(){
  if (!S.janvier) S.janvier = S.hiver ? { etape:'offres', choix:'ecoute', offres:[{ ...S.hiver, div:S.division || 1 }], idx:0 } : { etape:'agent', offres:[], idx:0 };
  S.hiver = null; return S.janvier;
}
function jaClubHTML(J){
  const m = J.club; if (!m) return '';
  const r = monRang(), bouge = J.avant && J.avant !== r.rang;
  return `<div class="ja">${mvtHTML([m.arrive], 'in')}${mvtHTML([m.part], 'out')}</div>
    <p class="narr">${m.vide ? 'Celui qui était devant toi est parti.' : m.long ? "Le club ne pouvait pas attendre ton retour." : m.fort ? 'Ton club a pris quelqu\'un à ton poste, et il est plus fort que toi.' : 'Ton club a pris quelqu\'un à ton poste.'}${bouge ? ` Tu passes de ${rangOrd(J.avant)} à ${rangOrd(r.rang)}.` : ''}</p>`;
}
function ecranHiver(){
  const J = jaLu(), t = classementTrie(), pl = n => rangOrd(t.findIndex(e => e.nom === n) + 1);
  if (J.etape === 'agent'){
    const r = monRang(), nb = S.stats.notes.length;
    return `<div class="card">
      <div class="step">Janvier</div>
      <div class="big-ico">❄️</div>
      <h2>Le mercato rouvre</h2>
      ${jaClubHTML(J)}
      ${quatHTML([{ k:'Ta place', v:`${rangOrd(r.rang)} sur ${r.sur}`, s:`${r.places} dans le onze`, ton:r.rang <= r.places ? 'bon' : '' },
        { k:'Titulaire', v:`${S.stats.titus} fois`, s:`en ${S.journee} journées` },
        { k:'Ta note', v:nb ? virg(moyenneNotes()) : '—' }, { k:'Vous êtes', v:pl(S.club.nom), s:esc(nomDivision()) }])}
      ${bulleHTML('Alors, on fait quoi ?', '🤝 Ton agent')}
      ${JANVIER.map(c => optHTML(c.ico, c.nom, null, c.dit, `choisirJanvier('${c.id}')`)).join('')}
    </div>${liensJournal()}`;
  }
  const su = J.su ? `<p class="ja-su">🎽 Ça s'est su. Ton coach l'a appris par quelqu'un d'autre.</p>` : '';
  if (!J.offres.length) return `<div class="card">
    <div class="step">Janvier</div>
    <div class="big-ico">🔇</div>
    <h2>Personne n'a appelé</h2>
    <p class="narr">${esc(J.raison || '')}</p>${su}
    <div class="btn-row"><button class="btn" onclick="refuserJanvier()">La reprise →</button></div>
  </div>${liensJournal()}`;
  const o = J.offres[J.idx] || J.offres[0], r = S.salaire ? o.salaire / S.salaire : 1, dr = x => x.pays ? (PAYS[x.pays] || {}).dr + ' ' : '';
  const autreDiv = !o.pays && o.div !== (S.division || 1), rentre = o.pays && o.pays === (S.natal || 'FR');
  return `<div class="card">
    <div class="step">${J.offres.length > 1 ? `${J.offres.length} clubs appellent` : "Un club appelle"}, en plein hiver</div>
    ${J.offres.length > 1 ? `<div class="tris">${J.offres.map((x, i) => `<button class="tri${i === J.idx ? ' on' : ''}" onclick="voirJanvier(${i})">${dr(x)}${esc(x.nom)}</button>`).join('')}</div>` : ''}
    <div class="big-ico">📞</div>
    <h2>${dr(o)}${esc(o.nom)}</h2>${su}
    ${causerHTML(o.texte)}
    ${quatHTML([{ k:'Salaire', v:`${esc(sous(o.salaire))}/an${r >= 1.06 ? ' ▲' : r <= .94 ? ' ▼' : ''}`, s:`${o.ans} an${o.ans > 1 ? 's' : ''} et demi` },
      o.pays ? { k:'Le championnat', v:esc(nomChampionnat(o.pays, S.annee)) } : autreDiv ? { k:'La division', v:esc(nomDivision(o.div)) }
        : { k:'Leur place', v:pl(o.nom), s:`vous êtes ${pl(S.club.nom)}` },
      { k:'Ta place là-bas', v:`<span style="font-size:13px;font-weight:400">${esc(o.place)}</span>` }, { k:'Leur style', v:`${STYLES_ADV[o.style].ico} ${esc(maj1(STYLES_ADV[o.style].nom))}` }])}
    ${optHTML('✍️', `Signer à ${o.nom}`, null,
      [{ c:'foot', t:"🚪 un nouveau départ, tout de suite" }, { c:'risk', t:"🤝 tout est à refaire : le coach, le vestiaire, le stade" },
        rentre ? { c:'vie', t:"🏡 tu rentres chez toi" } : { c:'risk', t:o.pays ? "🏡 les tiens restent, et la langue est à apprendre" : "🏡 les tiens restent derrière" }], 'signerJanvier()')}
    ${optHTML('🗣️', "Rester, et le dire au coach", null,
      [{ c:'foot', t:"🎽 il te fera plus jouer, s'il tient à toi" }, { c:'risk', t:"🏟️ le club n'aime pas le chantage" }], "refuserJanvier('dire')")}
    ${optHTML('🤝', "Dire non, et rester", null,
      [{ c:'foot', t:"🏟️ le club et le stade l'apprennent" }, { c:'risk', t:"📞 ton agent, un peu moins" }], "refuserJanvier('non')")}
  </div>${liensJournal()}`;
}
