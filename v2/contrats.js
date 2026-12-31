/* ================== LES CONTRATS, ET CE QUE CHACUN DEVIENT ==================
   Le propriétaire, 28/12/2026 : « il y a une information qui manque dans le Mercato, c'est
   les durées de contrat des joueurs… ça te permet de savoir qui vendre en priorité, qui
   pourra partir libre… et les joueurs qui progressent, qui stagnent, qui régressent… et au
   mercato d'hiver, s'il leur reste six mois, qu'ils puissent négocier avec d'autres clubs ».
   Aucun joueur n'avait de contrat : les arrêts en parlaient, et rien ne le portait.
   - `j.fin` : la dernière saison couverte (le contrat finit en juin de l'année d'après).
     Un joueur d'un autre club n'en stocke pas : `finDe()` le calcule sur son nom, donc il
     ne change pas d'un écran à l'autre et ne pèse rien dans la sauvegarde.
   - En juin (`cFinirContrats()`), ceux qui arrivent au bout prolongent ou partent libres,
     selon ce qu'ils vivent chez toi (`cEnvie()`). L'écran le dit avant, en mots.
   - Prolonger est une décision du mercato : un salaire plus haut et une prime.
   - En janvier, un autre club peut faire signer un des tiens pour juin, et toi un des leurs. */
const CT_DEPARTS_MAX = 3;                       // jamais plus de trois départs libres imprévus par été
const ct3 = v => Math.round(v * 1000) / 1000;
function ctHache(s){ let h = 2166136261; for (const c of s){ h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ h >>> 13) >>> 0; }
/* Un contrat de trois à cinq saisons, renouvelé quand il finit : la dernière saison couverte. */
function finDe(nom, an){ const h = ctHache(nom), cyc = 3 + h % 3, ph = (h >>> 5) % cyc;
  let y = an; while ((y + ph) % cyc) y++; return y; }
/* Ce qu'il signerait aujourd'hui : long quand il est jeune, un an quand il finit. */
function cDuree(j){ return j.age >= 34 ? 1 : j.age >= 32 ? 2 : j.age >= 29 ? 3 : 3 + ctHache(j.nom + 'd') % 3; }
function cFin(j){
  if (j.pret) return S.annee;            // il rentre chez lui en juin
  if (j.fin == null) j.fin = j.recrue ? S.annee + cDuree(j) - 1 : j.centre && j.age <= 20 ? S.annee + 2 : finDe(j.nom, S.annee);
  // « il prolonge », dit par une scène ou une parole tenue : deux saisons de plus que celle-là
  if (j.fidele != null && j.fidele + 2 > j.fin) j.fin = j.fidele + 2;
  return j.fin;
}
function cReste(j){ return cFin(j) - S.annee + 1; }              // les saisons qui restent, celle-ci comprise
const ctHiver = () => S.journee >= J_HIVER;
/* Un contrat court se vend moins cher : dans six mois, il ne vaudra plus rien. */
function cFacteurContrat(reste){ return reste >= 3 ? 1 : reste === 2 ? .92 : ctHiver() ? .55 : .75; }
function cMotFinContrat(fin){ return `juin ${fin + 1}`; }

/* ---------------- ce qu'il pense de rester ---------------- */
/* De 0 à 1 : ce qu'il joue, ce qu'il vaut face au club, l'entente de sa ligne, ses rancunes. */
function cEnvie(j){
  if (j.partJuin || j.retraite || j.pret) return 0;
  const part = S.journee >= 5 ? clamp((j.sMin || 0) / (S.journee * 90), 0, 1)
    : j.prev ? clamp((j.prev.min || 0) / (34 * 90), 0, 1) : .5;
  return clamp(.48 + part * .42 + (S.club.force - j.niv) * .022
    + ((S.lignes[LIGNE_DU_POSTE[j.poste]] || 50) - 50) * .004
    - (j.frustre ? .2 : 0) - Math.min(.3, (j.rancune || 0) * .06)
    + (j.age >= 32 ? .12 : 0) + (j.centre ? .08 : 0) + (j.nom === dCapitaine() ? .12 : 0)
    - Math.min(.2, Math.max(0, cSousPaye(j) - 1.25) * .4) - (j.vexeSal ? .2 : 0), .04, .97);
}
function cMotEnvie(e){ return e >= .75 ? "il veut rester" : e >= .5 ? "il devrait rester" : e >= .3 ? "il hésite" : "il veut partir"; }

/* ---------------- prolonger ---------------- */
/* UN JOUEUR N'A QU'UNE RÉPONSE. Un autre club le demande, et tu décides à côté (le prolonger, le
   vendre, le prêter) : la demande tombe avec ta décision. Elle restait affichée, et une demande
   sans réponse vaut un refus : E. Pascal, prolongé jusqu'en 2046, était parti quand même, à
   moitié prix (le propriétaire, 31/12/2026). */
