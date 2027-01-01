/* ========== LE GENDARME DES COMPTES ==========
   (le propriétaire, 31/12/2026 : « t'es pas censé dépasser. Si tu dépasses, soit tu dois verser
   de l'argent, soit tu es sanctionné dans les points… on peut te refuser de prendre des joueurs.
   Comme ce que vit Marseille… il me semble que t'es puni une fois que la saison est terminée.
   Donc si t'as dépassé au mois de janvier, mais qu'au mois de juin t'as régularisé, ça va. »)
   Dépasser n'ôtait que sept points à la direction, écrits dans un volet replié. Désormais on est
   jugé UNE fois, en juin, sur les salaires de ceux qui restent. Ce qu'on a trouvé en arrivant ne
   compte pas : on n'est puni que de ce qu'on a ajouté. */
const RG_NOMS = { FR: a => a >= 1984 ? "la DNCG" : "la Ligue", EN: a => a >= 1992 ? "la Premier League" : "la Football League",
  ES: a => a >= 1984 ? "la Liga" : "la Fédération", IT: a => a >= 1981 ? "la Covisoc" : "la Fédération", DE: a => a >= 2001 ? "la DFL" : "la Fédération" };
const rgNom = () => (RG_NOMS[S.pays || 'FR'] || RG_NOMS.FR)(S.annee);
const RG_TOL = .004;                       // un arrondi n'est pas un dépassement
const RG_SEUILS = [.03, .08];              // léger, sérieux, grave (part du plafond)
const RG_AMENDE = [1.5, 2, 2.5, 3], RG_POINTS = [0, 0, 3, 6], RG_VENTE = .7, RG_JUIN = .8;

function rgEtat(){
  if (!S.regul || S.regul.club !== S.club.nom){
    S.regul = { club:S.club.nom, herit:0, aide:0, hist:[] };
    const m = cMasse(); if (m > cPlafond()) S.regul.herit = m;
  }
  return S.regul;
}
/* Août : le plafond est posé. Ce que les contrats déjà signés dépassent est pardonné, sauf
   après une sanction : là, il faut en rendre la moitié. */
function rgSaison(){
  if (S.mode !== 'coach') return;
  const r = S.regul && S.regul.club === S.club.nom ? S.regul : (S.regul = { club:S.club.nom, hist:[] });
  const m = cMasse(), p = S.plafondMasse, puni = r.hist.some(h => h.an >= S.annee - 1);
  r.herit = m > p ? (puni ? p + (m - p) / 2 : m) : 0; r.aide = 0;
}
/* Ce que le club paiera encore après juin : ceux dont le départ est sûr ne comptent plus. */
function rgMasse(){
  const st = cRecettes().st;
  return (S.equipe || []).filter(j => !j.partJuin && !j.retraite && !j.pret).reduce((t, j) => t + cSalDe(j, st), 0);
}
function rgExces(){
  if (S.mode !== 'coach' || !S.club) return 0;
  const p = cPlafond(), r = rgEtat(), d = rgMasse() - Math.max(p, r.herit || 0) - (r.aide || 0);
  return d > p * RG_TOL ? ct3(d) : 0;
}
function rgNiveau(e){
  const k = e / cPlafond(), r = rgEtat();
  return Math.min(4, (k <= RG_SEUILS[0] ? 1 : k <= RG_SEUILS[1] ? 2 : 3) + (r.hist.some(h => h.an >= S.annee - 3) || arDossier() ? 1 : 0));
}
/* Qui vendre pour que les comptes tombent juste : le moins fort dont le salaire suffit, ou deux
   joueurs si un seul ne suffit pas. Jamais sous le onze à son poste. */
function rgVendeurs(e){
  const n = po => S.equipe.filter(j => j.poste === po && !j.partJuin).length;
  const l = S.equipe.filter(j => !j.pret && !j.partJuin && !j.retraite && cReste(j) >= 2 && n(j.poste) > FORMATION[j.poste] + 1)
    .map(j => ({ nom:j.nom, niv:j.niv, sal:cSalDe(j), poste:j.poste, v:cPrixVente(j) }));
  const un = l.filter(x => x.sal >= e).sort((a, b) => a.niv - b.niv)[0]; if (un) return [un];
  let best = null;
  l.forEach((a, i) => l.slice(i + 1).forEach(b => { if (a.sal + b.sal >= e && (a.poste !== b.poste || n(a.poste) > FORMATION[a.poste] + 2)
    && (!best || a.niv + b.niv < best[0].niv + best[1].niv)) best = [a, b]; }));
  return best || [];
}
/* Le budget de l'été qui vient, tel qu'on peut l'estimer en juin. */
function rgBudgetEte(){
  const f = S.finances || {}, k = f.next ? (f.next.budF || 1) / (f.budF || 1) : 1;
  return ct3(cBudget(false) * k);
}

