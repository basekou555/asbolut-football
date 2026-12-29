/* ========== LE DÉBUT DE PARTIE ==========
   « Un des trucs qu'on peut améliorer, c'est le setup du début », puis « ça serait bien
   que ça change d'une partie à l'autre » (le propriétaire, 27 et 28/12/2026).
   Une partie s'ouvre sur des scènes, dans les deux modes : une tirée au sort (quatre côté
   joueur·euse, cinq côté entraîneur·euse, jamais celles des parties d'avant), puis une
   fixe — la cantine, ou le brassard. L'ambition, elle, se choisit à la création, à la
   table de la cuisine ou dans le bureau du président. Trois règles :
   1. pas de scène dont tout le monde connaît la réponse, et à chaque choix son prix,
      écrit avant le clic ;
   2. les gens nommés existent : ce sont les joueurs de ton effectif ;
   3. **quelqu'un revient**, quatre à sept ans plus tard, et il se souvient.
   Tout vit dans `S.debut`. Une partie d'avant n'en a pas : rien ne s'y déclenche. */
const D_MEMOIRE = { joueur: 2, coach: 3 };
const dCap = t => t.charAt(0).toUpperCase() + t.slice(1);
const dDe = n => /^[AEIOUYÀÉÈÊÎÔH]/i.test(n) ? `d'${n}` : `de ${n}`;
const D_UN = { G:"gardien", D:"défenseur", M:"milieu", A:"attaquant" };
const D_PLUR = { G:"gardiens", D:"défenseurs", M:"milieux", A:"attaquants" };

/* Les ouvertures des deux scènes d'ambition : la question est la même, le soir non. */
const D_CUISINE = [
  "Vingt heures, chez tes parents. Le contrat est posé sur la toile cirée, entre le pain et la carafe. Personne n'a allumé la télé. Demain, tu signes. « Et toi, tu veux quoi ? »",
  "Ta mère a fait ton plat, et personne ne parle. Ton père a relu le contrat deux fois sans rien dire. Puis il l'a poussé vers toi. « Avant demain, dis-nous une chose. Pourquoi tu fais ça ? »",
  "Il est tard, la vaisselle est faite. Tes affaires sont déjà dans l'entrée. Il ne reste que vous, la table de la cuisine et le contrat. « Tu pars pour quoi, au juste ? »" ];
const D_CUISINE_L = {
  gagner: { l:"« Pour tout gagner »", sub:"Ton petit frère a levé les bras. Ta mère a baissé les yeux.", dit:"🏆 chaque année jugée sur les trophées" },
  proches: { l:"« Pour jouer, et rentrer le dimanche »", sub:"Elle a posé sa main sur la tienne.", dit:"🏡 chaque année jugée sur la place que tu leur laisses" },
  argent: { l:"« Pour que vous n'ayez plus à compter »", sub:"Ton père s'est levé et il a fait semblant de chercher quelque chose.", dit:"💶 chaque année jugée sur ce que tu mets de côté" },
  construire: { l:"« Pour qu'il reste quelque chose après »", sub:"Ils n'ont pas bien compris. Toi non plus, pas encore.", dit:"🌱 chaque année jugée sur ce que tu bâtis" } };
const D_BUREAU = [
  "Le président ne t'a pas fait asseoir. Il regarde la photo de l'équipe au mur, celle d'une autre époque. « Je ne vous demande pas ce que vous direz à la presse. Dites-moi pourquoi vous êtes là. »",
  "Le bureau sent le café froid. Le président a fermé la porte lui-même et posé son téléphone à l'envers. « Vous n'êtes pas le premier à vous asseoir là. Vous êtes venu faire quoi ? »",
  "Le président t'a emmené en haut de la tribune vide, un matin de juillet. En bas, on tond la pelouse. « Quand vous partirez d'ici, il faudra qu'on se souvienne de quoi ? »" ];
const D_BUREAU_L = {
  titres: { ico:'🏆', l:"« D'un trophée »", sub:"Il a souri. Ici, personne n'avait dit ce mot depuis longtemps.", dit:"🏆 chaque année jugée sur les trophées" },
  maison: { ico:'🏛️', l:"« D'un club plus solide »", sub:"Il a hoché la tête, comme quelqu'un qui connaît ses comptes.", dit:"🏛️ chaque année jugée sur l'état du club" },
  jeunes: { ico:'🌱', l:"« Des gamins qu'on aura lancés »", sub:"Il a regardé les terrains du fond, là où jouent les petits.", dit:"🌱 chaque année jugée sur les jeunes que tu fais jouer" } };

/* ================== LES SCÈNES ==================
   `ctx` fabrique ce que la scène montre (une fois, rangé en objet simple dans la partie) ;
   `opts` rend les choix ; `fait` les applique et rend la phrase d'après. */
