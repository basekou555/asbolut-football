/* ========== CE QU'ON VOIT DEPUIS LE BANC ==========
   Neuf situations tirées de ce que Football Manager fait bien, en arrêts et non en réglages
   (le propriétaire, 29/12/2026 : « regarder comment nous on peut s'inspirer de ce qu'ils font
   pour créer des arrêts plutôt », puis, le 30/12 : « ceux que tu as proposés, ils sont bien »).
   Deux règles : chacune part d'un **vrai fait de la partie** (qui se fait déborder, à quelle
   minute vous encaissez, qui fait les passes), et **quelqu'un paie**, nommé avant le clic. */

/* ---------- quand encaisse-t-on ? ---------- */
// six tranches d'un quart d'heure, sur le championnat de la saison
function noterTranches(m){
  if (S.mode !== 'coach' || m.mer) return;
  const t = S.tranches && S.tranches.an === S.annee && S.tranches.club === S.club.nom ? S.tranches
    : (S.tranches = { an:S.annee, club:S.club.nom, l:[0, 0, 0, 0, 0, 0] });
  m.evs.forEach(e => { if (e.type === 'but' && !e.nous) t.l[clamp(Math.floor((e.min - 1) / 15), 0, 5)]++; });
}
/* L'analyste ne parle que quand un quart d'heure pèse vraiment : au moins 10 buts comptés et
   plus d'un quart dans la même tranche, quand chacune devrait en prendre un sur six. */
function trouTranche(){
  const t = S.tranches; if (!t || t.an !== S.annee || t.club !== S.club.nom) return null;
  const tot = t.l.reduce((a, b) => a + b, 0); if (tot < 10) return null;
  const i = t.l[5] >= t.l[0] ? 5 : 0;
  return t.l[i] / tot >= .27 ? { fin: i === 5, n: t.l[i], tot } : null;
}
/* Ce qu'on a décidé dure six matchs, et n'agit que sur le quart d'heure en question. */
function segsFuite(n, e){
  const f = S.fuite;
  if (!f || f.n <= 0) return [{ de:0, a:90, n, e }];
  return f.fin ? [{ de:0, a:75, n, e }, { de:75, a:90, n, e: e * f.k }]
    : [{ de:0, a:15, n: n * (f.kn || 1), e: e * f.k }, { de:15, a:90, n, e }];
}
/* Une décision en cours de match rejoue la suite : le quart d'heure travaillé y reste. */
const bornesFuite = () => S.fuite && S.fuite.n > 0 && S.fuite.fin ? [75] : [];
const facFuite = de => S.fuite && S.fuite.n > 0 && S.fuite.fin && de >= 75 ? S.fuite.k : 1;
function avancerChangements(m){
  const f = S.fuite; if (!f || f.n <= 0 || !f.tot) return;
  (m.chg || []).forEach(c => { if (!c.gardien && !cBlessureLiee(m, c)) c.min = Math.max(46, c.min - 8); });
  m.chg.sort((a, b) => a.min - b.min);
}
function userFuite(m){ if (S.fuite && !m.mer && --S.fuite.n <= 0) S.fuite = null; }

/* ---------- qui se fait déborder, qui est leur homme fort ---------- */
const occasEux = (m, min) => (m.occ || []).filter(o => !o.nous && o.min < min && o.s !== 'loin').length
  + (m.evs || []).filter(e => e.type === 'but' && !e.nous && e.min < min).length;
