/* ================== L'EUROPE, AU FORMAT DE SON ÉPOQUE ==================
   (le propriétaire, 01/01/2027 : « quand c'est l'Europe, j'ai pas les infos de l'équipe d'en
   face… le classement, quand c'est les poules », puis : « le format il a changé… qu'on garde les
   différentes versions en fonction des époques »). L'adversaire était tiré au hasard à chaque
   journée. Trois formats maintenant, avec de vrais adversaires, communs aux deux modes :
   - avant 1994, l'élimination directe : trente-deux clubs, aller et retour à chaque tour ;
   - de 1994 à 2023, les poules : quatre clubs, les deux premiers vont en quarts ;
   - depuis 2024, le classement unique : trente-six clubs, huit adversaires différents.
   `S.euro.fmt` retient celui de la saison. Le tirage des tours est dans tableau.js. */
const NOM_PAYS_EU = { FR:"France", ES:"Espagne", DE:"Allemagne", IT:"Italie", EN:"Angleterre", NL:"Pays-Bas", PT:"Portugal", SC:"Écosse",
  BE:"Belgique", UA:"Ukraine", RS:"Serbie", RO:"Roumanie", TR:"Turquie", LU:"Luxembourg", NI:"Irlande du Nord", IE:"Irlande", MT:"Malte", IS:"Islande",
  FI:"Finlande", CY:"Chypre", NO:"Norvège", AL:"Albanie", DK:"Danemark", CH:"Suisse", GR:"Grèce", SE:"Suède", AT:"Autriche", DD:"Allemagne de l'Est", BG:"Bulgarie",
  PL:"Pologne", HU:"Hongrie", CS:"Tchécoslovaquie", CZ:"République tchèque", HR:"Croatie", SK:"Slovaquie", AZ:"Azerbaïdjan" };
const dkEuro = () => typeof decadeKey === 'function' ? decadeKey(S.annee) : '10';
const fiableEuro = (c, dk) => ({ nom:c.n, pays:c.nat, force: Math.round(clamp(52 + (c.s[dk] || 2) * PENTE_EURO, 46, 80)), euro:true });
/* Un tour : son premier match, combien de matchs, les clubs encore là au départ. */
const ronde = (t, n, clubs, en, nom, court) => ({ t, n, clubs, en, nom, court });
const FINALE_EU = t => ronde(t, 1, 2, "en finale", "la finale", "finale");
const EURO_FMT = {
  ko:{ id:'ko', j:J_EURO, phase:0, pal:[8, 4, 2], obj:["au moins les quarts", "au moins les demi-finales"], en:"au premier tour",
    rondes:[ronde(0, 2, 32, "en seizièmes", "les seizièmes", "16ᵉˢ"), ronde(2, 2, 16, "en huitièmes", "les huitièmes", "8ᵉˢ"),
      ronde(4, 2, 8, "en quarts", "les quarts", "quarts"), ronde(6, 2, 4, "en demi-finale", "les demi-finales", "demies"), FINALE_EU(8)] },
  poule:{ id:'poule', j:J_EURO, phase:6, pal:[8, 4, 2], obj:["sortir des poules", "au moins les demi-finales"], en:"en poules",
    rondes:[ronde(6, 1, 8, "en quarts", "les quarts", "quarts"), ronde(7, 1, 4, "en demi-finale", "les demi-finales", "demies"), FINALE_EU(8)] },
  /* Huit matchs au lieu de six, et un barrage pour ceux qui finissent entre la 9ᵉ et la 24ᵉ place :
     les semaines libres du calendrier, jamais celles de la coupe ni de la sélection. */
  ligue:{ id:'ligue', j:[3, 6, 9, 11, 13, 15, 19, 21, 22, 25, 27, 29, 33], phase:8, pal:[16, 8, 4], obj:["au moins les huitièmes", "au moins les quarts"], en:"en phase de ligue",
    rondes:[ronde(8, 1, 24, "en barrage", "les barrages", "barrage"), ronde(9, 1, 16, "en huitièmes", "les huitièmes", "8ᵉˢ"),
      ronde(10, 1, 8, "en quarts", "les quarts", "quarts"), ronde(11, 1, 4, "en demi-finale", "les demi-finales", "demies"), FINALE_EU(12)] } };
