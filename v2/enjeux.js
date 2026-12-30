/* ========== CE QUI SE JOUE VRAIMENT ==========
   « Un arrêt qui, au début du jeu, te fait hésiter, à la fin il s'émousse » et « un des
   aspects qui te fait douter, c'est quand la décision, elle impacte aussi les autres »
   (le propriétaire, 27 et 28/12/2026), puis « Fait tout ». Commun aux deux modes :
   1. **Un geste est un choix pour toi** : il réussit toujours aussi souvent, et ce qu'il
      coûte est écrit avant le clic, avec le nom de celui qui le paie.
   2. **L'adversaire compte** : celui que tu as en face a un nom et un niveau (joueur·euse),
      leur façon de jouer rend une option meilleure que l'autre (entraîneur·euse).
   3. **Le même choix n'a pas le même prix partout** : petit club, club installé, grand club.
   4. **Un chantier abouti ouvre une troisième option**, sans prévenir. */

/* ---------- petit club, club installé, grand club ---------- */
function rangClub(){
  const l = (S.ligue && S.ligue.equipes) || [];
  const r = l.filter(e => e.nom !== S.club.nom && e.force > S.club.force).length + 1;
  return r <= 3 ? 'grand' : r > l.length - 7 ? 'petit' : 'installe';
}

/* ---------- 1. les gestes ---------- */
/* Qui paie ton geste. Finir soi-même quand quelqu'un était seul : lui. Une passe qui fait
   lever le stade : le coach. Sortir de ta ligne : celui qui bouche le trou. Un gardien : le
   coach des gardiens, qui avait préparé autre chose. */
function prixGeste(m, f, o){
  const ev = (o.ok && o.ok.ev) || [], sur = po => surLeTerrainA(m, f.min).filter(x => !x.moi && po.includes(x.poste));
  if (S.moi.poste === 'G') return { k:'consigne', t:"🎽 tu ne fais pas ce qui était préparé" };
  if (ev.includes('but')){
    const l = sur(['A', 'M']).map(x => x.nom); if (!l.length) return { k:'frime', t:"🎽 le coach n'aime pas qu'on joue seul" };
    /* Celui que tu as déjà oublié est encore là : la même personne, pas un inconnu à chaque fois. */
    const deja = l.filter(n => (S.oublis || {})[n]);
    const qui = deja.length && Math.random() < .6 ? pick(deja) : pick(l);
    return { k:'oubli', qui, t:`💔 ${qui} est seul, et il le demande` };
  }
  if (S.moi.poste === 'D' || (ev.includes('sauve') && !ev.includes('passe'))){
    const l = sur(['D', 'M']).map(x => x.nom); if (l.length){ const qui = pick(l); return { k:'couvre', qui, t:`🫁 ${qui} devra couvrir derrière toi` }; }
  }
  return { k:'frime', t:"🎽 le coach voulait plus simple" };
}
const GESTE_SUITE = {
  oubli:[q => ` ${q} était seul. Il n'a pas levé les bras.`, q => ` ${q} est revenu se placer sans te regarder.`, q => ` Tout le monde a couru vers toi. ${q} a marché.`],
  oubliKo:[q => ` ${q} était seul, les bras écartés.`, q => ` ${q} a montré l'endroit où il attendait.`],
  couvre:[q => ` ${q} a couru quarante mètres pour boucher ton trou.`, q => ` ${q} t'a dit deux mots en revenant.`],
  frime:[() => " Le stade a aimé. Le banc, non.", () => " Le coach a noté quelque chose."],
  consigne:[() => " Ce n'est pas ce que vous aviez répété.", () => " Le coach des gardiens s'est tourné vers le banc."],
};
function payerGeste(m, f, o, reussi){
  const p = o.prix, c = `« ${o.l} », à la ${f.min}ᵉ`;
  const eff = { oubli: reussi ? { supporters:2, agent:1.5, ligne:-1.2 } : { coach:-1.5, ligne:-2.2 },
    couvre: reussi ? { supporters:2, ligne:-1.2 } : { coach:-1, ligne:-2.4 },
    frime: reussi ? { supporters:2.5, agent:1, coach:-1.6 } : { coach:-3 },
    consigne: reussi ? { supporters:2.5, coach:-1.4 } : { coach:-3 } }[p.k];
  effetFait(eff, c);
  const j = p.qui && jeuNom(p.qui);
  if (j && p.k === 'couvre') bougerForme(j, -.6);
  if (p.k === 'oubli'){ S.oublis = S.oublis || {}; S.oublis[p.qui] = (S.oublis[p.qui] || 0) + 1; }
  f.txt += pick(GESTE_SUITE[p.k === 'oubli' && !reussi ? 'oubliKo' : p.k])(p.qui);
}
const jeuNom = nom => (S.equipe || []).concat(S.concurrents || []).find(j => j.nom === nom);
const oublie = () => { const o = S.oublis || {};
  const n = Object.keys(o).filter(k => o[k] >= 3 && (S.equipe || []).some(j => j.nom === k && dispoDe(j))).sort((a, b) => o[b] - o[a])[0];
  return n ? { nom:n, n:o[n] } : null; };
