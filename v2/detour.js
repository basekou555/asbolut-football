/* ========== D'UN RIVAL À L'AUTRE, PAR UN DÉTOUR ==========
   Le propriétaire, 01/01/2027 : « un cas qui est cool, c'est les cas où le joueur il a joué dans
   un premier club rival, après il a fait un club intermédiaire et après il va dans l'autre club
   rival… un joueur du PSG qui va à la Juve et puis après qui se retrouve à Marseille ». C'est le
   vrai chemin : on ne traverse pas une grande rivalité, on la contourne. Il fallait donc que le
   jeu se souvienne d'où vient quelqu'un. Deux mémoires, par le nom :
   - `S.chemins[nom]`, les clubs à grand rival qu'il a quittés ;
   - `S.exiles`, ceux qui sont partis à l'étranger : ils jouent quelque part, et ils reviennent. */
const aGrandRival = nom => DERBYS.some(d => d.includes(nom));
const DUREE_EXIL = [1, 5];
/* Un club de là-bas, à son niveau : c'est lui qu'on lira sur son parcours. */
function clubExil(niv){
  const l = candidatsEtrangers(decadeKey(S.annee)).sort((a, b) => Math.abs(a.force - niv) - Math.abs(b.force - niv));
  return l.length ? pick(l.slice(0, 6)).nom : null;
}
/* La seule porte : quelqu'un quitte `de`, pour `vers` (ou l'étranger). `j` est un joueur du
   monde ({n, p, a, v, t}) ou de ton groupe ({nom, poste, age, niv, pot}). */
function quitter(j, de, vers){
  if (!j || j.moi || !de || !(aGrandRival(de) || de === S.club.nom)) return;
  const nom = j.n || j.nom, age = j.a || j.age, niv = j.v == null ? j.niv : j.v;
  S.chemins = S.chemins || {};
  S.chemins[nom] = (S.chemins[nom] || []).filter(x => x.c !== de).concat({ c:de, an:S.annee }).slice(-3);
  if (vers || age > 30) return;
  const club = clubExil(niv); if (!club) return;
  S.exiles = (S.exiles || []).filter(x => x.nom !== nom).concat({ nom, poste:j.p || j.poste, age, niv:dec1(niv),
    pot: dec1(j.t || j.pot || potDe(niv, age)), de, club, an:S.annee, pays:S.pays || 'FR' }).slice(-40);
}
/* Les vieux chemins s'effacent, et un nom effacé peut resservir. */
function oublierChemins(){
  Object.keys(S.chemins || {}).forEach(n => { S.chemins[n] = S.chemins[n].filter(x => S.annee - x.an <= 10); if (!S.chemins[n].length) delete S.chemins[n]; });
  S.exiles = (S.exiles || []).filter(e => S.annee - e.an <= DUREE_EXIL[1]);
}
const nomsChemins = () => Object.keys(S.chemins || {}).concat((S.exiles || []).map(e => e.nom));
/* Ce qu'il est devenu là-bas. */
function exilAujourdhui(e){
  const k = S.annee - e.an; let niv = e.niv;
  for (let i = 1; i <= k; i++){ const c = courbeAge(e.age + i); niv += c > 0 ? Math.min(c, Math.max(0, e.pot - niv)) : c; }
  return { ...e, age:e.age + k, niv:dec1(clamp(niv, 38, 86)) };
}
/* Ceux qui pourraient rentrer cette année, à leur niveau d'aujourd'hui. */
const exilesPrets = () => (S.exiles || []).filter(e => e.pays === (S.pays || 'FR') && S.annee - e.an >= DUREE_EXIL[0] && S.annee - e.an <= DUREE_EXIL[1])
  .map(exilAujourdhui).filter(e => e.age <= 32);
const rentrerExil = nom => { S.exiles = (S.exiles || []).filter(x => x.nom !== nom); };
/* Le marché des autres va le chercher avant d'inventer quelqu'un. */
function exilPour(po, niv){
  const l = exilesPrets().filter(e => e.poste === po && e.niv >= niv - 1 && e.niv <= niv + 6); if (!l.length) return null;
  const e = pick(l); rentrerExil(e.nom);
  return { n:e.nom, p:po, a:e.age, v:e.niv, t:Math.max(e.pot, e.niv), via:e.club };
}
/* Le grand rival de `club` par où il est passé, s'il n'en vient pas directement. */
function passeRival(nom, club, de){
  const l = ((S.chemins || {})[nom] || []).filter(x => x.c !== de && estDerby(club || S.club.nom, x.c));
  return l.length ? l[l.length - 1].c : null;
}

