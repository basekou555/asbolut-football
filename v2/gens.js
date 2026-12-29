/* ========== CEUX QUI TRAVAILLENT AVEC TOI ==========
   « Une fois que j'ai tout acheté dans la boutique, je ne risque plus rien », puis « un
   des aspects qui te fait douter, c'est quand la décision, elle impacte aussi les
   autres » (le propriétaire, 27 et 28/12/2026), et « vas-y pour la boutique avec le
   staff ». Un kiné était une ligne achetée ; c'est maintenant quelqu'un : un nom, des
   années avec toi, et un lien. Trois règles, communes aux deux modes :
   1. **Ce que tu as payé garde sa force.** Aucun effet ne s'use : ce qui peut changer,
      c'est la personne.
   2. **Ce qui fait hésiter, c'est à qui ça coûte**, et c'est écrit avant le clic.
   3. **Plus on a de monde, plus ils ont des avis contraires.** Tout acheter ne met donc
      pas à l'abri.
   Le lien (`lien`, 0-100, jamais à l'écran) ne décide que d'une chose : rester ou
   partir. Sous `G_PART` en juin, il s'en va ; au-dessus de `G_FIDELE`, il refuse les
   autres sans même t'en parler ; et quand un coach change de club, il suit ou non. */
const G_PART = 25, G_FIDELE = 78, G_SUIT = 40, G_PAR_SAISON = 3;
const G_PRENOMS = ["Marc", "Paul", "Julien", "Luc", "Denis", "Alain", "Michel", "Antoine", "Pierre",
  "Étienne", "André", "Vincent", "Henri", "Thomas", "Simon", "Gabriel", "Karim", "Samir", "Moussa",
  "Bruno", "René", "Laurent", "Mathieu", "Olivier", "Daniel", "Joseph", "Ibrahim", "Victor", "Serge", "Hugo"];
/* `perd` : ce que son absence coûte. `appel` : ce qu'on lui propose ailleurs. `veut` et
   `do` : ce qu'il te demande quand il n'est pas d'accord avec un autre, et ce que ça
   produit de l'écouter. */
const G_META = {
  joueur: {
    kine:   { m:"kiné", perd:"🩼 moins protégé des blessures", ou:"la sélection",
      appel:"La sélection lui propose de diriger toute son infirmerie. C'est le poste dont il parle depuis qu'il a commencé.",
      veut:["que tu lèves le pied quinze jours", "que tu arrêtes les séances du matin", "qu'on te laisse deux jours par semaine sur la table"], do:{ corps:4, fit:6 }, dit:"🩺 ton corps souffle" },
    prepa:  { m:"préparateur", perd:"🫁 tu récupères moins vite", ou:"les Jeux",
      appel:"On lui propose de préparer une équipe olympique, avec huit personnes sous ses ordres.",
      veut:["que tu doubles les séances", "que tu retournes en salle le soir", "que tu coures en côte, dès demain"], do:{ axes:{ phys:1.4 }, fit:-7 }, dit:"💪 ton physique, et des jambes en moins" },
    mental: { m:"préparateur mental", perd:"🧠 ta tête se recharge moins vite", ou:"l'université",
      appel:"Une université lui offre une chaire. Il en parlait déjà quand tu l'as rencontré.",
      veut:["que tu coupes tout et que tu dormes", "que tu ne parles plus de football à la maison"], do:{ axes:{ ment:2.4 } }, dit:"🧠 ta tête se repose" },
    chef:   { m:"diététicien", perd:"🩺 ton corps vieillit plus vite", ou:"son restaurant",
      appel:"On lui propose un restaurant à son nom. La salle est déjà trouvée.",
      veut:["que tu ne manges plus jamais dehors", "que tu pèses tout ce que tu avales"], do:{ corps:3, liens:{ proches:-4 } }, dit:"🩺 ton corps, et des soirées en moins" },
    video:  { m:"analyste", perd:"⚽ moins de bons gestes au bon moment", ou:"un banc de première division",
      appel:"Un club de première division le veut sur son banc, à côté de l'entraîneur.",
      veut:["que tu passes tes soirées devant l'écran", "que tu répètes le même geste jusqu'à la nuit"], do:{ axes:{ tech:1.2 }, fit:-3 }, dit:"⚽ ta technique" },
    presse:   { m:"attaché de presse", seul:true },
    agentPro: { m:"agent", seul:true },
  },
  coach: {
    adjoint:   { m:"adjoint", perd:"🧢 tes choix en match passent moins bien", ou:"un autre banc",
      veut:["du ballon tous les jours, pour tout le monde", "qu'on parle davantage et qu'on coure moins"], do:{ ligne:2.6 }, dit:"✊ les trois lignes se rapprochent" },
    prepaPhys: { m:"préparateur physique", perd:"🫁 le groupe récupère moins vite", ou:"la fédération",
      appel:"La fédération lui propose de préparer la sélection. On n'y pense pas à deux fois.",
      veut:["couper deux séances par semaine", "que personne ne s'entraîne le lundi ni le mardi"], do:{ fit:9 }, dit:"🫁 des jambes pour tout le groupe" },
    kine:      { m:"kiné", perd:"🩹 plus de blessés, et plus longtemps", ou:"un club de rugby",
      appel:"Un club de rugby lui confie toute son infirmerie. Là-bas, au moins, on ne s'ennuie pas.",
      veut:["que personne ne joue deux matchs dans la semaine", "que l'infirmerie passe avant l'entraînement"], do:{ fit:5 }, dit:"🫁 des corps reposés" },
    analyste:  { m:"analyste vidéo", perd:"🎥 l'adversaire se lit moins bien", ou:"un grand club",
      appel:"Un grand club d'Europe lui ouvre une salle avec douze écrans et quatre personnes.",
      veut:["une heure de vidéo de plus par jour", "qu'on répète les situations de match, encore et encore"], do:{ axes:{ banc:1.3 } }, dit:"🎯 ton banc progresse" },
    recruteur: { m:"recruteur", perd:"📋 moins de dossiers au mercato", ou:"un grand club",
      appel:"Un grand club lui confie tout son recrutement. Il a relu la lettre trois fois.",
      veut:["que tu montes dans sa voiture voir des matchs", "que tu passes tes soirées au téléphone avec lui"], do:{ axes:{ reseau:1.5 }, liens:{ proches:-2 } }, dit:"📇 ton réseau grandit" },
    mentor:    { m:"mentor", perd:"🧠 ton métier avance moins vite", ou:"sa retraite", seul:true,
      veut:["que tu décides seul, pour une fois", "que tu jettes ton plan et que tu recommences"], do:{ axes:{ jeu:1.3 } }, dit:"📋 ton jeu progresse" },
    mental:      { m:"préparateur mental", seul:true },
    communicant: { m:"conseiller en communication", seul:true },
    presse:      { m:"attaché de presse", seul:true },
    agentPro:    { m:"agent", seul:true },
    avocat:      { m:"avocat", seul:true },
  },
};
const gCoach = () => S.mode === 'coach';
const gMetas = () => G_META[gCoach() ? 'coach' : 'joueur'];
const gMeta = id => gMetas()[id] || { m:"homme de confiance", seul:true };
/* Tous ceux qui sont là : ce que tu paies, et le staff que le club paie. */
function gIds(){
  const l = ((S.vie && S.vie.achats) || []).slice();
  return (gCoach() ? cStaff().concat(l) : l).filter((id, i, t) => gMetas()[id] && t.indexOf(id) === i);
}
const gDuClub = id => gCoach() && C_STAFF.some(c => c.id === id);
const gNiv = id => gDuClub(id) ? cNivStaff(id) : gCoach() ? (aCAchat(id) ? 1 : 0) : nivStaff(id);
function gPoserNiv(id, n){
  if (gDuClub(id)){ cPoserNivStaff(id, n);   // aucun poste du club n'est jamais vide
  } else if (!n){ S.vie.achats = (S.vie.achats || []).filter(x => x !== id); if (S.vie.niv) delete S.vie.niv[id]; }
  else S.vie.niv = { ...(S.vie.niv || {}), [id]: n };
}
function gNouveau(lien){
  const pris = Object.values(S.gens || {}).concat(S.gensAnciens || []);
  let prenom, nom, k = 0;
  do { prenom = pick(G_PRENOMS); nom = `${prenom} ${pick(NOMS_ADV)}`; }
  while (k++ < 60 && pris.some(x => x.nom === nom || x.prenom === prenom));
  return { prenom, nom, an: S.annee, lien: lien == null ? 55 : lien, absent: 0 };
}
/* La personne derrière un achat. Une sauvegarde d'avant n'en a pas : elle se fabrique au
   premier regard, donc rien à migrer. */
