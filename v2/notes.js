/* LA NOTE RACONTE CE QUE TU AS FAIT (le propriétaire, 29/12/2026 : « le système pour
   compter les notes n'est pas optimal, je vois pas comment il est pensé », puis « je
   trouve que c'est mieux de partir de 5 »). L'ancien calcul additionnait treize termes
   posés un par un ; un match sur cinq y était noté sans rien du joueur, au score et au
   hasard. Trois règles le remplacent, les mêmes pour toi et pour tes coéquipiers :

   1. **Le poste dit combien d'occasions** on a de faire chaque chose (`VOL`).
      Tout le monde peut tout faire : un défenseur tire, il tire juste moins souvent.
   2. **Ton état dit combien tu en réussis.** Chaque action lit un axe, donc une séance.
      La forme joue sur la réussite, la fraîcheur sur le nombre d'actions, le mental sur
      les erreurs. Rien de tout ça ne touche la note directement.
   3. **Une action vaut ce qu'elle change dans un match** (`ACT`) : un duel vaut un
      dixième, un but qui fait gagner vaut un point et demi.

   On part de 5, on additionne des lignes arrondies au dixième, et l'écran montre
   exactement ces lignes : la note se recompte à la main. */
const NOTE_BASE = 5;
/* Ce qu'un match ordinaire rapporte en quatre-vingt-dix minutes. Un joueur entré à la
   80ᵉ finit près de 5 parce qu'il n'a rien eu le temps de faire : `noteV()` ramène sa
   note à un match entier avant que le coach, la forme ou le mental la lisent. */
const NOTE_NORMALE = 1.1;
const noteV = (note, min) => note + NOTE_NORMALE * (1 - Math.min(90, min || 0) / 90);

/* `axe` : ce que l'action demande, donc la séance qui la nourrit. `p` : la réussite d'un
   joueur au niveau de l'adversaire. `ok` / `ko` : ce que valent une réussite et un échec.
   Sans `p`, on ne compte que des réussites : on ne « rate » pas une interception. */
const ACT = {
  duel:   { axe:'phys', p:.55, ok:.09,  ko:-.055, t:(o, n) => `${o} duel${o > 1 ? 's' : ''} gagné${o > 1 ? 's' : ''} sur ${n}` },
  inter:  { axe:'spec', ok:.17, t:o => `${o} interception${o > 1 ? 's' : ''}` },
  hj:     { axe:'ment', ok:.17, t:o => `${o} hors-jeu provoqué${o > 1 ? 's' : ''}` },
  recup:  { axe:'phys', ok:.05, t:o => `${o} ballon${o > 1 ? 's' : ''} récupéré${o > 1 ? 's' : ''}` },
  avant:  { axe:'tech', p:.68, ok:.04, ko:-.03, t:(o, n) => `${o} passe${o > 1 ? 's' : ''} vers l'avant réussie${o > 1 ? 's' : ''} sur ${n}` },
  occas:  { axe:'tech', ok:.26, t:(o, n, x) => `${o} ${x.passes ? `autre${o > 1 ? 's' : ''} ` : ''}occasion${o > 1 ? 's' : ''} créée${o > 1 ? 's' : ''}` },
  tir:    { axe:'spec', p:.4,  ok:.14, ko:-.05, t:(o, n, x) => { const b = x.buts || 0;
    return `${o + b} tir${o + b > 1 ? 's' : ''} cadré${o + b > 1 ? 's' : ''} sur ${n + b}`; } },
  appel:  { axe:'ment', p:.5,  ok:.14, ko:-.02, t:(o, n) => `${o} appel${o > 1 ? 's' : ''} qui ouvre${o > 1 ? 'nt' : ''} un espace, sur ${n}` },
  arret:  { axe:'spec', ok:.33, t:(o, n, x) => `${o} arrêt${o > 1 ? 's' : ''}${x.be ? ` sur ${o + x.be} tirs cadrés` : ''}` },
  sortie: { axe:'phys', p:.86, ok:.13, ko:-.3, t:(o, n) => `${o} sortie${o > 1 ? 's' : ''} aérienne${o > 1 ? 's' : ''} réussie${o > 1 ? 's' : ''} sur ${n}` },
  court:  { axe:'tech', p:.88, ok:.025, ko:-.08, t:(o, n) => `${o} relance${o > 1 ? 's' : ''} courte${o > 1 ? 's' : ''} réussie${o > 1 ? 's' : ''} sur ${n}` },
  long:   { axe:'tech', p:.46, ok:.12, ko:-.04, t:(o, n) => `${o} relance${o > 1 ? 's' : ''} longue${o > 1 ? 's' : ''} réussie${o > 1 ? 's' : ''} sur ${n}` }
};
/* Combien de fois par match, au poste. Le football dit les proportions, la mesure a posé
   les niveaux : les quatre postes doivent valoir la même chose un samedi ordinaire. */