function cOublierDemande(nom){ const m = S.marche; if (m && m.demandes) m.demandes = m.demandes.filter(d => d.nom !== nom); }
/* Un autre club est déjà sur lui pour juin : le prix de la prolongation est le même partout. */
const cConvoite = j => !!(S.marche && (S.marche.demandes || []).some(d => d.pre && d.nom === j.nom));
/* Ce que ça coûte : plus il hésite, plus il faut payer. `force` : un autre club est déjà sur lui. */
function cPrixProlonger(j, force){
  const e = cEnvie(j), h = force ? .35 : e >= .75 ? .08 : e >= .5 ? .18 : .32;
  const sal = cSalDe(j), v = cValeur(j.niv, j.age);
  // au prix d'aujourd'hui ; à partir de trente ans, il accepte de baisser
  const neuf = ct3(Math.max(cSalMarche(j) * (1 + h), sal * (force || j.age < 30 ? 1 : .7)));
  return { e, h, fin: Math.max(S.annee + cDuree(j), cFin(j) + 1), avant: sal, sal: neuf, plus: Math.max(0, neuf - sal), prime: ct3(v * (force ? .1 : .03 + (1 - e) * .08)) };
}
function cPourquoiPasProlonger(j, force){
  if (j.pret) return "il n'est qu'en prêt";
  if (j.partJuin) return "il a déjà décidé de partir";
  if (j.retraite) return "il raccroche en juin";
  const p = cPrixProlonger(j, force);
  if (!force && p.e < .3) return "il ne veut pas prolonger";
  if (p.prime > (S.marche ? S.marche.budget : 0)) return `il manque ${sous(ct3(p.prime - S.marche.budget))} pour la prime`;
  if (cMasse() + p.plus > cPlafondDur()) return "la masse salariale ne le permet pas";
  return null;
}
function cSignerProlongation(j, force){
  const m = S.marche, p = cPrixProlonger(j, force);
  m.budget = ct3(m.budget - p.prime);
  j.salV = p.sal; delete j.vexeSal;
  j.fin = p.fin; delete j.partJuin; delete j.versJuin;
  cOublierDemande(j.nom);
  bougerForme(j, 1);
  if (p.h >= .3) cBougerLigne(LIGNE_DU_POSTE[j.poste], -1.6);   // le vestiaire apprend le chiffre
  m.deck.forEach(y => { y.faisable = y.prix <= m.budget && cMasse() + y.sal <= cPlafondDur(); });
  return `${j.nom} prolonge jusqu'en ${cMotFinContrat(j.fin)} : ${sous(cSalDe(j))} par an, et ${sous(p.prime)} de prime.`;
}
function cProlonger(nom){
  const m = S.marche, j = cJoueur(nom), f = !!j && cConvoite(j); if (!m || !j || cReste(j) > 2 || j.recrue || cPourquoiPasProlonger(j, f)) return;
  m.dit = cSignerProlongation(j, f); jrn('mercato', m.dit);
  cSyncEffectif(); sauver(); rendreSurPlace();
}

/* ---------------- partir en juin ---------------- */
/* Il s'en va en juin. Libre si son contrat finit ; sinon le club touche la moitié de sa valeur. */
function cPartEnJuin(j){
  if (j.pret) return `Il attend juin pour rentrer à ${j.pret}`;
  j.partJuin = S.annee;
  return cReste(j) <= 1 ? "Il partira libre en juin" : "Il demande son départ : en juin, il s'en ira pour la moitié de sa valeur";
}
function cLibreEnJuin(j){ if (j.pret) return; j.fin = S.annee; j.partJuin = S.annee; }    // une scène a dit « libre » : son contrat finit là
/* Les contrats au bout. Appelé une fois par été, avant que les partants s'en aillent. */
function cFinirContrats(){
  const restes = [], tire = [];
  cTirerRetraites();
  (S.equipe || []).filter(j => !j.partJuin && !j.retraite && !j.pret && cReste(j) <= 1).forEach(j => {
    const e = cEnvie(j); tire.push({ j, part: Math.random() >= e, e }); });
  tire.filter(x => x.part).sort((a, b) => a.e - b.e).forEach((x, i) => { if (i >= CT_DEPARTS_MAX) x.part = false; });
  tire.forEach(({ j, part }) => { if (part) j.partJuin = S.annee; else { j.fin = S.annee + cDuree(j); delete j.salV; delete j.vexeSal; restes.push(j.nom); } });
  return restes;
}
/* Ce que les départs sous contrat ont rapporté : l'argent entre dans la fenêtre d'été. */
/* `prixJuin` : la part de sa valeur quand le départ a été décidé avec toi (gendarme.js, manager.js). */
const cMotJuin = j => !j.prixJuin ? '' : j.prixJuin >= .9 ? 'il cherchait un club, avec ton accord' : 'vendu pour les comptes';
function cEncaisserJuin(j){
  if (cReste(j) <= 1) return 0;
  const brut = ct3(cValeurMarche(j) * (j.prixJuin || .5)), t = S.transfJuin && S.transfJuin.club === S.club.nom ? S.transfJuin : { club:S.club.nom, brut:0 };
  t.brut = ct3(t.brut + brut); S.transfJuin = t;
  return brut;
}
/* Les parties d'avant le 31/12/2026. Un contrat qui court encore ne peut pas avoir été signé
   ailleurs « pour juin » ; et celui qui est déjà parti comme ça a rapporté la moitié de sa
   valeur : le club reçoit l'autre moitié, une fois. */