/* ---------- juin ---------- */
const rgAJuger = () => S.mode === 'coach' && !S.vire && rgEtat().juge !== S.annee && S.moi.age + 1 < C_FIN && rgExces() > 0;
/* L'audience passe avant l'été. Rend vrai quand il y en a une. */
function rgJuin(){
  if (!rgAJuger()) return false;
  const e = rgExces(), niv = rgNiveau(e), v = rgVendeurs(e), b = rgBudgetEte();
  S.regul.dossier = { an:S.annee, nom:rgNom(), e, niv, v, brut: ct3(v.reduce((t, x) => t + x.v, 0) * RG_VENTE),
    amende: ct3(e * RG_AMENDE[niv - 1]), budget:b, chance: rgChance(niv) };
  S.ecran = 'cgendarme'; sauver(); rendre();
  return true;
}
function rgChance(niv){
  return clamp(.34 + (S.liens.direction - 50) * .004 + (cAxe('reseau') - 50) * .004 - (niv - 1) * .08, .08, .5);
}
const rgSanction = niv => ({ pts: RG_POINTS[niv - 1], ban: niv === 2 || niv === 4 ? 'interdit' : 'encadre' });
const rgMotBan = k => k === 'interdit' ? "aucune recrue au prochain mercato d'été" : "un départ pour chaque recrue, tout l'été prochain";
function rgChoisir(k){
  const r = rgEtat(), d = r.dossier; if (!d || d.fait) return;
  const N = d.nom, m1 = maj1(N);
  if (k === 'vendre'){
    d.v.forEach(x => { const j = cJoueur(x.nom); if (j){ j.partJuin = S.annee; j.prixJuin = RG_VENTE; } });
    d.fait = { ok:true, t:`${etListe(d.v.map(x => x.nom))} ${d.v.length > 1 ? 'ont' : 'a'} fait ${d.v.length > 1 ? 'leurs' : 'ses'} valises en deux jours. Tout le monde savait que tu devais vendre, et personne n'a payé le prix. Les comptes sont validés.` };
    cBougerVestiaire(-2);
  } else if (k === 'payer'){
    r.due = d.amende; r.hist.push({ an:S.annee, k:'amende' });
    S.liens.direction = clamp(S.liens.direction - 5);
    d.fait = { ok:true, t:`Le club a signé un chèque de ${sous(d.amende)}. Le directeur financier l'a gardé dix secondes dans la main avant de le lâcher. C'est autant de moins pour ton mercato.` };
  } else if (Math.random() < d.chance){
    r.hist.push({ an:S.annee, k:'sursis' });
    d.fait = { ok:true, t:`Deux heures dans une salle sans fenêtre. Tu as parlé du projet, des jeunes, du stade plein. « Pour cette fois. » ${m1} vous laisse repartir sans rien, mais la prochaine sanction sera plus lourde.` };
  } else {
    const x = rgSanction(d.niv);
    r.hist.push({ an:S.annee, k:'sanction', pts:x.pts });
    r.ban = { an:S.annee + 1, k:x.ban };
    if (x.pts){ S.malus = (S.malus || []).concat({ nom:S.club.nom, an:S.annee + 1, v:x.pts, par:N }); S.liens.supporters = clamp(S.liens.supporters - 7); }
    cCoutPresident(4, `ce que ${N} a décidé`);
    d.fait = { ok:false, t:`« Le club savait. » ${x.pts ? `${x.pts} points en moins, avant même la première journée. Et ` : 'La décision tient en une ligne : '}${rgMotBan(x.ban)}.` };
  }
  jrn('club', `⚖️ ${m1}, pour ${sous(d.e)} de salaires en trop : ${k === 'vendre' ? `tu vends ${etListe(d.v.map(x => x.nom))}` : k === 'payer' ? `une amende de ${sous(d.amende)}` : d.fait.ok ? 'un sursis' : (x => `${x.pts ? `${x.pts} points retirés, et ` : ''}${rgMotBan(x.ban)}`)(rgSanction(d.niv))}.`);
  sauver(); rendre();
}
function rgFinir(){ const r = rgEtat(); r.juge = S.annee; r.dossier = null; cOuvrirEte(); }