function pers(id){ S.gens = S.gens || {}; return S.gens[id] || (S.gens[id] = gNouveau()); }
/* Là, et au travail : c'est la seule lecture que les effets doivent faire. */
function gLa(id){ return gNiv(id) > 0 && !((S.gens || {})[id] || {}).absent; }
const nivActif = id => gLa(id) ? gNiv(id) : 0;
function gLien(id, d){ const p = pers(id); p.lien = clamp(p.lien + d, 0, 100); }
function gAutres(sauf, d){ gIds().forEach(id => { if (id !== sauf) gLien(id, d); }); }
const gAns = p => { const n = S.annee - p.an; return n <= 0 ? "depuis cette année" : `depuis ${p.an}`; };
const gDuree = p => { const n = S.annee - p.an; return n <= 0 ? "quelques mois" : n === 1 ? "un an" : `${n} ans`; };
function gMotLien(p){
  return p.lien >= G_FIDELE ? "il te suivrait n'importe où" : p.lien >= 60 ? "tu peux compter sur lui"
    : p.lien >= G_SUIT ? "ça se passe bien" : p.lien >= G_PART ? "il commence à regarder ailleurs"
    : "il partira en juin";
}
/* « depuis 2011 · tu peux compter sur lui » : la personne d'abord, à la boutique comme
   dans le staff du club ; ce qu'on a acheté vient derrière son nom. */
function gFiche(id){
  const p = pers(id);
  return p.absent ? `absent encore ${p.absent} journée${p.absent > 1 ? 's' : ''}` : `${gAns(p)} · ${gMotLien(p)}`;
}
/* Ce qu'une décision fait à quelqu'un, écrit avant le clic. */
function gDit(id, d){
  const p = pers(id);
  return d < 0 ? { c:'risk', t: p.lien + d < G_PART ? `💔 ${p.prenom} partira en juin` : `💔 ${p.prenom} ne l'oubliera pas` }
    : { c:'vie', t:`🤝 ${p.prenom} s'en souviendra` };
}
function gArchiver(id, bien, ou){
  const p = pers(id);
  S.gensAnciens = [...(S.gensAnciens || []), { id, m: gMeta(id).m, prenom: p.prenom, nom: p.nom,
    de: p.an, a: S.annee, bien: !!bien, ou: ou || '' }].slice(-40);
  delete S.gens[id];
}
/* Quelqu'un s'en va. S'il part bien, il te présente celui qui prend la suite, un cran en
   dessous ; s'il part fâché, on repart du premier cran. À un seul cran, la place est
   vide jusqu'à la prochaine occasion de recruter — sauf dans le staff du club, où
   quelqu'un reprend toujours le poste (deux crans plus bas s'il part fâché). Rend la phrase de la suite. */
