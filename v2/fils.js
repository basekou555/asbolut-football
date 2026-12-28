/* ========== DES CHOIX QUI REVIENNENT ==========
   « Un arrêt qui, au début du jeu, te fait hésiter, à la fin il s'émousse… j'ai envie
   qu'on réfléchisse à comment garder cette flamme-là » (le propriétaire, 27/12/2026),
   puis « Fait tout ». Chaque histoire tient en deux temps : une décision, puis, des
   semaines ou des années plus tard, ce qu'elle est devenue — et une autre décision.
   - **Elle n'arrive qu'à un moment de la carrière** (`moment`) : à dix-huit ans on
     partage une chambre, à trente-deux on apprend le métier à celui qui te remplacera.
   - **Une fois par carrière**, une nouvelle au plus par saison.
   - **Quelqu'un paie**, il a un nom, et c'est écrit avant le clic.
   Une option porte `fil:{ a, mot, dans | ans, d }` : `a` ce qu'on a choisi, `dans` des
   journées, `ans` des années, `d` les noms qu'il faudra retrouver. `fait` est une clé de
   `FIL_FAIT` : jamais de fonction dans la sauvegarde. */
const filNom = () => { const pris = nomsPris(), l = NOMS.concat(NOMS_ADV).filter(n => ![...pris].some(x => String(x).endsWith(n)) && n !== S.moi.nom); return pick(l.length ? l : NOMS); };
const filLa = nom => (S.equipe || []).concat(S.concurrents || []).some(j => j.nom === nom);
const filForme = (nom, v) => { const j = jeuNom(nom); if (j) bougerForme(j, v); };
const filRancune = (nom, v) => { const j = jeuNom(nom); if (j) j.rancune = Math.min(6, (j.rancune || 0) + v); };
const filCredit = v => { if (S.mode === 'coach') cBougerCredit(v); };
/* Un autre joueur prend sa place dans le groupe, au même poste : un prêt, un départ d'hiver. */
function filRemplacer(nom, neuf, patch){
  const l = (S.equipe || []).some(j => j.nom === nom) ? S.equipe : S.concurrents || [], i = l.findIndex(j => j.nom === nom);
  if (i < 0) return;
  const o = l[i];
  l[i] = { nom:neuf, poste:o.poste, niv:o.niv, age:o.age, forme:0, blesse:0, susp:0, rancune:0, ...patch };
  l[i].pot = Math.max(l[i].niv, patch.pot || potDe(l[i].niv, l[i].age));
  S.mode === 'coach' ? cSyncEffectif() : syncClubSq();
}
/* Le groupe de samedi était déjà affiché : quand quelqu'un en sort, on le refait. */
const filGroupe = () => { if (S.mode !== 'coach' && S.eqJour) poserEquipeDuJour(); };
/* Il joue samedi, et c'est là que ça lâche : la blessure tombe après le match. */
function filCasser(nom, p){
  if (Math.random() >= p) return { casse:false };
  S.filCasse = (S.filCasse || []).concat({ nom, n: ri(8, 11) });
  return { casse:true };
}
function filsSemaine(){
  (S.filCasse || []).forEach(x => { const j = jeuNom(x.nom); if (j){ j.blesse = Math.max(j.blesse || 0, x.n); jrn('vestiaire', `${x.nom} s'est arrêté net, et il n'a pas pu se relever.`); } });
  S.filCasse = [];
}
const FIL_FAIT = {
  loge: d => { const j = jeuNom(d.y); if (j){ filRemplacer(d.y, d.x, { niv: Math.round(j.niv - 1), age: S.moi.age }); filGroupe(); } },
  silence: d => filCasser(d.x, .55),
  repos: d => { const j = jeuNom(d.x); if (j){ j.blesse = Math.max(j.blesse || 0, 2); j.forme = 0; filGroupe(); } },
  contrat: () => { poserSalaire(S.salaire * 1.14); },
  rendre: () => { poserSalaire(S.salaire / 1.14); },
  baisse: () => { poserSalaire(S.salaire * .9); },
  apprend: d => { const j = jeuNom(d.x); if (j){ j.niv = Math.round(j.niv + 3); bougerForme(j, 2); } },
  part: d => { const j = jeuNom(d.x); if (j){ filRemplacer(d.x, d.neuf, { niv: Math.round(j.niv - 4), age: ri(29, 32) }); filGroupe(); } },
  marque: () => { S.marque = { j: S.journee }; },
  deux: d => { const p = cForcerOnze(d.x, false); filForme(d.x, -1.5); filForme(d.y, -1); return { txt: p ? `${p} jouera samedi.` : '' }; },
  dehors: d => { const p = cForcerOnze(d.x, false); return { txt: p ? `${p} jouera à la place ${cDe(d.x)}.` : '' }; },
  dedans: d => { const p = cForcerOnze(d.x, true, d.y); if (p) filForme(p, -1.5); return { txt: p ? `${p} reste sur le banc.` : '' }; },
  promet: d => { const p = cPayeur(d.x); return { txt: cPromettre(d.x, p && p.nom) || '' }; },
  libre: d => { const j = cJoueur(d.x); if (j) cLibreEnJuin(j); },
  civiere: d => filCasser(d.x, .55),
  soin: d => { const j = jeuNom(d.x), p = cForcerOnze(d.x, false); if (j){ j.blesse = Math.max(j.blesse || 0, d.n || 3); j.forme = 0; cPoserEquipeDuJour(); }
    return { txt: p ? `${p} jouera samedi.` : '' }; },
  // les trois choix où l'on s'en remet aux autres : ils répondent, bien ou mal
  piece: d => { if (Math.random() < .5){ filForme(d.x, 1.5); filForme(d.y, 1.5); cBougerVestiaire(1.6);
      return { txt:`Une heure. Ils sont ressortis sans se parler, mais l'un a tenu la porte à l'autre. C'était pour une histoire de voiture.`, trace:`${d.x} et ${d.y} ont passé une heure dans la même pièce, et ça a suffi.` }; }
    cBougerVestiaire(-2.6); filRancune(d.x, 3); filForme(d.x, -2); filForme(d.y, -1.5);
    return { a:'refuse', txt:`On les a entendus depuis le parking. ${d.x} est ressorti le premier, sans regarder personne.`, trace:`Tu avais enfermé ${d.x} et ${d.y} dans une pièce. Ça n'a rien arrangé.` }; },
  choisit: d => { if (Math.random() < .5) return { txt:`Il a demandé jusqu'au lendemain. « Je préfère gagner ma place ici, d'abord. » Il avait appelé son père.`, trace:`${d.x} a choisi de rester, et tu lui avais laissé le choix.` };
    const p = cForcerOnze(d.x, true, d.y); if (p) filForme(p, -1.5);
    return { a:'joue', txt:`« Je veux qu'ils me voient. » Il l'a dit sans baisser les yeux. ${p || d.y} reste sur le banc.`, trace:`Tu avais laissé ${d.x} choisir. Il a voulu qu'on le voie.` }; },
  avoue: d => { if (Math.random() < .55){ const r = FIL_FAIT.soin({ ...d, n:1 });
      return { txt:`Dix minutes sur la pluie et le beau temps. Puis il a retiré sa chaussure. Une semaine de repos, et il a dit merci au docteur. ${r.txt}`, trace:`${d.x} a fini par te le dire lui-même.` }; }
    return { ...filCasser(d.x, .55), a:'tais', txt:`« Tout va bien, coach. » Il a tapé deux fois du pied par terre pour te le montrer. Il joue samedi.`, trace:`${d.x} t'avait dit que tout allait bien. Tu savais que non.` }; },
  tribune: () => { S.tribune = 1; },
  malaise: () => ({ casse: Math.random() < .65 }),
  excuse: d => { const j = cJoueur(d.y); if (j){ j.rancune = 0; bougerForme(j, 2.5); } },
};
function filAppliquer(o){
  const d = o.d || {}; let mot = o.mot || '', r = null;
  if (o.fait) (Array.isArray(o.fait) ? o.fait : [o.fait]).forEach(k => { const x = FIL_FAIT[k]({ ...d, ...(o.pour || {}) }); if (x) r = { ...(r || {}), ...x }; });
  if (r && r.txt) mot = `${mot} ${r.txt}`.trim();
  (o.forme || []).forEach(([n, v]) => filForme(n, v));
  (o.rancune || []).forEach(([n, v]) => filRancune(n, v));
  if (o.credit) filCredit(o.credit);
  if (o.offres) S.bonusOffres = (S.bonusOffres || 0) + o.offres;
  // une issue tirée au sort peut changer la suite de l'histoire (`r.a`) et ce qu'on en retient
  const a = r && r.a || o.a, trace = r && r.trace || o.trace;
  if (o.dans || o.ans){
    let an = S.annee, j = 0;
    if (o.ans){ an += ri(o.ans[0], o.ans[1]); j = ri(3, 22); }
    else { j = S.journee + ri(o.dans[0], o.dans[1]); if (j > 32){ an++; j = Math.max(3, j - 30); } }
    S.fils = (S.fils || []).concat({ id:o.id, a, d:{ ...d, ...(r && r.casse != null ? { casse:r.casse } : {}) }, an, j, club:S.club.nom, de:S.annee });
  }
  if (trace) S.filTrace = (S.filTrace || []).concat({ an:S.annee, t:trace });
  return mot.trim();
}
const filClub = f => f.club === S.club.nom;   // une histoire de vestiaire ne survit pas à un départ

