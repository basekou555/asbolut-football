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
   note à un match entier avant que le coach, la forme ou le mental la lisent.
   `NOTE_DECALE` : les seuils qui jugent une note (le coach, la forme, le stade) ont été
   posés quand la moyenne était plus haute ; ils lisent la note remise à leur hauteur. */
const NOTE_NORMALE = .7, NOTE_DECALE = .45;
const noteV = (note, min) => note + NOTE_NORMALE * (1 - Math.min(90, min || 0) / 90) + NOTE_DECALE;

/* `axe` : ce que l'action demande, donc la séance qui la nourrit. `p` : la réussite d'un
   joueur au niveau de l'adversaire. `ok` / `ko` : ce que valent une réussite et un échec.
   `forme` : une action où la confiance du moment se voit (une passe, un appel). */
/* LE MÊME GESTE N'EST PAS LE MÊME EXERCICE PARTOUT (le propriétaire, 30/12/2026 : « les passes
   vers l'avant pour un défenseur, ça n'a pas le même poids que pour un milieu »). Derrière,
   personne ne te presse : la passe est plus facile, elle rapporte peu, et ratée elle coûte
   autant. Ce qu'un défenseur perd là, il le gagne sur son métier : intercepter, gagner ses
   duels. Une clé de poste remplace les valeurs de la ligne. */
const pl = n => n > 1 ? 's' : '';
const ACT = {
  duel:   { axe:'phys', p:.52, ok:.15,  ko:-.15, D:{ ok:.16 }, t:(o, n) => `${o} duel${pl(o)} gagné${pl(o)} sur ${n}` },
  inter:  { axe:'spec', ok:.13, D:{ ok:.17 }, t:o => `${o} interception${pl(o)}` },
  hj:     { axe:'ment', ok:.13, t:o => `${o} hors-jeu provoqué${pl(o)}` },
  recup:  { axe:'phys', ok:.035, t:o => `${o} ballon${pl(o)} récupéré${pl(o)}` },
  avant:  { axe:'tech', forme:true, p:.66, ok:.05, ko:-.06, D:{ p:.78, ok:.02 }, t:(o, n) => `${o} passe${pl(o)} vers l'avant réussie${pl(o)} sur ${n}` },
  appel:  { axe:'ment', forme:true, p:.5, ok:.14, ko:-.07, t:(o, n) => `${o} appel${pl(o)} qui ouvre${o > 1 ? 'nt' : ''} un espace, sur ${n}` },
  sortie: { axe:'phys', p:.84, ok:.13, ko:-.35, t:(o, n) => `${o} sortie${pl(o)} aérienne${pl(o)} réussie${pl(o)} sur ${n}` },
  court:  { axe:'tech', forme:true, p:.87, ok:.03, ko:-.12, t:(o, n) => `${o} relance${pl(o)} courte${pl(o)} réussie${pl(o)} sur ${n}` },
  long:   { axe:'tech', forme:true, p:.46, ok:.12, ko:-.06, t:(o, n) => `${o} relance${pl(o)} longue${pl(o)} réussie${pl(o)} sur ${n}` }
};
/* Combien de fois par match, au poste. Les tirs, les occasions, les arrêts et les actions
   empêchées n'y sont plus : ce sont celles du match (jeu.js), et elles font le score. */
const VOL = {
  G: { sortie:1.7, court:14, long:7, duel:.4, recup:1.2 },
  D: { duel:9, inter:2.1, hj:.7, recup:4, avant:9, appel:.5 },
  M: { duel:7.5, inter:1.2, recup:5, avant:12, appel:1.6, hj:.1 },
  A: { duel:7, inter:.3, recup:1.4, avant:4, appel:6 }
};
// ce qui grossit quand on est dominé ; le reste, quand on domine
const DEFENSIF = new Set(['duel', 'inter', 'hj', 'recup', 'sortie', 'long']);
/* Ce que vaut une occasion du match, selon ce qu'on y a fait. */
const VAL = { creeG:.4, creeP:.15, manqueP:-.45, manqueF:-.3, cadre:.1, cote:-.04,
  empecheG:.4, empecheP:.18, arret:{ pousser:.6, face:.5, tete:.3, frappe:.22, loin:.14, penalty:1 },
  faute:-1, battu:-.32, erreur:-.35 };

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

/* CE QUE VAUT UN BUT DÉPEND DE CE QU'IL CHANGE, ET IL SE PARTAGE (le propriétaire,
   29/12/2026 : « l'occasion du 2-1 doit valoir plus cher que le cinquième but sur une passe
   en retrait où il n'y avait plus qu'à la pousser »). On rejoue le film : chaque but a une
   valeur selon le score, et la difficulté dit ce qui revient au buteur et au passeur. */