const VOL = {
  G: { arret:2.7, sortie:1.7, court:15, long:7, duel:.4, recup:1.2 },
  D: { duel:9, inter:2.3, hj:.8, recup:4.5, avant:9, occas:.35, tir:.5, appel:.5 },
  M: { duel:7.5, inter:1.3, recup:5.5, avant:12, occas:1.15, tir:1.3, appel:1.5, hj:.1 },
  A: { duel:7, inter:.3, recup:1.6, avant:3.5, occas:1, tir:2.9, appel:6 }
};
// ce qui grossit quand on est dominé ; le reste, quand on domine
const DEFENSIF = new Set(['duel', 'inter', 'hj', 'recup', 'arret', 'sortie', 'long']);
const VAL_ERREUR = { G:-.6, D:-.45, M:-.4, A:-.35 };

/* UN COÉQUIPIER A SA MANIÈRE : quelques points de plus sur un axe, de moins sur un autre,
   tirés de son nom, donc les mêmes toute sa carrière et rien à garder en sauvegarde. */
function styleNom(nom, axe){
  let h = 7; const s = nom + axe;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return (h % 1000) / 1000 * 10 - 5;
}
const ligneNote = (l, t, v) => { v = Math.round(v * 10) / 10; if (v) l.push([t, v]); return v; };
const signeNote = v => (v > 0 ? '+' : '−') + virg1(Math.abs(v));
const virg1 = v => (Math.round(v * 10) / 10).toFixed(1).replace('.', ',');

/* CE QUE VAUT UN BUT DÉPEND DE CE QU'IL CHANGE. On rejoue le film : le but de l'ouverture
   ou de l'égalisation vaut plus que le cinquième d'un 5-0, et celui qui fait gagner d'un
   but plus que tous les autres. Une passe décisive vaut un peu plus de la moitié. */
function valeurButs(evs, bn, be){
  const l = (evs || []).filter(e => e.type === 'but').slice().sort((a, b) => a.min - b.min);
  const val = new Map(); let n = 0, e = 0, dernier = null;
  l.forEach(x => {
    if (!x.nous){ e++; return; }
    const d = n - e; n++;
    val.set(x, d === 0 ? { v:1.3, t: n === 1 ? "l'ouverture du score" : 'le but qui vous fait passer devant' }
      : d === -1 ? { v:1.3, t:"l'égalisation" } : d < 0 ? { v:.9, t:"un but pour y croire" }
      : d === 1 ? { v:1, t:"le but du break" } : { v:.7, t:"un but de plus" });
    if (d === 0) dernier = x;
  });
  if (bn - be === 1 && dernier) val.set(dernier, { v:1.5, t:'le but de la victoire' });
  return val;
}
const PART_PASSE = .55;

/* ---------- une partition ----------
   `j` : { poste, axe(a) → 0-100, forme −1..1, fr 0-100, sang −1..1, min, de, a (minutes) }
   `c` : { eux (leur force), ecart, bn, be, res, evs, buts, passes, choix, cartons… }
   Rend { note, d } où `d` est la liste des lignes affichées. */
