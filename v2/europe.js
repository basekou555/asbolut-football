/* ================== L'EUROPE : UN VRAI GROUPE, DE VRAIS ADVERSAIRES ==================
   (le propriétaire, 01/01/2027 : « quand c'est l'Europe, j'ai pas les infos de l'équipe d'en
   face… le classement, quand c'est les poules, le nombre de points que j'ai, le nombre de
   points que les autres équipes ont »). L'adversaire était tiré au hasard à chaque journée :
   il n'y avait donc pas de groupe, et il fallait huit points pour passer. Il y en a un
   maintenant : quatre clubs, chacun joué à l'aller puis au retour, et l'autre match du
   groupe se joue le même soir. Les deux premiers vont en quarts. Commun aux deux modes. */
const NOM_PAYS_EU = { FR:"France", ES:"Espagne", DE:"Allemagne", IT:"Italie", EN:"Angleterre", NL:"Pays-Bas", PT:"Portugal", SC:"Écosse",
  BE:"Belgique", UA:"Ukraine", RS:"Serbie", RO:"Roumanie", TR:"Turquie" };
const dkEuro = () => typeof decadeKey === 'function' ? decadeKey(S.annee) : '10';
const fiableEuro = (c, dk) => ({ nom:c.n, pays:c.nat, force: Math.round(clamp(52 + (c.s[dk] || 2) * PENTE_EURO, 46, 80)), euro:true });
/* Les clubs d'Europe de l'époque, sans ceux de ton championnat, du plus fort au moins fort. */
function clubsEuro(){
  const dk = dkEuro(), moi = monPays().nat;
  return (typeof EU_CLUBS !== 'undefined' ? EU_CLUBS : []).filter(c => (c.s[dk] || 0) >= 2 && c.nat !== moi && c.n !== S.club.nom)
    .sort((a, b) => (b.s[dk] || 0) - (a.s[dk] || 0)).map(c => fiableEuro(c, dk));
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
/* ---------------- le groupe ---------------- */
const J_GROUPE = 6;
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
  const e = S.euro; if (!e || !e.engage) return null;
  if (e.groupe) return e.groupe;
  const h = (e.hist || []).filter(x => x.t < J_GROUPE);
  if (h.length >= J_GROUPE || S.journee > J_EURO[J_GROUPE - 1]) return null;      // une partie d'avant, poules finies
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
function noterGroupe(a, b, x, y){
  a.j++; b.j++; a.bp += x; a.bc += y; b.bp += y; b.bc += x;
  if (x > y) a.pts += 3; else if (x < y) b.pts += 3; else { a.pts++; b.pts++; }
}
/* Ton match, et celui des deux autres le même soir. */
function jouerJourneeGroupe(t, bn, be){
  const g = S.euro.groupe, a = g.adv[t % 3], r = g.adv.filter(x => x !== a), [c, d] = t < 3 ? r : r.slice().reverse();
  noterGroupe(g.nous, a, bn, be);
  const e = c.force - d.force + 2.4;
  noterGroupe(c, d, poisson(tameXG(1.35 * Math.exp(e / 19))), poisson(tameXG(1.35 * Math.exp(-e / 19))));
  S.euro.pts = g.nous.pts;
}
function classementGroupe(){
  const g = euroGroupe(); if (!g) return [];
  return [{ nom:S.club.nom, nous:true, ...g.nous }, ...g.adv]
    .sort((a, b) => b.pts - a.pts || (b.bp - b.bc) - (a.bp - a.bc) || b.bp - a.bp || (b.nous ? 1 : 0) - (a.nous ? 1 : 0));
}
const rangGroupe = () => classementGroupe().findIndex(x => x.nous) + 1;
function groupeHTML(advNom){
  const l = classementGroupe(); if (!l.length) return '';
  return `<div class="rank mini poule">${l.map((x, i) => `${i === 2 ? '<div class="saut">les deux premiers vont en quarts</div>' : ''}<div${
    x.nous ? ' class="nous"' : x.nom === advNom ? ' class="eux"' : ''}><span class="m">${i + 1}</span><span>${esc(x.nom)}${x.pays ? ` <i>${esc(NOM_PAYS_EU[x.pays] || '')}</i>` : ''}</span>
      <span class="tag"><b>${x.pts} pt${x.pts > 1 ? 's' : ''}</b> · ${x.j} j · ${x.bp - x.bc > 0 ? '+' : ''}${x.bp - x.bc}</span></div>`).join('')}</div>`;
}
/* Tant que les poules durent, le tableau est à un doigt sur l'écran de la semaine. */
function groupePuce(){
  if (!S.euro || !S.euro.engage || !S.euro.vivant || S.journee > J_EURO[J_GROUPE - 1]) return null;
  const g = euroGroupe(); if (!g) return null;
  return { ico:'⭐', et: g.nous.j ? rangOrd(rangGroupe()) : '', mot:'Europe', nom:"Le groupe d'Europe", html: groupeHTML() };
}
/* Sous le score d'un soir d'Europe : où en est le groupe, l'autre match compris. */
function groupeSoirHTML(m){
  return m.mer && m.mer.c === 'euro' && m.mer.t < J_GROUPE && S.euro && S.euro.groupe ? groupeHTML(m.adv.nom) : '';
}
const vautEuro = a => a.force >= 72 ? "un géant d'Europe" : a.force >= 68 ? "un grand d'Europe" : "un habitué de l'Europe";
const aideEurope = () => ({ t:"L'Europe et la coupe", l:["⭐ Quatre clubs par groupe, chacun joué à l'aller puis au retour. Les deux premiers vont en quarts ; à égalité de points, c'est la différence de buts.",
  "🏅 La coupe : trente-deux clubs au départ, un seul match par tour. Le tirage est connu dès qu'on passe. La puce montre ton parcours, le prochain match et les clubs encore en course.",
  "Les deux tableaux sont aussi sous le score, les soirs où l'on joue. Une finale se joue sur terrain neutre.", "Une semaine à deux matchs, l'adversaire de mercredi a sa fiche en bas de l'écran, à côté de celle de samedi."] });
/* ---------------- l'adversaire du mercredi ---------------- */
/* Aller et retour contre le même club : ce qui s'est passé la première fois. */
function dejaJoue(nom){
  const x = ((S.euro || {}).hist || []).find(h => h.adv === nom && h.t < J_GROUPE);
  return x ? `À l'aller : ${x.bn}–${x.be} ${x.bn > x.be ? 'pour vous' : x.bn < x.be ? 'pour eux' : ''}`.trim() + '.' : '';
}
function voletMer(extra){
  const info = matchAnnexe(S.journee); if (!info) return null;
  if (S.mode !== 'coach' && S.selec && S.selec.dedans && J_SELEC.includes(S.journee)) return null;
  const a = { ...advMer(info), dom:info.dom };
  return { id:'mer', ico: info.c === 'euro' ? '⭐' : '🏅', nom: nomCourt(a.nom), html: () => ficheAdvHTML(a, extra ? extra(a) : '', info) };
}