function valeurButs(evs, bn, be){
  const l = (evs || []).filter(e => e.type === 'but').slice().sort((a, b) => a.min - b.min);
  const val = new Map(); let n = 0, e = 0, dernier = null;
  l.forEach(x => {
    if (!x.nous){ e++; return; }
    const d = n - e; n++;
    val.set(x, d === 0 ? { v:1.7, t: n === 1 ? "l'ouverture du score" : 'le but qui vous fait passer devant' }
      : d === -1 ? { v:1.7, t:"l'égalisation" } : d < 0 ? { v:1.1, t:"un but pour y croire" }
      : d === 1 ? { v:1.3, t:"le but du break" } : { v:.8, t:"un but de plus" });
    if (d === 0) dernier = x;
  });
  if (bn - be === 1 && dernier) val.set(dernier, { v:2, t:'le but de la victoire' });
  return val;
}
/* UN BUT RESTE UN BUT (le propriétaire, 30/12/2026 : « je mets 2 buts, une passe D et j'ai
   7… même si c'est peut-être des buts faciles, je trouve que c'est peu »). Poussé au fond
   quand vous meniez déjà, un but ne valait que 0,3, soit deux duels gagnés. */
const BUT_MIN = .8, PASSE_MIN = .45;
const partBut = (e, buteur) => {
  const p = (OCC[e.oc] || OCC.frappe).part, servi = !!(e.passe || e.passeMoi);
  return buteur ? servi ? p : p + (1 - p) * .4 : 1 - p;
};

/* ---------- une partition ----------
   `j` : { poste, axe(a) → 0-100, forme −1..1, fr 0-100, sang −1..1, min, de (minutes) }
   `c` : { eux (leur force), ecart, bn, be, res, evs, occ, estBut…, choix, cartons… }
   Rend { note, d } où `d` est la liste des lignes affichées.
   CHAQUE CHOSE A SON RÔLE (validé le 29/12/2026) : le physique gagne les duels, la
   technique fait les passes, le poste lit le jeu, le mental évite les erreurs et tient
   quand ça tourne mal ; la forme est la réussite du moment ; la fraîcheur décide de ce
   qu'il reste après l'heure de jeu. */