function gPartir(id, bien, ou){
  const p = pers(id), n = gNiv(id), club = gDuClub(id);
  const reste = club ? Math.max(1, n - (bien ? 1 : 2)) : n < 2 ? 0 : bien ? n - 1 : 1;
  gArchiver(id, bien, ou);
  gPoserNiv(id, reste);
  jrn(gCoach() ? 'club' : 'vie', `${p.nom}, ton ${gMeta(id).m} ${p.an < S.annee ? 'depuis ' + p.an : 'de cette saison'}, s'en va${ou ? ` : ${ou}` : ''}.`);
  if (!reste) return "La place est vide jusqu'à la prochaine ouverture de la boutique.";
  const q = S.gens[id] = gNouveau(50);
  return bien ? `Avant de partir, il t'a présenté ${q.nom}, qui prend la suite${reste < n ? ' avec moins de moyens' : ''}.`
    : club ? `${q.nom} reprend le poste${reste < n ? ', avec moins de moyens' : ''}.`
    : `${q.nom} reprend le poste, en repartant du début.`;
}
/* Ceux qu'on n'a plus (impayés, non reconduits) quittent la liste. */
function gSuivre(){
  const la = gIds(); S.gens = S.gens || {};
  Object.keys(S.gens).forEach(id => { if (!la.includes(id)) gArchiver(id, false, ''); });
  la.forEach(pers);
}
/* Ce qu'une décision `gens:{…}` fait. Une option reste une donnée, jamais du code. */
function gensAppliquer(g){
  let suite = g.mot || '';
  Object.entries(g.lien || {}).forEach(([id, d]) => { if (gNiv(id)) gLien(id, d); });
  if (g.absent && gNiv(g.absent.id)) pers(g.absent.id).absent = g.absent.n;
  if (g.part && gNiv(g.part.id)){
    const p = pers(g.part.id), s = gPartir(g.part.id, g.part.bien, g.part.ou);
    if (g.part.club){ const r = cStyleClub(g.part.club); r.coach = p.nom; r.depuis = S.annee; r.ex = true; }
    suite = `${suite} ${s}`.trim();
  }
  if (g.autres) gAutres(g.sauf, g.autres);
  if (g.repos) S.repos = true;
  if (g.avis) S.avis = g.avis;
  if (g.mensonge) S.mensonge = g.mensonge;
  if (g.rival){ const r = S.concurrents.find(x => x.nom === g.rival.nom) || S.equipe.find(x => x.nom === g.rival.nom);
    if (r) r.forme = clamp((r.forme || 0) + g.rival.forme, -5, 5); }
  if (g.retour){
    const a = (S.gensAnciens || []).find(x => x.nom === g.retour.nom); const id = g.retour.id;
    if (a && gNiv(id)){
      const n = gNiv(id), max = gDuClub(id) ? C_STAFF_MAX : ((BOUTIQUE.find(c => c.id === id) || {}).niv || [1]).length;
      gArchiver(id, false, '');
      S.gensAnciens = S.gensAnciens.filter(x => x.nom !== a.nom);
      S.gens[id] = { prenom:a.prenom, nom:a.nom, an:a.de, lien:82, absent:0, revenu:true };
      if (!gDuClub(id) || cMasseStaff() - cSalStaff(id, n) + cSalStaff(id, Math.min(max, n + 1)) <= cEnveloppeStaff())
        gPoserNiv(id, Math.min(gCoach() && !gDuClub(id) ? 1 : max, n + 1));
    }
  }
  if (g.garde){ const a = (S.gensAnciens || []).find(x => x.nom === g.garde); if (a) a.clos = true; }
  if (g.montee && gNiv(g.montee.id)){
    const c = BOUTIQUE.find(x => x.id === g.montee.id), x = niveauDe(c, gNiv(c.id) + 1);
    if (x && x.prix <= S.argent){
      S.argent = Math.round((S.argent - x.prix) * 1000) / 1000;
      S.vie.montee = { ...(S.vie.montee || {}), [c.id]: gNiv(c.id) + 1 };
      jrn('vie', `${pers(c.id).nom} s'entoure : ${minuscule(x.nom)}, ${sous(x.prix)}.`);
      suite = `${sous(x.prix)}. ${pers(c.id).prenom} sera prêt à la prochaine coupure.`;
    }
  }
  if (g.prendre && gNiv(g.prendre)){
    const c = BOUTIQUE.find(x => x.id === g.prendre), p = pers(c.id);
    const t = monterStaff(c.id);
    if (t){ gArchiver(c.id, false, "remplacé"); S.gens[c.id] = gNouveau(50); gAutres(c.id, -8);
      suite = `${t} ${S.gens[c.id].nom} commence lundi. ${p.prenom} a vidé son bureau dimanche soir.`; }
  }
  return suite;
}
const gQue = n => /^[AEIOUYÀÉÈÊÎÔ]/i.test(n) ? `qu'${n}` : `que ${n}`;
/* Quelqu'un que tu as fait grandir pendant la saison est prêt à la coupure suivante. */
function gensMontees(){
  const m = S.vie && S.vie.montee; if (!m) return;
  Object.keys(m).forEach(id => { if (gNiv(id) && gNiv(id) < m[id]) gPoserNiv(id, m[id]); });
  delete S.vie.montee;
}
/* Après le match : ce que tu n'as pas voulu entendre. */
function gensMatch(m, mot){
  const a = S.avis; S.avis = null;
  if (a && gNiv(a.id)){
    const p = pers(a.id);
    if (gCoach()){
      const j = S.equipe.find(x => x.nom === a.nom);
      if (j && dispoDe(j)){
        if (Math.random() < .38){ j.blesse = ri(4, 7); gLien(a.id, -9);
          mot(false, `${j.nom} s'est arrêté net : ${j.blesse - 1} journées. ${p.prenom} te l'avait dit.`); }
        else mot(true, `${j.nom} a tenu. ${p.prenom} n'a rien dit, mais il n'en pense pas moins.`);
      }
    } else if (m.minutes){
      if (m.blessure){ gLien(a.id, -9); m.pourquoi = `${p.prenom} t'avait dit de ne pas jouer.`;
        mot(false, `Tu t'es blessé. ${p.prenom} te l'avait dit, et il ne le répétera pas.`); }
      else mot(true, `Tu as tenu. ${p.prenom} n'a rien dit, mais il n'en pense pas moins.`);
    }
  }
  const z = S.mensonge; S.mensonge = null;
  if (z && !gCoach() && m.minutes && m.noteV < 5.5){
    S.liens.coach = clamp(S.liens.coach - 8);
    mot(false, "Le coach a compris qu'on lui avait menti sur ton état.");
  }
}
/* Chaque journée : les absents reviennent, et un ancien kiné parti en bons termes se
   souvient de toi le jour où tu te blesses. */