const anneeFmt = an => an < 1994 ? 'ko' : an < 2024 ? 'poule' : 'ligue';
const euroFmt = () => EURO_FMT[(S.euro && S.euro.fmt) || anneeFmt(S.annee)];
const rondeDe = t => euroFmt().rondes.find(r => t >= r.t && t < r.t + r.n) || null;
/* Comment s'appelle le match `t` : « 3e journée », « en quarts », « en quarts, retour ». */
function tourEuro(t){
  const F = euroFmt(), r = rondeDe(t);
  if (t < F.phase) return t === F.phase - 1 ? `${t + 1}e et dernière journée` : t ? `${t + 1}e journée` : "1re journée";
  return r ? r.en + (r.n > 1 ? t === r.t ? ", aller" : ", retour" : '') : "en Europe";
}
const nomTour = (c, t) => c === 'coupe' ? TOURS_COUPE[t] : tourEuro(t);
/* ---------------- aller et retour ---------------- */
/* Le match aller, si celui-ci est un retour. */
function matchAller(info){
  const r = info.c === 'euro' && rondeDe(info.t);
  return r && r.n > 1 && info.t > r.t ? (S.euro.hist || []).find(h => h.t === r.t) || null : null;
}
const estAller = info => { const r = info.c === 'euro' && rondeDe(info.t); return !!r && r.n > 1 && info.t === r.t; };
/* Un nul y est un résultat : une journée de poule ou de classement, ou un match aller. */
const nulPermis = info => info.c === 'euro' && info.t < euroFmt().phase || estAller(info);
/* Qui passe : l'écart de ce match, ou des deux. À égalité, le but marqué chez l'autre compte
   double (la règle de 1967 à 2021). Zéro : il faut départager. */
function ecartTour(info, bn, be){
  const a = matchAller(info); if (!a) return bn - be;
  return a.bn + bn - a.be - be || (S.annee < 1967 ? 0 : a.dom ? bn - a.be : a.bn - be);
}
const passeTour = (info, m) => m.tab ? !!m.tabNous : ecartTour(info, m.bn, m.be) > 0;
/* Jusqu'où : combien de clubs il restait quand ça s'est arrêté (ou maintenant). */
function clubsRestants(){
  const e = S.euro || {}, F = euroFmt(), t = Math.max(-1, ...(e.hist || []).map(h => h.t)); if (!e.engage || t < 0) return 99;
  if (t < F.phase) return t < F.phase - 1 || !e.vivant ? 99 : e.direct ? 16 : F.rondes[0].clubs;
  const r = rondeDe(t), i = F.rondes.indexOf(r);
  return e.vivant && t === r.t + r.n - 1 && F.rondes[i + 1] ? F.rondes[i + 1].clubs : r.clubs;
}
/* 0 rien, 1 à 3 les paliers du format (un tour de plus depuis 2024, donc un cran plus tôt), 4 gagnée. */
function niveauEuro(){
  if (S.euro && S.euro.gagnee) return 4;
  const n = clubsRestants(); return euroFmt().pal.filter(p => n <= p).length;
}
/* L'objectif d'Europe en mots. Une offre d'été parle de la saison d'après. */
function motObjEuro(n, offre, court){
  const F = offre ? EURO_FMT[anneeFmt(S.annee + (S.journee >= JOURNEES - 1 ? 1 : 0))] : euroFmt(), t = F.obj[n - 1] || F.obj[1];
  return court ? t.replace('au moins ', '') : t;
}
/* Où l'Europe s'est arrêtée, pour un bilan. */
function finEuro(){
  const e = S.euro; if (!e || !e.engage) return '';
  if (e.gagnee) return '🏆 gagnée';
  const t = Math.max(-1, ...(e.hist || []).map(h => h.t)), r = t >= 0 && rondeDe(t);
  return r ? r.en : euroFmt().en;
}
/* Les clubs d'Europe de l'époque, sans ceux de ton championnat, du plus fort au moins fort. */
function clubsEuro(){
  const dk = dkEuro(), moi = monPays().nat;
  return (typeof EU_CLUBS !== 'undefined' ? EU_CLUBS : []).filter(c => (c.s[dk] || 0) >= 2 && c.nat !== moi && c.n !== S.club.nom)
    .sort((a, b) => (b.s[dk] || 0) - (a.s[dk] || 0)).map(c => fiableEuro(c, dk));
}
/* LES PETITS D'EUROPE : les champions des pays qu'on ne joue pas ailleurs dans le jeu. Il en
   faut pour remplir un tableau de trente-deux et un classement de trente-six. */