/* ---------- l'été d'après ---------- */
/* Les points partent avant la première journée. Ils restent au club, même si tu l'as quitté. De
   temps en temps, c'est un autre club qui est puni : la règle vaut pour tout le monde. */
function rgAppliquer(){
  const c = S.ligue.classement || {}, noms = Object.keys(c).filter(n => n !== S.club.nom);
  S.malus = (S.malus || []).filter(x => x.an >= S.annee);
  if (Math.random() < .16 && noms.length && !S.malus.some(x => x.an === S.annee)) S.malus.push({ nom:pick(noms), an:S.annee, v:ri(2, 5), par:rgNom() });
  S.malus.filter(x => x.an === S.annee && c[x.nom] && !c[x.nom].mal).forEach(x => {
    c[x.nom].pts -= x.v; c[x.nom].mal = x.v;
    jrn('club', `⚖️ ${x.nom} commence la saison avec ${x.v} points de moins, décision ${cDeLa(x.par)}.`);
  });
}
const cDeLa = n => 'de ' + n;               // « de la DNCG »
/* L'amende sort du budget de l'été, une fois. */
function rgBudget(b, hiver){
  const r = S.regul; if (hiver || !r || r.club !== S.club.nom || !r.due) return b;
  const v = Math.min(r.due, b); r.payee = { an:S.annee, v:ct3(v) }; r.due = 0;
  return ct3(b - v);
}
function rgBan(){
  const r = S.regul, m = S.marche;
  return r && m && !m.hiver && r.club === S.club.nom && r.ban && r.ban.an === S.annee ? r.ban.k : null;
}
/* Pourquoi on ne peut pas recruter celui-là. Les gamins du centre sont à toi : jamais bloqués. */
function rgBloque(x){
  if (S.marche && S.marche.clos) return "Il est minuit passé : le marché est fermé.";
  const k = rgBan(); if (!k || x.cle === 'centre') return null;
  const m = S.marche;
  return k === 'interdit' ? `${maj1(rgNom())} t'interdit de recruter cet été.`
    : (m.in || []).length >= (m.out || []).length ? `Recrutement surveillé par ${rgNom()} : un joueur doit partir avant chaque recrue.` : null;
}

/* ---------- pendant la saison ---------- */
function rgStaff(){
  const l = C_STAFF.map(c => c.id).filter(id => cNivStaff(id) >= 2 && !pers(id).absent).sort((a, b) => cSalStaff(b) - cSalStaff(a));
  return l.length ? { id:l[0], prenom:pers(l[0]).prenom, m:gMeta(l[0]).m } : null;
}
const rgApresStaff = e => { const r = ct3(e / 2); return r > cPlafond() * RG_TOL ? r : 0; };
CARRETS.push({ id:'salaires', prio: () => true,
  quand: () => !(S.vuArrets || {}).salaires && S.journee <= 30 && S.journee >= (eraHasWinterMercato(S.annee) ? J_HIVER + 2 : 14) && rgExces() > 0,
  cible: () => { const e = rgExces(); return { e, v:rgVendeurs(e), st:rgStaff(), reste:rgApresStaff(e), n:rgNom() }; },
  titre: "On ne peut pas payer tout le monde",
  texte: (s, c) => `Le directeur financier a posé une feuille devant toi. En bas, un chiffre entouré : ${sous(c.e)}. « En juin, ${c.n} ouvre les comptes. Si on n'a rien réglé d'ici là, c'est eux qui décideront. »`,
  opts: (s, c) => [
    c.v.length && { l:`Vendre ${etListe(c.v.map(x => x.nom))} en juin`, mgr:{ k:'vendreJuin' },
      dits:[{ c:'foot', t:`⚖️ les comptes seront bons, et rien à craindre ${cDeLa(c.n)}` }, { c:'risk', t:`💔 ${c.v.length > 1 ? 'ils finiront la saison en sachant qu\'ils partent' : 'il finira la saison en sachant qu\'il part'}` }] },
    c.st && { l:`Prendre sur ton staff`, mgr:{ k:'staffSal' },
      dits:[{ c:'foot', t: c.reste ? `⚖️ il ne restera que ${sous(c.reste)} à régler` : "⚖️ les comptes seront bons en juin" }, { c:'risk', t:`🧑‍🏫 ${c.st.prenom}, ton ${c.st.m}, perd une étoile, et il saura pourquoi` }] },
    { l:"« On verra en juin »", liens:{ president:-5 }, mgr:{ k:'verra' },
      dits:[{ c:'foot', t:"⚽ tu gardes tout le monde" }, { c:'risk', t:`⚖️ en juin, tu seras devant ${c.n}` }] } ].filter(Boolean) });