const dEcart = j => j.niv + (j.forme || 0);
const D_SCENES = [
  /* ---------------- joueur·euse : avant de signer ---------------- */
  { id:'agent', mode:'joueur', bloc:'avant', ico:'🚐', lieu:"Le parking du stade",
    ctx: () => ({ a: gNouveau(), g: gNouveau() }),
    titre: () => "Qui parle pour toi",
    texte: c => `${c.a.nom} te conduit à tous tes matchs depuis tes huit ans. Il a coupé le moteur du minibus. « Je n'ai jamais été agent. Mais si tu veux, je m'occupe de toi. » Dans ta poche, il y a la carte de ${c.g.nom}, qui a déjà quatre internationaux.`,
    opts: c => [
      { id:'ami', ico:'🚐', l:`${c.a.prenom}, évidemment`, sub:"Il a pleuré, et il a dit que c'était le soleil.",
        dit:[{ c:'vie', t:"🏡 les tiens sont rassurés" }, { c:'risk', t:"📞 aucun grand club ne le connaît" }],
        fait: () => { S.liens.agent = clamp(S.liens.agent - 14); bougerProches(9);
          return `${c.a.nom} a acheté un costume pour la signature. Les étiquettes étaient encore dedans.`; } },
      { id:'grand', ico:'💼', l:`Appeler ${c.g.nom}`, sub:"Il a décroché avant la deuxième sonnerie.",
        dit:[{ c:'foot', t:"📞 les clubs décrochent quand il appelle" }, { c:'risk', t:`💔 ${c.a.prenom} n'aura servi qu'à conduire` }],
        fait: () => { S.liens.agent = clamp(S.liens.agent + 18); bougerProches(-9);
          return `${c.a.nom} a dit que c'était normal. Il t'a quand même ramené chez toi.`; } },
      { id:'deux', ico:'🤝', l:"Les deux", sub:"L'un connaît le métier, l'autre te connaît.",
        dit:[{ c:'foot', t:"📞 des portes qui s'ouvrent" }, { c:'vie', t:"🏡 quelqu'un de chez toi" }, { c:'risk', t:"💶 deux parts sur chaque paie" }],
        fait: () => { S.liens.agent = clamp(S.liens.agent + 7); bougerProches(3); dSalaire(.84);
          return `Ils se sont serré la main sans se regarder. Une fois leurs deux parts retirées, il te reste ${sous(S.salaire)} par an.`; } },
      { id:'seul', ico:'✍️', l:"Personne. Tu signeras seul", sub:"Tu as lu le contrat trois fois, avec un dictionnaire.",
        dit:[{ c:'vie', t:"💶 tu gardes tout ce que tu gagnes" }, { c:'risk', t:"📞 personne n'appellera pour toi" }],
        fait: () => { S.liens.agent = clamp(S.liens.agent - 24); dSalaire(1.12); bougerProches(-3); bougerAxe('ment', 1);
          return `Le directeur a cherché ton agent des yeux. « C'est moi. » ${sous(S.salaire)} par an, rien à partager.`; } },
    ] },
  { id:'genou', mode:'joueur', bloc:'avant', ico:'🦵', lieu:"La veille de la visite médicale",
    ctx: () => ({ a: gNouveau() }),
    titre: () => "Le genou",
    texte: c => `Il est gonflé depuis dix jours et tu ne l'as dit à personne. Demain, le docteur ${c.a.nom.split(' ').slice(1).join(' ')} t'examine, et tu signes juste après. Ce soir, dans l'escalier, tu es descendu une marche à la fois.`,
    opts: c => [
      { id:'dit', ico:'🗣️', l:"Le dire en entrant", sub:"Avant même d'enlever ta veste.",
        dit:[{ c:'vie', t:"🩺 soigné tout de suite, et ils te croiront" }, { c:'risk', t:"✍️ un an de contrat au lieu de trois : il faudra convaincre" }],
        fait: () => { S.etats.blessure = 2; S.etats.corps = clamp(S.etats.corps + 5); S.liens.club = clamp(S.liens.club + 6); S.debut.court = true;
          return "Il a refermé le dossier et l'a rouvert à une autre page. Deux semaines de soins, et un an de contrat. « Prouvez-nous qu'on a tort. »"; } },
      { id:'cache', ico:'🤐', l:"Ne rien dire", sub:"Un peu de glace, et on serre les dents dix minutes.",
        dit:[{ c:'foot', t:"✍️ trois ans de contrat" }, { c:'risk', t:"🩼 s'il lâche cet automne, ils sauront que tu savais" }],
        fait: () => { if (Math.random() < .45) S.debut.genouJ = ri(3, 10);
          return "Il a plié ton genou, il a regardé ton visage, et il a écrit quelque chose. « C'est bon. » Trois ans."; } },
      { id:'report', ico:'📅', l:"Demander à reporter", sub:"Une histoire de famille, tu expliqueras plus tard.",
        dit:[{ c:'vie', t:"🩺 le genou guérit vraiment" }, { c:'risk', t:"🪑 quatre semaines où un autre prend tes marques" }],
        fait: () => { S.etats.blessure = 4; S.etats.corps = clamp(S.etats.corps + 9); S.liens.club = clamp(S.liens.club - 5); S.liens.coach = clamp(S.liens.coach - 5);
          const r = S.concurrents[0]; if (r) r.forme = clamp(r.forme + 2, -5, 5);
          return `Ils ont dit oui, d'une voix qui disait autre chose. Pendant ce temps-là, ${r ? r.nom : 'un autre'} s'installe.`; } },
    ] },
  { id:'poste', mode:'joueur', bloc:'avant', ico:'🧭', lieu:"Le bureau du coach", possible: () => S.moi.poste !== 'G',
    ctx: () => {
      const n = dPosteOffert(); dFaireLeTrou(n);
      return { o: S.moi.poste, n, r: S.concurrents.map(x => x.nom) };
    },
    titre: c => dCap(`${D_UN[c.o]}, ou ${D_UN[c.n]} ?`),
    texte: c => `Tu es ${D_UN[c.o]}. Le club a déjà deux ${D_PLUR[c.o]} meilleurs que toi, ${c.r.join(' et ')}. Mais il lui manque un ${D_UN[c.n]}. Le coach a posé son stylo. « ${dCap(D_UN[c.n])}, tu joues dès août. ${dCap(D_UN[c.o])}, tu seras souvent sur le banc. »`,
    opts: c => [
      { id:'passer', ico:'🔁', l:`Devenir ${D_UN[c.n]}`, sub:"Tu apprendras en jouant.",
        dit:[{ c:'foot', t:"👕 du temps de jeu tout de suite" }, { c:'risk', t:"📉 un poste que tu ne connais pas" }],
        fait: () => { changerPoste(c.n); S.liens.coach = clamp(S.liens.coach + 12);
          return `Le premier jour, tu t'es placé où tu te plaçais avant. Il t'a déplacé par les épaules, sans rien dire.`; } },
      { id:'rester', ico:'✋', l:`Rester ${D_UN[c.o]}`, sub:"C'est à ce poste que tu t'es fait remarquer.",
        dit:[{ c:'foot', t:"🎯 ton poste, celui que tu connais" }, { c:'risk', t:`🪑 sûrement un an derrière ${c.r[0]}` }],
        fait: () => { S.liens.coach = clamp(S.liens.coach - 5); bougerAxe('spec', 1.5); bougerAxe('ment', 1);
          return `« Comme tu veux. » Il a repris son stylo. ${c.r[0]} a souri quand tu es sorti du bureau.`; } },
      { id:'unan', ico:'⏳', l:`${dCap(D_UN[c.n])}, mais un an seulement`, sub:`Il promet : l'été prochain, tu redeviens ${D_UN[c.o]}.`,
        dit:[{ c:'foot', t:"👕 du temps de jeu tout de suite" }, { c:'risk', t:"🤞 si tu y es bon, il n'aura plus envie de tenir parole" }],
        fait: () => { S.debut.unAn = { o:c.o, spec:S.moi.base.spec, socle:S.moi.socle.spec, club:S.club.nom }; changerPoste(c.n); S.liens.coach = clamp(S.liens.coach + 7);
          return "« Un an. Je te donne ma parole. » Il l'a dit en regardant déjà la feuille suivante."; } },
    ] },
  { id:'contrat', mode:'joueur', bloc:'avant', ico:'✍️', lieu:"La salle de réunion du club",
    ctx: () => ({ a: gNouveau(), s: S.salaire }),
    titre: () => "Deux feuilles sur la table",
    texte: c => `${c.a.nom}, le directeur, a posé deux contrats devant toi. Le premier dure trois ans et paie mal. Le second dure un an et paie bien. Tes parents, au bout de la table, regardent le premier.`,
    opts: c => [
      { id:'long', ico:'📘', l:"Les trois ans", sub:`${sous(c.s * .78)} par an, et tu dors tranquille.`,
        dit:[{ c:'vie', t:"🏡 tes parents respirent" }, { c:'foot', t:"🏟️ le club mise sur toi" }, { c:'risk', t:"💶 mal payé jusqu'au bout, même si tu exploses" }],
        fait: () => { dSalaire(.78); S.debut.long = S.annee + 3; S.liens.club = clamp(S.liens.club + 8); S.liens.coach = clamp(S.liens.coach + 5); bougerProches(7);
          return "Ta mère a gardé le stylo. Trois ans, c'est écrit, et personne ne peut te mettre dehors."; } },
      { id:'court', ico:'📕', l:"Un an pour convaincre", sub:`${sous(c.s * 1.35)} par an, et en juin on regarde.`,
        dit:[{ c:'foot', t:"💶 bien payé, et en position de force si tu réussis" }, { c:'risk', t:"🚪 dehors en juin si tu n'as pas convaincu" }],
        fait: () => { dSalaire(1.35); S.debut.court = true; S.liens.coach = clamp(S.liens.coach - 3); bougerProches(-7);
          return "Ton père a demandé : « Et si ça ne marche pas ? » Personne n'a répondu."; } },
      { id:'deux', ico:'📗', l:"« Deux ans, et on coupe la poire en deux »", sub:"Il a haussé un sourcil.",
        dit:[{ c:'vie', t:"⚖️ ni le risque, ni la mauvaise paie" }, { c:'risk', t:"🏟️ à dix-huit ans, on te trouve déjà difficile" }],
        fait: () => { S.liens.club = clamp(S.liens.club - 9); S.liens.agent = clamp(S.liens.agent + 5);
          return `« Il négocie, le petit. » Tout le monde a ri, sauf ${c.a.nom}.`; } },
    ] },
  /* ---------------- joueur·euse : la cantine ---------------- */
  { id:'cantine', mode:'joueur', bloc:'fixe', ico:'🍽️', lieu:"Premier jour, la cantine",
    ctx: () => {
      const po = S.moi.poste, l = S.concurrents.slice().sort((a, b) => b.niv - a.niv);
      const t = l[0], d = l[1] || S.equipe.filter(j => j.poste === po).sort((a, b) => b.niv - a.niv)[0];
      const autres = S.equipe.filter(j => j !== d);
      const c = autres.filter(j => j.age >= 27).sort((a, b) => b.niv - a.niv).slice(0, 3);
      const j = autres.filter(x => !c.includes(x)).sort((a, b) => a.age - b.age).slice(0, 3);
      return { t:t.nom, ta:t.age, d:d.nom, da:d.age, c:c.map(x => x.nom), j:j.map(x => ({ n:x.nom, a:x.age })), po };
    },
    titre: () => "À quelle table tu t'assois",
    texte: c => `Vingt-cinq personnes, quatre tables, et ton plateau dans les mains. Personne ne te fait signe, mais tout le monde regarde où tu vas.`,
    opts: c => [
      { id:'titulaire', ico:'👑', l:`En face ${dDe(c.t)}`, sub:`${c.ta} ans, titulaire à ton poste. Il mange seul.`,
        dit:[{ c:'foot', t:"🎯 il t'apprend le poste" }, { c:'risk', t:`😠 ${c.d} te voit comme son protégé` }],
        fait: () => { bougerAxe('spec', 3); S.liens.coach = clamp(S.liens.coach + 3); dForme(c.d, 2); bougerLigne(LIGNE_DU_POSTE[c.po], -5);
          return `Il a mangé la moitié de son assiette avant de parler. « Demain, tu te mets derrière moi, et tu regardes mes pieds. »`; } },
      { id:'doublure', ico:'🪑', l:`À côté ${dDe(c.d)}`, sub:`${c.da} ans. Il attend sa place depuis deux ans.`,
        dit:[{ c:'foot', t:"🎽 il sait ce que le coach regarde" }, { c:'risk', t:"⏳ un ami, jusqu'au jour où tu lui passes devant" }],
        fait: () => { S.liens.coach = clamp(S.liens.coach + 8); bougerLigne(LIGNE_DU_POSTE[c.po], 4); S.debut.allie = c.d;
          return `« Ici, on ne joue pas mieux que les autres. On joue comme il aime. » Et il t'a expliqué comment il aime.`; } },
      { id:'cadres', ico:'🧱', l:"À la table des cadres", sub:`${c.c.join(', ')}. Il restait une chaise.`,
        dit:[{ c:'foot', t:"✊ le vestiaire t'adopte" }, { c:'risk', t:`🙄 ${c.j.length ? c.j[0].n : 'les jeunes'} et les jeunes trouvent que tu te la racontes` }],
        fait: () => { bougerVestiaire(5); c.j.forEach(x => dForme(x.n, -1)); coutMental(1.5, "les jeunes qui se taisent quand tu passes");
          return `Le silence a duré trois secondes. Puis ${c.c[0]} t'a passé le sel. De l'autre côté de la salle, les jeunes ont arrêté de rire.`; } },
      { id:'jeunes', ico:'🎧', l:"Avec ceux de ton âge", sub:`${c.j.map(x => `${x.n}, ${x.a} ans`).join(', ')}.`,
        dit:[{ c:'vie', t:"🧠 des amis, et la tête légère" }, { c:'risk', t:"🧊 pour les anciens, tu n'existes pas encore" }],
        fait: () => { bougerAxe('ment', 3); bougerProches(4); bougerVestiaire(-3.5);
          return `Vous avez parlé de tout sauf de football. En partant, ${c.c[0] || 'un ancien'} t'a appelé par le prénom d'un autre.`; } },
    ] },

  /* ---------------- entraîneur·euse : ce que tu trouves en arrivant ---------------- */
  { id:'partir', mode:'coach', bloc:'avant', ico:'🧳', lieu:"Ton premier matin",
    ctx: () => { const j = dMeilleur(); return { nom:j.nom, poste:j.poste, age:j.age, prix: Math.round(cPrixVente(j) * 1.25 * 1000) / 1000 }; },
    titre: c => `${c.nom} veut partir`,
    texte: c => `C'est le meilleur joueur du club, ${c.age} ans, ${D_UN[c.poste]}. Il t'attendait devant ta porte avant tout le monde. « Je n'ai rien contre vous. Mais on m'avait promis que je partirais cet été. »`,
    opts: c => [
      { id:'vendre', ico:'💶', l:"Le laisser partir", sub:`Un club propose ${sous(c.prix)}.`,
        dit:[{ c:'foot', t:"💶 de quoi recruter tout de suite" }, { c:'risk', t:"📣 ta première décision, c'est de vendre le meilleur" }],
        fait: () => { const net = dVendre(c.nom, c.prix, 1); S.liens.president = clamp(S.liens.president + 3);
          return `Il t'a serré la main très fort. ${sous(net)} entrent dans ton budget, et il te faut un ${D_UN[c.poste]}.`; } },
      { id:'bloquer', ico:'🔒', l:"Il reste, un point c'est tout", sub:"Son contrat court encore un an.",
        dit:[{ c:'foot', t:"💪 tu gardes ton meilleur joueur" }, { c:'risk', t:"💔 il boudera, et partira libre en juin" }],
        fait: () => { const j = cJoueur(c.nom); if (j){ j.frustre = 10; j.rancune = Math.max(j.rancune || 0, 2); cLibreEnJuin(j); } cBougerLigne(LIGNE_DU_POSTE[c.poste], -2);
          return "Il a hoché la tête, lentement. À l'entraînement, il a fait exactement ce qu'on lui demandait. Rien de plus."; } },
      { id:'promettre', ico:'🤝', l:"« Encore une saison, et je t'ouvre la porte »", sub:"Il veut l'entendre devant témoin.",
        dit:[{ c:'foot', t:"💪 une saison entière avec lui, à fond" }, { c:'risk', t:"🗝️ en juin, il faudra le laisser partir" }],
        fait: () => { const j = cJoueur(c.nom); if (j) bougerForme(j, 1.5); S.debut.depart = { nom:c.nom, an:S.annee + 1, club:S.club.nom };
          return "Il a répété ta phrase mot pour mot, pour être sûr. Tout le vestiaire l'a sue avant midi."; } },
      { id:'augmenter', ico:'📈', l:"Le payer pour qu'il reste", sub:"Moitié plus, et on n'en parle plus.",
        dit:[{ c:'foot', t:"💪 il reste, et il est content" }, { c:'risk', t:"✊ les autres apprendront le chiffre" }, { c:'risk', t:"🏦 moins de place pour recruter" }],
        fait: () => { const j = cJoueur(c.nom); if (j){ j.salV = ct3(cSalDe(j) * 1.5); j.fidele = S.annee; bougerForme(j, 1); } cBougerVestiaire(-3.5); S.liens.direction = clamp(S.liens.direction - 7);
          return "Il a signé le soir même. Le lendemain, deux joueurs ont demandé à te voir. Pour la même raison."; } },
    ] },
  { id:'argent', mode:'coach', bloc:'avant', ico:'💼', lieu:"La salle du recrutement",
    ctx: () => dTroisJoueurs(),
    titre: () => "De l'argent pour un seul",
    texte: c => `Le président a ouvert une enveloppe à part : ${sous(c.env)}, une seule fois. Trois fiches sur la table, trois joueurs au même prix. « Un seul. Et vous assumez. »`,
    opts: c => [
      { id:'A', ico:'🎯', l:`${c.A.nom}, attaquant, ${c.A.age} ans`, sub:"Il marque partout où il passe. Dans deux ans, il ne vaudra plus rien.",
        dit:[{ c:'foot', t:"⚽ des buts dès cette saison" }, { c:'risk', t:"⌛ rien à revendre" }], fait: () => dAcheter(c.A) },
      { id:'M', ico:'🧭', l:`${c.M.nom}, milieu, ${c.M.age} ans`, sub:"Correct, sérieux, et il lui reste de la marge.",
        dit:[{ c:'foot', t:"📈 utile tout de suite, meilleur demain" }, { c:'risk', t:"🤏 il ne change pas une saison à lui seul" }], fait: () => dAcheter(c.M) },
      { id:'D', ico:'🌱', l:`${c.D.nom}, défenseur, ${c.D.age} ans`, sub:"Il n'est pas prêt. Tout le monde dit qu'il le sera.",
        dit:[{ c:'foot', t:"💎 il peut valoir dix fois ça" }, { c:'risk', t:"📣 cette saison, il ne te sert à rien" }],
        fait: () => { S.liens.supporters = clamp(S.liens.supporters - 4); return dAcheter(c.D); } },
      { id:'garder', ico:'🔐', l:"Personne. On garde l'argent", sub: c.hiver ? "En janvier, tu sauras ce qui manque." : "L'été prochain, tu sauras ce qui manque.",
        dit:[{ c:'foot', t:`💶 ${sous(c.env * 1.1)} ${c.hiver ? 'en janvier' : "l'été prochain"}` }, { c:'risk', t:"📣 le club n'a rien fait de l'été, et ça se dit" }],
        fait: () => { S.debut.cagnotte = { v: c.env * 1.1, hiver: c.hiver, an: S.annee, club: S.club.nom }; S.liens.president = clamp(S.liens.president + 4); S.liens.supporters = clamp(S.liens.supporters - 9); S.liens.presse = clamp(S.liens.presse - 4);
          return "Le président a refermé l'enveloppe et l'a rangée dans son coffre. « Vous êtes le premier à me dire non. »"; } },
    ] },
  { id:'dehors', mode:'coach', bloc:'avant', ico:'🚪', lieu:"Trois jours avant la fermeture",
    ctx: () => {
      const l = S.equipe.filter(j => j.poste !== 'G' && S.equipe.filter(x => x.poste === j.poste).length > FORMATION[j.poste]);
      const v = l.slice().sort((a, b) => b.age - a.age).slice(0, 4).sort((a, b) => b.niv - a.niv)[0];
      const g = l.filter(j => j !== v).sort((a, b) => a.age - b.age).slice(0, 4).sort((a, b) => (b.pot || b.niv) - (a.pot || a.niv))[0];
      const t = l.filter(j => j !== v && j !== g).sort((a, b) => cPrixVente(b) - cPrixVente(a))[0];
      const f = j => ({ nom:j.nom, poste:j.poste, age:j.age, prix: Math.round(cPrixVente(j) * 1.1 * 1000) / 1000 });
      return { v:f(v), t:f(t), g:f(g) };
    },
    titre: () => "Il en faut un dehors",
    texte: c => "Les comptes ne passent pas. Le directeur financier a posé trois offres devant toi, et il n'a pas levé les yeux. « Un des trois, avant vendredi. La moitié de l'argent est pour vous. L'autre bouche le trou. »",
    opts: c => [
      { id:'v', ico:'📣', l:`${c.v.nom}, ${c.v.age} ans`, sub:`${dCap(D_UN[c.v.poste])}. ${sous(c.v.prix)}. Son nom est chanté à chaque match.`,
        dit:[{ c:'foot', t:"💪 l'équipe perd le moins" }, { c:'risk', t:"📣 le stade ne te le pardonnera pas de sitôt" }],
        fait: () => { const net = dVendre(c.v.nom, c.v.prix, .5); S.liens.supporters = clamp(S.liens.supporters - 14);
          return `Il a vidé son casier devant tout le monde. Dehors, il y avait déjà une banderole. ${sous(net)} pour toi.`; } },
      { id:'t', ico:'💶', l:`${c.t.nom}, ${c.t.age} ans`, sub:`${dCap(D_UN[c.t.poste])}. ${sous(c.t.prix)}. Celui qui rapporte le plus.`,
        dit:[{ c:'foot', t:"💶 de quoi le remplacer, ou presque" }, { c:'risk', t:"🕳️ un trou dans ton onze à trois jours de la fin" }],
        fait: () => { const net = dVendre(c.t.nom, c.t.prix, .5);
          return `Son agent avait déjà la valise faite. ${sous(net)} pour toi, et trois jours pour trouver un ${D_UN[c.t.poste]}.`; } },
      { id:'g', ico:'🌱', l:`${c.g.nom}, ${c.g.age} ans`, sub:`${dCap(D_UN[c.g.poste])}. ${sous(c.g.prix)}. Tout le monde le veut.`,
        dit:[{ c:'foot', t:"💪 ton équipe d'aujourd'hui reste entière" }, { c:'risk', t:"👀 il part chez un adversaire, et il va grandir" }],
        fait: () => { const net = dVendre(c.g.nom, c.g.prix, .5, true); S.liens.presse = clamp(S.liens.presse - 4);
          return `Il a demandé si c'était à cause de lui. ${sous(net)} pour toi. Tu le recroiseras cette saison, de l'autre côté.`; } },
      { id:'non', ico:'🛑', l:"« Aucun. Trouvez ailleurs »", sub:"Il a enfin levé les yeux.",
        dit:[{ c:'foot', t:"✊ le vestiaire sait que tu as dit non" }, { c:'risk', t:"🏛️ le président commence l'année contre toi" }, { c:'risk', t:"💶 presque plus rien pour recruter" }],
        fait: () => { S.liens.president = clamp(S.liens.president - 9); S.liens.direction = clamp(S.liens.direction - 10); cBougerVestiaire(5);
          if (S.marche){ S.marche.budget = Math.round(S.marche.budget * .3 * 1000) / 1000; S.marche.budget0 = S.marche.budget; }
          return "Il a repris ses trois feuilles, une par une. « Alors ce sera sur votre budget. » Le soir, tout le vestiaire était au courant."; } },
    ] },
  { id:'ancien', mode:'coach', bloc:'avant', ico:'📞', lieu:"Ton téléphone, 23 h",
    ctx: () => {
      const po = ['D', 'M', 'A'].map(p => { const l = S.equipe.filter(j => j.poste === p).sort((a, b) => b.niv - a.niv).slice(0, FORMATION[p]);
        return l.filter(j => j.age <= 27).sort((a, b) => a.niv - b.niv)[0] || l[l.length - 1]; }).sort((a, b) => a.age - b.age)[0];
      const pris = nomsPris(), prenoms = G_PRENOMS.filter(x => /^[A-Z]/.test(x)); let prenom, n, k = 0;
      do { prenom = pick(prenoms); n = pick(NOMS_ADV); } while (k++ < 200 && pris.has(`${prenom[0]}. ${n}`));
      return { prenom, nom:`${prenom[0]}. ${n}`, poste:po.poste, age:ri(31, 33), niv: Math.round(po.niv + ri(0, 2)), contre:po.nom, ca:po.age };
    },
    titre: c => `${c.nom} est libre`,
    texte: c => `Il a joué pour toi il y a dix ans, quand tu entraînais des jeunes sur un terrain en pente. ${c.age} ans, ${D_UN[c.poste]}, plus de contrat. « Coach, je viens demain si vous voulez. » À ce poste, le club a ${c.contre}, ${c.ca} ans, à peu près le même niveau.`,
    opts: c => [
      { id:'titulaire', ico:'👕', l:"Le faire venir, comme titulaire", sub:"Il sait déjà ce que tu vas dire avant que tu le dises.",
        dit:[{ c:'foot', t:"🧠 un homme à toi dans le vestiaire" }, { c:'risk', t:`😠 ${c.contre} perd sa place avant d'avoir joué` }],
        fait: () => { dEngager(c); const x = cJoueur(c.contre); if (x) x.rancune = Math.min(6, (x.rancune || 0) + 2); cBougerVestiaire(1.5);
          return `${cPromettre(c.nom, c.contre) || ''} « Les copains du coach d'abord », a dit quelqu'un sous la douche.`; } },
      { id:'banc', ico:'🪑', l:"Le faire venir, mais sur le banc", sub:"Il a laissé un blanc au téléphone.",
        dit:[{ c:'foot', t:`✊ ${c.contre} est rassuré, le groupe aussi` }, { c:'risk', t:"💔 il vient quand même, un peu moins fier" }],
        fait: () => { dEngager(c, -3); dForme(c.contre, 2); cBougerVestiaire(1);
          return "« D'accord, coach. » Il n'a plus dit « je viens demain ». Il est arrivé jeudi."; } },
      ...(cNivStaff('adjoint') >= 3 ? [] : [{ id:'adjoint', ico:'🧢', l:"Lui proposer de devenir ton adjoint", sub:"« Arrêter ? Maintenant ? »",
        dit:[{ c:'foot', t:"🧢 un vrai adjoint, tout de suite" }, { c:'risk', t:"💔 il avait encore deux ans dans les jambes" }, { c:'risk', t:"🏦 un salaire que la direction n'avait pas prévu" }],
        fait: () => { S.envBonus = Math.round(((S.envBonus || 0) + cSalStaff('adjoint', 3) - cSalStaff('adjoint')) * 100) / 100; cPoserNivStaff('adjoint', 3); S.liens.direction = clamp(S.liens.direction - 9);
          S.gens = S.gens || {}; S.gens.adjoint = { prenom:c.prenom, nom:`${c.prenom} ${c.nom.split(' ').slice(1).join(' ')}`, an:S.annee, lien:66, absent:0 };
          return "Il a rappelé à deux heures du matin. « Je vais le dire à ma femme. Après, je prends la route. »"; } }]),
      { id:'non', ico:'✋', l:"Lui dire non", sub:"Tu veux arriver ici sans passé.",
        dit:[{ c:'foot', t:"✊ personne n'a de passe-droit, et ça se sait" }, { c:'risk', t:"👀 il signera chez un adversaire, et il s'en souviendra" }],
        fait: () => { cBougerVestiaire(3); const e = dClubPour(c.poste, c.niv, true);
          if (e){ e.sq.push({ n:c.nom, p:c.poste, a:c.age, v:c.niv, t:c.niv }); e.force = forceEffectif(e.sq); }
          return `« Je comprends. » Il ne comprenait pas. Trois jours plus tard, il a signé ${e ? 'à ' + e.nom : "à l'étranger"}.`; } },
    ] },
  { id:'defendre', mode:'coach', bloc:'avant', ico:'🧱', lieu:"La salle vidéo",
    ctx: () => { const j = S.equipe.filter(x => x.poste === 'D').sort((a, b) => b.age - a.age)[0]; return { nom:j.nom, age:j.age, poste:'D' }; },
    titre: () => "Une équipe faite pour défendre",
    texte: c => `Tu as regardé dix de leurs matchs. L'an dernier, ils se sont sauvés à onze derrière le ballon, et ils savent faire ça. Mais le président veut du football, et le stade s'endort. ${c.nom}, ${c.age} ans, le plus vieux des défenseurs, est resté après la séance. « On change tout, ou on garde ce qui marche ? »`,
    opts: c => [
      { id:'garder', ico:'🧱', l:"Garder ce qui marche", sub:"On ne touche pas à une équipe qui sait souffrir.",
        dit:[{ c:'foot', t:"🛡️ une défense solide dès août" }, { c:'risk', t:"📣 le stade s'ennuie" }, { c:'risk', t:"🏛️ ce n'est pas ce qu'on t'a demandé" }],
        fait: () => { S.lignes.def = clamp(S.lignes.def + 18); S.lignes.att = clamp(S.lignes.att - 4); S.liens.supporters = clamp(S.liens.supporters - 12); S.liens.president = clamp(S.liens.president - 6);
          return `${c.nom} a souri. Le président, lui, a demandé s'il fallait prévoir des coussins.`; } },
      { id:'tout', ico:'🔥', l:"Tout changer, dès le premier jour", sub:"Tant pis pour août.",
        dit:[{ c:'foot', t:"🔥 le pressing presque en place" }, { c:'foot', t:"📣 le stade se réveille" }, { c:'risk', t:"🛡️ une défense perdue pendant des semaines" }],
        fait: () => { cPoserStrat('pressing', 58); S.lignes.def = clamp(S.lignes.def - 22); S.lignes.mil = clamp(S.lignes.mil - 8); S.liens.supporters = clamp(S.liens.supporters + 9); S.liens.president = clamp(S.liens.president + 4);
          return `Premier entraînement, vingt mètres plus haut. ${c.nom} a passé la matinée à courir derrière des gamins.`; } },
      { id:'peu', ico:'🪜', l:"Changer petit à petit", sub:"Un morceau par mois, en gardant le reste.",
        dit:[{ c:'foot', t:"🔥 le pressing à moitié en place" }, { c:'risk', t:"✊ avant l'hiver, personne ne sait vraiment comment on joue" }],
        fait: () => { cPoserStrat('pressing', 40); LIGNES.forEach(k => S.lignes[k] = clamp(S.lignes[k] - 6)); S.liens.supporters = clamp(S.liens.supporters + 2);
          return "La moitié du groupe a compris la moitié du plan. C'est à peu près ce que tu espérais."; } },
    ] },
  /* ---------------- entraîneur·euse : le brassard ---------------- */
  { id:'brassard', mode:'coach', bloc:'fixe', ico:'🎖️', lieu:"Le vestiaire, avant la photo",
    ctx: () => {
      const l = S.equipe.filter(j => j.poste !== 'G'), onze = l.slice().sort((a, b) => b.niv - a.niv).slice(0, 12);
      const v = onze.slice().sort((a, b) => b.age - a.age)[0], b = onze.filter(j => j !== v)[0];
      return { v:v.nom, va:v.age, b:b.nom, ba:b.age };
    },
    titre: () => "Le brassard",
    texte: c => `Il est posé sur la table du milieu. ${c.v}, ${c.va} ans, le porte depuis quatre saisons. ${c.b}, ${c.ba} ans, est le meilleur du groupe et il évite de le regarder. Vingt-deux personnes attendent que tu parles.`,
    opts: c => [
      { id:'v', ico:'🎖️', l:`${c.v} le garde`, sub:"On ne change pas un homme que les autres suivent.",
        dit:[{ c:'foot', t:"✊ rien ne bouge" }, { c:'risk', t:`😶 ${c.b} attendait un signe` }],
        fait: () => { dBrassard(c.v); cBougerVestiaire(3); dForme(c.b, -2);
          return `${c.v} l'a remis sans un mot. ${c.b} a lacé ses chaussures très longtemps.`; } },
      { id:'b', ico:'⭐', l:`${c.b}, à partir d'aujourd'hui`, sub:"C'est lui qui gagne les matchs.",
        dit:[{ c:'foot', t:`⭐ ${c.b} se sent important, et il reste` }, { c:'risk', t:`💔 ${c.v} le prend mal, les anciens aussi` }],
        fait: () => { dBrassard(c.b); const j = cJoueur(c.b), v = cJoueur(c.v); if (j){ bougerForme(j, 2.5); if (!j.partJuin) j.fidele = S.annee; }
          if (v){ bougerForme(v, -2); v.rancune = Math.min(6, (v.rancune || 0) + 1.5); } cBougerVestiaire(-3);
          return `${c.v} l'a posé dans la main ${dDe(c.b)}. Il n'a pas serré.`; } },
      { id:'vote', ico:'🗳️', l:"Ils votent, à bulletin secret", sub:"Vingt-deux papiers dans une casquette.",
        dit:[{ c:'foot', t:"✊ le vestiaire est à eux, et ils aiment ça" }, { c:'risk', t:"🤷 tu ne choisis pas, et le président se demande qui commande" }],
        fait: () => { const l = S.equipe.filter(j => j.poste !== 'G' && j.nom !== c.b).sort((a, b) => b.niv - a.niv).slice(0, 14);
          const e = Math.random() < .35 ? c.v : pick(l).nom; dBrassard(e); cBougerVestiaire(6); dForme(e, 1.5); S.liens.president = clamp(S.liens.president - 5);
          return e === c.v ? `Quatorze voix pour ${c.v}. Il a plié le papier et l'a gardé.` : `${e}, d'une voix. Personne ne l'avait vu venir, lui non plus.`; } },
      { id:'attendre', ico:'👁️', l:"Attendre un mois", sub:"Le brassard retourne dans l'armoire.",
        dit:[{ c:'foot', t:"👁️ dans un mois, tu sauras qui ils écoutent vraiment" }, { c:'risk', t:"🗣️ d'ici là, ça parle dans ton dos" }],
        fait: () => { S.debut.attend = { v:c.v, b:c.b, club:S.club.nom }; cBougerVestiaire(-4);
          return "Personne n'a rien dit. Puis tout le monde a parlé en même temps, dès que la porte s'est refermée."; } },
    ] },
];
const dScene = id => D_SCENES.find(x => x.id === id);