const PETITS_EURO = {
  ko:[["Jeunesse Esch", 'LU', 47], ["Linfield", 'NI', 49], ["Shamrock Rovers", 'IE', 49], ["Sliema Wanderers", 'MT', 46], ["KR Reykjavik", 'IS', 47], ["HJK Helsinki", 'FI', 50],
    ["Omonia Nicosie", 'CY', 49], ["Lyn Oslo", 'NO', 50], ["17 Nëntori Tirana", 'AL', 50], ["Esbjerg", 'DK', 53], ["FC Zurich", 'CH', 56], ["Olympiakos", 'GR', 56], ["Malmö FF", 'SE', 57],
    ["Rapid Vienne", 'AT', 58], ["Dynamo Berlin", 'DD', 58], ["CSKA Sofia", 'BG', 59], ["Górnik Zabrze", 'PL', 59], ["Ferencváros", 'HU', 60], ["Dukla Prague", 'CS', 60]],
  ligue:[["Shakhtar Donetsk", 'UA', 60], ["Slavia Prague", 'CZ', 59], ["Sparta Prague", 'CZ', 59], ["RB Salzbourg", 'AT', 59], ["Étoile Rouge de Belgrade", 'RS', 58], ["Union Saint-Gilloise", 'BE', 60],
    ["Olympiakos", 'GR', 60], ["Dinamo Zagreb", 'HR', 58], ["FC Copenhague", 'DK', 58], ["Bodø/Glimt", 'NO', 58], ["Young Boys Berne", 'CH', 56], ["Ferencváros", 'HU', 56], ["Slovan Bratislava", 'SK', 54], ["Qarabag", 'AZ', 57], ["Malmö FF", 'SE', 55]] };
/* `n` clubs, sans ceux de `sauf` : les grands de l'époque, complétés par des petits. */
function champLarge(n, gros, sauf){
  const l = clubsEuro().filter(c => !sauf.includes(c.nom)), A = l.slice(0, 10).concat(shuffle(l.slice(10))).slice(0, gros), noms = l.map(c => c.nom);
  const B = shuffle(PETITS_EURO[euroFmt().id === 'ko' ? 'ko' : 'ligue'].filter(x => !noms.includes(x[0]) && !sauf.includes(x[0]))).map(([nom, pays, force]) => ({ nom, pays, force, euro:true }));
  return A.concat(B, l.filter(c => !A.includes(c))).slice(0, n);
}
/* DES JOUEURS AVEC UN NOM, même hors du championnat : leurs buteurs et leurs hommes forts.
   Fabriqués au premier regard, gardés la saison. */