function gensSemaine(){
  S.gensMot = [];
  gSuivre();
  gIds().forEach(id => { const p = pers(id);
    if (p.absent > 0 && --p.absent === 0) S.gensMot.push(`${p.nom} est revenu lundi. Il t'a serré la main un peu plus longtemps que d'habitude.`); });
  if (!gCoach() && S.etats.blessure >= 3){
    const k = (S.gensAnciens || []).find(x => x.id === 'kine' && x.bien && x.aide !== S.annee);
    if (k){ k.aide = S.annee; S.etats.blessure -= 2;
      S.gensMot.push(`${k.nom} a appelé dès dimanche : il t'a fait passer devant tout le monde. Deux journées d'infirmerie en moins.`); }
  }
  S.gensMot.forEach(t => jrn('vie', t));
}
/* En juin : ceux que tu as trop tirés s'en vont, les autres comptent une année de plus. */
function gensEte(){
  S.gensEte = [];
  gSuivre();
  gIds().forEach(id => {
    const p = pers(id); p.absent = 0;
    if (p.lien < G_PART){
      const s = gPartir(id, false, '');
      S.gensEte.push(`${p.nom}, ton ${gMeta(id).m}, est parti sans discuter. ${s}`);
      return;
    }
    if (p.lien >= G_FIDELE && !gMeta(id).seul && Math.random() < .3){
      const t = `${p.nom} a refusé une belle place cet été. Tu l'as appris par un autre.`;
      S.gensEte.push(t); jrn('vie', t);
    }
    p.lien = clamp(p.lien + 5, 0, 100);
  });
}

/* ========== CE QUI T'ARRIVE AVEC EUX ==========
   Écrit une fois, branché dans les deux modes. `ctx()` rend les gens concernés (des
   données simples, qui vont dans la sauvegarde) ou `null` si la situation n'est pas
   vraie ; trois au plus par saison. */