function noterJoueur(j, c){
  const l = [], part = Math.min(90, j.min) / 90, vol = VOL[j.poste] || VOL.M;
  const act = {};
  const pression = clamp(-(c.ecart || 0) * .02, -.3, .3);
  const jambes = clamp(.8 + j.fr * .0025, .7, 1.05);
  // un soir se tient d'un bout à l'autre : c'est lui qui fait les grands matchs et les autres
  const soir = rnd(-.09, .09) + j.forme * .08 + clamp((c.bn - c.be) * .02, -.07, .06)
    + Math.min(0, j.fr - 45) * .001;
  const force = a => (j.axe(a) - (c.eux || 60)) * .008;

  /* 1. Le décisif. Sans film (un match lu, pas joué), un but vaut son prix moyen. */
  const val = c.evs ? valeurButs(c.evs, c.bn, c.be) : null;
  const paie = (k, mult, quoi) => {
    const mes = val ? [...val].filter(([e]) => k(e)).map(x => x[1]) : [];
    return mes.map(x => ({ v: x.v * mult, t: x.t }));
  };
  const buts = val ? paie(c.estBut, 1) : Array.from({ length:c.buts || 0 }, () => ({ v:1.1, t:'' }));
  const pas = val ? paie(c.estPasse, PART_PASSE) : Array.from({ length:c.passes || 0 }, () => ({ v:.6, t:'' }));
  const dire = (x, un, pl) => {
    if (!x.length) return;
    const fort = x.slice().sort((a, b) => b.v - a.v)[0];
    ligneNote(l, `${x.length > 1 ? `${x.length} ${pl}` : `1 ${un}`}${fort.t ? `, dont ${fort.t}` : ''}`.replace(/^1 (.+), dont (.+)$/, '1 $1 : $2'),
      x.reduce((a, y) => a + y.v, 0));
  };
  dire(buts, 'but', 'buts'); dire(pas, 'passe décisive', 'passes décisives');

  /* 2. Le travail du poste. */
  const x = { buts:buts.length, passes:pas.length, be:c.beTerrain == null ? c.be : c.beTerrain };
  Object.entries(vol).forEach(([k, v]) => {
    const A = ACT[k];
    const n0 = v * part * jambes * (1 + (DEFENSIF.has(k) ? pression : -pression));
    let ok, n;
    if (A.p){
      n = poissonN(n0); ok = 0;
      const p = clamp(A.p + force(A.axe) + soir, .08, .97);
      for (let i = 0; i < n; i++) if (Math.random() < p) ok++;
    } else { ok = n = poissonN(n0 * clamp(1 + (force(A.axe) + soir) * 2.2, .35, 1.9)); }
    if (!n) return;
    act[k] = [ok, n];
    ligneNote(l, A.t(ok, n, x), ok * A.ok + (n - ok) * (A.ko || 0));
  });
  // l'occasion franche manquée : un attaquant en vit et en meurt
  if (j.poste !== 'G'){
    const n = poissonN((vol.tir || 0) * .13 * part * clamp(1 - (force('spec') + soir) * 2, .4, 1.8));
    if (n) ligneNote(l, `${n} grosse${n > 1 ? 's' : ''} occasion${n > 1 ? 's' : ''} manquée${n > 1 ? 's' : ''}`, -n * .4);
  }
  /* Les erreurs : c'est là que le mental se voit. */
  const err = poissonN(.3 * part * clamp(1 - j.sang * .6, .4, 1.6)) + (c.fil ? 1 : 0);
  if (err) ligneNote(l, `${err} erreur${err > 1 ? 's' : ''} dangereuse${err > 1 ? 's' : ''}${c.fil ? ', dont celle où tu perds le fil' : ''}`.replace(/^1 (.+), dont celle où/, '1 $1 : là où'), err * VAL_ERREUR[j.poste]);

  /* 3. Tes choix, tes cartons. Un choix qui marque ne vaut rien ici : le but est déjà payé. */
  /* Chacun a sa ligne et son nom. Le premier compte plein, le deuxième aux trois quarts,
     le troisième à moitié (sa règle du 27/09) : un match ne se joue pas que là. */
  const lus = (c.choix || []).map(x => x.t ? x : { v:x, t: x > 0 ? 'une action réussie' : 'une action manquée' });
  [1, -1].forEach(sens => lus.filter(x => x.v * sens > 0).sort((a, b) => (b.v - a.v) * sens)
    .forEach((x, i) => ligneNote(l, x.t, x.v * [1, .75, .5, .35][Math.min(i, 3)] * (sens > 0 ? 1.2 : 1.1))));
  if (c.penRate) ligneNote(l, 'penalty manqué', -.9 * c.penRate);
  if (c.jaune) ligneNote(l, 'carton jaune', -.3);
  if (c.rouge) ligneNote(l, 'carton rouge', -1.5);

  /* 4. L'équipe, en petit : ce qui est entré pendant que tu y étais, et le résultat. */
  if (j.poste === 'G' || j.poste === 'D'){
    const enc = x.be;
    if (!enc && j.min >= 60) ligneNote(l, 'aucun but encaissé', .6);
    else if (enc) ligneNote(l, `${enc} but${enc > 1 ? 's' : ''} encaissé${enc > 1 ? 's' : ''}`, -enc * (j.poste === 'G' ? .22 : .15));
  }
  const lourd = c.be - c.bn >= 3;
  if (c.res === 'V') ligneNote(l, 'la victoire', .3 * (part > .4 ? 1 : .4));
  if (c.res === 'D') ligneNote(l, lourd ? 'la lourde défaite' : 'la défaite', (lourd ? -.7 : -.3) * (part > .4 ? 1 : .4));

  /* Le haut se resserre : au-delà de 8,5, un dixième de plus en vaut un demi. Et c'est
     une ligne comme les autres, donc l'addition reste juste. */
  let note = NOTE_BASE + l.reduce((a, y) => a + y[1], 0);
  if (note > SEUIL_HAUT) note += ligneNote(l, "près du 10, tout compte moins", -(note - SEUIL_HAUT) * (1 - PENTE_HAUT));
  if (note > 10) note += ligneNote(l, "10 est le maximum", 10 - note);
  if (note < 3) note += ligneNote(l, "3 est le minimum", 3 - note);
  return { note: Math.round(note * 10) / 10, d:l, act };
}
const SEUIL_HAUT = 8.5, PENTE_HAUT = .5;
// `poisson()` s'arrête à douze, ce qui est assez pour des buts et pas pour des passes
function poissonN(m){
  if (m <= 0) return 0;
  if (m < 8) return poisson(m);
  return Math.max(0, Math.round(m + Math.sqrt(m) * .8 * (Math.random() + Math.random() + Math.random() - 1.5) * 2));
}

