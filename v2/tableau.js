/* ================== LES TOURS À ÉLIMINATION DIRECTE : LA COUPE, ET L'EUROPE APRÈS LES POULES ==================
   (le propriétaire, 01/01/2027 : « pour la coupe, il faut un équivalent, même si c'est pas des
   poules, faut les infos et tout »). L'adversaire de coupe était tiré la semaine du match : il
   n'y avait donc rien à montrer. Il y a maintenant un vrai tirage : trente-deux clubs, les autres
   matchs se jouent le même soir, et le tour suivant est connu dès qu'on passe. Les quarts
   d'Europe marchent pareil, à huit. Rien n'est caché : un club sorti ne revient pas. Commun aux
   deux modes. `S.coupe.tab` et `S.euro.tab` : { t, paires:[[qui reçoit, qui se déplace]], surprise }. */
const J_TAB = { coupe: J_COUPE, euro: J_EURO }, T_TAB = { coupe:0, euro:J_GROUPE };
const NOM_TOUR = { coupe:["les seizièmes", "les huitièmes", "les quarts", "les demi-finales", "la finale"],
  euro:{ 6:"les quarts", 7:"les demi-finales", 8:"la finale" } };
const avantageTerrain = adv => adv.neutre ? 0 : adv.dom ? 2.4 : -2.4;   // une finale se joue sur terrain neutre
/* Le tour qu'on a devant soi, ou null si on n'y est plus. */
function tourTab(c){
  const e = S[c]; if (!e || !e.vivant) return null;
  if (c === 'coupe') return e.tour < J_COUPE.length ? e.tour : null;
  if (!e.engage) return null;
  const t = Math.max(-1, ...(e.hist || []).map(h => h.t)) + 1;
  return t >= J_GROUPE && t < J_EURO.length ? t : null;
}
/* Les clubs encore en course au tour `t`, toi compris. Au départ, les deux divisions et des clubs
   plus petits ; pour une partie prise en route, ceux qui ont le plus de chances d'y être. */
