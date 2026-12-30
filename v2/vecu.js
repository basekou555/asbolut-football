/* ========== ONZE ARRÊTS DE PLUS, VENUS DE FOOTBALL MANAGER ==========
   (le propriétaire, 30/12/2026 : « je les aime tous, moi, je veux tous les voir », sauf le gardien
   de la coupe). Les deux mêmes règles que `terrain.js` : chacun part d'un vrai fait de la partie,
   et celui qui paie est nommé avant le clic. `vecu` est leur porte dans les options. */
const vuV = id => (S.vuArrets || {})[id] || 0;
/* Une même histoire ne revient pas tous les ans. */
function vecuFrais(id, ans){ const a = (S.vecuVu || {})[id]; return vuV(id) < 1 && (a == null || S.annee - a >= ans); }
function vecuNoter(id){ S.vecuVu = S.vecuVu || {}; S.vecuVu[id] = S.annee; }
const jN = nom => (S.equipe || []).find(j => j.nom === nom);
const garderContre = (j, v) => { if (j) j.rancune = Math.min(6, (j.rancune || 0) + v); };

/* ---------- la liste pour l'Europe ---------- */
/* Quatre noms, pas « l'ancien ou le jeune » (le propriétaire : « parfois l'ancien, c'est un joueur
   de 28 ans en pleine forme… c'est bien si le jeu choisit quatre profils, ceux qui ont le moins de
   niveau, et que tu choisis celui qui jouera pas »). Celui qu'on raye ne joue aucun mercredi
   d'Europe de la saison ; le championnat et la coupe ne changent pas. */
let CTX_EURO = false;
function horsListe(j){
  const h = S.euroHors;
  return CTX_EURO && S.mode === 'coach' && !!h && h.an === S.annee && h.club === S.club.nom && h.nom === j.nom;
}
function pourEurope(mer, f){
  const avant = CTX_EURO, i = mer ? matchAnnexe(S.journee) : null;
  CTX_EURO = !!(i && i.c === 'euro');
  try { return f(); } finally { CTX_EURO = avant; }
}
const estHorsEurope = j => !!(S.euro && S.euro.engage && S.euroHors && S.euroHors.an === S.annee && S.euroHors.club === S.club.nom && S.euroHors.nom === j.nom);
function cCoutListe(j){
  const reste = S.equipe.filter(x => x.poste === j.poste).length - 1;
  return { reste, k: j.age <= 21 ? 'jeune' : j.age >= 31 ? 'ancien' : reste <= FORMATION[j.poste] + 2 ? 'court' : 'vexe' };
}
/* Parmi les huit moins forts, quatre profils qui ne se ressemblent pas : une raison de payer
   différente à chaque fois tant que c'est possible, puis les plus faibles. */
function cListeEuro(){
  const n = po => S.equipe.filter(j => j.poste === po).length;
  const l = S.equipe.filter(j => j.poste !== 'G' && n(j.poste) > FORMATION[j.poste] + 1).sort((a, b) => a.niv - b.niv).slice(0, 8), r = [];
  l.forEach(j => { if (r.length < 4 && !r.some(x => cCoutListe(x).k === cCoutListe(j).k)) r.push(j); });
  l.forEach(j => { if (r.length < 4 && !r.includes(j) && !r.some(x => x.poste === j.poste && cCoutListe(x).k === cCoutListe(j).k)) r.push(j); });
  l.forEach(j => { if (r.length < 4 && !r.includes(j)) r.push(j); });
  return r.length === 4 ? r.sort((a, b) => a.niv - b.niv).map(j => j.nom) : null;
}
function cOptListe(nom, i, l){
  const j = jN(nom), c = cCoutListe(j), mot = { D:'défenseurs', M:'milieux', A:'attaquants' }[j.poste];
  const t = { jeune:"🌱 ces matchs-là l'auraient fait grandir", ancien:"✊ les anciens liront la liste avant toi",
    court:`🕳️ il ne restera que ${c.reste} ${mot} le mercredi`, vexe:"😤 il l'apprendra par une feuille au mur" }[c.k];
  return { l:`Rayer ${nom}`, vecu:{ k:'liste', nom, cout:c.k },
    dits:[{ c:'neutre', t:`🎒 ${maj1(C_POSTE_NOM[j.poste])}, ${j.age} ans, ${cTend(j).mot}` },
      ...(i === 0 ? [{ c:'foot', t:"🎽 le moins fort des quatre" }] : i === l.length - 1 ? [{ c:'risk', t:"⭐ le plus fort des quatre" }] : []),
      { c:'risk', t }] };
}

/* ---------- qui a trop d'occasions pour si peu de buts ---------- */
/* Comptées après chaque match de championnat : ses buts et ses occasions manquées, sans les
   frappes de loin. */