/* Il ne te cherche plus : pendant six journées, on te trouve moins devant le but. Celui à
   qui tu as appris ton geste en marque quelques-uns à ta place, tant que vous jouez ensemble. */
function partButs(m){
  let k = 1;
  const la = n => (m.onze || []).some(x => x.nom === n);
  if (S.froid && S.froid.club === S.club.nom && S.froid.j > 0 && la(S.froid.nom)) k *= .82;
  if (S.eleve && S.eleve.club === S.club.nom && la(S.eleve.nom)) k *= .93;
  return k;
}
/* La promesse du prochain ballon s'accroche au premier fait où l'on peut servir quelqu'un. */
function poserDette(m){
  const d = S.dette; if (!d || d.club !== S.club.nom) return;
  for (const f of m.moments){
    const i = f.opts.findIndex(o => !o.geste && !o.plan && ((o.ok || {}).ev || []).includes('passe'));
    if (i < 0 || !surLeTerrainA(m, f.min).some(x => x.nom === d.nom)) continue;
    f.dette = d.nom; f.q += ` À côté de toi, ${d.nom}. Tu lui dois un ballon.`;
    f.opts[i] = { ...f.opts[i], l:`Servir ${d.nom}, comme promis`, dette:d.nom };
    f.opts.forEach((o, k) => { if (k !== i && !o.trahit) o.trahit = d.nom; });
    return;
  }
}
function reglerDette(f, o){
  if (!f.dette) return;
  const n = f.dette, j = jeuNom(n); S.dette = null;
  if (o.dette){ effetFait({ ligne:4, coach:1 }, null); if (j) bougerForme(j, 2); f.txt += ` ${n} a pointé son doigt vers toi.`; }
  else { effetFait({ ligne:-6, coach:-1.5 }, null); if (j) bougerForme(j, -1.5); S.froid = { nom:n, j:6, club:S.club.nom };
    f.txt += ` ${n} n'a rien dit. Tu avais promis.`; }
}
ARRETS.push({ id:'gesteOubli', quand: () => S.journee >= 2 && !!oublie() && !S.dette, prio: () => !!oublie() && !S.dette && Math.random() < .5,
  sujet: () => oublie(), titre: q => `${q.nom} ne court plus pour toi`,
  texte: q => `${q.n === 3 ? 'Trois' : q.n === 4 ? 'Quatre' : 'Plus de quatre'} fois, il était seul, et tu as gardé le ballon pour ton geste. Ce matin, à l'exercice, il t'a donné toutes ses passes un mètre derrière. « Continue. Tout le monde regarde. »`,
  options:[], opts: q => {
    const l = [
      { l:"Lui promettre le prochain ballon", ligneMoi:4, enjeu:{ dette:q.nom, mot:`« Le prochain. » Il a attendu la suite, puis il est parti.` },
        dit:[{ c:'foot', t:"✊ ta ligne se rapproche" }, { c:'risk', t:"✍️ la prochaine fois, ce sera lui, ou tu l'auras trahi" }] },
      { l:"« C'est comme ça qu'on gagne »", axes:{ ment:1.6 }, liens:{ supporters:3 }, ligneMoi:-4, enjeu:{ froid:q.nom, mot:`« Alors gagne tout seul. »` },
        dit:[{ c:'foot', t:"🧠 tu joues sans te retourner" }, { c:'risk', t:`🎯 ${q.nom} ne te cherchera plus, et tu marqueras moins` }] }];
    // la troisième porte s'ouvre toute seule, quand on a de quoi transmettre
    if (mesGestes().length >= 3) l.push({ l:"Lui apprendre ton geste", fit:-6, ligneMoi:7, enjeu:{ eleve:q.nom, mot:`Au bout d'une heure, il le réussissait une fois sur deux. À la fin de la semaine, il ne te demandait plus rien.` },
      dit:[{ c:'foot', t:`🌱 ${q.nom} devient meilleur, et il te le doit` }, { c:'risk', t:"⚽ des buts qui étaient pour toi seront pour lui" }, { c:'risk', t:"🫁 une semaine de séances en plus" }] });
    return l; } });
