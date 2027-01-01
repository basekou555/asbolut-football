/* ================== LES PRÊTS, EN VERSION SIMPLE ==================
   Le propriétaire, 28/12/2026 : « t'achètes, tu vends, on se prend pas la tête… il faut
   qu'on arrive à rester dans cette démarche-là », puis « c'est ok pour le prêt simplifié ».
   Pas d'option d'achat, pas d'échange, pas de négociation : deux joueurs au plus dans chaque
   sens, et tout le monde rentre chez soi en juin.
   - Prêter : un joueur de 25 ans ou moins, hors de ton onze, part dans un club où il serait
     titulaire. Ce club paie son salaire. S'il y joue, `anneeDe()` lui donne plus de chances de
     progresser qu'un an sur ton banc. En échange, tu ne l'as plus, même avec des blessés.
   - Se faire prêter : un remplaçant d'un club plus fort. Aucune indemnité, son salaire.
   - Dans l'effectif d'un club, `pr` porte le nom du club à qui le joueur appartient : même si
     tu changes de banc en route, chacun retrouve le sien. */
const CT_PRET_MAX = 2, CT_PRET_AGE = 25;
const C_PRET_JOUE = .8, C_PRET_GAIN = 2.5;       // une fois sur cinq ça ne prend pas ; sinon, un cran de plus
const cPretes = () => (S.pretes || []).filter(p => p.club === S.club.nom);
const cEmpruntes = () => (S.equipe || []).filter(j => j.pret);
const cSeuilOnze = (e, po) => (e.sq.filter(y => y.p === po).sort((a, b) => b.v - a.v)[FORMATION[po] - 1] || { v:0 }).v;

/* ---------------- prêter ---------------- */
/* Le club qui le prendrait : moins fort que le tien, et il y serait titulaire. Le même tant
   que rien ne bouge, pour que le bouton tienne ce qu'il annonce. */
function cClubPour(j){
  const l = sansRival(toutesLesEquipes()).filter(e => e.nom !== S.club.nom && e.force <= S.club.force
    && j.niv > cSeuilOnze(e, j.poste) && !e.sq.some(y => y.pr)).sort((a, b) => b.force - a.force).slice(0, 5);
  return l.length ? l[ctHache(j.nom + S.annee) % l.length] : null;
}
/* Ceux à qui un prêt peut servir. Les autres n'ont pas de ligne à l'écran. */
function cPretable(j){
  return !j.pret && !j.partJuin && !j.retraite && j.age <= CT_PRET_AGE && !cDuOnze(j) && cReste(j) >= 2
    && S.equipe.filter(y => y.poste === j.poste).length > FORMATION[j.poste]
    && !cParoles().some(p => p.nom === j.nom) && !JSON.stringify(S.debut || '').includes(j.nom);
}
function cPreter(nom){
  const m = S.marche, j = cJoueur(nom); if (!m || !j || !cPretable(j) || cPretes().length >= CT_PRET_MAX) return;
  const e = cClubPour(j); if (!e) return;
  const o = { ...j }; delete o.recrue; delete o.paye; delete o.monte;
  S.pretes = cPretes().concat({ nom, club:S.club.nom, vers:e.nom, hiver:ctHiver(), joue: Math.random() < C_PRET_JOUE, j:o });
  e.sq.push({ n:j.nom, p:j.poste, a:j.age, v:j.niv, t:j.pot || potDe(j.niv, j.age), pr:S.club.nom });
  e.force = forceEffectif(e.sq);
  S.equipe.splice(S.equipe.indexOf(j), 1);
  cOublierDemande(nom);
  cSyncEffectif(); cLireEffectif(false);
  m.dit = `${nom} part en prêt à ${e.nom} jusqu'en juin. ${e.nom} paie son salaire.`;
  jrn('mercato', m.dit);
  m.deck.forEach(y => { y.faisable = y.prix <= m.budget && cMasse() + y.sal <= cPlafondDur(); });
  sauver(); rendreSurPlace();
}
/* Ce qu'il a fait là-bas, jusqu'ici ou sur tout le prêt : la même feuille que celle d'un dossier. */
function cStatsPret(p, fini){
  const s = cSaisonCible({ nom:p.nom, de:p.vers, cle:'club', poste:p.j.poste, niv:p.j.niv, age:p.j.age });
  const d = p.hiver ? J_HIVER : 0, k = (fini ? 34 - d : clamp(S.journee - d, 0, 34)) / 34 * (p.joue ? 1 : .25);
  const n = v => Math.round(v * k);
  return { nb:n(s.nb), moy: clamp(s.moy - (p.joue ? 0 : .4), 4.6, 7.6), b:n(s.buts), p:n(s.passes), min:n(s.min), ja:n(s.jaunes), ro: k > .8 ? s.rouges : 0,
    ...(s.be == null ? {} : { ar:n(s.ar), be:n(s.be), cs:n(s.cs) }) };
}