function advSq(nom){ const e = toutesLesEquipes().find(x => x.nom === nom); return (e && e.sq) || []; }
function cxTerrain(m, min, sur){
  const niv = x => x.niv + ((x.ref || {}).forme || 0) - cUsure(x.ref || {});
  const def = sur.filter(x => x.poste === 'D').sort((a, b) => niv(a) - niv(b));
  const mil = sur.filter(x => x.poste === 'M').sort((a, b) => niv(b) - niv(a));
  const lat = def[0], garde = def.length > 1 ? def[def.length - 1] : null;
  const fort = ['A', 'M'].flatMap(p => onzeAdv(advSq(m.adv.nom), p)).sort((a, b) => b.v - a.v)[0];
  return { occEux: occasEux(m, min), latNom: lat ? lat.nom : '', sortLat: !!(lat && cPaireDe(m, min, lat.nom)),
    aideNom: mil[0] ? mil[0].nom : '', gardeNom: garde ? garde.nom : '',
    fortNom: fort ? fort.n : '', fortEcart: fort ? fort.v - S.club.force : -99 };
}
CMOMENTS.push(
  { id:'lateral', min:[28, 72], parAn:2, quand: cx => cx.occEux >= 3 && cx.latNom && cx.aideNom && cx.sortLat,
    titre: "Il se fait manger", ico:'🌪️',
    texte: cx => `Leur ailier passe à chaque fois. ${cx.latNom} a les mains sur les genoux, et il te cherche du regard.`,
    opts:[
      { l: "Lui dire de rester bas", p:.6, ligneCle:'def', qui: cx => cx.latNom,
        dits:[{ c:'foot', t:"🧱 un couloir fermé" }, { c:'risk', t:"⚽ plus personne ne monte de ce côté" }],
        ok:{ t:"Il ne monte plus, et l'autre ne passe plus.", fac:{ n:.86, e:.72 } },
        ko:{ t:"Il recule jusqu'à la surface. L'ailier aussi, avec le ballon.", fac:{ n:.86, e:1.02 } } },
      { l: cx => `Sortir ${cx.latNom}`, p:.64, ligneCle:'def', sortir:true, qui: cx => cx.latNom,
        dits: cx => [{ c:'foot', t:"🔄 des jambes neuves face à lui" }, { c:'risk', t:`😤 ${cx.latNom} n'oubliera pas ce soir` }],
        ok:{ t:"Le couloir se referme.", fac:{ n:1, e:.74 }, vexe:1.6, joueur:-1.5 },
        ko:{ t:"Le même ailier, le même chemin.", fac:{ n:1, e:1.02 }, vexe:1.6, joueur:-1.5 } },
      { l: cx => `Envoyer ${cx.aideNom} l'aider`, p:.62, ligneCle:'mil', qui: cx => cx.aideNom,
        dits: cx => [{ c:'foot', t:"🤝 ils seront deux sur lui" }, { c:'risk', t:`🪫 ${cx.aideNom} finira cuit` }],
        ok:{ t:"À deux, ils l'ont enfermé contre la ligne.", fac:{ n:.94, e:.74 }, charge:1.3, ligne:{ def:1.2 } },
        ko:{ t:"Il arrive toujours une seconde trop tard, et il court pour rien.", fac:{ n:.92, e:1 }, charge:1.3 } },
      { l: "Lui faire confiance", p:.42, ligneCle:'def', qui: cx => cx.latNom,
        dits: cx => [{ c:'foot', t:`💚 ${cx.latNom} s'en souviendra` }, { c:'risk', t:"🥅 et si ça passe encore ?" }],
        ok:{ t:"« Tu vas l'avoir. » Le tacle d'après, le stade s'est levé.", fac:{ n:1.04, e:.86 }, joueur:3.5, ligne:{ def:1.4 } },
        ko:{ t:"Il est passé une fois de trop.", butEux:1, joueur:-2.5 } },
    ] },
  { id:'fort', min:[6, 28], parAn:2, quand: cx => cx.fortNom && cx.fortEcart >= 3 && cx.gardeNom && cx.nous === 0 && cx.eux === 0,
    titre: "Tous les ballons vont vers lui", ico:'🎯',
    texte: cx => `${cx.fortNom} a déjà touché dix ballons. Dans ce championnat, tout le monde sait ce qui arrive quand on le laisse se retourner.`,
    opts:[
      { l: cx => `${cx.gardeNom} sur lui, partout`, p:.62, ligneCle:'def', qui: cx => cx.gardeNom,
        dits: cx => [{ c:'foot', t:`🔒 ${cx.fortNom} ne se retournera plus` }, { c:'risk', t:`😶 ${cx.gardeNom} ne jouera pas un ballon, et il finira usé` }],
        ok:{ t:"Il l'a suivi jusqu'au couloir des vestiaires. On n'a vu ni l'un, ni l'autre.", fac:{ n:.93, e:.72 }, joueur:-1, charge:.8 },
        ko:{ t:"Il l'a suivi partout, et le trou s'est ouvert là où il n'était plus.", fac:{ n:.93, e:1.1 }, joueur:-1.5, charge:.8 } },
      { l: "Tout le monde s'en occupe", p:.56, ligneCle:'mil',
        dits:[{ c:'foot', t:"🧩 personne ne sort de sa place" }, { c:'risk', t:"🫁 le groupe courra beaucoup plus" }],
        ok:{ t:"Il y en avait toujours un sur son chemin.", fac:{ n:1, e:.82 }, fit:-3, ligne:{ mil:1, def:1 } },
        ko:{ t:"Chacun a cru que l'autre le prenait.", fac:{ n:1, e:1.12 }, fit:-3, ligne:{ mil:-1.4, def:-1.4 } } },
      { l: "Garder nos ballons, et l'oublier", p:.44, ligneCle:'att',
        dits:[{ c:'foot', t:"⚽ c'est eux qui défendent" }, { c:'risk', t:"🎲 il ne lui faut qu'une seconde" }],
        ok:{ t:"Il a passé la soirée à courir derrière vous.", fac:{ n:1.22, e:.92 }, liens:{ supporters:3 } },
        ko:{ t:"Vous avez joué. Lui aussi.", fac:{ n:1.06, e:1.24 } } },
    ] });