function noterOccasionsJ(m){
  if (S.mode !== 'coach' || m.mer) return;
  (m.occ || []).forEach(o => { if (!o.nous || !o.qui || o.s === 'loin') return; const j = jN(o.qui); if (j) j.sOc = (j.sOc || 0) + 1; });
}
function cMaladroit(){
  const onze = (S.compoSem || {}).sam || [];
  const l = S.equipe.filter(j => (j.poste === 'A' || j.poste === 'M') && dispoDe(j) && onze.includes(j.nom))
    .map(j => ({ nom:j.nom, poste:j.poste, b:j.sB || 0, n:(j.sOc || 0) + (j.sB || 0) }))
    .filter(x => x.n >= 14 && x.b / x.n <= .15).sort((a, b) => a.b / a.n - b.b / b.n || b.n - a.n)[0];
  if (!l) return null;
  const r = S.equipe.filter(j => j.poste === l.poste && dispoDe(j) && !onze.includes(j.nom)).sort((a, b) => b.niv - a.niv)[0];
  return r ? { ...l, autre:r.nom } : null;
}

/* ---------- les autres cas ---------- */
function cAdieu(){
  if (S.journee !== JOURNEES - 1) return null;
  const onze = (S.compoSem || {}).sam || [];
  const j = S.equipe.filter(x => x.retraite === S.annee && dispoDe(x) && !onze.includes(x.nom)).sort((a, b) => b.age - a.age)[0];
  if (!j) return null;
  const p = cPayeur(j.nom, groupe().filter(x => onze.includes(x.nom)));
  return p ? { nom:j.nom, age:j.age, contre:p.nom } : null;
}
function cDepayse(){
  const j = S.equipe.filter(x => x.adapt >= .9 && x.arr === S.annee && !x.malPays && dispoDe(x) && !x.pr && !x.pret).sort((a, b) => b.adapt - a.adapt)[0];
  return j ? { nom:j.nom, age:j.age } : null;
}
function cVise(){
  const l = cBase().onze.filter(x => x.poste === 'D' && x.dispo).sort((a, b) => a.niv - b.niv)[0], adv = adversaire(S.journee);
  return l && adv ? { nom:l.nom, club:adv.nom, coach:cStyleClub(adv.nom).coach } : null;
}
function cArgentPour(){
  const v = Math.round(Math.max(cBudget(false) * .5, .1) * 1000) / 1000, p = cPosteFaible();
  return { v, poste:p, nom:C_POSTE_NOM[p] };
}
CARRETS.push(
  { id:'euroListe', quand: () => S.journee <= 2 && !!(S.euro && S.euro.engage && S.euro.vivant) && !(S.euroHors && S.euroHors.an === S.annee && S.euroHors.club === S.club.nom) && !!cListeEuro(),
    prio: () => true, cible: () => cListeEuro(),
    titre:"Une place de moins que de joueurs",
    texte:() => `La liste pour l'Europe part ce soir. ${pers('adjoint').prenom}, ton adjoint, a posé la feuille devant toi, avec un stylo. « Il y en a un de trop, coach. Celui qu'on raye ne jouera pas un seul mercredi. »`,
    opts:(s, c) => c.map(cOptListe) },
  { id:'adieu', quand: () => vuV('adieu') < 1 && !!cAdieu(), prio: () => !!cAdieu(),
    sujet:() => (cAdieu() || {}).nom || null, cible:() => cAdieu(),
    titre:s => `Le dernier match ${cDe(s)}`,
    texte:(s, c) => `${c.age} ans, et ses crampons déjà cirés. « Je ne demande pas grand-chose, coach. Juste de commencer, une dernière fois. » Vous êtes ${rangOrd(cPlace())}. Le président voulait vous voir ${rangOrd(S.objectif)}.`,
    options:[
      { l:"Le faire commencer", onze:true, vecu:{ k:'adieu', t:'onze' },
        dits:[{ c:'foot', t:"👏 un stade debout" }, { c:'risk', t:"🫁 il n'a plus les jambes pour tenir" }] },
      { l:"Le faire entrer à la fin", vecu:{ k:'adieu', t:'fin' },
        dits:[{ c:'foot', t:"👏 il aura son moment" }, { c:'risk', t:"😶 ce n'est pas ce qu'il a demandé" }] },
      { l:"« Pas samedi. On joue quelque chose. »", vecu:{ k:'adieu', t:'non' },
        dits:[{ c:'foot', t:"🎯 le meilleur onze, jusqu'au bout" }, { c:'risk', t:"✊ le vestiaire s'en souviendra l'an prochain" }] } ] },
  { id:'maladroit', quand: () => S.journee >= 7 && S.journee <= 31 && vecuFrais('maladroit', 2) && !!cMaladroit(),
    prio: () => Math.random() < .4,
    sujet:() => (cMaladroit() || {}).nom || null, cible:() => { vecuNoter('maladroit'); return cMaladroit(); },
    titre:(s, c) => `${c.n} occasions, ${c.b} but${c.b > 1 ? 's' : ''}`,
    texte:(s, c) => `Le stade siffle ${s} dès qu'il touche le ballon. ${pers('analyste').prenom}, ton analyste, n'est pas inquiet : « Il est toujours au bon endroit. Ça va finir par rentrer. »`,
    options:[
      { l:"Le garder, et le dire au micro", formeSujet:3, liens:{ supporters:-5, presse:-2 }, vecu:{ k:'maladroit', t:'garder' },
        dits:[{ c:'foot', t:"💚 il jouera la tête libre" }, { c:'risk', t:"📣 les sifflets seront pour toi" }] },
      { l:(s, c) => `Donner sa place à ${c.autre}`, onze:false, formeSujet:-2.5, liens:{ supporters:3 }, vecu:{ k:'maladroit', t:'sortir' },
        dits:[{ c:'foot', t:"🔄 un autre a faim" }, { c:'risk', t:"💔 lui perdra ce qui lui restait de confiance" }] },
      { l:"Une heure de plus devant le but, chaque soir", formeSujet:2, vecu:{ k:'maladroit', t:'soir' },
        dits:[{ c:'foot', t:"🎯 il ne pensera plus, il frappera" }, { c:'risk', t:"🪫 il arrivera samedi avec les jambes lourdes" }] } ] },
  { id:'depayse', quand: () => S.journee >= 3 && S.journee <= 28 && vuV('depayse') < 1 && !!cDepayse(),
    prio: () => Math.random() < .3,
    sujet:() => (cDepayse() || {}).nom || null, cible:() => cDepayse(),
    titre:s => `${s} mange dans sa voiture`,
    texte:s => `Il a loué un appartement vide. Sa femme et ses enfants ne sont pas venus. Hier il t'a demandé, sans te regarder, combien de temps durait un contrat.`,
    options:[
      { l:"Le laisser rentrer deux semaines", vecu:{ k:'depayse', t:'conge' }, ligne:-1.2,
        dits:[{ c:'foot', t:"🏡 il reviendra pour de bon" }, { c:'risk', t:"🕳️ deux matchs sans lui" }, { c:'risk', t:"✊ les autres demanderont pourquoi lui" }] },
      { l:"« Ici, tout le monde est passé par là »", vecu:{ k:'depayse', t:'rester' },
        dits:[{ c:'foot', t:"⚽ il est là samedi" }, { c:'risk', t:"🚪 il peut vouloir partir en juin" }] },
      { l:"Demander au club de faire venir les siens", vecu:{ k:'depayse', t:'famille' }, liens:{ direction:-7, president:-2 },
        dits:[{ c:'foot', t:"🧳 dans un mois, il sera chez lui" }, { c:'risk', t:"💼 une maison, une école : la direction paiera, et le notera" }] } ] },
  { id:'unSeul', quand: () => S.journee >= 10 && S.journee <= 30 && S.liens.president >= 45 && !(S.centres || {})[S.club.nom] && vecuFrais('unSeul', 4),
    cible:() => cArgentPour(),
    titre:"Le centre, ou un joueur",
    texte:(s, c) => `Le président a deux dossiers sur son bureau. Des terrains neufs et un internat pour les gamins du club, ou ${sous(c.v)} de plus pour ton prochain mercato. « Je n'ai pas les deux. Dites-moi. »`,
    opts:(s, c) => [
      { l:"Les terrains et l'internat", vecu:{ k:'centre' }, liens:{ supporters:3, direction:4 },
        dits:[{ c:'foot', t:"🌱 des gamins bien meilleurs, chaque été" }, { c:'risk', t:"🚪 d'autres que toi en profiteront peut-être" }] },
      { l:`Un ${c.nom}, tout de suite`, vecu:{ k:'argent' }, liens:{ direction:-3 },
        dits:[{ c:'foot', t:`💰 ${sous(c.v)} de plus au prochain mercato` }, { c:'risk', t:"🌱 le club attendra des années pour son centre" }] } ] },
  { id:'leurCoach', quand: () => S.journee >= 4 && vecuFrais('leurCoach', 2) && !!cVise()
      && (!!feuSamedi() || adversaire(S.journee).force >= S.club.force + 2),
    sujet:() => (cVise() || {}).nom || null, cible:() => { vecuNoter('leurCoach'); return cVise(); },
    titre:(s, c) => `${c.coach} a parlé ${cDe(s)}`,
    texte:(s, c) => `L'entraîneur d'en face était à la radio ce matin. « Leur point faible ? Tout le monde le connaît. On ira du côté ${cDe(s)}. » Tes joueurs ont tous entendu.`,
    options:[
      { l:"Lui répondre, devant les caméras", formeSujet:2.5, liens:{ supporters:3, presse:3 }, plan:-1.1,
        dits:[{ c:'foot', t:"💚 ton défenseur sait que tu es derrière lui" }, { c:'risk', t:"🔥 en face, ils arriveront remontés" }] },
      { l:"Ne rien dire", formeSujet:-2.5, liens:{ president:1 },
        dits:[{ c:'foot', t:"🤐 pas une goutte d'huile sur le feu" }, { c:'risk', t:"😶 lui attendait que tu dises quelque chose" }] },
      { l:"Passer l'extrait dans le vestiaire", ligne:1.8, plan:.9, vecu:{ k:'extrait' },
        dits:[{ c:'foot', t:"✊ ils sortiront tous pour lui" }, { c:'risk', t:"🎯 si son côté craque, il ne s'en remettra pas" }] } ] });

