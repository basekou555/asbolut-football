/* ========== NEUF SITUATIONS DE PLUS, VENUES DE FOOTBALL MANAGER ==========
   (le propriétaire, 31/12/2026 : « code les deux avec tous les arrêts », puis, pour la
   taille du terrain, le 01/01/2027 : « tu peux le mettre aussi »). Les mêmes deux règles que `terrain.js` et `vecu.js` :
   chacune part d'un vrai fait de la partie, et celui qui paie est nommé avant le clic.
   Leur porte dans une option est `mgr`. */
const surnbs = n => ['zéro', 'une', 'deux', 'trois', 'quatre', 'cinq'][n] || String(n);

/* ---------- la chance ---------- */
/* Les quatre derniers matchs de championnat : le résultat et les occasions des deux côtés. */
function mgrNoterOcc(m, res){
  if (!S.occS || S.occS.club !== S.club.nom || S.occS.an !== S.annee) S.occS = { club:S.club.nom, an:S.annee, l:[] };
  if (m.nbOcc) S.occS.l = [{ r:res, n:m.nbOcc.n, e:m.nbOcc.e }, ...S.occS.l].slice(0, 4);
}
function cChance(){
  const o = S.occS; if (!o || o.club !== S.club.nom || o.an !== S.annee || o.l.length < 4) return null;
  const v = o.l.filter(x => x.r === 'V').length, n = o.l.reduce((a, x) => a + x.n, 0), e = o.l.reduce((a, x) => a + x.e, 0);
  if (v < 3 || e < n) return null;
  const b = S.equipe.filter(j => (j.poste === 'A' || j.poste === 'M') && dispoDe(j) && (j.sB || 0) >= 3).sort((x, y) => y.sB - x.sB)[0];
  return b ? { v, n, e, nom:b.nom, b:b.sB } : null;
}
/* Ce qu'un choix met sur le terrain pendant plusieurs matchs de championnat. */
const mgrForce = () => (S.mgrF && S.mgrF.club === S.club.nom && S.mgrF.n > 0 && S.journee >= S.mgrF.des ? S.mgrF.v : 0);

/* ---------- la taille du terrain ---------- */
/* Les lignes se tracent en août, pour toute la saison à domicile. Ce que ça change se lit sur
   trois choses vraies : ton style, celui de chaque visiteur, et les joueurs que tu as. Le terrain
   aide ceux qui aiment ça des deux côtés : il ne vaut rien contre quelqu'un qui joue comme toi. */
const TER_STYLE = { possession:1, contre:1, pressing:-1, bloc:-1, direct:0 };   // 1 : il aime l'espace
const TER_JOUEUR = { rapide:.5, technicien:.5, solide:-1 }, C_TER = .8, C_TER_J = .4, C_TER_MAX = 2.4, C_TER_FR = 3;
const cTerrain = () => S.terrain && S.terrain.club === S.club.nom && S.terrain.an === S.annee ? S.terrain : null;
function terrainForce(adv, onze, nous, eux){
  const t = cTerrain(); if (!t || !adv || !adv.dom) return 0;
  return t.t * clamp(C_TER * (TER_STYLE[nous] - TER_STYLE[eux]) + C_TER_J * (onze || []).reduce((a, x) => a + (x.poste === 'G' ? 0 : TER_JOUEUR[qualiteDe(x.nom).id] || 0), 0), -C_TER_MAX, C_TER_MAX);
}
function cLignes(){
  const onze = cBase().onze.map(x => x.ref).filter(j => j && j.poste !== 'G').sort((a, b) => b.niv - a.niv), q = j => qualiteDe(j.nom).id;
  const vite = onze.find(j => q(j) === 'rapide') || onze.find(j => q(j) === 'technicien'), lent = onze.find(j => q(j) === 'solide' && j.poste === 'D') || onze.find(j => q(j) === 'solide');
  const l = S.ligue.equipes.filter(e => e.nom !== S.club.nom).map(e => TER_STYLE[styleDe(cStyleClub(e.nom).adn)]), s = cStrat().s;
  return { nom:(vite || lent || onze[0]).nom, vite: vite ? vite.nom : null, lent: lent ? lent.nom : null, nv: onze.filter(j => TER_JOUEUR[q(j)] > 0).length, nl: onze.filter(j => q(j) === 'solide').length, l:l.filter(x => x > 0).length, e:l.filter(x => x < 0).length, sur:l.length, s, fit:TER_STYLE[s] };
}

/* ---------- 23 h, dernier jour ---------- */
/* Quand on ferme le mercato : un club met une fois et demie son prix sur un titulaire. */
function cDernierJour(){
  const onze = cBase().onze.map(x => x.ref).filter(Boolean);
  const l = onze.filter(j => j.poste !== 'G' && !j.recrue && !j.pret && !j.partJuin && !j.retraite && j.age <= 31 && cReste(j) >= 2)
    .filter(j => S.equipe.filter(x => x.poste === j.poste).length > FORMATION[j.poste] + 1).sort((a, b) => b.niv - a.niv).slice(0, 5);
  const j = l.length ? pick(l) : null; if (!j) return null;
  const r = S.equipe.filter(x => x.poste === j.poste && !onze.includes(x) && dispoDe(x)).sort((a, b) => b.niv - a.niv)[0]; if (!r) return null;
  const eqs = toutesLesEquipes().filter(e => e.nom !== S.club.nom && e.force > S.club.force
    && j.niv > (e.sq.filter(y => y.p === j.poste).sort((a, b) => b.v - a.v)[FORMATION[j.poste] - 1] || { v:99 }).v);
  const vers = eqs.length && Math.random() < .5 ? pick(eqs).nom : null, plus = ct3(Math.max(cSalDe(j) * 1.3, cSalMarche(j)));
  return { nom:j.nom, poste:j.poste, age:j.age, niv:j.niv, vers, prix: ct3(cPrixVente(j) * 1.5), autre:r.nom, plus, sal:cSalDe(j),
    trop: cMasse() + plus - cSalDe(j) > cPlafondDur(), quand: S.marche && S.marche.hiver ? "l'été prochain" : eraHasWinterMercato(S.annee) ? 'en janvier' : "l'été prochain" };
}
/* Une fois tous les deux ans environ. Rend vrai quand l'appel tombe. */
function mgrDernierAppel(){
  const m = S.marche; if (!m || m.clos || m.fini || SIM) return false;
  if (!vecuFrais('vingt3', 2) || S.saisonsClub == null || S.debut && S.annee <= S.debut.an) return false;
  if (Math.random() >= .3) return false;
  const c = cDernierJour(); if (!c) return false;
  vecuNoter('vingt3');
  cPoserArret(CARRETS.find(a => a.id === 'vingt3'), c.nom, c);
  return true;
}
/* Le marché est fermé derrière la décision : on revient lire ce qu'elle a fait, puis on ferme. */
function mgrFinDernier(){
  const m = S.marche; m.clos = true; m.vue = 'bouge'; m.dit = (S.semaineArret || {}).suite || null;
  S.semaineArret = null; S.arret = null;
  S.ecran = 'cmercato'; sauver(); rendre();
}