/* ---------- la semaine du coach ---------- */
const vuT = id => (S.vuArrets || {})[id] || 0;
const surTot = (a, b) => `${a} buts sur ${b}`;
/* Celui par qui tout passe : au moins six buts marqués ou donnés, et plus d'un quart de ceux
   de l'équipe. Il doit aussi en donner : un pur buteur, c'est l'histoire d'à côté. */
function cPlaque(){
  const tot = S.equipe.reduce((a, j) => a + (j.sB || 0), 0), v = j => (j.sB || 0) + (j.sP || 0);
  const j = S.equipe.filter(x => dispoDe(x) && (x.sP || 0) >= 3).sort((a, b) => v(b) - v(a))[0];
  return j && v(j) >= 6 && v(j) / tot >= .27 ? { nom:j.nom, n:v(j), tot } : null;
}
function cButeurSeul(){
  const j = S.equipe.filter(x => x.poste === 'A' && dispoDe(x) && (x.sB || 0) >= 5).sort((a, b) => b.sB - a.sB)[0]; if (!j) return null;
  const c = cBase().onze.map(x => x.ref).filter(x => x && x.nom !== j.nom && (x.poste === 'M' || x.poste === 'D') && dispoDe(x))
    .sort((a, b) => (b.charge || 0) - (a.charge || 0)).slice(0, 2);
  return c.length === 2 ? { nom:j.nom, n:j.sB, a:c[0].nom, b:c[1].nom } : null;
}
/* Un ancien qui rumine (il ne joue plus, ou il t'en veut) et le gamin qu'il a pris sous son aile. */
function cInfluence(){
  const a = S.equipe.filter(j => j.age >= 29 && !j.pr && ((j.rancune || 0) >= 1 || (j.attente || 0) >= 3 || (j.forme || 0) <= -1.5)).sort((x, y) => (y.rancune || 0) + (y.attente || 0) * .3 - (x.rancune || 0) - (x.attente || 0) * .3)[0];
  if (!a) return null;
  const g = S.equipe.filter(j => j.age <= 21 && j.nom !== a.nom && dispoDe(j)).sort((x, y) => (y.pot || 0) - (x.pot || 0))[0]; if (!g) return null;
  const s = S.equipe.filter(j => j.age >= 26 && j.nom !== a.nom && (j.rancune || 0) < 1 && (j.forme || 0) > -1).sort((x, y) => (y.nom === dCapitaine()) - (x.nom === dCapitaine()) || y.age - x.age)[0];
  return s ? { x:a.nom, y:g.nom, s:s.nom, ageA:a.age, ageG:g.age } : null;
}
CARRETS.push(
  { id:'compte', quand: () => S.journee >= 9 && S.journee <= 31 && !S.fuite && vuT('compte') < 1 && !!trouTranche(), prio: () => Math.random() < .5,
    cible: () => trouTranche(),
    sujet: () => { const l = cBase().onze.map(x => x.ref).filter(j => j && j.poste === 'D').sort((a, b) => b.age - a.age); return l[0] ? l[0].nom : null; },
    titre: (s, c) => `${surTot(c.n, c.tot)} ${c.fin ? "après la 75ᵉ" : "dans le premier quart d'heure"}`,
    texte: (s, c) => c.fin ? `${pers('analyste').prenom} a compté deux fois, puis il est venu te voir. « Ils ne savent pas encore que je le sais. »`
      : `${pers('analyste').prenom} a compté deux fois, puis il est venu te voir. « On entre dans nos matchs après les autres. »`,
    opts: (s, c) => c.fin ? [
      { l:"Les faire courir toute la semaine", terrain:{ k:'fuite', fin:true, e:.68, ch:'condition' }, fit:-8,
        dits:[{ c:'foot', t:"🥅 on tiendra mieux les fins de match" }, { c:'risk', t:"🫁 des jambes lourdes dès samedi" }] },
      { l:"Changer plus tôt, six matchs de suite", terrain:{ k:'fuite', fin:true, e:.62, tot:1 }, ligne:-1.6,
        dits:[{ c:'foot', t:"🔄 des jambes neuves à la 60ᵉ" }, { c:'risk', t:"😤 les titulaires détestent sortir à l'heure de jeu" }] },
      { l:"Le dire devant tout le groupe", terrain:{ k:'fuite', fin:true, e:.62, honte:1 },
        dits:[{ c:'foot', t:"👀 plus personne ne lâchera à la 80ᵉ" }, { c:'risk', t:`😶 ${s} sait que tu parles de lui` }] } ]
    : [
      { l:"Doubler l'échauffement", terrain:{ k:'fuite', fin:false, e:.62 }, fit:-6,
        dits:[{ c:'foot', t:"🔥 on entre dans le match avant eux" }, { c:'risk', t:"🫁 des jambes en moins à la fin" }] },
      { l:"Commencer bas, un quart d'heure", terrain:{ k:'fuite', fin:false, e:.5, n:.5 }, liens:{ supporters:-4 },
        dits:[{ c:'foot', t:"🧱 on laisse passer l'orage" }, { c:'risk', t:"📣 le stade n'aime pas qu'on attende" }] },
      { l:"Le dire devant tout le groupe", terrain:{ k:'fuite', fin:false, e:.6, honte:1 },
        dits:[{ c:'foot', t:"👀 ils seront réveillés" }, { c:'risk', t:`😶 ${s} sait que tu parles de lui` }] } ] },
  { id:'plaque', quand: () => S.journee >= 11 && vuT('plaque') < 1 && !!cPlaque(),
    cible: () => cPlaque(), sujet: () => (cPlaque() || {}).nom || null,
    titre: s => `Tout passe par ${s}`,
    texte: (s, c) => `${c.n} de vos ${c.tot} buts sont de lui, ou viennent de ses pieds. Samedi dernier, ${adversaire(S.journee).nom} avait envoyé quelqu'un pour le regarder jouer.`,
    options:[
      { l:"Tout lui donner quand même", plan:1.1, terrain:{ k:'use', v:1.6 }, formeSujet:1.5,
        dits:[{ c:'foot', t:"⚽ samedi, on joue sur notre force" }, { c:'risk', t:"🪫 il prendra tous les coups" }] },
      { l:"Leur apprendre à s'en passer", plan:-1, ligne:2.4, formeSujet:-2.5,
        dits:[{ c:'foot', t:"🧩 dans un mois, on sera deux ou trois" }, { c:'risk', t:"📉 samedi, ça va grincer" }, { c:'risk', t:"💔 lui le prendra mal" }] },
      { l:"Le laisser souffler samedi", onze:false, terrain:{ k:'souffle' },
        dits:[{ c:'foot', t:"🔋 il reviendra entier, et ils auront préparé pour rien" }, { c:'risk', t:"🕳️ on verra ce qu'on vaut sans lui" }] } ] },
  { id:'courir', quand: () => S.journee >= 9 && vuT('courir') < 1 && !!cButeurSeul(),
    cible: () => cButeurSeul(), sujet: () => (cButeurSeul() || {}).nom || null,
    titre: s => `${s} marque, et il ne défend pas`,
    texte: (s, c) => `${c.n} buts cette saison. ${c.a} et ${c.b} t'attendent devant ta porte : « On court pour lui depuis août, coach. »`,
    options:[
      { l:"« Il marque. Vous courez. »", formeSujet:2, terrain:{ k:'porteurs', forme:-2.2, vexe:1.2 },
        dits:[{ c:'foot', t:"⚽ ton buteur a la tête libre" }, { c:'risk', t:"😤 les deux autres repartiront sans un mot" }] },
      { l:"Lui demander de défendre", formeSujet:-3, ligne:1.8, terrain:{ k:'porteurs', forme:1.8 },
        dits:[{ c:'foot', t:"✊ le groupe voit qu'il n'y a pas deux règles" }, { c:'risk', t:"⚽ il arrivera fatigué devant le but" }] },
      { l:"Les laisser régler ça entre eux", terrain:{ k:'entreEux' },
        dits:[{ c:'foot', t:"🚪 si ça marche, plus personne n'en parlera" }, { c:'risk', t:"💥 sinon, tu l'apprendras par la presse" }] } ] },
  { id:'influence', quand: () => S.journee >= 5 && vuT('influence') < 1 && !!cInfluence(),
    cible: () => cInfluence(), sujet: () => (cInfluence() || {}).y || null,
    titre: (s, c) => `${s} parle comme ${c.x}`,
    texte: (s, c) => `Il a ${c.ageG} ans. Il arrive en retard avec ${c.x}, il s'assoit à côté de lui, et hier il a répété mot pour mot ce que ${c.x} dit de toi.`,
    options:[
      { l:"Les séparer", formeSujet:1.5, terrain:{ k:'separer' },
        dits:[{ c:'foot', t:"🌱 le petit respire" }, { c:'risk', t:"😤 l'ancien a compris, et le vestiaire aussi" }] },
      { l:"Parler à l'ancien, seul à seul", terrain:{ k:'parler' },
        dits:[{ c:'foot', t:"🤝 s'il t'écoute, tu en récupères deux" }, { c:'risk', t:"🎲 il peut aussi raconter la scène à tout le monde" }] },
      { l: (s, c) => `Le confier à ${c.s}`, formeSujet:1.8, terrain:{ k:'confier' },
        dits: [{ c:'foot', t:"🧭 un autre exemple, tous les matins" }, { c:'risk', t:"⏳ celui à qui tu demandes ça y laissera du jus" }] } ] });

