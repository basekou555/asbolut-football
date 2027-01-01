/* ========== PASSER CHEZ LES RIVAUX ==========
   Le propriétaire, 01/01/2027 : « moi étant entraîneur de l'OL, j'ai beaucoup d'offres de
   joueurs du PSG, alors qu'il y a une grosse rivalité et que dans la vraie vie, c'est jamais le
   cas… ou que ça crée des arrêts un peu spéciaux ». Les deux à la fois : le marché ordinaire ne
   traverse plus une grande rivalité (`sansRival()`), dans aucun sens et pour personne ; et de
   temps en temps, ça arrive, et c'est un événement. Leur porte dans une option est `riv`. */
const sansRival = l => l.filter(e => !estDerby(S.club.nom, e.nom) && !arEnnemi(e.nom));   // ni un club à qui on a laissé une ardoise
/* Le grand rival qui joue dans ton pays cette année : le plus fort s'il y en a deux. */
const leRival = () => toutesLesEquipes().filter(e => estDerby(S.club.nom, e.nom)).sort((a, b) => b.force - a.force)[0] || null;
const rivQuand = () => S.journee >= 9 && S.journee <= 15 && eraHasWinterMercato(S.annee) || S.journee >= 24 && S.journee <= 32;
const rivLibre = id => vecuFrais(id, 3) && ['transfuge', 'trahison'].every(x => vuV(x) < 1);

/* ---------- l'un des leurs veut venir ---------- */
const rivPrix = j => ct3(cValeur(j.v, j.a) * .85 * cFacteurContrat(finDe(j.n, S.annee) - S.annee + 1));
/* Un vrai joueur de chez eux, meilleur que ton dernier titulaire à son poste, et que tu peux
   t'offrir en vendant quelqu'un : promettre un joueur hors de portée ne servirait à rien. */
function cTransfuge(){
  const e = leRival(); if (!e || S.dossierDS) return null;
  const miens = S.equipe.filter(y => !y.pret && !y.partJuin), st = cRecettes().st;
  const bourse = cBudget(S.journee < J_HIVER) + Math.max(0, ...miens.map(y => cNetVente(cPrixVente(y))).sort((a, b) => b - a).slice(4, 6));
  const paie = po => cPlafondDur() - cMasse() + Math.max(0, ...miens.filter(y => y.poste === po).map(cSalDe));
  const l = e.sq.filter(j => rivPrix(j) <= bourse && cSalDe({ nom:j.n, niv:j.v, age:j.a }, st) * 1.1 <= paie(j.p)).filter(j => j.p !== 'G' && !j.pr && j.a >= 20 && j.a <= 30 && j.v >= cMonOnze(j.p) + 1 && j.v <= cMonOnze(j.p) + 7)
    .map(j => ({ j, banc: e.sq.filter(x => x.p === j.p && x.v > j.v).length >= FORMATION[j.p] }))
    .sort((a, b) => (b.banc ? 1 : 0) - (a.banc ? 1 : 0) || b.j.v - a.j.v)[0];
  return l ? { nom:l.j.n, poste:l.j.p, age:l.j.a, niv:Math.round(l.j.v), pot:l.j.t, de:e.nom, banc:l.banc } : null;
}
/* ---------- ils veulent le tien ---------- */
function cTrahison(){
  const e = leRival(); if (!e || S.venteRival) return null;
  const j = cBase().onze.map(x => x.ref).filter(x => x && x.poste !== 'G' && !x.recrue && !x.pret && !x.partJuin && !x.retraite && x.age <= 30 && cReste(x) >= 2
    && S.equipe.filter(y => y.poste === x.poste).length > FORMATION[x.poste] + 1).sort((a, b) => b.niv - a.niv)[0];
  return j ? { nom:j.nom, poste:j.poste, age:j.age, niv:j.niv, vers:e.nom, prix: ct3(cPrixVente(j) * 1.8), quand:cMotFenetre() } : null;
}
/* Le mercato d'après : il y va vraiment, et l'argent entre. */
function rivVendre(){
  const v = S.venteRival; S.venteRival = null;
  const j = v && v.club === S.club.nom ? cJoueur(v.nom) : null; if (!j || j.pret) return false;
  cDemandeVendre({ nom:v.nom, poste:j.poste, age:j.age, niv:j.niv, tit: cMonOnze(j.poste) <= j.niv, vers:v.vers, prix:v.prix },
    `${v.nom} a signé à ${v.vers}. ${sous(cNetVente(v.prix))} pour ton budget.`);
  return true;
}
/* Un mercato ouvert avant ce lot : les dossiers des rivaux s'en vont, leurs demandes viennent d'ailleurs. */
function rivNettoyer(){
  const m = S.marche, la = m.deck[m.idx], r = n => !!n && estDerby(S.club.nom, n);
  m.deck = m.deck.filter(x => !r(x.de) || x.cle === 'ds');
  m.idx = Math.max(0, m.deck.indexOf(la));
  (m.demandes || []).forEach(d => { if (r(d.vers)) d.vers = null; });
}
/* ---------- il rejoue contre les siens ---------- */
function cRetour(){
  const f = feuAffiche(adversaire(S.journee)); if (!f || f.type !== 'derby') return null;
  const a = adversaire(S.journee).nom;
  return S.equipe.filter(j => j.exRival === a && !j.exVu && dispoDe(j)).sort((x, y) => y.niv - x.niv)[0] || null;
}