/* ---------- dans le match ---------- */
/* Celui qui a mis deux buts, et celui qui boite pendant qu'un autre joue avec un jaune. */
function cxVecu(m, min, sur){
  const champ = sur.filter(x => x.poste !== 'G' && x.ref), buts = {};
  (m.evs || []).forEach(e => { if (e.type === 'but' && e.nous && e.min < min && e.qui) buts[e.qui] = (buts[e.qui] || 0) + 1; });
  const d = champ.find(x => buts[x.nom] === 2), e = (m.evs || []).find(x => x.type === 'jaune' && x.nous && x.min < min && champ.some(y => y.nom === x.qui)), ja = e && champ.find(x => x.nom === e.qui);
  const b = champ.filter(x => ja && x !== ja && (x.ref.charge || 0) >= 1.5).sort((a, c) => (c.ref.charge || 0) - (a.ref.charge || 0))[0];
  return { doubleNom: d && cPaireDe(m, min, d.nom) ? d.nom : '',
    boiteNom: b && ja && cPaireDe(m, min, b.nom) && cPaireDe(m, min, ja.nom) ? b.nom : '', pendNom: ja ? ja.nom : '', pendMin: e ? e.min : 0 };
}
/* Un deuxième jaune né d'un choix : le match se joue à dix à partir de là. */
function cExpulserMoment(m, min, nom){
  const mn = Math.min(88, min + ri(1, 6));
  if (!cSurTerrain(m, mn).some(x => x.nom === nom)) return;
  m.evs.push({ min:mn, type:'rouge', nous:true, qui:nom });
  (m.expulses = m.expulses || []).push({ nom, min:mn });
  m.chg = (m.chg || []).filter(c => !(c.sortant && c.sortant.nom === nom && c.min > mn));
  const j = jN(nom); if (j) j.susp = Math.max(j.susp || 0, 2);
  cRejouerApres(m, mn); cReprendreButeurs(m, mn);
}
CMOMENTS.push(
  { id:'triple', min:[58, 78], parAn:2, quand: cx => cx.nous - cx.eux >= 2 && !!cx.doubleNom,
    qui: cx => cx.doubleNom, titre:"Il en veut un troisième", ico:'🎩',
    texte: cx => `${cx.nous}-${cx.eux}, et ${cx.doubleNom} en a mis deux. Il a les mains sur les hanches, et il ne regarde surtout pas de ton côté.`,
    opts:[
      { l:"Le laisser aller le chercher", p:.36, ligneCle:'att', par:true,
        dits:[{ c:'foot', t:"🎩 un soir qu'il racontera toute sa vie" }, { c:'risk', t:"🩼 un corps vidé, c'est là que ça casse" }],
        ok:{ t:"Le troisième ! Il a quitté le stade avec le ballon sous le bras.", but:1, joueur:4, charge:.4, liens:{ supporters:4 } },
        ko:{ t:"Il a tout tenté, et il a fini le match en marchant.", joueur:-.5, charge:1.3, casse:.28 } },
      { l:"Le sortir, sous les applaudissements", p:.5, ligneCle:'att', sortir:true,
        dits:[{ c:'foot', t:"🔋 il sera frais pour la suite" }, { c:'risk', t:"😤 il voulait rester, et il le montrera" }],
        ok:{ t:"Le stade s'est levé. Il a fini par sourire.", joueur:1, liens:{ supporters:3 } },
        ko:{ t:"Il est rentré droit au vestiaire, sans te taper dans la main.", joueur:-2, vexe:1.8, liens:{ supporters:1 } } },
      { l:"Dire aux autres de jouer pour lui", p:.5, ligneCle:'mil', par:true,
        dits:[{ c:'foot', t:"🤝 tout le monde veut le lui offrir" }, { c:'risk', t:"🚪 plus personne ne pense à défendre" }],
        ok:{ t:"Ils l'ont cherché trois fois. La quatrième était la bonne.", but:1, joueur:4, ligne:{ att:1.5, mil:1.5 } },
        ko:{ t:"À force de le chercher, vous avez oublié ce qui se passait derrière.", butEux:1, ligne:{ def:-1.5 } } },
    ] },
  { id:'deuxHommes', min:[55, 74], parAn:2, poids:1.6, quand: cx => !!cx.pendNom && !!cx.boiteNom,
    titre:"Un changement, deux hommes", ico:'🔢',
    texte: cx => `${cx.pendNom} a un jaune depuis la ${cx.pendMin}ᵉ, et il vient encore d'arriver en retard. ${cx.boiteNom}, lui, traîne la jambe. Un seul remplaçant est prêt, et le quatrième arbitre attend un numéro.`,
    opts:[
      { l: cx => `Sortir ${cx.boiteNom}`, p:.55, ligneCle:'def', sortir:true, qui: cx => cx.boiteNom, autre: cx => cx.pendNom,
        dits: cx => [{ c:'foot', t:"🩹 il ne se blessera pas ce soir" }, { c:'risk', t:`🟥 ${cx.pendNom} est à un tacle du vestiaire` }],
        ok:{ t:"L'autre s'est tenu à carreau. Personne n'a rien vu.", charge:-.3 },
        ko:{ t:"Trois minutes plus tard, le deuxième jaune.", rouge:true } },
      { l: cx => `Sortir ${cx.pendNom}`, p:.55, ligneCle:'def', sortir:true, qui: cx => cx.pendNom, autre: cx => cx.boiteNom,
        dits: cx => [{ c:'foot', t:"🟨 vous finirez à onze" }, { c:'risk', t:`🩼 ${cx.boiteNom} peut y laisser plusieurs semaines` }],
        ok:{ t:"Il a serré les dents jusqu'au bout. Lundi, il courait.", autre:{ forme:.5 } },
        ko:{ t:"Il s'est arrêté net sur un appel, la main derrière la cuisse.", autre:{ forme:-1, casse:1 } } },
      { l:"Attendre encore dix minutes", p:.42, ligneCle:'mil', qui: cx => cx.boiteNom, autre: cx => cx.pendNom,
        dits:[{ c:'foot', t:"🔄 tu gardes ton changement pour la fin" }, { c:'risk', t:"🎲 et si c'était les deux ?" }],
        ok:{ t:"Dix minutes, et rien. Tu as fait ton changement quand tu l'as voulu.", fac:{ n:1.06, e:.94 } },
        ko:{ t:"Le deuxième jaune est tombé, et l'autre n'avançait plus.", rouge:true, casse:.6 } },
    ] });

