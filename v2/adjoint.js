/* CE QUE DIT TON STAFF (le propriétaire, 29/12/2026 : « la limite entre l'analyste, l'adjoint
   et le préparateur, elle est un peu floue… que ce que chacun conseille, ce soit pas la même
   chose »). Quatre regards, un seul conseil chacun par semaine :
     🎥 l'analyste regarde l'adversaire : ce qui sera le plus efficace contre eux ;
     🧢 l'adjoint regarde ton équipe : le onze, et ce qui la fera le plus progresser ;
     💪 le préparateur regarde les jambes : ce qui fatigue le moins ;
     🩹 le kiné regarde les corps : qui va casser. Il ne parle pas de football.
   Quand ils sont d'accord, ça se voit d'un coup d'œil ; sinon, c'est ton instinct. Un bon voit
   juste plus souvent, jamais plus de huit fois sur dix. La raison qu'il donne est toujours
   vraie : c'est sa conclusion qui peut être fausse. L'écran reste court : une ligne par personne. */
const C_CONSEIL = [.4, .5, .6, .7, .8];
const C_CONSEIL_H = 8;                         // l'adjoint voit huit matchs devant

function cTireRang(n, nb){
  if (nb < 2 || Math.random() < C_CONSEIL[n - 1]) return 0;
  return nb > 2 && Math.random() < .4 ? 2 : 1;
}

/* ---------------- l'adjoint : le onze ---------------- */
function cJugerOnze(id, mer){
  const o = cOnzeCompo(id, mer), info = matchAnnexe(S.journee);
  const adv = mer ? { ...advMer(info), dom: info.dom } : adversaire(S.journee), eux = jeuAdverse(adv, !!mer);
  const ecart = cForce(cEcartCompo(mer, id), cFormeOnze(o.onze), affinite(o.onze, cStrat().s)) - adv.force + (adv.dom ? 2.4 : -2.4)
    + effetStyles(notreJeu(), eux);
  const cuits = o.onze.filter(x => x.poste !== 'G' && (x.ref.charge || 0) >= C_CUIT - .5);
  const att = o.inn.filter(x => cAttend(x.ref) >= C_ATT_MIN);
  // ce que ça coûte ou rapporte plus tard : ceux qu'on use, ceux qu'on oublie
  const apres = att.reduce((a, x) => a + Math.min(6, cAttend(x.ref)) * .008, 0) - cuits.length * .03
    - (mer ? cBase().onze.filter(x => x.poste !== 'G' && o.onze.includes(x)).length * .012 : 0);
  return { id, ecart, cuits, att, inn: o.inn, out: o.out, v: espResultat(ecart) + apres };
}
function cRaisonOnze(j, l){
  const fort = l.find(x => x.id === 'mieux') || j;
  if (j.id === 'attente'){
    const a = j.att.slice().sort((x, y) => cAttend(y.ref) - cAttend(x.ref))[0];
    return a ? `${a.nom} attend depuis ${cAttend(a.ref)} matchs.` : "Ça pousse derrière.";
  }
  if (j.id === 'forme'){
    const las = j.out.filter(x => (x.ref.charge || 0) >= C_CUIT - .5)[0];
    return las ? `${las.nom} enchaîne trop.` : j.inn.length ? `${j.inn[0].nom} est en jambes.` : "Les mêmes, et ils sont en forme.";
  }
  if (j.id === 'mercredi') return "Il faut des jambes neuves.";
  return Math.abs(fort.ecart) <= 5 ? "Ça se jouera à rien." : fort.ecart < 0 ? "On n'a pas le choix." : "On y va.";
}
/* ---------------- ce que vaut un chantier ---------------- */
/* Ce qu'un chantier au niveau `l` vaut un samedi donné, en points de force. */
function cValeurChantier(id, l, adv){
  const s = styleDe(cStyleClub(adv.nom).adn);
  if (id === 'style') return effetStyles({ s: cStrat().s, m: clamp(l, 20, 92) }, { s, m: maitriseClub(adv.nom, s) });
  const e = chEff(l);
  if (id === 'arretes') return e * C_ARRETES * cArretesFace(s);
  if (id === 'condition') return e * .45 + e * (S.grp.fr < 58 ? 1.5 : S.grp.fr < 72 ? .9 : .3) * (S.euro ? 1.25 : 1);
  if (id === 'cohesion') return e * clamp((78 - vestiaire()) * .055, .1, 1.7);
  const n = cNouveauxChantier();
  return n.length ? e * (n.length * .3 + n.reduce((a, j) => a + (j.adapt || 0) * .2, 0)) : 0;
}
/* PERSONNE NE CONSEILLE CE QUI TIENT DÉJÀ (le propriétaire, 30/12/2026 : « le staff recommande
   des entraînements où on est déjà opérationnel »). Mesuré : un conseil de l'adjoint sur trois.
   Un chantier revient dans la liste la semaine où il va retomber, pas avant. */