CARRETS.unshift(
  { id:'retourRival', quand: () => !!cRetour(), prio: () => true,
    sujet: () => (cRetour() || {}).nom || null, cible: () => ({ de:adversaire(S.journee).nom, dom:!!adversaire(S.journee).dom }),
    titre: s => `${s} contre les siens`,
    texte: (s, c) => `${c.dom ? `Ils ont loué douze cars pour venir le siffler.` : `Là-bas, son visage est barré sur tous les murs.`} ${s} a demandé à te voir. « Coach, samedi, ne me cachez pas. »`,
    options:[
      { l:"Le faire commencer", onze:true, riv:{ k:'jouer' },
        dits:[{ c:'foot', t:"🔥 s'il gagne ce match, le stade l'adopte" }, { c:'risk', t:"🗣️ si vous perdez, on dira qu'il l'a fait exprès" }] },
      { l:"Le garder sur le banc", onze:false, formeSujet:-3, ligne:1.5, riv:{ k:'cacher' },
        dits:[{ c:'foot', t:"🧘 les autres jouent un match, pas une affaire" }, { c:'risk', t:"💔 il croyait que tu le défendrais" }] } ] });
CARRETS.push(
  { id:'transfuge', quand: () => rivQuand() && rivLibre('transfuge') && !!cTransfuge(), prio: () => Math.random() < .12,
    cible: () => { vecuNoter('transfuge'); return cTransfuge(); }, sujet: () => (cTransfuge() || {}).nom || null,
    titre: "Un café, loin du centre",
    texte: (s, c) => `Son agent a choisi une station-service, et il a gardé sa casquette. « ${s}${c.banc ? ` n'en peut plus du banc ${cDe(c.de)}` : ` ne veut plus jouer pour ${c.de}`}. Il veut venir chez vous. Oui, je sais ce que ça veut dire. Lui aussi. »`,
    opts: (s, c) => [
      { l:"« Dis-lui que oui »", riv:{ k:'oui' },
        dits:[{ c:'foot', t:`✍️ un très bon joueur sur la table ${cMotFenetre()}` }, { c:'risk', t:"📣 s'il signe, ton stade t'en voudra longtemps" }] },
      { l:"Refuser, et le raconter", liens:{ supporters:6 }, riv:{ k:'raconter' },
        dits:[{ c:'foot', t:"📣 la ville entière l'aura lu demain" }, { c:'risk', t:"🎯 il sera encore plus fort le jour où vous le croiserez" }] } ] },
  { id:'trahison', quand: () => rivQuand() && rivLibre('trahison') && !!cTrahison(), prio: () => Math.random() < .12,
    cible: () => { vecuNoter('trahison'); return cTrahison(); }, sujet: () => (cTrahison() || {}).nom || null,
    titre: (s, c) => `${c.vers} veut ${s}`,
    texte: (s, c) => `Ils ont appelé le président, pas toi. ${sous(c.prix)}, presque deux fois son prix. « Je te laisse décider », dit-il, et il te tend le téléphone.`,
    opts: (s, c) => [
      { l:"Le vendre", riv:{ k:'vendre' },
        dits:[{ c:'foot', t:`💰 ${sous(cNetVente(c.prix))} pour ton budget, ${c.quand}` }, { c:'risk', t:`📣 le stade ne te le pardonnera pas` }] },
      { l:"« Jamais chez eux »", liens:{ supporters:7 }, riv:{ k:'jamais' },
        dits:[{ c:'foot', t:"📣 la phrase sera sur une banderole samedi" }, { c:'risk', t:"💔 là-bas, il doublait son salaire" }] } ] });