/* ---------------- se faire prêter ---------------- */
/* Les dossiers en prêt : des remplaçants de clubs plus forts, pas trop au-dessus de ton onze
   (au-delà, leur club les ferait jouer ou les vendrait). */
function cDossiersPret(hiver){
  const place = Math.min(hiver ? 1 : 2, CT_PRET_MAX - cEmpruntes().length); if (place <= 0) return [];
  const l = [];
  sansRival(toutesLesEquipes()).forEach(e => {
    if (e.nom === S.club.nom || e.force <= S.club.force) return;
    const d2 = (S.ligue.autre || []).some(x => x.nom === e.nom) ? (S.division === 1 ? 2 : 1) : (S.division || 1);
    ['D', 'M', 'A'].forEach(po => { const seuil = cMonOnze(po);
      e.sq.filter(j => j.p === po).sort((a, b) => b.v - a.v).slice(FORMATION[po]).forEach(j => {
        if (j.pr || j.a > CT_PRET_AGE || j.v < seuil - 3 || j.v > seuil + 4) return;
        l.push({ nom:j.n, poste:po, age:j.a, niv: Math.round(j.v), pot:j.t, de:e.nom, div:d2, cle:'pret', prix:0 });
      }); });
  });
  const out = [];
  while (out.length < place && l.length){ const x = tirerPoids(l, y => Math.max(.5, y.niv - cMonOnze(y.poste) + 4));
    out.push(x); for (let i = l.length - 1; i >= 0; i--) if (l[i].poste === x.poste) l.splice(i, 1); }
  return out;
}

/* ---------------- juin : chacun rentre chez soi ---------------- */
function cRentrerPrets(){
  const miens = cPretes(), eqs = toutesLesEquipes(), stats = miens.map(p => cStatsPret(p, true));
  const repartis = cEmpruntes().map(j => ({ nom:j.nom, poste:j.poste, age:j.age, vers:j.pret }));
  cSyncEffectif();
  const bouge = [];
  eqs.forEach(e => { const l = e.sq.filter(j => j.pr); if (!l.length) return;
    e.sq = e.sq.filter(j => !j.pr); l.forEach(j => bouge.push(j)); e.force = forceEffectif(e.sq); });
  bouge.forEach(j => { const e = eqs.find(x => x.nom === j.pr); delete j.pr;
    if (e && e.nom !== S.club.nom){ e.sq.push(j); e.force = forceEffectif(e.sq); } });
  S.equipe = (S.equipe || []).filter(j => !j.pret);
  const retours = miens.map((p, i) => { const s = stats[i], j = p.j;
    j.nb = (j.nb || 0) + s.nb; j.sum = (j.sum || 0) + s.moy * s.nb; j.sB = (j.sB || 0) + s.b; j.sP = (j.sP || 0) + s.p;
    j.sMin = (j.sMin || 0) + s.min; j.sJ = (j.sJ || 0) + s.ja; j.sRC = (j.sRC || 0) + s.ro;
    if (s.be != null && s.nb){ j.sAr = (j.sAr || 0) + s.ar; j.sBE = (j.sBE || 0) + s.be; j.sCS = (j.sCS || 0) + s.cs; }
    // une année à jouer vaut un cran de plus, jamais au-delà de ce qu'il peut devenir
    if (p.joue) cGrandir(j, C_PRET_GAIN * (p.hiver ? .5 : 1));
    S.equipe.push(j);
    return { nom:p.nom, poste:j.poste, age:j.age, de:p.vers, bilan: cMotPret(p, s, true) }; });
  S.pretes = []; cSyncEffectif();
  retours.forEach(r => jrn('mercato', `${r.nom} rentre de son prêt à ${r.de} : ${r.bilan}.`));
  repartis.forEach(r => jrn('mercato', `${r.nom} repart à ${r.vers} : son prêt est fini.`));
  return retours.length || repartis.length ? { retours, repartis } : null;
}