function cReparerJuin(){
  (S.equipe || []).forEach(j => { if (j.versJuin !== undefined && cReste(j) > 1){ delete j.partJuin; delete j.versJuin; } });
  if (S.juinRepare) return; S.juinRepare = true;
  const e = S.eteClub, an = S.annee - 1; if (!e || e.club !== S.club.nom) return;
  const dit = (nom, mot) => (S.journal || []).findIndex(x => x.annee === an && x.type === 'mercato' && x.txt.startsWith(`${nom} ${mot}`));
  (e.partis || []).filter(x => x.libre && x.brut).forEach(x => {
    const p = dit(x.nom, 'prolonge jusqu'), s = dit(x.nom, 'a signé '); if (p < 0 || s < p) return;
    const du = x.brut, m = S.ecran === 'cmercato' && S.marche && !S.marche.hiver && !S.marche.fini ? S.marche : null;
    x.brut = ct3(du * 2); x.plein = true;
    const t = `${x.nom} avait prolongé : il est payé à son vrai prix, ${sous(x.brut)}.`;
    if (m){ const c = cEncaisserVente(du); m.dit = `${t} ${sous(c)} de plus dans ton budget.`; jrn('mercato', m.dit);
      m.deck.forEach(y => { y.faisable = y.prix <= m.budget && cMasse() + y.sal <= cPlafondDur(); }); }
    else { S.transfJuin = { club:S.club.nom, brut: ct3((S.transfJuin && S.transfJuin.club === S.club.nom ? S.transfJuin.brut : 0) + du) };
      jrn('mercato', `${t} Le reste entre au prochain mercato d'été.`); }
  });
}
function cSoldeJuin(){ const t = S.transfJuin; S.transfJuin = null; return t && t.club === S.club.nom ? t.brut : 0; }