function effectifHors(nom, force){
  if (!S.horsLigue || S.horsLigue.an !== S.annee) S.horsLigue = { an:S.annee, l:{} };
  const l = S.horsLigue.l;
  if (!l[nom]) l[nom] = { nom, sq: creerEffectifAdverse(force, nomsPris()) };
  return l[nom];
}
function equipeAdv(nom){
  return toutesLesEquipes().find(x => x.nom === nom) || (S.horsLigue && S.horsLigue.an === S.annee && S.horsLigue.l[nom]) || null;
}
/* ---------------- le groupe (1994 à 2023) ---------------- */
function tirerGroupe(){
  const t = clubsEuro(), pris = [];
  /* Un gros, et deux parmi les moins forts ; trois pays différents quand c'est possible. Mesuré :
     avec un de chaque tiers, un club de haut de tableau ne passait plus que 44 % du temps, contre
     55 % avec l'ancien compte de huit points. */
  [[0, .4], [.6, 1], [.6, 1]].forEach(([a, b]) => {
    const pot = t.slice(Math.floor(t.length * a), Math.ceil(t.length * b)).filter(c => !pris.includes(c));
    const loin = pot.filter(c => !pris.some(p => p.pays === c.pays));
    const c = pick(loin.length ? loin : pot.length ? pot : t.filter(x => !pris.includes(x)));
    if (c) pris.push(c);
  });
  return shuffle(pris);
}
function euroGroupe(){
  const e = S.euro; if (!e || !e.engage || euroFmt().id !== 'poule') return null;
  if (e.groupe) return e.groupe;
  const P = euroFmt().phase, h = (e.hist || []).filter(x => x.t < P);
  if (h.length >= P || S.journee > J_EURO[P - 1]) return null;      // une partie d'avant, poules finies
  let l = tirerGroupe(); if (l.length < 3) return null;
  /* Une partie commencée avant les groupes garde les adversaires déjà joués, et celui qui
     est annoncé cette semaine. */
  if (h.length || J_EURO.includes(S.journee)){
    const tous = clubsEuro(), vus = h.filter(x => x.t < 3).map(x => x.adv);
    const a = S.advMer && S.advMer.cle === `${S.annee}/${S.journee}/${S.club.nom}` && S.advMer.a.euro ? S.advMer.a.nom : null;
    if (a && vus.length < 3) vus.push(a);
    const deb = [...new Set(vus)].map(n => tous.find(c => c.nom === n)).filter(Boolean);
    l = deb.concat(l.filter(c => !deb.some(d => d.nom === c.nom))).slice(0, 3);
  }
  const z = { pts:0, j:0, bp:0, bc:0 };
  e.groupe = { adv: l.map(c => ({ ...c, ...z })), nous:{ ...z } };
  e.pts = 0;
  h.forEach(x => jouerJourneeGroupe(x.t, x.bn, x.be));
  return e.groupe;
}
/* Un score entre deux clubs qu'on ne regarde pas jouer. */
const scoreEcart = d => [poisson(tameXG(1.35 * Math.exp(d / 19))), poisson(tameXG(1.35 * Math.exp(-d / 19)))];
function noterGroupe(a, b, x, y){
  a.j++; b.j++; a.bp += x; a.bc += y; b.bp += y; b.bc += x;
  if (x > y) a.pts += 3; else if (x < y) b.pts += 3; else { a.pts++; b.pts++; }
}
/* Ton match, et celui des deux autres le même soir. */
function jouerJourneeGroupe(t, bn, be){
  const g = S.euro.groupe, a = g.adv[t % 3], r = g.adv.filter(x => x !== a), [c, d] = t < 3 ? r : r.slice().reverse();
  noterGroupe(g.nous, a, bn, be);
  noterGroupe(c, d, ...scoreEcart(c.force - d.force + 2.4));
  S.euro.pts = g.nous.pts;
}
const trierPoule = (nous, l) => [{ nom:S.club.nom, nous:true, ...nous }, ...l]
  .sort((a, b) => b.pts - a.pts || (b.bp - b.bc) - (a.bp - a.bc) || b.bp - a.bp || (b.nous ? 1 : 0) - (a.nous ? 1 : 0));
/* ---------------- le classement unique (depuis 2024) ----------------
   Trente-six clubs, un seul tableau. On en joue huit, deux de chaque chapeau, quatre chez soi et
   quatre dehors ; les autres se jouent entre eux le même soir. Les huit premiers vont en
   huitièmes, du 9ᵉ au 24ᵉ on passe par un barrage, les autres s'arrêtent là. */
