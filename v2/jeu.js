/* LE MATCH SE JOUE PAR OCCASIONS, ET CHAQUE ÉQUIPE A UN STYLE (le propriétaire, 29/12/2026).
   « Pourquoi ces actions, elles expliquent le score, elles le décident pas ? » : le score
   était tiré d'abord, et les actions inventées autour. L'ordre est retourné — le niveau, la
   forme et les jambes disent combien d'occasions chacun se crée et ce qu'il en fait ; le
   score est l'addition de celles qui finissent au fond. L'équilibre d'avant est gardé par
   construction : le nombre d'occasions suit une loi de Poisson et chacune rentre ou non,
   donc les buts en suivent une aussi, de la même moyenne (`lam`) que l'ancien tirage.
   « Deux équipes très offensives, ça crée beaucoup d'actions ; deux blocs bas, moins » :
   le style des deux équipes dit combien d'occasions, et de quelle sorte. */

/* ---------- 1. les styles ----------
   « C'est un peu comme avec les Pokémon… un truc cyclique » : chacun en bat deux et perd
   contre deux, donc aucun ne domine. Les identifiants sont ceux de `STYLES_ADV`. */
const STYLES_JEU = ['possession', 'pressing', 'bloc', 'contre', 'direct'];
const STYLE_BAT = { possession:['bloc', 'direct'], bloc:['contre', 'direct'], contre:['possession', 'pressing'],
  pressing:['bloc', 'possession'], direct:['pressing', 'contre'] };
const STYLE_POURQUOI = {
  'possession/bloc':"on trouve la faille à force de déplacer leur bloc", 'possession/direct':"ils courent après le ballon",
  'bloc/contre':"il n'y a plus d'espace où partir", 'bloc/direct':"tes défenseurs sont là où le ballon tombe",
  'contre/possession':"on part dans les espaces qu'ils laissent", 'contre/pressing':"dès que le premier rideau est passé, c'est ouvert",
  'pressing/bloc':"le ballon est repris haut, ils ne sortent plus", 'pressing/possession':"leur relance craque",
  'direct/pressing':"le ballon passe par-dessus", 'direct/contre':"on ne contre pas une équipe qui ne se découvre pas" };
// combien d'occasions ce style amène, des deux côtés
const STYLE_VOL = { possession:1.03, pressing:1.14, direct:1.05, contre:.97, bloc:.8 };
/* Ce que vaut le bon style contre le mauvais, à maîtrise égale : à peu près le terrain
   (2,4). Et chaque point de maîtrise de plus que l'autre compte aussi, quel que soit le
   style : « une attaque placée très forte sur un contre médiocre a plus de chances ». */
const C_STYLE = 2.5, C_MAITRISE = .022;
const styleDe = s => STYLE_BAT[s] ? s : 'direct';   // « coups de pied arrêtés » n'est plus un style
const duelStyles = (a, b) => STYLE_BAT[a].includes(b) ? 1 : STYLE_BAT[b].includes(a) ? -1 : 0;
function effetStyles(a, b){
  const r = duelStyles(a.s, b.s);
  return r * C_STYLE * clamp((r > 0 ? a.m : b.m) / 62, .35, 1.2) + (a.m - b.m) * C_MAITRISE;
}
const volStyles = (a, b) => STYLE_VOL[a] * STYLE_VOL[b];
/* Un club maîtrise ce qu'il joue depuis longtemps avec le même entraîneur. */
function maitriseClub(nom, style){
  const r = cStyleClub(nom);
  return clamp(46 + Math.min(5, Math.max(0, S.annee - r.depuis)) * 5 + styleNom(nom, 'jeu') * 1.6 - (style && style !== r.adn ? 8 : 0), 28, 88);
}
/* Ce que joue l'adversaire ce jour-là : la semaine l'a déjà décidé (la préparation du
   coach, le plan du joueur·euse) ; un mercredi de joueur·euse, c'est son jeu de toujours. */