function noterJoueur(j, c){
  const l = [], min = Math.min(90, j.min), part = min / 90, vol = VOL[j.poste] || VOL.M;
  const act = {};
  const pression = clamp(-(c.ecart || 0) * .02, -.3, .3);
  /* Après l'heure de jeu, des jambes vides font moins de choses, et moins bien. */
  const tard = clamp((j.de || 0) + min - 60, 0, 30) / Math.max(30, min), vide = clamp((72 - j.fr) / 72, -.25, 1.3);
  const jambes = 1 - vide * tard * .9, essouffle = -vide * tard * .3;
  // un soir se tient d'un bout à l'autre ; le mental empêche le mauvais de s'installer
  let soir = rnd(-.08, .08) + clamp((c.bn - c.be) * .025, -.08, .07);
  if (soir < 0) soir *= 1 - clamp(j.sang, -1, 1) * .7;
  const force = a => (j.axe(a) - (c.eux || 60)) * .0075, conf = j.forme * .11;

  /* 1. Les buts. Sans film (un match lu, pas joué), un but vaut son prix moyen. */
  const val = c.evs ? valeurButs(c.evs, c.bn, c.be) : null;
  const paie = (k, buteur) => [...val].filter(([e]) => k(e)).map(([e, x]) => ({ v: Math.max(x.v * partBut(e, buteur), buteur ? BUT_MIN : PASSE_MIN), t: `${x.t}${e.oc && OCC[e.oc] && !(e.oc === 'penalty' && !buteur) ? ', ' + OCC[e.oc].t : ''}` }));
  const buts = val ? paie(c.estBut, true) : Array.from({ length:c.buts || 0 }, () => ({ v:1, t:'' }));
  const pas = val ? paie(c.estPasse, false) : Array.from({ length:c.passes || 0 }, () => ({ v:.7, t:'' }));
  const dire = (x, un, plu) => {
    if (!x.length) return;
    const fort = x.slice().sort((a, b) => b.v - a.v)[0], tot = x.reduce((a, y) => a + y.v, 0);
    ligneNote(l, x.length > 1 ? `${x.length} ${plu}${fort.t ? `, dont ${fort.t}` : ''}` : `1 ${un}${fort.t ? ` : ${fort.t}` : ''}`, tot);
  };
  dire(buts, 'but', 'buts'); dire(pas, 'passe décisive', 'passes décisives');

  /* 2. Les occasions du match où il était. */
  if (c.occ){
    const lot = (f, un, plu, v) => { const n = c.occ.filter(f).length; if (n) ligneNote(l, `${n} ${n > 1 ? plu : un}`, n * v); return n; };
    const G = o => OCC[o.s].grosse;
    const cr = lot(o => c.cree(o) && G(o), 'grosse occasion créée', 'grosses occasions créées', VAL.creeG)
      + lot(o => c.cree(o) && !G(o), 'occasion créée', 'occasions créées', VAL.creeP);
    if (cr) act.occas = [cr, cr];
    lot(o => c.tire(o) && o.s === 'pousser', 'but tout fait manqué', 'buts tout faits manqués', VAL.manqueP);
    lot(o => c.tire(o) && o.s === 'face', 'face-à-face manqué', 'face-à-face manqués', VAL.manqueF);
    const tirs = c.occ.filter(o => c.tire(o) && !G(o)), cad = tirs.filter(o => o.fin === 'cadre').length;
    if (tirs.length) ligneNote(l, `${cad} tir${pl(cad)} cadré${pl(cad)} sur ${tirs.length} sans marquer`, cad * VAL.cadre + (tirs.length - cad) * VAL.cote);
    const nt = c.occ.filter(o => c.tire(o)).length + buts.length;
    if (nt) act.tir = [cad + buts.length, nt];
    const ar = c.occ.filter(o => c.stoppe(o) && o.fin === 'arret');
    if (ar.length){ act.arret = [ar.length, ar.length]; const g = ar.filter(G).length;
      ligneNote(l, `${ar.length} arrêt${pl(ar.length)}${g ? `, dont ${g} sur une grosse occasion` : ''}`, ar.reduce((a, o) => a + VAL.arret[o.s], 0)); }
    const bl = lot(o => c.stoppe(o) && o.fin === 'contre' && G(o), 'grosse occasion empêchée', 'grosses occasions empêchées', VAL.empecheG)
      + lot(o => c.stoppe(o) && o.fin === 'contre' && !G(o), 'occasion empêchée', 'occasions empêchées', VAL.empecheP);
    if (bl) act.empeche = [bl, bl];
    const fa = (c.evs || []).filter(e => e.type === 'but' && !e.nous).flatMap(e => (e.fautes || []).filter(c.fautif));
    const gros = fa.filter(x => x.gros).length, petit = fa.length - gros;
    if (gros) ligneNote(l, gros > 1 ? `${gros} erreurs qui donnent un but` : 'une erreur qui donne un but', gros * VAL.faute);
    if (petit) ligneNote(l, petit > 1 ? `battu sur ${petit} buts` : 'battu sur un but', petit * VAL.battu);
  }

  /* 3. Le travail du poste. */
  Object.entries(vol).forEach(([k, v]) => {
    const A = { ...ACT[k], ...(ACT[k][j.poste] || {}) };
    const n0 = v * part * jambes * (1 + (DEFENSIF.has(k) ? pression : -pression)) * (c.vol || 1);
    const plus = force(A.axe) + soir + essouffle + (A.forme ? conf : conf * .3);
    let ok, n;
    if (A.p){
      n = poissonN(n0); ok = 0;
      const p = clamp(A.p + plus, .08, .97);
      for (let i = 0; i < n; i++) if (Math.random() < p) ok++;
    } else { ok = n = poissonN(n0 * clamp(1 + plus * 2.2, .35, 1.9)); }
    if (!n) return;
    act[k] = [ok, n];
    ligneNote(l, A.t(ok, n), ok * A.ok + (n - ok) * (A.ko || 0));
  });
  /* Les erreurs : c'est là que le mental se voit. */
  const err = poissonN(.75 * part * clamp(1 - j.sang * .85 - soir * 2, .1, 2.2)) + (c.fil ? 1 : 0);
  if (err) ligneNote(l, `${err > 1 ? `${err} erreurs dangereuses` : 'une erreur dangereuse'}${c.fil ? (err > 1 ? ', dont celle où tu perds le fil' : ' : là où tu perds le fil') : ''}`, err * VAL.erreur);

  /* 4. Tes choix, tes cartons. Un choix qui marque ne vaut rien ici : le but est déjà payé.
     Chacun a sa ligne et son nom ; le premier compte plein, le deuxième aux trois quarts,
     le troisième à moitié (sa règle du 27/09) : un match ne se joue pas que là. */
  const lus = (c.choix || []).map(x => x.t ? x : { v:x, t: x > 0 ? 'une action réussie' : 'une action manquée' });
  [1, -1].forEach(sens => lus.filter(x => x.v * sens > 0).sort((a, b) => (b.v - a.v) * sens)
    .forEach((x, i) => ligneNote(l, x.t, x.v * [1, .75, .5, .35][Math.min(i, 3)] * (sens > 0 ? 1.1 : .75))));
  if (c.penRate) ligneNote(l, 'penalty manqué', -.9 * c.penRate);
  if (c.jaune) ligneNote(l, 'carton jaune', -.3);
  if (c.rouge) ligneNote(l, 'carton rouge', -1.5);

  /* 5. L'équipe, en petit : le résultat pendant que tu y étais. */
  if ((j.poste === 'G' || j.poste === 'D') && !(c.beTerrain == null ? c.be : c.beTerrain) && min >= 60) ligneNote(l, 'aucun but encaissé', .5);
  const lourd = c.be - c.bn >= 3, large = c.bn - c.be >= 3, k = part > .4 ? 1 : .4;
  if (c.res === 'V') ligneNote(l, large ? 'la large victoire' : 'la victoire', (large ? NOTE_RES.VV : NOTE_RES.V) * k);
  if (c.res === 'D') ligneNote(l, lourd ? 'la lourde défaite' : 'la défaite', (lourd ? NOTE_RES.DD : NOTE_RES.D) * k);

  /* Le haut se resserre : au-delà de 8,5, un dixième de plus en vaut un demi. Et c'est
     une ligne comme les autres, donc l'addition reste juste. */
  let note = NOTE_BASE + l.reduce((a, y) => a + y[1], 0);
  if (note > SEUIL_HAUT) note += ligneNote(l, "près du 10, tout compte moins", -(note - SEUIL_HAUT) * (1 - PENTE_HAUT));
  if (note > 10) note += ligneNote(l, "10 est le maximum", 10 - note);
  if (note < 3) note += ligneNote(l, "3 est le minimum", 3 - note);
  return { note: Math.round(note * 10) / 10, d:l, act, pris: c.beTerrain == null ? c.be : c.beTerrain };
}
const NOTE_RES = { V:.3, VV:.5, D:-.35, DD:-.6 };
const SEUIL_HAUT = 8.5, PENTE_HAUT = .5;
// `poisson()` s'arrête à douze, ce qui est assez pour des buts et pas pour des passes
function poissonN(m){
  if (m <= 0) return 0;
  if (m < 8) return poisson(m);
  return Math.max(0, Math.round(m + Math.sqrt(m) * .8 * (Math.random() + Math.random() + Math.random() - 1.5) * 2));
}