/* ---------- ce que ça change ---------- */
function vecuAppliquer(v, sujet, c){
  c = c || {};
  const j = jN(v.nom || sujet);
  if (v.k === 'liste'){
    S.euroHors = { an:S.annee, club:S.club.nom, nom:v.nom };
    garderContre(j, v.cout === 'vexe' ? 2.6 : 1); if (j) bougerForme(j, v.cout === 'jeune' ? -2.2 : -1);
    if (v.cout === 'vexe' && j) j.frustre = Math.max(j.frustre || 0, 4);
    if (v.cout === 'ancien') cBougerVestiaire(-2);
    jrn('vestiaire', `${v.nom} n'est pas sur la liste pour l'Europe.`);
    return `${v.nom} a cherché son nom deux fois sur la feuille. Il ne jouera pas l'Europe cette saison.`;
  }
  if (v.k === 'adieu'){
    S.adieu = { nom:sujet, t:v.t, an:S.annee };
    if (v.t === 'fin'){ cPoserEquipeDuJour(); return `${sujet} a hoché la tête. « La fin, c'est bien aussi. »`; }
    if (v.t === 'non'){ cBougerVestiaire(-3); S.liens.supporters = clamp(S.liens.supporters - 5); return `${sujet} a remis ses crampons dans leur sac. Personne n'a parlé dans le couloir.`; }
    return `${sujet} commence. ${c.contre} lui a laissé sa place sans qu'on le lui demande.`;
  }
  if (v.k === 'maladroit'){
    if (v.t === 'sortir'){ const a = jN(c.autre); if (a) bougerForme(a, 2); garderContre(j, 1); return `${c.autre} commence samedi. ${sujet} s'est assis au bout du banc.`; }
    if (v.t === 'soir'){ if (j) j.charge = Math.min(C_CHARGE_MAX, (j.charge || 0) + 1.2); return `Mercredi soir, à vingt heures, il frappait encore. Il ne restait que le gardien des jeunes pour ramasser les ballons.`; }
    return `« Tant que je serai là, il jouera. » C'était dans tous les journaux du lendemain.`;
  }
  if (v.k === 'depayse'){
    if (!j) return ''; j.malPays = true;
    if (v.t === 'conge'){ j.blesse = Math.max(j.blesse || 0, 2); j.conge = true; cPoserEquipeDuJour(); return `Il a pris le premier avion. Il a laissé ses affaires dans son casier, et tout le monde l'a vu.`; }
    if (v.t === 'famille'){ j.adapt = Math.round(j.adapt * .45 * 100) / 100; bougerForme(j, 1.5); return `Une maison avec un jardin, à dix minutes du centre. ${sujet} t'a envoyé une photo des enfants devant l'école.`; }
    bougerForme(j, -1.5);
    if (Math.random() < clamp(.5 - (vestiaire() - 55) * .008, .2, .7)) return `Il a dit « oui coach ». Le soir même, son agent a appelé. ${cPartEnJuin(j)}.`;
    return `Il a dit « oui coach ». Le lendemain, deux anciens l'ont emmené déjeuner.`;
  }
  if (v.k === 'centre'){ vecuNoter('unSeul'); S.centres = { ...(S.centres || {}), [S.club.nom]:S.annee };
    jrn('club', `${S.club.nom} construit un nouveau centre de formation. C'est toi qui l'as voulu.`);
    (S.filTrace = S.filTrace || []).push({ an:S.annee, t:`Le centre de formation ${cDe(S.club.nom)} est sorti de terre. D'autres que toi y ont vu grandir des gamins.` });
    return `Les pelleteuses arrivent au printemps. Les premiers gamins, l'été prochain.`; }
  if (v.k === 'argent'){ vecuNoter('unSeul'); S.cagnotteV = { club:S.club.nom, v:c.v };
    return `${sous(c.v)} de plus t'attendent au prochain mercato. Le plan du centre est retourné dans son tiroir.`; }
  if (v.k === 'extrait'){ S.extrait = { nom:sujet, j:S.journee }; return `Tu as éteint l'écran sans un mot. ${sujet} avait la mâchoire serrée, et les dix autres le regardaient.`; }
  /* le joueur·euse */
  if (v.k === 'avisPres'){
    const vire = (x, conf) => { S.nouveauCoachJ = S.journee + 1; S.coachVire = true; S.coachArrive = conf; return x; };
    if (v.t === 'defendre'){
      if (Math.random() < .62){ S.liens.coach = clamp(S.liens.coach + 12); return `Le président a refermé son carnet : « Très bien. Il reste. » Le lendemain, le coach t'a serré la main plus longtemps que d'habitude.`; }
      return vire(`Il t'a remercié, et il l'a renvoyé quand même. Celui qui arrive saura que tu étais son homme.`, 40); }
    if (v.t === 'dire'){
      bougerVestiaire(-3);
      if (Math.random() < .7) return vire(`Il n'a rien noté. Deux jours plus tard, le bureau du coach était vide.`, 50);
      S.liens.coach = clamp(S.liens.coach - 14); return `Le président a hésité, puis il l'a gardé. Et quelqu'un a répété au coach ce que tu avais dit.`; }
    S.liens.club = clamp(S.liens.club - 4);
    if (Math.random() < .45) return vire(`« Je comprends », a dit le président. Il a renvoyé le coach le soir même.`, 50);
    S.liens.coach = clamp(S.liens.coach - 5); return `« Je comprends », a dit le président. Le coach est resté, et il a su que tu n'avais rien dit pour lui.`;
  }
  if (v.k === 'arreteCa'){
    if (v.t === 'oui'){ S.gesteRange = { id:v.id, an:S.annee, j:S.journee + 9, mode:'tout' }; return `Tu l'as rangé. Au bout d'une semaine, tes pieds le cherchaient encore.`; }
    if (v.t === 'chaud'){ S.gesteRange = { id:v.id, an:S.annee, j:S.journee + 9, mode:'chaud' }; return `« D'accord. Mais seulement quand on n'a plus rien à perdre. » Il a presque souri.`; }
    S.defi = { id:v.id, an:S.annee, n:9 }; return `Il a haussé les épaules. « Au premier que tu rates, tu viens t'asseoir à côté de moi. »`;
  }
  if (v.k === 'clause'){
    if (v.t === 'avec'){ S.contrat = (S.contrat || 1) + 2; poserSalaire(S.salaire * 1.04); S.clause = { club:S.club.nom, an:S.annee }; S.verrou = null;
      jrn('argent', `Prolongation à ${S.club.nom}, avec une clause de départ : ${sous(S.salaire)} par an.`);
      return `La clause est en bas de la page quatre. Ton agent l'a relue trois fois. Le président, lui, a signé sans te regarder.`; }
    S.contrat = (S.contrat || 1) + 2; poserSalaire(S.salaire * 1.24); S.verrou = { club:S.club.nom, an:S.annee }; S.clause = null;
    jrn('argent', `Prolongation à ${S.club.nom}, sans clause de départ : ${sous(S.salaire)} par an.`);
    return `${sous(S.salaire)} par an. « Maintenant, tu es à nous », a dit le président en riant. Il ne plaisantait qu'à moitié.`;
  }
  return '';
}
/* Ce que ces choix font pendant le match, ou juste après. */
function preparerAdieu(m){
  const a = S.adieu; if (!a || a.t !== 'fin' || a.an !== S.annee || m.mer) return;
  const x = (m.banc || []).find(y => y.nom === a.nom); if (!x) return;
  const mn = ri(80, 86), deja = m.chg.find(c => c.entrant === x);
  if (deja) deja.min = Math.max(deja.min, mn);
  else { const dehors = new Set(m.chg.map(c => c.sortant)), s = (m.onze || []).filter(y => y.poste === x.poste && !dehors.has(y)).sort((p, q) => p.choix - q.choix)[0];
    const c = m.chg.filter(y => !y.gardien && y.sortant && y.sortant.poste === x.poste).sort((p, q) => q.min - p.min)[0];
    if (x.poste !== 'G' && c){ c.entrant = x; c.min = Math.max(c.min, mn); }
    else if (s){
      const l = m.chg.filter(y => !y.gardien); if (l.length >= 5) m.chg.splice(m.chg.indexOf(l[l.length - 1]), 1);
      m.chg.push({ min:mn, entrant:x, sortant:s, gardien: x.poste === 'G' }); } }
  m.chg.sort((p, q) => p.min - q.min);
}
function vecuMatch(m, mot){
  noterOccasionsJ(m);
  const a = S.adieu;
  if (a){ S.adieu = null;
    const joue = a.an === S.annee && (m.notes || []).some(x => x.nom === a.nom || x.n === a.nom);
    if (a.t !== 'non' && joue){ S.liens.supporters = clamp(S.liens.supporters + (a.t === 'onze' ? 8 : 5)); cBougerVestiaire(a.t === 'onze' ? 2.5 : 1.2);
      const t = a.t === 'onze' ? `${a.nom} a fait le tour du stade, seul. Personne n'était parti.` : `${a.nom} est entré sous une ovation. Il a touché quatre ballons.`;
      mot('supporters', true, t); jrn('vestiaire', t); } }
  if (S.extrait){ const x = S.extrait, j = jN(x.nom); S.extrait = null;
    if (j && x.j === S.journee){ const bien = m.be <= 1; bougerForme(j, bien ? 2.5 : -3.2); if (!bien) cBougerLigne('def', -1.5);
      mot('vestiaire', bien, bien ? `${x.nom} a tenu son côté. À la fin, c'est lui qu'ils ont porté.` : `Ils sont passés du côté ${cDe(x.nom)}, comme annoncé. Il n'a parlé à personne.`); } }
}
/* Chaque semaine : celui qui rentre de chez lui, et les gamins du centre qu'on a fait construire. */
function vecuSemaine(){
  (S.equipe || []).forEach(j => {
    if (j.conge && !(j.blesse > 0)){ delete j.conge; if (j.adapt) j.adapt = Math.max(.01, Math.round(j.adapt * .25 * 100) / 100); bougerForme(j, 2.5); jrn('vestiaire', `${j.nom} est rentré, avec les siens.`); }
    if ((S.centres || {})[S.club.nom] && j.age <= 21) cGrandir(j, .04);
  });
}
function vecuCagnotte(){
  const k = S.cagnotteV; if (!k) return 0; S.cagnotteV = null;
  if (k.club !== S.club.nom) return 0;
  jrn('mercato', `Le président a tenu parole : ${sous(k.v)} de plus pour ce mercato.`); return k.v;
}
/* Un gamin sorti d'un centre qu'on a fait construire vaut mieux que les autres. */
function gaminDuCentre(e, g){
  const a = (S.centres || {})[e.nom]; if (a == null || a >= S.annee) return g;
  g.v = Math.round(clamp(g.v + rnd(3, 6), 38, 80) * 10) / 10; g.t = Math.min(92, Math.max(g.t, g.v) + ri(3, 7)); return g;
}
/* ---------- le joueur·euse ---------- */
function clubMal(){
  const l = classementTrie(), i = l.findIndex(e => e.nom === S.club.nom), e = l[i];
  return !!e && e.j >= 7 && i + 1 > l.length * .55 && e.pts / e.j < 1.25;
}
/* Un geste rangé à la demande du coach ne s'ouvre plus, ou seulement quand le match brûle. */
function gesteRange(id, f){
  const g = S.gesteRange; if (!g || g.id !== id || g.an !== S.annee || S.journee >= g.j) return false;
  return g.mode === 'tout' || !(f && f.chaud);
}
const gesteVisible = () => ['tech', 'phys', 'spec'].flatMap(a => gestesAxe(a)).filter(g => aGeste(g.id) && g.va && !gesteRange(g.id));
ARRETS.push(
  { id:'avisPres', avant: () => vecuNoter('avisPres'), quand: () => S.moi.age >= 20 && S.journee >= 8 && S.journee <= 27 && S.sansJouer < 3 && !S.nouveauCoachFait && niveau() >= S.club.force - 1.5
      && clubMal() && vecuFrais('avisPres', 3), prio: () => Math.random() < .5,
    titre:"Le président t'appelle, tard",
    texte: () => `Vous êtes ${rangOrd(classementTrie().findIndex(e => e.nom === S.club.nom) + 1)}. « Je ne devrais pas te demander ça. Mais toi, tu le vois tous les jours. Est-ce que je dois changer de coach ? »`,
    options:[
      { l:"Défendre le coach", vecu:{ k:'avisPres', t:'defendre' }, liens:{ vestiaire:2 },
        dit:[{ c:'foot', t:"🎽 s'il reste, il saura à qui il le doit" }, { c:'risk', t:"🚪 s'il part quand même, le suivant le saura aussi" }] },
      { l:"Dire ce que tu penses vraiment", vecu:{ k:'avisPres', t:'dire' },
        dit:[{ c:'foot', t:"🔄 l'équipe repartira peut-être" }, { c:'risk', t:"💔 un homme perd son travail, et le vestiaire l'apprendra" }, { c:'risk', t:"🎽 avec le nouveau, ta place est à refaire" }] },
      { l:"« Ce n'est pas à moi de le dire »", vecu:{ k:'avisPres', t:'rien' },
        dit:[{ c:'foot', t:"🤐 tu n'as trahi personne" }, { c:'risk', t:"🎽 tu ne l'as pas défendu non plus" }] } ] },
  { id:'arreteCa', avant: () => vecuNoter('arreteCa'), quand: () => S.journee >= 4 && S.journee <= 26 && S.sansJouer < 2 && !S.defi && gesteVisible().length > 0 && vecuFrais('arreteCa', 3),
    sujet: () => pick(gesteVisible()),
    titre:"« Arrête avec ça »",
    texte: g => `Le coach a coupé l'entraînement et il est venu jusqu'à toi. « ${maj1(g.nom)}, je ne veux plus voir ça. Quand ça passe, tout le monde applaudit. Quand ça casse, c'est moi qu'on siffle. »`,
    opts: g => [
      { l:"D'accord, tu ranges", vecu:{ k:'arreteCa', t:'oui', id:g.id }, liens:{ coach:8, supporters:-3 },
        dit:[{ c:'foot', t:"🎽 il sait qu'il peut compter sur toi" }, { c:'risk', t:"✨ neuf matchs sans ton geste" }] },
      { l:"Continuer quand même", vecu:{ k:'arreteCa', t:'non', id:g.id }, liens:{ coach:-3, supporters:3 },
        dit:[{ c:'foot', t:"✨ c'est aussi pour ça que tu joues" }, { c:'risk', t:"🪑 le premier raté t'assoit sur le banc" }] },
      { l:"« Seulement les soirs où ça brûle »", vecu:{ k:'arreteCa', t:'chaud', id:g.id }, liens:{ coach:2 },
        dit:[{ c:'foot', t:"🔥 tu le gardes pour les fins de match" }, { c:'risk', t:"⏳ le reste du temps, tu joueras sans" }] } ] },
  { id:'clause', avant: () => vecuNoter('clause'), quand: () => S.journee >= 8 && S.journee <= 19 && S.moi.age >= 20 && S.moi.age <= 30 && S.liens.club >= 48 && S.sansJouer < 2
      && niveau() >= S.club.force + 1 && !(S.clause && S.clause.club === S.club.nom) && !(S.verrou && S.verrou.an === S.annee) && vecuFrais('clause', 3),
    titre:"La porte de sortie",
    texte: () => `Deux ans de plus, et le club est prêt à payer. Ton agent a posé son doigt sur la feuille : « Fais mettre une clause. Si un grand arrive avec l'argent, ils ne pourront pas dire non. Mais ils paieront moins. »`,
    opts: () => [
      { l:"Avec la clause", vecu:{ k:'clause', t:'avec' }, liens:{ agent:6, club:-5 },
        dit:[{ c:'foot', t:"🚪 un plus grand club pourra venir te chercher" }, { c:'risk', t:`💰 ${sous(S.salaire * 1.04)} par an, presque comme avant` }] },
      { l:"Sans la clause, et mieux payé", vecu:{ k:'clause', t:'sans' }, liens:{ club:7, agent:-5 },
        dit:[{ c:'foot', t:`💰 ${sous(S.salaire * 1.24)} par an` }, { c:'risk', t:"🔒 cet été, si un plus grand appelle, ils diront non" }] },
      { l:"Ne rien signer pour l'instant", liens:{ club:-4 },
        dit:[{ c:'foot', t:"✋ tu gardes les mains libres" }, { c:'risk', t:"🏟️ le club se demande ce que tu prépares" }] } ] });