/* ---------- toi ---------- */
function moiPartition(min){
  return { poste:S.moi.poste, min, axe: a => S.moi.base[a] + S.moi.boost[a],
    forme: clamp((S.etats.forme - 72) / 28, -1, 1), fr: S.etats.fraicheur, sang: encaisse() };
}
const encaissesEntre = (evs, de, a) => (evs || []).filter(e => e.type === 'but' && !e.nous && e.min >= de && e.min <= a).length;
/* Un match joué, avec son film. */
function noterMoi(m, res){
  const de = m.entree || 0, r = noterJoueur(moiPartition(m.minutes), {
    eux: m.adv.force, ecart: m.ecartForce, bn:m.bn, be:m.be, res, evs:m.evs,
    beTerrain: encaissesEntre(m.evs, de, m.minutes + de >= 90 ? 130 : de + m.minutes),
    estBut: e => e.moi, estPasse: e => e.passeMoi, choix: m.noteFaits, fil: m.perduLeFil,
    jaune: m.evs.some(e => e.type === 'jaune' && e.moi), rouge: m.evs.some(e => e.type === 'rouge' && e.moi) });
  m.note = r.note; m.detail = r.d; m.noteV = noteV(r.note, m.minutes);
  noterSaison(r.note, m.minutes, m.mer ? null : r.act);
  return r;
}
/* Un match lu et non joué (la sélection, le mercredi du banc d'essai) : pas de film. */
function noterMoiLu(m, eux, choix){
  const r = noterJoueur(moiPartition(m.minutes), { eux, ecart: m.ecartForce || 0, bn:m.bn, be:m.be, res:m.res,
    beTerrain: Math.round(m.be * m.minutes / 90), buts:m.buts, passes:m.passes, choix,
    jaune: m.jaune, rouge: (m.evs || []).some(e => e.type === 'rouge' && e.moi) });
  m.note = r.note; m.noteV = noteV(r.note, m.minutes);
  return r;
}
/* LA MOYENNE PÈSE LES MINUTES : dix minutes sur le terrain ne comptent pas comme un match. */
function noterSaison(note, min, act){
  const s = S.stats;
  s.notesMin = s.notesMin || s.notes.map(() => 75);
  s.notes.push(note); s.notesMin.push(min);
  if (act){ s.act = s.act || {};
    Object.entries(act).forEach(([k, [o, n]]) => { const a = s.act[k] = s.act[k] || [0, 0]; a[0] += o; a[1] += n; }); }
}
function moyenneNotes(){
  const n = S.stats.notes, w = S.stats.notesMin;
  if (!n.length) return 6;
  if (!w || w.length !== n.length) return n.reduce((a, b) => a + b, 0) / n.length;
  return n.reduce((a, b, i) => a + b * w[i], 0) / w.reduce((a, b) => a + b, 0);
}
/* Un coéquipier garde sa somme et son nombre de matchs : tout ce qui les lit (la moyenne
   de l'effectif, les contrats, le bilan) reçoit la moyenne pesée sans rien savoir de plus. */