/* ---------- au mercato de l'entraîneur·euse ---------- */
/* Un de ceux qui sont partis, parmi les dossiers de l'étranger : d'abord celui qui a porté le
   maillot d'en face, s'il n'y en a pas eu depuis trois ans. */
const detourFrais = () => { const a = (S.vecuVu || {}).detour; return a == null || a === S.annee || S.annee - a >= 3; };
function cDossierExil(){
  const l = exilesPrets().filter(e => e.niv >= S.club.force - 5 && e.niv <= S.club.force + 8).sort((a, b) => b.niv - a.niv);
  const e = (detourFrais() && l.find(x => passeRival(x.nom))) || (Math.random() < .5 ? l.find(x => !passeRival(x.nom)) : null);
  return e ? { nom:e.nom, poste:e.poste, age:e.age, niv:Math.round(e.niv), pot:Math.max(e.pot, e.niv), via:e.club, exDe:e.de } : null;
}
/* Chaque dossier sait s'il a un passé en face ; un seul est sûr d'être sur la table. */
function cMarquerPasse(l){
  l.forEach(x => { if (x.rival || x.cle === 'centre' || x.cle === 'libre') return;
    const p = passeRival(x.nom, null, x.de); if (p && (x.de || x.via)) x.passe = { club:p, via:x.de || x.via }; });
  const c = detourFrais() ? l.filter(x => x.passe && x.cle !== 'pret' && x.niv >= cMonOnze(x.poste) - 3).sort((a, b) => b.niv - a.niv)[0] : null;
  if (c){ c.detour = true; vecuNoter('detour'); }
}
/* Il a signé : le stade ne dit pas oui, et il ne dit pas tout à fait non. */
function cSignerDetour(x, j){
  j.exRival = x.passe.club; j.via = x.passe.via;
  jrn('mercato', `🔥 ${x.nom} a joué à ${x.passe.club}, avant ${x.passe.via}. Ici, personne ne l'a oublié.`);
}
const cADeuxMaillots = () => (S.equipe || []).find(j => j.via && j.exRival && !j.photo && !j.pret);
CARRETS.unshift({ id:'photo', quand: () => S.journee >= 1 && vuV('photo') < 1 && !!cADeuxMaillots(), prio: () => true,
  sujet: () => (cADeuxMaillots() || {}).nom || null,
  cible: () => { const j = cADeuxMaillots() || {}; return { club:j.exRival, via:j.via }; },
  titre:"Une vieille photo",
  texte: (s, c) => `Elle a fait le tour de la ville en une matinée : ${s}, tout jeune, qui embrasse l'écusson ${cDe(c.club)}. Depuis, il a joué à ${c.via}. Ici, personne ne s'en souvient.`,
  options:[
    { l:"L'envoyer parler aux supporters", riv:{ k:'parler' },
      dits:[{ c:'foot', t:"📣 s'il trouve les mots, ils l'adoptent" }, { c:'risk', t:"💔 s'il les cherche, ce sera pire" }] },
    { l:"« Il répondra sur le terrain »", formeSujet:2, riv:{ k:'terrain' },
      dits:[{ c:'foot', t:"🧘 il pense à son football, pas à sa photo" }, { c:'risk', t:"📣 on le sifflera jusqu'à son premier grand match" }] } ] });