/* ================== JOUEUR·EUSE ================== */
const filLigne = () => S.equipe.filter(j => j.poste !== 'G' && dispoDe(j));
const FILS_J = [
  /* ---- avant vingt-deux ans ---- */
  { id:'copain', moment: () => S.moi.age <= 21 && S.journee >= 3,
    ctx: () => { const y = S.equipe.filter(j => j.poste !== 'G' && !j.monte).sort((a, b) => a.niv - b.niv)[0]; return y ? { x:filNom(), y:y.nom } : null; },
    titre: () => "Il est devant ta porte, avec un sac",
    texte: d => `${d.x} a dormi trois ans dans le lit d'à côté, au centre. Le club ne l'a pas gardé. « Deux semaines. Le temps qu'un club me prenne à l'essai. »`,
    opts: d => [
      { l:"Lui donner ton canapé", fit:-6, liens:{ vestiaire:1 }, fil:{ a:'canape', ans:[4, 7], d, mot:`Deux semaines sont devenues deux mois. Un matin, son sac n'était plus là, et la vaisselle était faite.`, trace:`Tu as hébergé ${d.x} quand le club ne l'a pas gardé.` },
        dit:[{ c:'vie', t:"🤝 il s'en souviendra" }, { c:'risk', t:"🫁 tes nuits, et tes jambes samedi" }] },
      { l:"Parler de lui au coach", liens:{ coach:-4 }, fil:{ a:'coach', ans:[1, 3], d, fait:'loge', mot:`Le coach l'a pris. Il n'y avait qu'une place : ${d.y} est parti en prêt à l'étranger, sans savoir pourquoi.`, trace:`Tu as fait entrer ${d.x} au club. ${d.y} lui a laissé sa place sans le savoir.` },
        dit:[{ c:'foot', t:`🎽 ${d.x} rejoint ton vestiaire` }, { c:'risk', t:`💔 il n'y a qu'une place, et c'est ${d.y} qui la perd` }, { c:'risk', t:"🎽 le coach n'aime pas qu'on lui force la main" }] },
      { l:"« Je ne peux pas »", fit:2, ment:-1.6, coup:"cette porte que tu as refermée", fil:{ a:'non', ans:[3, 6], d, mot:"Il a dit qu'il comprenait. Il a mis longtemps à redescendre l'escalier.", trace:`Tu n'as pas ouvert ta porte à ${d.x}.` },
        dit:[{ c:'foot', t:"🫁 tu restes sur ton match" }, { c:'risk', t:"🧠 tu y repenseras" }] }],
    suite: { ok: () => true,
      vue: f => { const { x } = f.d, adv = adversaire(S.journee).nom;
        if (f.a === 'coach' && filClub(f) && filLa(x)) return { titre:`${x} a levé la main`,
          texte:`Quelqu'un a parlé à un journaliste, et le coach veut un nom. C'était toi. Dans le silence, ${x} a levé la main. Il ne t'a pas regardé.`,
          opts:[
            { l:"Le laisser faire", ligneMoi:-3, ment:-2.6, coup:`la main ${dDe(x)}`, fil:{ rancune:[[x, 4]], forme:[[x, -3]], d:f.d, mot:`Il a fini la semaine avec la réserve. « On est quittes », il a dit.`, trace:`${x} a payé pour toi.` },
              dit:[{ c:'foot', t:"🎽 le coach ne saura rien" }, { c:'risk', t:`💔 ${x} paie à ta place` }] },
            { l:"« C'est moi »", liens:{ coach:-9 }, ligneMoi:8, fil:{ forme:[[x, 2]], d:f.d, mot:`Personne n'a bougé. Puis quelqu'un a dit : « Bon, on s'entraîne ? »`, trace:`Tu n'as pas laissé ${x} payer pour toi.` },
              dit:[{ c:'foot', t:"✊ ta ligne te suivra" }, { c:'risk', t:"🎽 le coach s'en souviendra samedi" }] }] };
        if (f.a === 'non') return { titre:`${x} joue en face, samedi`,
          texte:`Il a fini par trouver un club : ${adv}. Un journaliste lui a demandé s'il te connaissait. « On était deux dans la chambre. Il y en a un qui a refermé la porte. »`,
          opts:[
            { l:"Aller le voir avant le match", ment:-1, coup:"ce que tu lui as dit dans le couloir", liens:{ supporters:-4 }, fil:{ d:f.d, mot:`Tu avais préparé une phrase. Il t'a serré la main avant. « J'avais besoin que quelqu'un me dise non, peut-être. »`, trace:`Tu as retrouvé ${x} dans un couloir.` },
              dit:[{ c:'vie', t:"🕊️ vous en serez là, au moins" }, { c:'risk', t:"📣 ton stade n'aime pas les embrassades" }] },
            { l:"Lui répondre dans le journal", liens:{ supporters:7 }, fil:{ fait:'marque', d:f.d, mot:`Ta phrase a fait la une. Il l'a découpée.`, trace:`${x} et toi, vous vous êtes parlé par journaux.` },
              dit:[{ c:'foot', t:"📣 le stade adore" }, { c:'risk', t:"⚔️ il ne te lâchera pas samedi : tout sera plus dur" }] },
            { l:"Ne rien dire", ment:-1.8, coup:`ce qu'a dit ${x}`, liens:{ coach:3 }, fil:{ d:f.d, mot:"Tu as éteint la radio. Quelqu'un l'a rallumée au vestiaire.", trace:`Tu n'as jamais répondu à ${x}.` },
              dit:[{ c:'foot', t:"🎽 le coach apprécie le silence" }, { c:'risk', t:"🧠 ça reste en travers" }] }] };
        return { titre:`${x} a gardé ton numéro`,
          texte:`${f.a === 'canape' ? 'Deux mois sur ton canapé, il y a des années.' : 'Il est parti du club depuis longtemps.'} Aujourd'hui il a un club, une maison et un canapé à lui. « On cherche quelqu'un comme toi. J'ai donné ton nom. Je leur devais bien ça, et à toi aussi. »`,
          opts:[
            { l:"Les laisser venir te voir", liens:{ agent:7, club:-7 }, fil:{ offres:1, d:f.d, mot:`Ils étaient deux dans la tribune, avec un carnet. Ton directeur sportif les a reconnus.`, trace:`${x} t'a rendu ce que tu lui avais donné.` },
              dit:[{ c:'foot', t:"📞 un club de plus en juin" }, { c:'risk', t:"🏟️ ton club l'apprendra" }] },
            { l:"« Prends plutôt un jeune d'ici »", liens:{ club:8, agent:-6, vestiaire:1 }, fil:{ d:f.d, mot:`« Tu fais toujours ça », il a dit. Un gamin du centre est parti chez eux au printemps.`, trace:`Un gamin a eu sa chance grâce à ${x} et toi.` },
              dit:[{ c:'foot', t:"🏟️ le club te le rendra" }, { c:'risk', t:"🤝 ton agent ne comprend pas" }] },
            { l:"Aller dormir chez lui, un soir", fit:-5, liens:{ proches:4 }, axes:{ ment:2 }, fil:{ d:f.d, mot:`Il t'a donné le canapé. Il a dit que c'était la moindre des choses.`, trace:`Des années après, c'est toi qui as dormi chez ${x}.` },
              dit:[{ c:'vie', t:"🧠 ça te remet d'aplomb" }, { c:'risk', t:"🫁 trois heures de route" }] }] }; } } },

  /* ---- entre vingt-deux et trente ans ---- */
  { id:'boite', moment: () => S.moi.age >= 22 && S.journee >= 3 && S.journee <= 26,
    ctx: () => { const j = pick(filLigne().filter(q => q.age <= 29).sort((a, b) => b.niv - a.niv).slice(0, 6)); return j ? { x:j.nom } : null; },
    titre: d => `${d.x} boite quand personne ne regarde`,
    texte: d => `Il t'a vu le voir. « Samedi, il y a quelqu'un pour moi dans la tribune. Un grand club. Ça n'arrivera pas deux fois. Tu ne dis rien. »`,
    opts: d => [
      { l:"Ne rien dire", ligneMoi:4, fil:{ a:'rien', dans:[2, 4], d, fait:'silence', mot:`Il t'a tapé sur l'épaule avant l'échauffement. Fort, comme si c'était toi qui jouais ta vie.`, trace:`Tu savais que ${d.x} boitait.` },
        dit:[{ c:'foot', t:"✊ ta ligne garde ses secrets" }, { c:'risk', t:`🩼 ${d.x} peut y laisser sa saison, et tu le savais` }] },
      { l:"Le dire au kiné", liens:{ coach:5 }, ligneMoi:-6, fil:{ a:'kine', dans:[2, 4], d, fait:'repos', rancune:[[d.x, 2]], mot:`${d.x} a appris qu'il ne jouerait pas à deux heures du match. Le siège dans la tribune était occupé.`, trace:`Tu as dit au kiné que ${d.x} boitait.` },
        dit:[{ c:'foot', t:`🩺 ${d.x} ne cassera pas` }, { c:'risk', t:"💔 il manque le match de sa vie, à cause de toi" }] }],
    suite: { ok: f => filClub(f) && filLa(f.d.x),
      vue: f => { const { x, casse } = f.d;
        return f.a === 'rien' ? (casse ? { titre:`Des béquilles contre le mur`,
          texte:`${x} en a pour des mois. Le kiné t'a pris à part. « Il me dit que personne ne l'avait vu boiter. Tu t'entraînes à côté de lui tous les jours. »`,
          opts:[
            { l:"« Je le savais »", liens:{ coach:-8 }, axes:{ ment:2 }, fil:{ d:f.d, mot:`Il a noté quelque chose, puis il a rayé. « Il me l'a dit aussi, tu sais. Il voulait voir si tu le dirais. »`, trace:`Tu as dit que tu savais.` },
              dit:[{ c:'vie', t:"🧠 tu dormiras" }, { c:'risk', t:"🎽 le coach comptait sur toi pour ça" }] },
            { l:"« Je n'ai rien vu »", ment:-3, coup:`la jambe ${dDe(x)}`, liens:{ coach:2 }, fil:{ d:f.d, mot:`Il a dit « d'accord », et il est resté assis.`, trace:`Tu as dit que tu n'avais rien vu.` },
              dit:[{ c:'foot', t:"🎽 rien ne change pour toi" }, { c:'risk', t:"🧠 tu le porteras un moment" }] }] }
          : { titre:`${x} a signé`, texte:`Il a tenu quatre-vingt-dix minutes, et le grand club a rappelé. Il part en juin. « Je leur ai dit qu'il y en avait un autre à regarder, ici. Si tu veux que j'insiste. »`,
          opts:[
            { l:"« Insiste »", liens:{ agent:8, club:-7 }, fil:{ offres:1, d:f.d, mot:`Il a appelé devant toi. Il a dit ton nom deux fois.`, trace:`${x} a parlé de toi à son grand club.` },
              dit:[{ c:'foot', t:"📞 un club de plus regarde vers toi" }, { c:'risk', t:"🏟️ ici, on n'aime pas les couloirs" }] },
            { l:"« Finis d'abord la saison avec nous »", ligneMoi:7, liens:{ agent:-4 }, fil:{ forme:[[x, 3]], d:f.d, mot:`Il a couru comme s'il restait dix ans.`, trace:`${x} a fini sa saison à fond, parce que tu le lui avais demandé.` },
              dit:[{ c:'foot', t:"✊ il finira à fond, et ta ligne avec lui" }, { c:'risk', t:"🤝 ton agent aurait aimé l'appel" }] }] })
          : { titre:`${x} mange seul`, texte:`Le grand club a pris quelqu'un d'autre. Le kiné dit que la cuisse aurait lâché. ${x} dit qu'on ne saura jamais. À la cantine, il a changé de table.`,
          opts:[
            { l:"Aller s'asseoir en face de lui", ment:-1.4, coup:"ce repas", ligneMoi:7, fil:{ forme:[[x, 2.5]], d:f.d, mot:`Il n'a rien dit jusqu'au café. « Tu l'aurais dit pour n'importe qui ? » Tu as dit oui. Il a réfléchi.`, trace:`Tu es allé t'asseoir en face ${dDe(x)}.` },
              dit:[{ c:'foot', t:"✊ ta ligne respire" }, { c:'risk', t:"🧠 il a le droit de t'en vouloir, et il le dira" }] },
            { l:"Lui laisser du temps", ligneMoi:-4, fit:3, fil:{ rancune:[[x, 2]], d:f.d, mot:`Il a gardé cette table jusqu'en mai.`, trace:`${x} ne t'a plus parlé cette saison-là.` },
              dit:[{ c:'foot', t:"🫁 ta semaine est à toi" }, { c:'risk', t:"💔 il ne reviendra pas tout seul" }] }] }; } } },

  { id:'primes', moment: () => S.moi.age >= 22 && S.journee >= 4 && S.journee <= 24 && niveau() >= S.club.force + 2,
    ctx: () => { const j = pick(filLigne().filter(q => q.age >= 24)); return j ? { x:j.nom } : null; },
    titre: () => "Ils t'ont choisi, toi",
    texte: d => `Les primes n'ont pas bougé depuis trois ans. ${d.x} parle pour tous les autres. « Le président ne peut pas te dire non, à toi. À nous, il l'a déjà dit. »`,
    opts: d => [
      { l:"Monter pour tout le monde", liens:{ club:-6 }, ligneMoi:5, fil:{ a:'tous', dans:[2, 5], d, mot:`Le président t'a écouté debout. Il a demandé une semaine pour réfléchir.`, trace:"Tu es monté voir le président pour les primes de tout le monde." },
        dit:[{ c:'foot', t:"✊ ils ne l'oublieront pas" }, { c:'risk', t:"🏟️ le club saura qui a parlé" }] },
      { l:"Monter, et parler aussi de ton contrat", fil:{ a:'seul', dans:[3, 7], d, fait:'contrat', mot:`Pour eux, il a dit non. Pour toi, il a dit oui. Il t'a demandé de garder ça entre vous.`, trace:"Tu es monté pour eux, et tu es redescendu avec ton augmentation." },
        dit:[{ c:'foot', t:"💰 14 % de plus, tout de suite" }, { c:'risk', t:"👀 une fiche de paie, ça finit toujours par se voir" }] },
      { l:"« Ce n'est pas mon rôle »", liens:{ club:6 }, ligneMoi:-4, fil:{ a:'non', dans:[2, 5], d, mot:`${d.x} a dit qu'il irait lui-même, alors.`, trace:`Tu as laissé ${d.x} monter à ta place.` },
        dit:[{ c:'foot', t:"🏟️ le club apprécie" }, { c:'risk', t:`💔 ${d.x} ira tout seul` }] }],
    suite: { ok: f => filClub(f) && filLa(f.d.x),
      vue: f => { const { x } = f.d;
        return f.a === 'tous' ? { titre:"Le président dit oui, à une condition",
          texte:`« Je n'ai qu'une enveloppe. Je peux augmenter leurs primes si quelqu'un gagne un peu moins. Quelqu'un qui en a les moyens. » Il n'a pas dit de nom.`,
          opts:[
            { l:"Baisser ton salaire de 10 %", liens:{ supporters:7 }, ligneMoi:11, fil:{ fait:'baisse', d:f.d, mot:`Tu avais demandé que ça ne se sache pas. Le lendemain, ${x} avait plié ton maillot sur ta chaise.`, trace:"Tu as baissé ton salaire pour les primes des autres." },
              dit:[{ c:'foot', t:"✊ ta ligne ira au feu pour toi" }, { c:'risk', t:"💰 et ce salaire-là, tu ne le reverras pas de sitôt" }] },
            { l:"« Ce n'est pas à moi de payer »", ligneMoi:-6, liens:{ club:3 }, axes:{ ment:1 }, fil:{ d:f.d, mot:`C'était vrai. Au vestiaire, ça n'a pas suffi.`, trace:"Les primes n'ont jamais bougé." },
              dit:[{ c:'foot', t:"💰 ton contrat ne bouge pas" }, { c:'risk', t:"💔 ils n'auront rien, et ils savent pourquoi" }] }] }
        : f.a === 'seul' ? { titre:"Une photocopie sur le banc",
          texte:`Quelqu'un a laissé ta fiche de paie au milieu du vestiaire. La date est celle du jour où tu es monté pour eux. Personne n'y a touché. ${x} a juste demandé : « C'est vrai ? »`,
          opts:[
            { l:"Rendre l'augmentation", liens:{ club:-4 }, ligneMoi:5, fil:{ fait:'rendre', d:f.d, mot:`Le président a cru à une plaisanterie. Au vestiaire, quelqu'un a brûlé la photocopie dans un lavabo.`, trace:"Tu as rendu ton augmentation." },
              dit:[{ c:'foot', t:"✊ ils peuvent passer à autre chose" }, { c:'risk', t:"💰 ton ancien salaire" }] },
            { l:"« Oui. Et je le vaux »", ligneMoi:-11, axes:{ ment:1.5 }, liens:{ agent:4 }, fil:{ rancune:[[x, 2]], d:f.d, mot:`Il y a eu un silence, puis des casiers.`, trace:"Tu as gardé ton augmentation, et tout le monde l'a su." },
              dit:[{ c:'foot', t:"💰 tu gardes tout" }, { c:'risk', t:"💔 on ne te cherchera plus beaucoup" }] }] }
        : { titre:`${x} s'entraîne avec la réserve`,
          texte:`Il est monté sans toi. Il a dit au président ce que tout le monde pensait. Depuis lundi, son casier est à l'autre bout du couloir.`,
          opts:[
            { l:"Aller le chercher", liens:{ club:-8 }, ligneMoi:9, fil:{ forme:[[x, 2]], d:f.d, mot:`Vous êtes revenus à deux par la porte principale. Personne n'a osé vous arrêter.`, trace:`Tu es allé chercher ${x} à la réserve.` },
              dit:[{ c:'foot', t:"✊ ta ligne attendait que quelqu'un bouge" }, { c:'risk', t:"🏟️ cette fois, c'est toi qu'on notera" }] },
            { l:"Te taire", ment:-1.6, coup:`le casier vide ${dDe(x)}`, liens:{ club:5 }, ligneMoi:-4, fil:{ forme:[[x, -3]], rancune:[[x, 4]], d:f.d, mot:`Il est revenu au bout d'un mois. Il ne parlait plus pour personne.`, trace:`${x} a payé pour ce que tout le monde pensait.` },
              dit:[{ c:'foot', t:"🏟️ le club te laisse tranquille" }, { c:'risk', t:`💔 ${x} a compris` }] }] }; } } },

  { id:'frere', moment: () => S.moi.age >= 23 && S.moi.age <= 30 && S.journee >= 3 && !!S.vie && proches() >= 35,
    ctx: () => { const r = (S.concurrents || [])[0]; return { r: r ? r.nom : '' }; },
    titre: () => "Ton frère a imprimé des cartes",
    texte: () => `Ton nom, et le sien dessous : « conseiller ». Il a quitté son travail vendredi. « Un agent, il a vingt joueurs. Moi, je n'en ai qu'un. »`,
    opts: d => [
      { l:"Le prendre comme agent", liens:{ proches:12, agent:-13 }, fil:{ a:'oui', ans:[1, 1], d, mot:`Ton agent a rendu tes dossiers dans une boîte à chaussures. Ton frère l'a ouverte comme un cadeau.`, trace:"Tu as pris ton frère comme agent." },
        dit:[{ c:'vie', t:"🏡 il ne te mentira jamais" }, { c:'risk', t:"🤝 aucun club ne connaît son numéro" }] },
      { l:"Dire non", liens:{ proches:-10, agent:5 }, fil:{ a:'non', ans:[1, 2], d, mot:`Il a repris les cartes une par une. Il t'en a laissé une.`, trace:"Tu as dit non à ton frère." },
        dit:[{ c:'foot', t:"🤝 ton agent continue" }, { c:'risk', t:"💔 il avait déjà quitté son travail" }] }],
    suite: { ok: () => true,
      vue: f => f.a === 'oui' ? { titre:"Ton frère a raccroché",
          texte:`Un grand club avait appelé. Ils parlaient de commission, de pourcentages, de clauses. « J'ai cru qu'ils se moquaient de moi. » Ils ont pris quelqu'un d'autre. Il te le dit trois semaines après.`,
          opts:[
            { l:"Reprendre un vrai agent", liens:{ proches:-15, agent:17 }, fil:{ d:f.d, mot:`Il a dit que c'était mieux. À Noël, il est arrivé tard et il est parti tôt.`, trace:"Tu as retiré tes dossiers à ton frère." },
              dit:[{ c:'foot', t:"🤝 les clubs rappellent" }, { c:'risk', t:"💔 ton frère, chez tes parents, sans travail" }] },
            { l:"Le garder", liens:{ proches:9, agent:-7 }, fil:{ d:f.d, mot:`Il s'est inscrit à des cours du soir. Il a trente fiches collées au-dessus de son lit.`, trace:"Ton frère est resté ton agent." },
              dit:[{ c:'vie', t:"🏡 il apprendra" }, { c:'risk', t:"🤝 sur ta carrière à toi" }] },
            { l:"Lui payer quelqu'un pour lui apprendre", debours:.3, liens:{ agent:8, proches:-2 }, fil:{ d:f.d, mot:`Un vieil agent, qui parle peu. Au bout d'un mois, ton frère posait les bonnes questions.`, trace:"Tu as payé quelqu'un pour apprendre le métier à ton frère." },
              dit:[{ c:'foot', t:"🤝 on recommence à t'appeler" }, { c:'risk', t:"💰 presque un tiers de ton salaire annuel" }] }] }
        : { titre:"Ton frère a trouvé un joueur",
          texte:`${f.d.r && filLa(f.d.r) ? `C'est ${f.d.r}. Celui qui veut ta place. Ton frère attend sur le parking, de l'autre côté.` : `Un gamin d'un club voisin, à ton poste. Ton frère était dans la tribune, samedi, avec un carnet.`} « Lui, il a dit oui. »`,
          opts:[
            { l:"Lui dire que tu es fier de lui", liens:{ proches:12 }, ment:-1.2, coup:"ton frère de l'autre côté du parking", fil:{ forme:[[f.d.r, 2.5]], d:f.d, mot:`Il a cherché le piège. Il n'y en avait pas.`, trace:"Ton frère a réussi sans toi, et tu le lui as dit." },
              dit:[{ c:'vie', t:"🏡 vous vous reparlez" }, { c:'risk', t: f.d.r && filLa(f.d.r) ? `🎽 ${f.d.r} a quelqu'un qui connaît tous tes défauts` : "🧠 il est dans un autre camp, maintenant" }] },
            { l:"Lui en vouloir", liens:{ proches:-8 }, axes:{ ment:1.8, spec:.8 }, fil:{ d:f.d, mot:`Tu t'es entraîné toute la semaine comme si c'était lui, en face.`, trace:"Ton frère a pris un autre joueur, et tu ne l'as pas digéré." },
              dit:[{ c:'foot', t:"🎯 ta colère sert à quelque chose" }, { c:'risk', t:"💔 ta mère a mis deux tables à Noël" }] }] } } },

  /* ---- après trente et un ans ---- */
  { id:'heritier', moment: () => S.moi.age >= 31 && S.journee >= 3 && S.journee <= 26,
    ctx: () => { const c = (S.concurrents || []).filter(q => q.age <= 26).sort((a, b) => a.age - b.age)[0]; return c ? { x:c.nom, neuf:filNom() } : null; },
    titre: d => `${d.x} a pris le casier à côté du tien`,
    texte: d => `C'est le coach qui l'a mis là. « Un jour, il aura ta place. Tu le sais, et lui aussi. J'aimerais que ce soit bien fait. Apprends-lui. »`,
    opts: d => [
      { l:"Tout lui apprendre", liens:{ coach:7, club:7 }, fil:{ a:'tout', dans:[7, 14], d, fait:'apprend', mot:`Il note tout. Même les choses que tu dis pour rire.`, trace:`Tu as appris le métier à ${d.x}.` },
        dit:[{ c:'foot', t:"🏟️ le club n'oubliera pas" }, { c:'risk', t:`🎽 ${d.x} te rattrape bien plus vite` }] },
      { l:"Lui montrer le minimum", axes:{ spec:1 }, liens:{ coach:-4 }, fil:{ a:'peu', dans:[6, 12], d, forme:[[d.x, -1.5]], mot:`Il a compris au bout de deux séances. Il a continué à dire merci.`, trace:`Tu as gardé tes secrets pour toi.` },
        dit:[{ c:'foot', t:"🎯 tu gardes ton avance" }, { c:'risk', t:"💔 il le sait, et il est trop poli pour le dire" }] },
      { l:"« Qu'il vienne la prendre »", axes:{ ment:2.4 }, fit:-5, ligneMoi:-3, fil:{ a:'duel', dans:[6, 12], d, forme:[[d.x, 2]], mot:`Les séances ont changé. Plus personne ne riait aux petits jeux.`, trace:`${d.x} et toi, vous vous êtes battus pour une place.` },
        dit:[{ c:'foot', t:"🧠 tu te sens vingt ans" }, { c:'risk', t:"🫁 ton corps, lui, a compté" }, { c:'risk', t:"✊ ta ligne marche sur des œufs" }] }],
    suite: { ok: f => filClub(f) && (S.concurrents || []).some(c => c.nom === f.d.x),
      vue: f => { const { x } = f.d;
        return f.a === 'tout' ? { titre:`${x} refuse de commencer`,
          texte:`Le coach l'avait mis dans le onze, à ta place. ${x} est allé le voir. « Pas contre lui. Pas encore. » Le coach te regarde. « Il attend que tu lui dises quelque chose. »`,
          opts:[
            { l:"« Mets-le »", forfait:1, liens:{ coach:8, supporters:7 }, axes:{ ment:1 }, fil:{ forme:[[x, 3]], d:f.d, mot:`Tu l'as regardé depuis la tribune. À la soixantième, il a fait ton geste. Exactement ton geste.`, trace:`Tu as laissé ta place à ${x}, un samedi, de toi-même.` },
              dit:[{ c:'vie', t:"📣 le stade t'applaudira debout" }, { c:'risk', t:"👕 tu ne joues pas samedi, et peut-être pas le suivant" }] },
            { l:"La garder encore un peu", liens:{ coach:-3 }, axes:{ ment:-1 }, fil:{ forme:[[x, -2]], d:f.d, mot:`« Encore un peu », il a répété, comme si c'était à lui de te consoler.`, trace:`${x} t'a rendu ta place, et tu l'as prise.` },
              dit:[{ c:'foot', t:"👕 tu joues samedi" }, { c:'risk', t:`💔 ${x} ne le proposera pas deux fois` }] }] }
        : f.a === 'peu' ? { titre:`${x} a demandé à partir`,
          texte:`Le président voulait savoir pourquoi. ${x} a répondu qu'il n'apprenait plus rien ici. Il n'a pas dit ton nom. Tout le monde l'a entendu quand même.`,
          opts:[
            { l:"Aller lui parler, et recommencer", liens:{ club:9 }, fit:-5, ligneMoi:4, fil:{ fait:'apprend', d:f.d, mot:`Tu as commencé par la première chose que tu lui avais cachée. Il la connaissait déjà.`, trace:`Tu as fini par tout apprendre à ${x}.` },
              dit:[{ c:'foot', t:"🏟️ tu lui gardes un joueur" }, { c:'risk', t:`🎽 et ${x} te passera devant` }] },
            { l:"Le laisser partir", liens:{ club:-10 }, axes:{ spec:.5 }, fil:{ fait:'part', d:f.d, mot:`Un vétéran est venu prendre le casier. Il ne pose aucune question.`, trace:`${x} est parti apprendre ailleurs.` },
              dit:[{ c:'foot', t:"👕 plus personne derrière toi" }, { c:'risk', t:"🏟️ le club perd son avenir, et sait pourquoi" }] }] }
        : { titre:`${x} s'est relevé en souriant`,
          texte:`Un tacle, au petit jeu. Trop fort, et c'était le tien. Il s'est relevé. « C'est comme ça que je veux apprendre. » Le coach a arrêté la séance. Il vous veut tous les deux dans son bureau.`,
          opts:[
            { l:"Dire que c'est ta faute", liens:{ coach:-6 }, ligneMoi:8, fil:{ forme:[[x, 2]], d:f.d, mot:`${x} a dit exactement la même chose, en même temps.`, trace:`${x} et toi, dans un bureau, à vouloir payer tous les deux.` },
              dit:[{ c:'foot', t:"✊ la ligne souffle enfin" }, { c:'risk', t:"🎽 le coach en prend note" }] },
            { l:"« C'est la règle du jeu »", axes:{ ment:1.5 }, ligneMoi:-5, liens:{ coach:2 }, fil:{ forme:[[x, 1]], d:f.d, mot:`Le coach a presque souri. Les autres, non.`, trace:`Tu n'as jamais rien lâché à ${x}.` },
              dit:[{ c:'foot', t:"🧠 personne ne te donnera rien, et tu ne demandes rien" }, { c:'risk', t:"✊ ta ligne est fatiguée de vous deux" }] }] }; } } },
  /* Le coach te demande ton avis : à trente ans, on ne te montre plus de vidéo. */
];
ARRETS.push({ id:'coachAvis', quand: () => S.moi.age >= 30 && S.journee >= 4 && ((S.vuArrets || {}).coachAvis || 0) < 1 && filLigne().length >= 6,
  sujet: () => { const po = pick(['D', 'M', 'A'].filter(p => p !== S.moi.poste)); const l = S.equipe.filter(j => j.poste === po && dispoDe(j)).sort((a, b) => b.niv - a.niv), n = FORMATION[po];
    const x = l[n - 1] || l[0], y = l[n] || l[1]; return { nom:null, x: x.nom, y: (y || x).nom, ay: (y || x).age }; },
  titre: () => "Le coach te garde après la causerie",
  texte: q => `« Entre nous. ${q.x} ou ${q.y}, samedi ? Tu joues avec eux tous les jours. Moi, je les regarde de loin. »`,
  options:[], opts: q => [
    { l:q.x, liens:{ coach:5 }, ligneMoi:-1.5, fil:{ forme:[[q.x, 2]], rancune:[[q.y, 3]], mot:`${q.y} l'a su avant le dîner. On ne sait jamais comment.` },
      dit:[{ c:'foot', t:"🎽 le coach t'écoute" }, { c:'risk', t:`🪑 ${q.y} saura qui l'a mis sur le banc` }] },
    { l:q.y, liens:{ coach:5 }, ligneMoi:-1.5, fil:{ forme:[[q.y, 2.5]], rancune:[[q.x, 3]], mot:`${q.x} a joué avec toi toute la saison. Il t'a demandé si c'était vrai.` },
      dit:[{ c:'foot', t:"🎽 le coach t'écoute" }, { c:'risk', t:`🪑 ${q.x} perd sa place, et c'est toi` }] },
    { l:"« Ce n'est pas à moi de le dire »", liens:{ coach:-5 }, ligneMoi:4, fil:{ mot:`Il a hoché la tête, déçu. Dans le couloir, ils étaient deux à faire semblant de lacer leurs chaussures.` },
      dit:[{ c:'foot', t:"✊ tu restes un des leurs" }, { c:'risk', t:"🎽 il ne te demandera plus" }] }] });

