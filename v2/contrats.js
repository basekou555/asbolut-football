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
  if (j.partJuin) return 0;
  const part = S.journee >= 5 ? clamp((j.sMin || 0) / (S.journee * 90), 0, 1)
    : j.prev ? clamp((j.prev.min || 0) / (34 * 90), 0, 1) : .5;
  return clamp(.48 + part * .42 + (S.club.force - j.niv) * .022
    + ((S.lignes[LIGNE_DU_POSTE[j.poste]] || 50) - 50) * .004
    - (j.frustre ? .2 : 0) - Math.min(.3, (j.rancune || 0) * .06)
    + (j.age >= 32 ? .12 : 0) + (j.centre ? .08 : 0) + (j.nom === dCapitaine() ? .12 : 0), .04, .97);
}
function cMotEnvie(e){ return e >= .75 ? "il veut rester" : e >= .5 ? "il devrait rester" : e >= .3 ? "il hésite" : "il veut partir"; }

/* ---------------- prolonger ---------------- */
/* Ce que ça coûte : plus il hésite, plus il faut payer. `force` : un autre club est déjà sur lui. */
function cPrixProlonger(j, force){
  const e = cEnvie(j), h = force ? .35 : e >= .75 ? .08 : e >= .5 ? .18 : .32;
  const sal = cSalDe(j), v = cValeur(j.niv, j.age);
  const neuf = ct3(cSalDe({ ...j, salX: clamp((j.salX || 1) * (1 + h), .6, 1.8) }));
  return { e, h, ans: cDuree(j), sal: neuf, plus: Math.max(0, neuf - sal), prime: ct3(v * (force ? .1 : .03 + (1 - e) * .08)) };
}
function cPourquoiPasProlonger(j, force){
  if (j.partJuin) return "il a déjà décidé de partir";
  const p = cPrixProlonger(j, force);
  if (!force && p.e < .3) return "il ne veut pas prolonger";
  if (p.prime > (S.marche ? S.marche.budget : 0)) return `il manque ${sous(ct3(p.prime - S.marche.budget))} pour la prime`;
  if (cMasse() + p.plus > cPlafondDur()) return "la masse salariale ne le permet pas";
  return null;
}
function cSignerProlongation(j, force){
  const m = S.marche, p = cPrixProlonger(j, force);
  m.budget = ct3(m.budget - p.prime);
  j.salX = ct3(clamp((j.salX || 1) * (1 + p.h), .6, 1.8));
  j.fin = S.annee + p.ans; delete j.partJuin; delete j.versJuin;
  bougerForme(j, 1);
  if (p.h >= .3) cBougerLigne(LIGNE_DU_POSTE[j.poste], -1.6);   // le vestiaire apprend le chiffre
  m.deck.forEach(y => { y.faisable = y.prix <= m.budget && cMasse() + y.sal <= cPlafondDur(); });
  return `${j.nom} prolonge jusqu'en ${cMotFinContrat(j.fin)} : ${sous(cSalDe(j))} par an, et ${sous(p.prime)} de prime.`;
}
function cProlonger(nom){
  const m = S.marche, j = cJoueur(nom); if (!m || !j || cReste(j) > 2 || j.recrue || cPourquoiPasProlonger(j)) return;
  m.dit = cSignerProlongation(j); jrn('mercato', m.dit);
  cSyncEffectif(); sauver(); rendreSurPlace();
}

/* ---------------- partir en juin ---------------- */
/* Il s'en va en juin. Libre si son contrat finit ; sinon le club touche la moitié de sa valeur. */
function cPartEnJuin(j){
  j.partJuin = S.annee;
  return cReste(j) <= 1 ? "Il partira libre en juin" : "Il demande son départ : en juin, il s'en ira pour la moitié de sa valeur";
}
function cLibreEnJuin(j){ j.fin = S.annee; j.partJuin = S.annee; }    // une scène a dit « libre » : son contrat finit là
/* Les contrats au bout. Appelé une fois par été, avant que les partants s'en aillent. */
function cFinirContrats(){
  const restes = [], tire = [];
  (S.equipe || []).filter(j => !j.partJuin && cReste(j) <= 1).forEach(j => {
    const e = cEnvie(j); tire.push({ j, part: Math.random() >= e, e }); });
  tire.filter(x => x.part).sort((a, b) => a.e - b.e).forEach((x, i) => { if (i >= CT_DEPARTS_MAX) x.part = false; });
  tire.forEach(({ j, part }) => { if (part) j.partJuin = S.annee; else { j.fin = S.annee + cDuree(j); restes.push(j.nom); } });
  return restes;
}
/* Ce que les départs sous contrat ont rapporté : l'argent entre dans la fenêtre d'été. */
function cEncaisserJuin(j){
  if (cReste(j) <= 1) return 0;
  const brut = ct3(cValeurMarche(j) * .5), t = S.transfJuin && S.transfJuin.club === S.club.nom ? S.transfJuin : { club:S.club.nom, brut:0 };
  t.brut = ct3(t.brut + brut); S.transfJuin = t;
  return brut;
}
function cSoldeJuin(){ const t = S.transfJuin; S.transfJuin = null; return t && t.club === S.club.nom ? t.brut : 0; }