/* ---------- les petites mains des scènes ---------- */
function dSalaire(f){ poserSalaire(S.salaire * f); S.vie.salaire0 = S.salaire; }
function dForme(nom, v){ const j = (S.equipe || []).concat(S.concurrents || []).find(x => x.nom === nom); if (j) j.forme = clamp((j.forme || 0) + v, -5, 5); }
/* Le poste où le club est le plus court, parmi ceux qui touchent le tien. */
function dPosteOffert(){
  const val = p => { const l = groupe().filter(x => x.poste === p).sort((a, b) => b.niv - a.niv).slice(0, FORMATION[p]); return l.reduce((a, x) => a + x.niv, 0) / (l.length || 1); };
  return VOISIN_POSTE[S.moi.poste].slice().sort((a, b) => val(a) - val(b))[0];
}
/* « Il lui manque un milieu » doit être vrai : la dernière place du onze à ce poste est
   libre, tenue par quelqu'un qui ne vaut pas mieux que toi. */
function dFaireLeTrou(p){
  const l = S.equipe.filter(j => j.poste === p).sort((a, b) => b.niv - a.niv), toi = Math.round(valeurAuPoste());
  l.slice(FORMATION[p] - 1).forEach(j => { const v = Math.max(38, toi - ri(1, 5)); if (j.niv > v){ j.niv = v; j.pot = potDe(v, j.age); } });
  syncClubSq();
}
const dMeilleur = () => S.equipe.filter(j => j.poste !== 'G' && S.equipe.filter(x => x.poste === j.poste).length > FORMATION[j.poste]).sort((a, b) => b.niv - a.niv)[0];
function dClubPour(poste, niv, ici){
  const l = (ici ? S.ligue.equipes : toutesLesEquipes()).filter(e => e.nom !== S.club.nom), rang = e => (e.sq.filter(y => y.p === poste).sort((a, b) => b.v - a.v)[FORMATION[poste] - 1] || { v:99 }).v;
  const ok = l.filter(e => niv > rang(e));
  return ok.length ? pick(ok) : ici ? l.sort((a, b) => a.force - b.force)[0] : null;
}
/* Une vente de la scène passe par la même porte que toutes les autres. `part` : ce qui
   revient à ton budget ; `ici` : il reste dans ton championnat. */