/* ---------------- janvier ---------------- */
/* Un autre club approche ceux dont le contrat finit dans six mois. */
function cTirerPrecontrats(){
  const eqs = toutesLesEquipes().filter(e => e.nom !== S.club.nom);
  return (S.equipe || []).filter(j => !j.partJuin && !j.retraite && !j.pret && !j.recrue && j.age <= 33 && cReste(j) <= 1 && j.niv >= S.club.force - 6)
    .filter(j => Math.random() < clamp(1.25 - cEnvie(j), .15, .85))
    .sort((a, b) => b.niv - a.niv).slice(0, 2)
    .map(j => {
      const l = eqs.filter(e => j.niv > (e.sq.filter(y => y.p === j.poste).sort((a, b) => b.v - a.v)[FORMATION[j.poste] - 1] || { v:99 }).v);
      const e = l.length && Math.random() < .65 ? tirerPoids(l, y => Math.max(1, y.force - 35)) : null;
      return { nom:j.nom, poste:j.poste, age:j.age, niv:j.niv, tit: cMonOnze(j.poste) <= j.niv, vers: e ? e.nom : null,
        veut:true, pre:true, prix: ct3(cPrixVente(j) * rnd(.85, 1.1)) };
    });
}
function cLaisserPre(d){
  const j = cJoueur(d.nom); if (j){ j.partJuin = S.annee; j.versJuin = d.vers || ''; }
  if (d.tit) S.liens.supporters = clamp(S.liens.supporters - 3);
  return `${d.nom} a signé ${d.vers ? `à ${d.vers}` : "à l'étranger"} pour juin. Il finit la saison chez toi, et il ne rapportera rien.`;
}
/* Et toi, le même geste chez les autres : il arrive en juin, sans indemnité, mieux payé. */
const CT_PRE_MAX = 2, CT_PRE_SAL = 1.2;
function cPrecontrats(){ return (S.precontrats || []).filter(p => p.club === S.club.nom); }
function cPourquoiPasPre(x){
  const l = cPrecontrats(), prets = cPretes(), partants = (S.equipe || []).filter(j => j.partJuin || cReste(j) <= 1);
  if (l.length >= CT_PRE_MAX) return "tu en as déjà deux pour juin";
  if ((S.equipe || []).length - partants.length + l.length + prets.length >= C_CAP_EFFECTIF) return "ton groupe serait trop plein en juin";
  const masse = cMasse() - partants.reduce((t, j) => t + cSalDe(j), 0) + l.reduce((t, p) => t + p.sal, 0) + prets.reduce((t, p) => t + cSalDe(p.j), 0);
  return masse + x.sal * CT_PRE_SAL > cPlafondDur() ? "la masse salariale ne le permet pas" : null;
}
function cSignerJuin(){
  const m = S.marche, x = cCibleCourante(); if (!m || !x || !x.finit || x.demande || cPourquoiPasPre(x)) return;
  const e = toutesLesEquipes().find(y => y.nom === x.de);
  const p = clamp(.6 + (S.club.force - (e ? e.force : S.club.force)) * .03 + cRelais() * .15 + (x.cle === 'ancien' ? .3 : 0), .25, .95);
  if (Math.random() < p){
    m.deck.splice(m.idx, 1); if (m.idx >= m.deck.length) m.idx = Math.max(0, m.deck.length - 1);
    S.precontrats = cPrecontrats().concat({ nom:x.nom, de:x.de, poste:x.poste, sal: ct3(x.sal * CT_PRE_SAL), club:S.club.nom });
    m.dit = `${x.nom} a signé pour juin. Il finit la saison à ${x.de}, et il arrivera libre.`;
  } else { m.dit = `${x.nom} a dit non : il veut comparer les offres jusqu'en juin.`; cRater(x, "Il n'a pas voulu signer pour juin : il compare les offres."); }
  jrn('mercato', m.dit); sauver(); rendreSurPlace('.mdit, .gens');
}
/* Juin : ils arrivent vraiment, et leur club les perd. */
function cArriveesJuin(){
  const venus = [];
  cPrecontrats().forEach(p => {
    const e = toutesLesEquipes().find(y => y.nom !== S.club.nom && y.sq.some(j => j.n === p.nom)); if (!e) return;
    const i = e.sq.findIndex(j => j.n === p.nom), v = e.sq[i]; e.sq.splice(i, 1); e.force = forceEffectif(e.sq);
    const j = { nom:v.n, poste:v.p, age:v.a, niv: Math.round(v.v), pot:v.t, forme:0, blesse:0, susp:0, prog:0, note:null, arr:S.annee + 1, tc:0 };
    j.fin = S.annee + cDuree(j);
    j.salV = p.sal; j.adapt = cTirerAdaptation(p);
    S.equipe.push(j); venus.push({ nom:j.nom, de:e.nom });
  });
  S.precontrats = [];
  if (venus.length) cSyncEffectif();
  return venus;
}
/* Août : chacun a un contrat qui court, et la photo de son niveau pour dire où il va. */
function cOuvrirContrats(){
  (S.equipe || []).forEach(j => { if (j.fin != null && j.fin < S.annee) j.fin = finDe(j.nom, S.annee); cFin(j);
    if (j.arr !== S.annee) delete j.adapt;
    j.aout1 = j.aout0; j.aout0 = j.niv; });
  cTirerRetraites(); cFixerSalaires();
}

/* ================== LE SALAIRE SIGNÉ, LA RETRAITE, LA PLACE, L'ADAPTATION ==================
   Quatre manques (28/12/2026, « les 3 premières sont bien, la 4e aussi ») : le salaire suivait
   le niveau chaque été malgré le contrat ; un vétéran pouvait raccrocher l'été même où l'on
   venait de payer sa prime ; une recrue ne demandait rien sur sa place ; elle était à son
   niveau dès le premier jour. */
function cFixerSalaires(){
  (S.equipe || []).forEach(j => {
    if (j.salV == null){ j.salV = ct3(cSalMarche(j)); delete j.salX; }
    j.salV = Math.max(j.salV, ct3(salaireMin(S.division || 1, j.age) * (j.centre && j.age <= 22 ? .5 : 1))); });
}
/* Une descente fait tomber les salaires avec les recettes : la clause est dans tous les contrats. */
function cClauseDescente(k){
  k = clamp(k, .4, 1); (S.equipe || []).forEach(j => { if (j.salV != null) j.salV = ct3(j.salV * k); });
  if (k < .97) jrn('mercato', `La descente fait baisser les salaires de ${Math.round((1 - k) * 100)} % : c'est écrit dans les contrats.`);
}
const cSousPaye = j => j.salV > 0 ? cSalMarche(j) / j.salV : 1;       // ce qu'il vaut, sur ce qu'il touche