function jeuAdverse(adv, mer){
  let s = null;
  const p = S.mode === 'coach' ? (!mer || matchAnnexe(S.journee) ? cPrepSem(!!mer) : null) : mer ? null : planDuCoach();
  if (p && p.adv === adv.nom) s = p.style;
  s = styleDe(s || cStyleClub(adv.nom).adn);
  return { s, m: maitriseClub(adv.nom, s) };
}
function notreJeu(){
  if (S.mode === 'coach') return { s: cStrat().s, m: cMaitrise() };
  const s = styleDe(cStyleClub(S.club.nom).adn);
  return { s, m: maitriseClub(S.club.nom, s) };
}
/* « Leur style bat le vôtre. » Une phrase, la même partout. */
function direDuel(nous, eux){
  const d = duelStyles(nous.s, eux.s), a = STYLES_ADV[nous.s].nom, b = STYLES_ADV[eux.s].nom;
  return d > 0 ? `${maj1(a)} bat ${b} : ${STYLE_POURQUOI[nous.s + '/' + eux.s]}.`
    : d < 0 ? `${maj1(b)} bat ${a} : ils ont l'avantage du style.` : `${maj1(a)} contre ${b} : personne n'a l'avantage du style.`;
}
const maj1 = t => t ? t.charAt(0).toUpperCase() + t.slice(1) : t;

/* ---------- 2. à qui le style va bien ----------
   « Dans ce jeu, les joueurs en tant que tels, ils comptent pas beaucoup. On pourrait
   presque mettre des numéros. » Chaque joueur a une qualité, tirée de son nom, donc la même
   toute sa carrière et dans tous les clubs, et elle va bien dans deux styles. */
const QUALITES_JEU = [
  { id:'technicien', ico:'🎩', nom:"technicien", styles:['possession', 'contre'] },
  { id:'rapide', ico:'⚡', nom:"rapide", styles:['contre', 'pressing'] },
  { id:'infatigable', ico:'🫁', nom:"infatigable", styles:['pressing', 'bloc'] },
  { id:'solide', ico:'🧱', nom:"solide", styles:['bloc', 'direct'] },
  { id:'passeur', ico:'📐', nom:"passeur", styles:['direct', 'possession'] },
];
function qualiteDe(nom){
  let h = 11; const s = String(nom) + '#q';
  for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) >>> 0;
  return QUALITES_JEU[(h >>> 7) % QUALITES_JEU.length];
}
const vaDansStyle = (nom, style) => qualiteDe(nom).styles.includes(style);
/* Deux joueurs sur cinq vont bien dans un style donné au hasard : c'est le zéro. */
const C_AFFIN = .24, C_AFFIN_REF = 4.4;
function affinite(onze, style){
  return (onze.filter(x => vaDansStyle(x.nom, style)).length - C_AFFIN_REF * onze.length / 11) * C_AFFIN;
}

/* ---------- 3. les occasions ---------- */
/* `q` : ce qu'une occasion a de chances de finir au fond. `part` : ce qui revient au
   buteur quand quelqu'un l'a servi — il n'avait plus qu'à la pousser, ou il l'a fait seul. */
const OCC = {
  pousser:{ q:.52, part:.4, grosse:true, t:"à pousser au fond" },
  face:   { q:.36, part:.6, grosse:true, t:"seul face au gardien" },
  tete:   { q:.15, part:.6, t:"de la tête" },
  frappe: { q:.1,  part:.65, t:"une belle frappe" },
  loin:   { q:.045, part:.8, t:"de loin" },
  penalty:{ q:.76, part:.55, t:"sur penalty" },   // jamais tiré au sort ici : le penalty a sa propre histoire
};
/* Un but né d'un de tes choix : l'action dit elle-même s'il était dur à mettre. */
const OCC_FAIT = { face:'face', hjA:'face', tir:'frappe', volee:'frappe', coupfranc:'loin', montee:'tete', penA:'penalty' };
const OCC_STYLE = {
  possession:{ pousser:.17, face:.14, tete:.12, frappe:.35, loin:.22 },
  pressing:  { pousser:.13, face:.2, tete:.1, frappe:.34, loin:.23 },
  bloc:      { pousser:.12, face:.2, tete:.24, frappe:.26, loin:.18 },
  contre:    { pousser:.14, face:.28, tete:.08, frappe:.3, loin:.2 },
  direct:    { pousser:.14, face:.13, tete:.34, frappe:.23, loin:.16 },
};
/* UN BUT SUR SIX VIENT D'UN COUP DE PIED ARRÊTÉ, chez tout le monde (30/12/2026). Et une équipe
   qui les travaille s'en crée d'autres (`z.cpa` : des buts de plus par match), qui sont de vrais
   corners et de vrais coups francs dans le film : avant, c'était un peu de force en plus, et le
   film collait l'étiquette au hasard sur un but qui aurait eu lieu de toute façon. */