/* ---------------- à l'écran ---------------- */
function cMotPret(p, s, fini){
  if (!s.nb) return fini ? "il n'a pas joué" : S.journee > (p.hiver ? J_HIVER : 0) ? "il n'a pas encore joué" : "la saison n'a pas commencé";
  return `${s.nb} match${s.nb > 1 ? 's' : ''}, ${virg(s.moy)} de moyenne${s.b ? `, ⚽ ${s.b}` : ''}${s.p ? `, 👟 ${s.p}` : ''}${s.be == null ? '' : `, ${motGardien(s).slice(0, 2).join(', ')}`}${p.joue ? '' : fini ? ", surtout sur le banc" : " — il est surtout sur le banc"}`;
}
/* Tes joueurs partis en prêt : sous l'effectif, et dans l'onglet Vendre. */
function cPretesHTML(){
  const l = cPretes(); if (!l.length) return '';
  return `<div class="lineHead">🔄 En prêt jusqu'en juin</div>${l.map(p =>
    `<p class="sub" style="margin:0 0 6px"><b>${esc(p.nom)}</b> (${esc(p.j.poste)}, ${p.j.age} ans) à ${esc(p.vers)} : ${esc(cMotPret(p, cStatsPret(p)))}.</p>`).join('')}`;
}
/* La ligne « Prêter » d'une tuile du mercato. */
function cPreterHTML(j){
  if (!cPretable(j)) return '';
  const e = cPretes().length >= CT_PRET_MAX ? null : cClubPour(j); if (!e) return '';
  return `<span class="m"><span class="sub"><b>Le prêter jusqu'en juin</b> : ${esc(e.nom)} le ferait jouer, et paierait son salaire.</span>
    <button class="mini" onclick="cPreter('${j.nom.replace(/'/g, "\\'")}')">Prêter</button></span>`;
}
function cPretsEteHTML(p){
  if (!p) return '';
  return `${p.retours.length ? mvtHTML(p.retours.map(r => ({ ...r, retour:true })), 'in') : ''}${p.repartis.length ? mvtHTML(p.repartis.map(r => ({ ...r, somme:'fin de son prêt' })), 'out') : ''}`;
}
function cAidePrets(){
  return { t:"Les prêts", l:[
    `Deux joueurs prêtés et deux empruntés au plus. Tout le monde rentre en juin : pas d'option d'achat, pas de négociation.`,
    `Tu peux prêter un joueur de ${CT_PRET_AGE} ans ou moins, hors de ton onze, avec deux saisons de contrat ou plus, si un club moins fort que le tien le ferait jouer. Ce club paie son salaire. S'il joue, il a plus de chances de progresser que sur ton banc — mais il arrive que ça ne prenne pas. Tu ne peux pas le rappeler en cours de saison.`,
    "Un joueur prêté par un autre club ne coûte que son salaire. Tu ne peux ni le vendre ni le prolonger."] };
}
