/* CE QUE DIT TON ADJOINT (le propriétaire, 29/12/2026 : « son rôle était un peu invisible par
   rapport aux trois autres… qu'il puisse conseiller le chantier le plus adapté et la compo la
   plus adaptée en fonction des matchs. Et plus il est bon, plus il est précis »).
   Un rôle par personne : l'analyste lit l'adversaire, l'adjoint connaît ton groupe. Chaque
   semaine il dit quel onze il mettrait et ce qu'il travaillerait. Il pèse les vraies choses :
   la force que chaque onze donnerait samedi, qui est fatigué, qui attend, les prochains
   adversaires, l'état de chaque chantier. Un bon adjoint voit la meilleure réponse et dit
   pourquoi, avec des noms ; un faible en donne souvent une autre, sans savoir l'expliquer.
   Ce qu'il dit pour s'expliquer est toujours vrai : c'est sa conclusion qui peut être fausse. */
const C_CONSEIL = [.4, .5, .6, .7, .8];        // il voit la meilleure réponse, selon son niveau : jamais plus de huit fois sur dix, l'instinct compte
const C_CONSEIL_H = 8;                         // il regarde les huit prochains matchs

function cTireRang(n, nb){
  if (nb < 2 || Math.random() < C_CONSEIL[n - 1]) return 0;
  return nb > 2 && Math.random() < .4 ? 2 : 1;
}

/* ---------------- le onze ---------------- */
function cJugerOnze(id, mer){
  const o = cOnzeCompo(id, mer), info = matchAnnexe(S.journee);
  const adv = mer ? { ...advMer(info), dom: info.dom } : adversaire(S.journee);
  const ecart = cForce(cEcartCompo(mer, id), cFormeOnze(o.onze), affinite(o.onze, cStrat().s)) - adv.force + (adv.dom ? 2.4 : -2.4)
    + effetStyles(notreJeu(), jeuAdverse(adv, !!mer));
  const cuits = o.onze.filter(x => x.poste !== 'G' && (x.ref.charge || 0) >= C_CUIT - .5);
  const att = o.inn.filter(x => cAttend(x.ref) >= C_ATT_MIN);
  // ce que ça coûte ou rapporte plus tard : ceux qu'on use, ceux qu'on oublie
  const apres = att.reduce((a, x) => a + Math.min(6, cAttend(x.ref)) * .008, 0) - cuits.length * .03
    - (mer ? cBase().onze.filter(x => x.poste !== 'G' && o.onze.includes(x)).length * .012 : 0);
  return { id, ecart, cuits, att, inn: o.inn, out: o.out, v: espResultat(ecart) + apres };
}
function cRaisonOnze(j, mer, l){
  const noms = x => etListe(x.slice(0, 2).map(y => y.nom)), fort = l.find(x => x.id === 'mieux') || j;
  const haut = fort.ecart > 5 ? "On est au-dessus d'eux." : fort.ecart < -6 ? "Ils sont trop forts pour qu'on y laisse nos meilleurs." : '';
  if (j.id === 'attente'){
    const a = j.att.slice().sort((x, y) => cAttend(y.ref) - cAttend(x.ref))[0];
    return `${haut ? haut + ' ' : ''}${a ? `${a.nom} n'a pas commencé depuis ${cAttend(a.ref)} matchs.` : "Il y en a qui poussent derrière."}`;
  }
  if (j.id === 'forme'){
    const las = j.out.filter(x => (x.ref.charge || 0) >= C_CUIT - .5);
    if (las.length) return `${noms(las)} ${las.length > 1 ? 'enchaînent' : 'enchaîne'} depuis trop longtemps.`;
    return j.inn.length ? `${noms(j.inn)} ${j.inn.length > 1 ? 'sont' : 'est'} en jambes, ça se voit tous les matins.` : "Les mêmes sont devant, et ils sont en forme.";
  }
  if (j.id === 'mercredi') return "Ils ont joué il y a trois jours, il faut des jambes neuves.";
  return Math.abs(fort.ecart) <= 5 ? "Ça va se jouer à rien." : fort.ecart < 0 ? "En face c'est plus fort que nous, on n'a pas le choix." : "On a l'équipe pour le faire, on y va.";
}
/* ---------------- le chantier ---------------- */
/* Ce qu'un chantier au niveau `l` vaut un samedi donné, en points de force. */
function cValeurChantier(id, l, adv){
  if (id === 'style'){
    const r = cStyleClub(adv.nom), s = styleDe(r.adn);
    return effetStyles({ s: cStrat().s, m: clamp(l, 20, 92) }, { s, m: maitriseClub(adv.nom, s) });
  }
  const e = chEff(l);
  if (id === 'arretes') return e * C_ARRETES;
  if (id === 'condition') return e * (S.grp.fr < 58 ? 1.5 : S.grp.fr < 72 ? .9 : .3) * (S.euro ? 1.25 : 1);
  if (id === 'cohesion') return e * clamp((78 - vestiaire()) * .055, .1, 1.7);
  const n = cNouveauxChantier();
  return n.length ? e * (n.length * .3 + n.reduce((a, j) => a + (j.adapt || 0) * .2, 0)) : 0;
}
/* Ce que rapporte une séance, sur les huit prochains matchs. Un chantier loin du palier ne
   paie qu'après trois séances : on compte la meilleure série d'une à quatre, par séance. */