const gActifs = () => gIds().filter(id => !gMeta(id).seul && gLa(id));
const gUn = l => l.length ? pick(l) : null;
const gQui = id => ({ id, nom: pers(id).nom, prenom: pers(id).prenom });
/* Qui jouera à ta place, ou à la sienne : la décision doit le nommer. */
const gRemplacant = () => { const r = monPoste().find(x => !x.moi && x.dispo); return r ? r.nom : null; };
function gRemplacantDe(nom){
  const l = (S.compoSem || {}).sam || [], j = S.equipe.find(x => x.nom === nom);
  if (!j || !l.includes(nom)) return null;
  const r = S.equipe.filter(x => x.poste === j.poste && dispoDe(x) && !l.includes(x.nom)).sort((a, b) => b.niv - a.niv)[0];
  return r ? r.nom : null;
}
const G_VIE = [
  q => `La mère ${cDe(q.prenom)} est à l'hôpital, à six cents kilomètres. Il est venu travailler ce matin, et il n'a pas dit un mot.`,
  q => `Le fils ${cDe(q.prenom)} est né avec deux mois d'avance. Il dort à la clinique et il arrive ici à sept heures.`,
  q => `Le père ${cDe(q.prenom)} est mort dimanche. Lundi, il était là avant toi.`,
];
const G_FAMILLES = [
  { id:'gAppel', qui:'tous', ctx(){
      const id = gUn(gActifs().filter(x => { const p = pers(x);
        /* On ne débauche que quelqu'un qui a fait ses preuves. */
        if (gDuClub(x) && gNiv(x) < 3) return false;
        return S.annee - p.an >= 2 && p.lien < G_FIDELE && !(p.appel > S.annee - 3); }));
      if (!id) return null;
      if (id !== 'adjoint') return { ...gQui(id) };
      /* Un adjoint ne part pas pour n'importe où : un club du championnat, plus petit que
         le tien, et on le retrouvera sur l'autre banc. */
      const t = S.ligue.equipes.filter(e => e.nom !== S.club.nom && e.force < S.club.force + 2 && !(cStyleClub(e.nom) || {}).ex)
        .sort((a, b) => a.force - b.force).slice(0, 8);
      return t.length ? { ...gQui(id), club: pick(t).nom } : null;
    },
    vu: c => { pers(c.id).appel = S.annee; },
    titre: c => `On veut te prendre ${c.prenom}`,
    texte: c => { const p = pers(c.id);
      return `${c.nom} est avec toi depuis ${gDuree(p)}. ${c.club ? `${c.club} vient de se séparer de son entraîneur, et c'est lui qu'ils veulent. Numéro un, pour la première fois.` : gMeta(c.id).appel} Il te le dit en regardant ses chaussures : « Si tu me demandes de rester, je reste. »`; },
    opts: c => { const n = gNiv(c.id), M = gMeta(c.id);
      return [
        { l:"Lui dire d'y aller", gens:{ part:{ id:c.id, bien:true, ou: c.club || M.ou, club: c.club || null }, mot:`${c.prenom} t'a pris dans ses bras.` },
          dit:[{ c:'vie', t:`🤝 ${c.prenom} a la place de sa vie` },
            { c:'risk', t: M.perd }, { c:'risk', t: n > 1 ? "⬇️ la suite, un cran en dessous" : "🪑 plus personne à ce poste" },
            ...(c.club ? [{ c:'risk', t:`🆚 il sera sur l'autre banc, et il connaît tes plans` }] : [])] },
        { l:"Lui demander de rester", gens:{ lien:{ [c.id]:-30 }, mot:`${c.prenom} a rappelé pour dire non. Il n'en a plus reparlé.` },
          dit:[{ c:'foot', t:"✅ rien ne change pour toi" }, { c:'risk', t:`🚪 ${c.prenom} renonce pour toi` }, gDit(c.id, -30)] },
      ]; } },
  { id:'gVie', qui:'tous', ans: () => 3, ctx(){
      const id = gUn(gActifs().filter(x => !(pers(x).vie > S.annee - 4)));
      return id ? { ...gQui(id), k: ri(0, G_VIE.length - 1), n: ri(6, 9) } : null; },
    vu: c => { pers(c.id).vie = S.annee; },
    titre: c => c.nom,
    texte: c => `${G_VIE[c.k](c)} Il ne demandera rien : c'est ton ${gMeta(c.id).m}, et il sait quelle semaine on est.`,
    opts: c => [
      { l:"Le renvoyer chez lui, le temps qu'il faut", gens:{ absent:{ id:c.id, n:c.n }, lien:{ [c.id]:20 }, mot:`${c.prenom} a pris le train du soir. Il sera absent ${c.n} journées.` },
        dit:[gDit(c.id, 20), { c:'risk', t:`⏳ ${c.n} journées sans lui` }, { c:'risk', t:gMeta(c.id).perd }] },
      { l:"Lui dire que tu as besoin de lui", gens:{ lien:{ [c.id]:-26 }, mot:`${c.prenom} a dit « bien sûr ». Il a refermé la porte doucement.` },
        dit:[{ c:'foot', t:"✅ il reste au travail" }, { c:'risk', t:"🏥 il ne sera pas là-bas" }, gDit(c.id, -26)] },
    ] },
  { id:'gConflit', qui:'tous', ans: () => gCoach() ? 3 : gActifs().length >= 4 ? 1 : 2, ctx(){
      const l = gIds().filter(id => gMeta(id).veut && gLa(id)); if (l.length < 2) return null;
      const a = pick(l), b = pick(l.filter(x => x !== a));
      return { a: { ...gQui(a), veut: pick(gMeta(a).veut) }, b: { ...gQui(b), veut: pick(gMeta(b).veut) } }; },
    titre: c => `${c.a.prenom} et ${c.b.prenom} ne se parlent plus`,
    texte: c => `${c.a.nom}, ton ${gMeta(c.a.id).m}, veut ${c.a.veut}. ${c.b.nom}, ton ${gMeta(c.b.id).m}, veut ${c.b.veut}. Ils ne peuvent pas avoir raison tous les deux, et ils attendent que tu le dises.`,
    opts: c => { const o = (x, y) => ({ l:`Suivre ${x.prenom}`, ...gMeta(x.id).do, gens:{ lien:{ [x.id]:9, [y.id]:-20 }, mot:`${x.prenom} s'est mis au travail. ${y.prenom} a rangé ses affaires sans rien dire.` },
        dit:[{ c:'foot', t:gMeta(x.id).dit }, gDit(y.id, -20)] });
      const l = [o(c.a, c.b), o(c.b, c.a)];
      /* Une option qui se gagne : avec des années derrière, on peut les asseoir ensemble. */
      if ([c.a, c.b].every(x => S.annee - pers(x.id).an >= 3 && pers(x.id).lien >= 50))
        l.push({ l:"Les inviter tous les deux à dîner chez toi", liens:{ proches:-3 }, gens:{ lien:{ [c.a.id]:3, [c.b.id]:3 }, mot:"Ils ont fini par rire du même joueur. Aucun des deux n'a eu ce qu'il voulait." },
          dit:[{ c:'vie', t:"🤝 personne ne perd la face" }, { c:'risk', t:"➖ ni l'un ni l'autre n'est suivi" }, { c:'risk', t:"🏡 un dimanche de moins pour les tiens" }] });
      return l; } },
  /* CE QUI REVIENT PLUS TARD : celui que tu avais laissé partir, et celui qui a pris sa place. */
  { id:'gRetour', qui:'tous', ctx(){
      const a = gUn((S.gensAnciens || []).filter(x => x.bien && !x.clos && S.annee - x.a >= 2 && gLa(x.id) && gMetas()[x.id]));
      return a ? { id:a.id, vieux:{ nom:a.nom, prenom:a.prenom, ou:a.ou, a:a.a }, neuf: gQui(a.id) } : null; },
    titre: c => `${c.vieux.prenom} voudrait revenir`,
    texte: c => `Tu l'avais laissé partir en ${c.vieux.a}. ${c.vieux.nom} a fait son temps là-bas, et il t'a appelé en premier. Mais ${c.neuf.nom} fait son travail ici ${gAns(pers(c.id))}, et il n'a rien fait de mal.`,
    opts: c => [
      { l:`Reprendre ${c.vieux.prenom}`, gens:{ retour:{ id:c.id, nom:c.vieux.nom }, sauf:c.id, autres:-7, mot:`${c.vieux.prenom} est revenu avec tout ce qu'il a appris. ${c.neuf.prenom} a demandé ce qu'il avait raté. Tu n'as pas su répondre.` },
        dit:[{ c:'foot', t:`✨ il revient plus fort, et il ne partira plus` }, { c:'risk', t:`🚪 ${c.neuf.prenom} perd sa place` }, { c:'risk', t:"👀 les autres ont vu" }] },
      { l:`Garder ${c.neuf.prenom}`, gens:{ garde:c.vieux.nom, lien:{ [c.id]:14 }, mot:`${c.vieux.prenom} a dit qu'il comprenait. Il ne rappellera pas.` },
        dit:[gDit(c.id, 14), { c:'risk', t:`📞 ${c.vieux.prenom} ne rappellera pas` }] },
    ] },
  /* ---------- le joueur·euse ---------- */
  { id:'gLever', qui:'joueur', ctx(){
      const id = ['kine', 'prepa'].find(gLa), r = gRemplacant();
      return id && r && S.eqJour && S.eqJour.statut === 'titulaire' && S.etats.fraicheur < 45 && S.etats.blessure <= 0 && S.etats.suspension <= 0
        ? { ...gQui(id), rival:r } : null; },
    titre: c => `${c.prenom} ne veut pas que tu joues`,
    texte: c => { const v = adversaire(S.journee);
      return `« Si tu joues samedi contre ${v.nom}, ça casse. Je ne te le dis pas deux fois. » Le coach t'a mis dans son onze. Si tu te retires, c'est ${c.rival} qui prend ta place.`; },
    opts: c => [
      { l:`Écouter ${c.prenom}`, forfait:1, fit:14, corps:2, liens:{ coach:-4 }, gens:{ repos:true, lien:{ [c.id]:7 }, rival:{ nom:c.rival, forme:1.5 }, mot:`Tu as prévenu le coach jeudi soir. ${c.rival} jouera à ta place.` },
        dit:[{ c:'foot', t:"🫁 de vraies jambes pour la suite" }, { c:'risk', t:`🎽 ${c.rival} prend ta place samedi` }, { c:'risk', t:"👀 le coach comptait sur toi" }] },
      { l:"Jouer quand même", liens:{ coach:2 }, gens:{ avis:{ id:c.id }, lien:{ [c.id]:-7 } },
        dit:[{ c:'foot', t:"🎽 tu gardes ta place" }, { c:'risk', t:"🩼 un vrai risque de blessure" }, gDit(c.id, -7)] },
    ] },
  { id:'gMental', qui:'joueur', ctx(){
      const r = gRemplacant();
      return gLa('mental') && r && S.eqJour && S.eqJour.statut === 'titulaire' && S.moi.pic.ment - S.moi.base.ment >= 5 && S.etats.blessure <= 0 && S.etats.suspension <= 0
        ? { ...gQui('mental'), rival:r } : null; },
    titre: () => "Le coach a appelé ton préparateur mental",
    texte: c => `Il voulait savoir si tu tiens le coup. ${c.nom} n'a rien répondu, il t'attendait. Tu es à plat, il le sait, et il te demande ce qu'il a le droit de dire.`,
    opts: c => [
      { l:"La vérité", forfait:1, axes:{ ment:3 }, liens:{ coach:5 }, gens:{ repos:true, lien:{ mental:4 }, rival:{ nom:c.rival, forme:1.5 }, mot:`Le coach t'a laissé souffler samedi. ${c.rival} jouera à ta place.` },
        dit:[{ c:'foot', t:"🧠 ta tête respire" }, { c:'foot', t:"🎽 le coach apprécie qu'on lui parle" }, { c:'risk', t:`🎽 ${c.rival} joue à ta place samedi` }] },
      { l:"Que tout va bien", gens:{ mensonge:true, lien:{ mental:-15 }, mot:`${c.prenom} a menti pour toi. C'est la première fois qu'il le fait.` },
        dit:[{ c:'foot', t:"🎽 tu joues samedi" }, { c:'risk', t:"👀 un mauvais match, et le coach comprendra" }, gDit('mental', -15)] },
    ] },
  { id:'gVideo', qui:'joueur', ans: () => 3, ctx(){
      const r = S.concurrents.find(x => !(x.blesse > 0));
      return gLa('video') && r && S.moi.poste !== 'G' ? { ...gQui('video'), rival:r.nom } : null; },
    titre: c => `Dix minutes sur ${c.rival}`,
    texte: c => `${c.nom} t'a monté dix minutes d'images. Ce n'est pas toi, c'est ${c.rival} : la même erreur, six fois, et personne au club ne l'a vue. « J'en fais quoi ? »`,
    opts: c => [
      { l:"Les donner au coach", liens:{ coach:3 }, ligneMoi:-5, gens:{ rival:{ nom:c.rival, forme:-3.5 }, lien:{ video:-9 }, mot:`Le coach a tout regardé. ${c.rival} a compris d'où ça venait.` },
        dit:[{ c:'foot', t:"🎽 la place est à toi" }, { c:'risk', t:`💔 ${c.rival} paie, et ta ligne le saura` }, gDit('video', -9)] },
      { l:`Les donner à ${c.rival}`, ligneMoi:6, gens:{ rival:{ nom:c.rival, forme:2.5 }, lien:{ video:6 }, mot:`${c.rival} a regardé les images debout, sans un mot. Le lendemain, il t'a gardé une place à table.` },
        dit:[{ c:'foot', t:"✊ ta ligne se rapproche" }, { c:'risk', t:`🎽 ${c.rival} devient plus fort, à ton poste` }] },
    ] },
  { id:'gRepas', qui:'joueur', ans: () => 4, ctx(){ return gLa('chef') && S.vie ? gQui('chef') : null; },
    titre: () => "Le dimanche chez tes parents",
    texte: c => `${c.nom} a vu une photo. Trois plats, un gâteau, et toi au milieu. « Jusqu'à la fin de la saison, plus de dimanches. Je peux leur parler, si tu préfères. »`,
    opts: c => [
      { l:"Arrêter les dimanches", corps:5, axes:{ phys:.8 }, liens:{ proches:-9 }, gens:{ lien:{ chef:6 }, mot:"Ta mère a dit qu'elle comprenait. Elle a quand même mis ton assiette." },
        dit:[{ c:'foot', t:"🩺 ton corps te remercie" }, { c:'risk', t:"🏡 ta mère a compris, et c'est pire" }] },
      { l:"Garder les dimanches", corps:-3, liens:{ proches:6 }, gens:{ lien:{ chef:-11 }, mot:`${c.prenom} a refait ses calculs, sans lever les yeux.` },
        dit:[{ c:'vie', t:"🏡 ta place à table" }, { c:'risk', t:"🩺 ton corps le sent" }, gDit('chef', -11)] },
    ] },
  /* ---------- l'entraîneur·euse ---------- */
  { id:'gLeverC', qui:'coach', ans: () => 2, ctx(){
      if (!gLa('kine')) return null;
      const l = (S.compoSem || {}).sam || [];
      const j = S.equipe.filter(x => l.includes(x.nom) && x.poste !== 'G' && (x.charge || 0) >= 2.6 && dispoDe(x) && gRemplacantDe(x.nom))
        .sort((a, b) => b.niv - a.niv)[0];
      return j ? { ...gQui('kine'), sujet:j.nom, contre: gRemplacantDe(j.nom) } : null; },
    titre: c => `${c.prenom} veut arrêter ${c.sujet}`,
    texte: c => `« ${c.sujet} casse samedi. Je mets ma place dessus. » ${c.nom} a posé ses relevés sur ton bureau. ${c.sujet}, lui, a déjà demandé à jouer. Sans lui, ce sera ${c.contre}.`,
    opts: c => [
      { l:`Mettre ${c.sujet} au repos`, onze:false, gens:{ lien:{ [c.id]:7 }, rival:{ nom:c.sujet, forme:-1 }, mot:`${c.contre} jouera à la place de ${c.sujet}.` },
        dit:[{ c:'foot', t:`🩼 ${c.sujet} reste entier` }, { c:'risk', t:`🎽 ${c.contre} commence samedi` }, gDit(c.id, 7)] },
      { l:"Le faire jouer", gens:{ avis:{ id:c.id, nom:c.sujet }, lien:{ [c.id]:-7 }, rival:{ nom:c.sujet, forme:1 } },
        dit:[{ c:'foot', t:"⚽ ton onze ne bouge pas" }, { c:'risk', t:`🩼 plus d'une chance sur trois que ${c.sujet} casse` }, gDit(c.id, -7)] },
    ] },
  { id:'gTete', qui:'coach', ans: () => 3, ctx(){
      const id = gUn(cStaff().filter(gLa));
      return id && S.journee >= 6 && S.liens.president < 46 && (S.serie || []).slice(0, 4).filter(r => r === 'V').length <= 1 ? gQui(id) : null; },
    titre: () => "Le président veut une tête",
    texte: c => `« Il faut que les gens voient que quelque chose change. Ton ${gMeta(c.id).m}, par exemple. » Il parle ${cDe(c.nom)}, avec toi depuis ${gDuree(pers(c.id))}. ${c.prenom} n'y est pour rien, et vous le savez tous les deux.`,
    opts: c => [
      { l:`Laisser partir ${c.prenom}`, liens:{ president:10 }, gens:{ part:{ id:c.id, bien:false, ou:"renvoyé par le président" }, sauf:c.id, autres:-11, mot:`${c.prenom} a rendu son badge à midi.` },
        dit:[{ c:'foot', t:"🏛️ le président te laisse du temps" }, { c:'risk', t:`🚪 ${c.prenom} paie pour toi` }, { c:'risk', t:"👀 le reste du staff a compris" }] },
      { l:"« C'est moi, ou personne »", liens:{ president:-8 }, gens:{ lien:{ [c.id]:16 }, sauf:c.id, autres:7, mot:`Le staff l'a su avant le soir. ${c.prenom} n'a rien dit.` },
        dit:[{ c:'vie', t:"🤝 ton staff te suivra partout" }, { c:'risk', t:"🏛️ c'est ta place que tu mets sur la table" }] },
    ] },
];
/* Au plus `G_PAR_SAISON` fois par saison : ils sont une partie de la vie, pas toute la vie. */
const gCombien = () => Object.entries(S.vuArrets || {}).filter(([k]) => /^g[A-Z]/.test(k)).reduce((a, [, n]) => a + n, 0);
let gCtx = null;
G_FAMILLES.forEach(f => {
  let pret = null;
  /* `ans` : combien d'années avant qu'une même histoire puisse revenir. Mesuré sans : les
     dimanches chez tes parents tombaient presque une saison sur deux. */
  const quand = () => S.journee >= 2 && gCombien() < G_PAR_SAISON && ((S.vuArrets || {})[f.id] || 0) < 1
    && !((S.gVu || {})[f.id] > S.annee - (f.ans ? f.ans() : 1)) && !!(pret = f.ctx());
  /* La situation jugée possible est celle qu'on raconte : la retirer au sort pouvait ne rien rendre. */
  const tirer = () => { gCtx = pret || f.ctx(); if (f.vu) f.vu(gCtx); S.gVu = { ...(S.gVu || {}), [f.id]: S.annee }; return gCtx; };
  if (f.qui !== 'coach') ARRETS.push({ id:f.id, quand, sujet: () => ({ nom:null, ctx: tirer() }),
    titre: q => f.titre(q.ctx), texte: q => f.texte(q.ctx), options:[], opts: q => f.opts(q.ctx) });
  if (f.qui !== 'joueur') CARRETS.push({ id:f.id, quand, sujet: () => tirer().sujet || null, cible: () => gCtx,
    titre: (s, c) => f.titre(c), texte: (s, c) => f.texte(c), options:[],
    opts: (s, c) => f.opts(c).map(o => ({ ...o, dits:o.dit })) });
});