function champCoupe(n, sauf){
  const d1 = (S.division || 1) === 1 ? S.ligue.equipes : S.ligue.autre || [], d2 = (S.division || 1) === 1 ? S.ligue.autre || [] : S.ligue.equipes;
  const libre = (l, div) => l.filter(e => e.nom !== S.club.nom && !sauf.includes(e.nom)).map(e => ({ nom:e.nom, force:Math.round(e.force), div }));
  const A = shuffle(libre(d1, 1)), B = shuffle(libre(d2, 2)), pris = new Set([...d1, ...d2].map(e => e.nom).concat(sauf));
  const bas = Math.min(...d1.concat(d2).map(e => e.force));
  const C = shuffle(poolPays(S.pays, dkEuro()).petits.map(x => x.nom).filter(x => !pris.has(x)))
    .map(nom => ({ nom, force: Math.round(clamp(bas + rnd(-3, 5), 40, 62)), div:3 }));
  // plus on avance, moins il reste de petits
  const part = n >= 32 ? [.52, .26] : n >= 16 ? [.66, .24] : n >= 8 ? [.8, .15] : [1, 0], k = n - 1;
  if (n < 16) A.sort((a, b) => b.force + rnd(-9, 9) - a.force - rnd(-9, 9));
  const l = A.splice(0, Math.round(k * part[0])).concat(B.splice(0, Math.round(k * part[1])));
  const reste = C.concat(B, A);
  while (l.length < k && reste.length) l.push(reste.shift());
  return l;
}
function champEuro(n, sauf){
  const l = clubsEuro().filter(c => !sauf.includes(c.nom)), g = S.euro.groupe;
  // l'autre qualifié de ton groupe y est aussi
  const ami = g && classementGroupe().slice(0, 2).find(x => !x.nous), deb = ami && !sauf.includes(ami.nom) ? l.filter(c => c.nom === ami.nom) : [];
  const gros = l.filter(c => !deb.includes(c) && !(g && g.adv.some(a => a.nom === c.nom)));
  return deb.concat(shuffle(gros.slice(0, 12))).slice(0, n - 1);
}
const moiTab = () => ({ nom:S.club.nom, nous:true });
const forceTab = x => { if (x.nous) return S.club.force; const e = toutesLesEquipes().find(e => e.nom === x.nom); return e ? Math.round(e.force) : x.force; };
function tirerPaires(c, l, t, force){
  let moi = moiTab(), eux = null;
  if (force) eux = l.find(x => x.nom === force);
  /* Les deux premiers tours opposent un club de l'élite à plus petit que lui, tant qu'il en reste. */
  if (!eux && c === 'coupe' && t <= 1){
    const petits = l.filter(x => x.div > ((S.division || 1) === 1 ? 1 : 2));
    if (petits.length && Math.random() < (t ? .7 : 1)) eux = pick(petits);
  }
  // en quarts d'Europe, on ne retrouve pas un club de son groupe
  if (!eux && c === 'euro' && t === J_GROUPE && S.euro.groupe){
    const loin = l.filter(x => !S.euro.groupe.adv.some(a => a.nom === x.nom)); if (loin.length) eux = pick(loin);
  }
  eux = eux || pick(l);
  const reste = shuffle(l.filter(x => x !== eux)), p = [force || Math.random() < .5 ? [moi, eux] : [eux, moi]];
  while (reste.length > 1) p.push([reste.pop(), reste.pop()]);
  return p;
}
function tableau(c){
  const t = tourTab(c); if (t == null) return null;
  const e = S[c];
  if (e.tab && e.tab.t === t && e.tab.club === S.club.nom && e.tab.paires.some(p => p.some(x => x.nous))) return e.tab;
  const sauf = (e.hist || []).filter(h => h.t >= T_TAB[c]).map(h => h.adv), n = (c === 'coupe' ? 32 : 8) >> (t - T_TAB[c]);
  let l = c === 'coupe' ? champCoupe(n, sauf) : champEuro(n, sauf);
  /* Une partie prise la semaine du match garde l'adversaire déjà annoncé. */
  const a = S.advMer, ann = a && a.cle === `${S.annee}/${S.journee}/${S.club.nom}` && J_TAB[c][t] === S.journee && !!a.a.euro === (c === 'euro') ? a.a : null;
  if (ann && !l.some(x => x.nom === ann.nom)) l[l.length - 1] = { nom:ann.nom, force:ann.force, div: ann.petit ? 3 : S.division || 1, ...(ann.euro ? { pays:ann.pays, euro:true } : {}) };
  if (!l.length) return null;
  e.tab = { t, club:S.club.nom, paires: tirerPaires(c, l, t, ann && ann.nom) };
  return e.tab;
}
const maPaire = tab => tab.paires.find(p => p.some(x => x.nous));
/* Le match de ce tour, pour `matchAnnexe()` et `advMer()` : contre qui, et où. */
function affTab(c, t){
  const tab = tableau(c); if (!tab || tab.t !== t) return null;
  const p = maPaire(tab), a = p.find(x => !x.nous);
  return { dom: !!p[0].nous, adv: { nom:a.nom, force:forceTab(a), ...(a.euro ? { pays:a.pays, euro:true } : { div:a.div, petit: a.div > (S.division || 1) }) } };
}
/* Tu passes : les autres matchs du tour se jouent, et on tire le suivant. */
function avancerTab(c){
  const e = S[c], tab = e.tab; if (!tab) return;
  let sur = null;
  const l = tab.paires.filter(p => !p.some(x => x.nous)).map(([a, b]) => {
    // un peu plus que l'écart : sans ça, les derniers tours étaient plus faciles qu'avant le tirage (mesuré)
    const d = (forceTab(a) - forceTab(b)) * 1.5 + 2.4, x = poisson(tameXG(1.35 * Math.exp(d / 19))), y = poisson(tameXG(1.35 * Math.exp(-d / 19)));
    const g = x > y || x === y && Math.random() < .5 + d * .006 ? a : b, p = g === a ? b : a, ec = forceTab(p) - forceTab(g);
    if (ec >= 8 && (!sur || ec > sur.ec)) sur = { ec, t:`${nomCourt(g.nom)} a sorti ${nomCourt(p.nom)}` };
    return g;
  });
  const t = tab.t + 1;
  e.tab = l.length && t < J_TAB[c].length ? { t, club:S.club.nom, paires: tirerPaires(c, l, t), surprise: sur ? sur.t : '' } : null;
}
/* ---------------- à l'écran ---------------- */
// d'où sort un club : sa place dans ton championnat, sa division, ou son pays
function motTab(x){
  if (x.euro) return NOM_PAYS_EU[x.pays] || '';
  const i = classementTrie().findIndex(e => e.nom === x.nom);
  return i >= 0 ? (S.journee ? rangOrd(i + 1) : '') : x.div === 3 ? 'petit club' : abrDivision(x.div);
}
function tableauHTML(c){
  const tab = tableau(c); if (!tab) return '';
  const nom = x => x.nous ? `<b>${esc(nomCourt(S.club.nom))}</b>` : esc(nomCourt(x.nom));
  const ligne = p => { const moi = p.some(x => x.nous), m = p.map(x => x.nous ? '' : motTab(x));
    return `<div${moi ? ' class="nous"' : ''}><span>${nom(p[0])} – ${nom(p[1])}</span><span class="tag">${esc(moi ? m.join('') : m.every(Boolean) ? [...new Set(m)].join(' – ') : m.filter(Boolean)[0] || '')}</span></div>`; };
  const moi = maPaire(tab), autres = tab.paires.filter(p => p !== moi), dans = J_TAB[c][tab.t] - S.journee;
  const quand = dans <= 0 ? (S.ecran === (S.mode === 'coach' ? 'csemaine' : 'semaine') ? 'mercredi' : '') : dans === 1 ? 'la semaine prochaine' : `dans ${dans} semaines`;
  const faits = (S[c].hist || []).filter(h => h.t >= T_TAB[c]).map(h => `<div><span>${esc(maj1(c === 'coupe' ? TOURS_COUPE[h.t] : TOURS_EURO[h.t]))}, contre ${esc(nomCourt(h.adv))}</span><span class="tag"><b>${h.bn}–${h.be}</b>${h.tab ? ' tirs au but' : ''}</span></div>`);
  return `<div class="rank mini tabl">${faits.join('')}<div class="saut">${esc(maj1(NOM_TOUR[c][tab.t]))}${quand ? `, ${quand}` : ''}</div>${ligne(moi)}${
    autres.length > 7 ? `<div class="saut">et ${autres.length} autres matchs</div>` : autres.map(ligne).join('')}</div>${tab.surprise ? `<p class="sub" style="margin:0 0 6px">⚡ ${esc(tab.surprise)}.</p>` : ''}`;
}
const COURT_TOUR = { coupe:['16ᵉˢ', '8ᵉˢ', 'quarts', 'demies', 'finale'], euro:{ 6:'quarts', 7:'demies', 8:'finale' } };
/* À un doigt sur l'écran de la semaine, tant qu'on y est. En août, la coupe est encore loin. */
function coupePuce(c){
  const t = tourTab(c); if (t == null || c === 'coupe' && !t && J_COUPE[0] - S.journee > 4) return null;
  return { ico: c === 'coupe' ? '🏅' : '⭐', et: COURT_TOUR[c][t], mot: c === 'coupe' ? 'Coupe' : 'Europe', nom: c === 'coupe' ? 'La coupe' : "L'Europe", html: tableauHTML(c) };
}
const pucesCoupes = () => [groupePuce() || coupePuce('euro'), coupePuce('coupe')];
/* Sous le score, un soir où l'on passe : qui reste, et le prochain. */
function tableauSoirHTML(m){
  const c = m.mer && m.mer.c; if (!c) return '';
  return groupeSoirHTML(m) + (m.res === 'V' && m.mer.t >= T_TAB[c] || c === 'euro' && m.mer.t === J_GROUPE - 1 && S.euro.vivant ? tableauHTML(c) : '');
}