function dVendre(nom, prix, part, ici){
  const j = cJoueur(nom), m = S.marche; if (!j || !m) return 0;
  const avant = m.budget, e = dClubPour(j.poste, j.niv, ici);
  cDemandeVendre({ nom, poste:j.poste, age:j.age, niv:j.niv, tit: cMonOnze(j.poste) <= j.niv, vers: e ? e.nom : null, prix });
  m.dit = null;
  const net = Math.round((m.budget - avant) * part * 1000) / 1000;
  m.budget = Math.round((avant + net) * 1000) / 1000;
  return net;
}
function dTroisJoueurs(){
  const pris = nomsPris(), v24 = Math.round(cMonOnze('M') + 3), env = Math.round(Math.max(cValeur(v24, 24), cBudget(false) * .6) * 1000) / 1000;
  const nivPour = (age, bas, haut) => { let b = bas, d = Infinity; for (let n = bas; n <= haut; n++){ const x = Math.abs(cValeur(n, age) - env); if (x < d){ d = x; b = n; } } return b; };
  const oA = Math.round(cMonOnze('A')), oD = Math.round(cMonOnze('D'));
  const A = { nom:nomAdverse(pris), poste:'A', age:31, niv: nivPour(31, oA + 5, oA + 10) }; A.pot = A.niv;
  const M = { nom:nomAdverse(pris), poste:'M', age:24, niv: nivPour(24, v24 - 1, v24 + 2) }; M.pot = Math.min(84, M.niv + ri(5, 8));
  const D = { nom:nomAdverse(pris), poste:'D', age:19, niv: nivPour(19, oD - 6, oD - 2) }; D.pot = Math.min(88, D.niv + ri(17, 22));
  return { env, A, M, D, hiver: !!eraHasWinterMercato(S.annee) };
}
/* Il entre dans le groupe ; le moins bon de son poste lui laisse sa place, et on le dit. */
function dEngager(x, forme){
  const l = S.equipe.filter(j => j.poste === x.poste).sort((a, b) => a.niv - b.niv);
  const sort = S.equipe.length >= 22 && l.length > FORMATION[x.poste] ? l[0] : null;
  if (sort){ const e = dClubPour(sort.poste, sort.niv, false); if (e){ e.sq.push({ n:sort.nom, p:sort.poste, a:sort.age, v:sort.niv, t:sort.pot || potDe(sort.niv, sort.age) }); e.force = forceEffectif(e.sq); }
    S.equipe.splice(S.equipe.indexOf(sort), 1); }
  S.equipe.push({ nom:x.nom, poste:x.poste, age:x.age, niv:x.niv, pot:x.pot || x.niv, forme:forme || 0, blesse:0, susp:0, prog:0, note:null, recrue:true, paye:x.prix, arr:S.annee, tc:0 });
  cSyncEffectif();
  jrn('mercato', `${x.nom} signe, avant même l'ouverture du mercato${sort ? `. ${sort.nom} lui laisse sa place dans le groupe` : ''}.`);
  return sort ? sort.nom : null;
}
function dAcheter(x){
  const s = dEngager(x); cBougerLigne(LIGNE_DU_POSTE[x.poste], -1.5);
  return `${x.nom} a signé dans l'heure, avec le stylo du président.${s ? ` ${s} lui laisse sa place dans le groupe.` : ''}`;
}
function dBrassard(nom){ S.capitaine = nom; }
/* Le capitaine, s'il est toujours là. */
function dCapitaine(){ return S.capitaine && (S.equipe || []).some(j => j.nom === S.capitaine) ? S.capitaine : null; }