/* ---------- le joueur·euse : ils t'appellent, toi ---------- */
function jRival(){ const e = leRival(); return e && e.force >= S.club.force - 4 && niveau() >= e.force - 3 ? e : null; }
ARRETS.push({ id:'rivalAppelle', avant: () => vecuNoter('rivalAppelle'),
  quand: () => S.journee >= 20 && S.journee <= 31 && S.moi.age >= 20 && S.moi.age <= 31 && S.sansJouer < 3 && !S.offreRival && vecuFrais('rivalAppelle', 4) && !!jRival(),
  prio: () => Math.random() < .1,
  titre:"Un numéro que tu ne connais pas",
  texte: () => `« Ici ${(jRival() || {}).nom}. On te veut. On sait ce que ça veut dire pour toi, et pour ta mère quand elle ira faire ses courses. Alors on paiera ce qu'il faut. »`,
  options:[
    { l:"Les écouter", riv:{ k:'ecouter' },
      dit:[{ c:'vie', t:"💰 en juin, une offre bien au-dessus de ton salaire" }, { c:'risk', t:"🗣️ si ça se sait, le stade te le fera payer" }] },
    { l:"Raccrocher, et le raconter", liens:{ supporters:8, agent:-8 }, riv:{ k:'raccrocher' },
      dit:[{ c:'foot', t:"📣 ils chanteront ton nom samedi" }, { c:'risk', t:"📱 ton agent vient de perdre le contrat de sa vie" }] } ] });
/* En juin, l'offre est vraiment là, devant les autres. */
function rivOffre(tires, tous){
  const r = S.offreRival; S.offreRival = null; if (!r || r.club !== S.club.nom) return;
  const e = tous.find(x => x.nom === r.nom); if (!e) return;
  const i = tires.findIndex(x => x.nom === e.nom); if (i >= 0) tires.splice(i, 1);
  tires.unshift({ nom:e.nom, force:e.force, cible:'rival' });
}