/* Ce qu'une option change d'un peu particulier. Rend la phrase qu'on lira sous le choix. */
function terrainAppliquer(t, sujet, c){
  c = c || {};
  const f = (nom, v) => { const j = jeuNom(nom); if (j) bougerForme(j, v); };
  const vex = (nom, v) => { const j = jeuNom(nom); if (j) j.rancune = Math.min(6, (j.rancune || 0) + v); };
  if (t.k === 'fuite'){
    S.fuite = { fin:t.fin, k:t.e, kn:t.n, tot:t.tot, n:6 };
    if (t.ch){ const ch = cCh(); ch[t.ch] = clamp((ch[t.ch] || 0) + 10, 0, 100); }
    if (t.honte){ f(sujet, -2.5); cBougerLigne('def', -2); return `Personne n'a parlé. ${sujet} a regardé ses chaussures.`; }
    return t.tot ? "Tu l'as écrit au tableau : premier changement à l'heure de jeu." : '';
  }
  if (t.k === 'use'){ const j = jeuNom(sujet); if (j) j.charge = Math.min(C_CHARGE_MAX, (j.charge || 0) + t.v); return ''; }
  if (t.k === 'souffle'){ const j = jeuNom(sujet); if (j) j.charge = Math.max(0, (j.charge || 0) - 1.2); return ''; }
  if (t.k === 'porteurs'){ [c.a, c.b].forEach(n => { f(n, t.forme); if (t.vexe) vex(n, t.vexe); }); return ''; }
  if (t.k === 'entreEux'){
    if (Math.random() < clamp(.5 + (vestiaire() - 55) * .008, .25, .75)){ [c.a, c.b, sujet].forEach(n => f(n, 1.6)); cBougerVestiaire(1.4);
      return `Dix minutes, porte fermée. Samedi, regarde bien : ${sujet} reviendra défendre une fois sur deux. C'est déjà ça.`; }
    [c.a, c.b, sujet].forEach(n => f(n, -1.8)); cBougerVestiaire(-2); S.liens.presse = clamp(S.liens.presse - 5);
    return `On les a entendus depuis le parking, et un journaliste aussi.`;
  }
  if (t.k === 'separer'){ vex(c.x, 1.8); f(c.x, -1.5); cBougerVestiaire(-1); return `${sujet} a changé de casier. ${c.x} n'a rien dit, il a souri.`; }
  if (t.k === 'parler'){
    if (Math.random() < clamp(.5 + (cAxe('groupe') - 55) * .008, .3, .75)){ const j = jeuNom(c.x); if (j) j.rancune = 0; f(c.x, 2); f(sujet, 1.5);
      return `${c.x} a mis longtemps à répondre. « Je faisais pareil avec le mien, à son âge. » Le lendemain, il a gardé ${sujet} une demi-heure de plus à l'entraînement.`; }
    vex(c.x, 1.2); f(sujet, -1.5); cBougerVestiaire(-1.8);
    return `Il a raconté la scène à table, avec ta voix. ${sujet} a ri plus fort que les autres.`;
  }
  if (t.k === 'confier'){ const j = jeuNom(c.s); f(c.s, -1.4); if (j) j.charge = Math.min(C_CHARGE_MAX, (j.charge || 0) + .4); vex(c.x, .6);
    return `${c.s} a dit oui tout de suite, puis il a demandé : « Et moi, qui me remplace ? »`; }
  /* le joueur·euse et l'ancien */
  if (t.k === 'soiree'){
    if (Math.random() < clamp(.55 + (encaisse() * .2), .35, .75)){ bougerVestiaire(1.8); S.liens.coach = clamp(S.liens.coach + 1);
      return `À minuit tu t'es levé. ${sujet} t'a raccompagné à la porte : « T'as raison, petit. » Il l'a dit aux autres.`; }
    bougerVestiaire(-1); S.liens.coach = clamp(S.liens.coach - 4); S.etats.fraicheur = clampFr(S.etats.fraicheur - 6);
    return `À minuit, personne ne se lève. À deux heures non plus. Le coach avait une photo sur son téléphone.`;
  }
  return '';
}