function euroLigue(){
  const e = S.euro; if (!e || !e.engage || euroFmt().id !== 'ligue') return null;
  if (e.ligue) return e.ligue;
  if ((e.hist || []).length || S.journee > euroFmt().j[0]) return null;
  const z = { pts:0, j:0, bp:0, bc:0 }, l = champLarge(35, 24, []).map(c => ({ ...c, ...z })); if (l.length < 35) return null;
  const tri = l.concat({ nom:S.club.nom, nous:true, force:S.club.force }).sort((a, b) => b.force - a.force), chez = [], dehors = [];
  for (let k = 0; k < 4; k++){ const [a, b] = shuffle(tri.slice(k * 9, k * 9 + 9).filter(c => !c.nous)); chez.push(a.nom); dehors.push(b.nom); }
  const A = shuffle(chez), B = shuffle(dehors), d0 = Math.random() < .5;
  e.ligue = { l, nous:{ ...z }, adv: [...Array(8).keys()].map(i => { const dom = i % 2 === 0 === d0; return { nom:(dom ? A : B).pop(), dom }; }) };
  return e.ligue;
}
function jouerJourneeLigue(t, bn, be){
  const g = S.euro.ligue, a = g.l.find(c => c.nom === g.adv[t].nom), r = shuffle(g.l.filter(c => c !== a));
  noterGroupe(g.nous, a, bn, be);
  while (r.length > 1){ const c = r.pop(), d = r.pop(); noterGroupe(c, d, ...scoreEcart(c.force - d.force + 2.4)); }
  S.euro.pts = g.nous.pts;
}
/* Le classement est fini : les huit premiers attendent, les seize suivants se croisent (le 9ᵉ
   reçoit le 24ᵉ). Si tu es dans les huit, ton adversaire sort de ces barrages. */
function finirLigue(){
  const e = S.euro, c = trierPoule(e.ligue.nous, e.ligue.l), x = k => c[k].nous ? moiTab() : { nom:c[k].nom, force:c[k].force, pays:c[k].pays, euro:true };
  const huit = [...Array(8).keys()].map(x), bar = huit.map((_, k) => [x(8 + k), x(23 - k)]);
  e.huit = huit; e.direct = huit.some(k => k.nous);
  e.tab = e.direct ? { t:9, club:S.club.nom, paires: bar.map((p, k) => [huit[7 - k], jouerPaire(p).g]) } : { t:8, club:S.club.nom, paires:bar };
}
/* ---------------- les deux, à l'écran ---------------- */
function classementGroupe(){
  const g = euroGroupe() || euroLigue(); return g ? trierPoule(g.nous, g.adv[0].force ? g.adv : g.l) : [];
}
const rangGroupe = () => classementGroupe().findIndex(x => x.nous) + 1;
/* Contre qui et où, pour une journée de poule ou de classement. */
function advPhase(t){
  const g = euroGroupe(), l = g ? null : euroLigue(), c = g ? g.adv[t % 3] : l && l.l.find(x => x.nom === l.adv[t].nom);
  return c ? { dom: g ? t % 2 === 0 : l.adv[t].dom, adv:{ nom:c.nom, force:c.force, pays:c.pays, euro:true } } : null;
}
function groupeHTML(advNom){
  const l = classementGroupe(); if (!l.length) return '';
  const grand = l.length > 4, moi = l.findIndex(x => x.nous);
  const rang = (x, i) => `<div${x.nous ? ' class="nous"' : x.nom === advNom ? ' class="eux"' : ''}><span class="m">${i + 1}</span><span>${esc(x.nom)}${x.pays ? ` <i>${esc(NOM_PAYS_EU[x.pays] || '')}</i>` : ''}</span>
      <span class="tag"><b>${x.pts} pt${x.pts > 1 ? 's' : ''}</b> · ${x.j} j · ${x.bp - x.bc > 0 ? '+' : ''}${x.bp - x.bc}</span></div>`;
  const saut = t => `<div class="saut">${t}</div>`;
  if (!grand) return `<div class="rank mini poule">${l.map((x, i) => (i === 2 ? saut('les deux premiers vont en quarts') : '') + rang(x, i)).join('')}</div>`;
  /* Trente-six lignes ne se lisent pas : toi et tes voisins, l'adversaire du soir, et les deux
     places qui comptent, la 8ᵉ et la 24ᵉ. */
  const vus = l.map((x, i) => i).filter(i => Math.abs(i - moi) <= 2 || i === 7 || i === 23 || l[i].nom === advNom);
  return `<div class="rank mini poule">${vus.map((i, k) => (k && vus[k - 1] !== i - 1 && ![7, 23].includes(vus[k - 1]) || !k && i ? saut('…') : '') + rang(l[i], i)
    + (i === 7 ? saut('les huit premiers vont en huitièmes') : i === 23 ? saut("jusqu'au 24ᵉ, un barrage") : '')).join('')}</div>`;
}
/* Tant que ça dure, le tableau est à un doigt sur l'écran de la semaine. */
function groupePuce(){
  const F = euroFmt(); if (!F.phase || !S.euro || !S.euro.engage || !S.euro.vivant || S.journee > F.j[F.phase - 1]) return null;
  const g = euroGroupe() || euroLigue(); if (!g) return null;
  return { ico:'⭐', et: g.nous.j ? rangOrd(rangGroupe()) : '', mot:'Europe', nom: F.id === 'poule' ? "Le groupe d'Europe" : "Le classement d'Europe", html: groupeHTML() };
}
/* Sous le score d'un soir d'Europe : où on en est, les autres matchs compris. */
function groupeSoirHTML(m){
  return m.mer && m.mer.c === 'euro' && m.mer.t < euroFmt().phase && S.euro && (S.euro.groupe || S.euro.ligue) ? groupeHTML(m.adv.nom) : '';
}
const vautEuro = a => a.force >= 72 ? "un géant d'Europe" : a.force >= 68 ? "un grand d'Europe" : a.force >= 60 ? "un habitué de l'Europe" : "un petit d'Europe";
const AIDE_FMT = { ko:"⭐ À cette époque, pas de poules : trente-deux clubs, et chaque tour se joue en deux matchs, l'aller puis le retour. On additionne les deux scores. La finale se joue en un match.",
  poule:"⭐ Quatre clubs par groupe, chacun joué à l'aller puis au retour. Les deux premiers vont en quarts ; à égalité de points, c'est la différence de buts.",
  ligue:"⭐ Un seul classement de trente-six clubs. Tu en joues huit, quatre chez toi et quatre dehors. Les huit premiers vont en huitièmes, du 9ᵉ au 24ᵉ il y a un barrage, les autres sortent. Bien finir, c'est aussi recevoir au tour suivant." };