/* ---------------- « je vaux plus que ça » ---------------- */
const CT_AUGM = 1.25;
function cVeutAugmentation(){
  if (S.journee < 5 || S.journee > 30 || S.augAn === S.annee) return null;
  const j = (S.equipe || []).filter(j => !j.partJuin && !j.retraite && cReste(j) >= 2 && dispoDe(j)
      && j.augAn !== S.annee && cSousPaye(j) >= CT_AUGM && (j.sMin || 0) >= S.journee * 90 * .35)
    .sort((a, b) => cSalMarche(b) - cSalMarche(a))[0];
  if (!j) return null;
  const mieux = S.equipe.filter(x => x !== j && x.niv < j.niv - 1 && cSalDe(x) > cSalDe(j) * 1.3).sort((a, b) => cSalDe(b) - cSalDe(a))[0];
  return { nom:j.nom, sal: cSalDe(j), oui: ct3(cSalMarche(j) * .9), duree: ct3(cSalMarche(j) * 1.05), fin: cFin(j),
    autre: mieux ? mieux.nom : null, salAutre: mieux ? cSalDe(mieux) : 0 };
}
const ctPlus = (c, v) => { const p = v - c.sal, trop = cMasse() + p > cPlafondDur();
  return { c:'risk', t:`🧾 ${sous(ct3(p))} de salaires en plus${trop ? ', et la direction trouvera que c\'est trop' : ''}` }; };
const CARRET_AUGMENT = { id:'augment', quand: () => !!cVeutAugmentation(),
  titre: s => `${s} a sorti son contrat`, sujet: () => (cVeutAugmentation() || {}).nom, cible: () => cVeutAugmentation(),
  texte: (s, c) => `« Quand j'ai signé, je n'étais pas ce joueur-là. » Il touche ${sous(c.sal)} par an, jusqu'en ${cMotFinContrat(c.fin)}.${
    c.autre ? ` ${c.autre}, moins bon que lui, touche ${sous(c.salAutre)}, et il le sait.` : ' Ailleurs, on le paierait bien plus.'}`,
  options:[],
  opts: (s, c) => [
    { l:`L'augmenter : ${sous(c.oui)} par an`, augment:{ sal:c.oui }, ligne:-1.2,
      dits:[{ c:'foot', t:"💪 il se sent reconnu" }, ctPlus(c, c.oui), { c:'risk', t:"✊ le vestiaire apprendra le chiffre" }] },
    { l:`${sous(c.duree)}, s'il signe jusqu'en ${cMotFinContrat(c.fin + 2)}`, augment:{ sal:c.duree, fin:c.fin + 2 }, ligne:-1.6,
      dits:[{ c:'foot', t:"📄 deux ans de plus avec lui" }, ctPlus(c, c.duree), { c:'risk', t:"✊ le vestiaire apprendra le chiffre" }] },
    { l:"« Tu as signé, tu honores »", augment:{ non:true }, ligne:1.4,
      dits:[{ c:'foot', t:"✊ un contrat vaut pour tout le monde" }, { c:'risk', t:"😤 il s'en souviendra au moment de prolonger" }] }] };
function cAugmenter(j, a){
  j.augAn = S.annee; S.augAn = S.annee;
  if (a.non){
    j.vexeSal = true; bougerForme(j, -2); j.rancune = Math.min(6, (j.rancune || 0) + 1.5);
    const t = Math.random() < .2 ? `${j.nom} a rangé son contrat. ${cPartEnJuin(j)}.` : `${j.nom} a rangé son contrat sans un mot.`;
    jrn('vestiaire', t); return t;
  }
  const trop = cMasse() + a.sal - cSalDe(j) > cPlafondDur();
  j.salV = a.sal; if (a.fin) j.fin = a.fin; delete j.vexeSal; bougerForme(j, 2);
  if (trop) S.liens.direction = clamp(S.liens.direction - 6);
  const t = `${j.nom} touche maintenant ${sous(a.sal)} par an${a.fin ? `, jusqu'en ${cMotFinContrat(a.fin)}` : ''}.${trop ? " La direction a compté : c'est au-dessus de ce qu'elle tolère." : ''}`;
  jrn('mercato', t); return t;
}

/* ---------------- la dernière saison ---------------- */
/* Tirée une fois par an, avant le mercato : on ne paie plus une prime à quelqu'un qui arrête. */
function cTirerRetraites(){
  if (S.retAn === S.annee) return; S.retAn = S.annee;
  const l = (S.equipe || []).filter(j => !j.partJuin && !j.pret && !j.recrue && (j.age >= 36 || j.age >= 32 && !j.recul && cReste(j) <= 1 && Math.random() < .35));
  l.forEach(j => { j.retraite = S.annee; });
  if (l.length) jrn('vestiaire', `${etListe(l.map(j => `${j.nom} (${j.age} ans)`))} ${l.length > 1 ? 'annoncent que ce sera leur' : 'annonce que ce sera sa'} dernière saison.`);
}