function detourAppliquer(v, sujet, c){
  const j = cJoueur(sujet); if (j) j.photo = true;
  if (v.k === 'terrain'){ if (j) j.siffle = 8; return `Tu as rangé le journal. ${sujet} n'a rien dit, mais il est resté frapper des ballons jusqu'à la nuit.`; }
  if (Math.random() < .6){ S.liens.supporters = clamp(S.liens.supporters + 7); if (j) bougerForme(j, 1);
    return `« J'avais dix-neuf ans, et j'aimais mon club. Maintenant, c'est vous. » Quelqu'un a applaudi, puis tous les autres.`; }
  S.liens.supporters = clamp(S.liens.supporters - 4); if (j){ bougerForme(j, -3); j.siffle = 8; }
  return `Il a parlé ${cDe(c.club)} deux fois sans s'en rendre compte. Il est rentré par la porte de derrière.`;
}
/* Après chaque samedi : un but ou un grand match, et c'est fini. */
function detourMatch(m, mot){
  (S.equipe || []).filter(j => j.siffle).forEach(j => {
    const n = (m.notes || []).find(x => x.nom === j.nom); if (!n) return;
    const but = (m.evs || []).some(e => e.type === 'but' && e.nous && e.qui === j.nom);
    if (but || n.note >= 7){ delete j.siffle; bougerForme(j, 2); S.liens.supporters = clamp(S.liens.supporters + 5);
      mot('supporters', true, `${j.nom} ${but ? 'a marqué' : 'a fait un grand match'}, et les sifflets se sont arrêtés d'un coup.`); return; }
    if (!m.adv.dom) return;
    bougerForme(j, -.8); if (--j.siffle <= 0) delete j.siffle;
    mot('supporters', false, `${j.nom} a été sifflé à chaque ballon.`);
  });
}

/* ---------- toi : ton propre parcours, dans les deux modes ---------- */
/* Le grand rival de ce club où tu as été : celui que tu quittes (`direct`), ou un plus vieux. */
function monPasse(nom){
  if (estDerby(S.club.nom, nom)) return { club:S.club.nom, direct:true };
  const a = ((S.carriere && S.carriere.annees) || []).filter(x => estDerby(x.club, nom)).slice(-1)[0];
  return a ? { club:a.club, via:S.club.nom } : null;
}
function arriverChez(p, o){
  if (!p || o.cible === 'coeur') return;
  S.liens.supporters = Math.min(S.liens.supporters, p.direct ? 30 : 37);
  S.passeEnFace = { club:p.club, chez:o.nom, an:S.annee };
  jrn('offre', p.direct ? `🔥 Tu passes de ${p.club} à ${o.nom}. Des deux côtés, on a retenu la date.`
    : `🔥 ${o.nom} ${S.mode === 'coach' ? 'prend un ancien' : 'signe un ancien'} ${cDe(p.club)} : toi. Le stade attend de voir.`);
}
const passeHTML = o => { const p = o && !o.actuel && o.cible !== 'rival' && monPasse(o.nom);
  return p ? noteHTML(p.direct ? `🔥 Les rivaux ${cDe(p.club)}. Si tu signes, leur stade partira de très bas avec toi.`
    : `🔥 Tu as été à ${p.club}, leur grand rival. Leur stade ne l'a pas oublié.`) : ''; };
ARRETS.unshift({ id:'autreMaillot', quand: () => { const p = S.passeEnFace; return !!p && p.chez === S.club.nom && S.annee - p.an <= 1 && S.journee >= 1; }, prio: () => true,
  cible: () => ({ club:S.passeEnFace.club }),
  titre:"Le maillot du gamin",
  texte: () => `Entraînement ouvert au public. Un gamin te tend un maillot à signer : celui ${cDe(S.passeEnFace.club)}, avec ton nom dans le dos. Autour de lui, tous les téléphones se sont levés.`,
  options:[
    { l:"Le signer", liens:{ proches:5, supporters:-6 }, riv:{ k:'maillot', signe:true },
      dit:[{ c:'vie', t:"❤️ là-bas, on saura que tu n'as rien renié" }, { c:'risk', t:"📣 la vidéo t'attendra samedi au stade" }] },
    { l:"Lui en donner un d'ici", liens:{ supporters:7, proches:-5 }, riv:{ k:'maillot' },
      dit:[{ c:'foot', t:"📣 autour de lui, on applaudira" }, { c:'risk', t:"🏡 là-bas, tu avais encore des amis" }] } ] });
function maillotRepondre(v){
  S.passeEnFace = null;
  return v.signe ? `Il l'a serré contre lui et il est parti en courant. Toi, tu as entendu le silence.` : `Le gamin a dit merci, et il a gardé l'autre sous le bras.`;
}