function cGainChantier(id){
  const l0 = cCh()[id] || 0, n = Math.min(C_CONSEIL_H, JOURNEES - S.journee);
  let mieux = 0;
  for (let s = 1; s <= 4; s++){
    let a = l0, b = l0, g = 0;
    for (let k = 0; k < n; k++){
      if (k < s) a = Math.min(100, a + C_CH_GAIN * (1 - a / 100));
      const adv = adversaire(S.journee + k);
      g += cValeurChantier(id, a, adv) - cValeurChantier(id, b, adv);
      a *= C_CH_OUBLI; b *= C_CH_OUBLI;
    }
    mieux = Math.max(mieux, g / s);
  }
  return mieux;
}
const enLettres = n => ['', 'Un', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six', 'Sept', 'Huit'][n] || String(n);
function cRaisonChantier(id, n){
  const l = cCh()[id] || 0, reste = seancesPourPalier(l);
  const pres = l >= C_CH_PALIER ? "On l'a, il ne faut pas le laisser partir." : reste <= 2 ? `Encore ${reste === 1 ? 'une séance' : 'deux séances'} et ça marche.` : '';
  if (id === 'style'){
    const b = cBilanStyle(cStrat().s, cProchains());
    return b.bat > b.perd ? `${b.bat === 1 ? "Un des prochains n'aime pas" : `${enLettres(b.bat)} des prochains n'aiment pas`} notre jeu. ${pres}` : pres || "On joue trop souvent à côté de notre jeu.";
  }
  if (id === 'arretes') return pres || "Dans les matchs serrés, un corner suffit.";
  if (id === 'condition') return S.grp.fr < 58 ? `Ils sont sur les jambes. ${pres}` : `Le calendrier ne va pas nous attendre. ${pres}`;
  if (id === 'cohesion'){
    const k = LIGNES.slice().sort((a, b) => S.lignes[a] - S.lignes[b])[0];
    return `${{ def:"Derrière", mil:"Au milieu", att:"Devant" }[k]}, ils ne se trouvent pas assez. ${pres}`;
  }
  const j = cNouveauxChantier()[0];
  return j ? `${j.nom} cherche encore sa place. ${pres}` : pres;
}
/* ---------------- la semaine, une fois pour toutes ---------------- */
function cConseil(){
  const n = nivActif('adjoint'); if (!n) return null;
  const apres = S.ecran === 'csamedi', info = matchAnnexe(S.journee), mer = !!info && !apres;
  const cle = `${S.annee}/${S.journee}/${S.club.nom}/${apres ? 'sam' : 'sem'}`;
  if (S.conseil && S.conseil.cle === cle) return S.conseil;
  const l = ['mieux', 'forme', 'attente'].concat(apres && info ? ['mercredi'] : []).map(id => cJugerOnze(id, mer)).sort((a, b) => b.v - a.v);
  const o = l[cTireRang(n, l.length)];
  const c = { cle, n, onze: o.id, onzeBon: o === l[0], motOnze: n >= 3 ? cRaisonOnze(o, mer, l) : '' };
  if (!apres){
    const t = CTRAVAUX.filter(x => x.id !== 'jeune' || cNouveauxChantier().length)
      .map(x => ({ id: x.id, v: cGainChantier(x.id) })).sort((a, b) => b.v - a.v);
    // tout tient : un bon adjoint le voit, et ne pousse pas au travail pour rien
    if (t[0].v < .35 && n >= 3) c.rien = true;
    else { const x = t[cTireRang(n, t.length)]; c.ch = x.id; c.chBon = x === t[0]; c.motCh = n >= 3 ? cRaisonChantier(x.id, n).trim() : ''; }
  }
  S.conseil = c;
  return c;
}
function cQuiAdjoint(){ return `🧢 <b>${esc(pers('adjoint').nom)}, ton adjoint</b>`; }
function cConseilOnzeHTML(){
  const c = cConseil(); if (!c) return '';
  const nom = (CCOMPOS.find(x => x.id === c.onze) || {}).nom; if (!nom) return '';
  const fin = c.motOnze || (c.n === 1 ? "Enfin, je dis ça…" : "Au feeling.");
  return `<div style="margin-top:6px">${cQuiAdjoint()} : « ${esc(nom)}. ${esc(fin)} »</div>`;
}
function cConseilChantierHTML(){
  const c = cConseil(); if (!c || !c.ch && !c.rien) return '';
  if (c.rien) return `<p class="sub" style="margin:-2px 0 6px">${cQuiAdjoint()} : « Tout tient debout. Rien ne presse de ce côté-là. »</p>`;
  const x = CTRAVAUX.find(y => y.id === c.ch);
  return `<p class="sub" style="margin:-2px 0 6px">${cQuiAdjoint()} : « ${esc(x.nom)}. ${esc(c.motCh || (c.n === 1 ? "Je ne sais pas trop, à vrai dire." : "Je commencerais par là."))} »</p>`;
}
