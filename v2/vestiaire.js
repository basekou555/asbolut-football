/* LE VESTIAIRE PEUT PRENDRE FEU (le propriétaire, 30/12/2026 : « une fois que le chantier est
   opérationnel, toutes les lignes sont assez vite au maximum. Et après, il n'y a pas de couac…
   j'ai soixante-deux ans dans le jeu, et j'ai jamais vu un vestiaire prendre feu »). Mesuré :
   après douze saisons, une ligne était à 95 ou plus 82 % des semaines, et rien ne la faisait
   retomber.
   UN FEU PART D'UN VRAI FAIT : deux joueurs pour une place, ceux qui ne jouent plus, un salaire
   qui sort, une série sans victoire, deux vedettes quand on gagne tout. Il a trois temps :
   l'étincelle, ça se voit dehors, ça brûle. Ce qu'on fait au premier décide s'il y a un
   deuxième. Tant qu'il est là, les trois lignes s'éloignent chaque semaine. Un groupe soudé (la
   cohésion en place) s'enflamme deux fois moins et s'éteint plus vite. Au coach seulement. */
const FY_P = .055, FY_ECART = 7, FY_MAX = 2;       // par semaine, semaines entre deux, feux par saison
const fyLa = () => S.foyer && S.foyer.an === S.annee && S.foyer.club === S.club.nom ? S.foyer : null;
/* UN FEU DOIT SE SENTIR (le propriétaire, 01/01/2027 : « toute la saison, la cohésion elle était au
   maximum… si c'était le cas, ça s'est pas ressenti »). Mesuré sur sa partie : un vestiaire qui
   brûle douze semaines laissait les ententes à 80, parce que les victoires les remontaient
   aussitôt. Ce que le feu prend se compte maintenant sur ce qu'on avait (`fyPrendre`), et tant
   qu'il est là, les lignes ne peuvent plus remonter au-dessus de `FY_PLAF`. Une étincelle éteinte
   tout de suite reste une étincelle : elle coûte peu, et le bilan ne dit pas que ça a brûlé. */