function rgAppliquerArret(k, c){
  const r = rgEtat();
  if (k === 'vendreJuin'){
    c.v.forEach(x => { const j = cJoueur(x.nom); if (!j) return; j.partJuin = S.annee; j.prixJuin = RG_JUIN; bougerForme(j, -2.5); j.rancune = Math.min(6, (j.rancune || 0) + 1.5); });
    return `${etListe(c.v.map(x => x.nom))} ${c.v.length > 1 ? 'partiront' : 'partira'} en juin, un peu sous ${c.v.length > 1 ? 'leur' : 'son'} prix. ${c.v.length > 1 ? 'Ils ont' : 'Il a'} demandé si ça se voyait tant que ça.`;
  }
  if (k === 'staffSal'){
    cPoserNivStaff(c.st.id, cNivStaff(c.st.id) - 1); gLien(c.st.id, -25); gAutres(c.st.id, -4);
    r.aide = ct3((r.aide || 0) + c.e - (c.reste || 0));
    return `${c.st.prenom} travaillera avec moins de moyens. « C'est moi qui paie, donc. » ${c.reste ? `Il reste ${sous(c.reste)} à régler avant juin.` : 'Les comptes sont bons.'}`;
  }
  return `Le directeur financier a repris sa feuille. Il en avait fait deux copies.`;
}