/* ================== ENTRAÎNEUR·EUSE ================== */
const FILS_C = [
  { id:'retard', moment: () => S.journee >= 3 && S.journee <= 25,
    ctx: () => { const x = cCadre(), y = pick(S.equipe.filter(j => j.nom !== x && dispoDe(j) && j.poste !== 'G' && !j.monte).sort((a, b) => a.niv - b.niv).slice(0, 7)); 
      const z = pick(S.equipe.filter(j => j.nom !== x && y && j.nom !== y.nom && dispoDe(j) && j.poste !== 'G').sort((a, b) => b.niv - a.niv).slice(0, 6)); return cJoueur(x) && y && z ? { x, y:y.nom, z:z.nom } : null; },
    titre: () => "Deux retards, ce matin",
    texte: d => `${d.x}, ton meilleur joueur : vingt minutes. ${d.y}, qui ne joue presque pas : vingt minutes. Ils sont arrivés par la même porte. Vingt personnes attendent de voir ce que tu vas faire.`,
    opts: d => [
      { l:"Tous les deux dehors, samedi", ligne:2.6, liens:{ president:-4 }, fil:{ a:'deux', dans:[4, 8], d, fait:'deux', rancune:[[d.x, 2.5]], mot:`${d.x} n'a pas discuté. C'est ce qui a fait le plus de bruit.`, trace:`Tu as écarté ${d.x} pour vingt minutes de retard.` },
        dits:[{ c:'foot', t:"✊ la règle vaut pour tout le monde" }, { c:'risk', t:`⚽ samedi, sans ${d.x}` }] },
      { l:`Seulement ${d.y}`, ligne:-2.4, liens:{ president:3 }, fil:{ a:'un', dans:[3, 7], d, rancune:[[d.y, 5]], forme:[[d.y, -2.5]], mot:`${d.y} a demandé si ${d.x} avait un autre règlement que lui. Tu as dit que ça ne le regardait pas.`, trace:`Tu n'as puni que ${d.y}.` },
        dits:[{ c:'foot', t:"⚽ ton onze ne bouge pas" }, { c:'risk', t:`💔 ${d.y} paie pour deux, et tout le monde a compté` }] },
      { l:"Fermer les yeux, une fois", ligne:-1, axes:{ groupe:-.6 }, fil:{ a:'rien', dans:[3, 7], d, mot:`Tu as commencé la séance. Quelqu'un, au fond, a regardé sa montre.`, trace:"Tu avais fermé les yeux, une fois." },
        dits:[{ c:'foot', t:"🕊️ personne ne manque samedi" }, { c:'risk', t:"⏰ demain, l'heure voudra dire autre chose" }] }],
    suite: { ok: f => filClub(f) && [f.d.x, f.d.y, f.d.z].every(cJoueur) && dispoDe(cJoueur(f.d.z)),
      vue: f => { const { x, y, z } = f.d;
        return f.a === 'deux' ? { titre:`${z} arrive à dix heures vingt`,
          texte:`Son fils était aux urgences. Il va bien. ${z} n'a pas prévenu, et il ne cherche pas d'excuse. « La règle, c'est vous qui l'avez écrite. » ${x} regarde de loin.`,
          opts:[
            { l:"« Tu joues samedi »", ligne:1.4, fil:{ rancune:[[x, 3.5]], forme:[[z, 2.5]], credit:-5, d:f.d, mot:`${x} a demandé : « Et moi, vous m'aviez demandé pourquoi ? » Tu ne lui avais pas demandé.`, trace:`La règle a plié pour ${z}, pas pour ${x}.` },
              dits:[{ c:'vie', t:"🏡 il y a des règles qui ne servent pas à ça" }, { c:'risk', t:`😤 ${x} n'avait eu droit à aucune question` }] },
            { l:"« Samedi, tu regardes »", ligne:-2, axes:{ groupe:.8 }, fil:{ fait:'dehors', d:{ ...f.d, x:z }, forme:[[z, -3]], credit:6, mot:`${z} a hoché la tête, et il est reparti à l'hôpital.`, trace:`Tu as puni ${z} le jour où son fils était aux urgences.` },
              dits:[{ c:'foot', t:"✊ ta parole ne plie pas" }, { c:'risk', t:`💔 ${z} n'oubliera pas ce jour-là` }] }] }
        : f.a === 'un' ? { titre:`${z} avait un chronomètre`,
          texte:`Il est arrivé avec vingt minutes de retard, exprès, et il a posé le chronomètre sur ton bureau. « Vingt minutes. Comme ${x}. Je voulais savoir de quel règlement je dépends. » ${y} attend dans le couloir.`,
          opts:[
            { l:`Aller s'excuser auprès ${cDe(y)}`, ligne:3, liens:{ president:-4, presse:-3 }, fil:{ fait:'excuse', credit:7, d:f.d, mot:`Devant tout le monde. ${y} a dit que ce n'était pas la peine. Il avait les yeux rouges.`, trace:`Tu t'es excusé auprès ${cDe(y)}, devant tout le groupe.` },
              dits:[{ c:'foot', t:"✊ on te respecte plus qu'avant" }, { c:'risk', t:"🏛️ le président trouve ça faible" }] },
            { l:`Sortir ${z} aussi`, ligne:-3.4, liens:{ president:3 }, fil:{ fait:'dehors', d:{ ...f.d, x:z }, rancune:[[z, 5]], credit:-6, mot:`Il a repris son chronomètre. « Merci. C'est clair, maintenant. »`, trace:`${z} et ${y} sont restés dehors. ${x}, jamais.` },
              dits:[{ c:'foot', t:"🏛️ personne ne te marche dessus" }, { c:'risk', t:"💔 ils savent tous qu'il y a deux règlements" }] }] }
        : { titre:"Ils sont cinq, ce matin",
          texte:`La séance était à dix heures. À dix heures vingt, ils sont arrivés à cinq, en riant. ${z} était avec eux. ${y}, lui, attendait depuis neuf heures et demie. « On commence quand, coach ? »`,
          opts:[
            { l:"Annuler la séance, et les renvoyer chez eux", fit:5, plan:-2.2, ligne:2.6, axes:{ groupe:.8 }, fil:{ rancune:[[z, 2]], forme:[[y, 2.5]], d:f.d, mot:`Le terrain vide, à dix heures et demie. Le lendemain, ils étaient tous là à neuf heures.`, trace:"Tu as renvoyé tout le monde un mercredi matin." },
              dits:[{ c:'foot', t:"✊ l'heure redevient l'heure" }, { c:'risk', t:"📋 une séance perdue avant samedi" }] },
            { l:"Commencer, sans un mot", ligne:-3.4, liens:{ president:-4 }, fil:{ forme:[[y, -2.5]], credit:-5, d:f.d, mot:`${y} a arrêté d'arriver en avance.`, trace:"Un matin, ils étaient cinq en retard, et tu n'as rien dit." },
              dits:[{ c:'foot', t:"📋 la séance a lieu" }, { c:'risk', t:`💔 ${y} a compris que ça ne servait à rien` }] }] }; } } },

  { id:'luiMoi', moment: () => S.journee >= 5 && S.journee <= 25,
    ctx: () => { const x = cJoueur(cCadre()); if (!x) return null; const onze = (S.compoSem || {}).sam || [];
      const y = S.equipe.filter(j => j.nom !== x.nom && j.poste !== 'G' && onze.includes(j.nom)).sort((a, b) => (a.poste === x.poste ? 0 : 1) - (b.poste === x.poste ? 0 : 1) || a.niv - b.niv)[0];
      const z = y && S.equipe.filter(j => j.nom !== x.nom && j.nom !== y.nom && j.poste !== 'G' && onze.includes(j.nom)).sort((a, b) => a.niv - b.niv)[0];
      return y && z && x.poste !== 'G' ? { x:x.nom, y:y.nom, z:z.nom } : null; },
    titre: d => `« C'est lui, ou moi »`,
    texte: d => `${d.x} a fermé la porte. Il ne veut plus jouer avec ${d.y}. Il ne dit pas pourquoi. « Vous savez ce que je vaux. Vous savez ce qu'il vaut. »`,
    opts: d => [
      { l:`Écarter ${d.y}`, ligne:-2.6, liens:{ president:3 }, fil:{ a:'cede', dans:[4, 8], d, fait:'dehors', pour:{ x:d.y }, forme:[[d.x, 3], [d.y, -3]], rancune:[[d.y, 4]], mot:`${d.y} a demandé ce qu'il avait fait. Tu n'avais pas la réponse.`, trace:`Tu as écarté ${d.y} parce que ${d.x} le demandait.` },
        dits:[{ c:'foot', t:`⚽ ${d.x} jouera comme jamais` }, { c:'risk', t:`💔 ${d.y} n'a rien fait, et tu ne peux pas lui dire pourquoi` }] },
      { l:"« C'est moi qui fais l'équipe »", ligne:2.4, liens:{ direction:-4 }, fil:{ a:'refuse', dans:[4, 8], d, forme:[[d.x, -2.5]], rancune:[[d.x, 3]], mot:`Il a laissé la porte ouverte en sortant.`, trace:`${d.x} t'avait demandé de choisir. Tu avais choisi l'équipe.` },
        dits:[{ c:'foot', t:"✊ le vestiaire l'a su dans l'heure" }, { c:'risk', t:`⚽ ${d.x} jouera avec le frein à main` }] },
      { l:"Les enfermer tous les deux", fit:-3, fil:{ a:'piece', dans:[4, 8], d, fait:'piece' }, axes:{ jeu:-.8 }, 
        dits:[{ c:'vie', t:"🎲 ça peut suffire, ou tout casser" }, { c:'risk', t:"🧠 tu y passes l'après-midi où tu devais préparer samedi" }] }],
    suite: { ok: f => filClub(f) && cJoueur(f.d.x) && cJoueur(f.d.z) && f.a !== 'piece',
      vue: f => { const { x, y, z } = f.d, cap = dCapitaine();
        return f.a === 'cede' ? { titre:`${x} a une autre idée`,
          texte:`Il s'est assis sans demander, cette fois. « ${y}, c'était bien. Maintenant, il y a ${z}. » Derrière la vitre, trois joueurs font semblant de s'étirer.`,
          opts:[
            { l:`Écarter ${z} aussi`, ligne:-4.6, liens:{ president:2 }, fil:{ fait:'dehors', d:{ ...f.d, x:z }, forme:[[x, 2.5], [z, -3]], rancune:[[z, 5]], credit:-10, mot:`Le lendemain, quelqu'un a appelé ${x} « coach ». Personne n'a ri.`, trace:`Une saison, c'est ${x} qui a fait l'équipe.` },
              dits:[{ c:'foot', t:`⚽ ${x} marche sur l'eau` }, { c:'risk', t:"💔 tout le monde sait maintenant qui décide" }] },
            { l:"« Non. Et c'était une erreur, la première fois »", ligne:4.4, liens:{ president:-6 }, fil:{ rancune:[[x, 6]], forme:[[x, -3.5], [y, 3]], credit:6, d:f.d, mot:`${y} l'a appris par les autres. Il est venu te serrer la main, sans rien dire.`, trace:`Tu as dit à ${x} que tu t'étais trompé.` },
              dits:[{ c:'foot', t:"✊ ils attendaient ça depuis des semaines" }, { c:'risk', t:`⚽ tu perds ${x} pour un moment, et le président compte les buts` }] }] }
        : { titre:`${x} a une offre, et il te la montre`,
          texte:`Un grand club. Plus d'argent, et une équipe faite pour lui. « Eux, ils n'hésitent pas. Donnez-moi une raison de rester. »${cap && cap !== x ? ` Il regarde le brassard ${cDe(cap)}, sur la table.` : ''}`,
          opts:[
            ...(cap && cap !== x && cJoueur(cap) ? [{ l:"Lui donner le brassard", ligne:-2.4, debut:{ cap:x, fache:cap }, fil:{ forme:[[x, 3]], d:f.d, mot:`${cap} l'a retiré lui-même. Il l'a plié en quatre.`, trace:`${x} est resté, avec le brassard ${cDe(cap)}.` },
              dits:[{ c:'foot', t:`⚽ ${x} reste, et il est à fond` }, { c:'risk', t:`💔 ${cap} rend le brassard devant tout le monde` }] }] : []),
            { l:"« Je n'en ai pas d'autre que l'équipe »", ligne:2.6, liens:{ direction:-3 }, fil:{ fait:'libre', d:f.d, credit:4, mot:`Il a souri, pour la première fois. « Au moins, vous, vous ne changez pas. » Il partira en juin.`, trace:`${x} est parti libre, et vous vous êtes serré la main.` },
              dits:[{ c:'foot', t:"✊ personne n'est plus grand que l'équipe" }, { c:'risk', t:`🚪 ${x} partira en juin, et il ne rapportera rien` }] },
            { l:"Laisser la direction l'augmenter", liens:{ direction:-7, president:-2 }, ligne:-1.4, fil:{ forme:[[x, 1.5]], d:f.d, mot:`Il a signé. Dans le vestiaire, on connaissait le chiffre avant l'encre.`, trace:`${x} est resté, et tout le monde savait combien.` },
              dits:[{ c:'foot', t:`⚽ ${x} reste` }, { c:'risk', t:"🏦 la direction paie, et les autres viendront demander pareil" }] }] }; } } },

  /* ---- quand le club n'est pas encore grand ---- */
  { id:'vitrine', moment: () => rangClub() !== 'grand' && S.journee >= 4 && S.journee <= 24,
    ctx: () => { const g = cGaminDehors(); return g ? { x:g.nom, y:g.contre } : null; },
    titre: d => `Quelqu'un vient voir ${d.x}`,
    texte: d => `Un grand club sera dans la tribune, samedi. Le directeur sportif est venu te le dire lui-même, trop gentiment. « Ce serait bien qu'il joue. Pour lui. » À son poste, il y a ${d.y}.`,
    opts: d => [
      { l:`Le mettre à la place ${cDe(d.y)}`, liens:{ direction:7 }, ligne:-1.2, fil:{ a:'joue', dans:[3, 6], d, fait:'dedans', forme:[[d.x, 2]], mot:`Le directeur sportif t'a tapé dans le dos.`, trace:`Tu as mis ${d.x} en vitrine.` },
        dits:[{ c:'foot', t:"🏦 la direction te le rendra" }, { c:'risk', t:`🪑 ${d.y} sort pour une affaire d'argent` }] },
      { l:"Dire qu'il est blessé", liens:{ direction:-6 }, fil:{ a:'cache', dans:[3, 7], d, mot:`Le siège est resté vide. ${d.x} s'est entraîné toute la semaine sans comprendre pourquoi on lui demandait des nouvelles de sa cheville.`, trace:`Tu as inventé une blessure à ${d.x}.` },
        dits:[{ c:'foot', t:"🌱 tu le gardes" }, { c:'risk', t:`💔 et ${d.x} finira par le savoir` }] },
      { l:"Lui dire, et le laisser choisir", ligne:1.4, liens:{ direction:-3 }, fil:{ a:'choix', dans:[3, 6], d, fait:'choisit', forme:[[d.x, 3]], credit:5 }, axes:{ jeu:-.6 },
        dits:[{ c:'vie', t:"🤝 il n'oubliera pas que tu lui as demandé" }, { c:'risk', t:`🎲 s'il dit oui, ${d.y} sort quand même` }, { c:'risk', t:"🏦 la direction n'aime pas qu'on demande aux joueurs" }] }],
    suite: { ok: f => filClub(f) && cJoueur(f.d.x) && f.a !== 'choix',
      vue: f => { const { x, y } = f.d;
        return f.a === 'joue' ? { titre:"Ils reviennent, avec un chiffre",
          texte:`Il y a beaucoup de zéros. De quoi refaire la pelouse, le centre, et la moitié de ton équipe. ${x} a déjà fait sa valise dans sa tête. Le directeur sportif a déjà dit oui dans la sienne.`,
          opts:[
            { l:"Le laisser partir en juin", liens:{ direction:9, president:5, supporters:-8 }, fil:{ fait:'libre', d:f.d, forme:[[x, 1]], mot:`Ils ont fait la photo sans toi. ${x} a demandé que tu y sois.`, trace:`${x} est parti dans un grand club, et tu l'avais mis en vitrine.` },
              dits:[{ c:'foot', t:"🏛️ la direction te doit quelque chose" }, { c:'risk', t:`📣 le stade perd ${x}, et il a compris la manœuvre` }] },
            { l:"Dire non, et le faire jouer pour de bon", liens:{ direction:-9 }, ligne:1.4, fil:{ fait:'promet', d:f.d, mot:`Il a défait sa valise. Il voulait quand même voir le chiffre.`, trace:`Tu as gardé ${x} contre l'avis de tout le monde.` },
              dits:[{ c:'foot', t:`🌱 ${x} grandit chez toi` }, { c:'risk', t:"✍️ tu lui donnes ta parole : il devra jouer" }] }] }
        : { titre:`${x} a deux chevilles en bon état`,
          texte:`Il l'a dit en entrant. Le grand club a rappelé pour prendre de ses nouvelles, et c'est lui qui a décroché. « Vous leur avez dit que j'étais blessé. »`,
          opts:[
            { l:"« Oui. Parce que je te veux ici »", fil:{ fait:'promet', d:f.d, credit:-3, mot:`Il a mis longtemps à répondre. « Alors faites-moi jouer. »`, trace:`Tu avais menti pour garder ${x}, et tu le lui as dit.` }, liens:{ direction:-3 },
              dits:[{ c:'foot', t:"🌱 il reste, pour l'instant" }, { c:'risk', t:"✍️ tu lui dois une place, et quelqu'un la perdra" }] },
            { l:"« C'est le docteur qui s'est trompé »", ligne:-2.4, fil:{ rancune:[[x, 5]], forme:[[x, -3]], credit:-9, d:f.d, mot:`Le docteur était dans le couloir.`, trace:`Tu as menti deux fois à ${x}.` }, liens:{ direction:3 },
              dits:[{ c:'foot', t:"🏦 officiellement, il ne s'est rien passé" }, { c:'risk', t:"💔 deux personnes savent que c'est faux, et l'une joue pour toi" }] }] }; } } },

  { id:'secret', moment: () => S.journee >= 4 && S.journee <= 26 && (S.saisonsClub || 0) >= 1,
    ctx: () => { const onze = (S.compoSem || {}).sam || []; const j = pick(S.equipe.filter(q => onze.includes(q.nom) && q.poste !== 'G' && dispoDe(q)).sort((a, b) => b.niv - a.niv).slice(0, 5)); return j ? { x:j.nom, n:3 } : null; },
    titre: () => "Le docteur n'aurait pas dû te le dire",
    texte: d => `« ${d.x} joue sur une fissure. Il m'a fait jurer de me taire. Je ne vous ai rien dit. » Il reste debout, la main sur la poignée.`,
    opts: d => [
      { l:"L'arrêter trois semaines", liens:{ president:-3 }, fil:{ a:'arrete', dans:[5, 9], d, fait:'soin', rancune:[[d.x, 3]], mot:`${d.x} a regardé le docteur, pas toi.`, trace:`Tu as arrêté ${d.x}, et le docteur a perdu la confiance du vestiaire.` }, axes:{ groupe:-.6 },
        dits:[{ c:'foot', t:`🩺 ${d.x} ne cassera pas` }, { c:'risk', t:"🤐 plus personne ne dira rien au docteur" }] },
      { l:"Faire comme si tu ne savais pas", liens:{ president:2 }, fil:{ a:'tais', dans:[2, 4], d, fait:'civiere', mot:`Le docteur a refermé la porte doucement.`, trace:`Tu savais, pour ${d.x}.` },
        dits:[{ c:'foot', t:`⚽ ${d.x} joue` }, { c:'risk', t:"🩼 plus d'une chance sur deux qu'il casse, et tu l'auras su" }] },
      { l:"Lui demander comment il va, et attendre", fit:-2, axes:{ groupe:.9, jeu:-.6 }, fil:{ a:'attend', dans:[2, 4], d, fait:'avoue', credit:4 },
        dits:[{ c:'vie', t:"🤝 il peut te le dire lui-même" }, { c:'risk', t:"🎲 il peut aussi te mentir, et jouer" }, { c:'risk', t:"📋 une soirée de travail en moins" }] }],
    suite: { ok: f => filClub(f) && cJoueur(f.d.x) && (f.a === 'arrete' || (f.a === 'tais' && f.d.casse)),
      vue: f => { const { x } = f.d;
        return f.a === 'tais' ? { titre:"Le docteur ne t'a pas regardé",
          texte:`${x} est sorti sur une civière. Des mois. La presse demande qui savait. Le docteur est assis au bout du couloir, avec sa veste.`,
          opts:[
            { l:"Dire que tu savais", liens:{ presse:-8, president:-5 }, ligne:3, fil:{ d:f.d, credit:7, mot:`${x} a lu l'article à l'hôpital. Il t'a envoyé une photo de son plâtre, avec un pouce levé.`, trace:`Tu as dit que tu savais, pour ${x}.` },
              dits:[{ c:'foot', t:"✊ le vestiaire a entendu quelqu'un dire la vérité" }, { c:'risk', t:"📰 ton nom, en première page" }] },
            { l:"Laisser le docteur répondre", liens:{ presse:3, president:2 }, ligne:-4.4, fil:{ d:f.d, credit:-9, mot:`Il a parlé quatre minutes. Il a dit « j'ai fait une erreur ». Le lendemain, son bureau était vide.`, trace:`Le docteur a payé pour toi.` },
              dits:[{ c:'foot', t:"📰 rien ne remonte jusqu'à toi" }, { c:'risk', t:"💔 le docteur perd sa place, et ils savent tous pourquoi" }] }] }
        : { titre:"L'infirmerie est vide",
          texte:`Depuis ${x}, plus personne n'y va. Le docteur lit le journal. À l'entraînement, trois joueurs boitent, et les trois te disent que tout va bien.`,
          opts:[
            { l:"Promettre que personne ne perdra sa place", fit:6, ligne:2.6, plan:-1.6, fil:{ credit:3, d:f.d, mot:`Le lundi suivant, il y avait la queue. Tu as composé ton équipe avec ceux qui restaient.`, trace:"Tu as rouvert l'infirmerie." },
              dits:[{ c:'foot', t:"🫁 ils se soignent enfin" }, { c:'risk', t:"📋 samedi, il t'en manquera" }] },
            { l:"Les faire tous examiner, de force", fit:4, ligne:-3, axes:{ groupe:-.5 }, fil:{ rancune:[[x, 2]], d:f.d, mot:`Ils sont passés un par un. Ça ressemblait à une caserne.`, trace:"Tu as fait examiner tout le vestiaire de force." },
              dits:[{ c:'foot', t:"🩺 tu sais exactement qui a quoi" }, { c:'risk', t:"💔 on ne te dira plus rien de soi-même" }] }] }; } } },

  /* ---- quand on a l'âge ---- */
  { id:'coeurCoach', moment: () => S.moi.age >= 54 && S.journee >= 3 && !!S.vie,
    ctx: () => { const g = (S.gens || {}).adjoint; return { x: g ? g.nom : "ton adjoint" }; },
    titre: () => "Le docteur t'a gardé plus longtemps que les joueurs",
    texte: () => `Il a posé le stylo. « Je vous dis ce que je dirais à un joueur : vous jouez sur une fissure. Sauf que la vôtre est là. » Il a montré ta poitrine.`,
    opts: d => [
      { l:"Lever le pied jusqu'en juin", liens:{ proches:12, president:-4 }, axes:{ jeu:-1.6 }, ligne:-1.4, fil:{ a:'leve', d, mot:`${dCap(d.x)} fait les séances du lundi. Tu arrives le mardi. La première fois, tu es resté dans la voiture à écouter les ballons.`, trace:"Une saison, tu as levé le pied parce qu'un docteur te l'avait demandé." },
        dits:[{ c:'vie', t:"🏡 chez toi, on a pleuré de soulagement" }, { c:'risk', t:"🏛️ le président regarde ta place de parking" }] },
      { l:"« Après la saison »", liens:{ proches:-9, president:3 }, axes:{ jeu:.8 }, fil:{ a:'plusTard', dans:[4, 11], d, fait:'malaise', mot:`Tu as plié l'ordonnance dans ton carnet, entre deux compositions.`, trace:"Un docteur t'avait dit de t'arrêter. Tu avais dit : après la saison." },
        dits:[{ c:'foot', t:"📋 tu tiens ton équipe" }, { c:'risk', t:"🏡 tu ne l'as pas dit chez toi, et ils le sauront" }] }],
    suite: { ok: f => f.a === 'plusTard' && f.d.casse,
      vue: f => ({ titre:"Le plafond de l'hôpital",
          texte:`C'était à l'entraînement. Tu te souviens du sifflet, puis du plafond. Chez toi, ils ont trouvé l'ordonnance dans le carnet. Il y a un match samedi.`,
          opts:[
            { l:"Être sur le banc samedi", liens:{ proches:-14, supporters:8, president:4 }, ligne:2.4, fil:{ d:f.d, mot:`Le stade s'est levé quand tu es sorti du tunnel. Chez toi, la télé était éteinte.`, trace:"Quatre jours après l'hôpital, tu étais sur le banc." },
              dits:[{ c:'foot', t:"📣 personne n'oubliera cette image" }, { c:'risk', t:"💔 chez toi non plus" }] },
            { l:"Rester couché, et laisser l'équipe", liens:{ proches:11, president:-4 }, ligne:-1.6, fil:{ fait:'tribune', d:f.d, mot:`Tu as écouté le match à la radio, le son très bas. Une main a monté le volume.`, trace:"Un samedi, tu as écouté ton équipe à la radio." },
              dits:[{ c:'vie', t:"🏡 ils ne t'ont pas lâché la main" }, { c:'risk', t:"🎽 samedi, le banc sera vide" }] }] }) } },
];