const FY_PLAF = [100, 92, 68, 50], FY_PRIS = [0, .06, .2, .28], FY_COH = [1, 1, .8, .7];
const fyPlafond = () => { const F = fyLa(); return F ? FY_PLAF[F.niv] : 100; };
function fyPrendre(niv){
  const p = FY_PRIS[niv] / (1 + chEff(cCh().cohesion) * .3);
  LIGNES.forEach(k => cCasserLigne(k, p));
  if (FY_COH[niv] < 1) cPerdreCohesion(FY_COH[niv]);
}
const fyStable = j => j && !j.pret && !j.partJuin && dispoDe(j);
const fyDuOnze = () => cBase().onze.map(x => x.ref).filter(j => fyStable(j) && j.poste !== 'G');
function fyChef(sauf){
  const c = dCapitaine(); if (c && !sauf.includes(c) && fyStable(cJoueur(c))) return c;
  const l = fyDuOnze().filter(j => !sauf.includes(j.nom)).sort((a, b) => b.age - a.age)[0]; return l ? l.nom : null;
}
/* Ce qui est vrai cette semaine : chaque cause rend les gens qu'elle concerne, ou rien. */
const FY_CAUSES = {
  bagarre(){
    const t = fyDuOnze(), l = S.equipe.filter(y => fyStable(y) && y.poste !== 'G' && !t.includes(y) && ((y.attente || 0) >= 2 || (y.rancune || 0) >= 1))
      .map(y => ({ y, x: t.filter(x => x.poste === y.poste && x.niv - y.niv <= 6).sort((a, b) => a.niv - b.niv)[0] })).filter(o => o.x);
    if (!l.length) return null; const o = pick(l); return { x:o.x.nom, y:o.y.nom };
  },
  clan(){
    const l = S.equipe.filter(j => fyStable(j) && j.poste !== 'G' && (j.attente || 0) >= 3).sort((a, b) => b.age - a.age);
    return l.length >= 3 ? { x:l[0].nom, a:l[1].nom, b:l[2].nom, n:l.length } : null;
  },
  fuite(){
    if (S.journee < 5 || (S.serie || [])[0] === 'V') return null;
    const v = j => (j.rancune || 0) + (j.attente || 0) * .4, l = S.equipe.filter(fyStable).sort((a, b) => v(b) - v(a));
    return l.length > 4 && v(l[0]) >= 1 ? { x:l[0].nom, y:l[1 + Math.floor(Math.random() * 3)].nom, vrai: Math.random() < .55 } : null;
  },
  salaire(){
    const t = fyDuOnze().sort((a, b) => b.niv - a.niv).slice(0, 4);
    for (const x of t){
      const y = S.equipe.filter(j => fyStable(j) && j.niv < x.niv - 2 && cSalDe(j) > cSalDe(x) * 1.35).sort((a, b) => cSalDe(b) - cSalDe(a))[0];
      if (y){ const oui = ct3(Math.min(cSalDe(y), Math.max(cSalMarche(x), cSalDe(x) * 1.25)));
        return { x:x.nom, y:y.nom, sx:cSalDe(x), sy:cSalDe(y), oui, trop: cMasse() + oui - cSalDe(x) > cPlafondDur() }; }
    }
    return null;
  },
  serie(){
    if ((S.serie || []).length < 4 || S.serie.slice(0, 4).includes('V')) return null;
    const x = fyChef([]); if (!x) return null;
    const l = fyDuOnze().filter(j => j.nom !== x).sort((a, b) => b.niv - a.niv);
    return l.length > 1 ? { x, a:l[0].nom, b:l[1].nom } : null;
  },
  gloire(){
    if (S.journee < 8 || cPlace() > 2) return null;
    const v = j => (j.sB || 0) + (j.sP || 0), l = fyDuOnze().filter(j => v(j) >= 4).sort((a, b) => v(b) - v(a));
    return l.length > 1 ? { x:l[0].nom, y:l[1].nom, nx:v(l[0]), ny:v(l[1]) } : null;
  },
  recrue(){
    const r = fyDuOnze().filter(j => j.arr >= S.annee && !j.centre).sort((a, b) => b.niv - a.niv)[0]; if (!r) return null;
    const y = fyChef([r.nom]); return y && cJoueur(y).arr !== S.annee && S.equipe.filter(j => j.niv > r.niv).length < 5 ? { x:r.nom, y } : null;
  },
};
/* L'ÉTINCELLE. `br` : ce que l'option fait — `p` la chance que ça s'arrête là, `pe` ceux qui le
   paient (forme, rancune), `hors` ceux qu'on sort du onze, `dans` ceux qu'on y met. */