/* ---------------- sa place ---------------- */
/* Un joueur au niveau de ton onze veut savoir s'il vient pour jouer. */
const CT_BATTRE = 1.12;
function cVeutPlace(x){ return x.cle !== 'centre' && x.cle !== 'pret' && x.poste !== 'G' && x.age >= 21 && x.gain >= -1; }
function cPlacePrise(po){
  const promis = new Set(cParoles().map(p => p.nom));
  const x = cBase().onze.filter(y => y.poste === po && !promis.has(y.nom)).sort((a, b) => a.niv - b.niv)[0]; return x ? x.nom : null;
}
function cPourquoiPasTitulaire(){ return cParoles().length >= C_PAROLE.max ? 'tu as déjà donné ta parole à deux joueurs' : null; }
/* Il vient sans promesse : plus cher, et il peut dire non. Rend faux s'il ne signe pas. */
function cSeBattre(x){
  const m = S.marche, avant = x.sal; x.sal = ct3(x.sal * CT_BATTRE);
  if (cBlocages(x).length){ x.sal = avant; return false; }
  const non = x.cle === 'ancien' ? 0 : clamp(.14 + (x.gain >= 4 ? .14 : 0) + (x.niv > S.club.force + 4 ? .08 : 0) - cRelais() * .08, .05, .4);
  if (Math.random() >= non) return true;
  m.dit = `${x.nom} ne vient pas pour regarder. Il signera là où on lui garde une place.`; jrn('mercato', m.dit);
  cRater(x, "Il voulait une place de titulaire.");
  return false;
}
/* Les boutons pour le faire signer : un seul d'ordinaire, deux quand il demande sa place. */
function cSignerHTML(x, bloque){
  if (bloque || x.demande || !cVeutPlace(x)) return `<button class="btn" onclick="cRecruter()" ${bloque ? 'disabled style="opacity:.45"' : ''}>${x.demande ? 'Accepter et signer' : x.cle === 'pret' ? 'Le prendre en prêt' : 'Recruter'}</button>`;
  const non = cPourquoiPasTitulaire(), qui = cPlacePrise(x.poste), cher = ct3(x.sal * CT_BATTRE), trop = cMasse() + cher > cPlafondDur();
  return `<h3>« Je viens pour jouer, ou pour m'asseoir ? »</h3><div class="deux">
    <button onclick="cRecruter('titulaire')" ${non ? 'disabled' : ''}>« Tu seras titulaire »<small>${non ? esc(non) : `${esc(sous(x.sal))}/an${qui ? `, et ${esc(qui)} l'apprendra` : ''}`}</small></button>
    <button onclick="cRecruter('place')" ${trop ? 'disabled' : ''}>« Gagne ta place »<small>${trop ? 'trop de salaires' : `${esc(sous(cher))}/an, ${x.cle === 'ancien' ? 'il te suit quand même' : 'il peut dire non'}`}</small></button></div>`;
}

/* ---------------- ses marques ---------------- */
/* Des points de niveau en moins le temps de s'installer : plus souvent quand on change de pays. */
function cTirerAdaptation(x){
  const p = x.cle === 'ancien' || x.cle === 'centre' ? 0 : !x.de && x.cle !== 'libre' ? .55 : .2;
  return Math.random() < p ? Math.round(rnd(2, 3.5) * 10) / 10 : undefined;
}
function cVivreAdaptation(j){
  if (!j.adapt) return;
  j.adapt = Math.round((j.adapt - .1) * 100) / 100;
  if (j.adapt <= 0){ delete j.adapt; bougerForme(j, 1); jrn('vestiaire', `${j.nom} a trouvé ses marques.`); }
}

/* ================== IL PEUT PROGRESSER, IL STAGNE, IL DÉCLINE ==================
   Une indication, pas une garantie (le propriétaire, 28/12/2026 : « on n'est jamais sûr de
   leur progression »). « Peut » : ce que son âge et sa marge laissent espérer. Sans « peut » :
   ce qu'on a vraiment vu depuis un an. L'année qui vient garde sa part de hasard (`anneeDe()`). */
function cTend(j){
  const reste = Math.max(0, (j.pot == null ? j.niv : j.pot) - j.niv), c = courbeAge(j.age + 1);
  const g = c > 0 ? Math.min(c, reste) : c, d = j.aout1 == null ? null : j.niv - j.aout1;
  if (g >= .9) return { g, ...(d == null ? { ico:'📈', cls:'', mot:'peut progresser' }
      : d >= 1 ? { ico:'📈', cls:'up', mot:'progresse' } : { ico:'➡️', cls:'', mot:'stagne, peut repartir' }),
    long: reste >= 7 ? "Il peut beaucoup progresser" : reste >= 3 ? "Il peut encore progresser" : "Il lui reste un peu de marge" };
  if (g > -.9) return { g, ...(d != null && d >= 2 ? { ico:'📈', cls:'up', mot:'a bien progressé' }
      : d != null && d <= -1 ? { ico:'📉', cls:'down', mot:'moins performant' }
      : { ico:'➡️', cls:'', mot: j.age > 25 ? 'à son meilleur niveau' : d == null ? 'peu de marge' : 'stagne' }),
    long: j.age <= 25 ? "Il a sans doute atteint son niveau" : "Il est à son meilleur niveau" };
  return { g, ...(d != null && d <= -1 ? { ico:'📉', cls:'down', mot:'moins performant' }
      : d != null ? { ico:'➡️', cls:'', mot:'tient son niveau' } : { ico:'📉', cls:'', mot:'peut décliner' }),
    long: g > -2.5 ? "Il peut commencer à décliner" : "Il risque d'être moins performant chaque année" };
}