/* ---------- toi ---------- */
function moiPartition(min, de){
  return { poste:S.moi.poste, min, de: de || 0, axe: a => S.moi.base[a] + S.moi.boost[a],
    forme: clamp((S.etats.forme - 72) / 28, -1, 1), fr: S.etats.fraicheur, sang: encaisse() };
}
// un but à la minute du changement est pour celui qui sort, jamais pour les deux
const encaissesEntre = (evs, de, a) => (evs || []).filter(e => e.type === 'but' && !e.nous && (!de || e.min > de) && e.min <= a).length;
/* Deux équipes qui attaquent, c'est plus d'actions pour tout le monde, donc des notes plus
   écartées ; deux blocs bas, moins. */
const volMatch = m => m.jeuN ? Math.pow(volStyles(m.jeuN.s, m.jeuE.s), .6) : 1;
/* Un match joué, avec son film. */
function noterMoi(m, res){
  const de = m.entree || 0, r = noterJoueur(moiPartition(m.minutes, de), {
    occ: m.occ || null, vol: volMatch(m), tire: o => o.moi, cree: o => o.passeMoi, stoppe: o => o.parMoi, fautif: x => x.moi,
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
  if (!n.length) return 5.65;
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
/* LES STATS D'UN GARDIEN (le propriétaire, 01/01/2027 : « pour les gardiens on peut leur
   mettre des stats, buts encaissés et arrêts »). Les arrêts sont ceux de sa note et les buts
   ceux du film pendant qu'il était là : rien ne peut se contredire. Une partie commencée avant
   n'a pas le début de la saison : `sGj` retient depuis quelle journée on compte, et l'écran
   le dit. `plus` : ce que tes choix en match ont arrêté, qui n'est pas dans les occasions. */
function compterGardien(x, r, min, deja, plus){
  if (x.sBE == null){ x.sBE = 0; x.sAr = 0; x.sCS = 0; if (deja) x.sGj = S.journee + 1; }
  x.sBE += r.pris; x.sAr += ((r.act.arret || [0])[0]) + (plus || 0);
  if (!r.pris && min >= 60) x.sCS++;
}
function zeroGardien(x){ delete x.sBE; delete x.sAr; delete x.sCS; delete x.sGj; }
const vuGardien = x => x && x.sBE != null ? { ar:x.sAr, be:x.sBE, cs:x.sCS, gj:x.sGj } : {};
/* En mots : ce sont des chiffres qu'on ne devine pas derrière une icône. */
function motGardien(s){
  return s.be == null ? [] : [`${s.ar} arrêt${pl(s.ar)}`, `${s.be} but${pl(s.be)} encaissé${pl(s.be)}`,
    s.cs ? `${s.cs} match${pl(s.cs)} sans encaisser` : '', s.gj ? `depuis la ${s.gj}ᵉ journée` : ''].filter(Boolean);
}
/* ---------- un coéquipier ---------- */
function noterCoequipier(x, min, de, m, f){
  const r = x.ref, coach = S.mode === 'coach';
  const fr = coach ? clamp(S.grp.fr + 22 - (r.charge || 0) * 9) : 78;
  const a = de + min >= 90 ? 130 : de + min;
  return noterJoueur({ poste:x.poste, min, de, axe: k => x.niv + styleNom(x.nom, k) - (r.adapt || 0) * 2,
    forme: clamp((r.forme || 0) / 5, -1, 1), fr, sang: styleNom(x.nom, 'tete') / 8 }, {
    occ: m.occ || null, vol: volMatch(m), tire: o => !o.moi && o.qui === x.nom, cree: o => !o.passeMoi && o.passe === x.nom,
    stoppe: o => !o.parMoi && o.par === x.nom, fautif: y => !y.moi && y.qui === x.nom,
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
  /* Les petites lignes (un dixième) se regroupent : l'addition tombe toujours juste. */
  const p = d.filter(x => Math.abs(x[1]) < .15), l = (p.length > 2 ? d.filter(x => Math.abs(x[1]) >= .15) : d.slice());
  if (p.length > 2){ const r = Math.round(p.reduce((a, x) => a + x[1], 0) * 10) / 10; if (r) l.push(["le reste", r]); }
  l.sort((a, b) => b[1] - a[1]);
  return `<div class="add"><div><span>Au départ</span><b>5,0</b></div>${l.map(([t, v]) =>
    `<div><span>${esc(t.charAt(0).toUpperCase() + t.slice(1))}</span><b class="${v > 0 ? 'up' : 'dn'}">${signeNote(v)}</b></div>`).join('')}
    <div class="tot"><span>Ta note</span><b>${virg1(note)}</b></div></div>`;
}
function notesHTML(m){
  return `<div class="notes duo">${m.notes.map(j => {
    const tete = `<span class="p">${j.poste}</span><span>${esc(j.nom)}${j.rival ? ' <i>rival</i>' : ''}${faitsHTML(j.f)}${j.min && j.min < 90 ? ` <i>${j.min}'</i>` : ''}</span>
      <span class="n">${virg(j.note)}</span>`;
    return j.d && j.d.length
      ? `<details${j.moi ? ' class="me" open' : ''}><summary>${tete}</summary>${detailNoteHTML(j.d, j.note).replace('Ta note', j.moi ? 'Ta note' : 'Sa note')}</details>`
      : `<div${j.moi ? ' class="me"' : ''}>${tete}</div>`; }).join('')}</div>`;
}
/* Ta saison en actions, au bilan. */
function saisonActHTML(){
  const a = S.stats.act; if (!a) return '';
  const DIT = { occas: o => `${o} occasion${pl(o)} créée${pl(o)}`, tir: (o, n) => `${o} tirs cadrés sur ${n}`,
    arret: o => `${o} arrêt${pl(o)}`, empeche: o => `${o} occasion${pl(o)} empêchée${pl(o)}` };
  const poids = k => a[k][0] * (ACT[k] ? ACT[k].ok : .3);
  // les arrêts d'un gardien ont déjà leur case au bilan
  const l = Object.keys(a).filter(k => (ACT[k] || DIT[k]) && a[k][1] >= 5 && !(k === 'arret' && (S.stats.gar || {}).sBE != null))
    .sort((x, y) => poids(y) - poids(x)).slice(0, 5)
    .map(k => (DIT[k] || ACT[k].t)(a[k][0], a[k][1]));
  const cs = (S.stats.gar || {}).sCS;
  if (cs) l.unshift(`${cs} match${pl(cs)} sans encaisser`);
  return l.length ? `<b>Ta saison sur le terrain.</b> ${l.map(esc).join(', ')}.` : '';
}