/* ---------- le joueur·euse, dans le match ---------- */
const nomSur = (m, min, po) => { const l = surLeTerrainA(m, min).filter(x => !x.moi && po.includes(x.poste)); return l.length ? l : null; };
const F_COULE = { id:'coule', q:'', axe:'phys', titre:"Il coule derrière toi",
  ancre:(m, bas, haut) => {
    for (let k = 0; k < 8; k++){ const mn = ri(Math.max(bas, 20), Math.max(haut, 21)); if (mn > haut || occasEux(m, mn) < 2) continue;
      const l = nomSur(m, mn, ['D']); if (!l) return null;
      const d = l.sort((a, b) => a.niv - b.niv)[0];
      return { min:mn, q:`${d.nom} se fait déborder pour la troisième fois. Il te fait un signe : il veut que tu redescendes.` }; }
    return null; },
  opts:[
    { l:"Redescendre l'aider", p:.68,
      ok:{ t:"À deux, vous l'avez enfermé. Personne ne l'a noté, sauf lui et ton coach.", n:.35, ev:['sauve'], e:{ ligne:2.5, coach:1.5, fit:-6 } },
      ko:{ t:"Tu cours quarante mètres, et il passe quand même entre vous deux.", n:-.2, e:{ fit:-6, ligne:1 } } },
    { l:"Rester devant, et attendre le ballon", p:.36,
      ok:{ t:"Il récupère, il lève la tête, tu es seul. Au fond.", n:0, ev:['but'], e:{ supporters:3, agent:1 } },
      ko:{ t:"Il est passé, ils ont marqué, et il t'a cherché du regard.", n:0, ev:['encaisse'], e:{ ligne:-4, coach:-2 } } } ] };