function ajouterNote(r, note, min){
  const nb = r.nb || 0, w = r.sW != null ? r.sW : nb * 75, moy = nb ? r.sum / nb : 0;
  r.sW = w + min; r.nb = nb + 1;
  r.sum = (moy * w + note * min) / Math.max(1, r.sW) * r.nb;
}
/* ---------- un coéquipier ---------- */
function noterCoequipier(x, min, de, m, f){
  const r = x.ref, coach = S.mode === 'coach';
  const fr = coach ? clamp(S.grp.fr + 22 - (r.charge || 0) * 9) : 78;
  const a = de + min >= 90 ? 130 : de + min;
  return noterJoueur({ poste:x.poste, min, axe: k => x.niv + styleNom(x.nom, k) - (r.adapt || 0) * 2,
    forme: clamp((r.forme || 0) / 5, -1, 1), fr, sang: styleNom(x.nom, 'tete') / 8 }, {
    eux: m.adv.force, ecart: m.ecartForce, bn:m.bn, be:m.be, res:m.res, evs:m.evs,
    beTerrain: encaissesEntre(m.evs, de, a),
    estBut: e => !e.moi && e.qui === x.nom, estPasse: e => !e.passeMoi && e.passe === x.nom,
    jaune: f.j > 0, rouge: f.r > 0, penRate: f.pm || 0 });
}
/* La réserve joue contre une équipe de réserve : le même calcul, sans film. */
function noterReserve(j){
  const bn = poisson(1.4), be = poisson(1.4);
  return noterJoueur({ ...j, min:90 }, { eux: S.club.force - 7, ecart:0, bn, be,
    res: bn > be ? 'V' : bn < be ? 'D' : 'N', buts: Math.random() < ({ A:.35, M:.13, D:.05 }[j.poste] || 0) ? 1 : 0, passes:0 }).note;
}

/* ---------- l'écran ---------- */
/* L'ADDITION. On touche une note, on lit ce qui l'a faite : 5 au départ, puis chaque
   ligne avec son signe, du plus fort au plus faible. */
function detailNoteHTML(d, note){
  if (!d || !d.length) return '';
  const l = d.slice().sort((a, b) => b[1] - a[1]);
  return `<div class="add"><div><span>Au départ</span><b>5,0</b></div>${l.map(([t, v]) =>
    `<div><span>${esc(t.charAt(0).toUpperCase() + t.slice(1))}</span><b class="${v > 0 ? 'up' : 'dn'}">${signeNote(v)}</b></div>`).join('')}
    <div class="tot"><span>Ta note</span><b>${virg1(note)}</b></div></div>`;
}
function notesHTML(m){
  return `<div class="notes">${m.notes.map(j => {
    const tete = `<span class="p">${j.poste}</span><span>${esc(j.nom)}${j.rival ? ' <i>(ton poste)</i>' : ''}${faitsHTML(j.f)}${j.min && j.min < 90 ? ` <i>${j.min} min</i>` : ''}</span>
      <span class="n">${virg(j.note)}</span>`;
    return j.d && j.d.length
      ? `<details${j.moi ? ' class="me" open' : ''}><summary>${tete}</summary>${detailNoteHTML(j.d, j.note).replace('Ta note', j.moi ? 'Ta note' : 'Sa note')}</details>`
      : `<div${j.moi ? ' class="me"' : ''}>${tete}</div>`; }).join('')}</div>`;
}
/* Ta saison en actions, au bilan. */
function saisonActHTML(){
  const a = S.stats.act; if (!a) return '';
  const l = Object.keys(VOL[S.moi.poste] || {}).filter(k => a[k] && a[k][1] >= 5)
    .sort((x, y) => Math.abs(ACT[y].ok) * a[y][0] - Math.abs(ACT[x].ok) * a[x][0]).slice(0, 5)
    .map(k => ACT[k].t(a[k][0], a[k][1], {}));
  return l.length ? `<div class="bloc"><span class="i">📊</span><div><h4>Ta saison sur le terrain</h4>
    <p class="narr" style="margin:0">${l.map(esc).join(' · ')}.</p></div></div>` : '';
}