/* Après le match du joueur·euse : le geste qu'on t'avait dit d'arrêter. */
function vecuMatchJ(m){
  const d = S.defi; if (!d) return;
  if (d.an !== S.annee){ S.defi = null; return; }
  if (m.gesteDefi === false){ S.defi = null; S.puni = { an:S.annee, j:S.journee + (m.mer ? 0 : 1) }; S.liens.coach = clamp(S.liens.coach - 6);
    m.mvt.push({ k:'promesse', up:false, mot:`Il t'avait prévenu : au premier raté, le banc. ${m.mer ? 'Samedi' : 'Samedi prochain'}, tu t'assois à côté de lui.` }); return; }
  if (m.gesteDefi){ S.liens.coach = clamp(S.liens.coach + 3); m.mvt.push({ k:'promesse', up:true, mot:"Ton geste est passé. Le coach a regardé ailleurs, mais il a vu." }); }
  if (!m.mer && --d.n <= 0) S.defi = null;
}
const puniSamedi = () => !!(S.puni && S.puni.an === S.annee && S.puni.j === S.journee);
/* En juin, la clause ouvre une porte ; sans elle, ton club peut la fermer. */
function vecuOffres(tires, tous, etr, ref){
  const v = S.verrou, cl = S.clause;
  if (v && v.club === S.club.nom && v.an === S.annee){
    const i = tires.findIndex(e => e.force > S.club.force + 1.5 && !e.cible);
    if (i >= 0){ const e = tires.splice(i, 1)[0]; if (!S.agentEchec || S.agentEchec.annee !== S.annee) noterEchecAgent(`${e.nom} te voulait. ${S.club.nom} a dit non : tu avais signé sans clause.`); }
  }
  if (cl && cl.club === S.club.nom && !tires.some(e => e.force > S.club.force + 2) && Math.random() < .85){
    const c = clubCible('haut', tous, etr, ref); if (c && c.force <= ref + 6) tires.unshift({ ...c, cible:'clause' });
  }
  return tires;
}