const F_COLLE = { id:'colle', q:'', axe:'ment', titre:"On te colle un homme",
  ancre:(m, bas, haut) => {
    if ((S.stats.buts || 0) + (S.stats.passes || 0) < 5) return null;
    const d = pick(onzeAdv(advSq(m.adv.nom), 'D')); if (!d) return null;
    const mn = ri(bas, haut), l = nomSur(m, mn, ['A', 'M']); if (!l) return null;
    const a = l.sort((x, y) => y.niv - x.niv)[0];
    return { min:mn, q:`${d.n} ne regarde plus le ballon : il te regarde, toi. Partout où tu vas, il va. ${a.nom}, lui, est tout seul.` }; },
  opts:[
    { l:"L'emmener loin du jeu", p:.58,
      ok:{ t:"Tu l'as promené jusqu'à la ligne de touche. Dans ton dos, il y avait une autoroute.", n:.3, ev:['equipe'], e:{ ligne:2.5, supporters:-1.5 } },
      ko:{ t:"Tu n'as pas touché un ballon, et les autres n'ont rien fait de la place.", n:-.35, e:{ agent:-1 } } },
    { l:"Demander le ballon quand même", p:.36,
      ok:{ t:"Contrôle, crochet, il est resté sur place. Au fond.", n:0, ev:['but'], e:{ supporters:3, agent:1.5 } },
      ko:{ t:"Trois ballons, trois ballons perdus. Il t'a tapé dans le dos, poliment.", n:-.45, e:{ ment:-.8, ligne:-1 } } } ] };