const FY_SCENES = {
  bagarre:{ ico:'🥊', t: c => `${c.x} et ${c.y} se sont battus`,
    d: c => `Un tacle par derrière à la fin de l'opposition, puis les poings. Il a fallu quatre personnes. Ils jouent au même poste, et depuis des semaines l'un regarde l'autre jouer.`,
    o: c => [
      { l:"Les deux dehors samedi", br:{ p:.74, hors:[c.x, c.y], pe:[[c.x, -1, 1], [c.y, -1, 1]], ok:`Ils ont regardé le match côte à côte, en tribune. À la mi-temps, ils parlaient.`, ko:`Ils ont regardé le match en tribune, à dix sièges l'un de l'autre.` },
        dits:[{ c:'foot', t:"✊ personne n'est au-dessus" }, { c:'risk', t:`⚽ ${c.x} manquera samedi` }] },
      { l:`Donner raison à ${c.x}`, br:{ p:.5, pe:[[c.x, 1.5, 0], [c.y, -3, 3]], ok:`${c.y} a baissé la tête. Il a compris, ou il fait semblant.`, ko:`${c.y} a vidé son casier devant tout le monde, puis il l'a rempli. Lentement.` },
        dits:[{ c:'foot', t:`⚽ ton titulaire a la tête libre` }, { c:'risk', t:`😤 ${c.y} ne te le pardonnera pas` }] },
      { l:"Les enfermer dans ton bureau", br:{ p:.5, ok:`Vingt minutes. On les a entendus crier, puis rire.`, ko:`Vingt minutes. ${c.y} est sorti le premier, sans fermer la porte.` },
        dits:[{ c:'foot', t:"🚪 si ça marche, c'est fini pour de bon" }, { c:'risk', t:"🎲 sinon, chacun choisira son camp" }] }] },
  clan:{ ico:'🍽️', t: c => `Ils mangent à part`,
    d: c => `${c.x}, ${c.a}, ${c.b} : ${c.n} joueurs qui ne commencent plus, et depuis lundi une table à eux. « On s'entraîne pour les autres. »`,
    o: c => [
      { l:"Les faire jouer samedi, tous les trois", br:{ p:.72, dans:[c.x, c.a, c.b], ok:`Au repas d'après-match, il n'y avait plus qu'une grande table.`, ko:`Ils ont joué. Au repas d'après-match, ils ont gardé leur table.` },
        dits:[{ c:'foot', t:"🤝 ils se sentiront de nouveau du groupe" }, { c:'risk', t:"⚽ trois titulaires les regarderont jouer" }] },
      { l:`Parler à ${c.x}, seul à seul`, br:{ p:.52, pe:[[c.x, 1, 0]], ok:`${c.x} s'est assis avec les titulaires le lendemain. Les autres ont suivi.`, ko:`${c.x} a tout répété à sa table, avec ta voix.` },
        dits:[{ c:'foot', t:"🧔 les autres le suivent, lui" }, { c:'risk', t:"🎲 il peut aussi tout leur raconter" }] },
      { l:"« Le onze, c'est moi »", br:{ p:.32, pe:[[c.x, -2, 2], [c.a, -1.5, 1.5], [c.b, -1.5, 1.5]], liens:{ president:3 }, ok:`Personne n'a répondu. Le lendemain, la table était vide.`, ko:`Personne n'a répondu. Le lendemain, ils étaient deux de plus.` },
        dits:[{ c:'foot', t:"🏛️ le président aime qu'on tienne son groupe" }, { c:'risk', t:"😤 les trois s'en souviendront" }] }] },
  fuite:{ ico:'🗞️', t: c => `Ta causerie est dans le journal`,
    d: c => `Mot pour mot. Quelqu'un a parlé. Dans le couloir, tout le monde regarde ${c.x}, qui ne dit rien.`,
    o: c => [
      { l:`Convoquer ${c.x}`, br:{ p: c.vrai ? .85 : .12, pe:[[c.x, c.vrai ? -1.5 : -3.5, c.vrai ? 1 : 4]], ok:`« C'est moi. » Il s'est excusé devant les autres.`, ko: c.vrai ? `Il a nié. Personne ne l'a cru, et personne ne te l'a dit.` : `Ce n'était pas lui. Et maintenant, il le sait : tu l'as cru.` },
        dits:[{ c:'foot', t:"🎯 si c'est lui, c'est réglé" }, { c:'risk', t:`💔 et si ce n'était pas ${c.x} ?` }] },
      { l:"Plus un mot à personne, jusqu'à nouvel ordre", br:{ p:.6, liens:{ presse:-9, supporters:-3 }, ok:`Rien n'est sorti. Les journaux parlent déjà d'autre chose.`, ko:`Ils n'avaient plus de questions à poser. Ils avaient déjà quelqu'un pour répondre.` },
        dits:[{ c:'foot', t:"🔇 ça ne sortira plus" }, { c:'risk', t:"📰 la presse te le fera payer" }] },
      { l:"Faire comme si de rien n'était", br:{ p:.34, ok:`Personne n'en a reparlé. Tu as gardé l'article.`, ko:`Chacun a son idée sur le nom. Ils ne se parlent plus devant n'importe qui.` },
        dits:[{ c:'foot', t:"🕊️ tu n'accuses personne" }, { c:'risk', t:"👀 ils se soupçonneront entre eux" }] }] },
  salaire:{ ico:'💶', t: c => `Le salaire de ${c.y} est sorti`,
    d: c => `${sous(c.sy)} par an. ${c.x}, qui porte l'équipe, en touche ${sous(c.sx)}. Il a plié l'article en quatre et il l'a posé sur ton bureau.`,
    o: c => [
      ...(c.trop ? [] : [{ l:`L'augmenter : ${sous(c.oui)} par an`, br:{ p:.8, sal:[c.x, c.oui], pe:[[c.x, 1.5, 0]], ok:`Il a signé sans relire. ${c.y} lui a serré la main.`, ko:`Il a signé. Le soir même, deux autres attendaient devant ta porte.` },
        dits:[{ c:'foot', t:"💪 il a ce qu'il vaut" }, { c:'risk', t:`🧾 ${sous(ct3(c.oui - c.sx))} de salaires en plus, chaque année` }] }]),
      { l:"« Ça se réglera en juin »", br:{ p:.38, pe:[[c.x, -2, 2.5]], ok:`« En juin. » Il l'a dit en te regardant dans les yeux.`, ko:`« En juin. » Il l'a répété à tout le monde, sur le même ton que toi.` },
        dits:[{ c:'foot', t:"🧾 ça ne coûte rien aujourd'hui" }, { c:'risk', t:`😤 ${c.x} jouera avec ça dans la tête` }] },
      { l:`Demander à ${c.y} de parler au groupe`, br:{ p:.54, pe:[[c.y, -3, 1.5]], ok:`« Je sais ce que je touche. Je vais le mériter. » Il a eu du mal à finir sa phrase.`, ko:`${c.y} a parlé de son agent, du marché, de la vie. ${c.x} est sorti avant la fin.` },
        dits:[{ c:'foot', t:"✊ on se dit les choses en face" }, { c:'risk', t:`😶 ${c.y} portera ça tout seul` }] }] },
  serie:{ ico:'🚌', t: c => `Plus personne ne parle dans le bus`,
    d: c => `Quatre matchs sans gagner. ${c.x} est venu s'asseoir à côté de toi. « Coach, il y en a qui n'y croient plus. Je ne sais plus quoi leur dire. »`,
    o: c => [
      { l:"Tout prendre sur toi, devant les caméras", br:{ p:.68, liens:{ president:-6, presse:-3 }, ok:`« C'est ma faute, pas la leur. » Le lendemain, ils sont tous arrivés en avance.`, ko:`« C'est ma faute. » Certains l'ont pris au mot.` },
        dits:[{ c:'foot', t:"🛡️ ils respirent" }, { c:'risk', t:"🏛️ le président t'a entendu aussi" }] },
      { l:`Sortir ${c.a} et ${c.b} du onze`, br:{ p:.5, hors:[c.a, c.b], pe:[[c.a, -1.5, 2], [c.b, -1.5, 2]], ok:`Le message est passé. À l'entraînement, ça tacle de nouveau.`, ko:`« Si même eux ne sont plus à l'abri… » Personne n'a fini la phrase.` },
        dits:[{ c:'foot', t:"⚡ plus personne ne se croit à l'abri" }, { c:'risk', t:"⚽ tes deux meilleurs regarderont samedi" }] },
      { l:`Laisser ${c.x} leur parler, sans toi`, br:{ p:.55, pe:[[c.x, -1.5, 0]], ok:`Une heure, porte fermée. Il est ressorti sans voix, et ils ont ri.`, ko:`Une heure, porte fermée. Il est ressorti : « Je t'avais dit que je ne savais plus. »` },
        dits:[{ c:'foot', t:"🎖️ ça vient d'un des leurs" }, { c:'risk', t:`🪫 ${c.x} y laissera des forces` }] }] },
  gloire:{ ico:'👑', t: c => `Il n'y a qu'un ballon, et ils sont deux`,
    d: c => `Tout va bien, et c'est le problème. ${c.x}, ${c.nx} buts et passes. ${c.y}, ${c.ny}. À l'entraînement, quand l'un marque, l'autre reste au milieu du terrain.`,
    o: c => [
      { l:`« Cette équipe, c'est celle de ${c.x} »`, br:{ p:.66, pe:[[c.x, 2, 0], [c.y, -3, 3]], ok:`${c.y} n'a rien dit. À l'échauffement, c'est lui qui a donné le premier ballon à ${c.x}.`, ko:`${c.y} a appelé son agent depuis le parking. Fort.` },
        dits:[{ c:'foot', t:"👑 tout le monde sait qui décide" }, { c:'risk', t:`💔 ${c.y} vaut autant, et il le sait` }] },
      { l:"Les deux sur le banc samedi", br:{ p:.62, hors:[c.x, c.y], pe:[[c.x, -1, 1.2], [c.y, -1, 1.2]], ok:`Ils se sont assis côte à côte. Au coup de sifflet, ils parlaient du match d'après.`, ko:`Ils ont au moins trouvé un point d'accord : toi.` },
        dits:[{ c:'foot', t:"✊ personne n'est plus grand que le groupe" }, { c:'risk', t:"⚽ samedi sans tes deux meilleurs" }] },
      { l:"Les laisser se défier", br:{ p:.32, pe:[[c.x, 3, 0], [c.y, 3, 0]], ok:`Chacun a voulu faire mieux que l'autre. Ils ont fini par s'amuser.`, ko:`Ils ne se passent plus le ballon. Ils se le prennent.` },
        dits:[{ c:'foot', t:"🔥 ils vont courir comme jamais" }, { c:'risk', t:"💥 et si l'un gagne, l'autre perd" }] }] },
  recrue:{ ico:'🪑', t: c => `${c.x} s'est assis à la place de ${c.y}`,
    d: c => `Personne ne lui avait dit. ${c.y} est resté debout, son sac à la main, devant le banc où il se change depuis des années. ${c.x} a monté le son.`,
    o: c => [
      { l:`Demander à ${c.x} de changer de place`, br:{ p:.68, pe:[[c.x, -3, 1.5]], ok:`Il s'est levé. Le lendemain, il a apporté des croissants.`, ko:`Il s'est levé. Depuis, il se change dans le couloir.` },
        dits:[{ c:'foot', t:"🧔 les anciens sont avec toi" }, { c:'risk', t:`📉 ta recrue se demande où elle est tombée` }] },
      { l:`Demander à ${c.y} de laisser faire`, br:{ p:.45, pe:[[c.x, 1.5, 0], [c.y, -2.5, 2.5]], ok:`${c.y} a pris le casier d'à côté. « Il faut bien vieillir. »`, ko:`${c.y} a pris le casier d'à côté. Six autres ont changé de côté avec lui.` },
        dits:[{ c:'foot', t:"⭐ ta recrue se sent chez elle" }, { c:'risk', t:`🎖️ ${c.y} perd plus qu'un casier` }] },
      { l:"Les mettre dans la même chambre", br:{ p:.52, ok:`Ils ont parlé jusqu'à deux heures du matin. De leurs mères, surtout.`, ko:`${c.y} a dormi dans le fauteuil de la réception.` },
        dits:[{ c:'foot', t:"🌙 une nuit, et c'est réglé" }, { c:'risk', t:"🎲 ou une nuit, et c'est pire" }] }] },
};
/* ÇA SE VOIT DEHORS : le même feu, plus loin. */
const FY_DEUX = {
  bagarre: c => `${c.x} et ${c.y} ne se passent plus un ballon. Samedi, tout le stade l'a vu.`,
  clan: c => `La table de ${c.x} s'est agrandie. À l'entraînement, il y a deux équipes, et ce ne sont pas celles que tu as faites.`,
  fuite: c => `Un deuxième article. Cette fois, il y a ce que chacun pense de l'autre, avec les prénoms.`,
  salaire: c => `Ils comparent leurs fiches de paie dans les douches. ${c.x} ne célèbre plus les buts.`,
  serie: c => `Deux joueurs sont arrivés en retard, et personne n'a rien dit. ${c.x} non plus.`,
  gloire: c => `Un coup franc à l'entraînement, et tous les deux la main sur le ballon. Ils se sont bousculés devant quarante caméras.`,
  recrue: c => `Les anciens ne donnent plus le ballon à ${c.x}. Il l'a dit à la télévision de son pays.`,
};
const FY_NOM = { bagarre: c => `${c.x} et ${c.y} ne se parlent plus`, clan: c => `Ceux qui ne jouent pas, derrière ${c.x}`, fuite: () => "Quelqu'un parle à la presse",
  salaire: c => `Le salaire de ${c.y}`, serie: () => "Ils n'y croient plus", gloire: c => `${c.x} ou ${c.y}`, recrue: c => `${c.x} et les anciens` };