/* ================== LE BRANCHEMENT ================== */
let filCtx = null;
/* Une histoire commence au plus une fois par saison, et chacune une fois par carrière. */
const filPeut = f => !((S.filVu || {})[f.id]) && S.filAn !== S.annee && f.moment();
const filDu = f => (S.fils || []).find(x => x.id === f.id && (S.annee > x.an || (S.annee === x.an && S.journee >= x.j)));
/* Les opts d'une histoire ne répètent pas son identifiant : on le pose ici. */
const filOpts = (f, l) => l.map(o => ({ ...o, fil:{ ...o.fil, id:f.id }, dits:o.dits || o.dit, dit:o.dit || o.dits }));
function filBrancher(liste, vers){
  liste.forEach(f => {
    const coach = vers === CARRETS, vire = () => S.mode === 'coach' && S.vire;
    let pret = null;             // la situation jugée possible est celle qu'on raconte
    const un = { id:'f_' + f.id, quand: () => !vire() && filPeut(f) && !!(pret = f.ctx()) };
    const debut = () => { filCtx = pret || f.ctx(); S.filVu = { ...(S.filVu || {}), [f.id]:S.annee }; S.filAn = S.annee; return filCtx; };
    const deux = { id:'f_' + f.id + '2', quand: () => { const x = filDu(f); if (!x || vire()) return false;
        // l'histoire n'a plus de sens : quelqu'un est parti, ou toi
        if (!f.suite.ok(x)){ if (S.annee > x.an || S.journee > x.j + 6) S.fils = S.fils.filter(y => y !== x); return false; } return true; },
      prio: () => { const x = filDu(f); return !!x && (S.journee >= x.j + 3 || Math.random() < .4); } };
    const suite = () => { const x = filDu(f); filCtx = f.suite.vue(x); S.fils = S.fils.filter(y => y !== x); return filCtx; };
    if (coach){
      vers.push({ ...un, sujet: () => { debut(); return null; }, cible: () => null, titre: () => f.titre(filCtx), texte: () => f.texte(filCtx), options:[], opts: () => filOpts(f, f.opts(filCtx)) });
      vers.push({ ...deux, sujet: () => { suite(); return null; }, cible: () => null, titre: () => filCtx.titre, texte: () => filCtx.texte, options:[], opts: () => filOpts(f, filCtx.opts) });
    } else {
      vers.push({ ...un, sujet: () => ({ nom:null, d:debut() }), titre: q => f.titre(q.d), texte: q => f.texte(q.d), options:[], opts: q => filOpts(f, f.opts(q.d)) });
      vers.push({ ...deux, sujet: () => ({ nom:null, v:suite() }), titre: q => q.v.titre, texte: q => q.v.texte, options:[], opts: q => filOpts(f, q.v.opts) });
    }
  });
}
filBrancher(FILS_J, ARRETS);
filBrancher(FILS_C, CARRETS);

/* Au bilan de carrière : ce que tu as décidé pour les autres. */
function filFinalHTML(){
  const l = S.filTrace || []; if (!l.length) return '';
  return `<div class="bloc"><span class="i">🧵</span><div><h4>Ce que tu as choisi pour les autres</h4>
    <div class="mvts" style="margin:0">${l.slice(-14).map(x => `<div class="in"><span class="i">•</span><span><b>${x.an}</b> <i>${esc(x.t)}</i></span></div>`).join('')}</div></div></div>`;
}