/* ================== LE DÉROULÉ ================== */
function dVues(){ try { return JSON.parse(localStorage.getItem('ac2-debuts') || '{}') || {}; } catch(e){ return {}; } }
/* `apres` : l'écran qui suit la dernière scène. */
function lancerDebut(apres){
  const m = S.mode, vues = dVues(), l = vues[m] || [];
  const dispo = D_SCENES.filter(x => x.mode === m && x.bloc === 'avant' && (!x.possible || x.possible()));
  const frais = dispo.filter(x => !l.includes(x.id));
  const s = pick(frais.length ? frais : dispo);
  try { localStorage.setItem('ac2-debuts', JSON.stringify({ ...vues, [m]: [s.id, ...l.filter(x => x !== s.id)].slice(0, D_MEMOIRE[m]) })); } catch(e){}
  S.debut = { file:[s.id, D_SCENES.find(x => x.mode === m && x.bloc === 'fixe').id], an:S.annee, choix:[], apres, retour: S.annee + ri(4, 7), club:S.club.nom };
  ouvrirScene();
}
function ouvrirScene(){
  const d = S.debut, s = dScene(d.file.shift());
  if (!s) return finirDebut();
  d.vue = { id:s.id, ctx:s.ctx(), fait:null };
  S.ecran = 'debut'; sauver(); rendre();
}
function choisirDebut(i){
  const v = S.debut && S.debut.vue; if (!v || v.fait) return;
  const s = dScene(v.id), o = s.opts(v.ctx)[i]; if (!o) return;
  const titre = s.titre(v.ctx);
  /* La personne qui reviendra vient de la scène tirée au sort, pas de la dernière. */
  if (s.bloc === 'avant') S.debut.pers = dQui(s.id, o.id, v.ctx);
  const suite = o.fait();
  v.fait = { l:o.l, suite };
  S.debut.choix.push({ s:s.id, o:o.id, t:titre, l:o.l });
  jrn('debut', `${titre} — ${o.l.replace(/^«\s*|\s*»$/g, '')}.`);
  sauver(); rendre();
}
function suiteDebut(){ if (S.debut && S.debut.vue && S.debut.vue.fait) ouvrirScene(); }
function sauterDebut(){ S.debut.file = []; finirDebut(); }
function finirDebut(){
  const d = S.debut; d.vue = null; d.file = [];
  /* Le groupe a pu bouger : la table du mercato se compose sur l'effectif d'aujourd'hui. */
  if (S.mode === 'coach' && S.marche && d.choix.length) S.marche.deck = cCibles(S.marche.budget, false);
  S.ecran = d.apres || (S.mode === 'coach' ? 'cmercato' : 'semaine');
  sauver(); rendre();
}
function ecranDebut(){
  const v = S.debut.vue, s = dScene(v.id), c = v.ctx, reste = S.debut.file.length;
  return `<div class="card no-sticky scene s-${s.id}">
    <div class="step dstep"><span>${S.annee} · ${esc(S.club.nom)}</span><button class="rap" onclick="ouvrirRapport()" title="Signaler un problème">⚠</button></div>
    <div class="lieu"><span>${s.ico}</span>${esc(s.lieu)}</div>
    <h2>${esc(s.titre(c))}</h2>
    ${v.fait ? `<p class="dchoix">${esc(v.fait.l)}</p>
      <p class="narr">${esc(v.fait.suite)}</p>
      <div class="btn-row"><button class="btn" onclick="suiteDebut()">${reste ? 'Continuer' : S.mode === 'coach' ? 'Ouvrir le mercato' : 'Commencer la saison'}</button></div>`
    : `<p class="narr">${esc(s.texte(c))}</p>
      ${s.opts(c).map((o, i) => optHTML(o.ico, o.l, o.sub, o.dit, `choisirDebut(${i})`)).join('')}
      <div class="btn-row"><button class="btn ghost" onclick="sauterDebut()">⏩ Départ rapide</button></div>`}
  </div>`;
}

/* ================== CE QUI EN DÉCOULE ================== */
/* Chaque semaine : le genou qu'on a caché, l'allié qu'on dépasse. */
function debutSemaine(){
  const d = S.debut; if (!d) return;
  const dire = t => { S.gensMot = (S.gensMot || []).concat(t); jrn('vie', t); };
  if (S.mode === 'coach') return;
  if (d.genouJ && S.annee === d.an && S.journee + 1 >= d.genouJ){
    d.genouJ = 0; d.lache = true;
    S.etats.blessure = Math.max(S.etats.blessure, ri(5, 8)); S.liens.club = clamp(S.liens.club - 14); S.liens.coach = clamp(S.liens.coach - 7);
    coutMental(2.5, "ce genou que tu avais caché");
    dire(`Le genou a lâché sur un appui. À l'infirmerie, ils ont ressorti ta visite médicale, et ils ont compris. ${S.etats.blessure} journées sans jouer.`);
  }
  if (d.allie && S.annee <= d.an + 2){
    const r = S.concurrents.concat(S.equipe).find(x => x.nom === d.allie && (x.poste || S.moi.poste) === S.moi.poste);
    if (!r || S.club.nom !== d.club) d.allie = null;
    else if (S.journee >= 5 && r.blesse <= 0 && S.etats.blessure <= 0 && valeurAuPoste() > r.niv + (r.forme || 0) + .5){
      bougerLigne(LIGNE_DU_POSTE[S.moi.poste], -6); dForme(r.nom, 2); d.allie = null;
      dire(`Tu es passé devant ${r.nom}. À la cantine, il a changé de table.`);
    }
  }
}
/* En août : le poste qu'on t'avait promis de te rendre. */
function debutEte(){
  const d = S.debut; if (!d || S.mode === 'coach') return;
  d.court = false;
  const u = d.unAn; if (!u) return;
  d.unAn = null;
  if (S.club.nom !== u.club || S.moi.poste === u.o) return;
  const bon = ((d.note1 || 5.65) >= 6), tient = Math.random() < (bon ? .4 : .85);
  let t;
  if (tient){
    changerPoste(u.o);
    S.moi.socle.spec = Math.max(S.moi.socle.spec, u.socle); S.moi.base.spec = Math.max(S.moi.base.spec, u.spec - 1);
    t = `Le coach a tenu parole : tu redeviens ${D_UN[u.o]}.`;
  } else {
    coutMental(2, "la parole du coach"); S.liens.coach = clamp(S.liens.coach + 6);
    t = `« Tu as vu ta saison ? Je ne te remets pas à ton ancien poste. » Le coach avait promis. Tu restes ${D_UN[S.moi.poste]}.`;
  }
  S.gensMot = (S.gensMot || []).concat(t); jrn('poste', t);
}
/* Un an pour convaincre : en juin, on regarde. */
function debutDehors(){
  const d = S.debut; if (!d) return false;
  if (S.stats) d.note1 = moyenneNotes();
  if (!d.court) return false;
  /* Un an pour convaincre : avoir joué correctement, ou peu mais très bien, ou s'être fait
     aimer. Mesuré : le club te laisse partir environ trois fois sur dix. */
  const n = S.stats.matchs, k = moyenneNotes();
  return !((n >= 14 && k >= 4.85) || (n >= 8 && k >= 5.75) || S.liens.club >= 62);
}
const debutProtege = () => !!(S.debut && S.debut.long && S.annee < S.debut.long && S.club.nom === S.debut.club);
/* Ce que ton premier contrat fait au salaire que ton club te propose pour rester. */
function debutSalaire(v){
  const d = S.debut; if (!d || S.club.nom !== d.club) return v;
  if (debutProtege()) return S.salaire;
  return d.court ? v * 1.3 : v;
}
/* Le départ promis : un club arrive vraiment pour lui, l'été d'après. */
function debutDemande(l){
  const d = S.debut, p = d && d.depart; if (!p || S.annee < p.an) return l;
  d.depart = null;
  const j = cJoueur(p.nom); if (!j || S.club.nom !== p.club) return l;
  const e = dClubPour(j.poste, j.niv, false);
  return [{ nom:j.nom, poste:j.poste, age:j.age, niv:j.niv, tit:true, vers: e ? e.nom : null, veut:true, promis:true,
    prix: Math.round(cPrixVente(j) * rnd(1.15, 1.35) * 1000) / 1000 }].concat(l.filter(x => x.nom !== j.nom));
}
function debutPromesseTrahie(dem){
  const j = cJoueur(dem.nom);
  const mot = j ? cPartEnJuin(j) : 'Il partira en juin';
  if (j){ j.frustre = 16; j.rancune = 3; bougerForme(j, -3); }
  cBougerCredit(-24); cBougerVestiaire(-4); if (S.debut) S.debut.trahi = true;
  return `Tu avais promis à ${dem.nom} de le laisser partir. ${mot}, et tout le vestiaire sait ce que vaut ta parole.`;
}
/* L'enveloppe qu'on a gardée au coffre. */
function debutCagnotte(hiver){
  const k = S.debut && S.debut.cagnotte; if (!k || S.club.nom !== k.club) return 0;
  if (k.hiver ? !hiver : S.annee <= k.an) return 0;
  S.debut.cagnotte = null;
  jrn('mercato', `Le président a rouvert son coffre : ${sous(k.v)} pour ce mercato.`);
  return k.v;
}

/* ================== QUELQU'UN REVIENT ================== */
/* Qui reviendra, et ce qui s'est passé entre vous. */
function dQui(s, o, c){
  if (S.mode === 'joueur') return { s, o, nom: (c.a || {}).nom, prenom: (c.a || {}).prenom, g: c.g && c.g.nom, de:c.o, vers:c.n };
  const de = x => { const j = cJoueur(x.nom) || x; return { nom:x.nom, poste:x.poste || j.poste, age0:x.age || j.age, niv0: Math.round(j.niv || x.niv), pot0: j.pot || x.pot || x.niv }; };
  const p = s === 'argent' ? de(o === 'garder' ? c.D : c[o]) : s === 'dehors' ? de(o === 'non' ? c.g : c[o]) : de(c);
  return { s, o, an:S.annee, ...p };
}
const dRevient = () => !!(S.debut && S.debut.pers && !S.debut.revenu && S.annee >= S.debut.retour && S.journee >= 5 && S.journee <= 29);
const dPrio = () => S.journee >= 14;
/* Ce qu'une option peut faire de plus que les portes communes. Rend la phrase d'après. */
function debutAppliquer(o){
  const d = S.debut || {}; let t = o.mot || '';
  if (o.revenu) { d.revenu = S.annee; d.revenuTxt = o.revenu; }
  if (o.paie){ const v = Math.min(Math.max(0, S.argent || 0), S.salaire * o.paie); S.argent = Math.round((S.argent - v) * 1000) / 1000; if (v > 0) t += ` Ça t'a coûté ${sous(v)}.`; }
  if (o.bonus) S.bonusOffres = (S.bonusOffres || 0) + o.bonus;
  if (o.posteVers){ changerPoste(o.posteVers); remplacerGestes(S); }
  if (o.cap){ dBrassard(o.cap); dForme(o.cap, 2); d.attend = null; }
  if (o.fache) dForme(o.fache, -2);
  if (o.fidele){ const j = cJoueur(o.fidele); if (j){ delete j.partJuin; j.fidele = S.annee; bougerForme(j, 2.5); } }
  if (o.part){ const j = cJoueur(o.part); if (j){ j.partJuin = S.annee; bougerForme(j, -2); } }
  if (o.dossier){ S.dossierDS = o.dossier; t += ` Il sera sur la table ${cMotFenetre()}.`; }
  if (o.credit) cBougerCredit(o.credit);
  return t.trim();
}