/* ---------- le tirage, une fois par semaine ---------- */
function fyTirage(){
  if (SIM || S.journee < 4 || S.journee > 31 || fyLa()) return null;
  const cle = `${S.annee}/${S.journee}/${S.club.nom}`;
  if (S.fyTir && S.fyTir.cle === cle) return S.fyTir.id ? S.fyTir : null;
  S.fyTir = { cle, id:null };
  const h = (S.fyHist || []).filter(x => x.an === S.annee);
  if (h.length >= FY_MAX || h.length && S.journee - h[h.length - 1].j < FY_ECART) return null;
  const soude = cCh().cohesion >= C_CH_PALIER ? .55 : 1;
  if (Math.random() >= FY_P * soude * clamp(1.35 - vestiaire() / 160, .7, 1.2) * clamp(1.3 - cCredit() / 200, .8, 1.3)) return null;
  const l = Object.keys(FY_CAUSES).map(id => { try { return { id, c: FY_CAUSES[id]() }; } catch(e){ return { id, c:null }; } }).filter(x => x.c);
  if (!l.length) return null;
  const vu = id => (S.fyHist || []).filter(x => x.id === id).length;
  const o = tirerPoids(l, x => 1 / Math.pow(1 + vu(x.id), 1.6));
  S.fyTir = { cle, id:o.id, c:o.c };
  return S.fyTir;
}
const fyChance = p => clamp(p - .05 + (cAxe('groupe') - 50) * .003 + chEff(cCh().cohesion) * .1 + (cCredit() - 60) * .002, .08, .9);
function fyEteindre(t, seul){
  const F = S.foyer; S.foyer = null; if (!F) return;
  const h = (S.fyHist || [])[(S.fyHist || []).length - 1]; if (h) h.fin = 'eteint';
  /* Réglé du premier coup, ça ne rapporte rien : on a seulement évité le pire. */
  const grave = h && h.niv > 1;
  if (grave) cBougerVestiaire(seul ? 1.5 : 4);
  jrn('vestiaire', grave ? `Le vestiaire s'est calmé : ${minuscule(FY_NOM[F.id](F.c))}.` : `${FY_QUOI[F.id](F.c)}. Réglé tout de suite.`);
  if (seul) S.fyNote = { cle:`${S.annee}/${S.journee}`, t };
}
/* Ce qu'une option fait, puis si ça suffit. Rend la phrase qu'on lira sous le choix. */
function fyAppliquer(b, sujet, cible){
  let F = fyLa();
  if (!F){
    F = S.foyer = { id: S.fyTir.id, c: cible, niv:1, an:S.annee, club:S.club.nom, j:S.journee };
    S.fyHist = (S.fyHist || []).concat({ id:F.id, an:S.annee, j:S.journee, niv:1, t:FY_QUOI[F.id](cible) }).slice(-24);
    fyPrendre(1);
  }
  const h = S.fyHist[S.fyHist.length - 1];
  (b.pe || []).forEach(([n, f, r]) => { const j = cJoueur(n); if (!j) return; bougerForme(j, f); if (r) j.rancune = Math.min(6, (j.rancune || 0) + r); });
  (b.hors || []).forEach(n => cForcerOnze(n, false));
  (b.dans || []).forEach(n => cForcerOnze(n, true));
  if (b.liens) Object.entries(b.liens).forEach(([k, v]) => { if (k === 'president' && v < 0) cCoutPresident(-v, null); else S.liens[k] = clamp((S.liens[k] || 50) + v); });
  if (b.sal){ const j = cJoueur(b.sal[0]); if (j) j.salV = b.sal[1]; }
  let plus = '';
  if (b.ecarte){ const j = cJoueur(b.ecarte); if (j){ cForcerOnze(b.ecarte, false); j.susp = Math.max(j.susp || 0, b.sem || 4); cPoserEquipeDuJour(); } }
  if (b.part){ const j = cJoueur(b.part); if (j) plus = ` ${cPartEnJuin(j)}.`; }
  if (b.finit){                       // le troisième temps finit toujours quelque part
    if (b.finit === 'fige'){ F.fige = true; h.fin = 'fige'; cBougerVestiaire(-3); }
    else if (b.finit === 'baisse'){ F.niv = 1; F.proch = S.journee + 5; cBougerVestiaire(4); }
    else fyEteindre('');
    return b.ok + plus;
  }
  if (Math.random() < fyChance(b.p)){ fyEteindre(''); return b.ok + plus; }
  F.niv++; h.niv = F.niv; F.proch = S.journee + ri(2, 4);
  fyPrendre(F.niv);
  return b.ko + plus;
}
/* Chaque semaine qu'il brûle, les lignes s'éloignent ; il peut s'éteindre seul, rarement. */
function fySemaine(){
  const F = fyLa(); if (!F){ S.foyer = null; return; }
  if (!cJoueur(F.c.x)) return fyEteindre(`${F.c.x} n'est plus là. Le vestiaire respire.`, true);
  if (F.niv === 3){ S.liens.presse = clamp(S.liens.presse - 1.5); cCoutPresident(1, null); }
  if (F.fige) return;
  const v = (S.serie || [])[0] === 'V';
  if (F.niv < 3 && Math.random() < .03 + (v ? .05 : 0) + chEff(cCh().cohesion) * .07) fyEteindre(`Ça s'est réglé sans toi : ${minuscule(FY_NOM[F.id](F.c))}, et puis un matin, c'était fini.`, true);
}
const fyScene2 = () => { const F = fyLa(); return F && !F.fige && F.proch != null && S.journee >= F.proch && (F.niv === 2 || F.niv === 1) ? F : null; };
const fyScene3 = () => { const F = fyLa(); return F && !F.fige && F.niv === 3 && S.journee >= F.proch ? F : null; };
CARRETS.push(
  { id:'feu1', quand: () => !!fyTirage(), prio: () => true,
    cible: () => S.fyTir.c, sujet: () => S.fyTir.c.x,
    titre: (s, c) => FY_SCENES[S.fyTir.id].t(c), texte: (s, c) => FY_SCENES[S.fyTir.id].d(c),
    opts: (s, c) => FY_SCENES[S.fyTir.id].o(c) },
  { id:'feu2', quand: () => !!fyScene2() && !!fyChef([fyLa().c.x]), prio: () => true,
    cible: () => ({ ...fyLa().c, chef: fyChef([fyLa().c.x, fyLa().c.y]) || fyChef([fyLa().c.x]) }), sujet: () => fyLa().c.x,
    titre: () => "Ça se voit dehors",
    texte: (s, c) => FY_DEUX[fyLa().id](c),
    opts: (s, c) => [
      { l:"Portes fermées, et tout le monde parle", br:{ p:.46, ok:`Deux heures. Des mots durs, des silences, puis quelqu'un a ri. C'est derrière vous.`, ko:`Deux heures. Tout est sorti, et rien n'est rentré.` },
        dits:[{ c:'foot', t:"🗣️ si ça passe, il n'en restera rien" }, { c:'risk', t:"💥 ce qui sera dit ne s'effacera pas" }] },
      { l:`Écarter ${s} quatre matchs`, br:{ p:.74, ecarte:s, sem:4, pe:[[s, -3, 4]], ok:`Il s'entraîne seul, avec les jeunes. Autour, on respire de nouveau.`, ko:`Il s'entraîne seul, avec les jeunes. La moitié du groupe passe le saluer.` },
        dits:[{ c:'foot', t:"✊ le groupe voit que tu as tranché" }, { c:'risk', t:`⚽ quatre matchs sans ${s}` }] },
      { l:`Demander à ${c.chef} de s'en occuper`, br:{ p:.5, pe:[[c.chef, -2, .5]], ok:`Tu ne sauras jamais ce qu'il leur a dit. Le lendemain, tout le monde était à l'heure.`, ko:`${c.chef} est revenu te voir. « Ils ne m'écoutent plus, coach. »` },
        dits:[{ c:'foot', t:"🎖️ ça reste entre joueurs" }, { c:'risk', t:`🎖️ si ça rate, ${c.chef} y perd sa voix` }] } ] },
  { id:'feu3', quand: () => !!fyScene3(), prio: () => true,
    cible: () => fyLa().c, sujet: () => fyLa().c.x,
    titre: () => "Le vestiaire brûle",
    texte: (s, c) => `Une porte arrachée, trois joueurs partis avant la douche. Le président est descendu lui-même. « Je veux que ce soit fini lundi. Je ne veux pas savoir comment. »`,
    opts: (s, c) => [
      { l:`${s} s'en va`, br:{ finit:'eteint', ecarte:s, sem:5, part:s, liens:{ supporters:-5 }, ok:`Il a rendu son badge à l'accueil. Le bruit s'est arrêté avec lui.` },
        dits:[{ c:'foot', t:"🧯 c'est fini lundi" }, { c:'risk', t:`🚪 tu perds ${s}, et il partira pour moitié prix` }] },
      { l:"« C'est moi, le responsable »", br:{ finit:'baisse', liens:{ president:-12 }, ok:`Tu l'as dit devant eux, le président à côté de toi. Quelques-uns ont relevé la tête.` },
        dits:[{ c:'foot', t:"🛡️ personne d'autre ne tombe" }, { c:'risk', t:"🏛️ le président cherchera un nom, et il en a un" }] },
      { l:"On finit la saison comme ça", br:{ finit:'fige', ok:`Tu as fermé la porte de ton bureau. Dehors, ça continue.` },
        dits:[{ c:'foot', t:"⚽ tu gardes tout le monde" }, { c:'risk', t:"💔 ils s'éloigneront chaque semaine, jusqu'en juin" }] } ] });