const aideEurope = () => ({ t:"L'Europe et la coupe", l:[AIDE_FMT[euroFmt().id],
  ...(euroFmt().id === 'ko' && S.annee >= 1967 ? ["À égalité sur les deux matchs, on compte les buts marqués chez l'autre ; s'ils sont pareils aussi, c'est la prolongation ou les tirs au but."] : []),
  "🏅 La coupe : trente-deux clubs au départ, un seul match par tour. Le tirage est connu dès qu'on passe. La puce montre ton parcours, le prochain match et les clubs encore en course.",
  "Les deux tableaux sont aussi sous le score, les soirs où l'on joue. Une finale se joue sur terrain neutre.", "Une semaine à deux matchs, l'adversaire de mercredi a sa fiche en bas de l'écran, à côté de celle de samedi."] });
/* ---------------- l'adversaire du mercredi ---------------- */
/* On l'a déjà croisé cette saison : ce qui s'est passé la première fois. */
function dejaJoue(nom){
  const x = ((S.euro || {}).hist || []).filter(h => h.adv === nom).pop(); if (!x) return '';
  return `${euroFmt().id === 'ligue' ? 'En phase de ligue' : "À l'aller"} : ${x.bn}–${x.be} ${x.bn > x.be ? 'pour vous' : x.bn < x.be ? 'pour eux' : ''}`.trim() + '.';
}
function voletMer(extra){
  const info = matchAnnexe(S.journee); if (!info) return null;
  if (S.mode !== 'coach' && S.selec && S.selec.dedans && J_SELEC.includes(S.journee)) return null;
  const a = { ...advMer(info), dom:info.dom };
  return { id:'mer', ico: info.c === 'euro' ? '⭐' : '🏅', nom: nomCourt(a.nom), html: () => ficheAdvHTML(a, extra ? extra(a) : '', info) };
}