/* ---------------- janvier ---------------- */
/* Un autre club approche ceux dont le contrat finit dans six mois. */
function cTirerPrecontrats(){
  const eqs = toutesLesEquipes().filter(e => e.nom !== S.club.nom);
  return (S.equipe || []).filter(j => !j.partJuin && !j.recrue && j.age <= 33 && cReste(j) <= 1 && j.niv >= S.club.force - 6)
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
  const l = cPrecontrats(), partants = (S.equipe || []).filter(j => j.partJuin || cReste(j) <= 1);
  if (l.length >= CT_PRE_MAX) return "tu en as déjà deux pour juin";
  if ((S.equipe || []).length - partants.length + l.length >= C_CAP_EFFECTIF) return "ton groupe serait trop plein en juin";
  const masse = cMasse() - partants.reduce((t, j) => t + cSalDe(j), 0) + l.reduce((t, p) => t + p.sal, 0);
  return masse + x.sal * CT_PRE_SAL > cPlafondDur() ? "la masse salariale ne le permet pas" : null;
}
function cSignerJuin(){
  const m = S.marche, x = cCibleCourante(); if (!m || !x || !x.finit || x.demande || cPourquoiPasPre(x)) return;
  const e = toutesLesEquipes().find(y => y.nom === x.de);
  const p = clamp(.6 + (S.club.force - (e ? e.force : S.club.force)) * .03 + cRelais() * .15 + (x.cle === 'ancien' ? .3 : 0), .25, .95);
  m.deck.splice(m.idx, 1); if (m.idx >= m.deck.length) m.idx = Math.max(0, m.deck.length - 1);
  if (Math.random() < p){
    S.precontrats = cPrecontrats().concat({ nom:x.nom, de:x.de, poste:x.poste, sal: ct3(x.sal * CT_PRE_SAL), club:S.club.nom });
    m.dit = `${x.nom} a signé pour juin. Il finit la saison à ${x.de}, et il arrivera libre.`;
  } else m.dit = `${x.nom} a dit non : il veut comparer les offres jusqu'en juin.`;
  jrn('mercato', m.dit); sauver(); rendre();
}
/* Juin : ils arrivent vraiment, et leur club les perd. */
function cArriveesJuin(){
  const venus = [];
  cPrecontrats().forEach(p => {
    const e = toutesLesEquipes().find(y => y.nom !== S.club.nom && y.sq.some(j => j.n === p.nom)); if (!e) return;
    const i = e.sq.findIndex(j => j.n === p.nom), v = e.sq[i]; e.sq.splice(i, 1); e.force = forceEffectif(e.sq);
    const j = { nom:v.n, poste:v.p, age:v.a, niv: Math.round(v.v), pot:v.t, forme:0, blesse:0, susp:0, prog:0, note:null };
    j.fin = S.annee + cDuree(j);
    const base = cSalDe(j), k = base > 0 ? p.sal / base : 1; if (Math.abs(k - 1) > .02) j.salX = ct3(clamp(k, .6, 1.8));
    S.equipe.push(j); venus.push({ nom:j.nom, de:e.nom });
  });
  S.precontrats = [];
  if (venus.length) cSyncEffectif();
  return venus;
}
/* Août : chacun a un contrat qui court, et la photo de son niveau pour dire où il va. */
function cOuvrirContrats(){
  (S.equipe || []).forEach(j => { if (j.fin != null && j.fin < S.annee) j.fin = finDe(j.nom, S.annee); cFin(j);
    j.aout1 = j.aout0; j.aout0 = j.niv; });
}

/* ================== IL PROGRESSE, IL STAGNE, IL BAISSE ==================
   Lu dans ce que le moteur fera vraiment l'été prochain (`courbeAge()`, bornée par ce qui
   lui reste à prendre), et dans ce qu'il a fait depuis un an. En mots, jamais en chiffre. */
function cTend(j){
  const reste = Math.max(0, (j.pot == null ? j.niv : j.pot) - j.niv), c = courbeAge(j.age + 1);
  const g = c > 0 ? Math.min(c, reste) : c, d = j.aout1 == null ? null : j.niv - j.aout1;
  if (g >= .9) return { g, ico:'📈', cls:'up', mot: d != null && d >= 1 ? 'progresse' : 'va progresser',
    long: reste >= 7 ? "Il va progresser, et longtemps" : reste >= 3 ? "Il va encore progresser" : "Il lui reste un peu de marge" };
  if (g > -.9) return d != null && d >= 2 ? { g, ico:'📈', cls:'up', mot:'a bien progressé', long:"Il a bien progressé, il arrive au bout" }
    : { g, ico:'➡️', cls:'', mot: j.age <= 25 ? 'stagne' : 'à son sommet',
      long: j.age <= 25 ? "Il ne progresse plus" : "Il est à son meilleur niveau" };
  return g > -2.5 ? { g, ico:'📉', cls:'down', mot:'commence à baisser', long:"Il commence à baisser" }
    : { g, ico:'📉', cls:'down', mot:'baisse', long:"Il baisse chaque année" };
}