/* ---------- à l'écran ---------- */
/* Au-dessus du bouton qui ferme le mercato : ce qui t'attend, avant le clic. */
function rgAlerteHTML(){
  const m = S.marche, k = rgBan(), e = rgExces(), p = S.regul && S.regul.payee && S.regul.payee.an === S.annee && !m.hiver ? S.regul.payee : null;
  return [p && noteHTML(`⚖️ L'amende est payée : ${sous(p.v)} de moins dans ton budget.`),
    k && `<div class="lack" style="margin-top:12px"><b>⚖️ ${k === 'interdit' ? 'Interdit de recruter cet été' : 'Un départ pour chaque recrue'}</b><span class="sub">Décision ${esc(cDeLa(rgNom()))}. Les gamins du centre peuvent monter.</span></div>`,
    e && `<div class="lack" style="margin-top:12px"><b>⚖️ ${esc(sous(e))} de salaires en trop</b><span class="sub">Jugé en juin par ${esc(rgNom())}. ${esc(rgRisque(e))} D'ici là, le président te pardonnera moins les défaites.</span></div>`].filter(Boolean).join('');
}
function rgRisque(e){
  const n = rgNiveau(e), x = rgSanction(n);
  return `Ce que tu risques : ${sous(ct3(e * RG_AMENDE[n - 1]))} d'amende, ou ${x.pts ? `${x.pts} points en moins et ` : ''}${rgMotBan(x.ban)}.`;
}
/* La case de « Situation », seulement quand il y a quelque chose à dire. */
function rgCase(){
  const e = rgExces(), c = (S.ligue.classement || {})[S.club.nom] || {};
  if (e) return celSit('⚖️', "Les salaires", `${sous(e)} de trop. ${maj1(rgNom())} regardera en juin.`, 'dncg', `${rgRisque(e)} Vendre quelqu'un avant juin règle tout.`, { mot:`+${sous(e)}`, ton:'mal' });
  if (c.mal) return celSit('⚖️', "Les points retirés", `${c.mal} points retirés par ${rgNom()} en août.`, 'dncg', "Ils sont déjà comptés dans le classement.", { mot:`−${c.mal} points`, ton:'mal' });
  return '';
}
/* La même chose en tête de la semaine : une sanction qu'on ne voit pas n'existe pas. */
function rgPuceSem(){
  const e = rgExces(), c = (S.ligue.classement || {})[S.club.nom] || {};
  if (e) return { ico:'⚖️', et:`+${esc(sous(e))}`, ton:'mal', nom:"Les salaires", t:`${sous(e)} de trop. ${maj1(rgNom())} regardera en juin.`, pq:`${rgRisque(e)} Vendre quelqu'un avant juin règle tout.` };
  return c.mal ? { ico:'⚖️', et:`−${c.mal} points`, ton:'mal', nom:"Les points retirés", t:`${c.mal} points retirés par ${rgNom()} en août.`, pq:"Ils sont déjà comptés dans le classement." } : null;
}
/* Au bilan : jugé dans un instant, ou en règle après avoir dépassé. */
function rgPuce(){
  const e = rgAJuger() ? rgExces() : 0, N = maj1(rgNom());
  if (e) return { ico:'⚖️', et:'❌', nom:N, t:`${sous(e)} de salaires en trop. Tu es convoqué avant l'été.` };
  return S.regul && S.regul.club === S.club.nom && S.regul.vu === S.annee && S.regul.juge !== S.annee
    ? { ico:'⚖️', et:'✅', nom:N, t:"Tu avais dépassé pendant la saison, et tout est rentré dans l'ordre avant juin. Les comptes sont validés." } : null;
}
function ecranCGendarme(){
  const d = (S.regul || {}).dossier;
  if (!d) return `<div class="card"><button class="btn" onclick="cOuvrirEte()">L'été →</button></div>`;
  const x = rgSanction(d.niv), N = d.nom;
  if (d.fait) return `<div class="card"><div class="big-ico">${d.fait.ok ? '✅' : '⚖️'}</div>
    <h2>${d.fait.ok ? 'Les comptes sont clos' : 'Sanctionnés'}</h2>${causerHTML(d.fait.t)}
    <div class="btn-row"><button class="btn" onclick="rgFinir()">L'été →</button></div></div>`;
  const ch = d.chance >= .38 ? "vous avez de bons arguments" : d.chance >= .24 ? "c'est possible, pas plus" : "peu de chances";
  return `<div class="card"><div class="big-ico">⚖️</div>
    <h2>Devant ${esc(N)}</h2>
    ${causerHTML(`Une longue table, cinq dossiers, et le tien est au-dessus. « Vous avez promis plus de salaires que le club n'en gagne. Qu'est-ce que vous proposez ? »`)}
    ${quatHTML([{ k:'En trop', v:esc(sous(d.e)), ton:'mal' }, { k:'Tu risques', v: esc(x.pts ? `−${x.pts} points` : x.ban === 'interdit' ? 'pas de recrue' : 'recrutement limité') }])}
    ${d.v.length ? optHTML('▸', `Vendre ${etListe(d.v.map(y => y.nom))} avant le 30 juin`, null, [{ c:'foot', t:"⚖️ aucune sanction" }, { c:'foot', t:`💰 ${sous(cNetVente(d.brut))} pour ton mercato d'été` }, { c:'risk', t:`🏷️ bradé${d.v.length > 1 ? 's' : ''} : ${d.v.length > 1 ? 'ils valent' : 'il vaut'} ${sous(ct3(d.v.reduce((t, y) => t + y.v, 0)))}` }], "rgChoisir('vendre')") : ''}
    ${optHTML('▸', "Payer l'amende", null, [{ c:'foot', t:"⚽ tu gardes tout le monde" }, { c:'risk', t:`💰 ${sous(d.amende)} de moins au mercato d'été` }], d.amende <= d.budget ? "rgChoisir('payer')" : null, d.amende <= d.budget ? null : `Le club n'aura que ${sous(d.budget)} cet été.`)}
    ${optHTML('▸', "Se défendre", null, [{ c:'foot', t:`🎲 repartir sans rien : ${ch}` }, { c:'risk', t:`⚖️ sinon, ${x.pts ? `${x.pts} points en moins et ` : ''}${rgMotBan(x.ban)}` }], "rgChoisir('defendre')")}
  </div>${barreHTML([voletEff()])}`;
}
const aideGendarme = () => ({ t:`Les salaires et ${rgNom()}`, l:[
  "Tu peux dépasser le plafond des salaires pendant la saison, jusqu'à 14 %. On te juge une seule fois, en juin. Si tu as vendu d'ici là, il ne se passe rien.",
  "Ne comptent pas : ceux qui partent en juin, ceux qu'on te prête, et ce que tu as trouvé en arrivant dans le club.",
  "En juin, trois issues : vendre quelqu'un sous son prix, payer une amende sur ton mercato, ou te défendre. Si ça rate, tu peux être privé de recrues, et perdre 3 ou 6 points si c'est grave ou si tu recommences.",
  "Après une sanction, il faut vraiment redescendre : la moitié de ce qui dépassait encore doit partir dans l'année.",
  "Les points retirés restent au club : ⚖️ dans le classement. Ça peut arriver aux autres aussi.",
  "Tant que les salaires dépassent, le président perd patience plus vite.",
  "💢 Partir ou être viré en laissant des salaires en trop, ou une sanction : le club paie sans toi et t'en veut dix ans. Pendant trois ans, les clubs où tu signes ne te laissent plus dépasser le plafond."] });