MOMENTS.A.push(F_COULE, F_COLLE); MOMENTS.M.push(F_COULE, F_COLLE);
POUR_TOI.coule = 1; POUR_TOI.colle = 1;

/* ---------- le joueur·euse, dans la semaine ---------- */
const ancienCool = () => S.equipe.filter(j => j.age >= 29 && dispoDe(j)).sort((a, b) => (b.nom === dCapitaine()) - (a.nom === dCapitaine()) || b.age - a.age)[0];
ARRETS.push({ id:'soiree', quand: () => S.moi.age <= 22 && S.journee >= 4 && S.etats.blessure <= 0 && vuT('soiree') < 1 && !(S.vuSoiree >= 2) && !!ancienCool(),
  avant: () => { S.vuSoiree = (S.vuSoiree || 0) + 1; },
  sujet: () => ancienCool(),
  titre: q => `${q.nom} t'attend sur le parking`,
  texte: q => `Il a ${q.age} ans et sa place réservée. « Ce soir on sort, juste quelques-uns. Les petits qui viennent, après, on ne les laisse pas tomber. » Il y a match dans trois jours.`,
  options:[
    { l:"Y aller", liens:{ vestiaire:4.5, coach:-6 }, fit:-12,
      dit:[{ c:'foot', t:"✊ sur le terrain, les anciens te couvriront" }, { c:'risk', t:"🫁 des jambes en moins samedi" }, { c:'risk', t:"🎽 le coach l'apprendra, il apprend tout" }] },
    { l:"« Pas cette semaine »", liens:{ vestiaire:-3, coach:3 },
      dit:[{ c:'foot', t:"🎽 le coach t'a vu partir seul" }, { c:'risk', t:"✊ on ne te le proposera pas deux fois" }] },
    { l:"Y aller, et partir à minuit", terrain:{ k:'soiree' }, fit:-3,
      dit:[{ c:'foot', t:"🕛 un peu des deux, si tu sais te lever" }, { c:'risk', t:"🎲 encore faut-il se lever" }] } ] });