/* ---------------- à l'écran ---------------- */
/* La ligne commune à toutes les tuiles de l'effectif. */
function cLigneSuivi(j){
  const t = cTend(j), r = cReste(j);
  return `<span class="c"><span class="${t.cls}">${t.ico} ${t.mot}</span><span class="${r <= 1 ? 'court' : ''}">📄 ${
    r <= 1 ? (ctHiver() ? 'plus que six mois' : 'finit en juin') : cMotFinContrat(cFin(j))}</span></span>`;
}
/* Au mercato : prolonger, et ce qu'il en pense quand son contrat finit. */
function cProlongerHTML(j){
  const r = cReste(j);
  if (r > 2 || j.recrue) return '';
  if (j.partJuin) return `<span class="m"><span class="sub">🚪 ${j.versJuin !== undefined ? `il a signé ${j.versJuin ? `à ${esc(j.versJuin)}` : "à l'étranger"} pour juin` : r <= 1 ? 'il part libre en juin' : 'il part en juin'}</span></span>`;
  const p = cPrixProlonger(j), non = cPourquoiPasProlonger(j);
  const avis = r <= 1 || p.e < .5 ? `${cMotEnvie(p.e)} · ` : '';
  return `<span class="m"><span class="sub">${avis}${non ? esc(non === "il ne veut pas prolonger" ? "il ne signera pas" : non)
    : `${esc(sous(p.sal))}/an, prime ${esc(sous(p.prime))}`}</span>${non ? '' :
    `<button class="mini" onclick="cProlonger('${j.nom.replace(/'/g, "\\'")}')">Prolonger ${p.ans} an${p.ans > 1 ? 's' : ''}</button>`}</span>`;
}
function cFinsHTML(){
  const l = (S.equipe || []).filter(j => cReste(j) <= 1 && !j.partJuin).sort((a, b) => b.niv - a.niv);
  return l.length ? `<p class="sub" style="margin:0 0 6px">⏳ ${l.length > 1 ? `${l.length} contrats finissent` : 'Un contrat finit'} en juin : ${esc(etListe(l.map(j => j.nom)))}.</p>` : '';
}
/* Sur un dossier : le contrat qu'il a, et celui qu'il signerait. */
function cContratDossierHTML(x){
  const ans = cDuree(x), n = `il signerait pour ${ans} an${ans > 1 ? 's' : ''}`;
  const r = x.fin == null ? null : x.fin - S.annee + 1;
  return `<div><span class="l">Contrat</span><span class="v">${r == null ? n.replace('il', 'Il')
    : `${r <= 1 ? `Il finit en ${cMotFinContrat(x.fin)}` : `Jusqu'en ${cMotFinContrat(x.fin)}`}${r <= 2 ? ', donc il coûte moins cher' : ''} <i class="sub">— ${n}</i>`}</span></div>`;
}
function cJuinHTML(x){
  if (!x.finit || x.demande) return '';
  const non = cPourquoiPasPre(x);
  return `<button class="opt" style="flex:1" onclick="cSignerJuin()" ${non ? 'disabled' : ''}><span class="ico">📆</span><span><b>Le faire signer pour juin</b><span class="sub">${
    non ? esc(non) : `aucune indemnité · ${esc(sous(ct3(x.sal * CT_PRE_SAL)))} par an · il peut dire non`}</span></span></button>`;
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
      "📄 dit quand le contrat finit. Un contrat court se vend moins cher : un peu moins à deux ans, nettement moins la dernière saison, presque la moitié en janvier.",
      "Tu peux prolonger ceux qui ont deux saisons ou moins : un salaire plus haut et une prime prise sur ton budget. Plus il hésite, plus c'est cher.",
      "Sans prolongation, il décide seul en juin : ce qu'il joue, le niveau du club, l'entente de sa ligne. Il reste, ou il part libre.",
      "En janvier, un joueur à six mois de la fin peut signer ailleurs pour juin. Tu peux faire pareil chez les autres clubs."] },
    { t:"📈 ➡️ 📉", l:["Ce qu'il va devenir dans l'année qui vient : l'âge, et ce qu'il lui reste à prendre. « Va progresser » : ça n'a pas encore commencé chez toi. « Progresse » : ça se voit déjà."] }];
}