/* ---------------- à l'écran ---------------- */
/* Ce qui reste d'un contrat, en durée puis en date (« un peu plus clair, un peu plus précis »). */
function cMotReste(r){
  if (ctHiver()) return r <= 1 ? '6 mois' : `${r - 1} an${r > 2 ? 's' : ''} et demi`;
  return r <= 1 ? 'dernière année' : `${r} ans`;
}
/* La ligne commune à toutes les tuiles de l'effectif. */
function cLigneSuivi(j){
  const t = cTend(j), r = cReste(j);
  return `<span class="c"><span class="${t.cls}">${t.ico} ${t.mot}</span>${j.pret ? `<span class="moyen">🔄 prêté par ${esc(j.pret)}, jusqu'en juin</span>` : j.retraite ? `<span class="court">🏁 raccroche en ${cMotFinContrat(S.annee)}</span>`
    : `<span class="${r <= 1 ? 'court' : r === 2 ? 'moyen' : ''}">📄 ${cMotReste(r)} (${cMotFinContrat(cFin(j))})</span>`}${j.adapt > 0 ? '<span class="moyen">🧭 s\'adapte encore</span>' : ''}</span>`;
}
/* Au mercato : ce qui arrive si on ne fait rien, et ce que coûte une prolongation. */
function cProlongerHTML(j){
  const r = cReste(j);
  if (r > 2 || j.recrue || j.retraite || j.pret) return '';
  if (j.partJuin) return `<span class="m"><span class="sub">🚪 ${j.versJuin !== undefined ? `Il a signé ${j.versJuin ? `à ${esc(j.versJuin)}` : "à l'étranger"} : il part libre en juin` : r <= 1 ? 'Il a décidé de partir : libre en juin' : 'Il a demandé son départ : il part en juin, à moitié prix'}</span></span>`;
  const f = cConvoite(j), p = cPrixProlonger(j, f), non = cPourquoiPasProlonger(j, f);
  const sans = f ? `<b>Sans rien faire</b>, il signe ailleurs pour juin.` : r <= 1 ? `<b>Sans rien faire</b>, en juin : ${cMotEnvie(p.e)}.` : p.e < .5 ? `Pour la suite, ${cMotEnvie(p.e)}.` : '';
  const refus = non === "il ne veut pas prolonger";
  return `<span class="m"><span class="sub">${sans ? sans + '<br>' : ''}${refus ? 'Il refuse de prolonger : le vendre, ou le perdre libre.'
    : `<b>Prolonger jusqu'en ${cMotFinContrat(p.fin)}</b> : ${esc(sous(p.avant))} → ${esc(sous(p.sal))} par an, et ${esc(sous(p.prime))} de prime.${non ? ` <span class="court">⛔ ${esc(non)}</span>` : ''}`}</span>${non ? '' :
    `<button class="mini" onclick="cProlonger('${j.nom.replace(/'/g, "\\'")}')">Prolonger</button>`}</span>`;
}
function cFinsHTML(){
  const rac = (S.equipe || []).filter(j => j.retraite), fin = rac.length ? `<p class="sub" style="margin:0 0 8px">🏁 ${esc(etListe(rac.map(j => j.nom)))} ${rac.length > 1 ? 'jouent leur' : 'joue sa'} dernière saison.</p>` : '';
  const l = (S.equipe || []).filter(j => cReste(j) <= 1 && !j.partJuin && !j.retraite && !j.pret).map(j => ({ n:j.nom, e:cEnvie(j) })).sort((a, b) => a.e - b.e);
  if (!l.length) return fin;
  const g = [[x => x.e < .3, 'veulent partir', 'veut partir'], [x => x.e >= .3 && x.e < .5, 'hésitent', 'hésite'], [x => x.e >= .5, 'devraient rester', 'devrait rester']]
    .map(([f, pl, un]) => { const k = l.filter(f); return k.length ? `<div>${esc(etListe(k.map(x => x.n)))} ${k.length > 1 ? pl : un}.</div>` : ''; }).join('');
  return `${fin}<div class="sub" style="margin:0 0 8px">📄 <b>${l.length > 1 ? `${l.length} contrats finissent` : 'Un contrat finit'} en ${cMotFinContrat(S.annee)}</b>, et ${l.length > 1 ? 'ils peuvent' : 'il peut'} partir libre${l.length > 1 ? 's' : ''} :${g}</div>`;
}
/* Sur un dossier : le contrat qu'il a, et celui qu'il signerait. */
/* « 3 ans, juin 2021 » : ce qu'il signerait, et ce qu'il lui reste ailleurs. */
function cContratDossier(x){
  if (x.cle === 'pret') return { k:'Le prêt', v:"Jusqu'en juin", s:`puis il rentre à ${esc(x.de)}` };
  const h = S.marche && S.marche.hiver, ans = cDuree(x) + (h ? .5 : 0), r = x.fin == null ? null : x.fin - S.annee + 1;
  return { k:'Avec toi', v:`${Math.floor(ans)} an${ans >= 2 ? 's' : ''}${ans % 1 ? ' et demi' : ''}`, s: r == null ? '' : `chez lui, ${esc(cMotReste(r))}` };
}
function cJuinHTML(x){
  if (!x.finit || x.demande) return '';
  const non = cPourquoiPasPre(x);
  return `<button onclick="cSignerJuin()" ${non ? 'disabled' : ''}>Le faire signer pour juin<small>${non ? esc(non) : `gratuit, ${esc(sous(ct3(x.sal * CT_PRE_SAL)))}/an, il peut dire non`}</small></button>`;
}
function cPreHTML(d, i){
  const j = cJoueur(d.nom); if (!j) return '';
  const po = POSTES.find(p => p.id === d.poste), p = cPrixProlonger(j, true), non = cPourquoiPasProlonger(j, true);
  const qui = d.vers || "Un club étranger";
  return `<div class="demande"><b>${esc(qui)} veut faire signer ${esc(d.nom)} pour juin</b>
    <span class="sub">${esc(po ? po.nom.toLowerCase() : d.poste)}, ${d.age} ans${d.tit ? ', titulaire' : ''}. Il lui reste six mois de contrat : il a le droit, et tu ne toucheras rien.</span>
    <div class="row" style="margin-top:8px">
      <button class="opt" style="flex:1" onclick="cDemande(${i},'aligne')" ${non ? 'disabled' : ''}><span class="ico">✍️</span><span><b>Le prolonger maintenant</b><span class="sub">${
        non ? esc(non) : `${esc(sous(p.sal))} par an, prime ${esc(sous(p.prime))} · le vestiaire saura combien`}</span></span></button>
      <button class="opt" style="flex:1" onclick="cDemande(${i},'ok')"><span class="ico">💶</span><span><b>Le vendre tout de suite</b><span class="sub">${esc(sous(cNetVente(d.prix)))} pour ton budget · tu finis sans lui</span></span></button>
      <button class="opt" style="flex:1" onclick="cDemande(${i},'non')"><span class="ico">⏳</span><span><b>Le garder jusqu'en juin</b><span class="sub">il part libre</span></span></button>
    </div></div>`;
}
function cAideContrats(){
  return [
    { t:"Les contrats", l:[
      "Le salaire signé ne bouge plus jusqu'au bout du contrat. Un joueur qui devient bien meilleur que sa paie viendra te demander une augmentation.",
      "🏁 : il joue sa dernière saison, et il l'annonce dès l'été. On ne le prolonge plus.",
      "📄 dit ce qu'il reste du contrat, et quand il finit. Un contrat court se vend moins cher : un peu moins à deux ans, nettement moins la dernière saison, presque la moitié en janvier.",
      "Tu peux prolonger ceux qui ont deux saisons ou moins : un salaire plus haut et une prime prise sur ton budget. Plus il hésite, plus c'est cher.",
      "Sans prolongation, il décide seul en juin : ce qu'il joue, le niveau du club, l'entente de sa ligne. Il reste, ou il part libre.",
      "En janvier, un joueur à six mois de la fin peut signer ailleurs pour juin. Tu peux faire pareil chez les autres clubs. Si tu le prolonges, il reste, c'est réglé.",
      "Un joueur sous contrat qui demande son départ (une parole trahie, une augmentation refusée) s'en va en juin pour la moitié de sa valeur. Le vendre avant rapporte plus."] },
    { t:"La place d'une recrue", l:["Un bon joueur veut savoir s'il vient pour jouer. Lui promettre le onze t'engage comme n'importe quelle parole, et celui dont il prend la place l'apprend. Refuser de promettre coûte un salaire plus haut, et il peut dire non.",
      "🧭 : certaines recrues mettent quelques semaines à s'adapter, surtout quand elles viennent d'un autre pays. Elles jouent un peu en dessous de leur niveau. Les faire jouer et « Intégrer les nouveaux » vont plus vite."] },
    { t:"📈 ➡️ 📉", l:["Une tendance, jamais une garantie. « Peut progresser », « peut décliner » : ce que son âge et sa marge laissent attendre. « Progresse », « stagne », « moins performant » : ce qu'on a vu depuis un an.",
      "Un joueur peut passer une année pour rien, ou exploser. Chez toi, un jeune qui joue a plus de chances de progresser qu'un jeune sur le banc."] }, cAidePrets()];
}
CARRETS.push(CARRET_AUGMENT);