const CPA_PART = { pousser:.2, tete:.5, frappe:.14 };
const CPA_SORTE = ['tete', 'tete', 'tete', 'pousser', 'frappe'], CPA_Q = .24;
const quelCpa = s => s === 'frappe' ? 'coup franc' : 'corner';
const OCC_N = 6.6;            // les occasions d'une équipe quand tout se vaut
function tirerSorte(style){
  const w = OCC_STYLE[style] || OCC_STYLE.possession; let r = Math.random();
  for (const k in w){ r -= w[k]; if (r <= 0) return k; }
  return 'frappe';
}
const qMoyen = style => Object.entries(OCC_STYLE[style]).reduce((a, [k, p]) => a + p * OCC[k].q, 0);
/* Les occasions d'un camp sur `part` de match. Dominer, c'est surtout en avoir plus ;
   être meilleur devant, c'est aussi en mettre plus au fond. */
function tirerOccasions(lam, style, part){
  const n = OCC_N * Math.pow(Math.max(.05, lam) / 1.35, .7) * part, k = lam * part / (n * qMoyen(style));
  const l = [], tot = poissonN(n);
  for (let i = 0; i < tot; i++){ const s = tirerSorte(style); l.push({ s, but: Math.random() < Math.min(.93, OCC[s].q * k), cpa: Math.random() < (CPA_PART[s] || 0) ? quelCpa(s) : undefined }); }
  return l;
}
/* Pose les occasions des deux camps, morceau de match par morceau (`segs` : de, a, et ce
   que chacun attend de buts sur un match entier à ce régime) : les buts dans le film, les
   autres dans `m.occ`. */
function occasionsArretees(lam, part){
  const l = []; for (let i = poissonN(lam / CPA_Q * part); i > 0; i--){ const s = pick(CPA_SORTE); l.push({ s, but: Math.random() < CPA_Q, cpa: quelCpa(s), trav: true }); }
  return l;
}
/* DEUX BUTS NE TOMBENT PAS À LA MÊME MINUTE (le propriétaire, 01/01/2027 : « 4 buts en 2 minutes,
   c'est un peu bizarre quand même »). Les minutes étaient tirées sans regarder les autres buts :
   un match sur cinq en avait deux en deux minutes. Un but tombe à cinq minutes au moins des autres ;
   une fois sur douze, le coup double existe. Si la place manque, la minute la plus loin. */
function minuteBut(m, a, b){
  const buts = m.evs.filter(e => e.type === 'but').map(e => e.min), pris = new Set(m.evs.map(e => e.min)), ec = Math.random() < .08 ? 1 : 5;
  const l = []; for (let x = Math.min(b, a + 1); x <= b; x++) l.push({ x, d: Math.min(ec, ...buts.map(y => Math.abs(y - x))) - (pris.has(x) ? .5 : 0) });
  const d = Math.max(...l.map(o => o.d)); return pick(l.filter(o => o.d === d)).x;
}
function poserOccasions(m, segs){
  const de0 = segs.length ? segs[0].de : 90;
  m.occ = (m.occ || []).filter(o => o.min <= de0);
  segs.forEach(z => [[true, z.n, m.jeuN.s], [false, z.e, m.jeuE.s]].forEach(([nous, lam, style]) => {
    if (z.a <= z.de || lam <= 0) return;
    const part = (z.a - z.de) / 90, l = tirerOccasions(lam, style, part);
    if (nous && z.cpa) l.push(...occasionsArretees(z.cpa, part));
    l.forEach(o => {
      if (!o.but) return m.occ.push({ min: ri(Math.min(z.a, z.de + 1), z.a), nous, s:o.s });
      const e = { min: minuteBut(m, z.de, z.a), type:'but', nous, oc:o.s };
      if (o.cpa){ e.cpa = o.cpa; e.note = `sur ${o.cpa}${o.trav ? ", travaillé à l'entraînement" : ''}`; if (o.trav) e.trav = true; }
      // la part des buts de fin de match qui n'existerait pas sans la condition
      else if (nous && z.tard && Math.random() < z.tard / (1 + z.tard)){ e.tard = true; e.note = "ils n'en pouvaient plus, vous si"; }
      m.evs.push(e);
    });
  }));
  m.evs.sort((a, b) => a.min - b.min);
  m.bn = m.evs.filter(e => e.type === 'but' && e.nous).length;
  m.be = m.evs.filter(e => e.type === 'but' && !e.nous).length;
}
const compteOcc = (m, nous) => (m.occ || []).filter(o => o.nous === nous && o.s !== 'loin').length
  + m.evs.filter(e => e.type === 'but' && !!e.nous === nous).length;