/* ---------- « sans l'Europe, je m'en vais » ---------- */
function cSansEurope(){
  if ((S.division || 1) !== 1 || S.journee < 17 || S.journee > 27 || S.promEurope) return null;
  const pl = cPlace(); if (pl < 4 || pl > 9) return null;
  const j = S.equipe.filter(x => x.poste !== 'G' && x.age >= 21 && x.age <= 31 && cReste(x) >= 2 && !x.partJuin && !x.pret && !x.retraite && dispoDe(x)).sort((a, b) => b.niv - a.niv)[0];
  return j && j.niv >= S.club.force + 2 ? { nom:j.nom, pl, age:j.age } : null;
}
/* Fin mai : la promesse est tenue, ou il s'en va. */
function mgrFinSaison(pos, div){
  const p = S.promEurope; S.promEurope = null; if (!p || p.club !== S.club.nom || p.an !== S.annee) return;
  const j = cJoueur(p.nom); if (!j || j.partJuin) return;
  const ok = div === 1 && pos <= 3 || !!(S.coupe && S.coupe.gagnee);
  if (ok){ j.fidele = S.annee; cBougerCredit(10); cBougerVestiaire(2); jrn('vestiaire', `Tu avais promis l'Europe à ${p.nom}. Vous y êtes, et il reste.`); }
  else { const mot = cPartEnJuin(j); cBougerCredit(-14); jrn('vestiaire', `Tu avais promis l'Europe à ${p.nom}. Vous n'y êtes pas. ${mot}.`); }
}

/* ---------- il ne s'entraîne plus ---------- */
function cGreve(){
  const j = S.equipe.filter(x => x.greve && x.frustre > 0 && dispoDe(x) && !x.partJuin).sort((a, b) => b.niv - a.niv)[0];
  return j ? { nom:j.nom, ete: S.journee < 14 } : null;
}
/* La vente promise : un club arrive vraiment, au mercato d'après. */
function mgrDemandes(l, hiver){
  const p = S.promVente; if (!p) return l; S.promVente = null;
  const j = cJoueur(p.nom); if (!j || p.club !== S.club.nom || j.partJuin) return l;
  const e = dClubPour(j.poste, j.niv, false);
  return [{ nom:j.nom, poste:j.poste, age:j.age, niv:j.niv, tit: cMonOnze(j.poste) <= j.niv, vers: e ? e.nom : null, veut:true, promis:true,
    prix: ct3(cPrixVente(j) * rnd(1.05, 1.25)) }].concat((l || []).filter(x => x.nom !== j.nom));
}

/* ---------- un autre poste pour lui ---------- */
function cReculer(){
  const onze = cBase().onze.map(x => x.ref).filter(Boolean), nb = po => S.equipe.filter(x => x.poste === po).length;
  for (const [de, a] of [['M', 'D'], ['A', 'M']]){
    if (nb(de) <= FORMATION[de] + 1) continue;
    const der = onze.filter(x => x.poste === a).sort((x, y) => x.niv - y.niv)[0]; if (!der) continue;
    const j = S.equipe.filter(x => x.poste === de && x.age >= 29 && !onze.includes(x) && dispoDe(x) && !x.pret && !x.partJuin && !x.retraite && x.niv - 2 >= der.niv - 1.5)
      .sort((x, y) => y.niv - x.niv)[0];
    if (j) return { nom:j.nom, age:j.age, de, a, contre:der.nom };
  }
  return null;
}
const MGR_OU = { D:'en défense', M:'au milieu' }, MGR_UN = { D:'un défenseur', M:'un milieu', A:'un attaquant' };