/* ---------- à l'écran ---------- */
function gensMotHTML(){
  const l = S.gensMot || [];
  return l.length ? `<div class="dit">${l.map(t => `<div>${esc(t)}</div>`).join('')}</div>` : '';
}
function gensEteHTML(){
  const l = S.gensEte || [];
  return l.length ? `<div class="dit">${l.map(t => `<div>${esc(t)}</div>`).join('')}</div>` : '';
}
/* CEUX QUI AURONT ÉTÉ LÀ : la trace d'une carrière, en noms. Les plus longues années
   d'abord, douze au plus. */
function gensFinalHTML(){
  const la = gIds().map(id => ({ m:gMeta(id).m, nom:pers(id).nom, de:pers(id).an, a:S.annee, fin:true }));
  const l = la.concat((S.gensAnciens || []).map(x => ({ ...x }))).sort((x, y) => (y.a - y.de) - (x.a - x.de)).slice(0, 12);
  if (!l.length) return '';
  return `<h3>Ceux qui ont travaillé avec toi</h3><div class="mvts">${l.map(x => `<div class="in"><span class="i">${x.fin ? '🤝' : x.bien ? '👋' : '🚪'}</span>
    <span><b>${esc(x.nom)}</b> <i>${esc(x.m)}, ${x.de === x.a ? x.de : `${x.de}-${x.a}`}${x.fin ? ' · là jusqu\'au bout' : x.bien && x.ou ? ` · parti pour ${esc(x.ou)}` : ''}</i></span></div>`).join('')}</div>`;
}
const aideGens = () => ({ t:"Ceux qui travaillent avec toi", l:[
  "Chacun a un nom, des années avec toi, et un avis. Ce qu'ils t'apportent ne baisse jamais ; ce qui change, c'est s'ils restent.",
  gCoach() ? "Si tu leur demandes trop, ils partent en juin. Quelqu'un reprend le poste, avec moins de moyens."
    : "Si tu leur demandes trop, ils partent en juin. Quelqu'un reprend le poste, en repartant du premier niveau.",
  "Si tu en laisses un partir pour une belle place, il te présente la suite, un cran en dessous. Et il se souviendra de toi."] });

