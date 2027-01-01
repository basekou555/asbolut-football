/* ================== LES TOURS À ÉLIMINATION DIRECTE : LA COUPE, ET L'EUROPE ==================
   (le propriétaire, 01/01/2027 : « pour la coupe, il faut un équivalent, même si c'est pas des
   poules, faut les infos et tout »). L'adversaire de coupe était tiré la semaine du match : il
   n'y avait donc rien à montrer. Il y a maintenant un vrai tirage : trente-deux clubs, les autres
   matchs se jouent le même soir, et le tour suivant est connu dès qu'on passe. Les tours
   d'Europe marchent pareil, au format de l'époque (europe.js). Rien n'est caché : un club sorti ne revient pas. Commun aux
   deux modes. `S.coupe.tab` et `S.euro.tab` : { t, paires:[[qui reçoit, qui se déplace]], surprise }. */
const RONDES_COUPE = [[32, "en seizièmes", "les seizièmes", "16ᵉˢ"], [16, "en huitièmes", "les huitièmes", "8ᵉˢ"], [8, "en quarts", "les quarts", "quarts"],
  [4, "en demi-finale", "les demi-finales", "demies"], [2, "en finale", "la finale", "finale"]].map(([n, ...x], t) => ronde(t, 1, n, ...x));
const rondesDe = c => c === 'coupe' ? RONDES_COUPE : euroFmt().rondes, joursDe = c => c === 'coupe' ? J_COUPE : euroFmt().j;
const rondeTab = tab => c => rondesDe(c).find(r => r.t === tab.t);
const avantageTerrain = adv => adv.neutre ? 0 : adv.dom ? 2.4 : arEnnemi(adv.nom) ? -2.4 - AR_STADE : -2.4;   // une finale se joue sur terrain neutre
/* Le tour qu'on a devant soi, ou null si on n'y est plus. */
function tourTab(c){
  const e = S[c]; if (!e || !e.vivant) return null;
  if (c === 'coupe') return e.tour < J_COUPE.length ? e.tour : null;
  if (!e.engage) return null;
  const F = euroFmt(), t = Math.max(-1, ...(e.hist || []).map(h => h.t)) + 1, r = rondeDe(e.direct && t === F.phase ? t + 1 : t);
  return r && t >= F.phase ? r.t : null;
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
  if (n >= 16) return champLarge(n - 1, n >= 32 ? 22 : 14, sauf);
  const l = clubsEuro().filter(c => !sauf.includes(c.nom)), g = S.euro.groupe;
  // l'autre qualifié de ton groupe y est aussi
  const ami = g && trierPoule(g.nous, g.adv).slice(0, 2).find(x => !x.nous), deb = ami && !sauf.includes(ami.nom) ? l.filter(c => c.nom === ami.nom) : [];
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
  if (!eux && c === 'euro' && t === euroFmt().phase && S.euro.groupe){
    const loin = l.filter(x => !S.euro.groupe.adv.some(a => a.nom === x.nom)); if (loin.length) eux = pick(loin);
  }
  /* Avant les poules, le premier tour d'Europe t'oppose plus souvent à un petit : mesuré, au hasard
     complet, un bon club n'atteignait les quarts qu'une fois sur trois, contre une sur deux en poules. */
  if (!eux && c === 'euro' && !t && Math.random() < .7){ const q = l.filter(x => x.force < 62); if (q.length) eux = pick(q); }
  eux = eux || pick(l);
  const reste = shuffle(l.filter(x => x !== eux)), p = [force || Math.random() < .5 ? [moi, eux] : [eux, moi]];
  while (reste.length > 1) p.push([reste.pop(), reste.pop()]);
  return p;
}
function tableau(c){
  const t = tourTab(c); if (t == null) return null;
  const e = S[c];
  if (e.tab && e.tab.t === t && e.tab.club === S.club.nom && e.tab.paires.some(p => p.some(x => x.nous))) return e.tab;
  const r0 = rondesDe(c)[0].t, sauf = (e.hist || []).filter(h => h.t >= r0).map(h => h.adv), n = Math.min(16, rondesDe(c).find(r => r.t === t).clubs) === 16 && t > 0 ? 16 : rondesDe(c).find(r => r.t === t).clubs;
  let l = c === 'coupe' ? champCoupe(n, sauf) : champEuro(n, sauf);
  /* Une partie prise la semaine du match garde l'adversaire déjà annoncé. */
  const a = S.advMer, ann = a && a.cle === `${S.annee}/${S.journee}/${S.club.nom}` && joursDe(c)[t] === S.journee && !!a.a.euro === (c === 'euro') ? a.a : null;
  if (ann && !l.some(x => x.nom === ann.nom)) l[l.length - 1] = { nom:ann.nom, force:ann.force, div: ann.petit ? 3 : S.division || 1, ...(ann.euro ? { pays:ann.pays, euro:true } : {}) };
  if (!l.length) return null;
  e.tab = { t, club:S.club.nom, paires: tirerPaires(c, l, t, ann && ann.nom) };
  return e.tab;
}
const maPaire = tab => tab.paires.find(p => p.some(x => x.nous));
/* Le match de ce tour, pour `matchAnnexe()` et `advMer()` : contre qui, et où. */
function affTab(c, t){
  const tab = tableau(c), r = tab && rondeTab(tab)(c); if (!r || t < r.t || t >= r.t + r.n) return null;
  const p = maPaire(tab), a = p.find(x => !x.nous);   // au retour, on change de terrain
  return { dom: !!p[t - r.t].nous, adv: { nom:a.nom, force:forceTab(a), ...(a.euro ? { pays:a.pays, euro:true } : { div:a.div, petit: a.div > (S.division || 1) }) } };
}
/* Un autre match du tour : qui passe, et si c'est une surprise. */
function jouerPaire([a, b]){
  // un peu plus que l'écart : sans ça, les derniers tours étaient plus faciles qu'avant le tirage (mesuré)
  const d = (forceTab(a) - forceTab(b)) * 1.5 + 2.4, [x, y] = scoreEcart(d);
  const g = x > y || x === y && Math.random() < .5 + d * .006 ? a : b, p = g === a ? b : a;
  return { g, p, ec: forceTab(p) - forceTab(g) };
}
/* Tu passes : les autres matchs du tour se jouent, et on tire le suivant. */
function avancerTab(c){
  const e = S[c], tab = e.tab; if (!tab) return;
  let sur = null;
  const l = tab.paires.map(p => { if (p.some(x => x.nous)) return moiTab();
    const r = jouerPaire(p); if (r.ec >= 8 && (!sur || r.ec > sur.ec)) sur = { ec:r.ec, t:`${nomCourt(r.g.nom)} a sorti ${nomCourt(r.p.nom)}` };
    return r.g;
  });
  const R = rondesDe(c), r = R[R.indexOf(rondeTab(tab)(c)) + 1];
  /* Après un barrage d'Europe, les huit premiers du classement entrent, et ils reçoivent. */
  const paires = r && e.huit && tab.t === euroFmt().phase && c === 'euro' ? l.map((x, k) => [e.huit[7 - k], x]) : null;
  e.tab = r && l.length > 1 ? { t:r.t, club:S.club.nom, paires: paires || tirerPaires(c, l.filter(x => !x.nous), r.t), surprise: sur ? sur.t : '' } : null;
}
/* ---------------- à l'écran ---------------- */
// d'où sort un club : sa place dans ton championnat, sa division, ou son pays
function motTab(x){
  if (x.euro) return NOM_PAYS_EU[x.pays] || '';
  const i = classementTrie().findIndex(e => e.nom === x.nom);
  return i >= 0 ? (S.journee ? rangOrd(i + 1) : '') : x.div === 3 ? 'petit club' : abrDivision(x.div);
}
/* `soir` : sous le score, on ne montre que ton match ; le reste est dans la puce. */
function tableauHTML(c, soir){
  const tab = tableau(c); if (!tab) return '';
  const nom = x => x.nous ? `<b>${esc(nomCourt(S.club.nom))}</b>` : esc(nomCourt(x.nom));
  const ligne = p => { const moi = p.some(x => x.nous), m = p.map(x => x.nous ? '' : motTab(x));
    return `<div${moi ? ' class="nous"' : ''}><span>${nom(p[0])} – ${nom(p[1])}</span><span class="tag">${esc(moi ? m.join('') : m.every(Boolean) ? [...new Set(m)].join(' – ') : m.filter(Boolean)[0] || '')}</span></div>`; };
  const r = rondeTab(tab)(c), al = r.n > 1 && (S[c].hist || []).find(h => h.t === r.t);
  const moi = maPaire(tab), autres = tab.paires.filter(p => p !== moi), dans = joursDe(c)[al ? r.t + 1 : r.t] - S.journee;
  const quand = dans <= 0 ? (S.ecran === (S.mode === 'coach' ? 'csemaine' : 'semaine') ? 'mercredi' : '') : dans === 1 ? 'la semaine prochaine' : `dans ${dans} semaines`;
  /* Les tours passés, une ligne chacun : les deux scores quand il y a eu un retour. */
  const fl = (nom, b) => `<div><span>${esc(nom)}</span><span class="tag"><b>${esc(b)}</b></span></div>`, rg = c === 'euro' && classementGroupe().findIndex(x => x.nous) + 1;
  const faits = (rg ? fl(euroFmt().id === 'poule' ? 'Le groupe' : 'Le classement', rangOrd(rg)) : '') + rondesDe(c).filter(x => x.t < r.t).map(x => { const h = (S[c].hist || []).filter(h => h.t >= x.t && h.t < x.t + x.n);
    return h.length ? fl(`${maj1(x.en)}, contre ${nomCourt(h[0].adv)}`, h.map(h => `${h.bn}–${h.be}`).join(' puis ') + (h.some(h => h.tab) ? ' t.a.b.' : '')) : ''; }).join('');
  return `<div class="rank mini tabl">${faits}<div class="saut">${esc(maj1(r.nom))}${r.n > 1 ? al ? ', retour' : ', aller' : ''}${quand ? `, ${quand}` : ''}</div>${ligne(moi)}${al ? fl("À l'aller", `${al.bn}–${al.be}${al.bn > al.be ? ' pour vous' : al.bn < al.be ? ' pour eux' : ''}`) : ''}${
    autres.length > (soir ? 1 : 7) ? `<div class="saut">et ${autres.length} autres ${r.n > 1 ? 'duels' : 'matchs'}</div>` : autres.map(ligne).join('')}</div>${tab.surprise ? `<p class="sub" style="margin:0 0 6px">⚡ ${esc(tab.surprise)}.</p>` : ''}`;
}
/* À un doigt sur l'écran de la semaine, tant qu'on y est. En août, la coupe est encore loin. */
function coupePuce(c){
  const t = tourTab(c); if (t == null || c === 'coupe' && !t && J_COUPE[0] - S.journee > 4) return null;
  return { ico: c === 'coupe' ? '🏅' : '⭐', et: rondesDe(c).find(r => r.t === t).court, mot: c === 'coupe' ? 'Coupe' : 'Europe', nom: c === 'coupe' ? 'La coupe' : "L'Europe", html: tableauHTML(c) };
}
const pucesCoupes = () => [groupePuce() || coupePuce('euro'), coupePuce('coupe')];
/* Sous le score, un soir où l'on passe : qui reste, et le prochain. */
function tableauSoirHTML(m){
  const c = m.mer && m.mer.c; if (!c) return '';
  const suite = S[c].vivant && (c === 'coupe' || m.mer.t >= euroFmt().phase - 1) ? tableauHTML(c, true) : '';
  // le classement à trente-six est déjà résumé par ta place dans cette suite
  return (suite && S.euro && S.euro.ligue && c === 'euro' ? '' : groupeSoirHTML(m)) + suite;
}