CARRETS.push(
  { id:'chance', quand: () => S.journee >= 6 && S.journee <= 30 && vecuFrais('chance', 2) && !!cChance(), prio: () => Math.random() < .5,
    cible: () => { vecuNoter('chance'); return cChance(); }, sujet: () => (cChance() || {}).nom || null,
    titre: "La chance",
    texte: (s, c) => `${pers('analyste').prenom} a attendu que tout le monde soit sorti. « ${c.v === 4 ? 'Quatre victoires de suite' : 'Trois victoires sur quatre'}, coach. Et sur ces quatre matchs, ${c.e} occasions pour eux, ${c.n} pour nous. Ça ne durera pas. »`,
    opts: (s, c) => [
      { l:"Corriger maintenant", plan:-1.1, formeSujet:-2.5, mgr:{ k:'corriger' },
        dits:[{ c:'foot', t:"🧱 dans une semaine, on sera plus solides" }, { c:'risk', t:"📉 samedi, tu touches à une équipe qui gagne" }, { c:'risk', t:`😤 ${s}, ${c.b} buts, doit courir en arrière` }] },
      { l:"Ne rien dire à personne", ligne:1.8, mgr:{ k:'taire' },
        dits:[{ c:'foot', t:"✊ ils se croient imbattables, et ça aide" }, { c:'risk', t:"🎲 si ça tourne, on saura que tu savais" }] } ] },
  { id:'terrain', quand: () => S.journee <= 3 && !cTerrain() && vecuFrais('terrain', 2), prio: () => Math.random() < .5,
    cible: () => { vecuNoter('terrain'); return cLignes(); }, sujet: () => cLignes().nom,
    titre: "Le jardinier attend",
    texte: (s, c) => `Il a sorti la machine à tracer, et il te regarde. « Large ou étroit, coach ? Après, les lignes ne bougent plus jusqu'en mai. » ${pers('analyste').prenom} a fait le compte : sur les ${c.sur} équipes qui viendront ici, ${c.l} aiment l'espace et ${c.e} le détestent.`,
    opts: (s, c) => {
      const st = STYLES_ADV[c.s].nom, et = (nom, n, un, des) => n > 1 ? `${nom} et ${n === 2 ? 'un autre' : `${surnbs(n - 1)} autres`} ${des}` : `${nom} ${un}`, d = f => f > 0 ? { c:'foot', t:`🧭 notre style, ${st}, s'y sent bien` } : f < 0 ? { c:'risk', t:`🧭 notre style, ${st}, y perd` } : null;
      return [
      { l:"Le plus large possible", mgr:{ k:'terrain', t:1 },
        dits:[d(c.fit), c.vite && { c:'foot', t:`⚡ ${et(c.vite, c.nv, 'aura des mètres devant lui', 'auront des mètres devant eux')}` }, c.lent && { c:'risk', t:`🧱 ${et(c.lent, c.nl, 'se fera prendre de vitesse', 'se feront prendre de vitesse')}` }, { c:'risk', t:"🫁 plus à courir, à chaque match chez nous" }].filter(Boolean) },
      { l:"Le plus étroit possible", mgr:{ k:'terrain', t:-1 },
        dits:[d(-c.fit), c.lent && { c:'foot', t:`🧱 ${et(c.lent, c.nl, 'aura moins à courir en arrière', 'auront moins à courir en arrière')}` }, c.vite && { c:'risk', t:`⚡ ${et(c.vite, c.nv, "n'aura plus d'espace", "n'auront plus d'espace")}` }, { c:'risk', t:"📣 le stade va s'ennuyer" }].filter(Boolean) },
      { l:"« Comme l'an dernier »", ligne:1.5, mgr:{ k:'terrain', t:0 },
        dits:[{ c:'foot', t:"✊ personne ne perd ses repères" }, { c:'risk', t:"🏟️ chez nous, rien ne gênera ceux qui viennent" }] } ]; } },
  { id:'vingt3', quand: () => false, apres: () => mgrFinDernier(),
    titre: "23 h, dernier jour du mercato",
    texte: (s, c) => `${c.vers || 'Un club étranger'} vient d'appeler. ${sous(c.prix)} pour ${s} : une fois et demie son prix. Il est déjà au courant, il est assis dans le couloir avec son agent. Et toi, tu n'as plus le temps de trouver quelqu'un.`,
    opts: (s, c) => [
      { l:`Le vendre`, mgr:{ k:'vendre23' },
        dits:[{ c:'foot', t:`💰 ${sous(cNetVente(c.prix))} pour ton budget, ${c.quand}` }, { c:'risk', t:`🎽 d'ici là, c'est ${c.autre} qui joue` }] },
      { l:"« C'est trop tard. »", mgr:{ k:'non23' },
        dits:[{ c:'foot', t:"⚽ ton équipe ne bouge pas" }, { c:'risk', t:`💔 ${s} rate le contrat de sa vie, et il le sait` }] },
      !c.trop && { l:"Refuser, et l'augmenter ce soir", mgr:{ k:'plus23' },
        dits:[{ c:'foot', t:`🤝 ${s} reste, et il a été entendu` }, { c:'risk', t:`🧾 ${sous(ct3(c.plus - c.sal))} de salaires en plus, chaque année` }] } ].filter(Boolean) },
  { id:'europePart', quand: () => vuV('europePart') < 1 && vecuFrais('europePart', 2) && !!cSansEurope(), prio: () => Math.random() < .3,
    cible: () => { vecuNoter('europePart'); return cSansEurope(); }, sujet: () => (cSansEurope() || {}).nom || null,
    titre: "« Sans l'Europe, je m'en vais »",
    texte: (s, c) => `${s} a ${c.age} ans, et il est ce que tu as de mieux. Il est resté debout. « On est ${rangOrd(c.pl)}, coach. Moi, je veux jouer l'Europe. Ici, ou ailleurs. »`,
    options:[
      { l:"Lui promettre l'Europe", formeSujet:3.5, mgr:{ k:'promEurope' },
        dits:[{ c:'foot', t:"🔥 il va tout donner jusqu'en mai" }, { c:'risk', t:"🚪 sur le podium ou vainqueurs de la coupe, sinon il s'en va" }] },
      { l:"« Personne n'est plus grand que le club »", ligne:2.4, formeSujet:-3, mgr:{ k:'grandClub' },
        dits:[{ c:'foot', t:"✊ le vestiaire a entendu, et il aime ça" }, { c:'risk', t:"😤 lui va se fermer pendant des semaines" }] },
      { l:"Le laisser chercher un club", formeSujet:2, mgr:{ k:'cherche' },
        dits:[{ c:'foot', t:"💰 il partira en juin à un bon prix, et il jouera libéré" }, { c:'risk', t:"🌟 tu perds ton meilleur joueur" }] } ] },
  { id:'greve', quand: () => S.journee >= 1 && !!cGreve(), prio: () => Math.random() < .7,
    cible: () => cGreve(), sujet: () => (cGreve() || {}).nom || null,
    titre: s => `${s} ne s'entraîne plus`,
    texte: (s, c) => `Tu as refusé son départ ${c.ete ? 'cet été' : 'cet hiver'}. Ce matin, son casier était vide et son téléphone coupé. Les autres ont fait la séance en regardant la place où il se met d'habitude.`,
    options:[
      { l:"Le mettre à l'écart un mois", ligne:2, mgr:{ k:'ecart' },
        dits:[{ c:'foot', t:"✊ la règle est la même pour tout le monde" }, { c:'risk', t:"🕳️ quatre matchs sans lui" }] },
      { l:"Aller le voir chez lui", ligne:-2, mgr:{ k:'chezLui' },
        dits:[{ c:'foot', t:"🚗 il peut être là demain" }, { c:'risk', t:"👀 les autres auront compris comment on fait" }] },
      { l:"Lui promettre son départ au prochain mercato", formeSujet:2, mgr:{ k:'promVente' },
        dits:[{ c:'foot', t:"⚽ il rejoue dès samedi" }, { c:'risk', t:"✍️ il faudra tenir parole" }] } ] },
  { id:'reculer', quand: () => S.journee >= 2 && S.journee <= 24 && vecuFrais('reculer', 2) && !!cReculer(),
    cible: () => { vecuNoter('reculer'); return cReculer(); }, sujet: () => (cReculer() || {}).nom || null,
    titre: s => `Un autre poste pour ${s}`,
    texte: (s, c) => `Il a ${c.age} ans, et il arrive une seconde après le ballon. ${pers('adjoint').prenom} l'a remarqué aussi : « ${MGR_UN[c.de] === 'un milieu' ? 'Au milieu' : 'Devant'}, c'est fini pour lui. Mais ${MGR_OU[c.a]}, avec le jeu en face… il voit tout avant les autres. »`,
    opts: (s, c) => [
      { l:`Le faire reculer ${MGR_OU[c.a]}`, onze:true, mgr:{ k:'reculer' },
        dits:[{ c:'foot', t:"⏳ il peut durer plus longtemps à ce poste" }, { c:'risk', t:"🧭 quelques matchs pour apprendre" }, { c:'risk', t:`💔 ${c.contre} perd sa place` }] },
      { l:"Le laisser à son poste", formeSujet:-1.5, mgr:{ k:'resterPoste' },
        dits:[{ c:'foot', t:`🤝 ${c.contre} garde la sienne` }, { c:'risk', t:"🪑 lui finira sur le banc, et il l'a compris" }] } ] });