function rivAppliquer(v, sujet, c){
  c = c || {};
  if (v.k === 'parler' || v.k === 'terrain') return detourAppliquer(v, sujet, c);   // detour.js
  if (v.k === 'maillot') return maillotRepondre(v);
  const j = S.mode === 'coach' ? cJoueur(sujet) : null;
  if (v.k === 'oui'){
    S.dossierDS = { nom:c.nom, poste:c.poste, age:c.age, niv:c.niv, pot:c.pot, de:c.de, cle:'ds', profil:'retour', rival:true, salMult:1.1,
      prix: rivPrix({ n:c.nom, v:c.niv, a:c.age }) };
    return `L'agent a payé les deux cafés en liquide. ${c.nom} sera sur la table ${cMotFenetre()}. D'ici là, vous ne vous êtes jamais vus.`;
  }
  if (v.k === 'raconter'){
    const e = toutesLesEquipes().find(x => x.nom === c.de), p = e && e.sq.find(x => x.n === c.nom);
    if (p){ p.v = Math.min(92, p.v + 2); e.force = forceEffectif(e.sq); }
    return `« On ne prend personne chez eux. » La une était encadrée au comptoir avant midi. ${c.nom}, lui, a découpé l'article.`;
  }
  if (v.k === 'vendre'){
    S.venteRival = { nom:c.nom, club:S.club.nom, vers:c.vers, prix:c.prix, quand:c.quand };
    S.liens.supporters = clamp(S.liens.supporters - 14);
    jrn('mercato', `🔥 ${c.nom} ira à ${c.vers} ${c.quand} : ${sous(c.prix)}.`);
    return `${c.nom} ira à ${c.vers} ${c.quand}. Ce soir, quelqu'un a peint ton nom sur le mur du centre, et ce n'était pas un compliment.`;
  }
  if (v.k === 'jamais'){
    if (j){ j.frustre = Math.max(j.frustre || 0, 8); j.rancune = Math.max(j.rancune || 0, 2); bougerForme(j, -2); }
    return `Le président a raccroché sans discuter. ${sujet} l'a appris par la radio, dans sa voiture, et il y est resté un moment.`;
  }
  if (v.k === 'jouer'){ if (j) j.exVu = true; S.exSoir = { nom:sujet, adv:c.de }; return `${sujet} jouera. Il est ressorti sans un mot, et il a fait le tour du terrain en courant.`; }
  if (v.k === 'cacher'){ if (j) j.exVu = true; return `« D'accord. » ${sujet} a rangé ses crampons un par un.`; }
  /* le joueur·euse */
  if (v.k === 'ecouter'){
    const e = jRival(); if (e) S.offreRival = { club:S.club.nom, nom:e.nom };
    if (Math.random() < .4){ S.liens.supporters = clamp(S.liens.supporters - 12);
      return `Vous avez parlé quarante minutes. Le lendemain, c'était dans le journal. Au stade, on t'a tourné le dos.`; }
    return `Vous avez parlé quarante minutes. « On t'appellera en juin. » Personne n'en a rien su.`;
  }
  if (v.k === 'raccrocher') return `Tu l'as raconté au micro, en souriant. Ton agent a rappelé trois fois, et tu as laissé sonner.`;
  return '';
}
/* Après le match : le stade a tranché. `mot(k, up, txt)` écrit la puce du résultat. */
function rivSoir(m, res, mot){
  const s = S.exSoir; S.exSoir = null; if (!s || !m.adv || s.adv !== m.adv.nom) return;
  const but = (m.evs || []).some(e => e.type === 'but' && e.nous && e.qui === s.nom), j = cJoueur(s.nom);
  if (res === 'V' || but && res !== 'D'){ S.liens.supporters = clamp(S.liens.supporters + 7); if (j) bougerForme(j, 2);
    mot('supporters', true, but ? `${s.nom} a marqué contre les siens. Il est d'ici, maintenant.` : `${s.nom} a battu les siens. Le stade a fini par chanter son nom.`); }
  else if (res === 'D'){ S.liens.supporters = clamp(S.liens.supporters - 6); if (j) bougerForme(j, -2);
    mot('supporters', false, `« Il l'a fait exprès. » Au comptoir, personne n'a défendu ${s.nom}.`); }
}
/* « Situation » : un départ annoncé. */
const rivPromis = () => S.venteRival && S.venteRival.club === S.club.nom
  ? [{ ico:'🔥', t:`Un départ : ${S.venteRival.nom}`, s:`À ${S.venteRival.vers}, ${S.venteRival.quand}. ${sous(cNetVente(S.venteRival.prix))} pour ton budget.` }] : [];