/* ---------- joueur·euse ---------- */
const D_RETOURS = {
  agent: p => p.o === 'ami' ? { titre:`${p.prenom} a coupé le moteur`,
      texte:`Comme il y a longtemps, sur un parking. « Un club a appelé. Un grand. Ils voulaient parler à quelqu'un d'autre que moi. Je t'ai conduit à tous tes matchs, mais ça, je ne sais pas faire. »`,
      opts:[
        { l:"« Tu restes mon agent »", liens:{ proches:9, agent:-6 }, debut:{ mot:`${p.nom} a remis le contact. Il n'a rien dit jusqu'au premier feu.`, revenu:`${p.nom} est resté ton agent, malgré les grands clubs.` },
          dit:[{ c:'vie', t:"🏡 quelqu'un qui ne te lâchera jamais" }, { c:'risk', t:"📞 les plus grands ne rappelleront pas" }] },
        { l:"Payer un vrai agent, et le garder à côté", liens:{ agent:9, proches:-2 }, debut:{ paie:.35, mot:"Il a gardé les clés du minibus. L'autre a pris les dossiers.", revenu:`${p.nom} est resté à côté de toi, sans les dossiers.` },
          dit:[{ c:'foot', t:"📞 les clubs appellent" }, { c:'risk', t:"💶 un tiers de ton salaire annuel" }] },
        { l:"Le laisser partir, en lui disant merci", liens:{ agent:16, proches:-12 }, ment:-1.5, coup:`le minibus ${dDe(p.prenom)}`, debut:{ mot:"Il t'a dit que tu avais bien grandi. Tu n'as pas su quoi répondre.", revenu:`Tu as remplacé ${p.nom}, celui qui te conduisait depuis tes huit ans.` },
          dit:[{ c:'foot', t:"📞 un agent que tout le monde connaît" }, { c:'risk', t:`💔 ${p.prenom} rentre seul` }] }] }
    : p.o === 'grand' ? { titre:`${p.prenom}, qui te conduisait`,
      texte:`Tu n'avais plus entendu ${p.nom} depuis ta signature. « Le club du quartier ne peut plus payer l'essence. Quatorze gamins, un minibus. Je ne t'aurais pas appelé pour moi. »`,
      opts:[
        { l:"Payer un minibus neuf", liens:{ proches:9, supporters:4 }, debut:{ paie:.45, mot:"Ils ont écrit ton nom sur la portière. Tu leur avais demandé de ne pas le faire.", revenu:`Le minibus ${dDe(p.nom)} porte ton nom.` },
          dit:[{ c:'vie', t:"🚐 quatorze gamins continuent de jouer" }, { c:'risk', t:"💶 presque la moitié d'une année de salaire" }] },
        { l:"Y aller toi-même, un dimanche", liens:{ proches:7, coach:-3 }, fit:-7, axes:{ ment:1.5 }, debut:{ mot:"Tu as conduit à l'aller. Il a conduit au retour. Vous avez parlé des mêmes matchs.", revenu:`Tu as passé un dimanche dans le minibus ${dDe(p.nom)}.` },
          dit:[{ c:'vie', t:"🧠 ça te fait du bien, à toi aussi" }, { c:'risk', t:"🫁 un dimanche sans récupérer" }] },
        { l:"« Mon agent va s'en occuper »", liens:{ agent:4, proches:-9 }, debut:{ mot:"Il a dit merci deux fois. La deuxième, il avait déjà raccroché.", revenu:`Tu as renvoyé ${p.nom} vers ton agent.` },
          dit:[{ c:'foot', t:"🫁 rien ne change pour samedi" }, { c:'risk', t:"💔 il attendait que tu viennes" }] }] }
    : p.o === 'deux' ? { titre:"Ils ne se parlent plus",
      texte:`${p.nom} et ${p.g} ont chacun promis ta signature à un club différent. Les deux clubs ont appelé le même matin. « C'est lui ou moi », disent-ils, chacun de son côté.`,
      opts:[
        { l:`Garder ${p.nom}`, liens:{ proches:10, agent:-9 }, debut:{ mot:`${p.g} t'a envoyé sa dernière facture le jour même.`, revenu:`Entre les deux, tu as gardé ${p.nom}.` },
          dit:[{ c:'vie', t:"🏡 celui qui te connaît" }, { c:'risk', t:"📞 des portes qui se referment" }] },
        { l:`Garder ${p.g}`, liens:{ agent:12, proches:-11 }, debut:{ mot:`${p.nom} a dit qu'il s'y attendait depuis le premier jour.`, revenu:`Entre les deux, tu as gardé ${p.g}.` },
          dit:[{ c:'foot', t:"📞 celui qui connaît tout le monde" }, { c:'risk', t:"💔 le minibus, c'est fini" }] },
        { l:"Les enfermer dans une pièce", liens:{ agent:3, club:-6 }, fit:-4, debut:{ mot:"Trois heures. Ils sont ressortis sans se regarder, mais avec une seule feuille.", revenu:"Tu les as gardés tous les deux, et ça t'a coûté trois heures." },
          dit:[{ c:'foot', t:"🤝 tu gardes les deux" }, { c:'risk', t:"🏟️ ton club a appris que tu regardais ailleurs" }] }] }
    : { titre:`${p.g} n'a pas changé de numéro`,
      texte:`Tu avais signé sans agent, et il ne l'avait pas oublié. « J'ai deux clubs qui te cherchent, et ils ne savent pas à qui parler. Ça m'a fait de la peine. »`,
      opts:[
        { l:"Signer avec lui", liens:{ agent:18, proches:-3 }, debut:{ paie:.3, mot:"Il a sorti le même contrat que la première fois. Il avait gardé la feuille.", revenu:`Tu as fini par signer avec ${p.g}.` },
          dit:[{ c:'foot', t:"📞 les clubs savent où appeler" }, { c:'risk', t:"💶 un tiers de ton salaire annuel, d'entrée" }] },
        { l:"Pour cet été seulement", liens:{ agent:4 }, debut:{ bonus:2, paie:.12, mot:"« Un été. On verra si tu tiens. »", revenu:`Tu as pris ${p.g} pour un seul été.` },
          dit:[{ c:'foot', t:"📞 de meilleurs clubs en juin" }, { c:'risk', t:"💶 sa commission, et rien l'année d'après" }] },
        { l:"Continuer seul", liens:{ club:7, agent:-5 }, axes:{ ment:1.5 }, debut:{ mot:"« Tu es le seul à me l'avoir fait deux fois. » Il avait presque l'air content.", revenu:`Tu as dit non à ${p.g} une deuxième fois.` },
          dit:[{ c:'vie', t:"🏟️ ton club sait que tu n'as rien à cacher" }, { c:'risk', t:"📞 deux clubs qui ne te trouveront pas" }] }] },
  genou: p => { const doc = `le docteur ${String(p.nom).split(' ').slice(1).join(' ')}`; return p.o === 'dit' ? { titre:"Un gamin et son genou",
      texte:`${dCap(doc)} n'a pas oublié ta première visite. « J'ai un petit du centre qui boite et qui jure que non. Toi, tu m'avais tout dit en entrant. Tu lui parlerais ? »`,
      opts:[
        { l:"Aller le voir", fit:-5, liens:{ vestiaire:4, proches:2 }, axes:{ ment:1 }, debut:{ mot:"Il a nié pendant dix minutes. Puis il a relevé son survêtement.", revenu:"Tu as convaincu un gamin de dire la vérité sur son genou." },
          dit:[{ c:'vie', t:"✊ on saura ce que tu as fait" }, { c:'risk', t:"🫁 une soirée de repos en moins" }] },
        { l:"Le dire toi-même au club", liens:{ club:9, vestiaire:-5 }, debut:{ mot:"Il a perdu son contrat, et gardé son genou. Il ne te dit plus bonjour.", revenu:"Tu as dit au club ce qu'un gamin leur cachait." },
          dit:[{ c:'foot', t:"🏟️ le club t'en sera reconnaissant" }, { c:'risk', t:"✊ le vestiaire n'aime pas ça" }] },
        { l:"« Ce n'est pas à moi de le dire »", liens:{ vestiaire:2 }, ment:-2.5, coup:"ce gamin qui boite", debut:{ mot:"En décembre, son genou a lâché. Tu l'as appris par le journal.", revenu:"Un gamin boitait, et tu n'as rien dit." },
          dit:[{ c:'foot', t:"🫁 tu restes sur ton match" }, { c:'risk', t:"🧠 tu y penseras" }] }] }
    : p.o === 'cache' ? { titre:"Le même genou, le même matin",
      texte: S.debut.lache ? `Il est raide, comme la première fois. Cette fois, ${doc} n'a même pas demandé. Il a posé la radio contre la fenêtre. « On l'avait réparé vite. Il faudrait le réparer bien. »`
        : `Il est raide, comme la veille de ta signature. ${dCap(doc)} t'a regardé descendre l'escalier. « Ça fait combien d'années que tu le sais ? »`,
      opts:[
        { l:"L'opérer maintenant", forfait:7, corps:16, liens:{ coach:-4 }, debut:{ mot:"Sept journées sans jouer, et un genou neuf.", revenu:"Tu as fini par faire opérer ce genou." },
          dit:[{ c:'vie', t:"🩺 ton corps repart pour des années" }, { c:'risk', t:"🩼 sept journées, et ta place à reprendre" }] },
        { l:"Finir la saison, opérer jamais", corps:-13, liens:{ coach:6 }, debut:{ mot:"« C'est ton genou. » Il a rangé la radio dans une enveloppe à ton nom.", revenu:"Tu as joué toute ta carrière sur ce genou." },
          dit:[{ c:'foot', t:"👕 tu joues samedi" }, { c:'risk', t:"🩺 ton corps vieillit d'un coup" }] },
        { l:"Tout dire au coach, et jouer moins", corps:7, fit:8, liens:{ coach:-10, club:-3 }, debut:{ mot:"Il a noté quelque chose à côté de ton nom.", revenu:"Tu as dit au coach ce que tu cachais depuis tes dix-huit ans." },
          dit:[{ c:'vie', t:"🫁 tu souffles" }, { c:'risk', t:"🎽 le coach comptera moins sur toi" }] }] }
    : { titre:"Le docteur qui t'avait fait attendre",
      texte:`${dCap(doc)} part à la retraite. « Vous m'en vouliez, ces quatre semaines-là. Ce genou tient toujours, non ? Je peux le regarder une dernière fois. Venez deux jours, avant que je rende les clés. »`,
      opts:[
        { l:"Y aller deux jours", corps:11, fit:-3, liens:{ coach:-6 }, debut:{ mot:"Il a passé plus de temps à te raconter ses histoires qu'à te soigner. Ça t'a fait du bien quand même.", revenu:"Tu as offert à ton premier docteur sa dernière consultation." },
          dit:[{ c:'vie', t:"🩺 ton corps te dira merci" }, { c:'risk', t:"🎽 deux entraînements manqués" }] },
        { l:"Lui envoyer un jeune à ta place", liens:{ vestiaire:6, coach:1 }, corps:-2, debut:{ mot:"Le petit est revenu avec trois feuilles d'exercices et une admiration sans bornes.", revenu:"Tu as envoyé un jeune chez ton premier docteur." },
          dit:[{ c:'foot', t:"✊ le vestiaire le saura" }, { c:'risk', t:"🩺 ton genou, lui, n'a rien eu" }] },
        { l:"« Après la saison »", liens:{ coach:5 }, corps:-4, debut:{ mot:"Il n'y a pas eu d'après la saison. Il est parti en avril.", revenu:"Tu n'as jamais revu ton premier docteur." },
          dit:[{ c:'foot', t:"🎽 tu ne manques rien" }, { c:'risk', t:"💔 il n'attendra pas" }] }] }; },
  poste: p => { const v = S.moi.poste === p.de ? p.vers : p.de, retour = v === p.de; if (!VOISIN_POSTE[S.moi.poste].includes(v)) return null;
    return { titre: retour ? `« Tu étais ${D_UN[v]}, non ? »` : `« Le poste de ${D_UN[v]}, on en reparle ? »`,
      texte: !retour && p.o !== 'rester' ? `Tu y avais joué un an, à tes débuts, et le coach d'alors ne s'en est jamais remis. La question est revenue avec un autre. « J'ai besoin d'un ${D_UN[v]}. Tu sais faire, je l'ai lu. »`
        : retour ? `Tu avais changé de poste le premier jour, dans un bureau. Aujourd'hui, un autre coach a retrouvé une vieille fiche avec ton nom. « ${dCap(D_UN[v])}. C'est écrit là. Je n'ai plus personne. »`
        : `Tu avais dit non le premier jour, dans un bureau. Les années ont passé, et la question est revenue avec un autre coach. « J'ai besoin d'un ${D_UN[v]}. Tu as l'œil pour ça. On t'avait déjà proposé, non ? »`,
      opts:[
        { l: retour ? "Reprendre ton premier poste" : p.o === 'rester' ? `Devenir ${D_UN[v]}, cette fois` : `Redevenir ${D_UN[v]}`, liens:{ coach:13 }, debut:{ posteVers:v, mot: retour || p.o !== 'rester' ? "Tes pieds s'en souvenaient mieux que ta tête." : "Tu as repensé au garçon de dix-huit ans qui avait dit non.", revenu: retour ? `Tu as fini par redevenir ${D_UN[v]}.` : `Tu as fini par devenir ${D_UN[v]}.` },
          dit:[{ c:'foot', t:"👕 le coach compte sur toi" }, { c:'risk', t:"📉 des années d'habitudes à défaire" }] },
        { l:"Dépanner un mois, pas plus", liens:{ coach:6 }, fit:-9, axes:{ spec:-1.2 }, debut:{ mot:"Un mois à courir deux fois plus que les autres, le temps qu'il trouve quelqu'un.", revenu:`Tu as dépanné un mois comme ${D_UN[v]}, puis tu es revenu.` },
          dit:[{ c:'foot', t:"🎽 le coach s'en souviendra" }, { c:'risk', t:"🫁 tu y laisses des jambes" }] },
        { l:"« Mon poste, c'est celui-là »", liens:{ coach:-8 }, axes:{ ment:1, spec:1 }, rivalForme:1.5, debut:{ mot:"Il a refermé la fiche. Il a appelé un gamin à ta place.", revenu:`On te l'a proposé deux fois : tu es resté ${D_UN[S.moi.poste]}.` },
          dit:[{ c:'vie', t:"🎯 tu restes où tu es bon" }, { c:'risk', t:"🎽 le coach comptait dessus" }] }] }; },
  contrat: p => ({ titre:`${p.nom}, l'homme aux deux contrats`,
      texte:(p.o === 'long' ? "Il t'avait fait signer trois ans mal payés. « On t'avait eu, à l'époque. Je n'en suis pas fier. »" : p.o === 'court' ? "Tu avais choisi un an, et il avait parié contre toi. « J'avais tort. Ça m'a coûté ma place. »" : "Tu avais refusé ses deux feuilles. « Je raconte encore cette histoire. »")
        + ` Il est dans un petit club maintenant, avec un gamin de dix-sept ans et sa mère dans le couloir. « Il a les deux mêmes contrats devant lui. Il m'a demandé ce que tu ferais, toi. »`,
      opts:[
        { l:"« Qu'il prenne le long »", liens:{ proches:7, agent:-6 }, debut:{ mot:"Sa mère t'a envoyé un message, le soir. Trois mots, et une faute.", revenu:"Tu as conseillé à un gamin de signer trois ans." },
          dit:[{ c:'vie', t:"🏡 sa mère dormira" }, { c:'risk', t:"🤝 ton agent comptait sur ce petit" }] },
        { l:"« Qu'il parie sur lui »", liens:{ agent:7, proches:-6 }, axes:{ ment:1 }, debut:{ mot:"Le gamin a signé un an. Tu regardes ses résultats, depuis. Tu ne l'avais pas prévu.", revenu:"Tu as conseillé à un gamin de parier sur lui." },
          dit:[{ c:'foot', t:"🤝 ton agent le suivra" }, { c:'risk', t:"💔 si ça tourne mal, ce sera ton conseil" }] },
        { l:"« Passez-le-moi »", fit:-5, liens:{ supporters:4, vestiaire:2, coach:-3 }, debut:{ mot:"Deux heures au téléphone, la veille d'un match. Il voulait surtout savoir si on a peur.", revenu:"Tu as passé deux heures au téléphone avec un gamin qui allait signer." },
          dit:[{ c:'vie', t:"📣 il racontera ça toute sa vie" }, { c:'risk', t:"🫁 la veille d'un match" }] }] }),
};
ARRETS.push({ id:'dRevient', quand: () => dRevient() && !!dRetourJ(), prio: () => dRevient() && dPrio(),
  sujet: () => ({ nom:null, r: dRetourJ() }), titre: q => q.r.titre, texte: q => q.r.texte, options:[], opts: q => q.r.opts });