/* ---------- ce que l'écran en montre ---------- */
const FY_MOT = { 1:"ça chauffe", 2:"ça se voit dehors", 3:"ça brûle" };
function fyPuce(){
  const F = fyLa();
  if (F) return { ico:'🔥', ton:'mal', mot:FY_MOT[F.niv], nom:'Le vestiaire', t:`${FY_NOM[F.id](F.c)}. ${F.fige ? "Tu as laissé faire : ça durera jusqu'en juin." : F.niv === 3 ? "Il faudra trancher." : "Ça peut s'éteindre, ou prendre."}`,
    pq:"Tant que ça dure, les trois lignes s'éloignent, même quand on gagne." };
  const n = S.fyNote; return n && n.cle === `${S.annee}/${S.journee}` ? { ico:'🧯', mot:'éteint', nom:'Le vestiaire', t:n.t } : null;
}
function fyBilan(){
  const l = (S.fyHist || []).filter(x => x.an === S.annee); if (!l.length) return null;
  /* On raconte ce qui s'est passé, et le mot « feu » est réservé à ce qui a vraiment pris. */
  const x = l.slice().sort((a, b) => b.niv - a.niv)[0], t = x.t || FY_QUOI[x.id]();
  if (x.niv < 2) return { ico:'🧯', mot:'vestiaire', nom:'Le vestiaire', t:`${t}. Réglé tout de suite.${l.length > 1 ? ' Une autre alerte aussi.' : ''}` };
  return { ico:'🔥', mot:'vestiaire', nom:'Le vestiaire', t:`Il a pris feu. ${t}. ${x.fin === 'eteint' ? "Tu as fini par l'éteindre, et ça s'est vu dehors." : "Il brûlait encore en juin."}` };
}
/* En une phrase, avec les noms. Une saison commencée avant le 01/01/2027 n'a pas gardé les
   noms : elle dit seulement la sorte d'histoire. */
const FY_QUOI = {
  bagarre: c => c ? `${c.x} et ${c.y} se sont battus` : "Une bagarre à l'entraînement",
  clan: c => c ? `Ceux qui ne jouaient plus mangeaient à part, avec ${c.x}` : "Ceux qui ne jouaient plus mangeaient à part",
  fuite: () => "Ta causerie est sortie dans le journal",
  salaire: c => c ? `Le salaire de ${c.y} est sorti, et ${c.x} l'a mal pris` : "Un salaire est sorti dans le vestiaire",
  serie: () => "Après quatre matchs sans gagner, plus personne n'y croyait",
  gloire: c => c ? `${c.x} et ${c.y} voulaient la même place au soleil` : "Deux vedettes pour un seul ballon",
  recrue: c => c ? `${c.x} s'était mis les anciens à dos` : "Une recrue et un ancien ne se supportaient pas" };