/* ========== CEUX QUI T'ENTOURENT, PENDANT LA SAISON (joueur·euse) ==========
   Le propriétaire, 29/12/2026 : « il y a peut-être un équivalent à faire côté joueur pour les
   adjoints… on a plein de gens autour de nous, on voit leur impact, mais au cours de la saison
   on le voit un peu moins ». Deux choses :
   1. CHACUN SON REGARD SUR TA SEMAINE, comme le staff de l'entraîneur·euse : son icône est sur
      la séance qu'il choisirait, sa raison derrière la puce. Ils ne regardent pas la même chose,
      donc ils ne sont pas d'accord. L'adjoint du club et les tiens parlent à tout le monde ;
      les autres, il faut les avoir pris.
   2. CE QU'ILS T'ONT ÉVITÉ OU APPORTÉ SE DIT LE JOUR MÊME : la blessure que ton kiné a vue venir,
      l'action que ton analyste avait préparée. C'est le tirage du moteur, pas une phrase : sans
      eux, ça serait arrivé. */
function avisProches(){
  if (S.mode === 'coach') return [];
  const l = [], dit = (id, ico, qui, t, n) => l.push({ id, ico, qui, t, n });
  const fr = S.etats.fraicheur, tete = S.moi.base.ment + S.moi.boost.ment - S.moi.pic.ment, r = monRang();
  const P = id => pers(id).prenom, w = (POSTES.find(p => p.id === S.moi.poste) || {}).w || {};
  const marge = a => (w[a] || .2) * Math.max(0, plafondReel(a) - S.moi.base[a]), faible = ['tech', 'phys', 'spec'].sort((a, b) => marge(b) - marge(a))[0];
  if (r.rang > r.places) dit('spec', '🧢', "L'adjoint", "Ton poste. C'est ça qui te fera entrer dans le onze.");
  else dit(faible, '🧢', "L'adjoint", { tech:"La technique : c'est là que tu as le plus à prendre.", phys:"Le physique : c'est là que tu as le plus à prendre.", spec:"Ton poste : tu peux encore y gagner." }[faible]);
  if (gLa('prepa')) fr < 58 ? dit('repos', '💪', P('prepa'), "Tes jambes sont vides. Cette semaine, tu ne fais rien.", gNiv('prepa')) : dit('phys', '💪', P('prepa'), "Tu es frais : c'est maintenant qu'on charge.", gNiv('prepa'));
  if (gLa('kine') && (fr < 35 || S.etats.corps < 72 || S.reprise > 0)) dit('repos', '🩹', P('kine'), S.reprise > 0 ? "Tu reviens à peine. Doucement." : "Je n'aime pas ce que je sens sous mes doigts.", gNiv('kine'));
  if (gLa('mental') && tete < -5) dit('ment', '🧠', P('mental'), "Tu rumines. On en parle avant samedi.", gNiv('mental'));
  if (gLa('video')){
    const g = S.moi.gestes || { prog:{}, acquis:[] }, a = ['tech', 'spec', 'phys', 'ment'].find(k => (g.prog[k] || 0) >= GESTE_SEUIL * .4 && gestesAxe(k).some(x => !g.acquis.includes(x.id)));
    const x = a && gestesAxe(a).find(y => !g.acquis.includes(y.id));
    x ? dit(a, '🎥', P('video'), `Il te manque peu pour « ${minuscule(x.nom)} ».`) : dit('tech', '🎥', P('video'), "J'ai découpé ton dernier match. On regarde, puis on refait.");
  }
  if (S.vie && proches() < 42) dit('repos', '🏡', "Les tiens", "On ne te voit plus. Rentre, au moins une semaine.");
  return l;
}
function avisHTML(l){
  return `<div class="staffmots">${l.map(x => `<div><span>${x.ico}</span><span class="qui">${esc(x.qui)}${x.n ? `<i>${'★'.repeat(x.n)}</i>` : ''}</span><span>${esc(x.t)}</span></div>`).join('')}</div>`;
}
/* `S.stats.gens` compte ce que chacun a changé depuis août. */
function gensApport(id, n, m, t){
  if (S.mode === 'coach' || !S.stats) return;
  const g = S.stats.gens = S.stats.gens || {}; g[id] = (g[id] || 0) + n;
  if (m && t) (m.gens = m.gens || []).push({ ico:gMeta(id).ico || { kine:'🩹', video:'🎥' }[id], nom:pers(id).nom, t });
}
function gensSaison(){
  const g = (S.stats || {}).gens; if (!g) return '';
  const P = id => esc(pers(id).nom), pl = n => n > 1 ? 's' : '', l = [];
  if (g.kine) l.push(`🩹 ${P('kine')} : ${g.kine} blessure${pl(g.kine)} évitée${pl(g.kine)}.`);
  if (g.video) l.push(`🎥 ${P('video')} : ${g.video} action${pl(g.video)} réussie${pl(g.video)} grâce à lui.`);
  const s = Math.round((g.prepa || 0) / 8), t = Math.round((g.mental || 0) / 1.7);
  if (s) l.push(`💪 ${P('prepa')} : l'équivalent de ${s} semaine${pl(s)} de repos.`);
  if (t) l.push(`🧠 ${P('mental')} : ${t} mauvais soir${pl(t)} effacé${pl(t)}.`);
  return l.length ? `<b>Tes gens cette saison.</b>${l.map(x => `<div>${x}</div>`).join('')}` : '';
}