function dRetourJ(){ const p = S.debut.pers, f = D_RETOURS[p.s]; return S.moi.poste === 'G' && p.s === 'poste' ? null : f ? f(p) : null; }

/* ---------- entraîneur·euse : le joueur de la première semaine ---------- */
const D_PASSE = {
  partir: { vendre:["Tu l'avais vendu la semaine de ton arrivée.", 1], bloquer:["Tu l'avais empêché de partir, la semaine de ton arrivée.", 0],
    promettre:["Tu lui avais promis de le laisser partir au bout d'un an.", 1], augmenter:["Tu l'avais gardé en le payant plus que tous les autres.", 1] },
  argent: { A:["Tout l'argent de ton premier été était passé sur lui.", 1], M:["Tout l'argent de ton premier été était passé sur lui.", 1], D:["Tu avais tout misé sur lui, et il avait dix-neuf ans.", 1],
    garder:["C'était l'une des trois fiches de ton premier été. Tu avais gardé l'argent.", 0] },
  dehors: { v:["Il en fallait un dehors, et tu avais donné son nom.", 0], t:["Il en fallait un dehors, et tu avais donné son nom.", 0], g:["Il en fallait un dehors, et tu avais donné son nom. C'était un gamin.", 0],
    non:["Le club voulait le vendre, et tu avais tapé du poing pour lui.", 1] },
  ancien: { titulaire:["Tu lui avais ouvert la porte à onze heures du soir.", 1], banc:["Tu l'avais fait venir, sur le banc.", 1], adjoint:["Il avait arrêté de jouer pour s'asseoir à côté de toi.", 1], non:["Il t'avait appelé un soir, et tu lui avais dit non.", 0] },
  defendre: { garder:["Il était de ta première équipe, celle qui savait souffrir.", 1], tout:["Il était de ta première équipe, celle que tu avais retournée en une semaine.", 0], peu:["Il était de ta première équipe, celle que tu changeais un morceau par mois.", 1] },
};
function dRetourC(){
  const p = S.debut.pers, x = (D_PASSE[p.s] || {})[p.o]; if (!x) return null;
  const [intro0, bien] = x, age = p.age0 + S.annee - p.an, j = cJoueur(p.nom), po = D_UN[p.poste];
  const intro = S.debut.trahi && p.o === 'promettre' ? "Tu lui avais promis de le laisser partir, et tu ne l'avais pas fait." : intro0, ok = bien && !S.debut.trahi;
  const adj = p.o === 'adjoint';
  if (adj && (S.gens || {}).adjoint && S.gens.adjoint.nom.endsWith(p.nom.split(' ').slice(1).join(' ')))
    return { titre:`${S.gens.adjoint.prenom} a gardé ses chaussures`, texte:`${intro} Ce matin, tu l'as trouvé seul sur le terrain, en crampons, à tirer des coups francs. « Vous m'avez fait arrêter deux ans trop tôt. Je ne vous en veux pas. Mais je voulais que vous le sachiez. »`,
      opts:[
        { l:"« Prends la séance, aujourd'hui »", ligne:3, liens:{ presse:-3 }, axes:{ banc:-.6 }, debut:{ mot:"Il a parlé une heure. Tu n'as rien dit, et personne n'a regardé vers toi.", revenu:"Tu as laissé ta séance à celui que tu avais fait arrêter." },
          dits:[{ c:'foot', t:"✊ les joueurs l'écoutent" }, { c:'risk', t:"🎙️ on se demande qui entraîne" }] },
        { l:"Aller tirer avec lui", liens:{ proches:3 }, axes:{ groupe:1 }, fit:-3, debut:{ mot:"Tu n'en as pas mis un seul. Lui, sept sur dix.", revenu:"Un matin, vous avez tiré des coups francs, tous les deux." },
          dits:[{ c:'vie', t:"🤝 rien que vous deux" }, { c:'risk', t:"⏳ la séance commence en retard" }] },
        { l:"Lui trouver un vrai banc, ailleurs", liens:{ presse:5 }, axes:{ reseau:1.6 }, ligne:-2.4, debut:{ mot:"Tu as passé trois coups de fil. Il a relu le contrat devant toi, à voix haute.", revenu:"Tu as cherché un banc à celui que tu avais fait arrêter." },
          dits:[{ c:'foot', t:"📇 un ami de plus sur un banc" }, { c:'risk', t:"✊ le vestiaire perdra sa voix" }] }] };
  if (adj) return null;
  if (j) return age >= 31 ? { sujet:p.nom, titre:`${p.nom} est toujours là`,
      texte:`${intro} ${age} ans, et le même casier. « Je voudrais finir ici, coach. Je ne demande pas à jouer tout le temps. Je demande à ne pas partir par la petite porte. »`,
      opts:[
        { l:"« Tu finiras ici »", ligne:2.6, liens:{ direction:-6 }, debut:{ fidele:p.nom, credit:8, mot:"Il a remis son nom sur le casier, avec du ruban neuf.", revenu:`${p.nom} a fini sa carrière chez toi.` },
          dits:[{ c:'foot', t:"✊ tout le vestiaire a compris ta réponse" }, { c:'risk', t:"🏦 un salaire de plus, longtemps" }] },
        { l:"« Une dernière saison, et tu m'aides avec les jeunes »", axes:{ groupe:.8 }, ligne:-1, liens:{ direction:2 }, debut:{ part:p.nom, mot:"« Alors je finis en travaillant. » Il a commencé le lendemain, à huit heures.", revenu:`${p.nom} a passé sa dernière saison à parler aux jeunes.` },
          dits:[{ c:'foot', t:"🧠 il fait le lien avec les gamins" }, { c:'risk', t:"🚪 il s'arrête en juin" }] },
        { l:"« On verra en juin, comme pour les autres »", liens:{ direction:6, president:3 }, ligne:-3, debut:{ part:p.nom, credit:-8, mot:"« Comme pour les autres. » Il a hoché la tête.", revenu:`${p.nom} est parti comme les autres.` },
          dits:[{ c:'foot', t:"🏛️ la direction apprécie" }, { c:'risk', t:"💔 il a compris, et les autres aussi" }] }] }
    : { sujet:p.nom, titre:`${p.nom} te demande ton avis`,
      texte:`${intro} ${age} ans aujourd'hui, ${po}, et un grand club au téléphone. « Tout le monde me dit de partir. Vous, vous me connaissez depuis le premier jour. »`,
      opts:[
        { l:"« Pars. C'est ton moment »", liens:{ presse:6 }, ligne:-2.4, debut:{ part:p.nom, credit:10, mot:"Il t'a pris dans ses bras, devant tout le monde. Il partira en juin.", revenu:`Tu as dit à ${p.nom} de partir.` },
          dits:[{ c:'vie', t:"🤝 on saura que tu dis la vérité" }, { c:'risk', t:"🚪 tu perds un joueur en juin, pour rien" }] },
        { l:"« Reste. On n'a pas fini »", ligne:2, liens:{ direction:-7 }, debut:{ fidele:p.nom, mot:"Il a rappelé le grand club depuis ton bureau.", revenu:`${p.nom} est resté pour toi.` },
          dits:[{ c:'foot', t:"💪 il reste, et il est à fond" }, { c:'risk', t:"🏦 la direction voyait déjà le chèque" }] },
        { l:"« Je suis mal placé pour te répondre »", formeSujet:-2, liens:{ direction:3 }, axes:{ jeu:.6 }, debut:{ credit:-4, mot:"Il a attendu un peu, au cas où tu ajouterais quelque chose.", revenu:`${p.nom} t'a demandé ton avis, et tu n'as pas répondu.` },
          dits:[{ c:'foot', t:"🧠 tu restes en dehors" }, { c:'risk', t:"💔 il voulait une réponse" }] }] };
  // ailleurs : dans un club du championnat, ou à l'étranger
  const e = toutesLesEquipes().find(q => q.sq.some(y => y.n === p.nom)), y = e && e.sq.find(q => q.n === p.nom);
  if (age <= 34){
    const niv = Math.round(y ? y.v : clamp(age <= 27 ? p.niv0 + (p.pot0 - p.niv0) * .8 : p.niv0 - Math.max(0, age - 30) * 1.2, 42, 84));
    const dossier = { nom:p.nom, poste:p.poste, age, niv, pot: Math.max(niv, y ? y.t : niv), de: e ? e.nom : null, cle:'ds', profil:'retour', prix: Math.round(cValeur(niv, age) * (ok ? .7 : 1.05) * 1000) / 1000 };
    return { titre:`${p.nom} a gardé ton numéro`,
      texte:`${intro} ${age} ans aujourd'hui, ${e ? `il joue à ${e.nom}` : "il joue à l'étranger"}. `
        + (ok ? "« Je change de club à la fin. J'ai dit à mon agent que je ne viendrais que pour vous. »" : "« Je vous en ai voulu longtemps. Je vous en veux encore un peu. Mais je voudrais savoir ce que ça aurait donné. »"),
      opts:[
        { l:"« Viens »", liens:{ presse:4, direction:-5 }, debut:{ dossier, mot:"« Alors on y est. »", revenu:`${p.nom} et toi, vous vous êtes retrouvés.` },
          dits:[{ c:'foot', t: ok ? "📋 il sera au mercato, moins cher" : "📋 il sera au mercato, au prix fort" }, { c:'risk', t:"🏦 la direction n'aime pas les histoires d'avant" }] },
        { l:"« Pas maintenant. Mais appelle-moi quand tu arrêteras »", axes:{ reseau:1.3 }, liens:{ supporters:-3 }, debut:{ mot:"« Je vous prends au mot. » Il avait l'air de le penser.", revenu:`${p.nom} t'appellera le jour où il arrêtera.` },
          dits:[{ c:'foot', t:"📇 un homme de plus dans ton carnet" }, { c:'risk', t:"📣 les supporters auraient aimé le voir ici" }] },
        e ? { l:"« Parle-moi plutôt de ton équipe »", plan:1.2, liens:{ presse:-6 }, debut:{ mot:"Il a ri, et il a parlé vingt minutes. Il s'est arrêté net quand il a compris.", revenu:`Tu as fait parler ${p.nom} de son équipe.` },
          dits:[{ c:'foot', t:"🔎 de quoi mieux préparer samedi" }, { c:'risk', t:"🎙️ ça finira par se savoir" }] }
        : { l:"« Raconte-moi comment on joue, là-bas »", axes:{ jeu:1 }, liens:{ president:-4 }, debut:{ mot:"Une heure de téléphone. Tu as rempli deux pages, et tu en as gardé une.", revenu:`${p.nom} t'a raconté comment on joue ailleurs.` },
          dits:[{ c:'foot', t:"🧠 une autre façon de jouer" }, { c:'risk', t:"🏛️ le président croit que tu regardes ailleurs" }] }] };
  }
  return { titre:`${p.nom} ne joue plus`,
    texte:`${intro} ${age} ans aujourd'hui. Il attendait à l'entrée du centre, avec un carnet neuf. « Je passe mes diplômes. On m'a demandé chez qui je voulais apprendre. `
      + (ok ? "J'ai dit votre nom. »" : "J'ai dit votre nom. Je veux comprendre pourquoi vous aviez fait ça. »"),
    opts:[
      { l:"Lui ouvrir la porte, tout le mois", axes:{ jeu:1.1 }, ligne:1.6, fit:-4, debut:{ mot:"Il a rempli son carnet. Le dernier jour, c'est toi qui as posé des questions.", revenu:`${p.nom} a appris le métier chez toi.` },
        dits:[{ c:'foot', t:"🧠 on apprend aussi en expliquant" }, { c:'risk', t:"🫁 des séances plus longues, et des jambes en moins" }] },
      { l:"Lui confier les plus jeunes", ligne:-1.6, liens:{ supporters:6, direction:-4 }, debut:{ mot:"Les gamins ne savaient pas qui il était. Au bout d'une semaine, ils imitaient sa façon de marcher.", revenu:`${p.nom} s'est occupé des plus jeunes, chez toi.` },
        dits:[{ c:'foot', t:"📣 le stade retrouve un nom" }, { c:'risk', t:"🏦 une paie de plus" }] },
      { l:"« Commence plus petit »", liens:{ direction:3 }, axes:{ reseau:1 }, debut:{ credit:-4, mot:"Il a trouvé un club de quartier. Il t'envoie ses compositions, le vendredi soir.", revenu:`${p.nom} a commencé plus petit, sur ton conseil.` },
        dits:[{ c:'foot', t:"📇 un banc de plus où l'on te connaît" }, { c:'risk', t:"💔 il était venu pour toi" }] }] };
}
let dVu = null;
CARRETS.push({ id:'dRevient', quand: () => dRevient() && !S.vire && !!dRetourC(), prio: () => dRevient() && dPrio() && !!dRetourC(),
  sujet: () => { dVu = dRetourC(); return dVu.sujet || null; }, titre: () => dVu.titre, texte: () => dVu.texte, options:[], opts: () => dVu.opts });