function enjeuAppliquer(o){
  if (o.dette){ S.dette = { nom:o.dette, club:S.club.nom }; (S.oublis || {})[o.dette] = 0; }
  if (o.froid){ S.froid = { nom:o.froid, j:6, club:S.club.nom }; (S.oublis || {})[o.froid] = 0; }
  if (o.eleve){ const j = jeuNom(o.eleve); (S.oublis || {})[o.eleve] = 0; S.eleve = { nom:o.eleve, club:S.club.nom };
    if (j){ j.niv = Math.round((j.niv + 2.5) * 10) / 10; bougerForme(j, 2); } }
  return o.mot || '';
}
function enjeuxSemaine(){ if (S.froid && --S.froid.j <= 0) S.froid = null; if (S.marque) S.marque = null; }

/* ---------- 2. celui que tu as en face (joueur·euse) ---------- */
/* Pour chaque fait, le poste de l'homme en face. Son niveau se compare à ce qu'on trouve
   d'habitude à ce poste dans le championnat : en moyenne ça ne change donc rien, mais ce
   samedi-là, si. Il pèse surtout sur l'option la plus osée, et moins sur l'autre. */
const EN_FACE = { pen:'A', sortie:'A', relance:'A', mur:'M', tacle:'A', horsjeu:'A', retour:'A', longue:'M', montee:'D',
  tir:'G', coupfranc:'G', faute:'A', presse:'D', face:'G', volee:'D', penA:'G', hjA:'D' };
const ROLE_FACE = { G:"dans le but", D:"derrière", M:"au milieu", A:"devant" };
const onzeAdv = (sq, po) => (sq || []).filter(j => j.p === po).sort((a, b) => b.v - a.v).slice(0, FORMATION[po]);
function poserFace(m){
  const e = toutesLesEquipes().find(x => x.nom === m.adv.nom); if (!e || !e.sq || !e.sq.length) return;
  const moy = {};
  m.moments.forEach(f => {
    const po = EN_FACE[f.id]; if (!po) return;
    if (moy[po] == null){
      const l = S.ligue.equipes.flatMap(x => x.nom === S.club.nom ? [] : onzeAdv(x.sq, po).map(j => j.v));
      moy[po] = l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0;
    }
    const j = pick(onzeAdv(e.sq, po)); if (!j || !moy[po]) return;
    const d = j.v - moy[po];
    f.face = { nom:j.n, d: Math.round(d * 10) / 10,
      t: d >= 7 ? `${j.n}, ${ROLE_FACE[po]} : l'un des meilleurs du championnat.`
        : d >= 2.5 ? `${j.n}, ${ROLE_FACE[po]}, et il est solide.`
        : d > -2.5 ? `${j.n}, ${ROLE_FACE[po]}. Un joueur que tu peux battre, s'il te laisse le temps.`
        : d > -7 ? `${j.n}, ${ROLE_FACE[po]}. Tout le monde l'attaque, lui.`
        : `${j.n}, ${ROLE_FACE[po]}. Il n'a pas le niveau, et il le sait.` };
  });
}
function poidsFace(f, o, idx){
  if (!f.face) return S.marque && S.marque.j === S.journee ? -.08 : 0;
  return -clamp(f.face.d * .012, -.1, .1) * (o.plan ? .3 : o.geste || idx === 0 ? 1 : .4)
    - (S.marque && S.marque.j === S.journee ? .08 : 0);
}