function cChConseillables(){ return CTRAVAUX.filter(x => !cChTient(x.id) && (x.id !== 'jeune' || cNouveauxChantier().length)).map(x => x.id); }
/* Ce que rapporte une séance sur les `h` prochains matchs. Loin du palier, un chantier ne paie
   qu'après trois séances : on compte la meilleure série d'une à quatre, par séance. */
function cGainChantier(id, h = C_CONSEIL_H){
  const l0 = cCh()[id] || 0, n = Math.min(h, JOURNEES - S.journee);
  let mieux = 0;
  for (let s = 1; s <= 4; s++){
    let a = l0, b = l0, g = 0;
    for (let k = 0; k < n; k++){
      if (k < s) a = cChSeance(a);
      const adv = adversaire(S.journee + k);
      g += cValeurChantier(id, a, adv) - cValeurChantier(id, b, adv);
      a = cChApres(id, a); b = cChApres(id, b);
    }
    mieux = Math.max(mieux, g / s);
  }
  return mieux;
}
const enLettres = n => ['', 'Un', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six', 'Sept', 'Huit'][n] || String(n);
function cRaisonChantier(id){
  const l = cCh()[id] || 0, reste = seancesPourPalier(l, id);
  if (l >= C_CH_PALIER) return "Il va retomber, une séance le garde.";
  if (reste <= 2) return reste === 1 ? "Encore une séance et ça marche." : "Encore deux séances et ça marche.";
  if (id === 'style') return "On joue trop à côté de notre jeu.";
  if (id === 'arretes') return "Dans un match serré, un corner suffit.";
  if (id === 'condition') return S.grp.fr < 58 ? "Ils sont sur les jambes." : "Le calendrier ne nous attendra pas.";
  if (id === 'cohesion'){
    const k = LIGNES.slice().sort((a, b) => S.lignes[a] - S.lignes[b])[0];
    return `${{ def:"Derrière", mil:"Au milieu", att:"Devant" }[k]}, ils se cherchent.`;
  }
  const j = cNouveauxChantier()[0];
  return j ? `${j.nom} cherche sa place.` : '';
}
/* ---------------- l'analyste : l'adversaire ---------------- */
/* Samedi, si une préparation peut le faire basculer ; sinon, ce qui gênera ceux qui arrivent. */
function cConseilAnalyste(){
  const p = cPrepSem(), adv = adversaire(S.journee), r = STYLES_ADV[p.style].rep[p.hint], v = C_PREP[r.pari ? 'pari' : 'sur'], q = cJusteStaff();
  const e = cJugerOnze(cCompoDe().id, false).ecart;
  const prep = espResultat(e + (q * v.bon + (1 - q) * v.faux) * (p.ex ? C_PREP_EX : 1)) - espResultat(e);
  const pente = k => { const a = adversaire(S.journee + k), x = S.club.force - a.force + (a.dom ? 2.4 : -2.4); return espResultat(x + 1) - espResultat(x); };
  const n = Math.min(4, JOURNEES - S.journee), moy = Array.from({ length:n }, (_, k) => pente(k)).reduce((a, b) => a + b, 0) / Math.max(1, n);
  const ch = cChConseillables().filter(id => id === 'style' || id === 'arretes').map(id => ({ id, v: cGainChantier(id, 4) * moy })).sort((a, b) => b.v - a.v)[0];
  if (!ch || ch.v <= prep) return { id:'prep' + p.hint, mot: r.staff.split('.')[0].trim() + '.' };
  const l = Array.from({ length:n }, (_, k) => styleDe(cStyleClub(adversaire(S.journee + k).nom).adn));
  const bloc = l.filter(x => x === 'bloc').length, b = cBilanStyle(cStrat().s, Array.from({ length:n }, (_, k) => adversaire(S.journee + k)));
  return { id:'ch:' + ch.id, mot: ch.id === 'arretes'
    ? (bloc ? `${enLettres(bloc)} des prochains ${bloc > 1 ? 'ferment' : 'ferme'} tout derrière.` : "Les prochains sont à notre portée.")
    : b.bat ? `${enLettres(b.bat)} des prochains ${b.bat > 1 ? "n'aiment" : "n'aime"} pas notre jeu.` : "Il nous le faut contre ceux qui arrivent." };
}
/* Quatre fois par saison, le style qui gêne le plus ceux qui arrivent. Il ne regarde ni tes
   joueurs ni ce que ça coûte : ça, c'est à toi. */
function cAvisStyle(){
  const n = nivActif('analyste'); if (!n) return null;
  const cle = `${S.annee}/${S.journee}/${S.club.nom}`;
  if (S.avisStyle && S.avisStyle.cle === cle) return S.avisStyle.id;
  const l = cProchains(), t = STYLES_JEU.map(id => ({ id, v: cBilanStyle(id, l).net / l.length * C_STYLE + (cNivStyle(id) - 55) * C_MAITRISE }))
    .sort((a, b) => b.v - a.v);
  S.avisStyle = { cle, id: t[cTireRang(n, t.length)].id };
  return S.avisStyle.id;
}
/* ---------------- le préparateur : les jambes ---------------- */
function cConseilPrepa(n, merc){
  const fr = S.grp.fr, utiles = cChConseillables();
  const legers = utiles.filter(id => id !== 'condition').sort((a, b) => cCoutCh(a) - cCoutCh(b));
  const l = [];
  if (fr < 52 || merc && fr < 66) l.push({ id:'repos', mot: merc && fr >= 52 ? "Deux matchs, il faut des jambes." : "Ils n'en peuvent plus." });
  else if (fr >= 74 && !merc && utiles.includes('condition')) l.push({ id:'ch:condition', mot:"Ils ont de la marge, on charge maintenant." });
  legers.slice(0, 2).forEach(id => l.push({ id:'ch:' + id, mot: fr < 60 ? "C'est ce qui les fatiguera le moins." : "Ça, ils ne le sentiront pas passer." }));
  if (!l.length && fr >= 74) return null;          // tout est en place et ils sont frais : rien à dire
  if (!l.some(x => x.id === 'repos')) l.push({ id:'repos', mot:"Un peu d'air ne leur ferait pas de mal." });
  return l[cTireRang(n, l.length)];
}
/* ---------------- le kiné : qui va casser ---------------- */
/* Ceux du onze qui enchaînent. Un kiné faible en laisse passer : le tirage tient toute la semaine. */
function cAlerteKine(onze){
  const n = nivActif('kine'); if (!n) return [];
  const vu = nom => { let h = S.journee * 7 + S.annee; for (const c of nom) h = (h * 31 + c.charCodeAt(0)) % 9973; return h % 100 < [40, 55, 70, 85, 95][n - 1]; };
  return cCuits(onze).filter(x => x.ref.charge >= C_CUIT + 1 && vu(x.nom)).slice(0, 2);
}
/* ---------------- l'adjoint pendant le match ---------------- */
/* À la mi-temps et à la 65ᵉ, il souffle ce qu'il ferait : l'option qui rapporte le plus de
   points avec le temps qui reste, et s'il se trompe, la suivante. */
function cAvisMatch(m, co){
  const n = nivActif('adjoint'); if (!n || (co.opts || []).length < 2) return null;
  if (co.avis && co.opts.includes(co.avis)) return co.avis;
  const d = cScoreA(m, co.min).d, reste = (90 - co.min) / 90, lam = m.lam || { n:1.35, e:1.35 }, fac = m.fac || { n:1, e:1 };
  const pp = (l, k) => { let f = 1; for (let i = 2; i <= k; i++) f *= i; return Math.exp(-l) * l ** k / f; };
  const t = co.opts.map(id => { const o = cOptConsigne(co, id); if (!o) return { id, v:-9 };
    const [fn, fe] = cFacConsigne(o), a = lam.n * fac.n * fn * reste, b = lam.e * fac.e * fe * reste;
    let v = 0; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++){ const s = d + i - j; v += pp(a, i) * pp(b, j) * (s > 0 ? 3 : s === 0 ? 1 : 0); }
    return { id, v: v + (o.q ? .06 : 0) }; }).sort((x, y) => y.v - x.v);
  co.avis = t[cTireRang(n, t.length)].id;
  return co.avis;
}
/* ---------------- la semaine, une fois pour toutes ---------------- */
function cConseil(){
  const apres = S.ecran === 'csamedi', info = matchAnnexe(S.journee), mer = !!info && !apres;
  const cle = `${S.annee}/${S.journee}/${S.club.nom}/${apres ? 'sam' : 'sem'}/5`;
  if (S.conseil && S.conseil.cle === cle) return S.conseil;
  const c = { cle }, n = nivActif('adjoint');
  if (n){
    const l = ['mieux', 'forme', 'attente'].concat(apres && info ? ['mercredi'] : []).map(id => cJugerOnze(id, mer)).sort((a, b) => b.v - a.v);
    const o = l[cTireRang(n, l.length)];
    c.onze = o.id; c.onzeBon = o === l[0]; c.motOnze = n >= 3 ? cRaisonOnze(o, l) : '';
    if (!apres){
      const t = cChConseillables().map(id => ({ id, v: cGainChantier(id) })).sort((a, b) => b.v - a.v);
      const x = t[cTireRang(n, t.length)];
      if (x){ c.ch = x.id; c.chBon = x === t[0]; c.motCh = n >= 3 ? cRaisonChantier(x.id) : ''; }
    }
  }
  if (!apres){
    if (nivActif('analyste')){ c.ana = cConseilAnalyste(); if (nivActif('analyste') < 2) c.ana.mot = ''; }
    if (nivActif('prepaPhys')){ c.pre = cConseilPrepa(nivActif('prepaPhys'), mer); if (c.pre && nivActif('prepaPhys') < 2) c.pre.mot = ''; }
  }
  S.conseil = c;
  return c;
}
/* Les icônes de ceux qui conseillent ce choix, à côté de son nom. */
function cQuiConseille(id){
  const c = cConseil() || {};
  return [(c.ana || {}).id === id ? '🎥' : '', c.ch && 'ch:' + c.ch === id ? '🧢' : '', (c.pre || {}).id === id ? '💪' : ''].join('');
}
function cNomChoix(id){
  if (id === 'repos') return "Récupérer";
  if (/^prep/.test(id)) return STYLES_ADV[cPrepSem().style].rep[+id.slice(4)].l;
  const c = CTRAVAUX.find(x => 'ch:' + x.id === id); return c ? c.nom : '';
}
/* Une ligne par personne : ce qu'il ferait, et pourquoi en quelques mots s'il sait le dire. */
function cStaffMotsHTML(onze){
  const c = cConseil(), l = [];
  const mot = (id, ico, fait, dit) => l.push({ ico, t: fait.replace(/\.$/, ''), s: `${pers(id).prenom}${dit ? ` : ${minuscule(dit)}` : ''}`, d:'★'.repeat(cNivStaff(id)) });
  const nomOnze = (CCOMPOS.find(x => x.id === c.onze) || {}).nom;
  if (c.ana) mot('analyste', '🎥', cNomChoix(c.ana.id) + '.', c.ana.mot);
  if (c.ch) mot('adjoint', '🧢', cNomChoix('ch:' + c.ch) + '.', c.motCh);
  else if (nomOnze) mot('adjoint', '🧢', nomOnze + '.', c.motOnze);
  if (c.pre) mot('prepaPhys', '💪', cNomChoix(c.pre.id) + '.', c.pre.mot);
  const a = cAlerteKine(onze);
  if (a.length) mot('kine', '🩹', etListe(a.map(x => x.nom)) + '.', a.length > 1 ? "Ils enchaînent, ça peut casser." : "Il enchaîne, ça peut casser.");
  return l.length ? lisHTML(l) : '';
}