/* Un mois après la photo : le brassard qu'on avait rangé. */
const dAttend = () => { const a = S.debut && S.debut.attend; return a && a.club === S.club.nom && S.annee === S.debut.an && S.journee >= 4 ? a : null; };
CARRETS.push({ id:'dBrassard', quand: () => !!dAttend() && !S.vire, prio: () => !!dAttend(),
  cible: () => { const a = dAttend(), l = S.equipe.filter(j => j.poste !== 'G' && j.nom !== a.v && j.nom !== a.b && j.age >= 23).sort((x, y) => y.niv - x.niv).slice(0, 9); const s = pick(l) || S.equipe[0]; return { v:a.v, b:a.b, s:s.nom, sa:s.age }; },
  sujet: () => null, titre: () => "Un mois que le brassard est dans l'armoire",
  texte: (s, c) => `Tu as regardé. ${c.v} parle fort, et la moitié du groupe n'écoute plus. ${c.b} joue, puis il rentre chez lui. Et quand ça chauffe, tout le monde se tourne vers ${c.s}, ${c.sa} ans. Personne ne t'avait dit son nom.`,
  options:[], opts: (s, c) => [
    { l:`${c.s}`, ligne:5.5, liens:{ presse:-3 }, debut:{ cap:c.s, fache:c.v, mot:`Il a regardé derrière lui pour voir à qui tu parlais.` },
      dits:[{ c:'foot', t:"✊ celui qu'ils écoutent déjà" }, { c:'risk', t:`💔 ${c.v} perd tout devant tout le monde` }] },
    ...(cJoueur(c.b) ? [{ l:`${c.b}, le meilleur`, ligne:-1.5, liens:{ supporters:5 }, debut:{ cap:c.b, fache:c.v, mot:"Il l'a mis, puis il a regardé son bras comme si c'était celui d'un autre." },
      dits:[{ c:'foot', t:"📣 le stade voulait ça" }, { c:'risk', t:"✊ eux, ils savent qui les tient" }] }] : []),
    ...(cJoueur(c.v) ? [{ l:`Le rendre à ${c.v}`, ligne:1.5, axes:{ groupe:-.8 }, debut:{ cap:c.v, mot:"« Un mois pour ça ? » Il avait raison de demander." },
      dits:[{ c:'foot', t:"🕊️ plus personne n'en parle" }, { c:'risk', t:"🤷 et tu as attendu pour rien" }] }] : []) ] });

/* ================== LA TRACE ================== */
function debutFinalHTML(){
  const d = S.debut; if (!d || !d.choix || !d.choix.length) return '';
  return `<div class="bloc"><span class="i">🚪</span><div><h4>Comment ça avait commencé</h4>
    <div class="mvts" style="margin:0">${d.choix.map(x => `<div class="in"><span class="i">${(dScene(x.s) || {}).ico || '•'}</span>
      <span><b>${esc(x.t)}</b> <i>${esc(x.l)}</i></span></div>`).join('')}${d.revenuTxt ? `<div class="in"><span class="i">↩️</span>
      <span><b>${d.revenu}</b> <i>${esc(d.revenuTxt)}</i></span></div>` : ''}</div></div></div>`;
}