/* ---------- 3. leur façon de jouer (entraîneur·euse) ---------- */
const C_GENRE = { 'zero/0':'monter', 'zero/1':'fermer', 'egalise/0':'monter', 'egalise/1':'fermer', 'blesse_eux/0':'monter', 'blesse_eux/1':'fermer',
  'fin_serree/0':'fermer', 'fin_serree/1':'garder', 'trois_devant/0':'fermer', 'trois_devant/1':'garder', 'danger/0':'fermer', 'danger/1':'monter',
  'pelouse/0':'long', 'pelouse/1':'garder', 'montre/1':'monter', 'rouge/0':'fermer', 'rouge/1':'monter' };
const C_FACE = {
  pressing:{ garder:-.12, fermer:-.06, long:.1, monter:.07 },
  bloc:    { monter:-.09, fermer:.08, garder:.05, long:-.06 },
  contre:  { monter:-.12, garder:.07, fermer:.07, long:.02 },
  direct:  { fermer:-.1, garder:.09, monter:.03, long:-.04 },
  arretes: { fermer:-.1, garder:.05, monter:.07, long:.02 },
  possession:{ fermer:-.08, monter:.08, garder:-.02, long:.05 },
};
const C_FACE_T = {
  pressing:"Ils pressent encore. Garder le ballon devant eux, c'est ce qu'ils attendent.",
  bloc:"Ils sont dix derrière. Monter ne les dérange pas ; reculer ne coûte pas grand-chose.",
  contre:"Ils n'attendent qu'une chose : que vous montiez.",
  direct:"Ils jouent long. Plus vous reculez, plus ça tombe dans votre surface.",
  possession:"Ils gardent le ballon. Reculer, c'est le leur laisser ; aller les chercher les gêne.",
  arretes:"Ils vivent des coups de pied arrêtés. Reculer, c'est leur en donner.",
};
function cStyleMatch(m){
  if (m.styleAdv) return m.styleAdv;
  const q = m.mer ? S.prepMer : S.prepSem, p = q && q.j === S.journee && q.adv === m.adv.nom ? q.style : null;
  return m.styleAdv = p || cStyleClub(m.adv.nom).adn;
}
function cGenre(id, i, o){ return (o && o.genre) || C_GENRE[`${id}/${i}`] || null; }
function cPoidsFace(m, id, i, o){
  const g = cGenre(id, i, o), t = C_FACE[cStyleMatch(m)] || {};
  const l = S.ligue.equipes.filter(e => e.nom !== S.club.nom), moy = l.reduce((a, e) => a + e.force, 0) / Math.max(1, l.length);
  return (g ? t[g] || 0 : 0) - clamp((m.adv.force - moy) * .007, -.07, .07);
}
function cDireFace(m, f){
  const d = CMOMENTS.find(x => x.id === f.id); if (!d) return '';
  return d.opts.some((o, i) => cGenre(f.id, i, o)) ? C_FACE_T[cStyleMatch(m)] || '' : '';
}
/* Le prix d'ici. Dans un grand club, reculer se paie même quand ça marche ; dans un petit,
   on pardonne d'avoir essayé, et un point arraché compte double auprès du président. */
function cEnjeuOpt(id, i, o){
  const g = cGenre(id, i, o), r = rangClub(); if (id === 'rouge') return null;
  if (r === 'grand' && g === 'fermer') return { c:'risk', t:"🏛️ ici, reculer se paie, même quand ça marche", ok:{ supporters:-2, president:-1.6 } };
  if (r === 'petit' && g === 'fermer') return { c:'foot', t:"🏛️ ici, un résultat tenu se fête", ok:{ president:1.4, supporters:2 } };
  if (r === 'petit' && g === 'monter') return { c:'foot', t:"📣 ici, on te pardonnera d'avoir essayé", doux:.4 };
  return null;
}