/* ---------- le joueur·euse ---------- */
/* TON NUMÉRO PRÉFÉRÉ (le propriétaire, 01/01/2027 : « c'est pas forcément le numéro 10…
   ton numéro préféré se libère, et il y a un autre joueur qui le veut »). Tu le choisis à la
   création, ou dans « Situation » pour une partie d'avant. Dans chaque club, quelqu'un le porte
   déjà (`S.numTenu`) ; l'été où il s'en va, le maillot est libre (`S.numLibre`).
   Avant 1995 on jouait de 1 à 11 selon sa place du jour : personne n'avait de numéro à soi. */
const MGR_NUM = { G:1, D:5, M:10, A:9 }, NUM_FIXES = 1995, NUM_GRANDS = [7, 9, 10];
const numGrand = n => NUM_GRANDS.includes(n);
const numChoix = poste => (poste === 'G' ? [1] : []).concat(Array.from({ length:39 }, (_, i) => i + 2), poste === 'G' ? [99] : [77, 99]);
const mgrNumero = () => S.numero && S.numero.club === S.club.nom ? S.numero.n : null;
/* Qui peut porter ce numéro : un défenseur n'a pas le 9. */
const numPostes = n => n === 1 ? ['G'] : n <= 5 ? ['D'] : n === 6 || n === 8 ? ['M'] : n === 9 ? ['A'] : n <= 11 ? ['M', 'A'] : ['D', 'M', 'A'];
/* En arrivant dans un club, puis chaque été : qui le porte, et est-il toujours là ? */
function numSaison(){
  if (S.mode !== 'joueur' || !S.numPref || S.annee < NUM_FIXES || mgrNumero()) return;
  const n = S.numPref, tous = S.equipe.concat(S.concurrents || []), t = S.numTenu, ici = t && t.club === S.club.nom;
  S.numLibre = null; S.numDuel = null;
  if (ici && tous.some(x => x.nom === t.nom)) return;
  if (ici){ S.numLibre = { club:S.club.nom, an:S.annee, parti:t.nom }; S.numTenu = null; return; }
  const l = tous.filter(x => numPostes(n).includes(x.poste)).sort((a, b) => b.niv - a.niv);
  if (!l.length || (n > 11 && Math.random() < .4)){ S.numTenu = null; S.numero = { club:S.club.nom, n, an:S.annee }; jrn('vestiaire', `Personne ne portait le ${n} à ${S.club.nom} : ton numéro est à toi.`); return; }
  // un ancien, le plus souvent : c'est lui qui a eu le temps de l'obtenir, et il partira avant toi
  const vieux = l.filter(x => x.age >= 29);
  S.numTenu = { club:S.club.nom, nom: (vieux.length ? pick(vieux) : n > 11 ? pick(l) : l[0]).nom };
}
function numChoisir(n){ if (S.numPref) return; S.numPref = n; numSaison(); sauver(); rendreSurPlace(); }
const numChipsHTML = (poste, on, f) => `<div class="tris defile">${numChoix(poste).map(n => `<button class="tri${n === on ? ' on' : ''}" onclick="${f}(${n})">${n}</button>`).join('')}</div>`;
function numCase(){
  if (S.annee < NUM_FIXES) return '';
  const n = S.numPref, t = S.numTenu, c = (txt, mot, o) => celSit('\u{1F455}', "Ton numéro", txt, false, null, { mot, ...o });
  if (!n) return c("Chacun a un numéro qui compte plus que les autres. Lequel est le tien ?", 'à choisir', { ton:'moy', html:numChipsHTML(S.moi.poste, null, 'numChoisir') });
  if (mgrNumero()) return c(`Le ${n}, ton préféré, est à toi.${numGrand(n) ? " Le stade te pardonne moins les mauvais soirs." : ''}`, `le ${n}`);
  if (S.numDuel && S.numDuel.club === S.club.nom) return c(`Ton préféré est le ${n}. ${S.numDuel.nom} le veut aussi : il sera au premier qui marque.`, `le ${n} ?`);
  if (S.numLibre && S.numLibre.club === S.club.nom) return c(`Ton préféré est le ${n}. ${S.numLibre.parti} le portait, et il est parti.`, `le ${n}, libre`);
  return c(`Ton préféré est le ${n}. ${t && t.club === S.club.nom ? `Ici, c'est ${t.nom} qui le porte.` : "Ici, il n'est pas à toi."}`, 'pas le tien');
}
/* Celui qui le portait est parti, et un autre le veut aussi. */
function jNumero(){
  const l = S.numLibre, n = S.numPref; if (!l || !n || l.club !== S.club.nom || l.an !== S.annee || S.journee > 8 || mgrNumero()) return null;
  const z = S.moi.poste === 'M' || S.moi.poste === 'A' ? ['M', 'A'] : [S.moi.poste];
  const a = S.equipe.filter(x => z.includes(x.poste)).sort((x, y) => y.niv - x.niv)[0];
  const r = numGrand(n) ? "il l'attend depuis des années" : ["il le portait dans son ancien club", "c'était celui de son frère", n <= 31 ? `sa fille est née un ${n}` : "c'était le numéro de sa maison, enfant"][[...(a ? a.nom : '')].reduce((t, c) => t + c.charCodeAt(0), 0) % 3];
  return a ? { nom:a.nom, parti:l.parti, n, grand:numGrand(n), raison:r, buteur: z.length > 1 } : null;
}
/* Ton record de buts, et ce qu'il manque pour le battre. */
function jRecord(){
  const best = Math.max(0, ...((S.carriere || {}).annees || []).map(a => a.buts || 0)), i = S.journee + 1 < JOURNEES ? matchAnnexe(S.journee + 1) : null;
  const k = best + 1 - (S.stats.buts || 0); if (best < 6 || k < 1 || k > 3 || !i || !S.eqJour || S.eqJour.statut !== 'titulaire') return null;
  const r = S.concurrents.concat(S.equipe.filter(x => x.poste === S.moi.poste)).filter(dispoDe).filter(x => !(S.eqJour.onze || []).some(o => o.n === x.nom)).sort((a, b) => b.niv - a.niv)[0];
  return r ? { best, k, nom:r.nom, comp: i.c === 'euro' ? "l'Europe" : 'la coupe' } : null;
}
/* Un bon joueur qui ne joue plus, et celui qui a sa place. */
function jAccompagner(){
  if (!S.eqJour || S.journee < 9 || S.journee > 28 || S.liens.coach < 40) return null;
  const onze = (S.eqJour.onze || []).map(o => o.n);
  const j = S.equipe.filter(x => dispoDe(x) && x.age >= 21 && x.poste !== 'G' && x.poste !== S.moi.poste && !onze.includes(x.nom) && x.niv >= S.club.force - 3 && (x.nb || 0) <= S.journee * .45).sort((a, b) => b.niv - a.niv)[0]; if (!j) return null;
  const c = S.equipe.filter(x => x.poste === j.poste && onze.includes(x.nom)).sort((a, b) => a.niv - b.niv)[0];
  return c ? { nom:j.nom, nb:j.nb || 0, contre:c.nom } : null;
}
const jAncien = () => S.equipe.filter(x => x.age >= 28 && dispoDe(x)).sort((a, b) => b.age - a.age)[0];
let MGR_J = null;     // ce que la situation en cours a trouvé : lu par ses textes, juste après
ARRETS.push(
  { id:'numero', quand: () => vuV('numero') < 1 && !!jNumero(), prio: () => true,
    avant: () => { MGR_J = jNumero(); }, sujet: () => MGR_J,
    titre: c => `Ton numéro est libre : le ${c.n}`,
    texte: c => `C'est le ${c.n} que tu dessinais sur tes cahiers. ${c.parti} est parti, et son maillot est plié sur le banc du vestiaire. L'intendant te regarde. « Alors, je le mets à qui ? » ${c.nom} s'est arrêté de lacer ses chaussures : ${c.raison}.`,
    opts: c => [
      { l:"Le prendre", liens: c.grand ? { supporters:7, agent:4 } : { supporters:3 }, axes:{ ment:2 }, ligneMoi:-5, mgr:{ k:'numPrendre', d:c },
        dit:[{ c:'foot', t: c.grand ? "📣 tu deviens le visage de l'équipe" : "🧠 tu as enfin ton numéro dans le dos" }, c.grand && { c:'risk', t:"👀 le stade te pardonnera moins, tant que tu le portes" }, { c:'risk', t:`💔 ${c.nom} le voulait aussi` }].filter(Boolean) },
      { l:`Le laisser à ${c.nom}`, ligneMoi:6, liens: c.grand ? { agent:-5 } : {}, axes:{ ment:-1.5 }, mgr:{ k:'numLaisser', d:c },
        dit:[{ c:'foot', t:"✊ ta ligne s'en souviendra" }, { c:'risk', t:`👕 tu ne l'auras pas tant que ${c.nom} est là` }, c.grand && { c:'risk', t:"📞 ton agent avait déjà appelé l'équipementier" }].filter(Boolean) },
      c.buteur && { l:"« Au premier qui marque »", mgr:{ k:'numDuel', d:c },
        dit:[{ c:'foot', t:"🤝 personne ne pourra rien dire" }, { c:'risk', t:"🎲 s'il marque avant toi, il est à lui" }] } ].filter(Boolean) },
  { id:'record', quand: () => vuV('record') < 1 && S.journee >= 9 && S.etats.blessure <= 0 && !!jRecord(), prio: () => Math.random() < .7,
    avant: () => { MGR_J = jRecord(); }, sujet: () => MGR_J,
    titre: c => c.k === 1 ? "Il t'en manque un" : `Il t'en manque ${surnbs(c.k)}`,
    texte: c => `Ton record est à ${c.best} buts. ${c.k === 1 ? 'Encore un' : `Encore ${surnbs(c.k)}`}, et il tombe. Le coach a ouvert le calendrier : « Samedi, tu souffles. ${maj1(c.comp)}, juste après, j'ai besoin de toi entier. »`,
    opts: c => [
      { l:"Demander à jouer", liens:{ coach:-4 }, mgr:{ k:'recJouer', d:c },
        dit:[{ c:'foot', t:"🥇 un match de plus pour ton record" }, { c:'risk', t:`🫁 tu arriveras fatigué pour ${c.comp}` }, { c:'risk', t:`💔 ${c.nom} devait commencer` }] },
      { l:"Souffler", forfait:1, fit:12, liens:{ coach:5 }, mgr:{ k:'recSouffler', d:c },
        dit:[{ c:'foot', t:`🔋 tu seras entier pour ${c.comp}` }, { c:'risk', t:"🥇 un match de moins pour ton record" }, { c:'risk', t:`🎽 ${c.nom} prend ta place samedi` }] } ] },
  { id:'accompagner', quand: () => vuV('accompagner') < 1 && S.sansJouer < 2 && vecuFrais('accompagner', 2) && !!jAccompagner(),
    avant: () => { vecuNoter('accompagner'); MGR_J = jAccompagner(); }, sujet: () => MGR_J,
    titre: "« Viens avec moi »",
    texte: c => `${c.nom} n'a joué que ${c.nb} match${c.nb > 1 ? 's' : ''}. Il t'attend devant le bureau du coach. « Si j'y vais seul, il me dira d'être patient. Si tu es là, il écoutera. »`,
    opts: c => [
      { l:"Y aller avec lui", ligneMoi:2, mgr:{ k:'accYaller', d:c },
        dit:[{ c:'foot', t:"🤝 il peut retrouver sa place" }, { c:'risk', t:"🎽 le coach s'en souviendra" }, { c:'risk', t:`💔 ${c.contre} apprendra que tu y étais` }] },
      { l:"« Vas-y seul »", liens:{ vestiaire:-4, coach:2 },
        dit:[{ c:'foot', t:"🎽 tu ne te mêles pas du onze" }, { c:'risk', t:"✊ il racontera ce que tu as répondu" }] } ] },
  { id:'joueurAdjoint', quand: () => S.moi.age >= 33 && S.journee >= 5 && S.journee <= 26 && S.liens.coach >= 50 && !S.joueurAdjoint && vecuFrais('joueurAdjoint', 9) && !!jAncien(),
    avant: () => { vecuNoter('joueurAdjoint'); const j = jAncien(); MGR_J = { nom:j.nom, age:S.moi.age }; }, sujet: () => MGR_J,
    titre: "Un pied sur le banc",
    texte: c => `Le coach a poussé un sifflet sur la table. « Tu as ${c.age} ans, et tu parles déjà comme un entraîneur. Joueur et adjoint, les deux. Tu jouerais moins, mais tu serais là quand on fait l'équipe. »`,
    opts: c => [
      { l:"Prendre le sifflet", liens:{ coach:10, club:8, vestiaire:-6 }, mgr:{ k:'adjOui', d:c },
        dit:[{ c:'foot', t:"✍️ un an de contrat de plus" }, { c:'risk', t:"🪑 tu commenceras moins de matchs" }, { c:'risk', t:"🤐 les autres ne te diront plus tout" }] },
      { l:"« Je suis encore un joueur »", axes:{ ment:1.5 }, liens:{ coach:-4 }, mgr:{ k:'adjNon', d:c },
        dit:[{ c:'foot', t:"⚽ ta place ne bouge pas" }, { c:'risk', t:`🎽 ce sera ${c.nom}, et c'est à lui que le coach parlera` }] } ] });

/* ---------- ce que ça change ---------- */
function mgrAppliquer(v, sujet, c){
  c = v.d || c || {};
  const j = S.mode === 'coach' ? cJoueur(sujet) : null, f = (nom, x) => { const y = S.equipe.concat(S.concurrents || []).find(z => z.nom === nom); if (y) bougerForme(y, x); return y; };
  if (['vendreJuin', 'staffSal', 'verra'].includes(v.k)) return rgAppliquerArret(v.k, c);
  if (v.k === 'terrain'){
    if (!v.t) return `Il a tracé les mêmes lignes qu'hier, au centimètre. « Comme ça, au moins, je ne me trompe pas. »`;
    S.terrain = { club:S.club.nom, an:S.annee, t:v.t, r:[0, 0, 0] };
    jrn('vestiaire', `Tu fais tracer un terrain ${v.t > 0 ? 'large' : 'étroit'} jusqu'en mai.`);
    return v.t > 0 ? `Il a reculé les lignes jusqu'aux panneaux. ${c.vite || sujet} est venu marcher le long de la touche, et il a souri.` : `Il a rapproché les lignes de trois mètres de chaque côté. ${c.vite || sujet} a demandé où était passé le reste.`;
  }
  if (v.k === 'corriger'){ S.mgrF = { club:S.club.nom, v:1, n:6, des:S.journee + 1 }; return `Tu as repris les bases dès le lendemain. ${sujet} a demandé ce qu'il avait fait de mal.`; }
  if (v.k === 'taire'){ S.taire = { club:S.club.nom, an:S.annee, j:S.journee + 5 }; return `${pers('analyste').prenom} a rangé ses chiffres. « Alors on ne s'est rien dit. »`; }
  if (v.k === 'vendre23'){
    if (!j) return '';
    const m = S.marche, avant = m.budget; cOublierDemande(c.nom);
    cDemandeVendre({ nom:c.nom, poste:c.poste, age:c.age, niv:c.niv, tit:true, vers:c.vers, prix:c.prix });
    const net = ct3(m.budget - avant); m.budget = avant;
    S.cagnotte23 = { club:S.club.nom, v:net };
    return `Signé à 23 h 47. ${sous(net)} t'attendent ${c.quand}. ${c.autre} a reçu un message à minuit : « Samedi, tu commences. »`;
  }
  if (v.k === 'non23'){ if (j){ j.frustre = 10; j.rancune = Math.max(j.rancune || 0, 2); j.greve = true; bougerForme(j, -2); }
    return `${sujet} a attendu minuit dans le couloir. Son agent a claqué la porte pour lui.`; }
  if (v.k === 'plus23'){ if (j){ j.salV = c.plus; bougerForme(j, 2); }
    return `${sous(c.plus)} par an, griffonnés sur la première feuille venue. ${sujet} a rappelé sa femme : « On reste. »`; }
  if (v.k === 'promEurope'){ S.promEurope = { nom:sujet, club:S.club.nom, an:S.annee }; return `Il t'a tendu la main. « En mai, je m'en souviendrai. » Toi aussi, il vaudrait mieux.`; }
  if (v.k === 'grandClub'){ if (j){ j.frustre = 7; j.rancune = Math.max(j.rancune || 0, 2); } return `${sujet} a hoché la tête, longtemps. Le soir même, tout le vestiaire connaissait la phrase par cœur.`; }
  if (v.k === 'cherche'){ if (j){ j.partJuin = S.annee; j.prixJuin = .95; } jrn('vestiaire', `${sujet} cherchera un club en juin, avec ton accord.`); return `« Merci, coach. » Il s'est assis, enfin. Il partira en juin, et il finira la saison à fond.`; }
  if (v.k === 'ecart'){ if (j){ delete j.greve; j.frustre = 0; j.susp = Math.max(j.susp || 0, 4); bougerForme(j, -2); cPoserEquipeDuJour(); } return `Il s'entraînera seul, à huit heures, pendant un mois. Personne n'a protesté.`; }
  if (v.k === 'chezLui'){
    if (j) delete j.greve;
    if (Math.random() < clamp(.6 + (cAxe('groupe') - 55) * .008, .4, .8)){ if (j){ j.frustre = 0; j.rancune = 0; bougerForme(j, 2); } return `Sa mère a ouvert, et elle vous a laissés seuls. Le lendemain, il était le premier sur le terrain. Les autres ont fait semblant de ne pas compter les jours.`; }
    if (j) j.susp = Math.max(j.susp || 0, 1); cPoserEquipeDuJour();
    return `Les volets étaient fermés. Tu as attendu une heure dans la voiture. Il est revenu lundi, sans un mot, et il ne jouera pas samedi.`;
  }
  if (v.k === 'promVente'){ if (j){ delete j.greve; j.frustre = 0; j.rancune = 0; } S.promVente = { nom:sujet, club:S.club.nom }; jrn('vestiaire', `Tu promets à ${sujet} de le laisser partir au prochain mercato.`); return `Il a rallumé son téléphone devant toi. « Au prochain mercato. Vous l'avez dit. »`; }
  if (v.k === 'reculer'){
    if (!j) return ''; j.poste = c.a; j.niv = Math.round((j.niv - 1.5) * 10) / 10; j.adapt = 2.5; j.recul = true; cSyncEffectif();
    jrn('vestiaire', `${sujet} change de poste : ${MGR_OU[c.a]}, à ${c.age} ans.`);
    return `Il a pris la place ${cDe(c.contre)}. La première demi-heure, il s'est placé trop haut. La deuxième, c'est lui qui replaçait les autres.`;
  }
  if (v.k === 'resterPoste') return `${sujet} t'a remercié, sans avoir l'air content. ${c.contre}, lui, n'a jamais su qu'on en avait parlé.`;
  /* le joueur·euse */
  if (v.k === 'numPrendre'){ S.numLibre = null; S.numero = { club:S.club.nom, n:c.n, an:S.annee }; f(c.nom, -3); jrn('vestiaire', `Tu prends le ${c.n} de ${S.club.nom}.`); return `Tu l'as enfilé devant tout le monde. ${c.nom} a repris ses lacets.`; }
  if (v.k === 'numLaisser'){ S.numLibre = null; S.numTenu = { club:S.club.nom, nom:c.nom }; f(c.nom, 4); (S.filTrace = S.filTrace || []).push({ an:S.annee, t:`Tu as laissé le ${c.n} à ${c.nom}. C'était ton numéro depuis toujours.` }); return `${c.nom} l'a tenu un moment sans le mettre. « Tu sais que je n'aurais jamais demandé. »`; }
  if (v.k === 'numDuel'){ S.numLibre = null; S.numTenu = { club:S.club.nom, nom:c.nom }; S.numDuel = { club:S.club.nom, n:c.n, nom:c.nom, an:S.annee }; return `L'intendant a reposé le maillot sur l'étagère. « Bon. J'attends, alors. »`; }
  if (v.k === 'recJouer'){ S.apresSam = { an:S.annee, j:S.journee, fit:-12 }; f(c.nom, -2); return `« D'accord, mais ${c.comp}, tu la joueras quand même. » ${c.nom} avait déjà mis son maillot de titulaire.`; }
  if (v.k === 'recSouffler'){ S.repos = true; f(c.nom, 2.5); return `Tu regarderas samedi depuis la tribune. ${c.nom} joue à ta place, et le record attendra.`; }
  if (v.k === 'accYaller'){
    const p = clamp(.5 + (S.liens.coach - 55) * .007, .25, .75), ok = Math.random() < p;
    S.liens.coach = clamp(S.liens.coach - (ok ? 4 : 8));
    if (ok){ f(c.nom, 5); f(c.contre, -3.5); poserEquipeDuJour(); return `Le coach a écouté jusqu'au bout. « Tu te rends compte que tu me demandes d'asseoir ${c.contre} ? » ${c.nom} aura sa chance.`; }
    f(c.nom, 1.5); bougerVestiaire(1.5);
    return `« Et toi, tu fais mon équipe, maintenant ? » Vous êtes ressortis tous les deux. ${c.nom} t'a quand même remercié.`;
  }
  if (v.k === 'adjOui'){ S.joueurAdjoint = S.club.nom; S.contrat = (S.contrat || 1) + 1; jrn('vestiaire', `Tu deviens joueur-adjoint à ${S.club.nom}.`); (S.filTrace = S.filTrace || []).push({ an:S.annee, t:`Joueur-adjoint à ${S.club.nom} : le lundi, c'est toi qui ouvrais la porte du vestiaire.` });
    return `Lundi, tu avais le sifflet autour du cou. Dans le vestiaire, une conversation s'est arrêtée quand tu es entré.`; }
  if (v.k === 'adjNon'){ f(c.nom, 1.5); return `Le coach a repris le sifflet. Le lendemain, c'est ${c.nom} qui l'avait.`; }
  return '';
}

/* ---------- après le match ---------- */
function mgrMatch(m, res, mot){
  mgrNoterOcc(m, res);
  const te = cTerrain();
  if (te && m.adv && m.adv.dom){ te.r[res === 'V' ? 0 : res === 'N' ? 1 : 2]++; if (te.t > 0) S.grp.fr = clamp(S.grp.fr - C_TER_FR); else S.liens.supporters = clamp(S.liens.supporters - .6); }
  const t = S.taire;
  if (t){
    if (t.club !== S.club.nom || t.an !== S.annee) S.taire = null;
    else if (res === 'D'){ S.taire = null; cBougerVestiaire(-3.5); cBougerCredit(-8); mot('vestiaire', false, "L'analyste avait prévenu, et tu n'avais rien dit. Dans le vestiaire, tout le monde le sait maintenant."); }
    else if (S.journee + 1 >= t.j){ S.taire = null; mot('vestiaire', true, "Vous n'avez pas perdu depuis. L'analyste n'en a plus reparlé."); }
  }
}
function mgrSemaine(){
  const g = S.mgrF; if (g){ if (g.club !== S.club.nom) S.mgrF = null; else if (S.journee >= g.des && --g.n <= 0) S.mgrF = null; }
  S.equipe.forEach(j => { if (j.greve && !(j.frustre > 0)) delete j.greve; });
}
function mgrMatchJ(m){
  const vu = (k, up, t) => m.mvt.push({ k, up, mot:t });
  const d = S.numDuel;
  if (d){
    const lui = (m.evs || []).filter(e => e.type === 'but' && e.nous && e.qui === d.nom).map(e => e.min)[0];
    const toi = m.buts > 0 ? Math.min(...(m.evs || []).filter(e => e.type === 'but' && e.moi).map(e => e.min), 90) : null;
    if (d.club !== S.club.nom || d.an !== S.annee) S.numDuel = null;
    else if (toi != null && (lui == null || toi <= lui)){ S.numDuel = null; S.numTenu = null; S.numero = { club:S.club.nom, n:d.n, an:S.annee }; vu('supporters', true, `Tu as marqué le premier : le ${d.n} est à toi. ${d.nom} t'a tendu le maillot lui-même.`); jrn('vestiaire', `Le ${d.n} de ${S.club.nom} est à toi.`); }
    else if (lui != null){ S.numDuel = null; const j = S.equipe.find(x => x.nom === d.nom); if (j) bougerForme(j, 2); vu('vestiaire', false, `${d.nom} a marqué avant toi. Le ${d.n} est à lui.`); }
  }
  /* Le 7, le 9 ou le 10 : on t'aime plus, et on te pardonne moins. */
  if (numGrand(mgrNumero()) && m.minutes >= 45 && !m.mer){ if (m.note < 5) { S.liens.supporters = clamp(S.liens.supporters - 2.5); vu('supporters', false, `Avec le ${mgrNumero()} dans le dos, un soir comme ça ne passe pas.`); } else if (m.note >= 7.5) S.liens.supporters = clamp(S.liens.supporters + 1.5); }
  const best = Math.max(0, ...((S.carriere || {}).annees || []).map(a => a.buts || 0));
  if (m.buts && best >= 6 && S.stats.buts > best && S.stats.buts - m.buts <= best){ S.liens.supporters = clamp(S.liens.supporters + 3); vu('supporters', true, `${S.stats.buts} buts : ton record est battu.`); jrn('match', `Record battu : ${S.stats.buts} buts dans la saison, l'ancien était à ${best}.`); }
}
function mgrSemaineJ(){
  const a = S.apresSam; if (a){ S.apresSam = null; if (a.an === S.annee && a.j === S.journee) S.etats.fraicheur = clampFr(S.etats.fraicheur + a.fit); }
}
/* L'argent d'un départ de dernière minute : il entre dans la fenêtre d'après. */
function mgrCagnotte(){
  const k = S.cagnotte23; if (!k) return 0; S.cagnotte23 = null;
  if (k.club !== S.club.nom) return 0;
  jrn('mercato', `L'argent de la vente de dernière minute est là : ${sous(k.v)} de plus pour ce mercato.`); return k.v;
}
/* Ce que tu as promis et qui court encore : une case de « Situation ». */
function mgrCases(){
  const l = [], p = S.promEurope, v = S.promVente, k = S.cagnotte23;
  if (p && p.club === S.club.nom) l.push({ ico:'🌍', t:`L'Europe, à ${p.nom}`, s:"Sur le podium, ou vainqueurs de la coupe. Sinon, il part en juin." });
  if (v && v.club === S.club.nom) l.push({ ico:'🚪', t:`Un départ, à ${v.nom}`, s:"Au prochain mercato, un club viendra pour lui." });
  if (k && k.club === S.club.nom) l.push({ ico:'💰', t:`${sous(k.v)} de côté`, s:"La vente de dernière minute. Pour le prochain mercato." });
  const te = cTerrain(), n = te ? te.r[0] + te.r[1] + te.r[2] : 0;
  const ter = te ? celSit('📏', "Ton terrain", `${te.t > 0 ? "Large : bon pour qui aime l'espace, chez toi comme en face." : "Étroit : bon pour qui défend serré, chez toi comme en face."} ${n ? `Chez toi depuis : ${te.r[0]} victoire${te.r[0] > 1 ? 's' : ''}, ${te.r[1]} nul${te.r[1] > 1 ? 's' : ''}, ${te.r[2]} défaite${te.r[2] > 1 ? 's' : ''}.` : ''}`, 'ter', te.t > 0 ? "Jusqu'en mai. Chaque match à domicile fatigue un peu plus." : "Jusqu'en mai. Le stade s'ennuie un peu à chaque match.", { mot: te.t > 0 ? 'large' : 'étroit' }) : '';
  return ter + (l.length ? celSit('✍️', "Ce que tu as promis", l.map(x => x.t).join(' · '), 'mgr', null, { mot:`${l.length} en cours`, lis:l, nu:true }) : '');
}