/* À LA FIN DU MATCH, CHAQUE OCCASION A UN NOM. Fait en dernier, quand on sait qui était sur
   le terrain et jusqu'à quand : les choix, les sorties et les rouges ont tous eu lieu. */
const POIDS_FAUTE = { D:4, M:1.7, G:1.5, A:.2 }, POIDS_BLOC = { D:5, M:2, A:.3, G:0 };
function quiEtait(m, min, poids, moiPoids){
  const l = surLeTerrainA(m, min), w = x => (poids[x.poste] || 0) * (x.moi ? moiPoids || 1 : Math.exp(-((x.niv || 0) - (S.club.force || 60)) * .03));
  const tot = l.reduce((a, x) => a + w(x), 0); if (tot <= 0) return null;
  let r = Math.random() * tot;
  for (const x of l){ r -= w(x); if (r <= 0) return x; }
  return l[l.length - 1];
}
const nomDe = x => x.moi ? S.moi.nom : x.nom;
function finirOccasions(m){
  if (!m.jeuN) return;       // un match commencé avant ce lot
  const po = S.mode === 'coach' ? null : S.moi.poste;
  const e0 = m.entree || 0, fin = e0 + (m.minutes || 0);
  const la = min => !!po && !!m.minutes && min >= e0 && min <= fin;
  const sp = po ? clamp(1 + (S.moi.base.spec - 50) * .006, .7, 1.3) : 1;
  const mt = (m.miTemps || {}).choix;
  const pTir = po ? { G:0, D:.055, M:.155, A:.28 }[po] * sp : 0, pPasse = po ? { G:.008, D:.1, M:.24, A:.18 }[po] : 0;
  (m.occ || []).forEach(o => {
    if (o.nous){
      const x2 = o.min > 45 ? 1 : 0, r = Math.random();
      if (la(o.min) && r < pTir * (x2 && mt === 'ballon' ? 1.6 : 1)) o.qui = S.moi.nom, o.moi = true;
      else {
        o.qui = surLeBanc(m, o.min, 'but');
        if (la(o.min) && Math.random() < pPasse * (x2 && mt === 'service' ? 1.6 : 1)){ o.passe = S.moi.nom; o.passeMoi = true; }
      }
      if (!o.passe && Math.random() < .6){ const p = surLeBanc(m, o.min, 'passe'); if (p !== o.qui) o.passe = p; }
      const f = Math.random(); o.fin = f < .42 ? 'cadre' : f < .62 ? 'contre' : 'cote';
    } else {
      const f = Math.random(); o.fin = f < .42 ? 'arret' : f < .72 ? 'contre' : 'cote';
      const x = o.fin === 'arret' ? surLeTerrainA(m, o.min).find(y => y.poste === 'G') : o.fin === 'contre' ? quiEtait(m, o.min, POIDS_BLOC) : null;
      if (x){ o.par = nomDe(x); o.parMoi = !!x.moi; } else if (o.fin !== 'cote') o.fin = 'cote';
    }
  });
  /* UN BUT ENCAISSÉ A UN RESPONSABLE, parfois deux (« si on a perdu, c'est qu'il y a eu des
     erreurs »). Une vraie erreur, ou simplement battu sur l'action. */
  m.evs.forEach(e => {
    if (e.type !== 'but') return;
    if (!e.oc) e.oc = e.pen ? 'penalty' : ['pousser', 'face', 'frappe'][Math.floor(Math.random() * 3)];
    if (e.nous || e.fautes) return;
    e.fautes = [];
    const tete = po ? clamp(1 - encaisse() * .5, .5, 1.5) : 1;
    const a = quiEtait(m, Math.min(90, e.min), POIDS_FAUTE, tete);
    if (a) e.fautes.push({ qui: nomDe(a), moi: !!a.moi, gros: Math.random() < (a.moi ? .3 * tete : .3) });
    if (Math.random() < .45){ const b = quiEtait(m, Math.min(90, e.min), POIDS_FAUTE, tete);
      if (b && b !== a) e.fautes.push({ qui: nomDe(b), moi: !!b.moi, gros:false }); }
  });
  m.nbOcc = { n: compteOcc(m, true), e: compteOcc(m, false) };
}