/* ---------- 4. ce que tes chantiers ouvrent ---------- */
/* Une troisième option apparaît quand le chantier est opérationnel, et rien ne l'annonce.
   Elle n'est pas gratuite : quelqu'un la paie, ou le travail repart de plus bas (une
   combinaison ne surprend qu'une fois). */
const C_PLUS = {
  zero:[{ ch:'arretes', l:"La combinaison du jeudi, sur le prochain corner", p:.5, ligneCle:'att', use:20,
    dits:[{ c:'foot', t:"🚩 vous l'avez répétée cent fois" }, { c:'risk', t:"🔁 tout le championnat l'aura vue : les coups de pied arrêtés seront à retravailler" }],
    ok:{ t:"Trois leurres, un appel au premier poteau, et personne sur le dernier. Au fond.", but:1, ligne:{ att:1.6 }, liens:{ supporters:4 } },
    ko:{ t:"Tout le monde était à sa place. Le ballon, non.", ligne:{ att:-.8 } } }],
  egalise:[{ ch:'style', style:'pressing', genre:'monter', l:"Les étouffer, comme à l'entraînement", p:.5, ligneCle:'mil', fitO:-5, qui: cx => cx.meilleurNom, chargeO:1.4,
    dits: cx => [{ c:'foot', t:"🔥 ils sont sonnés, et vous savez faire ça" }, { c:'risk', t:`🪫 ${cx.meilleurNom} finira vidé` }],
    ok:{ t:"Ils n'ont pas passé le milieu du terrain. Le ballon récupéré à trente mètres, et c'est fini.", but:1, ligne:{ mil:1.4 }, liens:{ supporters:5 } },
    ko:{ t:"Tout le monde est sorti sauf un. Ils sont passés par là.", butEux:1, ligne:{ mil:-1 } } }],
  montre:[{ ch:'style', style:'pressing', genre:'monter', l:"Tous sur leur gardien, dès la relance", p:.52, ligneCle:'mil', fitO:-5, qui: cx => cx.meilleurNom, chargeO:1.4,
    dits: cx => [{ c:'foot', t:"🔥 il n'aura plus le temps d'attendre" }, { c:'risk', t:`🪫 ${cx.meilleurNom} court pour les autres, et il finira vidé` }],
    ok:{ t:"Il a voulu gagner dix secondes, il a perdu le ballon.", but:1, liens:{ supporters:5 } },
    ko:{ t:"Un long ballon par-dessus tout le monde, et plus personne derrière.", butEux:1 } }],
  trois_devant:[{ ch:'style', style:'pressing', genre:'monter', l:"Aller les chercher dans leur camp", p:.52, ligneCle:'mil', fitO:-5, qui: cx => cx.meilleurNom, chargeO:1.2,
    dits: cx => [{ c:'foot', t:"🔥 leurs trois attaquants ne verront pas le ballon" }, { c:'risk', t:`🪫 ${cx.meilleurNom} finira vidé` }],
    ok:{ t:"Trois attaquants devant, et pas un ballon pour eux. Vous avez marqué le suivant.", but:1, ligne:{ mil:1.4 } },
    ko:{ t:"Un seul a été en retard. À trois devant, ça leur a suffi.", butEux:1, ligne:{ def:-1 } } }],
  coup_franc:[{ ch:'arretes', l:"La combinaison travaillée, sans aucun des deux", p:.4, ligneCle:'att', use:16, qui: cx => cx.tireurNom, vexeO:1,
    dits: cx => [{ c:'foot', t:"🚩 trois hommes autour du ballon, et ils savent quoi faire" }, { c:'risk', t:`😤 ${cx.tireurNom} et ${cx.autreTireur} n'y touchent pas` }, { c:'risk', t:"🔁 elle ne surprendra plus : les coups de pied arrêtés seront à retravailler" }],
    ok:{ t:"Le premier a sauté le ballon, le deuxième aussi. Le mur les a suivis, et la passe est partie à côté.", but:1, ligne:{ att:1.6 } },
    ko:{ t:"Ils se sont gênés à trois. Quelqu'un a ri en face.", ligne:{ att:-1 } } }],
  cuits:[{ ch:'condition', genre:'monter', l:"Accélérer : ils sont plus cuits que vous", p:.52, ligneCle:'mil', fitO:-6,
    dits:[{ c:'foot', t:"💪 vous avez couru tout l'automne pour ça" }, { c:'risk', t:"🫁 il ne restera rien pour le match d'après" }],
    ok:{ t:"À la quatre-vingtième, il n'y avait plus qu'une équipe qui courait.", but:1, ligne:{ mil:1.4 }, liens:{ supporters:3 } },
    ko:{ t:"Eux aussi avaient travaillé.", butEux:1 } }],
  fin_serree:[{ ch:'condition', genre:'monter', l:"Continuer à courir, et aller tuer le match", p:.5, ligneCle:'att', fitO:-5,
    dits:[{ c:'foot', t:"💪 vos jambes le permettent" }, { c:'risk', t:"🫁 il ne restera rien pour le match d'après" }, { c:'risk', t:"🚪 et derrière, c'est ouvert" }],
    ok:{ t:"Ils s'étaient tous rués devant. Quarante mètres de vide, et le but au bout.", but:1, liens:{ supporters:4, president:1 } },
    ko:{ t:"Il fallait tenir quatre minutes. Vous étiez cinq dans leur surface.", butEux:1, liens:{ president:-3 } } }],
  rouge:[{ ch:'cohesion', l:"Ne rien dire : ils se sont déjà replacés", p:.55, duel:true, ligneCle:'mil',
    dits:[{ c:'foot', t:"🤝 ils se connaissent assez pour ça" }, { c:'risk', t:"🏛️ le président se demandera à quoi tu sers" }],
    ok:{ t:"Chacun a pris dix mètres de plus, sans un geste vers le banc.", fac:{ n:1, e:.74 }, ligne:{ def:1.4, mil:1.4, att:1.4 }, liens:{ president:-3 } },
    ko:{ t:"Ils se sont replacés, mais pas tous au même endroit.", fac:{ n:.88, e:1.06 }, liens:{ president:-4 } } }],
  siffle:[{ ch:'cohesion', l:"Laisser les autres aller le chercher", p:.56, ligneCle:'mil',
    dits: cx => [{ c:'foot', t:`🤝 ils ne laisseront pas ${cx.faibleNom} tout seul` }, { c:'risk', t:"🎙️ demain, on dira que tu n'as pas bougé" }],
    ok:{ t:"Ils sont venus à quatre lui taper dans la main, au milieu des sifflets. Le stade s'est arrêté.", ligne:{ def:1.6, mil:1.6, att:1.6 }, liens:{ supporters:4, presse:-4 }, joueur:3 },
    ko:{ t:"Ils y sont allés. Le stade a sifflé plus fort, sur tout le monde.", liens:{ supporters:-5, presse:-4 }, ligne:{ mil:.8 } } }],
};
const cPlusVus = id => (C_PLUS[id] || []).map((o, k) => ({ o, k })).filter(x => (!x.o.style || x.o.style === cStrat().s) && (cCh()[x.o.ch] || 0) >= C_CH_PALIER);

/* ---------- la même phrase, dans une petite ville ou dans une capitale ---------- */
/* Les arrêts qui parlent au dehors (la presse, le stade, le président) coûtent plus dans un
   grand club et moins dans un petit. Seul ce qu'ils coûtent change, et l'écran le dit. */
const ENJEU_ARRETS = { joueur:['presse', 'supporters', 'rumeur', 'sponsor', 'projetImage'], coach:['presse', 'president', 'supporters', 'serie', 'ailleurs'] };
function poserEnjeuArret(a){
  if (!ENJEU_ARRETS[S.mode === 'coach' ? 'coach' : 'joueur'].includes(a.id)) return;
  const r = rangClub();
  if (r === 'grand'){ a.mult = 1.5; a.ici = "Dans un club comme celui-ci, une phrase fait trois jours de journaux. Ce que ça coûte coûtera plus."; }
  if (r === 'petit'){ a.mult = .6; a.ici = "Ici, ça ne sortira pas de la ville. Ce que ça coûte coûtera moins."; }
}
const multArret = v => v < 0 && S.arret && S.arret.mult ? v * S.arret.mult : v;
