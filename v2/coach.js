/* ============================================================
   ABSOLUT COACH 2 — LE MODE ENTRAÎNEUR·EUSE
   Le propriétaire, 01/10/2026 : « vas-y pour le mode entraîneur en 2.0 ».

   CE QUI EST RÉUTILISÉ TEL QUEL, et c'est le gros de l'affaire : le monde.
   `moteur.js` porte déjà deux divisions de dix-huit clubs, chacun avec vingt-deux
   joueurs nommés qui vieillissent, un marché qui les échange, des montées et des
   descentes, la coupe, l'Europe, le film d'un match, les notes de tout le monde et
   le journal. Un entraîneur·euse n'a pas besoin d'un autre monde : il a besoin
   d'une autre place dedans. Ce fichier ne refait donc ni la ligue, ni le marché,
   ni les notes — il refait **la semaine, le match vu du banc, les arrêts, le
   président et le bilan**.

   CE QUI CHANGE, DIT EN UNE LIGNE : le joueur·euse se bat pour sa place dans un
   onze ; l'entraîneur·euse se bat pour **garder son poste**, et ce qu'il a entre
   les mains n'est pas son corps mais vingt-deux personnes et une semaine.

   Les sept verrous du 2.0 s'appliquent sans exception : aucune valeur de jauge à
   l'écran, un match en trois clics, le match est simulé et non opéré, quatre axes,
   le journal est la seule mémoire. Et la règle des arrêts du 30/09 : **chaque
   option coûte et gagne quelque chose, dans deux monnaies différentes.**
   ============================================================ */

/* ---------------- les quatre axes ---------------- */
/* Comme pour le joueur·euse : un coût tout de suite, un effet nommé plus tard, et
   surtout **un effet mécanique par axe, pas quatre noms pour « du niveau »** —
   c'est le défaut que le propriétaire avait trouvé en 1.0, où `management`
   n'était lu nulle part et où la barre latérale promettait pourtant « vestiaire,
   jeunes, présidents ». */
const CAXES = ['jeu', 'groupe', 'banc', 'reseau'];
const CAXE_NOM = { jeu:"Le jeu", groupe:"Le vestiaire", banc:"Le banc", reseau:"Le réseau" };
const CAXE_MOT = {
  jeu:"ton jeu", groupe:"ton vestiaire", banc:"ton banc", reseau:"ton réseau" };
/* Ce que chacun fait, et c'est écrit à l'écran parce que sinon ça n'existe pas :
   - `jeu`      : entre dans la force de l'équipe à chaque match (±1,65 quand
                  l'avantage du terrain vaut 2,40) ;
   - `groupe`   : les trois ententes montent plus vite et tombent moins, et il
                  amortit ce qu'une mauvaise série coûte au président ;
   - `banc`     : la réussite de tes décisions en cours de match, et ce qu'un
                  changement rapporte ;
   - `reseau`   : ce que la direction te laisse faire, et qui t'appelle en juin. */
const C_JEU = .055, C_BANC = .006, C_GROUPE = .012;
const C_EXP = .5;   // ce qu'un match apprend, sur chaque axe, à distance du plafond
const CPOT_MIN = 58, CPOT_MAX = 84;
const C_EXP_PLAFOND = .65, C_PLAFOND_VIEUX = 90;

const CORIGINES = [
  { id:'joueur', nom:"Ancien joueur", sous:"Tu as eu une carrière. Le vestiaire le sait.",
    axes:{ groupe:10, banc:10, jeu:-10 }, liens:{ supporters:8, presse:6 },
    u0:"Tu as porté le maillot. On te le rappellera à chaque défaite." },
  { id:'adjoint', nom:"Monté du banc", sous:"Quinze ans adjoint, des carnets partout.",
    axes:{ jeu:10, banc:10, reseau:-10 }, liens:{ president:6, direction:6 },
    u0:"Tu connais le métier par en dessous. Personne ne te connaît par en haut." },
  { id:'formateur', nom:"Venu du centre",
    sous:"Tu as formé ceux qui jouent aujourd'hui.",
    axes:{ groupe:10, jeu:10, banc:-10 }, liens:{ direction:8, presse:-4 },
    u0:"Tu sais faire grandir quelqu'un. Un soir de match, c'est autre chose." },
];
const CAMBITIONS = [
  { id:'titres', nom:"Gagner", sous:"Un trophée, ou rien.", u0:"Tu es venu pour un trophée." },
  { id:'maison', nom:"Bâtir une maison", sous:"Rester, et laisser un club meilleur.",
    u0:"Tu veux laisser un club meilleur que celui qu'on t'a confié." },
  { id:'jeunes', nom:"Faire éclore", sous:"Des gamins qui deviennent des joueurs.",
    u0:"Tu veux qu'on dise : c'est lui qui les a lancés." },
];
/* La roulette, comme pour le joueur·euse : quinze points en plus sur un axe,
   quinze en moins sur un autre, tirés au sort et jamais plus modifiés. Le
   propriétaire y tenait (« avoir des défauts ça rajoute un peu plus de flou…
   sinon on peut un peu trop optimiser si on connaît ce qui fonctionne »). */
const CQUALITES = [
  { id:'lecture', axe:'jeu', nom:"La lecture du match", t:"Tu vois où ça casse avant que ça casse : tes plans de jeu tombent juste." },
  { id:'verbe', axe:'groupe', nom:"Le verbe", t:"Tu parles et la pièce se tait. Un vestiaire te suit sans qu'on sache pourquoi." },
  { id:'instinct', axe:'banc', nom:"L'instinct", t:"Tes changements tombent à la bonne minute plus souvent qu'ils ne devraient." },
  { id:'carnet', axe:'reseau', nom:"Le carnet", t:"Tu as un numéro pour chaque situation, et on décroche." },
];
const CDEFAUTS = [
  { id:'rigide', axe:'jeu', nom:"La rigidité", t:"Ton plan est bon, et tu t'y accroches même quand il ne marche plus." },
  { id:'distant', axe:'groupe', nom:"La distance", t:"Tu gardes les joueurs à un mètre. Certains n'y arrivent pas." },
  { id:'fige', axe:'banc', nom:"Le banc figé", t:"Tu attends une minute de trop avant de changer quelque chose." },
  { id:'solitaire', axe:'reseau', nom:"Le solitaire", t:"Tu ne demandes rien à personne, et personne ne te propose rien." },
];

/* ---------------- la semaine ---------------- */
/* LA SEMAINE EN TROIS FAMILLES (le propriétaire, 21/12/2026 : « il y aurait 3
   propositions. Préparer samedi, avancer un chantier. Ou le repos… si je choisis de
   préparer le samedi à chaque fois, je suis sûr de faire un bon match… un bon point
   noir, ça peut être que lorsqu'on prépare le samedi, c'est beaucoup plus fatigant
   pour les muscles »). Les six cartes d'avant (vidéo, athlétique, individuels,
   vestiaire, bureau, repos) disaient toutes « un peu plus de force samedi » sous six
   noms : on choisissait une couleur, pas une stratégie.
   — **Préparer samedi** : deux réponses au jeu de l'adversaire. La bonne vaut à peu
     près ce que vaut jouer à domicile ; la mauvaise presque rien. C'est la semaine la
     plus chère en jambes, et elle coûte encore plus quand il y a un mercredi.
   — **Avancer un chantier** : un peu de fatigue, rien samedi, mais ça paie à
     tous les matchs d'après. Ça s'oublie si on le laisse, et une semaine de plus sur
     un chantier installé n'apporte presque rien.
   — **Souffler** : les jambes reviennent.
   La progression du coach ne vient plus des séances mais des matchs (`cExperience`). */

/* CHAQUE CLUB JOUE D'UNE MANIÈRE, et elle ne change pas d'une semaine à l'autre :
   c'est ce qu'on prépare. Deux réponses par manière ; l'une des deux est la bonne
   cette semaine-là, et ton staff te dit laquelle — plus ou moins juste selon qui il y
   a dedans. Une réponse `def` se juge sur les buts encaissés, les autres sur les buts
   marqués ; `but` est la phrase que le film met à côté du but travaillé. */
const STYLES_ADV = {
  pressing: { nom:"le pressing", ico:'🔥', t:"Ils pressent haut, dès ta relance.",
    rep:[
      { id:'court', l:"Jouer dans leur dos", s:"Sortir court, puis le ballon derrière leurs milieux", pari:true,
        staff:"leurs milieux montent tous ensemble, il y a de la place dans leur dos.",
        ok:"Leur pressing a laissé de la place dans leur dos, et on l'a prise.",
        ko:"Leur pressing ne laissait rien derrière : on a perdu des ballons à la relance.",
        but:"dans le dos de leur pressing, comme travaillé mardi" },
      { id:'tenir', l:"Tenir une heure", s:"Jouer long, refuser le duel, attendre qu'ils baissent",
        staff:"leur pressing tombe après une heure de jeu.",
        ok:"Leur pressing est tombé, et on a fini plus forts.",
        ko:"Leur pressing a tenu jusqu'au bout : on a attendu un moment qui n'est pas venu.",
        but:"quand leur pressing est tombé", tard:true },
    ] },
  bloc: { nom:"le bloc bas", ico:'🧱', t:"Ils défendent à dix devant leur surface.",
    rep:[
      { id:'renverser', l:"Les faire courir", s:"Renverser le jeu d'un côté à l'autre, jusqu'à la faille",
        staff:"leur bloc glisse mal, un renversement et le côté opposé est seul.",
        ok:"À force de renverser, leur bloc a fini par s'ouvrir.",
        ko:"Leur bloc a glissé à chaque fois : on a fait tourner le ballon pour rien.",
        but:"au bout d'un renversement travaillé mardi", tard:true },
      { id:'centres', l:"Centrer", s:"Les latéraux jusqu'à la ligne, du monde dans la surface", pari:true,
        staff:"leurs centraux sont petits, et leurs latéraux ne suivent pas.",
        ok:"Leurs latéraux n'ont pas suivi, et les centres sont arrivés.",
        ko:"Leurs centraux ont tout repoussé : on a centré dans leurs têtes.",
        but:"sur un centre, comme répété toute la semaine" },
    ] },
  contre: { nom:"le contre", ico:'⚡', t:"Ils te laissent le ballon et partent en flèche.",
    rep:[
      { id:'compact', l:"Rester compacts", s:"Toujours trois derrière le ballon, personne ne monte pour rien",
        staff:"tout passe par leur numéro dix. Coupe-le, et ils n'ont plus rien.",
        ok:"Ils n'ont jamais trouvé l'espace pour partir.",
        ko:"On est restés derrière, et leur dix a trouvé les espaces quand même.", def:true },
      { id:'reprendre', l:"Le reprendre tout de suite", s:"Presser à la perte, cinq secondes, pour qu'ils ne partent pas", pari:true,
        staff:"ils relancent mal sous pression, ils rendent le ballon.",
        ok:"Chaque ballon perdu a été repris aussitôt : ils ne sont jamais partis.",
        ko:"On s'est jetés sur eux, et ils sont partis dans notre dos.",
        but:"sur un ballon repris haut, comme travaillé mardi" },
    ] },
  direct: { nom:"le jeu direct", ico:'🎯', t:"Ils jouent long, sur leur grand attaquant.",
    rep:[
      { id:'duels', l:"Gagner les seconds ballons", s:"Les milieux autour de la tête, toujours un homme en couverture",
        staff:"ce n'est pas le premier ballon qui compte, c'est le deuxième.",
        ok:"Tous les seconds ballons étaient pour nous.",
        ko:"Leur attaquant a gagné ses duels, et les seconds ballons aussi.", def:true },
      { id:'ligne', l:"Monter la ligne", s:"Le hors-jeu, haut, tous ensemble", pari:true,
        staff:"leur attaquant part toujours trop tôt, la ligne le prendra.",
        ok:"La ligne l'a pris encore et encore : il a fini par ne plus partir.",
        ko:"Une fois sur deux, la ligne n'est pas montée ensemble.", def:true },
    ] },
  arretes: { nom:"les coups de pied arrêtés", ico:'🚩', t:"La moitié de leurs buts viennent d'un coup de pied arrêté.",
    rep:[
      { id:'zone', l:"Défendre en zone", s:"Chacun sa zone, et on attaque le ballon", pari:true,
        staff:"ils ont trois combinaisons, et toutes vont au premier poteau.",
        ok:"Leurs corners ont fini dans nos têtes.",
        ko:"Leurs combinaisons ont trouvé les trous entre nos zones.", def:true },
      { id:'debout', l:"Ne pas faire de faute", s:"Défendre debout, loin de la surface",
        staff:"ils tombent dès qu'on les touche. Ne leur donne pas de coup franc.",
        ok:"Ils n'ont presque pas eu de coup de pied arrêté.",
        ko:"On a défendu debout, et ils ont joué dans les intervalles.", def:true },
    ] },
  possession: { nom:"l'attaque placée", ico:'🔄', t:"Ils gardent le ballon et te font courir.",
    rep:[
      { id:'attendre', l:"Les laisser jouer", s:"Bloc bas, fermer l'axe, partir quand on le récupère",
        staff:"ils font tourner sans percer ; c'est dans l'axe qu'ils font mal.",
        ok:"Ils ont fait tourner devant nous sans jamais trouver l'axe.",
        ko:"À force de les laisser jouer, ils ont fini par trouver la faille.", def:true },
      { id:'relance', l:"Presser leur relance", s:"Haut sur leurs centraux et leur sentinelle",
        staff:"leur sentinelle est lente à se retourner. Prends-la, et ils n'ont plus de relance.", pari:true,
        ok:"Leur relance a craqué sous la pression, et on a marqué sur un ballon volé.",
        ko:"Ils ont ressorti le ballon à chaque fois, et on courait derrière.",
        but:"sur un ballon volé à leur relance, comme travaillé mardi" },
    ] },
};
/* « Les coups de pied arrêtés » ne sont plus un style (29/12/2026) : c'est un chantier. Il
   reste dans la table pour les préparations déjà écrites. */
const STYLES_IDS = Object.keys(STYLES_ADV).filter(x => x !== 'arretes');
/* L'ADN D'UN CLUB, ET LA TOUCHE DE SON ENTRAÎNEUR (le propriétaire, 21/12/2026 : « c'est
   un peu nul si les équipes adverses ont tout le temps les mêmes stratégies… certains
   clubs ont leur ADN, le Barça avec le tiki-taka… Marseille c'est droit au but… mais
   l'entraîneur va venir apporter sa touche »). L'ADN ne bouge jamais : il est écrit
   pour les clubs qui en ont un connu, tiré du nom pour les autres. La touche vient de
   l'entraîneur, et elle part avec lui. */
const ADN_CLUBS = {
  'FC Barcelone':'possession', 'Real Madrid':'possession', 'Ajax Amsterdam':'possession',
  'Arsenal':'possession', 'Manchester City':'possession', 'FC Nantes':'possession',
  'Olympique de Marseille':'direct', 'Atlético Madrid':'bloc', 'Juventus':'bloc',
  'Inter Milan':'contre', 'Liverpool FC':'pressing', 'Borussia Dortmund':'pressing',
  'RB Leipzig':'pressing', 'Milan AC':'pressing', 'AS Saint-Étienne':'pressing',
  'Bayern Munich':'pressing', 'Athletic Bilbao':'direct', 'Leeds United':'direct',
};
function cStyleDe(nom){
  if (ADN_CLUBS[nom]) return ADN_CLUBS[nom];
  let h = 7; for (const c of String(nom)) h = (h * 31 + c.charCodeAt(0)) % 99991;
  return STYLES_IDS[h % STYLES_IDS.length];
}
/* Un entraîneur reste en moyenne trois ans : chaque été, un sur trois s'en va. Avec
   lui partent sa touche et ce qui marchait contre lui (`tend` : pour chaque manière,
   la réponse qui passe le plus souvent face à ses joueurs). */
const C_DEPART_COACH = .32, C_TENDANCE = .72, C_PART_ADN = .7;
function cNouveauCoachAdv(r){
  r.coach = `${pick(INITIALES)}. ${pick(NOMS_ADV)}`;
  r.ex = false;
  r.touche = pick(STYLES_IDS.filter(x => x !== r.adn));
  r.tend = {}; STYLES_IDS.forEach(x => r.tend[x] = Math.random() < .5 ? 0 : 1);
}
function cStyleClub(nom){
  S.stylesClubs = S.stylesClubs || {};
  let r = S.stylesClubs[nom];
  if (!r){
    r = S.stylesClubs[nom] = { adn: cStyleDe(nom), an: S.annee };
    cNouveauCoachAdv(r); r.depuis = S.annee - ri(0, 3);
  }
  if (r.adn === 'arretes') r.adn = 'direct';
  if (r.touche === 'arretes') r.touche = pick(STYLES_IDS.filter(x => x !== r.adn));
  while (r.an < S.annee){
    r.an++;
    if (Math.random() < C_DEPART_COACH){ cNouveauCoachAdv(r); r.depuis = r.an; }
  }
  return r;
}
/* Ce qu'on prépare vaut plus ou moins selon qu'on a vu juste. Une réponse sûre rapporte
   un peu, même à côté ; un pari rapporte beaucoup, ou se retourne contre toi. À
   l'aveugle (une chance sur deux) les deux valent la même chose : c'est ce que tu
   sais de l'adversaire qui rend le pari intéressant. */
/* CALIBRÉ AU BANC D'ESSAI (21/12/2026, 60 carrières par politique, points par match
   saisons remerciées comprises). Première version (1,5/0,6 et 2,8/−0,8, dix points de
   jambes, un chantier à deux) : « toujours un chantier » ne perdait nulle part (0,89
   point par match la première saison, la meilleure ligne) et préparer ne rapportait
   rien de mesurable — un chantier à −2 était gratuit. Après (2,2/0,9 et 3,6/−0,6, huit
   points de jambes, un chantier à cinq) : chaque politique pure perd quelque part —
   toujours préparer et toujours un chantier tombent à 0,66, toujours souffler ne
   construit rien et finit derrière les mélanges la deuxième saison (0,94 contre 1,0 à
   1,16). À l'aveugle, sûr et pari valent toujours la même chose (1,55 et 1,5). */
const C_PREP = { sur: { bon: 2.2, faux: .9 }, pari: { bon: 3.6, faux: -.6 } };
const C_PREP_FR = 8, C_PREP_COUPE = 1.7;
const C_PREP_EX = .55;   // ce que vaut une préparation contre ton ancien adjoint
/* UN RÔLE PAR PERSONNE (29/12/2026) : l'analyste lit l'adversaire, l'adjoint connaît ton
   équipe et le match, le préparateur les jambes, le kiné les corps (`adjoint.js`). Aucun ne
   dépasse huit fois sur dix (« faut qu'on ait une part d'instinct aussi »). */
/* IL HÉSITE, ET IL SE TROMPE (le propriétaire, 30/12/2026 : « j'ai l'impression que la bonne réponse,
   elle me sera quasiment tout le temps indiquée… je préfère qu'on ne sache pas »). Avant, il se
   prononçait toutes les semaines et voyait juste jusqu'à huit fois sur dix : il suffisait de le
   suivre. Une semaine sur trois environ, il a vu les deux et ne tranche pas (`C_ANA_MUET`) ;
   quand il tranche, il a raison entre une fois sur deux et sept fois sur dix. */
const C_ANA_MUET = [.4, .35, .3, .25, .2];
/* IL DIT TOUJOURS LAQUELLE IL FERAIT (le propriétaire, 01/01/2027 : « mon analyste, il me propose
   pas la meilleure option entre les deux préparations… j'ai pas sa préparation à lui du match de
   l'Europe »). Les semaines où il ne tranchait pas, rien ne s'affichait : on croyait à un oubli.
   Il donne maintenant un choix à chaque match ; quand il doute, c'est à pile ou face, et il le
   dit (🎥 avec un ?). Ses chances de voir juste n'ont pas changé. */
function cJusteStaff(){
  return clamp(cStaffVal('analyste', [.53, .57, .61, .65, .69], .5) + (cAxe('jeu') - 50) * .001, .5, .72);
}
/* LE MATCH QU'ON PRÉPARE (même jour : « je prépare la demi-finale et je la perds quand même »).
   Il ne la préparait pas : une semaine à deux matchs, la préparation visait toujours samedi, et
   ses jambes en moins tombaient sur mercredi. On choisit maintenant lequel des deux on prépare ;
   mercredi d'abord, puisque c'est le premier qui se joue. Le banc d'essai garde samedi. */
function cViseMer(){
  if (SIM || !matchAnnexe(S.journee)) return false;
  const v = S.prepVise; return v && v.j === S.journee && v.an === S.annee ? !!v.mer : true;
}
function cViserMatch(mer){ S.prepVise = { an:S.annee, j:S.journee, mer:!!mer }; sauver(); rendreSurPlace(); }
function cPrepSem(mer){
  const info = mer ? matchAnnexe(S.journee) : null, adv = info ? advMer(info) : adversaire(S.journee), cle = info ? 'prepMer' : 'prepSem';
  if (!S[cle] || S[cle].j !== S.journee || S[cle].adv !== adv.nom){
    const r = cStyleClub(adv.nom);
    const style = Math.random() < C_PART_ADN ? r.adn : r.touche;
    const t = r.tend[style] || 0;
    const bonne = Math.random() < C_TENDANCE ? t : 1 - t;
    /* Ton ancien adjoint : il connaît tes plans, et ton staff connaît les siens. */
    S[cle] = { j: S.journee, adv: adv.nom, style, bonne, coach: r.coach, ex: !!r.ex,
      doute: !r.ex && Math.random() < cStaffVal('analyste', C_ANA_MUET, .4) };
  }
  const p = S[cle];
  if (p.hint == null){
    if (p.doute == null) p.doute = true;         // une semaine commencée avant : il hésitait
    p.hint = Math.random() < (p.doute ? .5 : p.ex ? .8 : cJusteStaff()) ? p.bonne : 1 - p.bonne;
  }
  return p;
}
/* LES CHANTIERS : ce qui se construit pour tous les samedis d'après. Un chantier
   monte vite au début et presque plus une fois installé (`C_CH_GAIN × (1 − niveau)`),
   et il s'oublie de 3 % par journée si on le laisse. */
const CTRAVAUX = [
  { id:'style', ico:'🧭', nom:"Notre style de jeu", quoi:"mieux on le maîtrise, plus il pèse, à chaque match ; et il se défait dès qu'on n'y touche plus" },
  { id:'arretes', ico:'🚩', nom:"Les coups de pied arrêtés", quoi:"des buts sur corner et coup franc, surtout contre un bloc bas" },
  { id:'jeune', ico:'🌱', nom:"Intégrer les nouveaux", quoi:"trois joueurs pas encore installés prennent confiance" },
  { id:'condition', ico:'🏃', nom:"La condition", quoi:"on tient les fins de match, on récupère plus vite, on se blesse moins" },
  { id:'cohesion', ico:'🤝', nom:"La cohésion", quoi:"les trois lignes montent plus vite et tombent moins, et un vestiaire soudé s'enflamme deux fois moins ; elle redescend quand l'équipe change" },
];
/* LA COHÉSION (le propriétaire, 21/12/2026 : « on peut plus entraîner les lignes vu
   qu'il n'y a plus d'entraînement de vestiaire »). Opérationnelle, elle fait monter
   les trois lignes un peu chaque semaine et grossit ce qui les rapproche (×1,4 au
   maximum), en amortissant ce qui les éloigne. */
const C_COH_AMP = .4, C_COH_SEM = .6;
/* INTÉGRER LES JEUNES (même jour : « plutôt qu'intégrer un gamin, est-ce qu'on
   n'intégrerait pas plusieurs ? En général il y en a toujours deux ou trois »).
   Mesuré avant : le chantier sur un seul gamin ne valait que +4 de niveau et 4 matchs
   sur la saison (+16 contre +12 sans). Il porte maintenant sur les trois plus jeunes
   de vingt-deux ans ou moins ; le gamin qui monte garde sa croissance de base. */
/* LES NOUVEAUX, PAS LES JEUNES (le propriétaire, 28/12/2026 : « il faut faire une distinction
   entre les jeunes et les nouveaux… quand on fait jouer les jeunes, c'est eux déjà les
   meilleurs du onze »). Mesuré : 71 % des joueurs du chantier étaient déjà titulaires. Un
   nouveau n'est pas encore installé : une recrue de la saison, ou un joueur de vingt-deux ans
   ou moins hors du meilleur onze, tant qu'il n'a pas commencé dix matchs pour toi. */
const C_CH_JEUNES = 3, C_CH_JEUNE_GAIN = .3, C_INSTALLE = 10;
function cTitus(j){ return j.tc != null ? j.tc : (j.nb || 0) + ((j.prev || {}).nb || 0); }
function cDuOnze(j){ return S.equipe.filter(x => x.poste === j.poste && x.niv > j.niv).length < FORMATION[j.poste]; }
function cEstNouveau(j){
  return !j.partJuin && (j.adapt > 0 || cTitus(j) < C_INSTALLE && (j.arr >= S.annee || j.age <= 22 && !cDuOnze(j)));
}
function cNouveauxChantier(){
  return S.equipe.filter(cEstNouveau)
    .sort((a, b) => (b.adapt || 0) - (a.adapt || 0) || (b.monte ? 1 : 0) - (a.monte ? 1 : 0) || (b.arr >= S.annee ? 1 : 0) - (a.arr >= S.annee ? 1 : 0) || b.niv - a.niv)
    .slice(0, C_CH_JEUNES);
}
/* Un joueur ne dépasse pas ce qu'il peut devenir. */
function cGrandir(j, v){ j.niv = Math.max(j.niv, Math.min(j.niv + v, j.pot == null ? j.niv + v : j.pot)); }
const C_CH_ETE = .75, C_COH_ETE = .9;
/* CHANGER L'ÉQUIPE DÉFAIT LA COHÉSION (le propriétaire, 30/12/2026 : « ramener un joueur qui
   devient titulaire ou qui rentre dans la rotation, ça déstabilise, parce qu'il faut apprendre à
   jouer avec lui »). Le chantier ne bougeait jamais quand l'effectif changeait, et une recrue
   coûtait la même entente à sa ligne, star ou gamin. Désormais tout dépend de la place qu'il
   prend. Le chantier garde une part de ce qu'il valait (`ch`) ; sa ligne en perd une aussi,
   mesurée depuis 35 (`l`) : plus on se trouvait, plus on y perd. En échange, un groupe qui ne
   change pas garde sa cohésion l'été (`C_COH_ETE`). */
/* ENCORE PLUS, ET PLUS LONGTEMPS (le propriétaire, 01/01/2027 : « le mercato, il impacte encore
   trop légèrement la cohésion »). Mesuré sur sa partie : cinq titulaires changés dans l'été, et
   les ententes ne passaient jamais sous 81. Un club qui gagne les remontait en quelques
   semaines. Une recrue a maintenant des REPÈRES à prendre (`j.rep`, 1 pour un titulaire, .5 pour
   un joueur de rotation) : tant qu'elle ne les a pas, sa ligne ne peut pas remonter tout en
   haut (`cPlafondLigne()`). Elle les prend en commençant des matchs, et plus vite avec les
   chantiers « Intégrer les nouveaux » et « La cohésion ». */
const C_REP_PLAF = 22, C_REP_MATCH = .075, C_REP_SEM = .025, C_TIRE = .12;
const cRepDe = k => (S.equipe || []).filter(j => j.rep > 0 && LIGNE_DU_POSTE[j.poste] === k);
function cPlafondLigne(k){
  return Math.min(100 - clamp(cRepDe(k).reduce((a, j) => a + j.rep, 0) * C_REP_PLAF, 0, 45), fyPlafond());
}
function cPrendreReperes(j, v){
  if (!j.rep) return;
  j.rep = Math.round((j.rep - v) * 1000) / 1000;
  if (j.rep <= 0) delete j.rep;
}
/* Ce que la ligne attend encore, en une phrase, ou rien. */
function cMotReperes(k){
  const l = cRepDe(k).filter(j => j.rep >= .15).sort((a, b) => b.rep - a.rep).map(j => j.nom);
  return !l.length ? '' : ` ${etListe(l.slice(0, 2))}${l.length > 2 ? ' et les autres nouveaux' : ''} ${l.length > 1 ? 'cherchent' : 'cherche'} encore ${l.length > 1 ? 'leurs' : 'ses'} repères.`;
}
const C_DERANGE = {
  titulaire:{ ch:.7, l:.25, rep:1, fl:'▼▼', mot:"il entre dans le onze" },
  rotation:{ ch:.86, l:.12, rep:.5, fl:'▼', mot:"il entre dans la rotation" },
  doublure:{ ch:1, l:.02, rep:0, fl:'', mot:'' } };
const C_PART_CH = { tit:.82, autre:.97 }, C_PART_LIGNE = { tit:.12, autre:.02 };
const LIGNE_DOIT = { def:"la défense", mil:"le milieu", att:"l'attaque" };
function cRoleRecrue(x){
  const g = cVu(x) - cMonOnze(x.poste);
  return g >= -1 ? 'titulaire' : g >= -6 && x.poste !== 'G' && x.cle !== 'centre' ? 'rotation' : 'doublure';
}
function cPerdreCohesion(part){
  const ch = cCh(), l = ch.cohesion; ch.cohesion = l * part;
  return l >= C_CH_PALIER && ch.cohesion < C_CH_PALIER ? " La cohésion n'est plus en place : il faudra la retravailler." : '';
}
/* Rend la phrase qui le dit, vide pour une doublure. */
const cCasserLigne = (k, part) => S.lignes[k] = clamp(S.lignes[k] - Math.max(0, S.lignes[k] - 35) * part);
function cArrivee(poste, role, nom){
  const d = C_DERANGE[role], k = LIGNE_DU_POSTE[poste], j = nom && cJoueur(nom);
  cCasserLigne(k, d.l);
  if (j && d.rep) j.rep = d.rep;
  const p = cPerdreCohesion(d.ch);
  return role === 'doublure' ? '' : ` ${maj1(LIGNE_DOIT[k])} doit apprendre à jouer avec lui.${p}`;
}
function cDepart(poste, tit){
  cCasserLigne(LIGNE_DU_POSTE[poste], tit ? C_PART_LIGNE.tit : C_PART_LIGNE.autre);
  const p = cPerdreCohesion(tit ? C_PART_CH.tit : C_PART_CH.autre);
  return tit ? ` ${maj1(LIGNE_DOIT[LIGNE_DU_POSTE[poste]])} perd un titulaire et ses repères.${p}` : p;
}
/* CE QU'UNE SÉANCE COÛTE EN JAMBES (29/12/2026) : elles coûtaient toutes pareil, donc le
   préparateur n'avait rien à dire. Le style coûte selon ce qu'il demande de courir. */
const C_CH_GAIN = 22, C_CH_OUBLI = .97;
const C_CH_COUT = { arretes:2, cohesion:3, jeune:4, condition:8 };
const C_STYLE_COUT = { bloc:4, possession:5, direct:5, contre:6, pressing:8 };
const cCoutCh = id => id === 'style' ? C_STYLE_COUT[cStrat().s] || 5 : C_CH_COUT[id];
const cMotCout = c => c >= 7 ? "lourd" : c >= 4 ? "moyen" : "léger";
function cCh(){
  const g = S.grp;
  /* Un chantier appartient à un club : on en change, on repart de rien. */
  if (!g.ch || g.chClub !== S.club.nom){ g.ch = {}; g.chClub = S.club.nom; }
  /* Le chantier des jeunes est celui du club, pas d'un gamin : un départ ne le remet
     plus à zéro. Une sauvegarde d'avant n'a pas la cohésion : elle part de rien. */
  /* « Notre style » remplace le pressing (29/12/2026) : ce qui était construit reste. */
  if (g.ch.style == null) g.ch.style = Math.max(50, g.ch.pressing || 0);
  delete g.ch.pressing;
  CTRAVAUX.forEach(c => { if (g.ch[c.id] == null) g.ch[c.id] = 0; });
  return g.ch;
}
function motChantier(l){
  return l < 8 ? "pas commencé" : l < 30 ? "les bases sont posées" : l < C_CH_PALIER ? "en construction"
    : l < 80 ? "opérationnel" : "ça tourne tout seul";
}
/* LE PALIER (le propriétaire, 21/12/2026 : « quand est-ce que je sais que ce chantier
   il est opérationnel et qu'il faut juste le maintenir, ou quand est-ce qu'il faut
   mettre la gomme dessus ? »). Sous 55, un chantier est un investissement : il ne
   rend que le tiers de ce qu'il vaudra. Au palier, il passe d'un coup aux sept
   dixièmes, et la suite n'ajoute que le dernier tiers. Donc la question se lit :
   sous le palier on pousse, au-dessus on entretient. */
const C_CH_PALIER = 55;
function chEff(l){ return l < C_CH_PALIER ? l / C_CH_PALIER * .3 : .7 + .3 * (l - C_CH_PALIER) / (100 - C_CH_PALIER); }
/* UN STYLE S'USE (le propriétaire, 30/12/2026 : « les adversaires, ils comprennent aussi ta
   mécanique… il y a des erreurs qui s'installent… il faut de temps en temps reprendre les
   bases »). En jouant, on garde les bases (50) ; ce qu'on a ajouté au-dessus se perd chaque
   semaine. Avant, il remontait tout seul en jouant et certains styles ne retombaient jamais :
   on travaillait tout le reste. Il tient un peu plus longtemps que les autres chantiers. */
const C_STYLE_BASE = 50, C_STYLE_USE = .85;
/* CE QUE L'ÉCRAN DIT D'UN CHANTIER DOIT ARRIVER (le propriétaire, 30/12/2026 : « il est écrit
   tient 3 semaines, mais c'est pas respecté… j'ai l'impression que ça reste tout le temps
   cette semaine »). `cChApres()` est la seule règle de ce qu'une semaine sans séance change :
   tout s'oublie, et le style ne garde que ses bases. Le moteur, l'écran et le staff la
   lisent tous, donc le compte baisse d'une semaine à chaque semaine. */
function cChApres(id, l){
  if (id !== 'style') return l * C_CH_OUBLI;
  return l > C_STYLE_BASE ? C_STYLE_BASE + (l - C_STYLE_BASE) * C_STYLE_USE
    : Math.min(C_STYLE_BASE, l + C_STYLE_MATCH * STYLE_PRIX[cStrat().s].vite);
}
const cChSeance = l => Math.min(100, l + C_CH_GAIN * (1 - l / 100));
/* Combien de séances d'affilée pour qu'il soit en place, */
function seancesPourPalier(l, id){
  let n = 0; while (l < C_CH_PALIER && n < 20){ l = cChApres(id, cChSeance(l)); n++; } return n;
}
/* et combien de semaines il tient sans séance, celle-ci comprise. */
function semainesAuDessus(l, id){
  let n = 0; while (l >= C_CH_PALIER && n < JOURNEES){ l = cChApres(id, l); n++; } return n;
}
/* En place, et rien à refaire cette semaine : le staff n'en parle plus. */
function cChTient(id){ const n = semainesAuDessus(cCh()[id] || 0, id); return n > 1 || n > 0 && n >= JOURNEES - S.journee; }
const C_ARRETES = 1.4;
/* Contre un bloc bas, c'est sur un corner que ça se débloque ; contre les autres, un peu moins. */
const cArretesFace = s => s === 'bloc' ? 1.7 : s ? .83 : 1;
/* CE QU'ON TRAVAILLE SE VOIT SUR LE TERRAIN (le propriétaire, 30/12/2026 : « quand on bosse les
   coups de pied arrêtés, je vois pas plus de buts sur coup de pied arrêté… même la condition,
   j'ai pas l'impression que ça nous fait gagner plus »). Les coups de pied arrêtés ne sont plus
   un peu de force : ce sont des buts de plus sur corner et coup franc, autant qu'ils en valaient
   avant (`C_ARRETES`, en points de force, reste ce que le staff compare). La condition ouvre le
   dernier quart d'heure : on y marque plus et on y encaisse moins. */
const C_CPA_BUTS = .21, C_TARD = .3;
const cTard = () => chEff(cCh().condition) * C_TARD;
function cTravailSegs(segs, face){
  const cpa = chEff(cCh().arretes) * C_CPA_BUTS * cArretesFace(face), t = cTard();
  return segs.flatMap(z => t && z.de < 75 && z.a > 75 ? [{ ...z, a:75 }, { ...z, de:75 }] : [z])
    .map(z => t && z.de >= 75 ? { ...z, n: z.n * (1 + t), e: z.e * (1 - t * .8), tard: t, cpa } : { ...z, cpa });
}

/* ================== LA STRATÉGIE : COMMENT ON JOUE ==================
   (le propriétaire, 29/12/2026 : « il y a les chantiers, il y a la stratégie et il y a la
   composition, et là on est un peu en train de tout mélanger », puis « la stratégie l'été,
   c'est bien… je l'aurais mis tous les trois mois, pour que ça alterne plus »). Trois
   questions, trois rythmes : comment on joue (quatre fois par saison), ce qu'on fait de la
   semaine, qui joue. Le style se maîtrise en jouant et en le travaillant (`ch.style`) ; en
   changer, c'est repartir de plus bas, et celui qu'on quitte s'oublie peu à peu.
   Ce qui fait bouger, c'est le calendrier : l'écran dit combien des prochains adversaires
   le style bat, et combien le battent. */
const J_STRAT = [0, 9, 17, 25];
const C_STYLE_DEPART = 40, C_STYLE_MATCH = 1.4;
/* Chaque style se paie ailleurs, un peu chaque semaine. `vite` : ce qu'il met à s'installer. */
const STYLE_PRIX = {
  possession:{ vite:.7,  t:"🐢 long à installer" },
  pressing:  { vite:1,   fr:-.9, t:"🫁 des jambes en moins chaque semaine" },
  bloc:      { vite:1.2, stade:-.7, t:"📣 le stade s'ennuie" },
  contre:    { vite:1,   ligne:'def', t:"🛡️ la défense court toute la partie, elle s'use" },
  direct:    { vite:1.3, ligne:'mil', t:"🧭 le milieu regarde passer le ballon" },
};
function cStrat(){
  if (!S.strat || S.strat.club !== S.club.nom)
    S.strat = { club: S.club.nom, s: S.grp.ch && S.grp.chClub === S.club.nom && S.grp.ch.pressing >= 30 ? 'pressing'
      : styleDe(cStyleClub(S.club.nom).adn), niv: {}, j: null };
  return S.strat;
}
function cPoserStrat(id, v){ const st = cStrat(), ch = cCh(); st.s = id; ch.style = v; st.j = S.journee; st.an = S.annee; }
function cMaitrise(){ return clamp(cCh().style, 20, 92); }
/* Ce qu'on vaudrait dans ce style si on y passait maintenant. */
function cNivStyle(id){
  const st = cStrat(); if (id === st.s) return cMaitrise();
  return Math.max(C_STYLE_DEPART, st.niv[id] || 0, id === cStyleClub(S.club.nom).adn ? 50 : 0);
}
function cChoisirStrat(id){
  const st = cStrat(), ch = cCh();
  if (STYLE_BAT[id] && id !== st.s){
    const v = cNivStyle(id); st.niv[st.s] = ch.style; delete st.niv[id];
    st.s = id; ch.style = v;
    jrn('semaine', `On change de jeu : ${STYLES_ADV[id].nom}.`);
  }
  st.j = S.journee; st.an = S.annee;
  S.ecran = 'csemaine'; sauver(); rendre();
}
/* Les adversaires jusqu'au prochain choix, dans l'ordre. */
function cProchains(){
  const f = J_STRAT.find(j => j > S.journee) || JOURNEES;
  return Array.from({ length: f - S.journee }, (_, k) => adversaire(S.journee + k));
}
/* Leur jeu de toujours compte le plus, la touche de leur entraîneur un peu (`C_PART_ADN`). */
function cBilanStyle(id, l){
  let bat = 0, perd = 0, net = 0;
  l.forEach(e => { const r = cStyleClub(e.nom), d = duelStyles(id, styleDe(r.adn)) * C_PART_ADN + duelStyles(id, styleDe(r.touche)) * (1 - C_PART_ADN);
    net += d; if (d > .35) bat++; else if (d < -.35) perd++; });
  return { bat, perd, net };
}
/* La porte vers la semaine : on y passe toujours par ici, pour que le choix du style ne
   dépende pas de l'écran d'où l'on vient (préparation, trêve, mercato, appel). */
function cVersSemaine(){
  const st = cStrat();
  const du = J_STRAT.includes(S.journee) && !(st.j === S.journee && st.an === S.annee);
  S.ecran = du && !SIM ? 'cstrat' : 'csemaine'; sauver(); rendre();
}
function cVivreStrat(){
  const st = cStrat(), p = STYLE_PRIX[st.s];
  Object.keys(st.niv).forEach(k => st.niv[k] *= .985);
  if (p.fr) S.grp.fr = clamp(S.grp.fr + p.fr, 0, 100);
  if (p.stade) S.liens.supporters = clamp(S.liens.supporters + p.stade);
  if (p.ligne) bougerLigne(p.ligne, -.45);
}
/* Des cartes pour le banc d'essai, qui choisit par identifiant. */
function cIdsSemaine(){
  return ['prep0', 'prep1', ...CTRAVAUX.map(c => 'ch:' + c.id), 'repos'];
}

/* Ce que la semaine coûte, et ce qu'elle rend. Un match prend 11 points de
   fraîcheur au groupe, un mercredi européen 7 de plus, et une journée en rend 9,6 —
   donc un calendrier chargé descend tout seul, et c'est au coach de décider quand
   il lâche du lest. */
/* CALIBRÉ PAR LA MESURE, et la première version était fausse. À 9,6 de
   récupération pour 11 de match, le net hebdomadaire était négatif **quelle que
   soit** la semaine choisie : mesuré sur deux saisons, le groupe était collé à 0 de
   la vingtième journée à la fin, donc la décision de la semaine ne coûtait plus
   rien — il n'y avait plus rien à dépenser. À 10,5, une semaine de repos sur trois
   tient la fraîcheur à plat (−5,5 −4,5 +10,5 = +0,5) : on peut donc tout tenir, à
   condition de lâcher du lest régulièrement, et une saison européenne (−7 de plus
   le mercredi) ne se tient pas sans rotation. C'est l'arbitrage. */
const C_MATCH_FR = 11, C_MERCREDI_FR = 7, C_RECUP_FR = 10.5;
/* LA SEMAINE ATHLÉTIQUE N'AVAIT AUCUNE CONTREPARTIE, et le banc d'essai l'a dit :
   29,2 points et 15,8ᵉ place contre 37,7 et 12,8 pour la meilleure ligne, pour une
   trace de 0,7. La cause était mécanique et je ne l'avais pas vue : `bougerForme()`
   est borné à ±5, donc la forme de tout le groupe **saturait au bout de cinq
   semaines** et les vingt-neuf suivantes étaient du coût pur.
   Ce qu'elle construit maintenant, c'est la **condition du groupe** — et c'est la
   formulation que le propriétaire avait lui-même donnée pour le physique du
   joueur·euse le 30/09 (« il ne faut pas qu'un entraînement de physique augmente la
   fraîcheur ; il faut qu'il augmente la vitesse de récupération »). Deux effets
   nommés, aucun sur la fraîcheur du jour : on récupère plus vite entre deux
   journées, et on se blesse moins. Elle s'en va si on ne l'entretient pas. */
const C_ATHLE_MAX = 6, C_ATHLE_OUBLI = .82;
/* La condition se construit de deux façons : un coup de fouet (la préparation d'été,
   un stage à la trêve) qui s'en va vite, et le chantier, qui tient. */
function cCondition(){ return clamp((S.grp.athle || 0) + chEff(cCh().condition) * C_ATHLE_MAX, 0, C_ATHLE_MAX); }
function cRecup(){ return C_RECUP_FR * (1 + cCondition() * .08)
  * cStaffVal('prepaPhys', [1.03, 1.08, 1.14, 1.21, 1.27], 1); }

function cNouvellePartie(c){
  const base = {}; CAXES.forEach(a => base[a] = 50);
  Object.entries(c.origine.axes).forEach(([a, v]) => base[a] = clamp(base[a] + v));
  const q = pick(CQUALITES);
  const f = pick(CDEFAUTS.filter(x => x.axe !== q.axe));
  base[q.axe] = clamp(base[q.axe] + 15);
  base[f.axe] = clamp(base[f.axe] - 15);
  const plafond = {}; CAXES.forEach(a => plafond[a] = ri(CPOT_MIN, CPOT_MAX));
  const socle = {}; CAXES.forEach(a => socle[a] = Math.min(50 + (c.origine.axes[a] || 0), base[a]));
  const pic = { ...base };
  const ligue = creerLigue(c.annee);
  /* ON NE CONFIE PAS UN GRAND CLUB À UN DÉBUTANT. Le premier banc est dans le bas
     du tableau — c'est là qu'on commence, et c'est ce qui donne un sens à la
     première saison : survivre. */
  const club = ligue.equipes[ri(ligue.equipes.length - 5, ligue.equipes.length - 1)];
  S = {
    v: VERSION, mode: 'coach', annee: c.annee, division: 1, pays: 'FR', argent: 0, salaire: 0,
    moi: { nom: c.nom, age: ri(36, 46), base, boost: { jeu:0, groupe:0, banc:0, reseau:0 },
      plafond, socle, pic, an0: { ...base }, u0: c.origine.u0,
      origine: c.origine.id, ambition: c.ambition.id,
      qual: { id:q.id }, def: { id:f.id } },
    club: { nom: club.nom, force: club.force },
    equipe: [], concurrents: [],
    ligue, lignes: { def:50, mil:50, att:50 },
    liens: { president:56, direction:50, supporters:46, presse:50 },
    grp: { fr: 100, plan: 0, athle: 0 },
    vie: { proches: 58, chantiers: [], gagne: 0, gagneAvant: 0, salaire0: 0, grosFait: false, prochesPlancher: 0 },
    journee: 0, arrets: 0, saisonsClub: 0, vire: null, serie: [],
    coupe: { vivant:true, tour:0, hist:[], gagnee:false },
    euro: { engage:false, vivant:true, tour:0, pts:0, hist:[], gagnee:false },
    semaine: null, seance: null, match: null, dernier: null, arret: null, annexe: null,
    stats: { j:0, v:0, n:0, d:0, bp:0, bc:0, decisions:0 },
    journal: [], ecran: 'csemaine',
  };
  Object.entries(c.origine.liens || {}).forEach(([k, v]) => {
    if (k === 'vestiaire') LIGNES.forEach(l => S.lignes[l] = clamp(S.lignes[l] + v));
    else S.liens[k] = clamp((S.liens[k] || 50) + v);
  });
  S.ligneRef = { ...S.lignes };
  cLireEffectif(true);
  cPoserObjectif();
  cPoserPlafond();
  poserSalaire(cSalaire());
  S.ccontrat = 2;
  cStaff();
  S.vie.anVie = S.annee;
  jrn('debut', `${S.moi.nom}, entraîneur·euse de ${S.club.nom}. ${nomDivision()}, objectif ${S.objectif}ᵉ.`);
  /* LA PREMIÈRE SAISON A SON MERCATO AUSSI. Un entraîneur qui signe recrute — et
     faire attendre trente-quatre journées avant de montrer ce qu'il appelle sa partie
     préférée du mode serait le pire ordre possible. */
  cOuvrirMercato(false);
  return S;
}

/* ---------------- l'effectif, qui est celui du club ---------------- */
/* UN ENTRAÎNEUR·EUSE N'A PAS DE CONCURRENT À SON POSTE : il a un effectif. Les
   vingt-deux joueurs de son club sont **ceux de la ligue** — ceux qu'on lit au
   classement, ceux que le marché déplace — et non un groupe tiré au sort pour
   l'occasion. `S.concurrents` reste vide : c'est ce qui fait que tout le code
   partagé (le onze du jour, les notes, les changements) marche sans savoir qu'il
   n'y a personne qui s'appelle « moi ». */
/* LE PARAMÈTRE QUI RÉPARE UNE RÉGRESSION (le propriétaire, 05/10/2026 : « à chaque
   mise à jour je prends les stats de mes joueurs »). La remise à zéro de la saison a
   été posée ici le 04/10 — mais `demarrer()` appelle `cLireEffectif()` **à chaque
   chargement de page**, donc chaque mise en ligne effaçait les statistiques, la forme,
   les blessures, les suspensions et les rancunes de tout le groupe. Elle ne vaut que
   pour un été (`cOuvrirEte`, `cDemarrerSaison`), une signature ailleurs ou une partie
   neuve ; la relecture d'une sauvegarde ne touche à rien. */
function cLireEffectif(neuf){
  const e = monClub(); if (!e) return;
  const avant = {}; (S.equipe || []).forEach(j => avant[j.nom] = j);
  const l = [];
  e.sq.forEach(j => {
    const old = avant[j.n];
    if (old){ old.age = j.a; old.niv = neuf ? Math.round(j.v) : j.v; old.pot = j.t; old.poste = j.p; l.push(old); }
    else l.push({ nom:j.n, poste:j.p, age:j.a, niv: Math.round(j.v), pot:j.t,
      forme:0, blesse:0, susp:0, prog:0, note:null, centre: j.c ? true : undefined, pret: j.pr });
  });
  S.equipe = l; S.concurrents = [];
  /* LA SAISON REPART DE ZÉRO, et elle ne le faisait pas. `relireClubSq()` remet les
     compteurs du joueur·euse chaque été ; ici rien ne les touchait, donc la moyenne
     et les buts affichés dans l'effectif étaient ceux de **toute la carrière** du
     joueur, pas de la saison. Trouvé en branchant les stats de l'effectif
     (04/10/2026) : sans cette ligne, « 23 buts » ne voulait rien dire. */
  if (neuf) S.equipe.forEach(j => { garderSaisonPassee(j); j.forme = 0; j.blesse = 0; j.susp = 0; j.rancune = 0;
    j.charge = 0; j.attente = 0; j.sec = 0; delete j.casse; j.note = null; j.noteR = null; j.sum = 0; j.nb = 0; j.sW = 0; j.sumR = 0; j.nbR = 0;
    j.sB = 0; j.sP = 0; j.sJ = 0; j.sRC = 0; j.sMin = 0; j.sOc = 0; zeroGardien(j); delete j.conge; });
  delete S.equipe.monte;
  /* Le gamin qui monte : le plus prometteur de ceux qui ne sont pas encore du onze. Il reste
     le même toute la saison ; recharger la page ne le change plus. */
  if (neuf || !S.equipe.some(j => j.monte)){
    S.equipe.forEach(j => delete j.monte);
    const petits = S.equipe.filter(j => j.age <= 22 && j.poste !== 'G' && !j.pret), hors = petits.filter(j => !cDuOnze(j));
    const jeune = (hors.length ? hors : petits).sort((a, b) => a.age - b.age || (b.pot || b.niv) - (a.pot || a.niv))[0];
    if (jeune) jeune.monte = true;
  }
  S.club.force = e.force;
}
function cSyncEffectif(){
  const e = monClub(); if (!e || !S.equipe.length) return;
  e.sq = S.equipe.map(j => { if (j.pot == null) j.pot = potDe(j.niv, j.age);
    return { n:j.nom, p:j.poste, a:j.age, v:j.niv, t:j.pot, c: j.centre ? 1 : undefined, pr: j.pret }; });
  e.force = forceEffectif(e.sq);
  S.club.force = e.force;
}

/* ---------------- les axes ---------------- */
function cAxe(a){ return clamp(S.moi.base[a] + S.moi.boost[a], 0, 100); }
function cPlafondReel(a){
  const autres = CAXES.filter(x => x !== a).map(x => S.moi.base[x]);
  return Math.min(S.moi.plafond[a], autres.reduce((s, v) => s + v, 0) / autres.length + 25);
}
function cBougerAxe(a, d){
  if (!d) return;
  const v = S.moi.base[a];
  S.moi.base[a] = d > 0 ? Math.min(clamp(v + d), cPlafondReel(a))
    : Math.max(clamp(v + d), S.moi.socle[a]);
  if (S.moi.base[a] > (S.moi.pic[a] || 0)) S.moi.pic[a] = S.moi.base[a];
}
/* LE MÉTIER S'APPREND EN MATCH, PAS EN SÉANCE (21/12/2026). Une séance travaille
   l'équipe ; toi, tu progresses de ce que tu vis le samedi. Chaque match rapproche
   les quatre axes de leur plafond, d'autant plus qu'ils en sont loin. La moyenne
   d'une saison vaut à peu près l'ancienne trace des séances. */
function cExperience(){
  const tete = (S.lectureDure ? .65 : 1) * (gLa('mentor') ? 1.12 : 1);
  CAXES.forEach(a => {
    const marge = Math.max(0, cPlafondReel(a) - S.moi.base[a]) / 100;
    cBougerAxe(a, C_EXP * tete * marge);
  });
}
/* Ce que ton vestiaire amortit : une mauvaise série coûte moins de confiance quand
   le groupe tient. Jamais les gains — comme le mental du joueur·euse. */
function cEncaisse(){ return clamp((cAxe('groupe') - 50) / 50, -1, 1); }
function cCoutPresident(pts, raison){
  const p = pts * (1 - clamp(cEncaisse(), -.5, .8) * .5);
  S.liens.president = clamp(S.liens.president - p);
  S.derniereRaison = raison || null;
  return p;
}
/* UNE CONFIANCE AU PLAFOND N'EST PLUS UNE TENSION (le propriétaire, 13/10/2026, son
   journal de treize saisons à l'appui : président 100, direction 100, presse 94,
   supporters 97 — et ses deux renvois tous les deux dans les deux premières saisons,
   donc onze saisons sans le moindre risque). La cause n'est pas le coût d'une
   défaite, c'est que les gains s'empilaient sans frein : la fin de saison seule rend
   +20 à qui finit premier avec une coupe, et `clamp` posait le reste à 100 chaque
   juin. Les gains sont donc **amortis par ce qu'il te donne déjà** — un président à
   100 n'a plus rien à t'offrir. C'est l'asymétrie validée le 22/09 (seuls les gains
   s'usent) prise un cran plus loin.
   **ET SEULEMENT CELUI-LÀ**, mesuré : amortir aussi le gain d'une victoire fait tomber
   l'équilibre de la saison de 65 à 51, et un **bon** entraîneur se faisait alors
   remercier **5,6 fois par carrière au lieu de 0,7** — une porte à tambour, c'est-à-dire
   l'excès inverse. Le point fixe d'une saison (1,7 par victoire contre un oubli de 3,5 %)
   le posait déjà à 67 tout seul : les 98 venaient de juin, et c'est juin qu'on amortit.
   À 67, où un entraîneur qui gagne vit, une saison parfaite vaut encore 69 % de ses
   vingt points ; à 100 elle n'en vaut plus le quart, donc le plafond n'est plus
   atteignable et il reste toujours de quoi tomber. */
function cGainPresident(v){
  return v * clamp(1 - (S.liens.president - 48) / 62, .25, 1);
}

/* Le vestiaire fait monter les ententes plus vite et les retient quand elles
   tombent : c'est son effet de football, et il est mesurable. */
function cBougerLigne(k, v){
  if (!v) return;
  const g = (cAxe('groupe') - 50) * C_GROUPE, h = chEff(cCh().cohesion) * C_COH_AMP;
  bougerLigne(k, v > 0 ? v * (1 + g) * (1 + h) : v / (1 + Math.max(0, g)) / (1 + h));
}
/* Parler leur langue : à l'étranger, ce qui rapproche le groupe porte un quart de plus. */
function cAEtranger(){ return (S.pays || 'FR') !== (S.natal || 'FR'); }
function cBougerVestiaire(v){
  const k = v > 0 && aCPetite('langue') && cAEtranger() ? 1.25 : 1;
  LIGNES.forEach(l => cBougerLigne(l, v * k)); }

/* ---------------- le contrat, l'objectif, le salaire ---------------- */
/* L'OBJECTIF EST CE QUI TE JUGE, ET IL EST DIT AVANT LA PREMIÈRE JOURNÉE. En 1.0
   il pouvait être durci en silence (« l'offre disait 10ᵉ, la saison jouait 6ᵉ ») :
   ici il découle du rang de ton effectif dans le championnat, et il est écrit. */
function cRangEffectif(){
  const l = S.ligue.equipes.slice().sort((a, b) => b.force - a.force);
  return l.findIndex(e => e.nom === S.club.nom) + 1;
}
function cPoserObjectif(){
  const r = cRangEffectif(), N = S.ligue.equipes.length;
  /* On te demande un peu mieux que ce que vaut ton groupe : deux places, et jamais
     plus bas que le maintien. C'est ce petit écart qui rend une saison tendue. */
  /* Une promesse de patience se tient dans le seul endroit où elle peut se tenir :
     ce qu'on te demande en août. Elle s'use d'une saison à l'autre — trois ans, et
     après on te juge comme les autres. */
  S.objectif = clamp(Math.round(r - 2 + (S.douce || 0)), 1, N - MONTEES);
  if (S.douce) S.douce = Math.max(0, S.douce - 1);
  S.objPromis = S.objectif;
  /* UN OBJECTIF QUI NE BOUGE PLUS NE DEMANDE PLUS RIEN (le propriétaire, 13/10/2026 :
     objectif 1ᵉ six saisons de suite, atteint six fois). Quand on est premier et qu'on
     l'a tenu, le président ne peut plus demander mieux au classement — alors il demande
     ailleurs, et c'est tout ce qui reste à gagner : la coupe, ou l'Europe. Il se juge
     en juin comme le classement.
     On lit la saison précédente dans la carrière et non dans `S.bilan`, qui est remis à
     null juste avant cet appel. */
  S.objectifPlus = null;
  const prec = ((S.carriere && S.carriere.annees) || []).slice(-1)[0];
  if (S.objectif === 1 && (S.division || 1) === 1 && prec && !prec.vire
      && prec.pos === 1 && prec.div === 1 && prec.club === S.club.nom)
    S.objectifPlus = (S.euro && S.euro.engage && Math.random() < .5) ? 'europe' : 'coupe';
  /* LES OBJECTIFS DE COUPE ET D'EUROPE (le propriétaire, 22/12/2026 : « l'objectif de la
     saison, ça peut être 9ᵉ du championnat, au moins les quarts de finale de la coupe, et
     passer le premier tour de la Coupe d'Europe »). Ils suivent ce que vaut ton groupe
     dans le championnat, comme l'objectif de place, et ce sont eux qui disent en juin ce
     que la saison a rapporté au club. La coupe se compte en tours franchis
     (`S.coupe.tour`), l'Europe en paliers (`niveauEuro()`, europe.js). */
  // un club de deuxième division croise ceux de l'élite : on lui en demande un tour de moins
  S.objCoupe = Math.max(1, (r <= 2 ? 3 : r <= 5 ? 2 : 1) - ((S.division || 1) > 1 ? 1 : 0));
  S.objEuro = (S.euro && S.euro.engage) ? (r <= 2 ? 2 : 1) : null;
}
const C_MOT_COUPE = ["les seizièmes", "les huitièmes", "les quarts", "les demi-finales", "la finale", "le trophée"];
function cNiveauCoupe(){ const c = S.coupe || {}; return c.gagnee ? 5 : (c.tour || 0); }
/* Les objectifs de la saison, en une phrase (la fiche, le journal, le bilan). */
function cObjectifsTexte(){
  const p = [`${S.objectif}ᵉ`];
  if (S.objCoupe != null) p.push(`au moins ${C_MOT_COUPE[S.objCoupe]} de la coupe`);
  if (S.objEuro != null) p.push(`${motObjEuro(S.objEuro)} en Europe`);
  return p.length > 1 ? p.slice(0, -1).join(', ') + ' et ' + p[p.length - 1] : p[0];
}
/* `pays` est facultatif : sans lui on lit celui où tu entraînes. */
/* LE BANC SE PAIE EN PART DE LA MASSE SALARIALE (le propriétaire, 23/12/2026 : « tu me
   recommandes quoi pour le salaire des coachs dans les petits clubs ? »). La courbe à soi
   ci-dessous ne regardait pas ce que le club paie ses joueurs : mesuré, un coach touchait
   179 % de la masse d'un club de force 42 et 3 % de celle d'un grand. Un entraîneur vaut une
   part de ce que son club met sur le terrain — 3,5 % au départ, jusqu’à 6 % avec un palmarès —
   modulée par la presse, avec un plancher un peu au-dessus du salaire minimum de la division. */
const C_PART_MASSE = .035, C_PART_PALMARES = .025;
function cSalaireDe(force, div, presse, pays){
  const c = S.carriere || { titres:0, coupes:0 };
  const masse = salaireDe(force, 27, force, div || 1, pays || S.pays || 'FR', true)
    * (1 + Math.exp(-8 * C_SAL_ECART)) * C_CAP_EFFECTIF / 2;
  const part = C_PART_MASSE + Math.min(C_PART_PALMARES, (c.titres || 0) * .005 + (c.coupes || 0) * .002);
  const x = masse * part * clamp(1 + ((presse == null ? 50 : presse) - 50) * .006, .8, 1.15);
  return Math.round(Math.max(1.2 * salaireMin(div || 1, 40, pays || S.pays || 'FR'), x) * 1000) / 1000;
}
function cSalaire(){
  return cSalaireDe(S.club.force, S.division || 1, S.liens.president);
}
/* CE QUE LE TRAVAIL A DONNÉ, COMPTÉ MATCH APRÈS MATCH : avec le chantier en place d'un côté, sans
   de l'autre. Aucune estimation, seulement ce qui s'est passé cette saison dans ce club. */
function cTrav(){
  if (!S.trav || S.trav.an !== S.annee || S.trav.club !== S.club.nom)
    S.trav = { an:S.annee, club:S.club.nom, v:{}, prep:{ bon:[0, 0], faux:[0, 0], sans:[0, 0] }, jeunes:{} };
  return S.trav;
}
function cNoterTravail(m){
  const T = cTrav(), ch = cCh(), nos = m.evs.filter(e => e.type === 'but' && e.nous), oc = m.nbOcc || { n:0, e:0 };
  const v = { arretes:[nos.filter(e => e.cpa).length, 0],
    condition:[nos.filter(e => e.min > 75).length, m.evs.filter(e => e.type === 'but' && !e.nous && e.min > 75).length],
    style:[oc.n, oc.e], cohesion:[vestiaire() - (T.vest == null ? vestiaire() : T.vest), 0] };
  T.vest = vestiaire();
  Object.entries(v).forEach(([id, [a, b]]) => {
    const l = T.v[id] = T.v[id] || { on:[0, 0, 0], off:[0, 0, 0] }, z = l[ch[id] >= C_CH_PALIER ? 'on' : 'off'];
    z[0]++; z[1] += a; z[2] += b;
  });
  if (m.mer) return;
  const z = T.prep[m.prep ? (m.prep.bon ? 'bon' : 'faux') : 'sans'];
  z[0]++; z[1] += m.bn > m.be ? 3 : m.bn === m.be ? 1 : 0;
}
/* La force de ton équipe un samedi. C'est la seule formule, et tout l'écran en
   découle : quatre contributions nommées, pour qu'aucun chiffre affiché n'existe
   sans conséquence. L'avantage du terrain vaut 2,40 — c'est l'étalon. */
/* LA FORME DU ONZE (le propriétaire, 21/12/2026 : « les entraînements
   individuels… leur utilisation elle avait plus trop d'impact sur les
   joueurs »). Il avait raison, et c'était pire qu'il ne le pensait : la forme
   d'un joueur ne servait **qu'à choisir le onze**, jamais à la force de
   l'équipe. Les individuels montaient la forme de trois joueurs de +3,4 et
   samedi n'en savait rien — mesuré, 0,99 point par match en ne faisant que ça,
   contre 1,05 pour la vidéo, c'est-à-dire du bruit. La forme moyenne du onze
   entre maintenant dans la force, centrée sur ce qu'un onze porte d'habitude
   (0,4 : le coach choisit déjà ceux qui vont bien). À .55, des individuels
   chaque semaine valent en régime ce que vaut la vidéo chaque semaine. */
const C_FORME_ONZE = .3, C_FORME_REF = .4;
function cFormeOnze(onze){
  if (!onze || !onze.length) return 0;
  const f = onze.map(x => ((x.ref || x).forme) || 0);
  return (f.reduce((a, b) => a + b, 0) / f.length - C_FORME_REF) * C_FORME_ONZE;
}
function cForce(ecart, fo, af){
  return S.club.force + (ecart || 0) + (fo || 0) + (af || 0)
    + (vestiaire() - 50) * .04
    + (cAxe('jeu') - 50) * C_JEU
    + (S.grp.plan || 0) + mgrForce()
    + cJambes();
}
/* DES JAMBES VIDES COÛTENT PLUS QUE LA PRÉPARATION NE RAPPORTE : sous 40, chaque point
   pèse trois fois plus. C'est le garde-fou qui empêche « préparer chaque semaine » de
   gagner — le propriétaire l'avait posé lui-même (« c'est beaucoup plus fatigant pour
   les muscles »). */
/* LES JAMBES REVIENNENT D'AUTANT PLUS VITE QU'ELLES SONT VIDES, ET ÊTRE FATIGUÉ SE PAIE (le
   propriétaire, 28/12/2026 : « ils sont souvent vidés… et on peut être vraiment dans la case
   fatigué et avoir de bonnes performances »). Mesuré : en ne faisant presque que des chantiers,
   « vidés » 38 % des semaines dans un petit club et 53 % dans un grand, et autant de points
   vidé que frais. Une semaine rendait juste ce que coûte un match, donc tout le reste creusait
   jusqu'à zéro. Le rappel (`C_JAMBES_RAPPEL`, sous 70) donne à chaque façon de travailler son
   niveau de fatigue ; la pente sous 60 fait que ce niveau compte samedi. */
const C_JAMBES_RAPPEL = .2, C_JAMBES_PENTE = .055;
function cJambes(){ return (S.grp.fr - 80) * .022 - Math.max(0, 60 - S.grp.fr) * C_JAMBES_PENTE; }
function cDetailForce(ecart, fo, af, duel, ter){
  return [
    { k:'effectif', t:"L'effectif", v: S.club.force },
    { k:'groupe', t:"Le vestiaire", v: (vestiaire() - 50) * .04 },
    { k:'jeu', t:"Ton jeu", v: (cAxe('jeu') - 50) * C_JEU },
    { k:'plan', t:"La préparation de samedi", v: S.grp.plan || 0 },
    { k:'bases', t:"Les bases reprises à temps", v: mgrForce() },
    { k:'jambes', t:"Les jambes du groupe", v: cJambes() },
    { k:'infirmerie', t:"Qui joue, qui manque", v: ecart || 0 },
    { k:'forme', t:"La forme du onze", v: fo || 0 },
    { k:'profils', t:"Des joueurs faits pour ton style de jeu", v: af || 0 },
    { k:'duel', t:"Ton style de jeu contre le leur", v: duel || 0 },
    { k:'terrain', t:"La taille de ton terrain", v: ter || 0 },
  ];
}

/* ---------------- la semaine ---------------- */
function cChoisirSemaine(id){
  const vise = cViseMer(), p = cPrepSem(vise), st = STYLES_ADV[p.style];
  const mercredi = !!matchAnnexe(S.journee);
  S.semaine = id; S.grp.plan = 0; S.grp.planMer = 0; S.prep = null;
  cFigerCompo();
  let nom = '', txt = '';
  if (id === 'prep0' || id === 'prep1'){
    const k = id === 'prep0' ? 0 : 1, r = st.rep[k];
    S.grp.fr = clamp(S.grp.fr - C_PREP_FR * (mercredi ? C_PREP_COUPE : 1), 0, 100);
    const v = C_PREP[r.pari ? 'pari' : 'sur'];
    S.grp[vise ? 'planMer' : 'plan'] = (k === p.bonne ? v.bon : v.faux) * (p.ex ? C_PREP_EX : 1);
    S.prep = { style: p.style, k, bon: k === p.bonne, suivi: k === p.hint, muet: !!p.doute, mer: vise, pari: !!r.pari, adv: p.adv, coach: p.coach };
    nom = `Préparer ${vise ? 'mercredi' : 'samedi'} : ${r.l.toLowerCase()}`;
    txt = `Trois séances sur une seule idée contre ${st.nom} : ${r.l.toLowerCase()}. Ils l'ont dans la tête — et dans les jambes.`
      + (vise ? ` Samedi, lui, n'a pas été préparé.` : mercredi ? ` Avec mercredi par-dessus, la semaine a été lourde.` : '');
  } else if (id.startsWith('ch:')){
    const c = CTRAVAUX.find(x => 'ch:' + x.id === id) || CTRAVAUX[0];
    const ch = cCh(), avant = ch[c.id];
    ch[c.id] = cChSeance(avant);
    const tient = semainesAuDessus(cChApres(c.id, ch[c.id]), c.id), dure = tient >= JOURNEES - S.journee - 1 ? "jusqu'en juin" : `encore ${tient} semaine${tient > 1 ? 's' : ''} après celle-ci`;
    S.grp.fr = clamp(S.grp.fr - cCoutCh(c.id), 0, 100);
    nom = c.nom;
    txt = avant >= C_CH_PALIER ? `C'était déjà en place, et ça le reste. Sans y retoucher, ça tient ${dure}.`
      : tient ? `C'est en place : ça paiera à chaque match. Sans y retoucher, ça tient ${dure}.`
      : motChantier(avant) !== motChantier(ch[c.id]) ? `Une semaine de plus sur ${nom.charAt(0).toLowerCase() + nom.slice(1)} : ${motChantier(ch[c.id])}.`
      : `Une semaine de plus sur ${nom.charAt(0).toLowerCase() + nom.slice(1)}. Ça avance, ça ne se voit pas encore.`;
    txt += ` Rien de spécial pour samedi.`;
  } else {
    S.semaine = 'repos';
    S.grp.fr = clamp(S.grp.fr + 11, 0, 100);
    nom = "Une semaine de récupération";
    txt = `Soins, bains froids, séances légères. Samedi, ils ont des jambes.`;
  }
  S.seance = { id: S.semaine, nom, texte: txt };
  jrn('semaine', `${nom}.`);
  /* MERCREDI AVANT SAMEDI, comme pour le joueur·euse : le match de coupe ou
     d'Europe se joue avant qu'on pose le groupe du week-end, donc ses jambes
     entrent dans le onze de samedi. C'est là qu'est l'arbitrage de la rotation. */
  /* LE MERCREDI SE JOUE (le propriétaire, 23/12/2026 : « étant donné que la Coupe
     et l'Europe, c'est devenu un objectif à part entière, il faut qu'on puisse jouer
     le match à part entière aussi, comme les matchs du week-end »). Mêmes situations
     de match, même mi-temps, même film ; le banc d'essai garde la simulation d'un
     coup, pour ne pas mesurer des décisions qu'il ne prend pas. */
  const info = matchAnnexe(S.journee); const joue = !!info && !SIM;
  S.annexe = info && !joue ? cJouerAnnexe(info) : null;
  if (S.annexe) cFigerCompo(true);
  if (joue) return cLancerMatch(info);
  cApresSemaine();
}
function cApresSemaine(){ cPoserEquipeDuJour(); cOuvrirArrets(); }
/* ================== LA COMPOSITION ==================
   (le propriétaire, 27/12/2026 : « choisir la composition d'équipe, mais avec plusieurs
   presets. Tu fais jouer ton meilleur 11 possible, ou tu fais tourner, ou tu fais jouer
   les jeunes… choisir l'équipe, quand on est entraîneur, c'est à plus d'importance. Il
   n'y a aucun moment, en fait »). Trois façons de composer, une quatrième les semaines de
   coupe ou d'Europe. On choisit une idée, pas onze noms ; l'écran nomme qui sort et qui
   entre avant le clic, et c'est ce onze-là qui joue.
   CE QUI EN FAIT UN CHOIX : chaque joueur a sa propre fatigue (`j.charge`). Un titulaire
   qui enchaîne perd un peu de son niveau et se blesse plus ; un remplaçant qui ne commence
   jamais perd sa forme. Le meilleur onze est donc le meilleur samedi, et l'est de moins
   en moins si on ne touche à rien. */
const CCOMPOS = [
  /* TROIS IDÉES, ET CHACUNE LIT UNE SEULE CHOSE (le propriétaire, 01/01/2027 : « les plus forts,
     c'est ceux qui ont le plus haut niveau. L'équipe la plus en forme, c'est celle qui a la
     meilleure forme… les personnes qui n'ont pas de jambes, ils devraient pas jouer, vu que la
     stratégie, c'est de prioriser ceux qui ont des jambes »). « Faire tourner » ne lisait pas les
     jambes : il faisait entrer ceux qui attendaient depuis trois matchs, et quand personne
     n'attendait, les mêmes rejouaient. La forme et les jambes sont les jauges de l'effectif :
     ce que l'écran montre est ce qui décide. À jauge égale, le meilleur joue. */
  { id:'mieux', ico:'⭐', nom:"Le plus fort" },
  { id:'forme', ico:'🔥', nom:"Le plus en forme" },
  { id:'attente', ico:'🔄', nom:"Faire tourner" },
];
const COMPO_AVANT = { style:'mieux', tourner:'forme', jeunes:'attente', mercredi:'attente' };   // une sauvegarde d'avant
/* DEUX MATCHS, DEUX ONZE (le propriétaire, 28/12/2026 : « les matchs s'enchaînent entre la
   journée de coupe ou d'Europe, et du coup je peux pas changer de onze entre le premier et
   le deuxième »). Un seul choix, fait le lundi, décidait des deux. Celui de mercredi
   (`S.compoMer`) se prend sur l'écran de la semaine, celui de samedi (`S.compo`) après le
   match, quand on sait qui est fatigué et qui s'est blessé (écran `csamedi`). */
function cCompoDe(mer){
  let id = mer ? S.compoMer || S.compo : S.compo;
  id = COMPO_AVANT[id] || id;
  return CCOMPOS.find(x => x.id === id) || CCOMPOS[0];
}
function cChoisirCompo(id, mer){ if (mer) S.compoMer = id; else S.compo = id; sauver(); rendreSurPlace(); }
/* La fatigue d'un joueur : un match entier en ajoute 1, une semaine en retire C_CHARGE_REPOS.
   Mesurée en matchs, elle ne pèse qu'au-delà de deux. */
const C_CHARGE_REPOS = .5, C_CHARGE_PAUSE = 1, C_CHARGE_MAX = 9, C_CHARGE_SEUIL = 2, C_CHARGE_POIDS = .7, C_USURE_REF = .6;
function cUsure(j){ return Math.max(0, ((j && j.charge) || 0) - C_CHARGE_SEUIL) * C_CHARGE_POIDS; }
/* Ceux d'en face enchaînent aussi : on compare ta fatigue à celle d'une équipe normale
   (`C_USURE_REF`), sinon la fatigue coûtait 0,1 point par match à tout le monde (mesuré). */
/* Les deux jauges de l'effectif, et leur cran de un à cinq : le même calcul que le dessin. */
const cJambesDe = j => clamp(100 - ((j && j.charge) || 0) * 18), cFormeDe = j => clamp(50 + ((j && j.forme) || 0) * 10);
const cCran = v => v <= 0 ? 0 : clamp(Math.ceil(v / 20), 1, 5);
const C_ATT_N = 4, C_ATT_MIN = 3, C_JEUNE_AGE = 22, C_JEUNE_MATCH = .3;
// depuis combien de matchs il n'a pas commencé (`attente` vaut un juste après un match commencé)
function cAttend(j){ return Math.max(0, ((j && j.attente) || 0) - 1); }
/* Le meilleur onze disponible, sans tirage : ce que l'écran montre est ce qui joue. Le niveau,
   et rien d'autre. Avec `jour`, la forme du moment compte aussi : c'est l'étalon de la force. */
function cBase(jour){
  const g = groupe().filter(x => x.dispo), v = x => jour ? x.niv : x.ref.niv;
  const par = {};
  Object.keys(FORMATION).forEach(po => par[po] = g.filter(x => x.poste === po).sort((a, b) => v(b) - v(a)));
  return { par, onze: Object.entries(FORMATION).flatMap(([po, n]) => par[po].slice(0, n)) };
}
/* ================== TA PAROLE ==================
   (le propriétaire, 28/12/2026 : « il y a des joueurs qui me demandent de leur promettre
   qu'ils vont jouer, sinon ils partent… un des aspects qui te fait douter, c'est quand la
   décision, elle impacte aussi les autres »). « Promettre qu'il jouera tout » n'était
   vérifié par rien. Une parole se compte maintenant match après match, elle prend la place
   de quelqu'un qui a un nom, et elle se règle : tenue, il prolonge ; trahie, il part libre
   en juin et le vestiaire l'apprend. Celui qui a payé peut partir aussi. */
const C_PAROLE = { sur:8, but:6, max:2, debut:4, fin:25, ecart:9 };
function cJoueur(nom){ return (S.equipe || []).find(j => j.nom === nom); }
function cParoles(){ return (S.paroles || []).filter(p => cJoueur(p.nom)); }
function cCredit(){ return S.credit == null ? 60 : S.credit; }
function cBougerCredit(v){ S.credit = clamp(cCredit() + v); }
// celui qui perdrait sa place si `nom` jouait : le moins bon titulaire à son poste, sauf un autre à qui tu as promis
function cPayeur(nom, onze){
  const j = cJoueur(nom); if (!j) return null;
  const promis = new Set(cParoles().map(p => p.nom));
  return (onze || cBase().onze).filter(x => x.poste === j.poste && x.nom !== nom)
    .sort((a, b) => (promis.has(a.nom) ? 1 : 0) - (promis.has(b.nom) ? 1 : 0) || a.niv - b.niv)[0] || null;
}
/* « du Paris Saint-Germain », « de l'Olympique de Marseille » : un nom de club a son article. */
function cDe(nom){ return /^(Olympique|AS|AJ|EA|ES|US|Étoile|Inter) /.test(nom) ? `de l'${nom}`
  : /^(Paris Saint|Stade|FC|RC|SC|SM|AC|HSC|Racing|Red Star|Real|Milan AC|Bayern|Torino|Borussia|VfB|Werder|Celta|Deportivo|Havre|Gazélec)/.test(nom) ? `du ${nom}`
  : /^[AEIOUYÀÉÈÊÎÔ]/i.test(nom) ? `d'${nom}` : `de ${nom}`; }
function cMotEcart(d){
  return d >= 6 ? "nettement meilleur que lui" : d >= 2.5 ? "meilleur que lui" : d > -1 ? "à peu près de son niveau" : "un peu moins bon que lui";
}
function cEcartJoueurs(a, b){ const v = n => { const j = cJoueur(n); return j ? j.niv + (j.forme || 0) : 0; }; return v(a) - v(b); }
/* Qui vient frapper : un bon remplaçant qui ne commence plus, une fois par saison. */
function cCandidatParole(){
  if (S.journee < C_PAROLE.debut || S.journee > C_PAROLE.fin || cParoles().length >= C_PAROLE.max) return null;
  const onze = cBase().onze, dedans = new Set(onze.map(x => x.nom));
  const l = S.equipe.filter(j => j.poste !== 'G' && j.age >= 20 && !j.monte && !j.pret && !j.partJuin && !j.retraite && dispoDe(j)
      && !dedans.has(j.nom) && j.demande !== S.annee && (j.attente || 0) >= 2)
    .map(j => { const p = cPayeur(j.nom, onze); return { nom:j.nom, contre: p && p.nom, d: p ? p.niv - (j.niv + (j.forme || 0)) : 99 }; })
    .filter(x => x.contre && x.d <= C_PAROLE.ecart);
  // n'importe lequel d'entre eux, mais le même toute la semaine : pas toujours le plus proche du onze
  const h = n => [...n].reduce((a, c) => (a * 31 + c.charCodeAt(0) + S.journee * 7) % 9973, S.annee);
  return l.sort((a, b) => h(a.nom) - h(b.nom))[0] || null;
}
// comment il prendra un « gagne ta place » : l'entente de sa ligne, et ce que vaut ta parole
function cChanceGagne(nom){
  const j = cJoueur(nom);
  return clamp(.5 + ((S.lignes[LIGNE_DU_POSTE[(j || {}).poste]] || 50) - 60) * .01 + (cCredit() - 60) * .006, .15, .85);
}
/* Le onze de samedi tient tes paroles, sauf si tu as dit « pas samedi » pour cette semaine. */
function cTenirParoles(r){
  const onze = r.onze.slice(), out = r.out.slice(), inn = r.inn.slice(), paroles = [];
  cParoles().forEach(p => {
    const j = cJoueur(p.nom); if (p.pause || !dispoDe(j) || onze.some(x => x.nom === p.nom)) return;
    // ta composition le faisait souffler : il garde sa place, celui qui entrait ressort
    const k = out.findIndex(x => x.nom === p.nom);
    if (k >= 0){ onze[onze.indexOf(inn[k])] = out[k]; out.splice(k, 1); inn.splice(k, 1); return; }
    const s = cPayeur(p.nom, onze), e = groupe().find(x => x.nom === p.nom);
    if (!s || !e || cParoles().some(q => q.nom === s.nom && !q.pause)) return;
    onze[onze.indexOf(s)] = e; paroles.push({ nom:p.nom, contre:s.nom });
    const i = inn.indexOf(s); if (i >= 0){ inn.splice(i, 1); out.splice(i, 1); }
  });
  return { onze, out, inn, paroles };
}
function cParoleSamedi(i, joue){
  const p = cParoles()[i]; if (!p) return;
  p.pause = !joue; sauver(); rendreSurPlace();
}
function cPromettre(nom, contre){
  const j = cJoueur(nom); if (!j) return null;
  // on te croit moins : il en demande plus
  const but = cCredit() < 45 ? C_PAROLE.but + 1 : C_PAROLE.but;
  S.paroles = cParoles().concat({ nom, contre, but, sur: C_PAROLE.sur, m:0, faits:0, banc:{} });
  j.demande = S.annee; bougerForme(j, cCredit() < 45 ? .5 : 2);
  const c = cJoueur(contre); if (c) bougerForme(c, -1.5);
  jrn('vestiaire', `Tu promets à ${nom} ${but} titularisations sur ses ${C_PAROLE.sur} prochains matchs.`);
  return `${nom} a ta parole : ${but} titularisations sur ses ${C_PAROLE.sur} prochains matchs de championnat. ${contre || 'Un autre'} l'a appris.`;
}
/* Après chaque match de championnat. Un match où il était blessé ou suspendu ne compte pas. */
function cCompterParoles(m){
  const dit = [], titulaire = new Set((m.onze || []).map(x => x.nom));
  const absent = new Set((m.absents || []).map(x => x.nom));
  const places = (S.compoSem && S.compoSem.paroles) || [];
  cParoles().forEach(p => {
    if (absent.has(p.nom) || !dispoDe(cJoueur(p.nom)) && !titulaire.has(p.nom)) return;
    p.m++; if (titulaire.has(p.nom)) p.faits++;
    const c = places.find(x => x.nom === p.nom);
    if (c && titulaire.has(p.nom) && !titulaire.has(c.contre)) p.banc[c.contre] = (p.banc[c.contre] || 0) + 1;
    if (p.faits >= p.but) dit.push(...cReglerParole(p, true));
    else if (p.m - p.faits > p.sur - p.but) dit.push(...cReglerParole(p, false));
  });
  return dit;
}
function cReglerParole(p, tenue){
  const j = cJoueur(p.nom), dit = [];
  S.paroles = cParoles().filter(x => x !== p);
  if (!j) return dit;
  if (tenue){
    j.fidele = S.annee; delete j.partJuin; delete j.versJuin; cFin(j); bougerForme(j, 1.5); cBougerVestiaire(.8); cBougerCredit(10);
    dit.push({ up:true, t:`Parole tenue : ${p.nom} a ses ${p.but} titularisations. Il prolonge.` });
  } else {
    const mot = cPartEnJuin(j); bougerForme(j, -3); cBougerVestiaire(-2.6); cBougerCredit(-22);
    dit.push({ up:false, t:`Tu n'as pas tenu parole à ${p.nom}. ${mot}, et le vestiaire le sait.` });
  }
  // celui qui a regardé ces matchs depuis le banc à sa place
  const pire = Object.entries(p.banc || {}).sort((a, b) => b[1] - a[1])[0];
  const c = pire && cJoueur(pire[0]);
  if (c && !c.partJuin && c.fidele !== S.annee && pire[1] >= 3 && Math.random() < pire[1] * .07){
    const mot = cPartEnJuin(c); bougerForme(c, -1.5);
    dit.push({ up:false, t:`${c.nom} a regardé ${pire[1]} matchs depuis le banc pour ça. ${mot}.` });
  }
  dit.forEach(x => jrn('vestiaire', x.t));
  return dit;
}
/* La saison s'arrête avant le compte : on juge au rythme. */
function cSolderParoles(){
  cParoles().slice().forEach(p => cReglerParole(p, !p.m || p.faits / p.m >= p.but / p.sur));
  S.paroles = [];
}
/* Ceux qui partent libres en juin : ils rejoignent un club qui a besoin d'eux, ou l'étranger. */
function cPartirLibres(){
  const vers = {};
  (S.equipe || []).filter(j => j.partJuin).forEach(j => {
    const l = sansRival(toutesLesEquipes()).filter(e => e.nom !== S.club.nom
      && j.niv > (e.sq.filter(y => y.p === j.poste).sort((a, b) => b.v - a.v)[FORMATION[j.poste] - 1] || { v:99 }).v);
    // il avait signé en janvier : il va là où il l'a dit
    const e = j.versJuin !== undefined ? toutesLesEquipes().find(x => x.nom === j.versJuin) || null
      : l.length && Math.random() < .7 ? pick(l) : null;
    if (e){ e.sq.push({ n:j.nom, p:j.poste, a:j.age, v:j.niv, t:j.pot || potDe(j.niv, j.age) }); e.force = forceEffectif(e.sq); }
    quitter(j, S.club.nom, e && e.nom);
    vers[j.nom] = { vers: e ? e.nom : null, brut: cEncaisserJuin(j), mot: cMotJuin(j) };
  });
  if (Object.keys(vers).length){ S.equipe = S.equipe.filter(j => !j.partJuin); cSyncEffectif(); }
  return vers;
}

/* Ce que la composition aligne samedi (`mer` faux) ou mercredi (`mer` vrai). */
function cOnzeCompo(id, mer){
  const r = pourEurope(mer, () => cOnzeIdee(id, mer));
  return mer ? r : cTenirParoles(r);
}
function cOnzeIdee(id, mer){
  const b = cBase(), onze = b.onze.slice();
  // un onze qui lit une jauge : le cran d'abord, le niveau ensuite. Un gardien ne se fatigue pas.
  const selon = v => Object.entries(FORMATION).forEach(([po, n]) => { if (po === 'G') return;
    const l = b.par[po].slice().sort((x, y) => cCran(v(y.ref)) - cCran(v(x.ref)) || y.ref.niv - x.ref.niv).slice(0, n);
    b.onze.filter(x => x.poste === po).forEach((x, k) => onze[onze.indexOf(x)] = null);
    l.forEach(x => { const k = onze.indexOf(null); onze[k] = x; }); });
  if (id === 'forme') selon(cFormeDe);
  if (id === 'attente'){
    selon(cJambesDe);
    /* À jambes égales, ceux qui attendent depuis trois matchs passent devant, quatre au plus :
       c'est la porte de ceux qui ne jouent jamais. Jamais aux dépens des jambes. */
    const cr = x => cCran(cJambesDe(x.ref)), entres = [];
    Object.values(b.par).flat().filter(x => x.poste !== 'G' && !onze.includes(x) && cAttend(x.ref) >= C_ATT_MIN)
      .sort((x, y) => cAttend(y.ref) - cAttend(x.ref) || y.ref.niv - x.ref.niv).forEach(e => {
        if (entres.length >= C_ATT_N) return;
        const s = onze.filter(x => x.poste === e.poste && !entres.includes(x) && cAttend(x.ref) < cAttend(e.ref) && cr(x) <= cr(e))
          .sort((x, y) => cr(x) - cr(y) || x.ref.niv - y.ref.niv)[0];
        if (s){ onze[onze.indexOf(s)] = e; entres.push(e); }
      });
  }
  return { onze, out: b.onze.filter(x => !onze.includes(x)), inn: onze.filter(x => !b.onze.includes(x)) };
}
/* Ce que ta composition retire au match, face au meilleur onze reposé. */
function cEcartCompo(mer, id){
  const o = cOnzeCompo(id || cCompoDe(mer).id, !!mer).onze, b = pourEurope(mer, () => cBase(true)).onze;
  const t = l => l.reduce((a, x) => a + x.niv, 0);
  return (t(o) - t(b) - o.reduce((a, x) => a + cUsure(x.ref) + (x.ref.adapt || 0), 0)) / 11 + C_USURE_REF;
}
// ceux qui ont besoin de souffler, le plus fatigué d'abord
const C_CUIT = 3;
function cCuits(l){ return l.filter(x => (x.ref.charge || 0) >= C_CUIT).sort((a, b) => b.ref.charge - a.ref.charge); }
/* Le onze est figé au moment où l'on choisit : ce que l'écran annonce est ce qui joue.
   Une semaine à deux matchs le fige deux fois, la seconde après le mercredi (`apres`). */
function cFigerCompo(apres){
  const id = cCompoDe().id, info = matchAnnexe(S.journee), idMer = cCompoDe(true).id;
  const avant = S.compoSem || {}, noms = l => l.map(x => x.nom);
  const sam = cOnzeCompo(id, false), mer = info && !apres ? cOnzeCompo(idMer, true) : null;
  S.compoSem = { id, idMer, sam: noms(sam.onze), mer: mer ? noms(mer.onze) : apres ? avant.mer : null,
    lances: mer ? (idMer === 'attente' ? noms(mer.inn) : []) : id === 'attente' ? noms(sam.inn) : [],
    paroles: sam.paroles };
}
function cForcesCompo(mer){
  if (!S.compoSem) cFigerCompo();
  return (mer ? S.compoSem.mer : S.compoSem.sam) || S.compoSem.sam;
}
/* Après chaque match : qui a joué se fatigue, et le jeune que tu lances progresse. Ceux
   qui sont déjà titulaires ne comptent pas : comptés, tout l'effectif gagnait deux points
   de force par saison quelle que soit la composition (mesuré). */
function cNoterCompo(m){
  const sorti = new Map((m.chg || []).filter(c => c.sortant).map(c => [c.sortant.nom, c.min]));
  (m.onze || []).forEach(x => { const j = x.ref; if (!j) return;
    if (j.poste !== 'G') j.charge = Math.min(C_CHARGE_MAX, (j.charge || 0) + (sorti.get(x.nom) || 90) / 90);
    j.attente = 0; j.tc = cTitus(j) + 1; cPrendreReperes(j, C_REP_MATCH); if (j.adapt) j.adapt = Math.max(.01, j.adapt - .3);
    if (S.compoSem && (S.compoSem.lances || []).includes(x.nom)){ if (j.age <= 26 && cTitus(j) <= C_INSTALLE) cGrandir(j, C_JEUNE_MATCH); bougerForme(j, .4); } });
  (m.chg || []).forEach(c => { const j = c.entrant && c.entrant.ref;
    if (j && j.poste !== 'G') j.charge = Math.min(C_CHARGE_MAX, (j.charge || 0) + (90 - c.min) / 90); });
}
/* POURQUOI ON SE BLESSE (29/12/2026, avec le kiné) : une part de malchance, celui qui
   enchaîne, et un groupe vidé. Avant, enchaîner ne coûtait presque rien (2 % de plus à cinq
   matchs de suite) alors que l'écran prévenait. Le kiné réduit le tout, et fait revenir plus vite. */
const C_BOBO = .019, C_BOBO_CHARGE = .034, C_BOBO_VIDE = .0007;
function cRisque(j){
  return (C_BOBO + (j.poste === 'G' ? 0 : cUsure(j) * C_BOBO_CHARGE) + Math.max(0, 48 - S.grp.fr) * C_BOBO_VIDE)
    * (1 - cCondition() * .05) * cStaffVal('kine', [1.15, 1, .86, .72, .6], 1.3);
}
function cSoigne(){ return Math.random() < cStaffVal('kine', [0, .07, .15, .25, .36], 0); }
/* À la fin de la semaine : on récupère, et celui qui ne commence jamais s'impatiente. */
function cVivreCompo(repos){
  const r = C_CHARGE_REPOS * (1 + cCondition() * .04) * cStaffVal('prepaPhys', [.95, 1, 1.08, 1.16, 1.25], .9) + (repos ? .35 : 0);
  let bons = 0;
  const seuil = S.club.force - 3;
  S.equipe.forEach(j => {
    cVivreAdaptation(j); cPrendreReperes(j, C_REP_SEM + .05 * chEff(cCh().jeune) + .03 * chEff(cCh().cohesion));
    // qui n'a commencé aucun match de la semaine récupère vraiment (`attente` est à zéro sinon)
    j.charge = Math.max(0, (j.charge || 0) - r - (j.attente > 0 ? C_CHARGE_PAUSE : 0));
    if (!dispoDe(j)) return;
    j.attente = (j.attente || 0) + 1;
    if (j.attente > 5 && j.poste !== 'G' && j.niv >= seuil){ bons++; bougerForme(j, -.35); }
  });
  if (bons) cBougerVestiaire(-.06 * Math.min(4, bons));
}
/* Un arrêt qui dit « le lancer samedi » ou « le mettre au repos » change vraiment le onze,
   même après l'annonce : avant, ça n'agissait que sur sa forme, et il restait sur le banc. */
function cForcerOnze(nom, dedans, contre){
  cForcesCompo(false);
  const l = S.compoSem.sam, j = S.equipe.find(x => x.nom === nom);
  if (!j || !dispoDe(j) || l.includes(nom) === dedans) return null;
  const par = groupe().filter(x => l.includes(x.nom));
  const autre = dedans ? (l.includes(contre) ? cJoueur(contre) : cPayeur(nom, par))
    : S.equipe.filter(x => x.poste === j.poste && dispoDe(x) && !l.includes(x.nom)).sort((a, b) => b.niv - a.niv)[0];
  if (!autre) return null;
  l[l.indexOf(dedans ? autre.nom : nom)] = dedans ? nom : autre.nom;
  if (dedans && (cEstNouveau(j) || j.age <= C_JEUNE_AGE)) S.compoSem.lances = (S.compoSem.lances || []).concat(nom);
  cPoserEquipeDuJour();
  return autre.nom;
}
function cPoserEquipeDuJour(){
  const eq = equipeDuJour(1, cForcesCompo(false));
  S.eqJour = { onze: eq.onze.map(x => x.nom), banc: eq.banc.map(x => x.nom),
    reserve: eq.reserve.map(x => x.nom), ecart: eq.ecart,
    absents: eq.absents.map(x => ({ nom:x.nom, poste:x.poste, raison: x.ref.susp > 0 ? 'susp' : 'blesse' })),
    choix: Object.fromEntries([...eq.onze, ...eq.banc, ...eq.reserve].map(x => [x.nom, x.choix])) };
}
function cEquipeDuJourLue(){
  const g = groupe();
  const par = {}; g.forEach(x => par[x.nom] = x);
  const e = S.eqJour;
  if (!e){ cPoserEquipeDuJour(); return cEquipeDuJourLue(); }
  const pr = l => (l || []).map(n => par[n]).filter(Boolean);
  const onze = pr(e.onze), banc = pr(e.banc), reserve = pr(e.reserve);
  [...onze, ...banc, ...reserve].forEach(x => x.choix = (e.choix || {})[x.nom] || x.niv);
  return { onze, banc, reserve, ecart: e.ecart || 0,
    absents: g.filter(x => !x.dispo) };
}
const liste = l => l.length <= 1 ? (l[0] || '') : l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1];

/* ---------------- le mercredi ---------------- */
function cJouerAnnexe(info){
  const adv = advMer(info);
  const eq = pourEurope(true, () => equipeDuJour(1, cForcesCompo(true)));
  const nous = cForce(eq.ecart, cFormeOnze(eq.onze), affinite(eq.onze, cStrat().s)) + 1.2;
  const diff = nous - adv.force;
  let bn = poisson(tameXG(1.35 * Math.exp(diff / 19)) + chEff(cCh().arretes) * C_CPA_BUTS);
  let be = poisson(tameXG(1.35 * Math.exp(-diff / 19)));
  const m = { comp: info.c, tour: info.t, adv: adv.nom, bn, be, prolong:false, tab:false };
  if (!nulPermis(info) && !ecartTour(info, bn, be)){
    if (Math.random() < .5){ m.tab = true; m.tabNous = Math.random() < .5 + diff * .006; }
    else { m.prolong = true;
      if (Math.random() < .5 + diff * .01) m.bn = ++bn; else m.be = ++be; }
  }
  m.res = m.tab ? (m.tabNous ? 'V' : 'D') : bn > be ? 'V' : bn === be ? 'N' : 'D';
  // mercredi coûte samedi, et c'est tout l'intérêt de la rotation
  S.grp.fr = clamp(S.grp.fr - C_MERCREDI_FR, 0, 100);
  /* Les jambes de ceux qui ont joué, pas celles des autres : un coach qui tourne
     en coupe garde un onze frais pour samedi. C'est la décision, et elle est vraie. */
  eq.onze.forEach(x => { if (x.ref) bougerForme(x.ref, (m.res === 'V' ? .3 : -.2)); });
  cNoterCompo({ onze: eq.onze });
  if (m.res === 'V') cBougerVestiaire(1.2); else if (m.res === 'D') cBougerVestiaire(-.9);
  /* CE QUE LE MERCREDI A COÛTÉ, RETENU AU MOMENT OÙ IL LE COÛTE. L'écran de résultat
     se lit après le samedi, donc `S.grp.fr` a déjà rebougé : sans cette photo, le
     coach lirait les jambes d'après-match et non le prix de son mercredi. Et
     `cadres` dit ce qu'il a aligné — combien de son onze le plus fort a joué —,
     c'est-à-dire la rotation, qui est tout l'arbitrage de la semaine. */
  m.fr = Math.round(S.grp.fr);
  const forts = (S.equipe || []).slice().sort((a, b) => b.niv - a.niv).slice(0, 11)
    .map(x => x.nom);
  m.cadres = eq.onze.filter(x => forts.includes(x.nom)).length;
  suiteAnnexe(info, m);
  return m;
}

/* ================== LE MATCH, VU DU BANC ==================
   Mêmes verrous que pour le joueur·euse : le match est **simulé**, pas opéré. On ne
   compose pas (l'adjoint aligne le meilleur onze disponible, comme il le fait déjà
   pour le joueur·euse), on ne déplace personne. Ce qu'on fait, c'est **décider**
   face à ce que le match propose — et c'est exactement ce que le propriétaire avait
   demandé dès le 21/09 : « on ne fait rien, on choisit ».
   L'écran de mi-temps était mort en 1.0 (`HALFTIME_CHOICES` injouables, relevé par
   la cartographie du 26/09). Il revient ici, et il n'est plus seul : dix situations
   peuvent arriver pendant un match.
   RÈGLE DURE, la même que pour les trente et un faits du joueur·euse : **une issue
   n'écrit jamais le score directement**, elle crée un événement réel. Le film, le
   score, les pastilles et les notes viennent donc de la même source et ne peuvent
   pas se contredire. Et une issue n'enlève jamais un but : elle en ajoute un, ou
   elle n'en ajoute pas. */
const CMOMENTS = [
  { id:'mitemps_mene', min:[45, 45],
    quand: cx => cx.eux > cx.nous,
    titre:"La mi-temps", ico:'🚪',
    texte: cx => `Vous rentrez menés ${cx.nous}-${cx.eux}. Quinze minutes, onze paires d'yeux sur toi.`,
    opts:[
      { l:"Changer tout de suite, deux hommes", p:.52, ligneCle:'mil',
        dits:[{c:'foot', t:"🪑 ton banc décide"}, {c:'risk', t:"✊ ceux qui sortent ne comprendront pas"}],
        ok:{ t:"Les deux entrants prennent le jeu à leur compte. Vous égalisez.", but:1, ligne:{ mil:1.4 }, liens:{ presse:3 } },
        ko:{ t:"Le match se déséquilibre et ils en profitent.", butEux:1, ligne:{ mil:-1.6 }, liens:{ president:-2 } } },
      { l:"Ne rien changer, et parler", p:.46, ligneCle:'def',
        dits:[{c:'foot', t:"✊ le vestiaire t'écoute, ou pas"}, {c:'risk', t:"⏳ tu perds quinze minutes si ça ne prend pas"}],
        ok:{ t:"Ils ressortent autrement. Personne n'est entré, et ça repart.", but:1, ligne:{ def:1.2, mil:1.2, att:1.2 }, liens:{ presse:2 } },
        ko:{ t:"Les mêmes, les mêmes erreurs. Le stade a compris avant toi.", butEux:1, liens:{ supporters:-4, president:-3 } } },
    ] },
  { id:'mitemps_devant', min:[45, 45],
    quand: cx => cx.nous > cx.eux,
    titre:"La mi-temps", ico:'🚪',
    texte: cx => `Vous menez ${cx.nous}-${cx.eux}. C'est maintenant que ces matchs se perdent.`,
    opts:[
      { l:"Refermer derrière", p:.60, ligneCle:'def',
        dits:[{c:'foot', t:"🛡️ on ne prend plus rien"}, {c:'risk', t:"📣 le stade s'endort"}],
        ok:{ t:"Plus rien ne passe. Un match de coach, pas un match de gala.", ligne:{ def:1.8 }, liens:{ supporters:-2, president:3 } },
        ko:{ t:"À reculer, on finit par encaisser.", butEux:1, ligne:{ def:-1.6 } } },
      { l:"Aller chercher le deuxième", p:.50, ligneCle:'att',
        dits:[{c:'foot', t:"⚽ le match peut se tuer maintenant"}, {c:'risk', t:"🚪 et s'ouvrir dans l'autre sens"}],
        ok:{ t:"Le deuxième tombe. Le match est mort.", but:1, ligne:{ att:1.8 }, liens:{ supporters:4 } },
        ko:{ t:"Vous laissez des espaces. Ils y entrent.", butEux:1, ligne:{ att:-1.2 } } },
    ] },
  /* À DIX, ON EST VRAIMENT PLUS FAIBLE (28/12/2026). Mesuré avant : 1,53 but encaissé
     avec un rouge pour 1,32 attendu, 1,47 pour 1,30 à onze — un carton ne changeait rien.
     Le reste du match se rejoue désormais avec `C_ROUGE`, et la question est : qui paie ? */
  { id:'rouge', min:[30, 75], prio:true,
    minDe: m => { const x = (m.expulses || [])[0]; return x && x.min >= 5 && x.min <= 85 ? x.min : null; },
    quand: cx => cx.rouge && !!cx.dixS && !!cx.dixCourt,
    titre:"À dix", ico:'🟥',
    texte: cx => `${cx.rougeNom || 'Un des tiens'} est expulsé. Il reste ${90 - cx.min} minutes à dix contre onze, et il manque un homme quelque part.`,
    opts:[
      { l: cx => cx.dixE ? `Sacrifier ${cx.dixS} : ${cx.dixE} entre derrière` : `Faire redescendre ${cx.dixS} derrière`,
        p:.6, duel:true, ligneCle:'def', dix:true, qui: cx => cx.dixS,
        dits: cx => [{c:'foot', t:"🛡️ on encaissera moins"}, {c:'risk', t:`😤 ${cx.dixS} n'y est pour rien, et c'est lui qui paie`}],
        ok:{ t:"Le bloc se reforme en deux minutes. Il n'y a plus d'espace.", fac:{ n:.7, e:.64 }, ligne:{ def:1.4 }, joueur:-1.5, vexe:1.6 },
        ko:{ t:"Le bloc recule trop bas, et il subit.", fac:{ n:.62, e:.9 }, joueur:-1.5, vexe:1.6 } },
      { l: cx => `Garder tout le monde : ${cx.dixCourt} courra pour deux`,
        p:.45, duel:true, ligneCle:'mil', qui: cx => cx.dixCourt,
        dits: cx => [{c:'foot', t:"⚽ on peut encore marquer"}, {c:'risk', t:`🪫 ${cx.dixCourt} finira cuit, et il peut se blesser`}],
        ok:{ t:"Il est partout. À dix, vous jouez encore.", fac:{ n:1.2, e:.92 }, ligne:{ mil:1.6 }, liens:{ supporters:3 }, joueur:1.5, charge:1.6, casse:.08 },
        ko:{ t:"Il court partout et n'arrive nulle part.", fac:{ n:1, e:1.18 }, joueur:-1, charge:1.6, casse:.16 } },
    ] },
  { id:'blesse', min:[20, 70],
    quand: cx => cx.blesse,
    titre:"Un cadre sort", ico:'🩼',
    texte: cx => `${cx.blesseNom} ne peut pas continuer. Tu as le banc, et dix secondes.`,
    opts:[
      { l:"Le gamin", p:.48, ligneCle:'mil', jeune:true,
        dits:[{c:'foot', t:"🌱 une porte s'ouvre pour lui"}, {c:'risk', t:"🎲 un match se joue là-dessus"}],
        ok:{ t:"Il entre comme s'il avait toujours joué là.", but:1, ligne:{ mil:1.2 }, jeuneUp:3.5, liens:{ presse:4 } },
        ko:{ t:"C'était trop grand pour lui, ce soir.", butEux:1, jeuneDown:2 } },
      { l:"Le vieux briscard", p:.62, ligneCle:'def',
        dits:[{c:'foot', t:"🧱 il ne fera pas d'erreur"}, {c:'risk', t:"🌱 le gamin comprend qu'il attendra"}],
        ok:{ t:"Il a fait exactement ce qu'on attendait de lui. Rien de plus.", ligne:{ def:1 } },
        ko:{ t:"Il n'avait plus les jambes pour ce match-là.", butEux:1, jeuneDown:1.5 } },
    ] },
  { id:'penalty', min:[25, 85],
    // le penalty du film, à sa minute : c'est toi qui décides qui le tire
    minDe: m => { const p = (m.evs || []).find(e => e.type === 'penalty' && e.nous); return p && p.min >= 25 && p.min <= 85 ? p.min : null; },
    /* Celui qui le réclame en a besoin (28/12/2026) : il n'a plus marqué depuis des
       semaines (`j.sec`). S'il n'y en a pas, c'est celui qui est en confiance ce soir. La
       réussite est celle du tireur — son niveau, sa forme —, pas celle de ton banc. */
    quand: cx => cx.penalty && !!cx.tireurNom && !!(cx.soifNom || cx.chaudNom),
    titre:"Penalty", ico:'🎯',
    texte: cx => cx.soifNom
      ? `L'arbitre pointe le point. ${cx.soifNom} n'a plus marqué depuis ${cx.soifN} matchs, et il a déjà le ballon dans les mains. ${cx.tireurNom} attend, sans rien dire.`
      : `L'arbitre pointe le point. ${cx.tireurNom} prend le ballon, ${cx.chaudNom} le lui demande.`,
    opts:[
      { l: cx => `${cx.tireurNom}, le tireur attitré`, p:.78, tireur:true, qui: cx => cx.tireurNom, autre: cx => cx.soifNom || cx.chaudNom, par:true,
        dits: cx => [{c:'foot', t:"⚽ c'est son métier"}, {c:'risk', t: cx.soifNom ? `💔 ${cx.soifNom} attendait ce ballon` : `✊ ${cx.chaudNom} voulait le prendre`}],
        ok:{ t:"Il le met sans trembler.", but:1, autre:{ forme:-1.8, soif:-1.2, vexe:1 } },
        ko:{ t:"Il le manque. Et tout le monde regarde celui à qui tu l'as refusé.", ligne:{ att:-1.6 }, liens:{ supporters:-3 }, joueur:-1.5, autre:{ forme:-1, soif:-1.2, vexe:1.6 } } },
      { l: cx => cx.soifNom ? `Le laisser à ${cx.soifNom}` : `${cx.chaudNom}, en confiance ce soir`, p:.68, tireur:true, qui: cx => cx.soifNom || cx.chaudNom, autre: cx => cx.tireurNom, par:true,
        dits: cx => [{c:'foot', t: cx.soifNom ? "🔥 s'il marque, tu le retrouves" : "🔥 il est dedans, ça se voit"},
          {c:'risk', t: cx.soifNom ? "🎲 il joue avec la peur de rater" : "🎲 ce n'est pas son rôle"}],
        ok:{ t:"Il le met, et tout le banc se lève.", but:1, ligne:{ att:1.6 }, liens:{ supporters:2 }, joueur:3.5 },
        ko:{ t:"Il le manque. Il ne regarde plus personne.", ligne:{ att:-1.4 }, liens:{ supporters:-2 }, joueur:-3, autre:{ forme:-.5, vexe:1 } } },
    ] },
  { id:'zero', min:[68, 76],
    quand: cx => cx.nous === cx.eux && cx.nous === 0,
    titre:"Zéro partout", ico:'⏳',
    texte: cx => `${cx.min}ᵉ minute, 0-0. ${cx.dom ? "À domicile, le stade commence à souffler." : "À l'extérieur, un point n'est pas sale."}`,
    opts:[
      { l:"Tout devant", p:.48, ligneCle:'att',
        dits:[{c:'foot', t:"⚽ un but change la saison"}, {c:'risk', t:"🚪 on s'expose"}],
        ok:{ t:"Ça finit par tomber. Trois points volés à la fin.", but:1, liens:{ supporters:6, president:3 } },
        ko:{ t:"Vous vous ouvrez, et c'est eux qui marquent.", butEux:1, liens:{ supporters:-5, president:-3 } } },
      { l:"Prendre le point", p:.70, ligneCle:'def',
        dits:[{c:'foot', t:"📋 un point au classement"}, {c:'risk', t:"📣 personne ne t'applaudira"}],
        ok:{ t:"0-0. Un point, et pas une occasion concédée.", ligne:{ def:1.2 }, liens:{ supporters:-3, president:1 } },
        ko:{ t:"Même en reculant, ils ont trouvé la faille.", butEux:1, liens:{ supporters:-5 } } },
    ] },
  { id:'fin_serree', min:[80, 86],
    quand: cx => cx.nous - cx.eux === 1,
    titre:"Un but d'avance", ico:'⏱️',
    texte: cx => `${cx.min}ᵉ, ${cx.nous}-${cx.eux}. Il faut tenir ${90 - cx.min} minutes.`,
    opts:[
      { l:"Le dernier changement : du muscle derrière", p:.66, ligneCle:'def',
        dits:[{c:'foot', t:"🛡️ on ferme la boutique"}, {c:'risk', t:"⚽ on n'inquiète plus personne"}],
        ok:{ t:"Ils n'ont plus eu un ballon dans la surface.", ligne:{ def:1.4 }, liens:{ president:2 } },
        ko:{ t:"Le changement n'a rien changé, et ils égalisent.", butEux:1, ligne:{ def:-1.4 }, liens:{ president:-3 } } },
      { l:"Garder le ballon, loin de notre surface", p:.56, ligneCle:'mil',
        dits:[{c:'foot', t:"🎛️ on joue, donc ils ne jouent pas"}, {c:'risk', t:"🫁 à ce moment-là, c'est dur"}],
        ok:{ t:"Le ballon n'est jamais revenu. Travail propre.", ligne:{ mil:1.6 }, liens:{ supporters:3 } },
        ko:{ t:"Un ballon perdu au mauvais endroit, et tout est à refaire.", butEux:1, ligne:{ mil:-1.6 } } },
    ] },
  { id:'siffle', min:[55, 80],
    quand: cx => cx.dom && cx.eux >= cx.nous && S.liens.supporters < 52 && !!cx.faibleNom && cx.sortFaible,
    qui: cx => cx.faibleNom,
    titre:"Le stade s'en prend à un des tiens", ico:'📣',
    texte: cx => `${cx.faibleNom} touche le ballon, le stade siffle. Il baisse la tête.`,
    opts:[
      { l:"Le sortir, le protéger", p:.58, ligneCle:'mil', sortir:true,
        dits:[{c:'foot', t:"🛡️ tu le protèges, le vestiaire le voit"}, {c:'risk', t:"📣 le stade croira qu'il a eu raison"}],
        ok:{ t:"Il sort sous les sifflets, et son remplaçant fait le travail.", ligne:{ mil:1.6 }, liens:{ supporters:-3 } },
        ko:{ t:"Tu l'as sorti et l'équipe s'est désorganisée.", butEux:1, liens:{ supporters:-3 } } },
      { l:"Le laisser, et aller l'applaudir depuis le banc", p:.44, ligneCle:'att',
        dits:[{c:'foot', t:"✊ un joueur s'en souvient dix ans"}, {c:'risk', t:"📣 si ça rate, c'est toi qu'on siffle"}],
        ok:{ t:"Il a répondu sur le terrain. Le stade s'est tu, puis l'a applaudi.", but:1, ligne:{ def:1.4, mil:1.4, att:1.4 }, liens:{ supporters:5 } },
        ko:{ t:"Il a sombré jusqu'à la fin, et c'est toi qu'on siffle en sortant.", butEux:1, liens:{ supporters:-7, presse:-4 } } },
    ] },
  { id:'boude', min:[35, 70],
    poids:.6,
    quand: cx => cx.eux > cx.nous && !!cx.meilleurNom && cx.sortMeilleur,
    qui: cx => cx.meilleurNom,
    titre:"Ton meilleur joueur ne court pas", ico:'🥵',
    texte: cx => `${cx.meilleurNom} marche depuis dix minutes. Tout le monde le voit.`,
    opts:[
      { l:"Le sortir devant tout le monde", p:.52, ligneCle:'mil', sortir:true,
        dits:[{c:'foot', t:"✊ le groupe voit qu'il n'y a pas de passe-droit"}, {c:'risk', t:"🔥 tu te fais un ennemi"}],
        ok:{ t:"Le message est passé à onze personnes d'un coup.", ligne:{ def:1.8, mil:1.8, att:1.8 }, vexe:3, joueur:-1.5, liens:{ presse:3 } },
        ko:{ t:"Il est sorti en claquant la porte, et l'équipe s'est arrêtée avec lui.", butEux:1, vexe:5, joueur:-2.5, ligne:{ mil:-2 } } },
      { l:"Le laisser, il peut encore faire la différence", p:.46, ligneCle:'att',
        dits:[{c:'foot', t:"⚽ un joueur comme lui suffit d'une fois"}, {c:'risk', t:"✊ les autres comptent les mètres"}],
        ok:{ t:"Une fois. Il n'a eu besoin que d'une fois.", but:1, liens:{ supporters:4 } },
        ko:{ t:"Rien. Et dans le vestiaire, personne n'a oublié qu'il était resté.", butEux:1, ligne:{ def:-1.4, mil:-1.4, att:-1.4 } } },
    ] },
  { id:'arbitre', min:[40, 85], poids:.45,
    quand: cx => cx.eux >= cx.nous && cx.eux - cx.nous <= 1,
    titre:"La décision", ico:'🟨',
    texte: () => `Un contact dans leur surface. L'arbitre fait non de la main, deux fois.`,
    opts:[
      { l:"Te lever et le dire", p:.50, ligneCle:'att',
        dits:[{c:'foot', t:"📣 le stade est avec toi"}, {c:'risk', t:"🟨 et toi en tribune au prochain match"}],
        ok:{ t:"Le stade se réveille avec toi, et l'équipe avec le stade.", but:1, liens:{ supporters:7, presse:3 } },
        ko:{ t:"Tu finis le match en tribune. L'équipe n'a plus eu de banc.", butEux:1, liens:{ supporters:3, president:-4, presse:-3 }, tribune:true } },
      { l:"Rester assis, noter, se taire", p:.60, ligneCle:'def',
        dits:[{c:'foot', t:"🧊 tu gardes la tête, et ton banc"}, {c:'risk', t:"📣 ils attendaient que tu montes"}],
        ok:{ t:"Tu n'as rien dit, et l'équipe a répondu toute seule.", ligne:{ def:1.2, mil:1.2 }, liens:{ president:2 } },
        ko:{ t:"Personne ne s'est révolté. Ni toi, ni eux.", butEux:1, liens:{ supporters:-4 } } },
    ] },
  /* DOUZE SITUATIONS DE PLUS (le propriétaire, 21/12/2026 : « dans le mode coach… on a
     moins de faits de match… c'est souvent le même, la 88ᵉ, est-ce que vous musclez
     derrière… et votre meilleur joueur, il court pas depuis 10 minutes »). Mesuré avant :
     « la décision » et « il ne court pas » faisaient 68 % des tirages. Chaque situation qui
     affirme un événement s'accroche à un vrai événement du film (un carton, un but, une
     blessure, une entrée), et une option qui fait sortir quelqu'un fait un vrai changement
     (`sortir`) : le film, les minutes et les notes le comptent. */
  { id:'danger', min:[30, 72], minDe: m => { const g = (m.evs || []).find(e => e.type === 'but' && !e.nous && e.qui && e.qui !== m.adv.nom);
      return g ? cMinApres(g.min, 4, 12, 30, 72) : null; },
    quand: cx => !!cx.dangerNom && cx.eux >= cx.nous,
    titre:"Leur meilleur joueur te fait mal", ico:'🐍',
    texte: cx => `${cx.dangerNom} a déjà marqué${cx.dangerButs > 1 ? ' deux fois' : ''}. Chaque ballon qu'il touche fait peur.`,
    opts:[
      { l:"Un homme sur lui, partout", p:.58, ligneCle:'def',
        dits:[{c:'foot', t:"🛡️ il ne touchera plus un ballon"}, {c:'risk', t:"🕳️ un trou s'ouvre ailleurs"}],
        ok:{ t:"Il n'a plus existé. Ton défenseur l'a suivi jusqu'aux vestiaires.", ligne:{ def:1.4 }, liens:{ president:1 } },
        ko:{ t:"Il a décroché, ton défenseur l'a suivi, et l'espace s'est ouvert derrière.", butEux:1, ligne:{ def:-1.2 } } },
      { l:"Garder ta zone, et attaquer son côté", p:.46, ligneCle:'att', eux: cx => cx.dangerNom,
        dits:[{c:'foot', t:"⚽ qu'il défende, lui aussi"}, {c:'risk', t:"🎲 s'il repart, c'est encore lui"}],
        ok:{ t:"Il a passé la fin du match à reculer. Vous en avez profité.", but:1, liens:{ supporters:3 } },
        ko:{ t:"Il a eu un ballon de plus. Il ne lui en fallait qu'un.", butEux:1, liens:{ supporters:-2 } } },
    ] },
  { id:'jaune_tot', min:[50, 68],
    quand: cx => !!cx.jauneNom && cx.sortJaune,
    qui: cx => cx.jauneNom,
    titre:"Un carton qui pend", ico:'🟨',
    texte: cx => `${cx.jauneNom} a pris un jaune à la ${cx.jauneMin}ᵉ. Il vient de remettre le pied, un peu fort.`,
    opts:[
      { l:"Le sortir avant le deuxième", p:.64, ligneCle:'mil', sortir:true,
        dits:[{c:'foot', t:"🟥 pas de rouge ce soir"}, {c:'risk', t:"🔄 un changement de brûlé, et il le prend mal"}],
        ok:{ t:"Son remplaçant entre et fait son match. Rien à signaler.", ligne:{ mil:.8 }, vexe:1 },
        ko:{ t:"Son remplaçant n'est jamais entré dans le match, et ils ont attaqué de son côté.", butEux:1, vexe:1 } },
      { l:"Le laisser, il connaît la limite", p:.5, ligneCle:'def',
        dits:[{c:'foot', t:"✊ il sait que tu lui fais confiance"}, {c:'risk', t:"🎲 un tacle de trop"}],
        ok:{ t:"Il a joué propre jusqu'au bout, et il a gagné ses duels quand même.", ligne:{ def:1 }, joueur:2 },
        ko:{ t:"Il n'a plus osé un duel. Ils ont attaqué son côté jusqu'à trouver la faille.", butEux:1, joueur:-2 } },
    ] },
  { id:'egalise', min:[72, 87], minDe: m => { const g = cEgalisation(m); return g ? cMinApres(g.min, 1, 2, 72, 87) : null; },
    quand: cx => cx.egaliseTard && cx.nous === cx.eux,
    titre:"Vous venez d'égaliser", ico:'🔥',
    texte: cx => `${cx.egaliseMin}ᵉ, ${cx.nous}-${cx.eux}. ${cx.dom ? "Le stade pousse" : "Leur stade s'est tu"}, et eux sont sonnés.`,
    opts:[
      { l:"Pousser pour la gagner", p:.4, ligneCle:'att',
        dits:[{c:'foot', t:"⚽ ils sont au sol, c'est maintenant"}, {c:'risk', t:"🚪 un contre et tu as tout perdu"}],
        ok:{ t:"Ils ne s'en sont pas relevés. Le deuxième est tombé dans la foulée.", but:1, liens:{ supporters:6, president:2 } },
        ko:{ t:"Tout le monde est monté, et le contre est parti.", butEux:1, liens:{ supporters:-3 } } },
      { l:"Garder le point", p:.7, ligneCle:'def',
        dits:[{c:'foot', t:"📋 un point arraché reste un point"}, {c:'risk', t:"📣 le stade voulait plus"}],
        ok:{ t:"Vous avez fermé la porte. Un point arraché, qui en vaut presque trois.", ligne:{ def:1 }, liens:{ president:2, supporters:-2 } },
        ko:{ t:"Même en reculant, ils ont eu une dernière occasion, et elle était bonne.", butEux:1, liens:{ supporters:-4 } } },
    ] },
  { id:'trois_devant', min:[60, 75],
    quand: cx => cx.nous > cx.eux,
    titre:"Ils passent à trois devant", ico:'📈',
    texte: cx => `${cx.min}ᵉ. Leur coach sort un milieu et fait entrer un attaquant. Ils jouent le tout pour le tout.`,
    opts:[
      { l:"Passer à cinq derrière", p:.62, ligneCle:'def',
        dits:[{c:'foot', t:"🛡️ un homme de plus pour chacun"}, {c:'risk', t:"⚽ vous ne ressortirez plus"}],
        ok:{ t:"Trois attaquants, cinq défenseurs. Ils n'ont pas trouvé un mètre.", ligne:{ def:1.4 }, liens:{ president:2 } },
        ko:{ t:"Vous avez reculé de vingt mètres, et ça a fini par passer.", butEux:1, ligne:{ def:-1 } } },
      { l:"Garder ton plan : ils ont laissé le milieu", p:.5, ligneCle:'mil',
        dits:[{c:'foot', t:"🎛️ le milieu est à vous"}, {c:'risk', t:"🚪 trois contre trois derrière"}],
        ok:{ t:"Leur milieu n'existait plus. Vous avez fait tourner, et le but est venu.", but:1, ligne:{ mil:1.4 } },
        ko:{ t:"Trois contre trois derrière, une fois de trop.", butEux:1, ligne:{ def:-1.4 } } },
    ] },
  { id:'cuits', min:[56, 72],
    quand: cx => cx.fr < 48 && cx.avancables > 0 && !!cx.capitaineNom,
    titre:"« Ils sont cuits »", ico:'🫁',
    texte: cx => `${cx.capitaineNom} se retourne vers le banc et fait un geste : l'équipe n'a plus de jambes.`,
    opts:[
      { l:"Faire les changements tout de suite", p:.62, ligneCle:'mil', frais:true,
        dits:[{c:'foot', t:"🔋 des jambes neuves pour la fin"}, {c:'risk', t:"🔄 plus rien sur le banc pour la suite"}],
        ok:{ t:"Les entrants ont couru pour les autres. La fin de match était pour vous.", ligne:{ mil:1 }, fit:2 },
        ko:{ t:"Les changements ont cassé ce qui tenait encore.", butEux:1, ligne:{ mil:-.8 } } },
      { l:"Tenir : ils ont l'habitude", p:.44, ligneCle:'def',
        dits:[{c:'foot', t:"✊ le groupe aime qu'on lui fasse confiance"}, {c:'risk', t:"🫁 les jambes ne mentent pas"}],
        ok:{ t:"Ils ont serré les dents jusqu'au bout. Personne ne l'oubliera.", ligne:{ def:1.2, mil:1.2, att:1.2 }, fit:-3 },
        ko:{ t:"Les jambes ont lâché dans le dernier quart d'heure, et ça s'est payé.", butEux:1, fit:-5 } },
    ] },
  { id:'coup_franc', min:[30, 85], poids:.35, parAn:2,
    quand: cx => !!cx.tireurNom && !!cx.autreTireur && cx.eux >= cx.nous - 1,
    titre:"Coup franc à vingt mètres", ico:'🧱',
    texte: cx => `Faute à l'entrée de leur surface. ${cx.tireurNom} pose le ballon, ${cx.autreTireur} le lui réclame.`,
    opts:[
      { l:"Le tireur attitré", p:.28, ligneCle:'att', qui: cx => cx.tireurNom, par:true,
        dits:[{c:'foot', t:"🎯 c'est son ballon"}, {c:'risk', t:"✊ l'autre ne le lâchera pas"}],
        ok:{ t:"En pleine lucarne. Il n'a même pas célébré.", but:1 },
        ko:{ t:"Dans le mur. Et l'autre l'a fait remarquer.", ligne:{ att:-1 } } },
      { l:"Celui qui le réclame", p:.22, ligneCle:'att', qui: cx => cx.autreTireur, par:true,
        dits:[{c:'foot', t:"🔥 il le sent, ça se voit"}, {c:'risk', t:"🎲 si ça rate, c'est toi qui l'as choisi"}],
        ok:{ t:"Il l'enroule au-dessus du mur. Le banc entier est sur le terrain.", but:1, ligne:{ att:1.4 }, liens:{ supporters:3 }, joueur:2 },
        ko:{ t:"Dans les nuages. Le tireur attitré n'a rien dit, et c'est pire.", ligne:{ att:-1.6 } } },
    ] },
  { id:'pelouse', min:[20, 40],
    quand: cx => !!cx.lourde,
    titre:"Le ballon ne roule plus", ico:'🌧️',
    texte: cx => `Il pleut depuis le matin. À la ${cx.min}ᵉ, la pelouse est un champ : chaque passe s'arrête à mi-chemin.`,
    opts:[
      { l:"Jouer long, au-dessus de tout ça", p:.58, ligneCle:'att',
        dits:[{c:'foot', t:"📐 on saute le milieu"}, {c:'risk', t:"🎛️ ce n'est pas ton football"}],
        ok:{ t:"Deux ballons longs, une déviation, un but sale. Ce soir, c'était le bon.", but:1, ligne:{ att:1 } },
        ko:{ t:"Vous avez rendu le ballon à chaque fois. Ils ont fini par en faire quelque chose.", butEux:1, ligne:{ mil:-1 } } },
      { l:"Continuer au sol, comme d'habitude", p:.46, ligneCle:'mil',
        dits:[{c:'foot', t:"🎛️ le groupe reconnaît son jeu"}, {c:'risk', t:"🌧️ une passe qui s'arrête, et c'est pour eux"}],
        ok:{ t:"Vous avez joué comme si de rien n'était, et c'est eux qui ont glissé.", but:1, ligne:{ mil:1.6 } },
        ko:{ t:"Une passe en retrait qui s'arrête dans une flaque. Ils n'en demandaient pas tant.", butEux:1, ligne:{ mil:-1.4 } } },
    ] },
  { id:'echauffouree', min:[25, 85], minDe: m => { const j = (m.evs || []).find(e => e.type === 'jaune' && e.nous);
      return j ? cMinApres(j.min, 1, 3, 25, 85) : null; },
    quand: cx => !!cx.bagarreNom && cx.sortBagarre,
    qui: cx => cx.bagarreNom,
    titre:"Ça chauffe", ico:'😤',
    texte: cx => `Une échauffourée au milieu du terrain. ${cx.bagarreNom} est au milieu, jaune à la ${cx.bagarreMin}ᵉ, et il ne s'est pas calmé.`,
    opts:[
      { l:"Le sortir pour le calmer", p:.64, ligneCle:'def', sortir:true,
        dits:[{c:'foot', t:"🧊 tu éteins l'incendie"}, {c:'risk', t:"🔄 un changement de brûlé, et il ne te le pardonne pas"}],
        ok:{ t:"Il sort en râlant. Le match retombe, et vous avec lui.", ligne:{ def:1 }, vexe:1.5 },
        ko:{ t:"Il sort en râlant, et l'équipe a perdu son agressivité avec lui.", butEux:1, vexe:1.5 } },
      { l:"Le laisser : il faut des hommes comme lui", p:.48, ligneCle:'mil',
        dits:[{c:'foot', t:"🔥 l'équipe se lève avec lui"}, {c:'risk', t:"🟥 un geste de plus"}],
        ok:{ t:"Ça a réveillé tout le monde. Vous avez gagné tous les duels qui ont suivi.", ligne:{ def:1.2, mil:1.2, att:1.2 }, liens:{ supporters:3 } },
        ko:{ t:"Il a passé la suite du match à régler ses comptes plutôt qu'à jouer.", butEux:1, joueur:-2 } },
    ] },
  { id:'blesse_eux', min:[15, 85], minDe: m => { const b = (m.evs || []).find(e => e.type === 'blessure' && !e.nous);
      return b ? cMinApres(b.min, 1, 2, 15, 85) : null; },
    quand: cx => cx.blesseEux,
    titre:"Un des leurs sort", ico:'🚑',
    texte: () => `Un des leurs sort sur civière. Leur banc se lève, leur coach réorganise tout.`,
    opts:[
      { l:"Monter d'un cran pendant qu'ils se réorganisent", p:.52, ligneCle:'att',
        dits:[{c:'foot', t:"⚽ dix minutes de désordre chez eux"}, {c:'risk', t:"🚪 vous montez, ils contrent"}],
        ok:{ t:"Dix minutes de désordre chez eux, et vous en avez profité.", but:1, liens:{ supporters:3 } },
        ko:{ t:"Vous êtes montés trop vite, et le premier ballon perdu vous a coûté cher.", butEux:1 } },
      { l:"Rester prudent", p:.66, ligneCle:'def',
        dits:[{c:'foot', t:"🛡️ rien ne change chez toi"}, {c:'risk', t:"⏳ l'occasion passe"}],
        ok:{ t:"Vous les avez laissés se réorganiser, et rien n'est passé.", ligne:{ def:1 } },
        ko:{ t:"Ils se sont réorganisés plus vite que vous. Le stade l'a vu.", liens:{ supporters:-3, president:-1 } } },
    ] },
  { id:'jeune_rate', min:[70, 88], minDe: m => { const c = (m.chg || []).find(c => c.entrant && c.entrant.ref && c.entrant.ref.age <= 22);
      return c ? cMinApres(c.min, 8, 14, 70, 88) : null; },
    quand: cx => !!cx.jeuneEntreNom,
    qui: cx => cx.jeuneEntreNom,
    titre:"Le gamin passe à côté", ico:'🌱',
    texte: cx => `${cx.jeuneEntreNom} est entré à la ${cx.jeuneEntreMin}ᵉ. Trois ballons, trois ballons perdus. Il regarde vers le banc.`,
    opts:[
      { l:"L'appeler à la touche, le recadrer", p:.52, ligneCle:'mil',
        dits:[{c:'foot', t:"📋 il sait ce que tu attends"}, {c:'risk', t:"😶 il peut se refermer"}],
        ok:{ t:"Deux phrases, un geste. Le ballon suivant, il le garde, et le match change.", ligne:{ mil:1 }, joueur:2.5 },
        ko:{ t:"Il a eu peur de mal faire, et il n'a plus touché un ballon.", ligne:{ mil:-.8 }, joueur:-2.5 } },
      { l:"Le laisser jouer, lui faire un signe", p:.48, ligneCle:'att', qui: cx => cx.jeuneEntreNom, par:true,
        dits:[{c:'foot', t:"🌱 il apprend à se relever seul"}, {c:'risk', t:"🎲 un ballon perdu de plus, au mauvais endroit"}],
        ok:{ t:"Il s'est relevé tout seul, et c'est lui qui la met au fond.", but:1, joueur:3, liens:{ presse:2 } },
        ko:{ t:"Un ballon perdu de plus, au pire endroit.", butEux:1, joueur:-1.5 } },
    ] },
  { id:'montre', min:[74, 86], poids:.4, parAn:1,
    // à 0-4, personne ne joue la montre
    quand: cx => cx.eux >= cx.nous && cx.eux > 0 && cx.eux - cx.nous <= 1,
    titre:"Ils jouent la montre", ico:'⌛',
    texte: cx => `${cx.min}ᵉ. Leur gardien met quarante secondes à dégager, et un des leurs reste au sol à chaque contact.`,
    opts:[
      { l:"Aller le dire au quatrième arbitre", p:.4, ligneCle:'att',
        dits:[{c:'foot', t:"⏱️ du temps additionnel en plus"}, {c:'risk', t:"🗣️ il n'aime pas qu'on lui parle"}],
        ok:{ t:"Six minutes de temps additionnel. Il vous en fallait cinq.", but:1, liens:{ supporters:4 } },
        ko:{ t:"Il t'a fait signe de te rasseoir, et pas une seconde de plus.", liens:{ president:-2, presse:-2 } } },
      { l:"Jouer plus vite, ne plus leur laisser le ballon", p:.5, ligneCle:'mil',
        dits:[{c:'foot', t:"🏃 touche rapide, coup franc joué vite"}, {c:'risk', t:"🫁 les jambes y passent"}],
        ok:{ t:"Plus un arrêt de jeu, plus un ballon pour eux. Ça a fini par céder.", but:1, fit:-2 },
        ko:{ t:"À vouloir aller trop vite, vous le leur avez rendu.", butEux:1, fit:-3 } },
    ] },
  { id:'gardien', min:[20, 80], poids:.2, parAn:1,
    quand: cx => !!cx.gardienNom && cx.sortGardien,
    qui: cx => cx.gardienNom,
    titre:"Ton gardien se tient l'épaule", ico:'🧤',
    texte: cx => `${cx.gardienNom} grimace après une sortie aérienne. Il fait signe que ça va.`,
    opts:[
      { l:"Le garder : il dit que ça va", p:.58, ligneCle:'def',
        dits:[{c:'foot', t:"🧤 ton numéro un reste"}, {c:'risk', t:"🩹 s'il ment, ça se paiera"}],
        ok:{ t:"Il a fini le match sans rien laisser passer.", ligne:{ def:1 } },
        ko:{ t:"Un ballon facile, et il n'a pas pu lever le bras.", butEux:1, joueur:-2 } },
      { l:"Faire entrer le remplaçant", p:.55, ligneCle:'def', sortir:true,
        dits:[{c:'foot', t:"🩹 pas de risque pour la suite"}, {c:'risk', t:"🧤 il n'a pas joué depuis des semaines"}],
        ok:{ t:"Le remplaçant n'a pas eu grand-chose à faire, et il l'a bien fait.", ligne:{ def:.6 } },
        ko:{ t:"Froid, pas dans le rythme, il se troue sur le premier ballon.", butEux:1 } },
    ] },
];

/* ---------------- le match ---------------- */
function cLancerMatch(info){
  /* `info` : le match de coupe ou d'Europe de la semaine. Le groupe n'est pas celui
     de samedi (il n'est pas encore posé : c'est ta composition qui dit qui joue), la
     préparation ne compte que si c'est lui qu'on a préparé (`planMer`), le stade et l'élan
     du championnat ne jouent pas. */
  const adv = info ? { ...advMer(info), dom: !!info.dom } : adversaire(S.journee);
  const eq = info ? pourEurope(true, () => equipeDuJour(1, cForcesCompo(true))) : cEquipeDuJourLue();
  const fo = cFormeOnze(eq.onze), af = affinite(eq.onze, cStrat().s);
  const nous = cForce(eq.ecart, fo, af) + (info ? (S.grp.planMer || 0) - (S.grp.plan || 0) : 0);
  const porte = adv.dom && !info ? clamp((S.liens.supporters - 50) * .034, -1.2, 1.2) : 0;
  const dyn = info ? 0 : dynMatch(S.club.nom, adv.nom);
  const jeuN = notreJeu(), jeuE = jeuAdverse(adv, !!info), duel = effetStyles(jeuN, jeuE), ter = terrainForce(adv, eq.onze, jeuN.s, jeuE.s);
  const diff = nous - adv.force + avantageTerrain(adv) + porte + dyn + (info ? 1.2 : 0) + duel + ter;
  const vol = volStyles(jeuN.s, jeuE.s);
  const lamN = tameXG(1.35 * Math.exp(diff / 19)) * vol;
  /* « Les laisser venir et frapper dans le dos » ouvre vraiment des espaces : sans
     cette ligne, l'option annonçait un risque qui n'existait pas. */
  const lamE = tameXG(1.35 * Math.exp(-diff / 19)) * (1 + (S.grp.ouvert || 0)) * vol;
  const m = { adv, statut:'coach', bn:0, be:0, evs:[], jeuN, jeuE, duel, ter, minutes:0, note:null, buts:0, passes:0,
    faits:[], moments:[], jaune:0, blessure:0,
    onze: eq.onze, banc: eq.banc, reserve: eq.reserve,
    absents: eq.absents.map(x => ({ nom:x.nom, poste:x.poste, raison: x.ref.susp > 0 ? 'susp' : 'blesse' })),
    compo: S.compoSem && (info ? S.compoSem.idMer : S.compoSem.id),
    ecartOnze: eq.ecart, porte, force: nous, dyn, esp: espResultat(diff - dyn),
    lam: { n: lamN, e: lamE }, fac: { n:1, e:1 },
    consignes: [{ k:'mt', min:45 }, { k:'chg', min:65 }],
    detail: cDetailForce(eq.ecart, fo, af, duel, ter), formeOnze: fo, affin: af,
    ecartForce: (S.club.force + eq.ecart) - adv.force };
  if (info){
    m.mer = { c: info.c, t: info.t, dom: !!info.dom, finale: !!info.finale };
    m.comp = info.c; m.tour = info.t;
    m.detail = m.detail.filter(x => x.k !== 'plan');
    if (S.grp.planMer) m.detail.push({ k:'plan', t:"La préparation de mercredi", v:S.grp.planMer });
    /* Tirs au but ou prolongation : tiré au coup de sifflet final (`cFinMercredi()`),
       pas ici — les consignes et les situations réécrivent le score en route. */
  }

  poserOccasions(m, cTravailSegs(info ? [{ de:0, a:90, n:lamN, e:lamE }] : segsFuite(lamN, lamE), jeuE.s));
  let evs = m.evs;
  const mins = shuffle([...Array(90).keys()].map(i => i + 1).filter(x => !evs.some(e => e.min === x)));
  if (Math.random() < .14) evs.push({ min: mins.pop(), type:'penalty', nous: Math.random() < .5 });
  if (Math.random() < .5) evs.push({ min: mins.pop(), type:'jaune', nous: Math.random() < .5 });
  if (Math.random() < .09) evs.push({ min: mins.pop(), type:'rouge', nous: Math.random() < .5 });
  if (Math.random() < .12) evs.push({ min: mins.pop(), type:'blessure', nous: Math.random() < .5 });
  evs.sort((a, b) => a.min - b.min);
  m.evs = evs;

  const chg = planChangements(m, eq.onze, eq.banc);
  m.chg = chg;
  preparerAdieu(m);          // le dernier match d'un ancien (vecu.js)
  if (!info) avancerChangements(m);   // « changer plus tôt » (terrain.js)
  // un expulsé ne finit pas le match : c'est ce qui rend le nombre de sortants impair
  const finissent = new Set((m.onze || []).filter(x => !chg.some(c => c.sortant === x)));
  m.expulses = [];
  evs.filter(e => (e.type === 'jaune' || e.type === 'rouge') && e.nous)
    .forEach(e => { e.qui = surLeBanc(m, e.min, 'carton'); });
  evs.filter(e => e.type === 'rouge' && e.nous).forEach(e => {
    if (e.min > 88) e.min = 88;
    const l = [...finissent];
    if (!l.length){ e.nous = false; e.qui = buteurAdverse(adv) || adv.nom; return; }
    const x = pick(l); finissent.delete(x); e.qui = x.nom;
    m.expulses.push({ nom: e.qui, min: e.min });
  });
  m.evs = evs = evs.filter(e => {
    if (e.type !== 'blessure' || !e.nous) return true;
    const l = chg.filter(c => c.sortant);
    if (!l.length) return false;
    const c = pick(l); e.min = c.min; e.qui = c.sortant.nom; e.sortie = true;
    return true;
  });
  evs.sort((a, b) => a.min - b.min);
  evs.filter(e => e.type === 'but' && e.nous).forEach(e => {
    e.qui = surLeBanc(m, e.min, 'but');
    if (Math.random() < .55){ const p = surLeBanc(m, e.min, 'but'); if (p !== e.qui) e.passe = p; }
  });
  evs.filter(e => e.type === 'but' && !e.nous).forEach(e => e.qui = buteurAdverse(adv) || adv.nom);

  S.momentIdx = 0;
  const rouge1 = evs.filter(e => e.type === 'rouge').map(e => e.min).sort((a, b) => a - b)[0];
  if (rouge1) cRejouerApres(m, rouge1);   // le score d'après l'expulsion se joue à dix
  cTirerMoments(m);
  S.match = m;
  if (info){ cAttacherPrep(m, true); cSuiteMatch(); return; }   // la semaine de samedi reste entière
  m.arret = S.semaineArret || null; S.semaineArret = null;
  m.annexe = S.annexe || null; S.annexe = null;
  m.seance = S.seance || null;
  cAttacherPrep(m, false);
  cSuiteMatch();
}
function cAttacherPrep(m, mer){
  m.prep = S.prep && !!S.prep.mer === mer ? S.prep : null;
  if (m.prep && m.prep.adv){
    /* CE QUE TU SAIS D'EUX : chaque préparation contre un club est gardée, avec le
       nom de leur entraîneur, pour que la fiche puisse dire ce qui a marché — et
       que ça vaut moins quand il est parti. */
    S.memAdv = S.memAdv || {};
    const l = S.memAdv[m.prep.adv] = S.memAdv[m.prep.adv] || [];
    l.push({ an: S.annee, j: S.journee, style: m.prep.style, k: m.prep.k, bon: m.prep.bon, coach: m.prep.coach });
    if (l.length > 6) l.shift();
  }
  cNoterButsTravailles(m);
}
/* LE TRAVAIL SE VOIT DANS LE FILM : le but marqué quand leur pressing est tombé (les corners
   travaillés, eux, sont de vrais corners : `poserOccasions()`). Sans ça, une semaine de travail ne serait qu'un
   chiffre dans la force. */
function cNoterButsTravailles(m){
  const nos = m.evs.filter(e => e.type === 'but' && e.nous);
  const p = m.prep; if (!p || !p.bon) return;
  const r = STYLES_ADV[p.style].rep[p.k]; if (!r.but) return;
  const l = nos.filter(e => !e.note && (!r.tard || e.min >= 60));
  if (l.length && Math.random() < .75) pick(l).note = r.but;
}
/* ZÉRO À DEUX DÉCISIONS PAR MATCH, et jamais deux fois la même famille de suite :
   le même garde-fou que pour les arrêts, parce que c'est le même défaut (« le
   kiné apparaît un peu tout le temps »). La mi-temps est la plus fréquente, et
   c'est normal — elle arrive à tous les matchs. */
/* Ce qu'une situation de match sait du match à sa minute : le score, l'expulsion,
   le blessé, le cadre. Extrait pour être relu quand une consigne a réécrit la suite —
   une situation tirée au coup d'envoi ne doit pas parler d'un score qui n'existe plus. */
function cCx(m, min){
  let n = 0, e = 0;
  (m.evs || []).forEach(x => { if (x.type === 'but' && x.min < min) x.nous ? n++ : e++; });
  const cadre = S.equipe.filter(j => dispoDe(j)).sort((a, b) => b.niv - a.niv)[0];
  const jeune = S.equipe.find(j => j.monte);
  /* Qui est réellement sur le terrain à cette minute : une situation qui nomme
     quelqu'un le prend là, et pas dans l'effectif (« ton meilleur joueur ne court
     pas » nommait parfois un joueur resté sur le banc). */
  const sur = m.chg ? cSurTerrain(m, min) : [];
  const surNom = nom => sur.some(x => x.nom === nom);
  const champ = sur.filter(x => x.poste !== 'G');
  const parNiv = [...champ].sort((a, b) => b.niv - a.niv);
  const meilleur = parNiv[0], faible = parNiv[parNiv.length - 1];
  const gardien = sur.find(x => x.poste === 'G');
  const evs = m.evs || [];
  const jaune = evs.find(x => x.type === 'jaune' && x.nous && x.min <= 40 && x.min < min && surNom(x.qui));
  const bagarre = evs.find(x => x.type === 'jaune' && x.nous && x.min <= min && x.min >= min - 5 && surNom(x.qui));
  const butsEux = {};
  evs.forEach(x => { if (x.type === 'but' && !x.nous && x.min < min && x.qui && x.qui !== m.adv.nom)
    butsEux[x.qui] = (butsEux[x.qui] || 0) + 1; });
  const danger = Object.entries(butsEux).sort((a, b) => b[1] - a[1])[0];
  const avant = evs.filter(x => x.type === 'but' && x.min < min);
  const dernier = avant[avant.length - 1];
  const jeuneE = (m.chg || []).find(c => c.entrant && c.min <= min - 8 && c.entrant.ref
    && c.entrant.ref.age <= 22 && surNom(c.entrant.nom));
  const capitaine = champ.find(x => x.nom === dCapitaine()) || [...champ].sort((a, b) => ((b.ref && b.ref.age) || 0) - ((a.ref && a.ref.age) || 0))[0];
  const tireurs = champ.filter(x => x.poste === 'A' || x.poste === 'M').sort((a, b) => b.niv - a.niv);
  const tireur = tireurs[0];
  const chaud = evs.filter(x => x.type === 'but' && x.nous && x.min < min && surNom(x.qui) && (!tireur || x.qui !== tireur.nom))
    .map(x => x.qui)[0] || (tireurs[1] && tireurs[1].nom) || '';
  const advNom = m.adv.nom || '';
  const dix = (m.expulses || []).some(x => x.min <= min) ? cPaireDix(m, min) : {};
  const soif = champ.filter(x => x.ref && x.ref.sec >= (x.poste === 'A' ? 5 : 9) && (x.poste === 'A' || x.poste === 'M')
    && (!tireur || x.nom !== tireur.nom) && !evs.some(y => y.type === 'but' && y.nous && y.qui === x.nom && y.min < min))
    .sort((a, b) => (b.poste === 'A' ? 1 : 0) - (a.poste === 'A' ? 1 : 0) || b.ref.sec - a.ref.sec)[0];
  return { min, nous:n, eux:e, ...dix, ...cxTerrain(m, min, sur), ...cxVecu(m, min, sur), soifNom: soif ? soif.nom : '', soifN: soif ? soif.ref.sec : 0, dom: m.adv.dom, journee: S.journee, advNom,
    meilleurNom: meilleur ? meilleur.nom : '', sortMeilleur: !!(meilleur && cPaireDe(m, min, meilleur.nom)),
    faibleNom: faible ? faible.nom : '', sortFaible: !!(faible && cPaireDe(m, min, faible.nom)),
    gardienNom: gardien ? gardien.nom : '', sortGardien: !!(gardien && cPaireDe(m, min, gardien.nom)),
    jauneNom: jaune ? jaune.qui : '', jauneMin: jaune ? jaune.min : 0, sortJaune: !!(jaune && cPaireDe(m, min, jaune.qui)),
    bagarreNom: bagarre ? bagarre.qui : '', bagarreMin: bagarre ? bagarre.min : 0,
    sortBagarre: !!(bagarre && cPaireDe(m, min, bagarre.qui)),
    dangerNom: danger ? danger[0] : '', dangerButs: danger ? danger[1] : 0,
    egaliseTard: !!dernier && dernier.nous && dernier.min >= 70 && n === e && n >= 1, egaliseMin: dernier ? dernier.min : 0,
    blesseEux: evs.some(x => x.type === 'blessure' && !x.nous && x.min <= min && x.min >= min - 6),
    jeuneEntreNom: jeuneE ? jeuneE.entrant.nom : '', jeuneEntreMin: jeuneE ? jeuneE.min : 0,
    capitaineNom: capitaine ? capitaine.nom : '',
    tireurNom: tireur ? tireur.nom : '', autreTireur: (tireurs[1] && tireurs[1].nom) || '', chaudNom: chaud,
    fr: S.grp ? S.grp.fr : 70, avancables: m.chg ? cAvancables(m, min).length : 0,
    lourde: S.journee >= 12 && S.journee <= 24 && (S.journee * 7 + advNom.length) % 4 === 0,
    rouge: (m.expulses || []).some(x => x.min <= min),
    blesse: (m.evs || []).some(e => e.type === 'blessure' && e.nous && Math.abs(e.min - min) <= 12),
    blesseNom: ((m.evs || []).find(e => e.type === 'blessure' && e.nous) || {}).qui || (cadre && cadre.nom) || "Ton joueur",
    penalty: (m.evs || []).some(e => e.type === 'penalty' && e.nous && Math.abs(e.min - min) <= 10),
    cadre: !!cadre, cadreNom: cadre ? cadre.nom : '', sujet: cadre ? cadre.nom : '',
    jeuneNom: jeune ? jeune.nom : '' };
}
/* À dix : celui qu'on sacrifie (un attaquant), celui qui entre derrière si un changement
   reste possible, et celui qui courra pour deux si on garde tout le monde. */
function cPaireDix(m, t){
  const chg = m.chg || [], sur = cSurTerrain(m, t).filter(x => x.poste !== 'G');
  // un changement prévu plus tard peut toujours être annulé : c'est ce que fait un coach à dix
  const libre = x => cLibre(m, x.nom, t) && !chg.some(c => c.sortant === x && c.min > t && !cAnnulable(m, c, t));
  const par = po => sur.filter(x => x.poste === po && libre(x)).sort((a, b) => a.niv - b.niv);
  const s = par('A')[0] || par('M')[0]; if (!s) return {};
  const court = sur.filter(x => x !== s && x.poste === 'M').sort((a, b) => b.niv - a.niv)[0]
    || sur.filter(x => x !== s && x.poste === 'D').sort((a, b) => b.niv - a.niv)[0];
  const place = chg.filter(c => !c.gardien).length < 5 || chg.some(c => cAnnulable(m, c, t));
  const entres = new Set(chg.filter(c => c.min <= t || !cAnnulable(m, c, t)).map(c => c.entrant && c.entrant.nom));
  const e = place ? ['D', 'M'].map(po => (m.banc || []).filter(x => x.poste === po && !entres.has(x.nom))
    .sort((a, b) => b.niv - a.niv)[0]).find(Boolean) : null;
  return { dixS: s.nom, dixE: e ? e.nom : '', dixCourt: court ? court.nom : '', rougeNom: (m.expulses[0] || {}).nom || '' };
}
function cFaireDix(m, t, cx){
  m.chg = (m.chg || []).filter(c => !(c.min > t && cAnnulable(m, c, t) && (c.entrant.nom === cx.dixE || c.sortant.nom === cx.dixS)));
  return cFaireTactique(m, t, { e:cx.dixE, s:cx.dixS }).length > 0;
}
/* Le texte d'une option peut dépendre de la situation : qui sort, qui attend. Deux lignes par
   option, pas plus : ce qu'un grand club fait payer prend la place du coût habituel, et ce
   qu'un petit club pardonne ne se dit pas. */
function cOptsVues(mo, cx){
  const vue = (o, i, plus) => { const ici = cEnjeuOpt(mo.id, i, o), d = typeof o.dits === 'function' ? o.dits(cx) : o.dits;
    return { l: typeof o.l === 'function' ? o.l(cx) : o.l, dits: ici && ici.c === 'risk' ? d.filter(x => x.c !== 'risk').slice(0, 1).concat({ c:ici.c, t:ici.t }) : d, plus }; };
  return mo.opts.map((o, i) => vue(o, i)).concat(cPlusVus(mo.id).map(x => vue(x.o, mo.opts.length + x.k, x.k)));
}
/* La mi-temps n'est plus une situation tirée au sort : c'est la consigne `mt`, qui
   arrive à chaque match où le score se joue encore. */
const MOMENTS_REMPLACES = ['mitemps_mene', 'mitemps_devant'];
function cTirerMoments(m){
  const dispo = [];
  CMOMENTS.forEach(mo => {
    if (MOMENTS_REMPLACES.includes(mo.id) || mo.parAn && ((S.vuMom || {})[mo.id] || 0) >= mo.parAn) return;
    // une situation qui parle d'un événement tombe juste après lui, pas au hasard
    const min = mo.minDe ? mo.minDe(m) : mo.min[0] === mo.min[1] ? mo.min[0] : ri(mo.min[0], mo.min[1]);
    if (min == null) return;
    const cx = cCx(m, min);
    let ok = false; try { ok = mo.quand(cx); } catch(e){ ok = false; }
    if (ok) dispo.push({ mo, min, cx });
  });
  const recents = S.recentMoments || [];
  let frais = dispo.filter(x => !recents.includes(x.mo.id));
  if (!frais.length) frais = dispo;
  const combien = Math.random() < .38 ? 0 : Math.random() < .84 ? 1 : 2;
  /* LE TIRAGE EST PONDÉRÉ (le propriétaire, 21/12/2026 : « c'est souvent le même… la
     88ᵉ… votre meilleur joueur ne court pas »). Mesuré avant : « la décision » et « il
     ne court pas » faisaient 68 % des tirages, parce qu'elles étaient applicables à
     huit matchs sur dix. Elles pèsent moins, et douze autres sont arrivées. */
  /* Et une situation déjà vue cette saison pèse moins à chaque passage (28/12/2026) : le
     gardien, le coup franc et la montre faisaient à eux trois un tiers des arrêts. Baisser
     leur poids ne suffisait pas (souvent, rien d'autre n'était possible) : ils ont un
     maximum par saison (`parAn`). */
  const vus = S.vuMom || (S.vuMom = {});
  const pds = x => (x.mo.poids == null ? 1 : x.mo.poids) / (1 + (vus[x.mo.id] || 0));
  // un carton rouge ne se rate pas : la situation arrive à chaque fois
  const pris = dispo.filter(x => x.mo.prio), sac = shuffle(frais.filter(x => !x.mo.prio));
  while (pris.length < combien && sac.length){
    const tot = sac.reduce((a, x) => a + pds(x), 0);
    let r = Math.random() * tot, k = 0;
    for (; k < sac.length - 1; k++){ r -= pds(sac[k]); if (r <= 0) break; }
    const x = sac.splice(k, 1)[0];
    // deux situations à la même minute ne se lisent pas
    if (!pris.some(y => Math.abs(y.min - x.min) < 3)) pris.push(x);
  }
  pris.sort((a, b) => a.min - b.min);
  m.moments = pris.map(x => ({ id:x.mo.id, min:x.min, titre:x.mo.titre, ico:x.mo.ico,
    texte: x.mo.texte(x.cx), cx:x.cx,
    opts: cOptsVues(x.mo, x.cx) }));
  m.momentDefs = pris.map(x => x.mo.id);
  m.momentDefs.forEach(id => vus[id] = (vus[id] || 0) + 1);
  S.recentMoments = [...m.momentDefs, ...recents].slice(0, 4);
}
function cSuiteMatch(){
  const m = S.match;
  for (;;){
    const mo = m.moments && S.momentIdx < m.moments.length ? m.moments[S.momentIdx] : null;
    const co = (m.consignes || []).find(c => !c.fait);
    if (co && (!mo || co.min <= mo.min)){
      // la consigne ne s'arrête que si le match se joue encore
      if (co.k === 'mt' && !cSeJoue(m, co.min)){ co.fait = true; co.saute = true; continue; }
      cPreparerConsigne(m, co);
      // une seule option n'est pas une décision : on ne s'arrête pas
      if (co.opts.length < 2){ co.fait = true; co.saute = true; continue; }
      S.ecran = 'cconsigne'; sauver(); rendre(); return;
    }
    if (mo){ S.ecran = 'cmoment'; sauver(); rendre(); return; }
    break;
  }
  cFinirMatch();
}

/* ================== LES CONSIGNES : LA MI-TEMPS ET LES CHANGEMENTS ==================
   Le propriétaire, 19/12/2026 : « peu importe mes choix, le match il était voué à être
   perdu… faut que je puisse faire plus de choix au cours du match, des changements pour
   influencer la dynamique du match ». « Ne rien changer » a existé un jour, puis il l'a
   retirée (20/12/2026 : « retire ne [rien] faire ») : quand le match se joue, on choisit.
   Mesuré avant : 39 % des matchs n'avaient **aucune** décision, et une décision ne
   changeait le résultat que dans un match sur six.
   Deux rendez-vous par match, à la mi-temps et vers la 65ᵉ, et **seulement quand le
   match se joue encore** (mené de deux buts au plus, ou un but d'avance au plus) : un
   4-0 à la pause ne demande rien. Choisir réécrit la suite du match à partir de cette
   minute — le score jusque-là ne bouge pas, la suite se rejoue avec la consigne.
   Les changements sont de **vrais** changements : le film, les minutes et les notes
   les comptent comme les autres. */
const CCONSIGNES = {
  mt: { titre:"La mi-temps", ico:'🗣️',
    texte: () => "Dans le vestiaire, ils te regardent.",
    opts:[
      { id:'attaquer', ico:'⚔️', l:"Monter d'un cran", n:1.4, e:1.32, cout:{ fr:-2.5 },
        dits:[{c:'foot', t:"⚽ plus d'occasions pour vous"}, {c:'risk', t:"🚪 plus d'espaces dans votre dos"}],
        ok:"Tu les as fait monter d'un cran." },
      { id:'fermer', ico:'🧱', l:"Resserrer les lignes", n:.68, e:.64, cout:{ supporters:-1.5, presse:-1 },
        dits:[{c:'foot', t:"🧱 ils trouveront moins d'espaces"}, {c:'risk', t:"⚽ moins d'occasions"}],
        ok:"Tu as resserré les lignes." },
    ] },
  chg: { titre:"Les changements", ico:'🔄',
    texte: () => "Il reste vingt-cinq minutes.",
    opts:[
      { id:'att', ico:'⚔️', l:"Un attaquant de plus", n:1.55, e:1.45, tact:'A', rancune:2,
        dits:[{c:'foot', t:"⚽ trois devant pour aller la chercher"}, {c:'risk', t:"😤 celui qui sort le prend mal"}],
        ok:"Tu as tout mis devant." },
      { id:'def', ico:'🧱', l:"Un défenseur de plus", n:.58, e:.55, tact:'D', rancune:1.5, cout:{ supporters:-1 },
        dits:[{c:'foot', t:"🧱 on ferme derrière"}, {c:'risk', t:"⚽ plus grand monde devant"}],
        ok:"Tu as fermé la boutique." },
    ] },
};
/* QUI FAIS-TU ENTRER ? (le propriétaire, 29/12/2026 : « on gagne 3-0, on veut donner du
   temps de jeu à un joueur et on peut pas », puis « je rajouterais l'option de ne faire
   aucun changement », et « faut pas que ça empêche les changements habituels, ça donne un
   peu de temps de jeu à tout le monde »). Trois noms au plus, chacun avec sa raison et
   celui qui sort à sa place. Les changements prévus se font toujours à leur heure : si
   celui qu'on choisit était prévu, il entre plus tôt, sinon il s'ajoute. */
const C_ENTRANTS = 3;
function cEntrants(m, t){
  const chg = m.chg || [], sur = cSurTerrain(m, t), promis = new Set(cParoles().map(p => p.nom));
  if (chg.filter(c => !c.gardien).length >= 5 && !chg.some(c => cAnnulable(m, c, t)) && !cAvancables(m, t).length) return [];
  const dejaEntre = new Set(chg.filter(c => c.min <= t && c.entrant).map(c => c.entrant.nom));
  const fautes = new Set();
  const l = (m.banc || []).filter(x => x.poste !== 'G' && x.ref && !dejaEntre.has(x.nom)).map(x => {
    const j = x.ref, w = promis.has(x.nom) ? 4 : j.monte ? 2.6 : cEstNouveau(j) ? 2.4 : cAttend(j) >= 2 ? 1.5 + Math.min(1.4, j.attente * .12) : 0;
    const why = promis.has(x.nom) ? "Tu lui as promis du temps de jeu." : j.adapt > 0 ? "Il cherche encore ses marques ici."
      : j.monte || j.age <= 21 && cEstNouveau(j) ? `${j.age} ans, il a encore tout à montrer.` : cEstNouveau(j) ? "Il n'est pas encore installé."
      : `Il manque de rythme : ${cAttend(j) >= 6 ? 'des semaines' : `${cAttend(j)} matchs`} sans commencer.`;
    return { x, w, why };
  }).filter(y => y.w > 0).sort((a, b) => b.w - a.w || b.x.niv - a.x.niv);
  const out = [];
  l.forEach(y => {
    if (out.length >= C_ENTRANTS) return;
    const prevu = chg.find(c => c.entrant && c.entrant.nom === y.x.nom && c.min > t);
    if (prevu && (cBlessureLiee(m, prevu) || !cLibre(m, prevu.sortant.nom, t))) return;
    const s = prevu ? prevu.sortant : sur.filter(z => z.poste === y.x.poste && !fautes.has(z.nom) && cLibre(m, z.nom, t)
        && !chg.some(c => c.entrant && c.entrant.nom === z.nom) && !chg.some(c => c.sortant && c.sortant.nom === z.nom && (cBlessureLiee(m, c) || c.min <= t)))
      .sort((a, b) => ((b.ref || {}).charge || 0) - ((a.ref || {}).charge || 0) || a.niv - b.niv)[0];
    if (!s) return;
    fautes.add(s.nom);
    const buts = m.evs.filter(e => e.type === 'but' && e.nous && e.qui === s.nom && e.min <= t).length;
    const d = s.niv - y.x.niv;
    out.push({ e:y.x.nom, s:s.nom, why:y.why, buts, d: Math.round(d * 10) / 10, prevu: !!prevu });
  });
  return out;
}
/* Ce que l'entrée coûte, écrit avant le clic : celui qui sort, et l'équipe s'il y perd. */
function cDitsEntrant(q){
  return [{ c:'foot', t:`⏱️ il prend du temps de jeu` },
    { c:'risk', t: q.buts >= 2 ? `😤 ${q.s} a ${q.buts} buts, il voulait le suivant` : q.buts ? `😤 ${q.s} vient de marquer` : `😶 ${q.s} sort plus tôt que prévu` },
    ...(q.d >= 4 ? [{ c:'risk', t:`📉 ${q.s} est ${cMotEcart(q.d)}` }] : [])];
}
function cFaireEntrer(m, t, q){
  const chg = m.chg, prevu = chg.find(c => c.entrant && c.entrant.nom === q.e && c.min > t);
  if (prevu) prevu.min = t + ri(1, 2);
  else {
    // celui qui sort avait peut-être un autre remplaçant prévu : c'est le nôtre qui entre
    const autre = chg.findIndex(c => c.sortant && c.sortant.nom === q.s && c.min > t);
    if (autre >= 0) chg.splice(autre, 1);
    if (!cFaireTactique(m, t, { e:q.e, s:q.s }, false).length) return false;
  }
  chg.sort((a, b) => a.min - b.min);
  const j = cJoueur(q.e), s = cJoueur(q.s);
  if (j){ bougerForme(j, 1.2); j.rancune = Math.max(0, (j.rancune || 0) - 1); j.tc = cTitus(j) + .35; if (j.age <= 26) cGrandir(j, .15);
    j.attente = Math.max(0, (j.attente || 0) - 3); }
  if (s) s.rancune = Math.min(6, (s.rancune || 0) + (q.buts >= 2 ? 2 : q.buts ? 1 : .2));
  return true;
}
/* Une option de consigne : écrite d'avance, ou fabriquée avec les noms du moment. */
function cOptConsigne(co, id){
  if (id === 'rien') return { id, ico:'🪑', l:"Laisser l'équipe comme ça", ok:"Tu n'as touché à rien.", rien:true,
    dits:[{ c:'neutre', t:"🔄 les changements prévus suffiront" }] };
  if (/^q\d$/.test(id)){ const q = (co.qui || [])[+id.slice(1)]; if (!q) return null;
    return { id, ico:'🔄', l:`Faire entrer ${q.e}`, q, dits:cDitsEntrant(q), ok:"" }; }
  return CCONSIGNES[co.k].opts.find(x => x.id === id) || null;
}
function cScoreA(m, t){
  let n = 0, e = 0;
  (m.evs || []).forEach(x => { if (x.type === 'but' && x.min <= t) x.nous ? n++ : e++; });
  return { n, e, d: n - e };
}
function cSeJoue(m, t){ const d = cScoreA(m, t).d; return d >= -2 && d <= 1; }
/* LES CHANGEMENTS NE REVIENNENT PAS SI RIEN N'A BOUGÉ. Mesuré avec deux arrêts
   systématiques : 1,8 par match, soixante clics de plus par saison. Si tu as déjà
   parlé à la pause et que le score n'a pas changé depuis, le plan tient. */
function cRevient(m, co){
  if (co.k !== 'chg') return true;
  const mt = (m.consignes || []).find(c => c.k === 'mt');
  if (!mt || mt.saute) return true;
  return cScoreA(m, co.min).d !== cScoreA(m, mt.min).d;
}
// personne n'a de carton, de blessure ou d'expulsion à son nom après cette minute
function cLibre(m, nom, t){ return !(m.evs || []).some(e => e.qui === nom && e.min > t && e.type !== 'but'); }
function cBlessureLiee(m, c){
  return (m.evs || []).some(e => e.type === 'blessure' && e.sortie && c.sortant && e.qui === c.sortant.nom && e.min === c.min);
}
function cAnnulable(m, c, t){
  return c.min > t && !c.gardien && c.entrant && c.sortant && !cBlessureLiee(m, c) && cLibre(m, c.entrant.nom, t);
}
function cSurTerrain(m, t){
  return surLeTerrainA(m, t).filter(x => !(m.expulses || []).some(z => z.nom === x.nom && z.min <= t));
}
/* Le changement tactique : un attaquant pour un défenseur, ou l'inverse. Une ligne
   ne descend pas sous trois défenseurs, trois milieux ou un attaquant. */
function cPaire(m, t, poste){
  const chg = m.chg || [];
  const nb = chg.filter(c => !c.gardien).length;
  if (nb >= 5 && !chg.some(c => cAnnulable(m, c, t))) return null;
  const entrent = new Set(chg.map(c => c.entrant && c.entrant.nom));
  const sortent = new Set(chg.map(c => c.sortant && c.sortant.nom));
  const sur = cSurTerrain(m, t);
  const e = (m.banc || []).filter(x => x.poste === poste && !entrent.has(x.nom)).sort((a, b) => b.niv - a.niv)[0];
  if (!e) return null;
  const cnt = po => sur.filter(x => x.poste === po).length;
  const cibles = poste === 'A' ? [['D', 4], ['M', 4]] : [['A', 2], ['M', 4]];
  for (const [po, mini] of cibles){
    if (cnt(po) < mini) continue;
    const s = sur.filter(x => x.poste === po && !sortent.has(x.nom) && cLibre(m, x.nom, t))
      .sort((a, b) => a.niv - b.niv)[0];
    if (s) return { e: e.nom, s: s.nom };
  }
  return null;
}
// les changements prévus qu'on peut avancer : ni blessure, ni carton à venir pour celui qui sort
function cAvancables(m, t){
  return (m.chg || []).filter(c => c.min > t + 4 && !c.gardien && c.sortant && c.entrant
    && !cBlessureLiee(m, c) && cLibre(m, c.sortant.nom, t)).slice(0, 3);
}
function cPreparerConsigne(m, co){
  if (co.k === 'mt'){ co.opts = ['attaquer', 'fermer']; return; }
  // le tactique ne se propose que si le match se joue encore, et que quelque chose a bougé
  const joue = cSeJoue(m, co.min) && cRevient(m, co);
  co.paires = joue ? { att: cPaire(m, co.min, 'A'), def: cPaire(m, co.min, 'D') } : {};
  /* LA 65ᵉ NE S'ARRÊTE QUE SI ELLE A UNE RAISON (29/12/2026 : « on perd en fluidité »).
     Mesuré : 1,8 arrêt par match entre la pause et la 65ᵉ. Le score a bougé, ou le match est
     plié devant et quelqu'un attend, ou tu as donné ta parole ; sinon les changements prévus
     se font tout seuls. */
  const promis = cParoles().some(p => (m.banc || []).some(x => x.nom === p.nom));
  co.qui = joue || promis || cScoreA(m, co.min).d >= 2 ? cEntrants(m, co.min) : [];
  const l = [co.paires.att ? 'att' : null, co.paires.def ? 'def' : null, ...co.qui.map((_, i) => 'q' + i)].filter(Boolean);
  co.opts = l.length ? l.concat('rien') : [];
}
function cSousConsigne(co, id){
  const p = co.paires && co.paires[id];
  if (p) return `${p.e} entre, ${p.s} sort`;
  if (/^q\d$/.test(id)){ const q = co.qui[+id.slice(1)]; return `${q.why} ${q.s} sort.`; }
  return null;
}
function cFaireTactique(m, t, paire, tactique = true){
  if (!paire) return [];
  const tous = [...(m.onze || []), ...(m.banc || [])];
  const e = (m.banc || []).find(x => x.nom === paire.e), s = tous.find(x => x.nom === paire.s);
  if (!e || !s) return [];
  if (m.chg.filter(c => !c.gardien).length >= 5){
    const an = m.chg.filter(c => cAnnulable(m, c, t)).sort((a, b) => b.min - a.min)[0];
    if (!an) return [];
    m.chg.splice(m.chg.indexOf(an), 1);
  }
  m.chg.push({ min: Math.min(89, t + ri(1, 3)), entrant: e, sortant: s, tactique });
  if (!tactique && s.ref) s.ref.rancune = Math.min(6, (s.ref.rancune || 0) + 1.2);
  m.chg.sort((a, b) => a.min - b.min);
  return [paire];
}
function cFaireFrais(m, t){
  const l = cAvancables(m, t);
  l.forEach(c => {
    c.min = t + ri(1, 4);
    // sortir à l'heure de jeu, c'est une vexation
    if (c.sortant.ref) c.sortant.ref.rancune = Math.min(6, (c.sortant.ref.rancune || 0) + 1.2);
  });
  m.chg.sort((a, b) => a.min - b.min);
  return l.map(c => ({ e: c.entrant.nom, s: c.sortant.nom }));
}
/* FAIRE SORTIR UN JOUEUR NOMMÉ, POUR DE VRAI. Une situation qui dit « le sortir »
   doit le faire sortir dans le film : c'est la règle « tu sors, donc quelqu'un
   entre ». Son changement prévu est avancé s'il en a un, sinon un remplaçant de son
   poste entre. */
function cPaireDe(m, t, nom){
  const sur = cSurTerrain(m, t), s = sur.find(x => x.nom === nom);
  if (!s || !cLibre(m, nom, t)) return null;
  const chg = m.chg || [];
  const prevu = chg.find(c => c.sortant && c.sortant.nom === nom && c.min > t && c.entrant && !cBlessureLiee(m, c));
  if (prevu) return { e: prevu.entrant.nom, s: nom, avance: true };
  if (chg.filter(c => !c.gardien).length >= 5 && !chg.some(c => cAnnulable(m, c, t))) return null;
  const entrent = new Set(chg.map(c => c.entrant && c.entrant.nom));
  const e = (m.banc || []).filter(x => x.poste === s.poste && !entrent.has(x.nom)).sort((a, b) => b.niv - a.niv)[0];
  return e ? { e: e.nom, s: nom } : null;
}
function cSortir(m, t, nom){
  const p = cPaireDe(m, t, nom);
  if (!p) return null;
  if (p.avance){
    const c = m.chg.find(c => c.sortant && c.sortant.nom === nom && c.min > t);
    c.min = Math.min(89, t + ri(1, 3));
    if (c.sortant.ref) c.sortant.ref.rancune = Math.min(6, (c.sortant.ref.rancune || 0) + 1.2);
    m.chg.sort((a, b) => a.min - b.min);
    return p;
  }
  return cFaireTactique(m, t, p, false).length ? p : null;
}
/* Un but d'après dont le buteur ou le passeur n'est plus sur le terrain change de
   main : le but reste (le score vaut le film), c'est son auteur qui change. */
function cReprendreButeurs(m, t){
  (m.evs || []).forEach(e => {
    if (e.type !== 'but' || !e.nous || e.min <= t) return;
    const sur = cSurTerrain(m, e.min).map(x => x.nom);
    if (!sur.includes(e.qui)){ e.qui = surLeBanc(m, e.min, 'but'); delete e.fixe; }
    if (e.passe && (!sur.includes(e.passe) || e.passe === e.qui)) delete e.passe;
  });
}
// une situation tirée au coup d'envoi ne doit pas parler d'un score qui n'existe plus
function cRevaliderMoments(m, t){
  for (let i = (m.moments || []).length - 1; i >= S.momentIdx; i--){
    const v = m.moments[i]; if (v.min <= t) continue;
    const d = CMOMENTS.find(x => x.id === v.id); if (!d) continue;
    const cx = cCx(m, v.min);
    let ok = false; try { ok = d.quand(cx); } catch(e){ ok = false; }
    if (!ok) m.moments.splice(i, 1); else { v.cx = cx; v.texte = d.texte(cx); v.opts = cOptsVues(d, cx); }
  }
}
function cMinApres(min, a, b, lo, hi){ const x = min + ri(a, b); return x >= lo && x <= hi ? x : null; }
// le dernier but qui remet les deux équipes à égalité après la 70ᵉ, s'il y en a un
function cEgalisation(m){
  let n = 0, e = 0, g = null;
  (m.evs || []).filter(x => x.type === 'but').forEach(x => {
    x.nous ? n++ : e++;
    g = x.nous && n === e && x.min >= 70 ? x : (n === e ? g : null);
  });
  return g;
}
/* LA SUITE SE REJOUE À PARTIR DE CETTE MINUTE. Les buts déjà marqués restent, ceux
   qu'une situation de match a créés aussi ; les autres buts d'après sont retirés et
   retirés au sort avec la consigne. Puis les buteurs sont repris parmi ceux qui sont
   **réellement** sur le terrain, puisque les changements ont pu bouger. */
const C_ROUGE = { moins:.68, plus:1.42 };   // ce qu'on marque et ce qu'on encaisse à dix ; l'inverse pour ceux d'en face
function cRejouerApres(m, t){
  const lam = m.lam || { n:1.35, e:1.35 }, fac = m.fac || { n:1, e:1 };
  // chaque rouge change le match à partir de sa minute, pas avant
  const rouges = m.evs.filter(e => e.type === 'rouge'), bornes = [t, ...rouges.map(e => e.min), ...(m.mer ? [] : bornesFuite())].filter(x => x >= t && x < 90).concat(90).filter((x, i, l) => l.indexOf(x) === i).sort((a, b) => a - b);
  const segs = [];
  for (let i = 0; i < bornes.length - 1; i++){
    let n = 1, e = 1;
    rouges.forEach(r => { if (r.min > bornes[i]) return; n *= r.nous ? C_ROUGE.moins : C_ROUGE.plus; e *= r.nous ? C_ROUGE.plus : C_ROUGE.moins; });
    if (!m.mer) e *= facFuite(bornes[i]);   // le quart d'heure qu'on a travaillé (terrain.js)
    segs.push({ de:bornes[i], a:bornes[i + 1], n: lam.n * fac.n * n, e: lam.e * fac.e * e });
  }
  if (!m.jeuN){ m.jeuN = notreJeu(); m.jeuE = jeuAdverse(m.adv, !!m.mer); }   // match commencé avant les occasions
  m.evs = m.evs.filter(e => !(e.type === 'but' && !e.moment && e.min > t));
  poserOccasions(m, cTravailSegs(segs, m.jeuE.s));
  m.evs.forEach(e => { if (e.type === 'but' && !e.nous && !e.qui) e.qui = buteurAdverse(m.adv) || m.adv.nom; });
  m.evs.sort((a, b) => a.min - b.min);
  m.evs.forEach(e => {
    if (e.type !== 'but' || !e.nous || e.min <= t) return;
    // le tireur d'un penalty ou d'un coup franc reste le sien s'il est encore là
    if (e.fixe && cSurTerrain(m, e.min).some(x => x.nom === e.qui)) return;
    e.qui = surLeBanc(m, e.min, 'but'); delete e.passe; delete e.fixe;
    if (Math.random() < .55){ const p = surLeBanc(m, e.min, 'passe'); if (p !== e.qui) e.passe = p; }
  });
  m.bn = m.evs.filter(e => e.type === 'but' && e.nous).length;
  m.be = m.evs.filter(e => e.type === 'but' && !e.nous).length;
  cRevaliderMoments(m, t);
}
function cFacConsigne(o){
  if (o.q){ const g = clamp(o.q.d * .011, -.08, .14); return [1 - g, 1 + g]; }
  if (o.n == null) return [1, 1];
  const k = clamp(1 + (cAxe('banc') - 50) * .012, .7, 1.35) * (S.tribune ? cStaffVal('adjoint', [.84, .89, .93, .97, 1], .8) : 1);
  return [o.n > 1 ? 1 + (o.n - 1) * k : 1 - (1 - o.n) / k, o.e < 1 ? 1 - (1 - o.e) * k : 1 + (o.e - 1) / k];
}
function cChoisirConsigne(id){
  const m = S.match, co = (m.consignes || []).find(c => !c.fait);
  if (!co) return cSuiteMatch();
  const def = CCONSIGNES[co.k];
  const o = cOptConsigne(co, (co.opts || []).includes(id) ? id : (co.opts || [])[0]) || def.opts[0];
  co.fait = true; co.choix = o.id;
  let txt = o.ok;
  if (o.q){
    if (cFaireEntrer(m, co.min, o.q)){
      txt = `${o.q.e} entre, ${o.q.s} sort.`;
      m.fac = m.fac || { n:1, e:1 };
      const [fn, fe] = cFacConsigne(o); m.fac.n *= fn; m.fac.e *= fe;
      cRejouerApres(m, co.min);
    } else txt = "Le quatrième arbitre n'a pas eu ton papier à temps.";
  } else if (o.id !== 'rien'){
    let faits = [];
    if (o.tact) faits = cFaireTactique(m, co.min, co.paires && co.paires[o.id]);
    /* TON BANC DÉCIDE DE CE QUE LA CONSIGNE RAPPORTE : il grossit l'effet voulu et
       amortit le prix. Depuis la tribune, tu passes moins bien. */
    const [fn, fe] = cFacConsigne(o);
    m.fac = m.fac || { n:1, e:1 };
    if (o.cout){
      if (o.cout.fr) S.grp.fr = clamp(S.grp.fr + o.cout.fr, 0, 100);
      ['supporters', 'presse'].forEach(k => { if (o.cout[k]) S.liens[k] = clamp((S.liens[k] || 50) + o.cout[k]); });
    }
    if (o.rancune && faits.length){
      const s = [...(m.onze || []), ...(m.banc || [])].find(x => x.nom === faits[0].s);
      if (s && s.ref) s.ref.rancune = Math.min(6, (s.ref.rancune || 0) + o.rancune);
    }
    m.fac.n *= fn; m.fac.e *= fe;
    cRejouerApres(m, co.min);
    if (faits.length) txt += ' ' + faits.map(x => `${x.e} entre, ${x.s} sort`).join(' · ') + '.';
  }
  m.faits.push({ min: co.min, titre: def.titre, choix: o.l, t: txt, consigne: true });
  S.stats.decisions++;
  jrn('moment', `${co.min}ᵉ — ${def.titre} : « ${o.l} ».`);
  cSuiteMatch();
}

// sur le papier, sans un chiffre : qui vaut plus, samedi (ou mercredi : les mêmes termes que `cLancerMatch`)
function cEcartFavori(adv, mer){
  const onze = cOnzeCompo(cCompoDe(mer).id, !!mer).onze, n = notreJeu(), eux = jeuAdverse(adv, !!mer);
  return cForce(cEcartCompo(mer), cFormeOnze(onze), affinite(onze, cStrat().s)) - adv.force + avantageTerrain(adv)
    + (mer ? 1.2 : dynMatch(S.club.nom, adv.nom)) + effetStyles(n, eux) + terrainForce(adv, onze, n.s, eux.s);
}
/* L'ISSUE N'ÉCRIT JAMAIS LE SCORE : elle crée un événement, et le score se recompte
   depuis les événements. C'est la seule façon d'avoir un film qui ne mente pas, et
   c'est la leçon du 27/09 (« un 3-0 dont le film ne montrait que deux buts »). */
function cEcrireMoment(m, min, o){
  /* Le buteur est choisi à la minute du but, pas à celle de la décision : entre les
     deux, il a pu sortir — mesuré, un but sur deux cents d'un joueur déjà remplacé. */
  if (o.but){
    // un penalty ou un coup franc est marqué par celui qui le tire, tout de suite
    const mb = o.par ? Math.min(90, min + 1) : minuteBut(m, Math.min(89, min), Math.min(90, min + 9));
    const tireur = o.par && o.nom && cSurTerrain(m, mb).some(x => x.nom === o.nom) ? o.nom : null;
    m.evs.push({ min: mb, type:'but', nous:true, qui: tireur || surLeBanc(m, mb, 'but'), moment:true,
      ...(tireur ? { fixe:true } : {}), ...(o.cpa ? { cpa:o.cpa, trav:!!o.trav, note:`sur ${o.cpa}${o.trav ? ", travaillé à l'entraînement" : ''}` } : {}) }); }
  if (o.butEux){ m.evs.push({ min: minuteBut(m, Math.min(89, min), Math.min(90, min + 9)), type:'but', nous:false,
    qui: o.parEux || buteurAdverse(m.adv) || m.adv.nom, moment:true }); }
  m.evs.sort((a, b) => a.min - b.min);
  m.bn = m.evs.filter(e => e.type === 'but' && e.nous).length;
  m.be = m.evs.filter(e => e.type === 'but' && !e.nous).length;
  if (o.ligne) Object.entries(o.ligne).forEach(([k, v]) => cBougerLigne(k, v));
  if (o.liens) Object.entries(o.liens).forEach(([k, v]) => {
    if (k === 'president') v < 0 ? cCoutPresident(-v, null) : (S.liens.president = clamp(S.liens.president + cGainPresident(v)));
    else S.liens[k] = clamp((S.liens[k] || 50) + v); });
  if (o.fit) S.grp.fr = clamp(S.grp.fr + o.fit, 0, 100);
  if (o.jeuneUp){ const j = S.equipe.find(x => x.monte); if (j){ cGrandir(j, o.jeuneUp * .35); bougerForme(j, 2); } }
  if (o.jeuneDown){ const j = S.equipe.find(x => x.monte); if (j) bougerForme(j, -o.jeuneDown); }
  if (o.cadreDown){ const c = S.equipe.filter(j => dispoDe(j)).sort((a, b) => b.niv - a.niv)[0];
    if (c){ bougerForme(c, -o.cadreDown * .5); c.rancune = (c.rancune || 0) + o.cadreDown; } }
  if (o.tribune) S.tribune = 1;   // tu regardes le prochain match d'en haut
  // le joueur que la situation nomme : sa forme, et ce qu'il garde contre toi
  const j = o.nom ? S.equipe.find(x => x.nom === o.nom) : null;
  if (j && o.joueur) bougerForme(j, o.joueur);
  if (j && o.vexe) j.rancune = Math.min(6, (j.rancune || 0) + o.vexe);
  if (j && o.charge) j.charge = Math.min(C_CHARGE_MAX, (j.charge || 0) + o.charge);
  if (j && o.casse && Math.random() < o.casse) j.casse = true;   // il finit le match, et l'infirmerie l'attend lundi
  // et l'autre, celui à qui la décision coûte (`soif` : seulement s'il en avait besoin)
  const a = o.autre && o.autreNom ? cJoueur(o.autreNom) : null;
  if (a){ bougerForme(a, (o.autre.forme || 0) + (o.soifNom === a.nom ? o.autre.soif || 0 : 0));
    if (o.autre.vexe) a.rancune = Math.min(6, (a.rancune || 0) + o.autre.vexe);
    if (o.autre.casse && Math.random() < o.autre.casse) a.casse = true; }
  if (o.rouge && o.autreNom) cExpulserMoment(m, min, o.autreNom);   // vecu.js
}
/* La réussite d'une option : ce que tu vaux, ce qu'ils savent faire, et qui ils sont. Un
   seul endroit, pour qu'une mesure et le match ne puissent pas se contredire. */
function cReussite(m, vue, i){
  const def = CMOMENTS.find(x => x.id === vue.id), pl = (vue.opts[i] || {}).plus;
  const o = pl != null ? C_PLUS[vue.id][pl] : def.opts[i] || def.opts[0], cle = `${def.id}/${i}`;
  /* La réussite dépend de **ton banc** et de l'entente de la ligne concernée : c'est
     l'effet de football de l'axe `banc`, et il se mesure. */
  const ent = o.ligneCle ? (S.lignes[o.ligneCle] - 50) * .004 : 0;
  const usee = Math.min(C_LASSE_PMAX, C_LASSE_P * cFoisVu(cle));
  const nomO = o.qui || def.qui, tir = o.tireur ? cJoueur((nomO && nomO(vue.cx || {})) || '') : null;
  return o.tireur ? clamp(o.p + (tir ? clamp((tir.niv - S.club.force) * .01, -.06, .06) + (tir.forme || 0) * .015 : 0), .4, .92)
    : clamp(o.p + (cAxe('banc') - 50) * C_BANC * (o.duel ? .5 : 1) + (o.duel ? clamp((m.ecartForce || 0) * .012, -.15, .15) : 0) + ent + (S.tribune ? cStaffVal('adjoint', [-.065, -.045, -.03, -.015, 0], -.08) : 0) - usee
    + cStaffVal('adjoint', [.015, .035, .06, .085, .105], 0)
    /* Leur façon de jouer et ce qu'ils valent (enjeux.js) : sans ça, la réussite ne lisait
       que toi, et la même option finissait toujours par passer. */
    + cPoidsFace(m, def.id, i, o), .1, .88);
}
function cChoisirMoment(i){
  const m = S.match, vue = m.moments[S.momentIdx];
  const def = CMOMENTS.find(x => x.id === vue.id), pl = (vue.opts[i] || {}).plus;
  // une troisième option ouverte par un chantier (`C_PLUS`, enjeux.js)
  const o = pl != null ? C_PLUS[vue.id][pl] : def.opts[i] || def.opts[0];
  const cle = `${def.id}/${i}`, p = cReussite(m, vue, i);
  const reussi = Math.random() < p;
  cNoterOption(cle);
  const iss = { ...(reussi ? o.ok : o.ko) };
  const ici = cEnjeuOpt(def.id, i, o);
  if (ici){
    const li = iss.liens = { ...(iss.liens || {}) };
    if (reussi && ici.ok) Object.entries(ici.ok).forEach(([k, v]) => li[k] = (li[k] || 0) + v);
    if (!reussi && ici.doux) Object.keys(li).forEach(k => { if (li[k] < 0) li[k] *= ici.doux; });
  }
  // ce que coûte une option de chantier se paie dans les deux cas
  if (o.fitO) iss.fit = (iss.fit || 0) + o.fitO;
  if (o.chargeO) iss.charge = (iss.charge || 0) + o.chargeO;
  if (o.vexeO) iss.vexe = (iss.vexe || 0) + o.vexeO;
  if (o.use) cCh()[o.ch] = Math.max(0, cCh()[o.ch] - o.use);
  const cx = vue.cx || cCx(m, vue.min);
  const quiF = o.qui || def.qui;
  const nom = quiF ? quiF(cx) : '';
  /* Ce que l'option fait sur le terrain se fait quelle que soit l'issue : un joueur
     sorti est sorti, et ses changements entrent dans le film, les minutes et les notes. */
  let chgTxt = '';
  if (o.sortir && nom){
    const p = cSortir(m, vue.min, nom);
    if (p) chgTxt = ` ${p.e} entre, ${p.s} sort.`; else m.sortirRate = (m.sortirRate || 0) + 1;
  }
  if (o.frais){
    const l = cFaireFrais(m, vue.min);
    if (l.length) chgTxt = ' ' + l.map(x => `${x.e} pour ${x.s}`).join(', ') + '.';
  }
  if (o.dix && cx.dixE && cFaireDix(m, vue.min, cx)) chgTxt = ` ${cx.dixE} entre, ${cx.dixS} sort.`;
  const cpa = def.id === 'coup_franc' ? 'coup franc' : o.ch === 'arretes' ? 'corner' : null;
  cEcrireMoment(m, vue.min, { ...iss, nom, cpa, trav: o.ch === 'arretes', autreNom: o.autre ? o.autre(cx) : null, soifNom: cx.soifNom, par: !!o.par, parEux: o.eux ? o.eux(cx) : null });
  if (iss.fac){ m.fac = m.fac || { n:1, e:1 }; m.fac.n *= iss.fac.n; m.fac.e *= iss.fac.e; cRejouerApres(m, vue.min); }
  if (chgTxt) cReprendreButeurs(m, vue.min);
  const t = iss.t + chgTxt;
  const lib = (vue.opts[i] || vue.opts[0] || {}).l || (typeof o.l === 'string' ? o.l : '');
  m.faits.push({ min: vue.min, titre: vue.titre, choix: lib, t, ok: reussi });
  // le film du match lit ces trois champs : sans eux, la ligne s'écrivait « 💨 — »
  vue.choix = lib; vue.txt = t; vue.reussi = reussi;
  S.stats.decisions++;
  jrn('moment', `${vue.titre} — « ${lib} » : ${reussi ? 'ça marche' : 'ça ne marche pas'}.`);
  // un but né d'une situation change le score des situations d'après
  cRevaliderMoments(m, vue.min);
  S.momentIdx++;
  cSuiteMatch();
}

/* ---------------- la fin du match ---------------- */
/* Le gamin que tu as lancé est jugé sur son match, pas sur ta décision : avant, l'écran
   annonçait « il a joué, et il a tenu » avant le coup d'envoi. */
function cReglerEssai(m){
  const e = S.essai; S.essai = null;
  const j = e && cJoueur(e.nom), n = j && (m.notes || []).find(x => x.nom === e.nom);
  if (!n) return [];
  const v = noteV(n.note, n.min);
  if (v >= 5.9){ j.niv = Math.max(j.niv, Math.min(j.niv + 1.3, j.pot || j.niv + 1.3)); bougerForme(j, 1.5);
    return [{ up:true, t:`${e.nom} a tenu sa place. Il ne reviendra pas en arrière.` }]; }
  if (v < 5.3){ bougerForme(j, -1.5); cBougerLigne(LIGNE_DU_POSTE[j.poste], -1.2);
    return [{ up:false, t:`C'était trop tôt pour ${e.nom}${e.contre ? `, et ${e.contre} l'a regardé depuis le banc` : ''}.` }]; }
  return [{ up:true, t:`${e.nom} a fait son match, ni plus ni moins. Il en redemandera.` }];
}
// depuis combien de matchs un attaquant ou un milieu n'a plus marqué
function cCompterSecheresse(m){
  (m.notes || []).forEach(x => { const j = cJoueur(x.nom);
    if (!j || (j.poste !== 'A' && j.poste !== 'M')) return;
    if (x.f && x.f.b) j.sec = 0; else if ((x.min || 90) >= 45) j.sec = (j.sec || 0) + 1; });
}
/* UN PENALTY FINIT QUELQUE PART, au coach aussi : sur un but de ce camp, ou manqué. */
function cReglerPenalty(m){
  if ((m.moments || []).some(x => x.id === 'penalty' && x.choix != null)) return;
  m.evs.filter(e => e.type === 'penalty').forEach(p => {
    const b = m.evs.find(e => e.type === 'but' && !!e.nous === !!p.nous && !e.pen && !e.passe && !e.moment);
    if (b){ b.pen = true; b.oc = 'penalty'; ['cpa', 'trav', 'tard', 'note'].forEach(k => delete b[k]); m.evs.splice(m.evs.indexOf(p), 1); }
    else { p.type = 'penratee'; p.qui = p.nous ? surLeBanc(m, p.min, 'but') : buteurAdverse(m.adv) || m.adv.nom; }
  });
}
function cFinirMatch(){
  if (S.match.mer) return cFinMercredi(S.match);
  cReglerPenalty(S.match); finirOccasions(S.match); cNoterTravail(S.match);
  const m = S.match, res = m.bn > m.be ? 'V' : m.bn < m.be ? 'D' : 'N';
  const g0 = { ...S.liens }, l0 = { ...S.lignes };
  m.semaine = S.semaine;
  const c = S.ligue.classement;
  c[S.club.nom].j++; c[S.club.nom].bp += m.bn; c[S.club.nom].bc += m.be;
  c[S.club.nom].pts += res === 'V' ? 3 : res === 'N' ? 1 : 0;
  c[S.club.nom][res === 'V' ? 'v' : res === 'N' ? 'n' : 'd']++;
  c[m.adv.nom].j++; c[m.adv.nom].bp += m.be; c[m.adv.nom].bc += m.bn;
  c[m.adv.nom].pts += res === 'D' ? 3 : res === 'N' ? 1 : 0;
  c[m.adv.nom][res === 'D' ? 'v' : res === 'N' ? 'n' : 'd']++;
  noterForme(S.club.nom, res, m.esp); noterForme(m.adv.nom, res === 'V' ? 'D' : res === 'D' ? 'V' : 'N', -(m.esp || 0));
  /* LES AUTRES MATCHS DE LA JOURNÉE SE JOUENT ICI, PAS UN ÉCRAN PLUS TARD (le
     propriétaire, 05/10/2026 : « des fois je suis à une position du classement, je
     gagne un match, et je descends au classement… j'ai l'impression que le classement
     évolue d'une manière incompréhensible »). Il avait raison, et la cause est un
     défaut d'ordre : `autresMatchs()` était appelé dans `cApresMatch()`, c'est-à-dire
     **après** que tu as lu l'écran de résultat. Le classement de cet écran comptait
     donc ton match et aucun des huit autres — mesuré : **un match d'écart entre les
     clubs à 100 % des journées**. Tu te voyais deuxième sur une journée incomplète,
     puis la semaine suivante affichait la vraie journée et tu avais « descendu en
     gagnant ». Le mode joueur·euse le fait correctement depuis toujours, dans
     `finirMatch()` : c'était une asymétrie, pas un choix. */
  autresMatchs();
  m.res = res;                      // avant les notes : elles le lisent
  cNoterCompo(m);                   // avant les notes aussi : elles effacent le onze
  const apres = cCompterParoles(m);
  notesEquipe(m);
  apres.push(...cReglerEssai(m));
  cCompterSecheresse(m);
  S.stats.j++; S.stats[res === 'V' ? 'v' : res === 'N' ? 'n' : 'd']++;
  S.stats.bp += m.bn; S.stats.bc += m.be;
  S.serie = [res, ...(S.serie || [])].slice(0, 5);

  bougerLigne('def', m.be === 0 ? 1.1 : m.be >= 3 ? -1.2 : 0);
  bougerLigne('att', m.bn >= 2 ? 1 : m.bn === 0 ? -1 : 0);
  bougerLigne('mil', res === 'V' ? .8 : res === 'D' ? -.8 : 0);
  CAXES.forEach(a => S.moi.boost[a] *= .5);

  /* CE QUE LE PRÉSIDENT RETIENT. Un résultat vaut ce qu'il a coûté : battre plus
     fort que soi paie davantage, perdre contre plus faible coûte davantage. C'est
     la même règle que la note du joueur·euse (`duelResultat`), et c'est ce qui
     empêche une saison tranquille dans un gros club de valoir une saison tenue
     dans un petit. */
  /* MESURÉ, PUIS RESSERRÉ. Première version : +2,4 par victoire, −2,4 par défaite et
     aucun oubli — la confiance finissait à **97,9 de médiane** en fin de saison et
     saturait à 100, donc le président ne renvoyait **personne** (0,15 fois par
     carrière de vingt-trois saisons). Un mode entraîneur·euse sans porte n'a pas de
     tension : c'est l'équivalent exact du « ne pas jouer » du joueur·euse, et il
     doit pouvoir arriver. Trois corrections : le gain d'une victoire est plus petit
     que le coût d'une défaite, et surtout **sa confiance s'oublie** — un président
     ne crédite pas en novembre ce qu'on a fait en août. */
  const duel = duelResultat(m.ecartForce);
  if (res === 'V') S.liens.president = clamp(S.liens.president + 1.7 * duel);
  else if (res === 'D') cCoutPresident(2.8 / Math.max(.55, duel), `cette défaite à ${m.adv.nom}`);
  /* **Asymétrique**, comme l'amorti des gains validé le 22/09 : ce qu'on t'a crédité
     s'oublie, ce qu'on te reproche ne s'efface pas tout seul. Un rappel symétrique
     remontait automatiquement une confiance basse, donc une mauvaise série se
     pardonnait sans que tu fasses quoi que ce soit — et la porte ne s'ouvrait
     jamais (mesuré : 0,1 renvoi par carrière de vingt-sept saisons). */
  if (S.liens.president > 48) S.liens.president += (48 - S.liens.president) * .035;
  /* Le stade : il s'entretient. Une jauge qui ne fait que monter n'est pas une
     décision — c'est la leçon des supporters du joueur·euse, mesurée à 100 de
     médiane sur une carrière entière. */
  S.liens.supporters = clamp(S.liens.supporters + (res === 'V' ? (m.adv.dom ? 3.2 : 2.2)
    : res === 'N' ? (m.adv.dom ? -.8 : .6) : (m.adv.dom ? -3.4 : -1.6)));
  S.liens.supporters = clamp(S.liens.supporters + (46 - S.liens.supporters) * .05);
  S.liens.presse = clamp(S.liens.presse + (res === 'V' ? 1.6 : res === 'D' ? (aCAchat('communicant') ? -.8 : -1.6) : 0));
  /* Elle s'oublie, comme le stade : mesuré sans rappel, elle finissait à 77 après
     une saison à dix victoires pour seize défaites, parce que les arrêts ne font
     que la monter. Une jauge qui ne descend pas n'est pas une décision. */
  S.liens.presse = clamp(S.liens.presse + (50 - S.liens.presse) * .04);
  S.liens.direction = clamp(S.liens.direction + (res === 'V' ? .8 : res === 'D' ? -.8 : 0));

  m.mvt = [];
  const mot = (k, up, txt) => m.mvt.push({ k, up, mot: txt });
  if (S.liens.president - g0.president <= -1.6) mot('president', false, cDirePresident());
  if (S.liens.president - g0.president >= 1.6) mot('president', true, cDirePresident());
  /* `cDire` et non `dire` : la seconde lit `MOTS`, le vocabulaire du joueur·euse, et
     sortait donc « Ton nom circule un peu » à un entraîneur là où son propre
     `CMOTS.supporters` dit « On attend de voir ». Trouvé par la sonde de voix du
     05/10, qui ne l'avait pas vu la première fois parce que ses aiguilles étaient
     écrites de mémoire au lieu d'être prises dans `MOTS`. */
  if (Math.abs(S.liens.supporters - g0.supporters) >= 2.4) mot('supporters', S.liens.supporters > g0.supporters, cDire('supporters'));
  apres.forEach(x => mot('vestiaire', x.up, x.t));
  LIGNES.forEach(k => { if (Math.abs(S.lignes[k] - l0[k]) >= 1.4)
    mot('vestiaire', S.lignes[k] > l0[k], `${LIGNE_NOM[k]} : ${minuscule(direLigne(k))}`); });
  noterTranches(m); userFuite(m); vecuMatch(m, mot); mgrMatch(m, res, mot);
  reglerFeu(m, res, mot); detourMatch(m, mot);
  gensMatch(m, (up, t) => mot('gens', up, t));
  cVerdictRecrues(mot);
  if (S.tribune) mot('presse', false, "Tu regarderas le prochain match depuis la tribune.");
  m.detailFin = cDetailForce(m.ecartOnze, m.formeOnze, m.affin, m.duel, m.ter);
  S.dernier = m; S.ecran = 'cresultat';
  jrn('match', `${m.adv.dom ? '' : '(ext.) '}${S.club.nom} ${m.bn}-${m.be} ${m.adv.nom}.`);
  sauver(); rendre();
}
/* LA FIN DU MATCH DE MERCREDI, vue du banc. Ni classement, ni président, ni stade :
   c'est la suite de la coupe ou de l'Europe qui le juge (`suiteAnnexe()`, qui écrit
   aussi le journal et les trophées). Ce que le mercredi coûte à samedi, lui, est le
   même qu'avant : les jambes du groupe et la forme de ceux qui ont joué. */
function cFinMercredi(m){
  /* Un nul se décide aux tirs au but une fois sur deux, en prolongation sinon. Tiré
     sur le score final : tiré au coup d'envoi, il ne tombait que 3 fois sur 37 nuls. */
  m.tab = !nulPermis(m.mer) && !ecartTour(m.mer, m.bn, m.be) && Math.random() < .5;
  trancherMer(m); cReglerPenalty(m);
  finirOccasions(m); cNoterTravail(m);
  const res = m.tab ? (m.tabNous ? 'V' : 'D') : m.bn > m.be ? 'V' : m.bn < m.be ? 'D' : 'N';
  m.res = res;
  /* Le onze se lit AVANT les notes : `notesEquipe()` l'efface du match en finissant
     (27/12/2026). Lu après, `cadres` valait toujours zéro — l'écran disait « 0 cadres »
     chaque mercredi — et la forme de ceux qui avaient joué ne bougeait pas. */
  const onze = m.onze || [];
  cNoterCompo(m);
  notesEquipe(m);
  S.grp.fr = clamp(S.grp.fr - C_MERCREDI_FR, 0, 100);
  onze.forEach(x => { if (x.ref) bougerForme(x.ref, (res === 'V' ? .3 : -.2)); });
  if (res === 'V') cBougerVestiaire(1.2); else if (res === 'D') cBougerVestiaire(-.9);
  m.fr = Math.round(S.grp.fr);
  const forts = (S.equipe || []).slice().sort((a, b) => b.niv - a.niv).slice(0, 11).map(x => x.nom);
  m.cadres = onze.filter(x => forts.includes(x.nom)).length;
  const slim = { comp: m.mer.c, tour: m.mer.t, adv: m.adv.nom, bn: m.bn, be: m.be,
    tab: !!m.tab, tabNous: !!m.tabNous, prolong: !!m.prolong, res, fr: m.fr, cadres: m.cadres,
    ecartForce: m.ecartForce };
  suiteAnnexe(m.mer, slim);
  m.suite = slim.suite; m.slim = slim;
  S.dernier = m; S.ecran = 'cresultat';
  sauver(); rendre();
}
/* Le mercredi est joué, samedi reste à composer : l'écran `csamedi` montre qui est
   fatigué et qui manque, puis la semaine reprend (le groupe, les arrêts, le match). */
function cFinirMercredi(){
  S.match = null; S.dernier = null; S.momentIdx = 0;
  S.ecran = 'csamedi'; sauver(); rendre();
}
function cPartirSamedi(){
  if (S.ecran !== 'csamedi') return;
  cFigerCompo(true); cApresSemaine();
}
function cApresMatch(){
  S.eqJour = null;
  /* Ce qui est pour toi agit à chaque journée, avant que les six mois s'écoulent. */
  if (aCPetite('appart')) bougerProches(.45);
  if (aCPetite('agents')) cBougerAxe('reseau', .12);
  if (aCPetite('seminaires')) cBougerAxe('jeu', .12);
  userPetites(CPETITES);
  gensSemaine(); debutSemaine();
  vivreEquipe(); vecuSemaine(); mgrSemaine();
  filsSemaine();
  S.equipe.forEach(j => { if (!j.casse) return; delete j.casse; if (dispoDe(j)) j.blesse = ri(1, 3); });
  cVivreCompo(S.semaine === 'repos');
  cParoles().forEach(p => delete p.pause);
  /* Le gamin qui monte progresse tout seul ; les jeunes du chantier progressent plus
     vite quand on travaille avec eux : c'est le chantier qui remplace les individuels. */
  const ch = cCh();
  S.equipe.forEach(j => { if (j.monte) cGrandir(j, .12); });
  cNouveauxChantier().forEach(j => {
    if (j.age <= 26){ const n0 = j.niv; cGrandir(j, C_CH_JEUNE_GAIN * chEff(ch.jeune)); const J = cTrav().jeunes; J[j.nom] = (J[j.nom] || 0) + j.niv - n0; }
    if (j.adapt) j.adapt = Math.max(.01, j.adapt - .15 - .5 * chEff(ch.jeune));
    if (ch.jeune >= 8){ bougerForme(j, .6 * chEff(ch.jeune)); bougerLigne(LIGNE_DU_POSTE[j.poste], .3 * chEff(ch.jeune)); } });
  const coh = chEff(ch.cohesion) * C_COH_SEM;
  if (ch.cohesion >= 8) LIGNES.forEach(k => bougerLigne(k, coh));
  CTRAVAUX.forEach(c => ch[c.id] = cChApres(c.id, ch[c.id]));
  cVivreStrat(); fySemaine(); S.compoSem = null;
  cExperience();
  LIGNES.forEach(k => S.lignes[k] = clamp(S.lignes[k] * .99
    + (aCPetite('familles') ? .95 : .5) + rnd(-1.8, 1.8)));
  LIGNES.forEach(k => S.lignes[k] -= Math.max(0, S.lignes[k] - cPlafondLigne(k)) * C_TIRE);
  S.ligneRef = S.ligneRef || { ...S.lignes };
  LIGNES.forEach(k => S.ligneRef[k] = S.ligneRef[k] * .82 + S.lignes[k] * .18);
  /* LE RAPPEL DES TIENS, et une correction à ce que j'avais écrit plus haut dans ce
     fichier : j'y affirmais que la jauge du coach n'en avait pas besoin, parce qu'elle
     tenait une médiane de 64. C'était vrai **avant** que l'écran de la vie existe.
     Mesuré après, 240 saisons : elle devient bimodale — 100 de médiane quand on
     s'occupe des siens (la maison vaut +22, « faire vivre les tiens » +14 par an) et
     **5** quand on ne le fait jamais. Les deux bouts sont faux, et un seul rappel les
     ferme tous les deux : il relève le bas et il empêche le haut de se figer. C'est le
     même correctif qu'on a dû faire au stade le 29/09 et aux proches du joueur·euse. */
  if (S.vie) bougerProches((cibleProches() - S.vie.proches) * RAPPEL_PROCHES);
  // les jambes reviennent, et c'est la condition du groupe qui dit à quelle vitesse
  S.grp.fr = clamp(S.grp.fr - C_MATCH_FR + cRecup() + Math.max(0, 70 - S.grp.fr) * C_JAMBES_RAPPEL, 0, 100);
  S.grp.athle = (S.grp.athle || 0) * C_ATHLE_OUBLI;
  S.grp.plan = 0; S.grp.planMer = 0; S.grp.ouvert = 0; S.prep = null;
  S.tribune = 0;
  cSyncEffectif();
  S.journee++;
  /* LE PRÉSIDENT TRANCHE PAR QUART DE SAISON, pas à chaque journée : un couperet
     hebdomadaire rendrait toute mauvaise série fatale, et une saison ne serait
     plus une histoire. C'est l'équivalent, pour l'entraîneur·euse, de « ne pas
     jouer » du côté joueur·euse : la vraie tension du mode. */
  /* Quatre couperets par saison, pas un par journée : une mauvaise série ne doit
     pas être fatale la semaine même, mais elle doit pouvoir l'être. */
  if ([9, 17, 24, 30].includes(S.journee) && cDoitPartir()) return cVirer();
  /* UN CLUB EN CRISE PEUT T'APPELER EN COURS DE SAISON (le propriétaire, 22/12/2026 :
     « il y a certains clubs qui s'inquiètent, qui virent leur entraîneur au cours de
     l'année… et du coup il y a des clubs qui sont intéressés »). Trois fenêtres, aux
     quarts de saison : c'est là que les présidents tranchent, chez toi comme ailleurs. */
  if (S.journee < JOURNEES && J_APPELS.includes(S.journee)){
    S.arrets = 0; S.semaine = null; S.seance = null; S.match = null;
    if (cProposerAppel(false)) return;
  }
  cSuiteSemaine();
}
/* La suite ordinaire d'une journée : la fin de saison, la trêve, le mercato d'hiver,
   ou la semaine suivante. Un appel refusé ou accepté reprend ici. */
function cSuiteSemaine(){
  if (S.journee >= JOURNEES) return cFinSaison();
  S.arrets = 0; S.semaine = null; S.seance = null; S.match = null;
  /* LE MERCATO D'HIVER, à la trêve. Le moteur le prévoyait déjà (budget au quart,
     neuf dossiers, pas de centre de formation) : il n'avait pas de porte. C'est la
     fenêtre où l'on répare une première moitié de saison — ou où l'on se grille. */
  if (S.journee === J_HIVER && !S.treveFaite) return cOuvrirTreve();
  if (S.journee === J_HIVER && !S.hiverFait && eraHasWinterMercato(S.annee)){
    S.hiverFait = true; return cOuvrirMercato(true); }
  cVersSemaine();
}
const J_HIVER = 17;
/* ========== LA TRÊVE D'HIVER ==========
   Trente-quatre journées d'affilée et un seul moment où l'on souffle, en juin : c'est
   ce qui rendait l'argent inutile autant que le milieu de saison. Quinze jours, une
   décision, et la boutique qui ouvre — puis le mercato d'hiver, qui s'ouvre juste
   derrière à la même journée. L'ordre compte : ce que tu fais de la trêve décide de ce
   que tu verras sur la table. */
const CTREVE = [
  { id:'stage', ico:'🏝️', nom:"Un stage au chaud, dix jours",
    sub:"Deux séances par jour, un hôtel, et personne qui rentre chez lui le soir.",
    dit:[{c:'foot',t:"🏋️ la condition du groupe"}, {c:'risk',t:"🏡 personne n'a vu sa famille"}] },
  { id:'revoir', ico:'🎥', nom:"Rester au club et tout revoir",
    sub:"Dix-sept journées à repasser, image par image, avec ton staff et un tableau.",
    dit:[{c:'foot',t:"🧠 ton jeu et ton banc"}, {c:'risk',t:"🫁 ils n'ont pas coupé"}] },
  { id:'chez', ico:'🏡', nom:"Rentrer chez toi quinze jours",
    sub:"Tu rends les clés du centre, tu éteins le téléphone, et tout le monde rentre.",
    dit:[{c:'vie',t:"🏡 les tiens, vraiment"}, {c:'risk',t:"📉 rien de construit"}] },
  { id:'carnet', ico:'🔭', nom:"Prendre la route, voir des matchs",
    sub:"Quatre tribunes par semaine, un carnet, et des gens à qui serrer la main.",
    dit:[{c:'foot',t:"📋 la table du mercato d'hiver"}, {c:'risk',t:"🏡 tu n'as pas dormi chez toi"}] },
];
function cOuvrirTreve(){
  if (!S.vie) S.vie = { proches: 50, chantiers: [], achats: [], petites: [], gagne: 0 };
  S.treveFaite = true;
  S.equipe.forEach(j => { j.charge = (j.charge || 0) * .4; });   // quinze jours sans match
  S.ctreve = { fait: null, suite: '', suiteAchat: '' };
  if (!S.avance){
    S.avance = Math.round((S.salaire || 0) * .5 * 1000) / 1000;
    S.argent = Math.round(((S.argent || 0) + S.avance) * 1000) / 1000;
    if (S.avance > 0) jrn('argent', `La moitié de ton année est tombée : ${sous(S.avance)}.`);
  }
  S.ecran = 'ctreve'; sauver(); rendre();
}
function cChoisirTreve(id){
  const t = CTREVE.find(x => x.id === id); if (!t || (S.ctreve && S.ctreve.fait)) return;
  const cle = `treve/${id}`;
  const la = cLasse(cle);
  let suite = '';
  if (id === 'stage'){
    S.grp.athle = Math.min(C_ATHLE_MAX, (S.grp.athle || 0) + 2.6 * la);
    S.grp.fr = clamp(S.grp.fr + 10, 0, 100);
    const q = Math.min(S.argent || 0, (S.salaire || 0) * .18);
    S.argent = Math.round(((S.argent || 0) - q) * 1000) / 1000;
    bougerProches(-7);
    suite = `Dix jours de sable et de sueur, ${sous(q)} de ta poche pour la moitié que le club a refusée. Ils reviennent durs.`;
  } else if (id === 'revoir'){
    cBougerAxe('jeu', 1.6 * la); cBougerAxe('banc', .9 * la);
    S.grp.fr = clamp(S.grp.fr - 5, 0, 100);
    bougerProches(-6);
    suite = `Deux semaines de salle vidéo. Tu sais maintenant pourquoi vous encaissez sur les côtés.`;
  } else if (id === 'chez'){
    bougerProches(17 * la);
    S.grp.fr = clamp(S.grp.fr + 16, 0, 100);
    suite = `Quinze jours sans un ballon. Ton fils a gagné trois fois aux cartes, et tu as dormi.`;
  } else {
    cBougerAxe('reseau', 1.7 * la);
    S.bonusDossiers = 3;
    bougerProches(-8);
    suite = `Onze matchs en quinze jours. Tu as trois noms dans ton carnet et une invitation à dîner.`;
  }
  S.ctreve.fait = { id, nom: t.nom };
  S.ctreve.suite = suite;
  cNoterOption(cle);
  jrn('vie', `La trêve : ${t.nom.toLowerCase()}.`);
  sauver(); rendre();
}
function cFinirTreve(){
  S.ctreve = null;
  if (!S.hiverFait && eraHasWinterMercato(S.annee)){
    S.hiverFait = true; return cOuvrirMercato(true); }
  cVersSemaine();
}
function cPlace(){ return classementTrie().findIndex(x => x.nom === S.club.nom) + 1; }
const C_SEUIL_PORTE = 28, C_ROUGE_PATIENCE = 10;
function cDoitPartir(){
  /* Des salaires en trop, et le président attend des résultats tout de suite : c'est ce qui
     relie le mercato, le renvoi et l'ardoise (ardoise.js). Écrit avant de fermer le marché. */
  if (S.liens.president >= C_SEUIL_PORTE + (rgExces() > 0 ? C_ROUGE_PATIENCE : arDossier() ? AR_PATIENCE : 0)) return false;
  // la direction peut te protéger une fois : c'est ce que vaut le réseau
  return !(S.liens.direction > 62 && Math.random() < .45);
}
function cVirer(){
  /* Le club te paie jusqu'en juin (le salaire de la saison tombe au bilan, comme pour
     tout le monde) et te doit une indemnité pour les saisons qui restaient. */
  const restait = Math.max(0, cContratReste() - 1);
  const indemnite = Math.round((S.salaire || 0) * restait * C_INDEMNITE * 1000) / 1000;
  S.argent = Math.round(((S.argent || 0) + indemnite) * 1000) / 1000;
  arNoter(true, indemnite);   // ce qu'on laisse dans les comptes (ardoise.js)
  S.vire = { annee: S.annee, journee: S.journee, club: S.club.nom, place: cPlace(), restait, indemnite };
  S.ccontrat = 1; poserRival();
  jrn('fin', `Tu es démis de tes fonctions à ${S.club.nom}, ${cPlace()}ᵉ après ${S.journee} journées.`
    + (indemnite ? ` Indemnité : ${sous(indemnite)} pour ${restait} saison${restait > 1 ? 's' : ''} de contrat.` : ` Ton contrat finissait en juin.`));
  S.ecran = 'cvire'; sauver(); rendre();
}

/* La suite d'un renvoi : la saison se joue sans toi (le championnat a besoin d'un
   champion), puis l'été arrive comme pour tout le monde. C'est du moteur et non un
   écran — le banc d'essai ne charge pas les écrans. */
function cApresVirage(){
  S.carriere = S.carriere || { saisons:0, clubs:[], annees:[], titres:0, coupes:0, europes:0, montees:0, virages:0 };
  S.carriere.virages = (S.carriere.virages || 0) + 1;
  /* La saison continue sans toi : on la joue jusqu'au bout pour que le championnat
     ait un champion, puis l'été arrive comme pour tout le monde. */
  /* Une seule fois par renvoi : un appel refusé fait repasser ici. */
  if (S.vire && S.vire.compte) S.carriere.virages--;
  if (S.vire) S.vire.compte = true;
  /* `tous` : ton ancien club joue aussi ses matchs — sans toi, mais il les joue. Sans
     ça il finissait la saison avec les points de ton dernier samedi. */
  while (S.journee < JOURNEES){
    autresMatchs(true); S.journee++;
    /* Libre, tu restes joignable : d'autres présidents perdent patience. */
    if (S.journee < JOURNEES && J_APPELS_LIBRE.includes(S.journee) && cProposerAppel(true)) return;
  }
  S.bilan = { pos: cPlace(), division: S.division || 1, nbClubs: S.ligue.equipes.length,
    objectif: S.objectif, atteint:false, descente:false, montee:false,
    v:S.stats.v, n:S.stats.n, dd:S.stats.d, bp:S.stats.bp, bc:S.stats.bc, decisions:S.stats.decisions };
  cNoterSaison(S.bilan.pos, S.bilan.division, true);
  cOuvrirEte();
}

/* ================== UN APPEL EN COURS DE SAISON ==================
   Le propriétaire, 22/12/2026 : « des offres toute l'année et pas que l'été… certains
   clubs virent leur entraîneur au cours de l'année ». Un club de ton championnat qui
   finit très en dessous de ce que vaut son effectif se sépare de son entraîneur et
   cherche. Libre, tu es sur la liste ; sous contrat, il faut qu'il vaille le départ.
   On ne regarde que ton championnat : c'est le seul qui se joue journée par journée,
   donc le seul où « en crise » veut dire quelque chose. */
const J_APPELS = [9, 17, 24];
const J_APPELS_LIBRE = [12, 15, 19, 23, 27];
function cTirerAppel(libre){
  const eq = S.ligue.equipes, N = eq.length;
  const cl = classementTrie(), parForce = eq.slice().sort((a, b) => b.force - a.force);
  const refus = S.appelsRefus || [];
  const crise = eq.filter(e => {
    if (e.nom === S.club.nom || (S.vire && e.nom === S.vire.club) || refus.includes(e.nom) || arEnnemi(e.nom)) return false;
    if (!libre && e.force < S.club.force - 4) return false;
    const pl = cl.findIndex(x => x.nom === e.nom) + 1, rg = parForce.findIndex(x => x.nom === e.nom) + 1;
    return pl > N / 2 && pl - rg >= (libre ? 3 : 4) && Math.random() < .3 + (pl - rg) * .03;
  });
  if (!crise.length) return null;
  const sommet = Math.max(...eq.map(e => e.force)), ref = Math.min(cCote(), sommet - 1) - arSale();
  const p = crise.map(e => { const d = e.force - ref; return d <= 0 ? Math.exp(-Math.abs(d) / 7) : Math.exp(-d / 3.2); });
  let r = Math.random() * p.reduce((a, b) => a + b, 0), e = crise[0];
  for (let i = 0; i < crise.length; i++){ r -= p[i]; if (r <= 0){ e = crise[i]; break; } }
  const pl = cl.findIndex(x => x.nom === e.nom) + 1, rg = parForce.findIndex(x => x.nom === e.nom) + 1;
  /* L'objectif est révisé : on ne te demande plus la place d'août, on te demande de
     remonter — d'autant moins qu'il reste peu de journées. */
  const reste = JOURNEES - S.journee;
  const objectif = clamp(pl - Math.ceil(reste / 6), Math.min(Math.max(1, rg - 1), N - MONTEES), N - MONTEES);
  /* Sa coupe : les tours déjà joués, et une chance qu'il y soit encore. */
  const k = J_COUPE.filter(j => j < S.journee).length;
  let enCoupe = k < TOURS_COUPE.length;
  for (let t = 0; t < k && enCoupe; t++) enCoupe = Math.random() < (t < 2 ? .8 : .5);
  const envie = rnd(.55, 1);
  const div = S.division || 1;
  return { nom: e.nom, force: Math.round(e.force), place: pl, rang: rg, journee: S.journee, objectif,
    coupe: enCoupe ? { tour: k, obj: Math.min(4, k + 1) } : null, envie,
    salaire: Math.round(cSalaireDe(e.force, div, S.liens.presse, null)
      * (C_ENVIE_SAL + envie * C_ENVIE_AMP) * (aCAchat('avocat') ? 1.1 : 1) * 1000) / 1000,
    ans: ri(1, 2), libre: !!libre };
}
/* Une chance qu'un appel tombe à cette fenêtre : libre, on pense à toi plus vite ; sous
   contrat, un président hésite à débaucher. La presse et le réseau (`cAppel()`) jouent
   comme l'été. */
function cProposerAppel(libre){
  if (S.mode !== 'coach' || typeof SIM_SANS_APPEL !== 'undefined') return false;
  const ch = libre ? .5 + cAppel() * .15 : .12 + cAppel() * .1;
  if (Math.random() >= ch) return false;
  const a = cTirerAppel(libre); if (!a) return false;
  S.appel = a;
  jrn('offre', `${a.nom}, ${a.place}ᵉ, se sépare de son entraîneur et t'appelle.`);
  S.ecran = 'cappel'; sauver(); rendre();
  return true;
}
function cRefuserAppel(){
  const a = S.appel; if (!a) return;
  S.appelsRefus = [...(S.appelsRefus || []), a.nom];
  S.appel = null;
  jrn('offre', `Tu dis non à ${a.nom}.`);
  if (a.libre) return cApresVirage();
  sauver(); cSuiteSemaine();
}
function cAccepterAppel(){
  const a = S.appel; if (!a) return;
  const club = S.ligue.equipes.find(e => e.nom === a.nom); if (!club) return cRefuserAppel();
  const div = S.division || 1;
  /* La moitié de saison qu'on quitte reste dans la carrière, marquée, sans compter pour
     une saison de plus : elle se compte au club où elle finit. */
  if (a.libre) cNoterSaison(S.vire ? S.vire.place : cPlace(), div, true, true);
  else cNoterSaison(cPlace(), div, false, true);
  const clubQuitte = a.libre && S.vire ? S.vire.club : S.club.nom;
  if (!a.libre) arNoter(false);
  const passe = monPasse(club.nom);
  const quittes = (S.equipe || []).filter(j => j.age <= 32).sort((x, y) => y.niv - x.niv).slice(0, 8)
    .map(j => ({ nom: j.nom, club: clubQuitte, an: S.annee }));
  /* Partir sous contrat en pleine saison a un prix, et l'écran l'annonce avant le clic. */
  if (!a.libre) S.liens.presse = clamp(S.liens.presse - 8, 0, 100);
  if (!a.libre) jrn('offre', `${club.nom} te rachète ${sous(cRachat((JOURNEES - S.journee) / JOURNEES))} à ${S.club.nom}.`);
  if (!a.libre) S.anciens = [...quittes, ...(S.anciens || []).filter(x => !quittes.some(q => q.nom === x.nom))].slice(0, 24);
  S.club = { nom: club.nom, force: Math.round(club.force) };
  S.equipe = []; cLireEffectif(false);
  S.lignes = { def:50, mil:50, att:50 }; S.ligneRef = { ...S.lignes };
  /* Un président qui vient de virer quelqu'un te donne du temps : un peu plus que l'été. */
  S.liens.president = 62; S.liens.direction = 50; S.liens.supporters = 46;
  arriverChez(passe, a);
  S.douce = 0; S.envBonus = 0; S.objectifPlus = null; S.dossierDS = null;
  S.saisonsClub = 0; S.vire = null; S.appel = null; S.clubDescendu = false;
  poserSalaire(a.salaire);
  S.ccontrat = (a.ans || 1) + 1;   // la fin de cette saison, puis les années promises
  S.ccVu = null;
  S.finances = null; cPoserPlafond();
  S.stats = { j:0, v:0, n:0, d:0, bp:0, bc:0, decisions:0 };
  S.objectif = S.objPromis = a.objectif;
  S.coupe = a.coupe ? { vivant:true, tour:a.coupe.tour, hist:[], gagnee:false } : { vivant:false, tour:0, hist:[], gagnee:false };
  S.objCoupe = a.coupe ? a.coupe.obj : null;
  S.euro = { engage:false, vivant:false, tour:0, pts:0, hist:[], gagnee:false };
  S.objEuro = null;
  S.grp = { fr: 85, plan: 0, athle: 0 };
  S.demandes = []; S.eqJour = null; S.serie = []; S.retAn = null;
  jrn('offre', `Tu prends le banc de ${club.nom} à la ${S.journee}ᵉ journée, ${sous(a.salaire)} par an. On te demande ${cObjectifsTexte()}.`);
  cSuiteSemaine();
}

/* ================== LES ARRÊTS ==================
   LE MODE JOUEUR·EUSE N'AVAIT AUCUN INTERLOCUTEUR et c'était le trou numéro un de
   la cartographie du 26/09 ; l'entraîneur·euse, lui, n'est QUE des interlocuteurs.
   Quatorze familles, et la règle du 30/09 sans exception : **chaque option coûte et
   gagne quelque chose, dans deux monnaies différentes.** Pas de troisième option
   tiède — c'est elle qui fabriquait les soixante-deux pour cent de décisions
   gratuites qu'il avait mesurées en 1.0. */
const CARRETS = [
  { id:'presse', quand: () => S.journee >= 1,
    titre:"La conférence de presse",
    texte: () => (S.serie[0] === 'D' ? `Trois questions sur la défaite, et une sur ton avenir.`
      : `La salle est pleine. On te tend un micro et une phrase à finir.`),
    options:[
      { l:"Protéger les joueurs, prendre pour eux", liens:{ presse:-6 }, ligne:2.4,
        dits:[{c:'foot', t:"✊ le vestiaire lit les journaux"}, {c:'risk', t:"📰 tu deviens le sujet"}] },
      { l:"Les secouer devant tout le monde", liens:{ presse:6, president:2 }, ligne:-2.6,
        dits:[{c:'foot', t:"📰 la presse aime un coach qui parle"}, {c:'risk', t:"✊ ils l'apprendront par la télé"}] },
    ] },
  { id:'president', quand: () => S.journee >= 3,
    titre:"Le bureau du président", sujet: () => cCadre(),
    texte: s => `« ${s} est payé une fortune et il regarde les matchs. Je ne comprends pas. »`,
    options:[
      { l:"Lui expliquer que c'est toi qui décides", liens:{ president:-7, direction:-3 }, axes:{ jeu:.8 },
        dits:[{c:'foot', t:"🧠 tu gardes ton jeu"}, {c:'risk', t:"🏛️ il n'aime pas qu'on lui réponde"}] },
      { l:"Le faire jouer samedi", onze:true, liens:{ president:6 }, formeSujet:2, ligne:-2.2,
        dits:[{c:'foot', t:"🏛️ il te laissera tranquille un mois"}, {c:'risk', t:"✊ le groupe sait pourquoi il joue"}] },
    ] },
  /* UN SUJET EST UN NOM, PAS UN JOUEUR (défaut antérieur, trouvé le 01/10/2026 en
     rendant tous les écrans sur 71 fenêtres de mercato). `visageDe()` rend l'objet,
     et les cinq autres familles rendent une chaîne — donc celle-ci se lisait
     « **[object Object]** est en train de se perdre » **et** `cAppliquer()`, qui
     retrouve le joueur par `S.equipe.find(j => j.nom === sujet)`, n'en trouvait
     jamais aucun : le `formeSujet` de la première option ne s'appliquait à personne. */
  { id:'capitaine', quand: () => S.journee >= 4 && ligneFaible() != null,
    titre: s => { const c = dCapitaine(); return c && c !== s ? `${c}, ton capitaine, frappe à la porte` : "Le capitaine frappe à la porte"; },
    sujet: () => { const j = visageDe(ligneFaible()); return j ? j.nom : "Ton joueur"; },
    texte: s => `« ${s} est en train de se perdre. Il faut que tu lui parles, toi. »`,
    options:[
      { l:"Lui donner une heure", fit:-3, ligne:2.8, axes:{ groupe:.7 },
        dits:[{c:'foot', t:"✊ la ligne se recolle"}, {c:'risk', t:"⏳ une heure que tu n'as pas"}] },
      { l:"« C'est à lui de venir me voir »", liens:{ presse:2 }, ligne:-2.4, axes:{ jeu:.6 },
        dits:[{c:'foot', t:"🧠 tu travailles ton match"}, {c:'risk', t:"✊ le capitaine n'insistera plus"}] },
    ] },
  /* OÙ TON AGENT VA CHERCHER (26/12/2026) : le même arrêt que côté joueur·euse, une fois
     par saison ; il décide d'une offre de l'été, pas de toutes. */
  { id:'agentCible', quand: () => S.cibleVue !== S.annee && S.journee >= 12 && S.journee <= 28 && !S.vire,
    prio: () => S.cibleVue !== S.annee && S.journee >= 12 && S.journee <= 28 && !S.vire
      && (S.journee >= 24 || Math.random() < .2),
    titre:"Ton agent prépare juin",
    texte: () => "« Je vais passer mes coups de fil. Dis-moi où je me concentre, et je t'en ramène au moins une de ce côté-là. »",
    options:[],
    opts: () => ciblesPossibles(['projet', 'contrat']).map(id => {
      const c = clubCoeur();
      return ({
        ambitieux:{ l:"Un club plus ambitieux, qui joue l'Europe tous les ans", liens:{ president:-4 }, axes:{ reseau:.4 }, cibleAgent:'ambitieux',
          dits:[{c:'foot',t:"🏆 un club du haut, ici ou ailleurs"}, {c:'risk',t:"🏛️ ton président l'apprendra"}] },
        rester:{ l:"Rester, mieux payé", liens:{ president:-3 }, cibleAgent:'rester',
          dits:[{c:'foot',t:"💰 une prolongation, 20 à 35 % au-dessus"}, {c:'risk',t:"🚪 le président peut refuser"}] },
        projet:{ l:"Un club qui te laisse construire", liens:{ presse:-3 }, cibleAgent:'projet',
          dits:[{c:'foot',t:"🧱 trois ans, de la marge sur l'objectif, une promesse"}, {c:'risk',t:"📰 tu ne cherches pas la lumière"}] },
        haut:{ l:"Un club plus grand, ici", liens:{ president:-4 }, axes:{ reseau:.4 }, cibleAgent:'haut',
          dits:[{c:'foot',t:"🔝 un club plus fort de ton championnat"}, {c:'risk',t:"❓ ils ne voudront peut-être pas de toi"}] },
        ailleurs:{ l:"Un autre championnat", liens:{ proches:-3 }, cibleAgent:'ailleurs',
          dits:[{c:'foot',t:"✈️ un club de l'étranger, à ton niveau"},{c:'risk',t:"🏡 les tiens l'ont entendu"}] },
        coeur:{ l:`Rentrer à ${c ? c.nom : ''}${c && c.choisi ? ', ton club de cœur' : c && c.debut ? ', le club de tes débuts' : ''}`, liens:{ proches:4 }, cibleAgent:'coeur',
          dits:[{c:'vie',t:"❤️ ils t'appelleront, et ils te laisseront du temps"},{c:'risk',t:"💰 ils ne paieront pas ce que tu vaux"}] },
        contrat:{ l:"Le plus gros contrat", liens:{ supporters:-4 }, cibleAgent:'contrat',
          dits:[{c:'foot',t:"💰 un club paiera 30 à 55 % de plus"},{c:'risk',t:"🏟️ le stade l'apprend, et n'aime pas ça"}] },
      })[id];
    }) },
  /* IL VEUT TA PAROLE (28/12/2026) : elle remplace l'agent du meilleur joueur, dont la
     promesse n'était vérifiée par rien. Voir « TA PAROLE » plus haut. */
  { id:'agent', quand: () => !!cCandidatParole(),
    sujet: () => (cCandidatParole() || {}).nom, cible: () => cCandidatParole(),
    titre:"Il ferme la porte derrière lui",
    texte: (s, c) => { const j = cJoueur(s);
      const fini = cReste(j) <= 1;
      return `« ${fini ? 'Mon contrat finit en juin. ' : ''}Promets-moi que je joue, sinon ${fini ? 'je pars' : 'je demande mon départ'}. » ${s} vaut ${sous(cValeurMarche(j))}. À son poste, il y a ${c.contre} : ${cMotEcart(c.d)}.`
        + (cCredit() < 45 ? ` Il sait que tu n'as pas toujours tenu parole : il en veut une de plus.` : ''); },
    options:[],
    opts: (s, c) => { const but = cCredit() < 45 ? C_PAROLE.but + 1 : C_PAROLE.but, g = cChanceGagne(s); return [
      { l:`Lui promettre ${but} titularisations sur ${C_PAROLE.sur}`, parole:'oui',
        dits:[{c:'foot', t:"✍️ tenue, il prolonge"}, {c:'risk', t:`🪑 ${c.contre} perd sa place, et peut vouloir partir`}] },
      { l:"« Gagne ta place »", parole:'gagne',
        dits:[{c:'foot', t:"🪑 personne ne perd la sienne"}, {c: g >= .55 ? 'foot' : 'risk', t: g >= .6 ? "🤝 entre vous, ça passe bien" : g >= .4 ? "🎲 il peut le prendre dans les deux sens" : "😤 il risque de mal le prendre"}] },
      { l:"Lui dire non, en face", parole:'non', formeSujet:-2.5, ligne:1.2,
        dits:[{c:'foot', t:"✊ le vestiaire respecte"}, {c:'risk', t: cReste(cJoueur(s) || {}) <= 1 ? "🚪 il partira sans doute libre en juin" : "🚪 il demandera sans doute son départ"}] },
    ]; } },
  /* Le gamin pousse QUELQU'UN dehors (28/12/2026), et il n'attendra pas toujours. */
  { id:'jeune', quand: () => S.journee >= 4 && !!cGaminDehors(),
    titre:"Le gamin pousse", sujet: () => (cGaminDehors() || {}).nom, cible: () => cGaminDehors(),
    texte: (s, c) => { const p = cJoueur(c.contre) || {}, j = cJoueur(s) || {};
      return `${s}, ${j.age} ans, a été le meilleur à l'entraînement toute la semaine. À son poste, il y a ${c.contre} : ${p.age} ans, ${p.nb ? `${p.nb} match${p.nb > 1 ? 's' : ''} cette saison, ` : ''}${cMotEcart(c.d)}.`
        + (j.attendu >= 2 ? ` Tu lui as déjà demandé deux fois d'attendre.` : j.attendu ? ` Tu lui as déjà demandé une fois d'attendre.` : ''); },
    options:[],
    opts: (s, c) => { const n = (cJoueur(s) || {}).attendu || 0; return [
      { l:`Le lancer samedi à la place ${cDe(c.contre)}`, onze:true, essai:true, jeune:1, liens:{ presse:3 },
        dits:[{c:'foot', t:"🌱 s'il tient, il franchit un palier"}, {c:'risk', t:"🪑 l'autre n'a rien fait pour sortir, et il t'en voudra"}] },
      { l:"Lui demander d'attendre", attendre:true, jeune:-2.5, ligne:1,
        dits:[{c:'foot', t:"✊ personne ne perd sa place"},
          {c:'risk', t: n >= 2 ? "🚪 cette fois, il partira en juin" : n ? "🌱 il commence à regarder ailleurs" : "🌱 il doutera de toi"}] },
    ]; } },
  { id:'blesse', quand: () => S.equipe.some(j => j.blesse > 0),
    titre:"L'infirmerie", sujet: () => (S.equipe.find(j => j.blesse > 0) || {}).nom || "Un joueur",
    texte: s => `Le médecin est clair : ${s} peut jouer samedi, mais pas sans risque.`,
    options:[
      { l:"Le faire jouer", formeSujet:1.5, risque:.42, liens:{ president:2 },
        dits:[{c:'foot', t:"⚽ ton onze est au complet"}, {c:'risk', t:"🩼 quatre semaines si ça casse"}] },
      { l:"Le protéger trois semaines", soinSujet:true, ligne:1.6, liens:{ president:-3 },
        dits:[{c:'foot', t:"✊ le vestiaire voit qu'on protège"}, {c:'risk', t:"📋 tu joues sans lui"}] },
    ] },
  { id:'supporters', quand: () => S.liens.supporters < 48 || (S.serie[0] === 'D' && S.serie[1] === 'D'),
    titre:"Une délégation de supporters",
    texte: () => `Ils ont attendu deux heures devant le centre. Ils veulent cinq minutes.`,
    options:[
      { l:"Les recevoir, les écouter", fit:-2, liens:{ supporters:8 }, axes:{ reseau:.5 },
        dits:[{c:'foot', t:"📣 ils repartiront avec quelque chose"}, {c:'risk', t:"⏳ deux heures de ta semaine"}] },
      { l:"Faire répondre par le club", liens:{ supporters:-6, direction:4 },
        dits:[{c:'foot', t:"🏛️ la direction préfère ça"}, {c:'risk', t:"📣 ils raconteront que tu as refusé"}] },
    ] },
  /* LE DOSSIER DU DIRECTEUR SPORTIF ARRIVE VRAIMENT (le propriétaire, 05/10/2026 :
     « la direction me propose des joueurs, je les accepte, mais je les vois jamais
     arriver — ça aussi, c'est pas cohérent »). Il avait raison et c'était un trou
     complet : l'option rendait `axes` et `liens`, et **rien d'autre**. Le texte
     promettait un joueur disponible en janvier, et personne ne venait jamais.
     Désormais le candidat est **tiré avant le clic** (`cible()`), donc le texte le
     **nomme** — sinon on ne pourrait pas le reconnaître en arrivant — et dire oui le
     range dans `S.dossierDS`, que la prochaine fenêtre de mercato pose sur la table à
     coup sûr. Il est cher (×1,3, c'est le mot du texte) et il est à ton poste le plus
     faible, ce qui est la seule chose que le dossier promettait déjà. */
  /* CHOISIR LE PROFIL, PAS DIRE OUI (le propriétaire, 21/12/2026 : « je mets tout le
     temps garder la proposition… l'intérêt à dire non est très minime. Ce qui pourrait
     être cool, c'est de choisir quel type de dossier : un attaquant ou un défenseur, un
     jeune ou un vieux »). Il avait raison : le refus ne coûtait rien d'utile, donc ce
     n'était pas une décision. Le directeur sportif vient maintenant demander **quel
     profil** chercher, et chaque profil a son prix ailleurs : le confirmé est cher, le
     jeune ne t'aidera pas samedi, le briscard pèse sur la masse salariale et décline.
     Le joueur est trouvé au clic, et la suite le nomme. */
  { id:'direction', quand: () => S.journee >= 6 && !S.dossierDS,
    titre:"Le directeur sportif",
    cible: () => { const p = cPostesFaibles(); return { faible: p[0], second: p[1] || p[0] }; },
    texte: () => `« Pour le mercato ${cMotFenetre() === "en janvier" ? "de janvier" : "de cet été"}, je cherche qui ? Donne-moi un profil, et je t'apporte un nom. »`,
    options:[
      { l: (s, c) => `Un ${C_POSTE_NOM[(c || {}).faible || 'M']} confirmé`, dossier:'confirme',
        axes:{ reseau:1 }, liens:{ direction:5, president:-3 },
        dits:[{c:'foot', t:"⚽ il jouera tout de suite, à ton poste le plus faible"}, {c:'risk', t:"💰 cher, et le président verra la facture"}] },
      { l: (s, c) => `Un ${C_POSTE_NOM[(c || {}).second || 'D']} confirmé`, dossier:'second',
        axes:{ reseau:1 }, liens:{ direction:5, president:-3 },
        dits:[{c:'foot', t:"⚽ il renforce ta deuxième ligne la plus fragile"}, {c:'risk', t:"💰 cher, et le président verra la facture"}] },
      { l:"Un jeune à faire grandir", dossier:'jeune', liens:{ direction:3, supporters:2 },
        dits:[{c:'foot', t:"🌱 un vrai potentiel, pas trop cher"}, {c:'risk', t:"⏳ il ne t'aidera pas samedi"}] },
      { l:"Un briscard, pour tout de suite", dossier:'briscard', liens:{ direction:3, president:1 },
        dits:[{c:'foot', t:"⚽ fort et peu cher à l'achat"}, {c:'risk', t:"💸 gros salaire, et il décline"}] },
    ] },
  /* LA BOUTIQUE VIENT AU COACH AUSSI (le propriétaire, 21/12/2026 : « pas assez de
     propositions pour le coach »). Deux familles, une fois par saison chacune. */
  { id:'achat', quand: () => S.journee >= 5 && S.journee <= 30 && ((S.vuArrets || {}).achat || 0) < 1 && !!cAchatPropose(),
    titre:"Quelqu'un pour toi",
    cible: () => cAchatPropose(),
    texte: (s, c) => { const x = CBOUTIQUE.find(y => y.id === (c || {}).id) || CBOUTIQUE[0];
      return `On t'a donné un numéro : ${minuscule(x.nom)}, pour ${sous(x.prix)} par an. Avec lui, ${x.quoi}.`; },
    options:[
      { l:"L'appeler, et le prendre", achat:true,
        dits:[{c:'foot', t:"✨ ça change ta saison, et les suivantes"}, {c:'risk', t:"💰 de ta poche, chaque année"}] },
      { l:"Pas cette année",
        dits:[{c:'foot', t:"💰 l'argent reste sur ton compte"}, {c:'risk', t:"⏳ il travaillera pour un autre"}] },
    ] },
  { id:'enveloppe', quand: () => S.journee >= 4 && S.journee <= 28 && ((S.vuArrets || {}).enveloppe || 0) < 1 && !!cStaffHorsEnveloppe(),
    titre:"Le président et ton staff",
    cible: () => cStaffHorsEnveloppe(),
    texte: (s, k) => { const c = cHorsCible(k);
      return `${c.nom} est libre, et il est plus fort ${gQue(c.vieux)}, ton ${gMeta(c.id).m}. « Je veux bien. Mais je le prends sur ton salaire : ${sous(c.prix)} par an. »`; },
    options:[],
    opts: (s, k) => { const c = cHorsCible(k); return [
      { l:`Prendre ${c.prenom}, sur ton salaire`, envelopper:true, liens:{ president:3 },
        dits:[{c:'foot', t:`✨ ${cEtoiles(c.niv)} dès lundi`}, {c:'risk', t:`🚪 ${c.vieuxP} s'en va`}] },
      { l:`Garder ${c.vieuxP}`, liens:{ direction:-2 }, gens:{ lien:{ [c.id]:8 } },
        dits:[{c:'foot', t:"💰 ton salaire ne bouge pas"}, {c:'risk', t:"🏛️ la direction s'était renseignée"}] },
    ]; } },
  { id:'maison', quand: () => S.journee >= 5 && proches() >= 30,
    titre:"Chez toi",
    texte: () => `C'est le troisième dimanche de suite que tu travailles. On ne te l'a pas dit, mais on l'a compté.`,
    options:[
      { l:"Rentrer, et couper le téléphone", liens:{ proches:9 }, axes:{ jeu:-.6 }, fit:0,
        dits:[{c:'foot', t:"🏡 les tiens respirent"}, {c:'risk', t:"🧠 ton match n'avancera pas"}] },
      { l:"Rester au centre jusqu'à dimanche soir", liens:{ proches:-7 }, axes:{ jeu:1.1 },
        dits:[{c:'foot', t:"🧠 ton jeu avance vraiment"}, {c:'risk', t:"🏡 ça s'use, et ça ne revient pas"}] },
    ] },
  { id:'adversaire', quand: () => S.journee >= 2,
    titre:"Leur manière de jouer",
    texte: () => `L'adjoint a tout regardé. « Ils laissent un côté ouvert. Mais pour l'exploiter, il faut les laisser venir. »`,
    options:[
      { l:"Les laisser venir et frapper dans le dos", plan:1.6, risqueBut:.3,
        dits:[{c:'foot', t:"⚽ +de force samedi"}, {c:'risk', t:"🚪 et des espaces derrière"}] },
      { l:"Les prendre haut dès la première minute", plan:.8, fit:-5,
        dits:[{c:'foot', t:"⚽ un peu plus de force samedi"}, {c:'risk', t:"🫁 ça coûte des jambes"}] },
    ] },
  { id:'deplacement', quand: () => S.journee >= 3 && !adversaire(S.journee).dom,
    titre:"Le déplacement",
    texte: () => `Six cents kilomètres. L'intendant attend ta réponse pour réserver.`,
    options:[
      { l:"Partir la veille, dormir sur place", fit:2, liens:{ direction:-4 },
        dits:[{c:'foot', t:"🫁 des jambes fraîches"}, {c:'risk', t:"🏛️ une nuit d'hôtel pour vingt-cinq"}] },
      { l:"Le car le matin", fit:-6, liens:{ direction:5 },
        dits:[{c:'foot', t:"🏛️ la direction compte les sous"}, {c:'risk', t:"🫁 ils arriveront fripés"}] },
    ] },
  { id:'serie', quand: () => (S.serie || []).slice(0, 4).filter(r => r !== 'V').length >= 4,
    titre:"Quatre matchs sans gagner",
    texte: () => `Personne ne dit rien, et c'est ça qui est mauvais. Le centre est silencieux.`,
    options:[
      { l:"Tout remettre à plat, une réunion de deux heures", fit:-6, ligne:3.4, axes:{ groupe:1 },
        dits:[{c:'foot', t:"✊ on repart de quelque chose"}, {c:'risk', t:"🫁 deux heures debout, et samedi arrive"}] },
      { l:"Ne rien changer, et le dire", liens:{ presse:4, president:-4 }, ligne:-1.2, axes:{ jeu:.9 },
        dits:[{c:'foot', t:"🧠 tu crois à ton plan, et tu le travailles"}, {c:'risk', t:"🏛️ le président compte les journées"}] },
    ] },
  { id:'cadre', quand: () => S.journee >= 8, sujet: () => cCadre(),
    titre:"Un carton de la suspension",
    texte: s => `${s} est à un avertissement d'un match de suspension. Et le prochain compte.`,
    options:[
      { l:"Le laisser jouer, et tant pis", risqueSusp:.35, liens:{ president:2 },
        dits:[{c:'foot', t:"⚽ ton meilleur joueur sur le terrain"}, {c:'risk', t:"🟨 il peut sauter le match d'après"}] },
      { l:"Le mettre au repos ce week-end", onze:false, formeSujet:-1.5, ligne:-1.2, fit:3,
        dits:[{c:'foot', t:"📋 il sera là pour le gros match"}, {c:'risk', t:"👤 il n'a pas aimé"}] },
    ] },
  { id:'ailleurs', quand: () => S.journee >= 12 && S.liens.presse > 56 && cPlace() <= 8,
    titre:"Un autre club appelle",
    texte: () => `Un intermédiaire, un café, une question : « Et si tu venais en juin ? »`,
    options:[
      { l:"Écouter, sans rien promettre", axes:{ reseau:1.3 }, liens:{ president:-5 }, offres:1,
        dits:[{c:'foot', t:"🤝 tu existes sur le marché"}, {c:'risk', t:"🏛️ ça finira par se savoir"}] },
      { l:"Ne pas y aller, et le dire au président", liens:{ president:7, direction:4 }, axes:{ reseau:-.8 },
        dits:[{c:'foot', t:"🏛️ il s'en souviendra en juin"}, {c:'risk', t:"🤝 on ne te rappellera pas"}] },
    ] },
];
function cCadre(){
  const l = S.equipe.filter(j => dispoDe(j)).sort((a, b) => b.niv - a.niv);
  return l.length ? l[0].nom : "Ton cadre";
}
// le gamin qui monte, s'il peut jouer et qu'il n'est pas déjà dans le onze de samedi
function cGaminDehors(){
  if (!S.compoSem) return null;
  const onze = groupe().filter(x => S.compoSem.sam.includes(x.nom));
  // celui qui monte d'abord ; s'il joue déjà, le meilleur des autres gamins du groupe
  return (S.equipe || []).filter(j => (j.monte || j.age <= 21) && dispoDe(j) && !j.partJuin && !j.pret && j.poste !== 'G'
      && !S.compoSem.sam.includes(j.nom) && !cParoles().some(p => p.nom === j.nom))
    .sort((a, b) => (b.monte ? 1 : 0) - (a.monte ? 1 : 0) || b.niv - a.niv)
    .map(j => { const p = cPayeur(j.nom, onze); return p && { nom:j.nom, contre:p.nom, d: p.niv - (j.niv + (j.forme || 0)) }; })
    .find(x => x && x.d <= 14) || null;
}
function cOuvrirArrets(){
  let dispo = CARRETS.filter(a => { try { return a.quand(); } catch(e){ return false; } });
  const recents = S.recentArrets || [];
  const frais = dispo.filter(a => !recents.includes(a.id));
  if (frais.length) dispo = frais;
  /* 21,5 arrêts et 26 décisions de match par saison à la première mesure, soit 48 —
     au-dessus des « 30 à 40 par saison » qui lui conviennent (22/09/2026). On
     desserre les deux, pas un seul : c'est le total qui compte. */
  const prio = dispo.find(a => a.prio && a.prio());
  if (!prio && (!dispo.length || S.arrets >= 2 || Math.random() < .52)) return cLancerMatch();
  S.vuArrets = S.vuArrets || {};
  const poids = dispo.map(a => 1 / Math.pow(1 + (S.vuArrets[a.id] || 0), 1.8));
  const t = poids.reduce((x, y) => x + y, 0);
  let r = Math.random() * t, a = dispo[0];
  for (let i = 0; i < dispo.length; i++){ r -= poids[i]; if (r <= 0){ a = dispo[i]; break; } }
  if (prio) a = prio;
  S.vuArrets[a.id] = (S.vuArrets[a.id] || 0) + 1;
  S.recentArrets = [a.id, ...recents].slice(0, 3);
  S.arrets++;
  cPoserArret(a);
}
/* L'écran d'un arrêt. Appelé aussi hors de la semaine, quand le mercato ferme (`manager.js`) :
   le sujet et la cible sont alors déjà connus. */
function cPoserArret(a, qui, quoi){
  const sujet = qui || (a.sujet ? a.sujet() : null);
  /* Une famille peut avoir besoin de **quelqu'un qui n'est pas dans ton effectif** :
     le dossier du directeur sportif parle d'un joueur d'ailleurs, et le texte doit le
     nommer avant le clic pour qu'on le reconnaisse quand il arrive sur la table.
     `cible()` le fabrique une fois, et il est rangé en objet simple dans la
     sauvegarde — jamais un pointeur. */
  const cible = quoi || (a.cible ? a.cible() : null);
  S.arret = { id:a.id, titre: typeof a.titre === 'function' ? a.titre(sujet, cible) : a.titre, texte:a.texte(sujet, cible), sujet, cible,
    /* Une famille aux options calculées (`opts`) les range entières : elles sont des
       données, et le clic relit celle qu'on a vue. */
    options: a.opts ? a.opts(sujet, cible) : a.options.map(o => ({ l: typeof o.l === 'function' ? o.l(sujet, cible) : o.l, dits:o.dits })) };
  poserEnjeuArret(S.arret);
  S.ecran = 'carret'; sauver(); rendre();
}
/* RIEN N'AMORTISSAIT LA RÉPÉTITION (le propriétaire, 13/10/2026, son journal à
   l'appui : « Promettre qu'il jouera tout » à l'agent une douzaine de fois, « Le
   lancer samedi » autant, « Protéger les joueurs » autant — et chaque fois le même
   effet, donc un pilote automatique au bout de quelques saisons). La 1.0 avait
   `MEETING_FATIGUE` pour exactement ça, et le 2.0 ne l'a jamais eu.
   Un compteur **de carrière** — jamais de saison : c'est le piège du 02/10, où un
   compteur remis à zéro chaque été avait multiplié le rendement d'une affaire par 1,6
   deux fois par an pendant vingt ans — et deux effets, selon ce qu'on répète :
   — un **arrêt** : ce qu'il rapporte s'use, ce qu'il coûte reste (l'asymétrie du 22/09) ;
   — une **décision de match** : elle prend moins souvent, parce qu'ils l'ont déjà
     entendue et que l'adversaire l'attend.
   Les deux plafonnent à six passages : au-delà, répéter ne coûte plus rien de plus. */
const C_LASSE = .33, C_LASSE_P = .03, C_LASSE_PMAX = .15;
function cFoisVu(cle){ return (S.vuOptions || {})[cle] || 0; }
function cNoterOption(cle){ S.vuOptions = S.vuOptions || {}; S.vuOptions[cle] = cFoisVu(cle) + 1; }
/* Les deux premiers passages sont pleins — on a le droit d'avoir une manière de
   faire — puis le rendement descend jusqu'à trois quarts au sixième et s'arrête là.
   **Le calibrage vient d'une mesure, pas de l'estime** : à un plancher de la moitié,
   un entraîneur qui prend toujours la même option se faisait remercier **sept fois
   par carrière au lieu de 0,7**, parce que les gains de confiance du président
   étaient divisés par deux quand ses coûts restaient pleins — une taxe, pas un
   arbitrage. À trois quarts, répéter coûte sans retourner la saison. */
function cLasse(cle){
  const n = cFoisVu(cle);
  return n < 2 ? 1 : 1 / (1 + C_LASSE * (Math.min(n, 6) - 1) / 5);
}
/* La ligne « Déjà pris N fois — ça porte moins » est retirée (le propriétaire,
   22/12/2026 : « tu peux retirer les vous avez pris cette décision x fois »). L'usure
   reste : elle ne s'écrit plus sous l'option. */
function cDireLasse(){ return null; }
function cChoisirArret(i){
  const a = CARRETS.find(x => x.id === S.arret.id);
  const o = a.opts ? (S.arret.options[i] || S.arret.options[0]) : (a.options[i] || a.options[0]);
  const sujet = S.arret.sujet;
  const cle = `${a.id}/${o.cibleAgent || i}`;
  let suite = cAppliquer(o, sujet, S.arret.cible, cle);
  if (o.onze != null){
    const par = cForcerOnze(sujet, o.onze, (S.arret.cible || {}).contre);
    if (!o.onze && par && !suite) suite = `${par} jouera à la place ${cDe(sujet)}.`;
    if (o.essai) S.essai = { nom:sujet, contre:par };
    if (o.essai && par){ const c = cJoueur(par); bougerForme(c, -1.5); c.rancune = Math.min(6, (c.rancune || 0) + 1.2);
      suite = `${sujet} a pris la place ${cDe(par)}.`; }
  }
  cNoterOption(cle);
  const lib = ((S.arret.options || [])[i] || {}).l || (typeof o.l === 'function' ? '' : o.l);
  S.semaineArret = { titre: S.arret.titre, choix: lib, suite: suite || null, feu: /^feu/.test(a.id) ? (fyLa() ? 'dure' : 'eteint') : undefined };
  S.stats.decisions++;
  jrn('arret', `${S.arret.titre} — « ${lib} ».`);
  if (a.apres) return a.apres();
  cLancerMatch();
}
function cAppliquer(o, sujet, cible, cle){
  let suite = null;
  /* La lassitude ne touche que ce qui te rapporte : un coût répété reste un coût. */
  const la = cle ? cLasse(cle) : 1;
  const am = v => v > 0 ? v * la : v;
  if (o.liens) Object.entries(o.liens).forEach(([k0, v0]) => {
    const k = k0, v = multArret(am(v0));
    if (k === 'proches') bougerProches(v);
    else if (k === 'president') v < 0 ? cCoutPresident(-v, null) : (S.liens.president = clamp(S.liens.president + cGainPresident(v)));
    else S.liens[k] = clamp((S.liens[k] || 50) + v); });
  if (o.ligne) cBougerVestiaire(am(o.ligne));
  if (o.axes) Object.entries(o.axes).forEach(([k, v]) => cBougerAxe(k, am(v)));
  if (o.fit) S.grp.fr = clamp(S.grp.fr + am(o.fit), 0, 100);
  if (o.plan) S.grp.plan = (S.grp.plan || 0) + o.plan;
  if (o.risqueBut) S.grp.ouvert = o.risqueBut;
  const qui = sujet ? S.equipe.find(j => j.nom === sujet) : null;
  if (o.formeSujet && qui) bougerForme(qui, o.formeSujet);
  if (o.soinSujet && qui){ qui.blesse = Math.max(qui.blesse, 3);
    suite = `${qui.nom} est arrêté trois semaines. On le reverra en forme.`; }
  if (o.jeune && qui) bougerForme(qui, o.jeune);
  if (o.augment && qui) suite = cAugmenter(qui, o.augment);
  if (o.attendre && qui){ qui.attendu = (qui.attendu || 0) + 1;
    if (qui.attendu >= 3) suite = `${qui.nom} n'a rien dit. ${cPartEnJuin(qui)}.`;
    else suite = `${qui.nom} a hoché la tête. ${qui.attendu > 1 ? 'La prochaine fois, il ne demandera plus.' : 'Il attendra.'}`; }
  if (o.parole && qui){
    qui.demande = S.annee;
    if (o.parole === 'oui') suite = cPromettre(sujet, (cible || {}).contre);
    else {
      const bien = o.parole === 'gagne' && Math.random() < cChanceGagne(sujet);
      const part = !bien && Math.random() < (o.parole === 'non' ? .55 : .7);
      if (bien) bougerForme(qui, 2); else if (o.parole === 'gagne') qui.rancune = Math.min(6, (qui.rancune || 0) + 1.5);
      const fini = cReste(qui) <= 1; if (part) cPartEnJuin(qui);
      suite = bien ? `${sujet} a souri. Il reste, et il va te le montrer à l'entraînement.`
        : part ? `${sujet} ${fini ? 'ne prolongera pas : il partira libre en juin' : 'demande son départ : en juin, il s\'en ira pour la moitié de sa valeur'}.${eraHasWinterMercato(S.annee) && S.journee < J_HIVER ? ' Cet hiver, il vaut encore quelque chose.' : ''}`
        : `${sujet} a encaissé. Il reste, sans enthousiasme.`;
      jrn('vestiaire', suite);
    }
  }
  if (o.risque && qui && Math.random() < o.risque){
    qui.blesse = ri(3, 6);
    suite = `${qui.nom} est ressorti au bout de vingt minutes. Un mois et demi.`;
  }
  if (o.risqueSusp && qui && Math.random() < o.risqueSusp){
    qui.susp = 1;
    suite = `${qui.nom} a pris son carton. Il manquera le prochain.`;
  }
  if (o.offres) S.bonusOffres = (S.bonusOffres || 0) + o.offres;
  if (o.cibleAgent){ S.cibleAgent = o.cibleAgent; S.cibleVue = S.annee;
    suite = o.cibleAgent === 'coeur' ? `Il a appelé ${(clubCoeur() || {}).nom || 'ton ancien club'}. « Ils n'en reviennent pas. On en reparle en juin. »`
      : `« Compris. En juin, tu en auras au moins une de ce côté-là. »`; }
  if (o.achat && cible){
    const c = CBOUTIQUE.find(x => x.id === cible.id);
    suite = c && cCoutGens(c) <= (S.argent || 0) ? cAcheterSans(c.id)
      : `Le temps de te décider, il avait dit oui à quelqu'un d'autre.`;
  }
  if (o.gens) suite = gensAppliquer(o.gens) || suite;
  if (o.debut) suite = debutAppliquer(o.debut) || suite;
  if (o.fil) suite = filAppliquer(o.fil) || suite;
  if (o.terrain) suite = terrainAppliquer(o.terrain, sujet, cible) || suite;
  if (o.vecu) suite = vecuAppliquer(o.vecu, sujet, cible) || suite;
  if (o.mgr) suite = mgrAppliquer(o.mgr, sujet, cible) || suite;
  if (o.riv) suite = rivAppliquer(o.riv, sujet, cible) || suite;
  if (o.ard) suite = ardAppliquer(o.ard, sujet, cible) || suite;
  if (o.br) suite = fyAppliquer(o.br, sujet, cible) || suite;
  if (o.envelopper && cible){
    const k = cHorsCible(cible), n = cNivStaff(k.id);
    if (n && n < C_STAFF_MAX){
      const p = pers(k.id);
      gArchiver(k.id, false, "remplacé"); gAutres(k.id, -5);
      cPoserNivStaff(k.id, k.niv);
      S.gens[k.id] = { ...gNouveau(58), prenom:k.prenom, nom:k.nom };
      S.envBonus = Math.round(((S.envBonus || 0) + k.prix) * 100) / 100;
      poserSalaire((S.salaire || 0) - k.prix);
      jrn('club', `${k.nom} remplace ${p.nom} dans ton staff, payé sur ton salaire : ${sous(S.salaire)} par an désormais.`);
      suite = `${k.nom} commence lundi, et ${p.prenom} a rendu son badge. Ton salaire passe à ${sous(S.salaire)} par an, tant que tu es ici.`;
    }
  }
  if (o.dossier){
    /* Une sauvegarde arrêtée sur cet écran avant ce lot n'a pas de `cible` : on en
       fabrique une. C'est cohérent, puisque son texte ne nommait personne. */
    /* Une sauvegarde arrêtée sur cet écran avant ce lot porte un joueur déjà nommé dans
       `cible` (l'ancien oui / non) : on le garde tel quel. */
    const profil = typeof o.dossier === 'string' ? o.dossier : 'confirme';
    S.dossierDS = cible && cible.nom ? cible
      : cCandidatDS(profil, profil === 'second' ? (cible || {}).second : (cible || {}).faible);
    const d = S.dossierDS;
    suite = `${d.nom}, ${d.age} ans, ${C_POSTE_NOM[d.poste]} : il sera sur la table ${cMotFenetre()}.`;
  }
  return suite;
}

/* ================== LA FIN DE SAISON ==================
   « Après les décisions vient le temps où l'on souffle et où l'on lit ce qu'elles
   ont produit » (le propriétaire, 21/09/2026). C'était la force de la 1.0 côté
   entraîneur·euse, et c'est le seul écran du mode qui ne demande rien. */
function cFinSaison(){
  cSolderParoles();
  const pos = cPlace(), N = S.ligue.equipes.length, div = S.division || 1;
  const atteint = pos <= S.objectif;
  mgrFinSaison(pos, div);
  /* Le verdict du président, en une seule formule pour qu'aucun écran ne puisse en
     raconter une autre : la place contre l'objectif, le podium, la zone rouge, et
     son humeur de l'année. */
  const ecart = S.objectif - pos;               // positif = mieux que demandé
  let d = clamp(ecart * 3.2, -24, 11);
  if (pos === 1 && div === 1) d += 10;
  if (S.coupe.gagnee) d += 8;
  if (S.euro.gagnee) d += 10;
  if (div === 1 && pos > N - MONTEES) d -= 14;  // la descente
  if (div === 2 && pos <= MONTEES) d += 16;     // la montée
  /* Ce qu'il avait demandé en plus, quand le classement ne pouvait plus monter. */
  const plus = S.objectifPlus === 'coupe' ? S.coupe.gagnee
    : S.objectifPlus === 'europe' ? S.euro.gagnee : null;
  if (plus === false) d -= 9;
  if (d < 0) cCoutPresident(-d, "la saison"); else S.liens.president = clamp(S.liens.president + cGainPresident(d));
  const desc = div === 1 && pos > N - MONTEES, mont = div === 2 && pos <= MONTEES;
  S.bilan = {
    pos, division: div, nbClubs: N, objectif: S.objectif, atteint,
    descente: desc, montee: mont,
    v: S.stats.v, n: S.stats.n, dd: S.stats.d, bp: S.stats.bp, bc: S.stats.bc,
    decisions: S.stats.decisions,
    grand: cGrandSoir(), oubli: cSoirOublie(),
    vestiaire: cQuiVeutQuoi(),
    plus: S.objectifPlus ? { quoi: S.objectifPlus, ok: !!plus } : null,
    phrase: cPhrasePresident(atteint, pos, desc, mont),
    ambition: cJugerAmbition(pos, desc, mont),
  };
  /* Ce que la saison rapporte : rangé pour l'été, montré tout de suite dans le bilan. */
  S.bilan.fin = cResultatsSaison(pos);
  if (S.finances && S.finances.club === S.club.nom) S.finances.next = { capR:S.bilan.fin.capR, budF:S.bilan.fin.budF, capAvant:S.bilan.fin.capAvant, staffF:S.bilan.fin.staffF,
    tenus:S.bilan.fin.lignes.filter(x => x.d >= 0).length, sur:S.bilan.fin.lignes.length };
  cNoterSaison(pos, div, false);
  jrn('saison', `${S.club.nom} finit ${pos}ᵉ de ${nomDivision()} (objectif ${S.objectif}ᵉ). ${S.stats.v}V ${S.stats.n}N ${S.stats.d}D.`);
  S.saisonsClub++;
  S.ecran = 'cbilan'; sauver(); rendre();
}
/* UNE SAISON OÙ L'ON EST REMERCIÉ EST UNE SAISON DE SA CARRIÈRE (le propriétaire,
   13/10/2026 : son bilan annonçait **13 saisons et 3 clubs** pour quinze saisons dans
   cinq clubs — Dunkerque et Levante, les deux où il s'est fait virer, n'étaient nulle
   part, ni dans les clubs, ni dans la liste saison par saison). La cause :
   `cApresVirage()` incrémentait un compteur de renvois et sautait droit à l'été, sans
   jamais passer par l'enregistrement. Les deux seules saisons dures de sa carrière ne
   laissaient donc aucune trace, ce qui est l'inverse exact de ce que le mode est censé
   faire — « une carrière doit laisser une trace » est la phrase d'ouverture du projet.
   **Les trophées, eux, ne se comptent pas** : on n'était plus là en mai. */
function cNoterSaison(pos, div, vire, parti){
  S.carriere = S.carriere || { saisons:0, clubs:[], annees:[], titres:0, coupes:0, europes:0, montees:0, virages:0 };
  const c = S.carriere;
  /* `parti` : une moitié de saison, quittée pour un autre banc. La saison se compte une
     fois, au club où elle finit. */
  if (!parti) c.saisons++;
  if (!c.clubs.includes(S.club.nom)) c.clubs.push(S.club.nom);
  /* Les pays traversés : le bilan de carrière les relit. */
  c.pays = c.pays || [];
  if (!c.pays.includes(S.pays || 'FR')) c.pays.push(S.pays || 'FR');
  if (!vire && !parti){
    if (pos === 1 && div === 1) c.titres++;
    if (div === 2 && pos <= MONTEES) c.montees++;
    if (S.coupe.gagnee) c.coupes++;
    if (S.euro.gagnee) c.europes++;
  }
  c.annees.push({ annee: S.annee, club: S.club.nom, pays: S.pays || 'FR', pos, div, objectif: S.objectif,
    v: S.stats.v, n: S.stats.n, d: S.stats.d,
    coupe: !vire && !parti && S.coupe.gagnee, euro: !vire && !parti && S.euro.gagnee, vire: !!vire,
    parti: !!parti, journee: parti ? S.journee : undefined });
}
function cGrandSoir(){
  const l = S.journal.filter(x => x.annee === S.annee && x.type === 'match');
  return l.length ? l[l.length - 1].txt : null;
}
/* Le soir qu'on veut oublier : la défaite la plus lourde de l'année. Le bilan de la
   1.0 en faisait son film, et c'est ce qui le rendait beau. */
function cSoirOublie(){
  const l = S.journal.filter(x => x.annee === S.annee && x.type === 'match');
  let pire = null, ecart = 0;
  l.forEach(x => {
    const mm = /(\d+)-(\d+)/.exec(x.txt); if (!mm) return;
    const e = +mm[2] - +mm[1];
    if (e > ecart){ ecart = e; pire = x.txt; }
  });
  return ecart >= 2 ? pire : null;
}
/* Qui veut partir, qui resterait : le vestiaire du bilan, qui était la meilleure
   partie de l'écran en 1.0. On le lit sur ce que la saison leur a donné. */
function cQuiVeutQuoi(){
  const l = S.equipe.filter(j => !j.pret).map(j => ({ nom:j.nom, poste:j.poste, age:j.age, niv:j.niv,
    moy: moyDe(j), nb: j.nb || 0, forme: j.forme || 0, monte: !!j.monte }));
  const joue = l.filter(x => x.nb >= 6);
  const grandi = joue.filter(x => x.age <= 23).sort((a, b) => (b.moy || 0) - (a.moy || 0))[0] || null;
  const part = l.filter(x => x.nb <= 3 && !(cJoueur(x.nom) || {}).partJuin && x.age >= 24).sort((a, b) => b.niv - a.niv)[0] || null;
  const reste = joue.sort((a, b) => (b.moy || 0) - (a.moy || 0))[0] || null;
  return { grandi, part, reste };
}
function cPhrasePresident(atteint, pos, desc, mont){
  if (desc) return `« On descend. Je ne peux pas faire comme si de rien n'était. »`;
  if (mont) return `« On remonte. Je n'oublierai pas qui nous a remontés. »`;
  if (pos === 1) return `« Champions. Tu sais ce que ça fait, ici ? »`;
  if (atteint && S.liens.president > 64) return `« C'est exactement ce que je voulais. On continue. »`;
  if (atteint) return `« L'objectif est tenu. Je ne dis pas que tout m'a plu. »`;
  if (S.liens.president < 34) return `« Je ne vais pas te mentir. Je regarde ailleurs. »`;
  return `« Ce n'est pas la saison qu'on avait prévue. J'attends autre chose. »`;
}
/* L'ambition, lue — c'était un champ mort en 1.0 comme en 2.0 joueur avant la vie. */
function cJugerAmbition(pos, desc, mont){
  const a = S.moi.ambition;
  if (a === 'titres'){
    const t = pos === 1 || S.coupe.gagnee || S.euro.gagnee;
    return t ? { ok:true, t:"Tu étais venu pour un trophée. Il est là." }
      : pos <= 3 || mont ? { ok:null, t:"Tu t'en approches. Ce n'est pas la même chose." }
      : { ok:false, t:"Tu étais venu pour gagner. On ne gagne pas." };
  }
  if (a === 'maison'){
    return S.saisonsClub >= 3 && !desc ? { ok:true, t:`Trois saisons ici, et le club va mieux qu'à ton arrivée.` }
      : desc ? { ok:false, t:"Bâtir une maison, et la laisser tomber d'un étage." }
      : { ok:null, t:"On ne bâtit pas une maison en une saison." };
  }
  /* FAIRE ÉCLORE N'EST PAS AVOIR UN EFFECTIF JEUNE. Mesuré pour la première fois,
     454 saisons : cette ambition était satisfaite **100 % du temps** — son test était
     « trois joueurs de moins de 23 ans à dix matchs », et un effectif de vingt-deux en
     compte **neuf** de médiane. Elle ne mesurait donc pas une décision mais la pyramide
     des âges du club, qu'on ne choisit pas. Un jeune qui éclôt, c'est un jeune que tu
     as **titularisé** et qui a **répondu** : moins de 23 ans, la moitié de la saison
     jouée, et une moyenne d'au moins 6,3 (un départ à 5 depuis le 29/12/2026 ; 6,5 avant, quand les jeunes progressaient
     à coup sûr). Mesuré sur 197 saisons : deux et plus dans
     33 % des saisons, un dans 30 %, aucun dans 37 % — un arbitrage, enfin. */
  const moy = x => (x.nb || 0) ? (x.sum || 0) / x.nb : 0;
  const ecl = S.equipe.filter(x => x.age <= 22 && !x.pret && (x.nb || 0) >= 17 && moy(x) >= 5.9);
  const j = ecl.length;
  const noms = liste(ecl.slice(0, 2).map(x => x.nom));
  return j >= 2 ? { ok:true, t:`${noms} ${j > 2 ? `et ${j - 2} autre${j > 3 ? 's' : ''} ` : ''}ont tenu une saison pleine à ton poste de confiance. C'est ça, ton métier.` }
    : j === 1 ? { ok:null, t:`${noms} a tenu sa saison. Un seul, mais il existe maintenant.` }
    : { ok:false, t:"Aucun jeune n'a percé. Tu as géré, tu n'as pas formé." };
}
/* ---------------- la suite : on reste, on part, on cherche ---------------- */
const C_FIN = 68;
/* ================== L'ARGENT ET LA VIE DU COACH ==================
   Mesuré avant d'écrire une ligne, 10 carrières de huit saisons : `S.argent` a une
   **médiane de zéro et un maximum de zéro**. Il avait un salaire (`cSalaire()`, lu par
   les offres) et **rien ne créditait jamais le compte** — donc rien à en faire, et pas
   d'écran pour le faire. C'est le même trou que le mode joueur·euse avait avant le
   27/09, et il se referme de la même façon.
   Les tiens, eux, avaient besoin de quelque chose à faire : un seul arrêt les touchait,
   et la jauge tenait une médiane de 64 sans rien demander à personne. Ils ont maintenant
   un écran — et, mesuré après, un rappel, parce que cet écran les faisait saturer
   (voir `cApresMatch`). */
function cPrimes(){
  const p = [], sal = S.salaire || 0;
  if (S.bilan && S.bilan.pos === 1 && S.bilan.division === 1) p.push({ q: sal * .7, t:"le titre" });
  if (S.coupe && S.coupe.gagnee) p.push({ q: sal * .35, t:"la coupe" });
  if (S.euro && S.euro.gagnee) p.push({ q: sal * .55, t:"l'Europe" });
  if (S.bilan && S.bilan.montee) p.push({ q: sal * .4, t:"la montée" });
  /* Et la prime d'objectif, qui est la prime d'un entraîneur : il n'a pas de matchs
     joués à faire valoir, il a une place promise en août. */
  if (S.bilan && S.bilan.pos <= S.objectif) p.push({ q: sal * .25, t:"l'objectif tenu" });
  return p;
}
function cEncaisserLaSaison(){
  const primes = cPrimes();
  const total = (S.salaire || 0) + primes.reduce((a, x) => a + x.q, 0);
  /* L'avance de janvier est déjà sur le compte : on ne verse ici que le reste, donc
     **ce qu'une saison rapporte ne change pas d'un centime** — ce qui change, c'est
     qu'un milieu de saison n'est plus un moment où l'on ne peut rien faire. */
  S.argent = Math.round(((S.argent || 0) + total - (S.avance || 0)) * 1000) / 1000;
  S.vie.gagneAvant = S.vie.gagne || 0;
  S.vie.gagne = Math.round(total * 1000) / 1000;
  S.vie.primes = primes.map(x => x.t);
  S.vie.salaireMax = Math.max(S.vie.salaireMax || 0, S.salaire || 0);
  // une affaire qui tourne rapporte chaque année, et peut couler
  const co = (S.vie.chantiers || []).find(x => x.id === 'commerce' && !x.coule);
  if (co){
    if (Math.random() < .05){ co.coule = true; jrn('argent', `Ton affaire a coulé.`); }
    else { S.argent = Math.round((S.argent + co.rend) * 1000) / 1000;
      S.vie.gagne = Math.round((S.vie.gagne + co.rend) * 1000) / 1000; }
  }
  /* CE QU'ON A ACHETÉ SE PAIE CHAQUE ANNÉE, et c'est ce qui fait de la boutique un
     arbitrage et non une liste de courses. Mesuré côté joueur·euse le 02/10 : sans
     entretien, les cinq achats étaient pris dans dix carrières sur dix et aucune des
     deux grosses traces n'était construite. Un recruteur, un préparateur, un attaché de
     presse sont des salaires : le jour où tu ne peux plus payer, ils vont ailleurs. */
  cStaff();
  const garde = [];
  const paye = !!(S.priseEnCharge && S.club && S.priseEnCharge === S.club.nom);
  (S.vie.achats || []).forEach(id => {
    const c = CBOUTIQUE.find(x => x.id === id); if (!c) return;
    const q = paye ? 0 : c.prix;
    if (q <= S.argent){ S.argent = Math.round((S.argent - q) * 1000) / 1000; garde.push(id); }
    else jrn('argent', `Tu n'as plus de quoi payer ${c.nom.toLowerCase()}. Il est parti ailleurs.`);
  });
  S.vie.achats = garde;
  gensEte();
  cMajEntretien();
  if (paye && garde.length) jrn('argent', `${S.club.nom} a payé ton staff personnel cette année, comme convenu.`);
  jrn('argent', `La saison a rapporté ${sous(S.vie.gagne)}.`);
  /* Le club de tes débuts est l'endroit où les tiens se retrouvent : il rend chaque
     année l'essentiel de ce que le métier leur prend. C'est sa seule conséquence en
     cours de parcours, et elle passe par la porte qui existe déjà. */
  if (aCChantier('club')) bougerProches(5);
  if (aCChantier('clubEnfant')) bougerProches(3);
  if (aCChantier('voiture')) bougerProches(1.2);
  S.lectureDure = false;   // le livre est sorti, la saison est passée
  /* Le métier éloigne les tiens tout seul, et un entraîneur déménage plus qu'un
     joueur. C'est la même usure que côté joueur·euse, pour la même raison. */
  bougerProches(aCAchat('mental') ? -1.2 : -2.4);
  if (aCChantier('mer')) bougerProches(2.5);
}
/* TROIS FAÇONS DE PASSER L'ANNÉE, et aucune n'est gratuite — la règle des arrêts du
   30/09 vaut ici aussi. Ce sont celles du joueur·euse, dans les mots d'un coach : ce
   qu'il met de côté, ce qu'il rend aux siens, ce qu'il dépense pour tenir. */
const CPART_VIE = { tiens:.3, staff:.3, former:.22 };
const CVIE_CHOIX = [
  { id:'cote', ico:'🏦', nom:"Mettre de côté",
    sub:"Tu ne touches à rien. Le métier ne dure pas, et tu le sais.",
    dit:[{c:'foot',t:"💰 tout reste pour plus tard"},{c:'risk',t:"🏡 personne chez toi n'en profite"}] },
  { id:'tiens', ico:'🏡', nom:"Faire vivre les tiens",
    sub:"Ils ont déménagé trois fois pour toi. Cette année, c'est pour eux.",
    dit:[{c:'vie',t:"🏡 les tiens se rapprochent"},{c:'risk',t:"💰 ça part vite"}] },
  { id:'staff', ico:'🧑‍🏫', nom:"Payer ton staff de ta poche",
    sub:"Un analyste vidéo que le club ne voulait pas financer. Il reste tard avec toi.",
    dit:[{c:'foot',t:"🧠 ton jeu et ton banc montent"}, {c:'risk',t:"💰 c'est toi qui paies"}] },
  /* DEUX FAÇONS DE PLUS, parce que trois qui reviennent en boucle n'est pas un choix
     (le propriétaire, 18/10/2026). Celles-ci sortent du métier et non du compte : aller
     voir ailleurs comment on travaille, ou se servir de ce que le métier donne. */
  { id:'former', ico:'🎓', nom:"Aller voir comment on travaille ailleurs",
    sub:"Six semaines dans trois clubs étrangers, à regarder leurs séances et à poser des questions.",
    dit:[{c:'foot',t:"🧠 ton jeu"}, {c:'risk',t:"💰 tu paies le voyage"}] },
  { id:'profiter', ico:'🕶️', nom:"En profiter",
    sub:"Des plateaux, un livre d'entretiens, des gens qui te trouvent brillant.",
    dit:[{c:'foot',t:"📣 on parle de toi, et le stade aussi"}, {c:'risk',t:"✊ le vestiaire trouve que tu parles beaucoup"}] },
];
/* CE QUI SURVIT AU PARCOURS. Quatre chantiers, dans les mots d'un entraîneur : un
   joueur laisse une école de foot, un entraîneur laisse **une méthode** et **un centre**.
   Un prix fixe par chose, le même que pour le joueur·euse quand c'est la même (31/12/2026). */
const CCHANTIERS = [
  { id:'maison', ico:'🏠', nom:"La maison des tiens",
    sub:"Celle où tu as grandi, rachetée et refaite. Ta mère n'a rien dit, elle a pleuré.",
    prix:0.25, trace:"Tu as sorti les tiens de là où tu es né.",
    dit:[{c:'vie',t:"🏡 les tiens, pour toujours"},{c:'risk',t:"💰 un gros chèque"}] },
  { id:'methode', ico:'📓', nom:"Écrire ta méthode",
    sub:"Deux cents pages de séances, de principes et de ce que tu as compris trop tard.",
    prix:0.02, trace:"D'autres entraînent encore avec ce que tu as écrit.",
    dit:[{c:'foot',t:"📰 on te lit, et on te cite"},{c:'risk',t:"🎯 tu as la tête ailleurs cette saison"}] },
  { id:'centre', ico:'⚽', nom:"Un centre à ton nom",
    sub:"Deux terrains, des éducateurs payés, et des gamins qui viennent de ton quartier.",
    prix:2.5, trace:"Des centaines de gamins ont appris à jouer là où tu as appris.",
    dit:[{c:'foot',t:"📣 ton nom, partout"}, {c:'risk',t:"💰 le plus cher de tous"}] },
  { id:'club', ico:'🏟️', nom:"Racheter le club de tes débuts",
    sub:"Quatrième division, deux cents personnes le dimanche, et ton nom sur la buvette.",
    prix:0.8, trace:"Le club où tu as appris existe encore, et c'est grâce à toi.",
    dit:[{c:'vie',t:"🏡 les tiens y sont tous les dimanches"},{c:'risk',t:"💰 cher"}] },
  { id:'voiture', ico:'🚗', nom:"La voiture dont tu rêvais à seize ans",
    sub:"Tu avais sa photo au-dessus du lit. Tu la conduis toi-même, le dimanche, pour rentrer.",
    prix:0.06, trace:"Elle ne roule presque plus, et tu ne la vendras jamais.",
    dit:[{c:'vie',t:"🏡 tu rentres chez toi plus souvent"},{c:'risk',t:"💰 l'achat d'une vie"}] },
  { id:'mer', ico:'🏖️', nom:"La maison au bord de la mer",
    sub:"Celle où vous passerez tous les mois de juin, même quand le téléphone sonnera.",
    prix:0.4, trace:"Tes petits-enfants y passent encore leurs étés.",
    dit:[{c:'vie',t:"🏡 les tiens se rapprochent chaque été"},{c:'risk',t:"💰 un bel effort"}] },
  { id:'fondation', ico:'🤲', nom:"Une fondation à ton nom",
    sub:"Des terrains dans les quartiers, des bourses pour les gamins, et un gala par an.",
    prix:0.6, trace:"Ta fondation finance encore des terrains là où personne n'en construit.",
    dit:[{c:'foot',t:"📣 le stade et la presse"}, {c:'risk',t:"💰 cher"}] },
  { id:'clubEnfant', ico:'🧒', nom:"Le club de ton enfant",
    sub:"Des maillots neufs, un minibus, un vrai terrain. Les autres parents ne savent pas que c'est toi.",
    prix:0.1, trace:"Le club où ton enfant a joué porte encore les maillots que tu as payés.",
    dit:[{c:'vie',t:"🏡 tu es au bord du terrain le samedi matin"},{c:'risk',t:"💰 un bel effort"}] },
  { id:'commerce', ico:'🏪', nom:"Monter une affaire",
    sub:"Un restaurant près du stade. Ton beau-frère dit que c'est béton.",
    prix:0.5, trace:"Ton affaire tournait encore quand tu as raccroché.",
    dit:[{c:'foot',t:"💰 ça rapporte chaque année"},{c:'risk',t:"🎲 un jour, peut-être, ça coulera"}] },
];

/* ========== LA BOUTIQUE DU COACH ==========
   « Dans l'aspect entraîneur, il n'y avait rien du tout. Il n'y avait pas de boutique,
   donc impossible de dépenser les sous que j'avais. Donc la trêve intersaison ne
   servait pas à grand-chose : il n'y avait que les trois options qui revenaient en
   boucle » (le propriétaire, 18/10/2026). Mesuré sur douze parcours entiers : le compte
   finit à **267 M€ de médiane** et il n'y avait **que quatre chantiers** à acheter, une
   fois par an. L'argent d'un entraîneur ne touchait donc rien.
   Même forme que côté joueur·euse, et la même règle : chaque ligne branche une
   mécanique **qui existe déjà** en mode entraîneur·euse, et rien ne s'achète sans se
   payer. Les petites choses valent six mois de championnat ; le staff se garde toute la
   carrière mais se paie chaque année ; les chantiers ne coûtent rien
   après, et c'est ce qui les distingue. */
const CPETITES = [
  { id:'familles', ico:'🏡', nom:"Faire venir les familles aux déplacements",
    sub:"Le car des femmes et des gamins derrière le bus de l'équipe. Ça change un vestiaire.",
    prix:0.01, quoi:"les trois ententes montent plus vite",
    dit:[{c:'foot',t:"✊ les lignes"},{c:'risk',t:"⏳ six mois"}] },
  { id:'diner', ico:'🍷', nom:"Un dîner par mois avec le président",
    sub:"Le meilleur restaurant de la ville, à tes frais. Il parle, tu écoutes.",
    prix:0.006, quoi:"le président et la direction t'écoutent",
    dit:[{c:'foot',t:"🏛️ la confiance, tout de suite"},{c:'risk',t:"⏳ six mois"}] },
  { id:'cars', ico:'🚌', nom:"Payer les cars des supporters",
    sub:"Six mois de déplacements. Ils le savent, et ils chantent ton nom.",
    prix:0.01, quoi:"le stade est avec toi",
    dit:[{c:'foot',t:"📣 le stade, tout de suite"},{c:'risk',t:"⏳ six mois"}] },
  { id:'langue', ico:'🗣️', nom:"Des cours de langue, intensifs",
    sub:"Deux heures par jour, avec une professeure qui ne parle pas la tienne.",
    prix:0.006, quoi:"le groupe se rapproche plus vite (à l'étranger seulement)",
    dit:[{c:'foot',t:"✊ les lignes"}, {c:'risk',t:"🌍 ne sert qu'à l'étranger"}] },
  /* CE QUI EST POUR TOI, PAS POUR L'ÉQUIPE (le propriétaire, 21/12/2026 : « l'avion
     pour les joueurs, c'est pas à moi de le payer. Les images de l'adversaire, pareil.
     Et pareil pour le chef au centre… il faut que ce soit des trucs un peu plus
     personnels »). L'avion, les images, le chef et l'éducateur de plus sont des
     dépenses du club : l'analyste et le préparateur sont déjà dans l'enveloppe staff,
     et l'adjoint fait monter le gamin. Ils quittent ta poche. Ce qui les remplace est
     à toi : les tiens, ton carnet d'adresses, ta façon d'entraîner. */
  { id:'appart', ico:'🏠', nom:"Un appartement pour les tiens, à côté du club",
    sub:"Ils vivaient à trois heures de route. Pendant six mois, ils sont à dix minutes.",
    prix:0.015, quoi:"les tiens se rapprochent à chaque journée",
    dit:[{c:'vie',t:"🏡 les tiens, chaque semaine"},{c:'risk',t:"⏳ six mois"}] },
  { id:'agents', ico:'🍽️', nom:"Une table pour les agents, le dimanche soir",
    sub:"Le même restaurant, la même table. Ils viennent te voir, et ils parlent de joueurs.",
    prix:0.008, quoi:"ton réseau grandit : plus de dossiers au mercato, plus d'appels en juin",
    dit:[{c:'foot',t:"📇 ton réseau"},{c:'risk',t:"⏳ six mois"}] },
  { id:'seminaires', ico:'🎓', nom:"Des séminaires d'entraîneurs, un lundi sur deux",
    sub:"Une salle, un tableau, des collègues que tu ne connais pas et qui ne pensent pas comme toi.",
    prix:0.01, quoi:"ton jeu progresse, même sans séance vidéo",
    dit:[{c:'foot',t:"📋 ton jeu"},{c:'risk',t:"⏳ six mois"}] },
];
/* LE STAFF TECHNIQUE EST PAYÉ PAR LE CLUB (le propriétaire, 19/12/2026), ET AUCUN CLUB
   N'EN MANQUE (28/12/2026 : « chaque club devrait avoir au moins un staff complet…
   plutôt que de ne pas en avoir, c'est de pas avoir la même qualité… plutôt que d'en
   mettre 3, peut-être monter à 5 niveaux, et comme ça tu peux avoir de tous les prix »).
   Les postes sont donc toujours occupés, et l'enveloppe du club décide de la
   qualité : on choisit qui monter, jamais qui ne pas avoir. Les niveaux 3, 4 et 5 sont
   les trois niveaux d'avant, au même prix et avec le même effet ; les niveaux 1 et 2
   sont ce qu'un petit club peut payer. `quoi` dit ce que chaque niveau change. */
const C_STAFF = [
  { id:'adjoint', ico:'🧢', sal:0.25, role:"ton équipe et le match",
    niv:["Un éducateur du club", "Un adjoint à mi-temps", "Un adjoint de confiance", "Un adjoint qui pourrait diriger", "Un adjoint que tout le monde s'arrache"],
    quoi:["il se trompe souvent", "juste une fois sur deux", "il dit pourquoi, et tes choix en match passent mieux",
      "souvent juste, et tes choix en match passent bien mieux", "juste huit fois sur dix, et il voit le match avec toi"] },
  { id:'analyste', ico:'🎥', sal:0.2, role:"l'adversaire",
    niv:["Un stagiaire et une caméra", "Un analyste à mi-temps", "Un analyste vidéo", "Une cellule vidéo à deux", "Une cellule vidéo et données"],
    quoi:["il devine, et il hésite souvent", "un peu mieux que le hasard", "quand il tranche, juste six fois sur dix",
      "il hésite moins, et tombe juste plus souvent", "quand il tranche, juste sept fois sur dix"] },
  { id:'prepaPhys', ico:'💪', sal:0.3, role:"les jambes",
    niv:["Un prof de sport du coin", "Un préparateur à mi-temps", "Un préparateur physique", "Un préparateur et son équipe", "Une cellule de performance"],
    quoi:["il compte les tours de terrain", "le groupe récupère un peu mieux", "le groupe récupère vite",
      "le groupe récupère très vite", "les matchs s'enchaînent sans vider les jambes"] },
  { id:'kine', ico:'🩹', sal:0.2, role:"les blessures",
    niv:["Un kiné à la demande", "Un kiné à mi-temps", "Un kiné du sport", "Deux kinés et un médecin", "Un centre médical"],
    quoi:["les bobos traînent", "il soigne ce qu'il peut", "moins de blessés, et il voit venir ceux qui vont casser",
      "un quart de blessés en moins, de retour plus tôt", "presque moitié moins de blessés, vite revenus"] },
  { id:'recruteur', ico:'🔍', sal:0.2, role:"le mercato",
    niv:["Un bénévole et son carnet", "Un recruteur à mi-temps", "Un recruteur", "Une cellule de recrutement", "Un réseau de recruteurs jusqu'à l'étranger"],
    quoi:["les joueurs du coin", "quelques dossiers de plus", "nettement plus de dossiers",
      "beaucoup de dossiers, et de plus gros clubs vendent", "le mercato passe par son téléphone"] },
];
const C_STAFF_IDS = C_STAFF.map(c => c.id);
/* Le prix d'un niveau, en parts du salaire de référence (celui du niveau 3). */
const C_STAFF_SAL = [.12, .45, 1, 1.8, 2.8], C_STAFF_MAX = 5;
/* Ce que le club dépense de lui-même avant que tu choisisses : il reste toujours de quoi
   faire monter quelqu'un. */
const C_STAFF_MAISON = .6;
function cSalStaff(id, n){
  const c = C_STAFF.find(x => x.id === id); if (!c) return 0;
  return Math.round(c.sal * C_STAFF_SAL[(n || cNivStaff(id) || 1) - 1] * 100) / 100;
}
const cSommeStaff = niv => Math.round(C_STAFF_IDS.reduce((a, id) => a + cSalStaff(id, niv[id] || 1), 0) * 100) / 100;
/* LE STAFF QU'UN CLUB A DÉJÀ : tout le monde en poste, puis l'argent monte les plus bas
   d'abord, avec un poste que ce club soigne mieux que les autres (tiré de son nom, donc
   toujours le même). */
function cStaffMaison(niv){
  const n = {}; C_STAFF_IDS.forEach(id => n[id] = (niv || {})[id] || 1);
  let h = 0; for (const x of (S.club && S.club.nom) || '') h = (h * 31 + x.charCodeAt(0)) >>> 0;
  const fort = C_STAFF_IDS[h % C_STAFF_IDS.length], cap = cEnveloppeStaff() * C_STAFF_MAISON;
  for (;;){
    const id = C_STAFF_IDS.filter(x => n[x] < C_STAFF_MAX)
      .sort((a, b) => (n[a] - (a === fort ? 1.5 : 0)) - (n[b] - (b === fort ? 1.5 : 0)))
      .find(x => cSommeStaff({ ...n, [x]: n[x] + 1 }) <= cap + 1e-9);
    if (!id) return n;
    n[id]++;
  }
}
/* Tous les postes, toujours. Une sauvegarde d'avant avait des postes vides et trois
   niveaux : ses niveaux deviennent 3, 4 et 5 (même prix, même effet), et ses postes vides
   reçoivent ce que le club a sous la main. Encore avant, ce staff était payé de sa poche. */
function cStaff(){
  if (S.cstaffV !== 5){
    const v = S.vie || {}, la = S.cstaff || (v.achats || []).filter(id => C_STAFF_IDS.includes(id));
    if (v.achats) v.achats = v.achats.filter(id => !C_STAFF_IDS.includes(id));
    const niv = {}; la.forEach(id => niv[id] = clamp((S.cstaffNiv || {})[id] || 1, 1, 3) + 2);
    S.cstaffV = 5; delete S.cstaff;
    S.cstaffNiv = cStaffMaison(niv);
    if (S.club) S.staffClub = S.staffClub || S.club.nom;
  }
  /* Le kiné (29/12/2026) : une partie d'avant en a un aussi, au mieux de ce que l'enveloppe
     peut payer, sans passer devant les autres. */
  if (S.cstaffNiv && S.cstaffNiv.kine == null && S.club){
    const n = S.cstaffNiv, autres = C_STAFF_IDS.filter(x => x !== 'kine').map(x => n[x] || 1).sort((a, b) => a - b);
    n.kine = 1;
    while (n.kine < autres[1] && cSommeStaff({ ...n, kine: n.kine + 1 }) <= cEnveloppeStaff() + 1e-9) n.kine++;
  }
  return C_STAFF_IDS;
}
function cNivStaff(id){
  if (!S || S.mode !== 'coach' || !cStaff().includes(id)) return 0;
  return clamp((S.cstaffNiv || {})[id] || 1, 1, C_STAFF_MAX);
}
function cPoserNivStaff(id, n){ S.cstaffNiv = { ...(S.cstaffNiv || {}), [id]: clamp(n, 1, C_STAFF_MAX) }; }
function cStaffVal(id, vals, sans){ const n = nivActif(id); return n ? vals[n - 1] : sans; }
function cNomStaff(c, n){ return c.niv[(n || cNivStaff(c.id) || 1) - 1]; }
function cQuoiStaff(c, n){ return c.quoi[(n || cNivStaff(c.id) || 1) - 1]; }
const cEtoiles = n => '★'.repeat(n) + '☆'.repeat(C_STAFF_MAX - n);
/* L'ENVELOPPE DU STAFF VIT DES RÉSULTATS, COMME LA MASSE SALARIALE (le propriétaire,
   24/12/2026 : « j'ai fait une bonne saison, mais niveau staff, j'ai pas pu l'augmenter
   comme ça devrait être… on peut incorporer la masse salariale du staff dans une partie
   de la masse salariale de l'équipe, comme ça il augmente de manière cohérente »). Elle
   ne lisait que la force du club, qui ne bouge presque pas d'un été à l'autre. Elle
   suit maintenant ce que la saison rapporte (`staffF`, posé au bilan par
   `cResultatsSaison()` à partir de la masse et du budget), et la clause qu'on peut
   négocier dans son contrat (`S.staffClause`, +30 % tant qu'on reste au club).
   Une proportion fixe de la masse n'était pas possible : la masse est en monnaie
   d'époque et à paliers (les salaires minimums), le staff non — mesuré, la même part
   donnait de 5 % à 86 % de ce que le club paie aujourd'hui. */
const C_STAFF_CLAUSE = 1.3;
/* Au-dessus de 60, l'enveloppe grandit plus vite : c'est là qu'un club peut payer un staff
   de renom. Elle couvre toujours au moins les quatre postes au premier niveau. */
const C_ENV_CINQ = 1.21;   // la cinquième paie s'ajoute, elle ne se prend pas sur les quatre autres
function cBaseStaff(force, div){
  return clamp(.2 + (force - 42) * .035 + Math.max(0, force - 60) * .03, .2, 2) * (div > 1 ? .75 : 1) * C_ENV_CINQ;
}
const cPlafStaff = v => Math.max(cSommeStaff({}), Math.min(3.9, v));
function cEnveloppeStaff(){
  const base = cBaseStaff((S.club && S.club.force) || 50, S.division || 1);
  return Math.round((cPlafStaff(base * cStaffF() * cStaffClauseF()) + (S.envBonus || 0)) * 100) / 100;
}
/* Ce qu'une enveloppe veut dire : le niveau que les quatre peuvent avoir en même temps. */
function cMotEnvStaff(v){
  let n = 1; while (n < C_STAFF_MAX && C_STAFF_IDS.reduce((a, id) => a + cSalStaff(id, n + 1), 0) <= v + 1e-9) n++;
  return `de quoi payer les cinq à ${cEtoiles(n)}`;
}
function cStaffF(){ return (S.finances && S.club && S.finances.club === S.club.nom && S.finances.staffF) || 1; }
function cStaffClauseF(){ return S.staffClause && S.club && S.staffClause === S.club.nom ? C_STAFF_CLAUSE : 1; }
/* Ce que l'arrêt `enveloppe` peut proposer : quelqu'un de plus fort à un poste, que
   l'enveloppe ne couvre pas et que ton salaire peut payer. Il a un nom, et celui dont il
   prend la place aussi. */
function cStaffHorsEnveloppe(){
  const libre = cEnveloppeStaff() - cMasseStaff();
  const l = C_STAFF_IDS.filter(id => { const n = cNivStaff(id); if (n >= C_STAFF_MAX) return false;
    const d = cSalStaff(id, n + 1) - cSalStaff(id, n);
    return d > libre + 1e-9 && (S.salaire || 0) >= d * 2.5; });
  if (!l.length) return null;
  const id = pick(l), n = cNivStaff(id), q = gNouveau(58);
  return { id, niv: n + 1, prix: Math.round((cSalStaff(id, n + 1) - cSalStaff(id, n)) * 100) / 100,
    prenom: q.prenom, nom: q.nom, vieux: pers(id).nom, vieuxP: pers(id).prenom };
}
/* Une sauvegarde arrêtée sur cet écran avant les cinq niveaux ne nommait que le poste. */
function cHorsCible(c){
  if (c && c.niv) return c;
  const id = (c && c.id) || 'adjoint', n = cNivStaff(id), niv = Math.min(C_STAFF_MAX, n + 1);
  return { id, niv, prix: Math.round((cSalStaff(id, niv) - cSalStaff(id, n)) * 100) / 100,
    prenom:"Marc", nom:"Marc Delorme", vieux: pers(id).nom, vieuxP: pers(id).prenom };
}
/* Ce que l'arrêt `achat` peut proposer : quelqu'un pour toi, à ta portée. */
function cAchatPropose(){
  const l = CBOUTIQUE.filter(c => !aCAchat(c.id) && cCoutGens(c) <= (S.argent || 0));
  return l.length ? { id: pick(l).id } : null;
}
function cMasseStaff(){ cStaff(); return cSommeStaff(S.cstaffNiv || {}); }
/* MONTER D'UN CRAN, OU CHERCHER QUELQU'UN D'AUTRE. Celui qui est là grandit d'un cran par
   été et il t'en sait gré ; pour aller plus vite, il faut prendre quelqu'un d'autre, et
   c'est lui qui le paie. */
const cAGrandi = id => (S.staffCran || {})[id] === S.annee;
function cPeutStaff(id, k){ const n = cNivStaff(id);
  return k < n || cMasseStaff() - cSalStaff(id, n) + cSalStaff(id, k) <= cEnveloppeStaff() + 1e-9; }
function cMonterStaff(id){
  const c = C_STAFF.find(x => x.id === id), n = cNivStaff(id);
  if (!c || n >= C_STAFF_MAX || cAGrandi(id) || !cPeutStaff(id, n + 1)) return;
  cPoserNivStaff(id, n + 1);
  S.staffCran = { ...(S.staffCran || {}), [id]: S.annee };
  gLien(id, 8);   // il garde sa place, avec plus de moyens
  S.staffNote = `${pers(id).nom} monte d'un cran : ${cQuoiStaff(c)}.`;
  jrn('club', `${pers(id).nom}, ton ${gMeta(id).m}, monte d'un cran sur l'enveloppe du club.`);
  sauver(); rendreSurPlace();
}
function cRemplacerStaff(id, k){
  const c = C_STAFF.find(x => x.id === id), n = cNivStaff(id);
  if (!c || k === n || k < 1 || k > C_STAFF_MAX || !cPeutStaff(id, k)) return;
  const p = pers(id), ans = gAns(p);
  gArchiver(id, false, "non reconduit"); gAutres(id, -5);
  cPoserNivStaff(id, k);
  S.staffCran = { ...(S.staffCran || {}), [id]: S.annee };
  const q = S.gens[id] = gNouveau(55);
  S.staffNote = `${q.nom} commence lundi : ${minuscule(cNomStaff(c))}. ${p.nom}, là ${ans}, a vidé son bureau, et les autres l'ont appris avant toi.`;
  jrn('club', `${q.nom} remplace ${p.nom} : ${minuscule(cNomStaff(c))}.`);
  sauver(); rendreSurPlace();
}
/* Chaque été : qui t'a suivi, qui était déjà là, et ce que l'enveloppe peut encore payer. */
function cRevoirStaff(){
  cStaff();
  const restes = [], places = [], hausses = [], n0 = {};
  /* CHANGER DE CLUB, C'EST SAVOIR QUI TE SUIT (28/12/2026) : ceux que tu as trop tirés
     restent là-bas, et on trouve sur place celui que le club avait déjà. Les autres ont
     au moins les moyens de la maison : on n'arrive pas au Real avec un bénévole. */
  if (S.staffClub && S.club && S.staffClub !== S.club.nom){
    const m = cStaffMaison();
    C_STAFF_IDS.forEach(id => { const p = pers(id);
      if (p.lien >= G_SUIT){ if (m[id] > cNivStaff(id)){ cPoserNivStaff(id, m[id]); hausses.push(p.nom); } return; }
      restes.push(p.nom); gArchiver(id, false, `resté à ${S.staffClub}`);
      cPoserNivStaff(id, m[id]); places.push(pers(id).nom); });
  }
  S.staffClub = S.club.nom;
  C_STAFF_IDS.forEach(id => n0[id] = cNivStaff(id));
  /* Une enveloppe qui rétrécit paie moins bien, elle ne vide pas de poste : on redescend
     d'abord ceux qu'on paie le plus cher. */
  while (cMasseStaff() > cEnveloppeStaff() + 1e-9){
    const haut = C_STAFF_IDS.filter(id => cNivStaff(id) > 1).sort((a, b) => cNivStaff(b) - cNivStaff(a) || cSalStaff(b) - cSalStaff(a))[0];
    if (!haut) break;
    cPoserNivStaff(haut, cNivStaff(haut) - 1);
  }
  const baisses = C_STAFF_IDS.filter(id => cNivStaff(id) < n0[id]).map(id => `${pers(id).nom} (${n0[id]}★ → ${cNivStaff(id)}★)`);
  S.staffNote = [
    restes.length ? `${liste(restes)} ${restes.length > 1 ? "n'ont pas voulu te suivre" : "n'a pas voulu te suivre"} ici. Sur place, tu trouves ${liste(places)}.` : '',
    hausses.length ? `${liste(hausses)} ${hausses.length > 1 ? "t'ont suivi, et ils découvrent les moyens" : "t'a suivi, et découvre les moyens"} de la maison.` : '',
    baisses.length ? `L'enveloppe du club ne paie plus autant : ${liste(baisses)} ${baisses.length > 1 ? 'travaillent' : 'travaille'} avec moins de moyens.` : '',
  ].filter(Boolean).join(' ');
  restes.forEach(n => jrn('club', `${n} ne t'a pas suivi.`));
  baisses.forEach(n => jrn('club', `${n} : l'enveloppe du staff a baissé.`));
}
/* `prix` est un salaire d'un an, comme côté joueur·euse (31/12/2026). */
const CBOUTIQUE = [
  { id:'presse', ico:'📣', nom:"Un attaché de presse",
    sub:"Il choisit ce qui sort de toi, et il place ton nom là où on cherche un entraîneur.",
    prix:0.08, quoi:"plus de clubs t'appellent en juin",
    dit:[{c:'foot',t:"📞 les propositions d'été"},{c:'risk',t:"💰 et son salaire, chaque année"}] },
  { id:'agentPro', ico:'🤝', nom:"L'agent qui compte",
    sub:"Celui dont les présidents prennent les appels. Il ne travaille pas pour rien.",
    prix:0.12, quoi:"les clubs te regardent de plus haut en juin",
    dit:[{c:'foot',t:"📈 ta cote aux offres"},{c:'risk',t:"💰 et son salaire, chaque année"}] },
  /* QUATRE DE PLUS (21/12/2026), chacun branché sur une mécanique qui existe : les
     séances, l'usure du métier sur les tiens, la presse après une défaite, le salaire
     des offres. */
  { id:'mentor', ico:'🧓', nom:"Un mentor",
    sub:"Un ancien entraîneur qui a tout gagné. Il t'appelle le dimanche soir et pose une seule question.",
    prix:0.06, quoi:"chaque match t'apprend davantage",
    dit:[{c:'foot',t:"🧠 ton métier avance plus vite"},{c:'risk',t:"💰 et ses honoraires, chaque année"}] },
  { id:'mental', ico:'🧘', nom:"Un préparateur mental pour toi",
    sub:"Une heure le jeudi. Il t'apprend à laisser le club au club en rentrant.",
    prix:0.05, quoi:"le métier use moins les tiens",
    dit:[{c:'vie',t:"🏡 les tiens s'éloignent moitié moins vite"},{c:'risk',t:"💰 et son salaire, chaque année"}] },
  { id:'communicant', ico:'🎙️', nom:"Un conseiller en communication",
    sub:"Il prépare chaque conférence avec toi, et il sait ce qu'il ne faut pas dire un soir de défaite.",
    prix:0.06, quoi:"une défaite te coûte moitié moins avec la presse",
    dit:[{c:'foot',t:"📰 la presse te pardonne plus"},{c:'risk',t:"💰 et son salaire, chaque année"}] },
  { id:'avocat', ico:'⚖️', nom:"Un avocat qui lit tes contrats",
    sub:"Il ne parle jamais de football. Il parle de clauses, et il les gagne.",
    prix:0.08, quoi:"chaque offre te paie un dixième de plus",
    dit:[{c:'foot',t:"💼 le salaire des offres"},{c:'risk',t:"💰 et ses honoraires, chaque année"}] },
];
function aCPetite(id){ return !!(S.vie && (S.vie.petites || []).includes(id)); }
function aCAchat(id){ return !!(S.vie && (S.vie.achats || []).includes(id)); }
function aCChantier(id){ return !!(S.vie && (S.vie.chantiers || []).some(x => x.id === id && !x.coule)); }
function cCout(c){
  return prixFixe(c);
}
/* La suite d'un achat s'affiche là où on l'a acheté — la trêve ou l'écran de la vie. */
function cDireAchat(txt){
  if (S.ecran === 'ctreve' && S.ctreve) S.ctreve.suiteAchat = txt;
  else if (S.vie) S.vie.suiteAchat = txt;
}
function cAcheterPetite(id){
  const c = CPETITES.find(x => x.id === id); if (!c || aCPetite(id)) return;
  const q = cCout(c); if (q > (S.argent || 0)) return;
  S.argent = Math.round((S.argent - q) * 1000) / 1000;
  poserPetite(id);
  /* Ces deux-là agissent tout de suite ; les autres au fil de la saison. */
  if (id === 'diner'){ S.liens.president = clamp(S.liens.president + cGainPresident(6));
    S.liens.direction = clamp(S.liens.direction + 4); }
  if (id === 'cars') S.liens.supporters = clamp(S.liens.supporters + 8);
  cDireAchat(`${c.nom} : ${sous(q)}. Pendant six mois de championnat, ${c.quoi} — et pas une journée de plus.`);
  jrn('vie', `${c.nom} — ${sous(q)}.`);
  sauver(); rendreSurPlace();
}
/* Quelqu'un pour toi se paie à l'année : en cours de saison, on ne doit que ce qui reste. */
function cCoutGens(c){ return Math.round(c.prix * resteAnnee() * 1000) / 1000; }
function cMajEntretien(){
  S.vie.entretien = clubPaieStaff() ? 0 : Math.round((S.vie.achats || []).reduce((a, id) => a + ((CBOUTIQUE.find(x => x.id === id) || {}).prix || 0), 0) * 1000) / 1000;
}
/* Acheter sans rendre l'écran : c'est la porte de l'arrêt `achat`. */
function cAcheterSans(id){
  const c = CBOUTIQUE.find(x => x.id === id); if (!c || aCAchat(id)) return '';
  const q = cCoutGens(c); if (q > (S.argent || 0)) return '';
  S.argent = Math.round((S.argent - q) * 1000) / 1000;
  S.vie.achats = (S.vie.achats || []).concat(id);
  cMajEntretien();
  jrn('vie', `${c.nom} — ${sous(c.prix)} par an.`);
  return `${c.nom} : ${sous(c.prix)} par an, dont ${sous(q)} payés aujourd'hui. Désormais, ${c.quoi}.`;
}
function cAcheter(id){
  const t = cAcheterSans(id); if (!t) return;
  cDireAchat(t);
  sauver(); rendreSurPlace();
}
function cChantiersDispos(){
  const faits = (S.vie.chantiers || []).map(x => x.id);
  return CCHANTIERS.filter(c => !faits.includes(c.id) && coutChantier(c) <= (S.argent || 0));
}
function cChoisirVie(id){
  const ch = CCHANTIERS.find(c => c.id === id);
  let suite = '';
  if (ch){
    const q = coutChantier(ch);
    S.argent = Math.round(((S.argent || 0) - q) * 1000) / 1000;
    S.vie.chantiers = [...(S.vie.chantiers || []), { id:ch.id, nom:ch.nom, trace:ch.trace,
      annee:S.annee, rend: ch.id === 'commerce' ? Math.round(q * .14 * 1000) / 1000 : 0 }];
    if (ch.id === 'maison'){ bougerProches(22); suite = `${sous(q)}. Ta mère n'a rien dit.`; }
    else if (ch.id === 'methode'){ S.liens.presse = clamp(S.liens.presse + 12); S.lectureDure = true;
      suite = `${sous(q)}. On te lira — et cette saison, tu auras la tête ailleurs.`; }
    else if (ch.id === 'centre'){ S.liens.supporters = clamp(S.liens.supporters + 20); bougerProches(12);
      suite = `${sous(q)}. Les premiers gamins arrivent en septembre.`; }
    else if (ch.id === 'club'){ bougerProches(14);
      suite = `${sous(q)}. Les tiens y seront tous les dimanches, et toi dès que tu pourras.`; }
    else if (ch.id === 'voiture'){ bougerProches(4);
      suite = `${sous(q)}. Tu l'as conduite toi-même jusque chez tes parents.`; }
    else if (ch.id === 'mer'){ bougerProches(6);
      suite = `${sous(q)}. Les clés sont sous le pot de fleurs. Les tiens y sont déjà.`; }
    else if (ch.id === 'fondation'){ S.liens.supporters = clamp(S.liens.supporters + 12);
      S.liens.presse = clamp(S.liens.presse + 8); bougerProches(5);
      suite = `${sous(q)}. Le premier terrain ouvre au printemps, dans le quartier où tu as grandi.`; }
    else if (ch.id === 'clubEnfant'){ bougerProches(8);
      suite = `${sous(q)}. Samedi matin, au bord du terrain, avec les autres parents.`; }
    else { suite = `${sous(q)}. On verra bien.`; }
    jrn('vie', `${ch.nom}.`);
    /* Un chantier s'achète aussi depuis la boutique de la trêve : c'est là qu'il faut
       alors dire ce qu'il a produit. `S.vie.suite` n'est lu qu'en juin. */
    if (S.ecran === 'ctreve') cDireAchat(suite);
  } else {
    const c = CVIE_CHOIX.find(x => x.id === id) || CVIE_CHOIX[0];
    /* LA MÊME OPTION DEUX ÉTÉS DE SUITE REND MOINS. C'est l'usure posée le 13/10 sur
       les arrêts, appliquée ici parce que c'est exactement le reproche : cinq options
       qui reviennent chaque juin finiraient par n'en être qu'une si la première gardait
       toujours le même prix. Seuls les gains s'usent, jamais les coûts. */
    const cle = `vie/${c.id}`;
    const la = cLasse(cle);
    /* Le même prix que le joueur·euse : il suit ton salaire et ne prend jamais plus de
       quatre dixièmes du compte (`prixVie`, 22/12/2026). */
    if (c.id === 'tiens'){
      const { q, f } = prixVie(CPART_VIE.tiens, S.salaire);
      S.argent = Math.round(((S.argent || 0) - q) * 1000) / 1000;
      bougerProches(14 * la * f);
      suite = `${sous(q)} pour eux. Ils ne t'ont rien demandé.`;
    } else if (c.id === 'staff'){
      const { q, f } = prixVie(CPART_VIE.staff, S.salaire);
      S.argent = Math.round(((S.argent || 0) - q) * 1000) / 1000;
      cBougerAxe('jeu', 1.1 * la * f); cBougerAxe('banc', 1.1 * la * f); bougerProches(-5);
      suite = `${sous(q)} de ta poche. Il sera là tous les matins avant toi.`;
    } else if (c.id === 'former'){
      const { q, f } = prixVie(CPART_VIE.former, S.salaire);
      S.argent = Math.round(((S.argent || 0) - q) * 1000) / 1000;
      cBougerAxe('jeu', 1.5 * la * f); cBougerAxe('reseau', 1.2 * la * f); bougerProches(-8);
      suite = `${sous(q)} de billets d'avion. Tu rentres avec un carnet plein et six semaines de moins chez toi.`;
    } else if (c.id === 'profiter'){
      S.liens.presse = clamp(S.liens.presse + 11 * la);
      S.liens.supporters = clamp(S.liens.supporters + 7 * la);
      cBougerVestiaire(-2); bougerProches(-7);
      suite = `Un été à parler de football à des gens qui n'en jouent pas. On te connaît mieux, et le vestiaire aussi.`;
    } else suite = `Rien dépensé. Le compte monte.`;
    cNoterOption(cle);
    jrn('vie', `${c.nom}.`);
  }
  S.vie.fait = { id, nom: (ch || CVIE_CHOIX.find(x => x.id === id) || {}).nom || '' };
  S.vie.suite = suite;
  sauver(); if (ch) rendreSurPlace(); else rendre();
}
function cFinirVie(){
  S.vie.fait = null; S.vie.suite = ''; S.vie.suiteAchat = '';
  if (!S.prepaFaite) return cOuvrirPrepa();
  cVersSemaine();
}
function cOuvrirEte(){
  /* L'ordre est celui du mode joueur·euse, et pour la même raison : on note les
     rangs, les divisions s'échangent, les deux championnats vieillissent, **puis**
     les offres — donc un club t'appelle avec la force qu'il a vraiment cet été. */
  if (rgJuin()) return;   // les comptes d'abord : l'audience ramène ici (gendarme.js)
  cEncaisserLaSaison();
  /* Une saison de contrat de moins, une seule fois par été. */
  if (S.ccVu !== S.annee){ S.ccVu = S.annee; S.ccontrat = cContratReste() - 1;
    /* Ce qu'on a payé pour lui s'efface d'un cinquième chaque été. */
    (S.equipe || []).forEach(j => { if (!j.ancre) return; j.ancre = Math.round(j.ancre * .8 * 1000) / 1000;
      if (j.ancre <= cValeur(j.niv, j.age)) delete j.ancre; }); }
  S.moi.age++;
  if (S.moi.age >= C_FIN) return cFinCarriere("l'âge");
  noterRangs();
  /* Le podium de la saison qui finit : c'est lui qui dit quels clubs joueront l'Europe,
     donc ce que leurs offres peuvent te demander. Lu avant que les divisions bougent. */
  S.podiumPasse = (S.division || 1) === 1 ? classementTrie().slice(0, 3).map(x => x.nom) : [];
  cSyncEffectif();
  const prets = cRentrerPrets();   // avant tout le reste : chacun est dans son club pour l'été
  const avantEte = (S.equipe || []).map(j => ({ nom:j.nom, poste:j.poste, age:j.age, tit:cDuOnze(j) }));
  const restes = cFinirContrats(), libres = cPartirLibres(), venus = cArriveesJuin();
  if (S.credit != null) S.credit += (60 - S.credit) * .25;   // on oublie, un peu
  const div = S.division || 1, base = cSalBase(cRecettes().st);
  promotionsRelegations();
  faireVivreLigue();
  cLireEffectif(true);
  if ((S.division || 1) > div) cClauseDescente(cSalBase(cRecettes().st) / base);
  cNoterEte(avantEte, libres, venus, restes);
  S.eteClub.prets = prets;
  cGenererOffres();
  S.raccroche = 0;
  S.ecran = 'coffres'; sauver(); rendre();
}
/* CE QUE L'ÉTÉ A FAIT À TON GROUPE, AVANT LE MERCATO (le propriétaire, 19/12/2026 :
   « il y a des joueurs de mon équipe qui disparaissent, et des jeunes du centre qui
   apparaissent un peu au hasard »). `faireVivreLigue()` vieillit tous les effectifs,
   le tien compris : les fins de carrière, les contrats qui ne sont pas renouvelés, et
   le centre qui comble. Le mode joueur·euse le lisait déjà (il compare le groupe de
   mai à celui d'août) ; ici `cLireEffectif()` l'avalait sans un mot. On garde la
   différence, pour l'écran du mercato et pour le journal. */
function cNoterEte(avant, libres = {}, venus = [], restes = []){
  const ici = new Set((S.equipe || []).map(j => j.nom));
  const avantNoms = new Set(avant.map(j => j.nom));
  const partis = avant.filter(j => !ici.has(j.nom)).map(j => ({ ...j, age: j.age + 1, ...(j.nom in libres ? { libre:true, ...libres[j.nom] } : {}) }));
  const arrivees = (S.equipe || []).filter(j => !avantNoms.has(j.nom))
    .map(j => ({ nom:j.nom, poste:j.poste, age:j.age, ...(venus.find(v => v.nom === j.nom) ? { pre:true, de: venus.find(v => v.nom === j.nom).de } : {}) }));
  arrivees.forEach(a => { const j = cJoueur(a.nom); j.arr = S.annee + 1; j.tc = 0; });
  /* L'été défait et refait l'équipe aussi : un titulaire qui s'en va, celui qui avait signé pour juin. */
  partis.forEach(j => cDepart(j.poste, j.tit));
  arrivees.filter(a => a.pre).forEach(a => cArrivee(a.poste, cDuOnze(cJoueur(a.nom)) ? 'titulaire' : 'rotation', a.nom));
  restes = restes.filter(n => ici.has(n));
  S.eteClub = { club: S.club.nom, partis, arrivees, restes };
  if (restes.length) jrn('mercato', `${etListe(restes)} ${restes.length > 1 ? 'prolongent' : 'prolonge'} avec le club.`);
  partis.forEach(j => jrn('mercato', j.libre ? `${j.nom} part ${j.brut ? '' : 'libre '}${j.vers ? `à ${j.vers}` : "à l'étranger"}${j.brut ? ` pour ${sous(j.brut)}` : ''}.` : j.age >= 33
    ? `${j.nom} met fin à sa carrière, à ${j.age} ans.`
    : `${j.nom} était en fin de contrat : il part à l'étranger.`));
  arrivees.filter(j => j.pre).forEach(j => jrn('mercato', `${j.nom} arrive libre ${cDe(j.de)}, comme prévu.`));
  const centre = arrivees.filter(j => !j.pre);
  if (centre.length) jrn('mercato', `${etListe(centre.map(j => `${j.nom} (${j.age} ans)`))} ${
    centre.length > 1 ? 'montent' : 'monte'} du centre de formation.`);
}
/* QUI T'APPELLE. Une proposition à la fois, comme pour le joueur·euse : refuser la
   fait disparaître, et la suivante peut être pire ou ne pas venir. Ta cote, c'est
   ce que tu as fait (le président, la presse) plus ton réseau. */
/* CE QUE TU VAUX, HORS RÉSEAU — le réseau garde son terme à lui, puisque c'est son
   rôle annoncé à l'écran (« c'est lui qui fait qu'un club t'appelle »). */
function cNiveauCoach(){ return (cAxe('jeu') + cAxe('groupe') + cAxe('banc')) / 3; }
/* LA COTE NE VOYAIT PAS LE COACH. Mesuré, 240 saisons sur neuf carrières entières :
   les axes montent de 59 à 70 (leur plafond) entre la première saison et la dix-septième,
   et la cote ne bouge **que de 49 à 54** — onze points de métier achetaient un point de
   cote, par le seul `reseau` à .08. Donc la force du club d'arrivée stagnait à 48 de
   médiane dans un monde dont le meilleur club vaut 67, 53 % des saisons se jouaient en
   seconde division, et l'ambition « gagner » était hors de portée (0,0 titre par
   carrière). C'est la boucle fermée de ce matin prise par l'autre bout : il fallait un
   grand club pour bien paraître, et bien paraître pour avoir un grand club.
   Ton niveau entre donc dans ta cote. Le club reste la base — un banc se juge d'abord
   à ce qu'on t'a confié — mais vingt points de métier valent maintenant sept points de
   cote, ce qui ouvre la moitié haute du tableau. */
const C_COTE_NIV = .35;
function cCote(){
  return clamp(S.club.force
    + (cNiveauCoach() - 55) * C_COTE_NIV
    + (S.liens.presse - 50) * .10
    + (S.liens.president - 50) * .06
    + (cAxe('reseau') - 50) * .08
    + (S.carriere ? Math.min(6, S.carriere.titres * 2.5 + S.carriere.coupes * 1.2) : 0)
    + cSurperf()
    + (aCAchat('agentPro') ? 3 : 0), 38, 82);
}
/* CE QUE TU AS FAIT PÈSE, PAS SEULEMENT LÀ OÙ TU ES (le propriétaire, 18/10/2026 :
   « il y a peu d'offres, elles sont pas très très intéressantes, donc je sais pas, il y
   a un truc qui est mal réfléchi »). La cote partait de `S.club.force` et ne gagnait
   que **±2** selon que l'objectif était atteint : un entraîneur qui finit premier avec
   le douzième budget valait donc, aux yeux des autres clubs, exactement son club — et
   la fenêtre des offres, centrée sur la cote, lui proposait des clubs de son niveau,
   indéfiniment. On lit maintenant l'écart entre la place promise et la place tenue,
   qui est la seule chose qui distingue un bon entraîneur d'un entraîneur bien placé. */
/* ET LE TERME NE DOIT AJOUTER QUE DU HAUT. Première version : la surperformance
   **remplaçait** le ±2 de l'objectif atteint, donc un entraîneur qui tenait simplement
   sa commande passait de +2 à 0 et toute la profession perdait deux points de cote.
   Mesuré, 10 parcours par ligne : titres **5,30 ±1,32 → 3,00 ±1,41**, renvois 2,60 →
   3,50, force du dernier club 71 → 65. Je voulais faire monter celui qui dépasse, pas
   faire descendre tout le monde. Le ±2 est donc gardé tel quel et la surperformance
   s'ajoute **par le haut seulement** : tenir son objectif vaut ce que ça valait, le
   dépasser vaut davantage, le manquer ne coûte pas plus qu'avant. */
const C_COTE_SUR = .9;
function cSurperf(){
  if (!S.bilan || !S.bilan.pos) return 0;
  const o = S.bilan.objectif || S.objPromis || S.objectif || 10;
  return (S.bilan.atteint ? 2 : -2) + clamp((o - S.bilan.pos) * C_COTE_SUR, 0, 5);
}
/* OÙ UN BANC SE REPREND : le rang d'un club étranger se lit sur le vivier de son pays,
   pas sur un championnat qui n'existe pas encore — les ancres étant les mêmes, l'objectif
   annoncé en juin sera celui de la saison en août. */
function cRangEtranger(pays, force, dk){
  const pool = poolPays(pays, dk);
  const fs = pool.gros.concat(pool.petits)
    .map(x => clamp(52 + x.s * PENTE_CLUB, 44, 74)).sort((a, b) => b - a).slice(0, 18);
  return clamp(fs.filter(f => f > force).length + 1, 1, 18);
}
/* TON CLUB PEUT AVOIR DISPARU DU CHAMPIONNAT, ET C'ÉTAIT UN PLANTAGE (trouvé en
   mesurant, 05/10/2026 — défaut antérieur à ce lot). Hors de France il n'y a pas de
   division inférieure : les trois derniers **quittent l'élite** et `renouvelerElite()`
   les retire de `S.ligue.equipes`, en posant `S.clubDescendu`. Le mode joueur·euse le
   lit depuis le 02/10 (une offre garantie, `S.libre` forcé) ; le mode
   entraîneur·euse ne le lisait **nulle part**. Un coach pouvait donc « rester » dans un
   club absent du championnat, et `cFinirMatch()` plantait à la première journée sur
   `c[S.club.nom].j++` — le classement n'a pas de ligne pour un club qui n'y est plus.
   Trois conséquences ici : l'offre est **garantie**, rester est **impossible**, et si
   personne n'appelle le parcours s'arrête proprement au lieu de planter. */
function cGenererOffres(){
  const cote = cCote();
  /* Un contrat qui arrive à son terme ne se renouvelle que si le président le veut. */
  S.contratFini = !S.vire && !S.clubDescendu && cContratReste() <= 0 && S.liens.president < C_RENOUVELLE;
  const libre = !!S.vire || (S.bilan && S.liens.president < 32) || !!S.clubDescendu || S.contratFini;
  if (S.contratFini) jrn('offre', `Ton contrat à ${S.club.nom} arrive à son terme. Le président ne te le renouvelle pas.`);
  /* UN ENTRAÎNEUR AUSSI PEUT PARTIR. Les mêmes règles que pour le joueur·euse : seuls
     les clubs d'histoire appellent de l'étranger, et avant Bosman c'est rare. */
  const dkO = typeof decadeKey === 'function' ? decadeKey(S.annee) : '10';
  const rare = S.annee >= 1996 ? ETRANGER_APRES : ETRANGER_AVANT;
  const tous = toutesLesEquipes().filter(e => e.nom !== S.club.nom)
    .map(e => ({ nom:e.nom, force:e.force }))
    .concat(candidatsEtrangers(dkO).map(e => ({ ...e, rare }))).filter(e => !arEnnemi(e.nom));
  /* Un gros club n'appelle pas tous les étés : le tirage est pondéré, un club à ta
     portée appelle volontiers, un club au-dessus de toi rarement. C'est la
     correction mesurée le 27/09 côté joueur·euse, et elle vaut ici. */
  /* LA FENÊTRE SUIT LE MONDE, PAS TOI. `cCote()` est bornée à 82 quand le meilleur
     club du jeu vaut 73 : mesuré sur 289 intersaisons sous contrat, la cote médiane
     est **82**, c'est-à-dire collée à son plafond, et le centre de la fenêtre sortait
     de l'échelle du monde. C'est le défaut corrigé le 01/10 côté joueur·euse, repris
     ici par le même correctif : on se compare au sommet quand on est au-dessus de lui. */
  const sommet = Math.max(...tous.map(e => e.force));
  const propre = Math.min(cote, sommet - 1), ref = propre - arSale();   // un nom sali (ardoise.js)
  const poids = e => {
    const d = e.force - ref;
    return d <= 0 ? Math.exp(-Math.abs(d) / 7) : Math.exp(-d / 3.2);
  };
  /* COMBIEN DE CLUBS T'APPELLENT, ET ÇA DÉPEND DE DEUX JAUGES (le propriétaire,
     05/10/2026 : « ça fait trois quatre saisons, j'ai qu'une seule proposition de
     club »). C'était arithmétique : sous contrat, le nombre d'offres valait
     `1 + Bernoulli(0,45)` — donc **une seule offre 55 % des étés** quand on ne prend
     pas l'arrêt qui donne `bonusOffres`, et trois ou quatre étés de suite comme ça
     arrive une fois sur six. Mesuré sur 76 intersaisons sous contrat avec cet
     arrêt : 17 % à une seule offre, et 0 % une fois libre.
     Rien là-dedans ne dépendait de ce qu'il construit. `cAppel()` branche les deux
     jauges qui le disent déjà en mots : **la presse** — dont `cPourquoi('presse')`
     promettait « c'est elle qui fait qu'un autre club pense à toi » sans aucune
     lecture mécanique, sa première — et **le réseau**, qui ne servait qu'à la cote.
     Un coach dont on parle reçoit trois ou quatre dossiers ; un coach dont personne ne
     parle en reçoit un, et c'est alors une conséquence, pas un tirage. */
  const appel = cAppel();
  const n = clamp(1 + (libre ? 1 : 0) + (S.bonusOffres || 0)
    + (Math.random() < .5 + appel * .35 ? 1 : 0)
    + (Math.random() < .18 + appel * .3 ? 1 : 0)
    + (Math.random() < .12 + Math.max(0, cSurperf()) * .07 ? 1 : 0), 1, 5);
  const l = [];
  /* UN CRAN AU-DESSUS QUAND TU AS TENU (le propriétaire, 21/12/2026 : « ça met
     beaucoup de temps avant d'avoir des propositions de clubs internationaux ou à ce
     niveau-là »). Mesuré : un club plus fort que le tien n'appelait que 56 % des étés
     en début de parcours et 24 % ensuite, parce que la fenêtre punit tout ce qui est
     au-dessus de ta cote. Quand tu as tenu ton objectif et qu'aucune offre ne monte
     d'un cran, un club entre trois et dix points au-dessus du tien appelle en plus. */
  const promo = !!S.bilan && cSurperf() > 0 && !arDossier();
  /* L'offre que ton agent est allé chercher (voir `CIBLES_AGENT`, moteur.js) : elle passe
     en tête et s'ajoute aux autres, qui sont tirées comme avant. */
  const voulu = S.cibleAgent;
  let cib = voulu && voulu !== 'rester' ? clubCible(voulu, tous.filter(e => !e.pays), tous.filter(e => e.pays), ref) : null;
  if (cib && (S.vire && cib.nom === S.vire.club || arEnnemi(cib.nom))) cib = null;
  if (cib && voulu === 'haut' && !grandVeut(cib.force, ref)){
    noterEchecAgent(`${cib.nom} a écouté ton agent, et n'a pas donné suite.`); cib = null; }
  else if (!cib && voulu && voulu !== 'rester') noterEchecAgent(motRienTrouve(voulu));
  for (let k = cib ? -1 : 0; k < n + (promo ? 1 : 0); k++){
    let cand = k === -1 ? [cib] : tous.filter(e => !l.some(o => o.nom === e.nom));
    if (k === n){
      if (l.some(o => o.force > S.club.force + 2)) break;
      cand = cand.filter(e => e.force > S.club.force + 2 && e.force <= S.club.force + 10);
    }
    if (!cand.length) break;
    const p = cand.map(e => (k === n ? 1 : poids(e)) * (e.rare || 1)), t = p.reduce((a, b) => a + b, 0);
    let r = Math.random() * t, e = cand[0];
    for (let i = 0; i < cand.length; i++){ r -= p[i]; if (r <= 0){ e = cand[i]; break; } }
    const d2 = e.pays ? 1
      : (S.ligue.autre || []).some(x => x.nom === e.nom) ? (S.division === 1 ? 2 : 1) : S.division;
    /* L'objectif qu'on te promet découle du rang de SON effectif dans SON
       championnat, exactement comme le tien : un club t'annonce donc ce qu'il peut
       honnêtement demander, et l'écran ne pourra pas être démenti en août. */
    const div = e.pays ? null : (d2 === S.division ? S.ligue.equipes : S.ligue.autre);
    const rang = e.pays ? cRangEtranger(e.pays, e.force, dkO)
      : div.slice().sort((a, b) => b.force - a.force).findIndex(x => x.nom === e.nom) + 1;
    const nDiv = e.pays ? 18 : div.length;
    /* CE QU'UNE OFFRE PORTE, EN DEHORS DE LA FORCE DU CLUB. C'était le fond du
       reproche : le salaire d'une offre était une fonction **déterministe** de la force
       du club, donc deux offres se rangeaient toujours dans le même ordre sur les deux
       colonnes et il n'y avait jamais d'arbitrage. Mesuré : la meilleure offre payait
       **34 % de moins** que le poste en cours, médiane, et une fois au sommet aucune
       ne pouvait être meilleure sur quoi que ce soit.
       `envie` est ce que ce club-là est prêt à mettre pour t'avoir — un club en dessous
       de toi te veut davantage — et elle décide du salaire comme de ce qu'on te promet.
       C'est la règle posée pour le joueur·euse le 27/09 : « un club moyen qui te veut
       vraiment paie plus qu'un grand qui hésite ». */
    const envie = clamp(rnd(.05, 1) + (ref - e.force) * .022, 0, 1);
    /* Une promesse doit rester remarquable : au premier calibrage (`envie > .5`),
       **59 % des offres** en portaient une, mesuré sur 314 intersaisons — autant dire
       que c'était la règle et non l'exception. */
    const promesse = envie > .62 && Math.random() < envie * .7 ? pick(C_PROMESSES).id : null;
    /* TOUS SES OBJECTIFS, PAS SEULEMENT LA PLACE (le propriétaire, 22/12/2026 : « ce
       serait bien que dans les offres des autres clubs… on ait les objectifs des
       clubs »). Les mêmes règles que `cPoserObjectif()`, sur le rang de son effectif ;
       l'Europe, s'il y va : son podium de l'an dernier en France, les quatre premiers
       effectifs d'un championnat étranger (on ne simule pas leur saison). Un promu ne
       la joue pas. */
    const europe = e.pays ? rang <= 4 : (d2 === 1 && (S.podiumPasse || []).includes(e.nom));
    l.push({ ...cObjectifsOffre(rang, europe, d2), nom:e.nom, force:e.force, division:d2, rang, pays: e.pays || null,
      envie: Math.round(envie * 100) / 100, promesse, bruit: Math.round(rnd(-.35, .35) * 100) / 100,
      objectif: clamp(rang - 2 + (promesse === 'jeunes' ? 3 : 0), 1, Math.max(1, nDiv - MONTEES)),
      salaire: Math.round(cSalaireDe(e.force, d2, S.liens.presse, e.pays)
        * (C_ENVIE_SAL + envie * C_ENVIE_AMP) * (aCAchat('avocat') ? 1.1 : 1) * 1000) / 1000,
      ans: promesse === 'patience' ? 3 : ri(1, 3) });
    if (k === -1){ const o = l[l.length - 1]; o.cible = S.cibleAgent;
      /* Ton club de cœur ne peut pas te payer ce que tu vaux, et il le sait : il te
         promet du temps à la place. */
      if (o.cible === 'coeur'){ o.salaire = Math.round(o.salaire * .7 * 1000) / 1000; o.envie = 1;
        o.promesse = 'patience'; o.ans = 3; }
      /* Un club qui te laisse construire : trois ans, de la marge sur l'objectif, et une
         promesse (du temps, de l'argent ou des jeunes). La signature le fait sentir
         (`cSignerOffre`). */
      if (o.cible === 'projet'){ o.envie = Math.max(o.envie, .8); o.ans = 3; o.objectif = clamp(o.objectif + 2, 1, 15);
        if (!['budget', 'patience', 'jeunes'].includes(o.promesse)) o.promesse = pick(['budget', 'patience', 'jeunes']); }
      /* Le plus gros contrat : un club qui met le paquet pour t'avoir. */
      if (o.cible === 'contrat'){ o.salaire = Math.round(o.salaire * rnd(1.3, 1.55) * 1000) / 1000; o.envie = Math.max(o.envie, .7); }
    }
  }
  S.cibleAgent = null;
  /* TON CONTRAT ACTUEL EST UNE OFFRE COMME LES AUTRES (le propriétaire, 21/12/2026 :
     « ce serait bien qu'il y ait les informations de mon contrat avec mon club actuel
     dans les propositions de club, comme ça je peux comparer… et que celle-là aussi elle
     puisse être négociée »). Sous contrat, le premier onglet est ton club : ce qu'il te
     paie aujourd'hui, ce qu'il te propose pour rester, et la même négociation. */
  if (!libre){ const a = cOffreActuelle();
    /* Rester, mieux payé : le président peut refuser ; s'il accepte sans pouvoir monter
       le salaire, le club paie ton staff personnel et grossit l'enveloppe de ton staff. */
    if (voulu === 'rester'){
      const iss = a.mode === 'fin' ? 'fin' : issueRester(S.liens.president, S.club.force);
      if (iss === 'fin') noterEchecAgent(`Ton agent avait demandé à ${S.club.nom} de te prolonger mieux payé. Le président ne veut pas prolonger.`);
      else if (iss === 'non') noterEchecAgent(`Ton agent est allé voir le président pour un meilleur salaire. Il a refusé.`);
      else { a.cible = iss; a.mode = 'agent'; a.ans = ri(2, 3); a.envie = Math.max(a.envie, .8);
        a.salaire = Math.round(Math.max(S.salaire || 0, cSalaireRester()) * (iss === 'rester' ? rnd(1.2, 1.35) : 1) * 1000) / 1000; }
    }
    l.unshift(a); }
  else if (voulu === 'rester') noterEchecAgent(`Ton agent avait demandé à ${S.club.nom} de te garder mieux payé. Ils ne t'ont pas gardé.`);;
  arHesite(tous, l, propre, ref);
  S.offres = l; S.offreIdx = 0; S.libre = libre; S.bonusOffres = 0;
}
/* Ce que ton club met sur la table pour que tu restes : la renégociation que
   `cResterAuClub()` faisait en silence, écrite avant le clic. Son envie suit la
   confiance du président. */
function cSalaireRester(){
  /* Rester, c'est renégocier à partir de ce que tu touches, comme le joueur·euse
     (`salaireRester()`) : à mi-chemin entre ton salaire et ce que le club paierait
     aujourd'hui, jamais plus de 20 % de baisse. Recalculé de zéro, une descente
     divisait le salaire par deux (568 k€ → 283 k€, vu à l'écran le 21/12/2026). */
  const neuf = cSalaire() * clamp(1 + (S.liens.president - 50) * .006, .8, 1.25);
  const act = S.salaire || neuf;
  return Math.round(Math.max(act * .8, (act + neuf) / 2) * 1000) / 1000;
}
/* LA DURÉE DU CONTRAT (le propriétaire, 23/12/2026 : la durée du contrat du coach
   n'était pas modélisée). `S.ccontrat` compte les saisons qui restent, celle en cours
   comprise ; il perd une saison chaque été. Quatre conséquences :
   - viré avant la fin, le club te doit `C_INDEMNITE` de ton salaire par saison qui restait ;
   - partir sous contrat, c'est te faire racheter (`C_RACHAT`) — écrit à l'écran et au journal ;
   - un an avant la fin, le club prolonge (président à `C_PROLONGE` ou plus) ou ne propose rien :
     tu joues alors ta dernière année au même salaire, et l'été d'après tu es libre ;
   - à terme, il ne renouvelle que si le président est à `C_RENOUVELLE` ou plus. */
const C_INDEMNITE = .6, C_RACHAT = .8, C_PROLONGE = 45, C_RENOUVELLE = 55;
function cContratReste(){ return S.ccontrat == null ? 2 : S.ccontrat; }
/* Ce qu'un club paie pour te faire partir : ton salaire sur ce qui reste, plus `frac` de la
   saison en cours quand on part en route. */
function cRachat(frac){
  const reste = Math.max(0, cContratReste() - (frac == null ? 0 : 1)) + (frac || 0);
  return Math.round((S.salaire || 0) * reste * C_RACHAT * 1000) / 1000;
}
function cModeContrat(){
  const reste = cContratReste();
  if (reste >= 2) return 'cours';
  if (reste === 1) return S.liens.president >= C_PROLONGE ? 'prolonge' : 'fin';
  return 'nouveau';
}
function cOffreActuelle(){
  const e = (S.ligue.equipes || []).find(x => x.nom === S.club.nom) || S.club;
  const mode = cModeContrat();
  const garde = mode === 'cours' || mode === 'fin';
  return { actuel:true, nom:S.club.nom, force:e.force, division:S.division || 1, pays:null, mode,
    envie: Math.round(clamp(.45 + (S.liens.president - 50) * .012, .1, .95) * 100) / 100,
    bruit: Math.round(rnd(-.35, .35) * 100) / 100, promesse:null,
    objectif: S.objectif || cRangEffectif(),
    salaire: garde && S.salaire ? S.salaire : cSalaireRester(),
    ans: garde ? Math.max(1, cContratReste()) : ri(2, 3),
    ...cObjectifsOffre(cRangEffectif(), (S.division || 1) === 1
      && ((S.podiumPasse || []).includes(S.club.nom) || !!(S.coupe && S.coupe.gagnee)), S.division) };
}
function cObjectifsOffre(rang, europe, div){
  return { europe: !!europe, objCoupe: Math.max(1, (rang <= 2 ? 3 : rang <= 5 ? 2 : 1) - ((div || 1) > 1 ? 1 : 0)), objEuro: europe ? (rang <= 2 ? 2 : 1) : null };
}
/* Une partie arrêtée sur cet écran avant que l'onglet existe : on le pose une fois. */
function cAssurerActuelle(){
  const L = S.offres;
  if (S.libre || !L || L.some(x => x.actuel)) return;
  if (!(S.ligue.equipes || []).some(e => e.nom === S.club.nom)) return;
  L.unshift(cOffreActuelle()); S.offreIdx = (S.offreIdx || 0) + 1;
}
/* QUATRE PROMESSES, ET CHACUNE BRANCHE UNE JAUGE QUI EXISTE DÉJÀ — sinon ce serait
   une phrase de plus à l'écran, ce que la règle du projet interdit. Elles se posent à
   la signature, à la place des valeurs de départ ordinaires (président 58, direction
   50, supporters 46), donc elles valent exactement ce que ces jauges valent. */
const C_ENVIE_SAL = .82, C_ENVIE_AMP = .55;
const C_PROMESSES = [
  { id:'budget', ico:'💳', t:"Carte blanche sur le mercato",
    d:"Le directeur sportif t'attend avec une liste vide. C'est toi qui la remplis.",
    sub:"la direction t'ouvre son carnet dès le premier été" },
  { id:'patience', ico:'⏳', t:"Trois ans, et on ne te juge pas en novembre",
    d:"Le président te l'a dit devant témoins : il sait ce qu'il reprend.",
    sub:"le président part de haut, et la porte est loin" },
  { id:'jeunes', ico:'🌱', t:"Un groupe jeune à faire éclore",
    d:"Ils ne te demandent pas un classement cette année. Ils te demandent une équipe.",
    sub:"on te demande trois places de moins, le temps que ça pousse" },
  { id:'stade', ico:'📣', t:"La ville t'attend",
    d:"Il y avait du monde à l'aéroport, et ce n'était pas organisé par le club.",
    sub:"le stade est derrière toi avant le premier match" },
];
function cPromesse(id){ return C_PROMESSES.find(x => x.id === id) || null; }
function cPoserPromesse(id){
  if (id === 'budget') S.liens.direction = 68;
  else if (id === 'patience'){ S.liens.president = 72; S.douce = 0; }
  else if (id === 'stade') S.liens.supporters = 64;
  else if (id === 'jeunes') S.douce = 3;
}
/* CE QUE LE CONTRAT VAUT CONTRE CELUI QUE TU AS. Un montant seul ne se juge pas :
   c'est la comparaison qui fait la décision, et elle n'était écrite nulle part. */
function cMotSalaire(o){
  const m = S.salaire || 0;
  if (!m) return '';
  const r = o.salaire / m;
  return r >= 1.8 ? "Le double de ce que tu gagnes."
    : r >= 1.25 ? "Nettement mieux qu'ici."
    : r >= 1.06 ? "Un peu mieux qu'ici."
    : r >= .94 ? "À peu près ce que tu gagnes."
    : r >= .7 ? "Moins qu'ici." : "Beaucoup moins qu'ici.";
}
function cOffreCourante(){ return (S.offres || [])[S.offreIdx || 0] || null; }
/* Sous contrat, on feuillette sans rien perdre. */
function cVoirOffre(i){
  if (S.libre || !(S.offres || [])[i]) return;
  S.raccroche = 0; S.negoDit = null; S.offreIdx = i; sauver(); rendreSurPlace();
}
function cPasserOffre(){ S.raccroche = 0; S.negoDit = null; S.offreIdx = (S.offreIdx || 0) + 1;
  if (!cOffreCourante() && S.libre) return cFinCarriere("personne n'a rappelé");
  sauver(); rendre(); }
/* LES MOYENS D'UN CLUB QUI T'APPELLE (le propriétaire, 24/12/2026 : « sur les offres des
   clubs, ce serait bien qu'il y ait la masse salariale, le budget de transfert proposé et
   tout »). Les mêmes formules que pour ton club (`cPlafondBase()`, `cPoserPlafond()`,
   `cBudget()`, `cEnveloppeStaff()`), appliquées à sa stature et à ce que tu y trouverais
   en signant : un président à 58 (72 s'il promet la patience), une direction à 50 (68 avec
   carte blanche, +12 avec la clause), l'enveloppe du staff sans les résultats d'une saison
   que tu n'y as pas encore faite. Pour ton club, c'est ce que la saison passée a rapporté
   à la suivante. Un club étranger qu'on n'a jamais vu n'a pas encore d'effectif : sa
   masse est alors estimée (`estime`). */
function cFinancesOffre(o){
  if (!o) return null;
  if (o.actuel){
    const fin = S.finances && S.finances.club === S.club.nom ? S.finances : null;
    const nx = (fin && fin.next) || fin || { capR:1, budF:1, staffF:1 };
    const plafond = cPlafondBase() * (nx.capR || 1);
    const f = clamp(.45 + (S.liens.president - 50) * .011
      + (clamp(S.liens.direction + (o.clause === 'budget' ? 12 : 0)) - 50) * .006, .25, 1.6);
    const sBase = cBaseStaff(S.club.force || 50, S.division || 1);
    const clause = o.clause === 'staff' || cStaffClauseF() > 1 ? C_STAFF_CLAUSE : 1;
    return { masse: cMasse(), plafond, budget: plafond * .40 * (nx.budF || 1) * f,
      staff: cPlafStaff(sBase * (nx.staffF || 1) * clause) + (S.envBonus || 0), estime:false };
  }
  const pays = o.pays || paysCourant(), ailleurs = o.pays && o.pays !== paysCourant();
  const garde = ailleurs ? S.mondes && S.mondes[o.pays] : null;
  const lg = ailleurs ? garde && garde.ligue : S.ligue;
  const e = lg ? [...(lg.equipes || []), ...(lg.autre || [])].find(x => x.nom === o.nom) : null;
  /* Un pays qu'on a déjà connu garde ses deux divisions : le club qui appelle peut y être
     en bas (`autre`), et c'est là qu'on signerait. */
  const dG = (garde && garde.division) || 1;
  const div = !ailleurs ? (o.division || 1)
    : e && (lg.autre || []).includes(e) ? (dG === 1 ? 2 : 1) : (garde ? dG : 1);
  const st = e && e.ancre != null ? clamp(e.ancre + (e.rec || 0) + (e.proprio || 0), 40, 82) : o.force;
  const sb = salaireDe(st, 27, st, div, pays, true);
  const base = sb * (1 + Math.exp(-8 * C_SAL_ECART)) * C_CAP_EFFECTIF / 2;
  let masse = base * 1.05, estime = true;
  if (e && e.sq && e.sq.length){
    estime = false;
    masse = e.sq.reduce((t, j) => {
      const premier = j.c && j.a <= 22 ? C_PREMIER_CONTRAT : 1;
      const min = salaireMin(div, j.a, pays) * (premier < 1 ? .5 : 1);
      return t + Math.max(min, sb * ageSal(j.a) * premier * Math.exp(clamp(j.v - st, -25, 25) * C_SAL_ECART));
    }, 0);
  }
  const plafond = base * clamp(masse / base, 1, 1.3);
  const pres = (o.promesse === 'patience' ? 72 : 58) - (o.nego && o.nego.type === 'plus' && o.nego.issue !== 'non' ? 5 : 0);
  const dir = clamp((o.promesse === 'budget' ? 68 : 50) + (o.clause === 'budget' ? 12 : 0));
  const f = clamp(.45 + (pres - 50) * .011 + (dir - 50) * .006, .25, 1.6);
  const sBase = cBaseStaff(o.force, div);
  return { masse, plafond, budget: plafond * .40 * f,
    staff: cPlafStaff(sBase * (o.clause === 'staff' ? C_STAFF_CLAUSE : 1)), estime };
}
function cSignerOffre(){
  const o = cOffreCourante(); if (!o) return;
  if (o.actuel) return cResterAuClub();
  S.negoDit = null;
  arNoter(false);
  const clubQuitte = S.club.nom;   // lu avant la signature : c'est là qu'ils ont joué pour toi
  const passe = monPasse(o.nom);
  /* Le club étranger n'existe pas encore : on fabrique son championnat d'abord (ou on
     ressort celui qu'on avait quitté), puis on le cherche dedans. */
  if (o.pays && o.pays !== (S.pays || 'FR')){
    changerDePays(o.pays, o);
    bougerProches(-10);
    S.liens.presse = clamp(48); S.liens.direction = 50;
  }
  const club = toutesLesEquipes().find(e => e.nom === o.nom); if (!club) return;
  S.club = { nom: club.nom, force: Math.round(club.force) };
  if ((S.ligue.autre || []).some(x => x.nom === club.nom)){
    const t = S.ligue.equipes; S.ligue.equipes = S.ligue.autre; S.ligue.autre = t;
    S.division = (S.division || 1) === 1 ? 2 : 1;
  }
  /* CEUX QUI TE SUIVRONT (le propriétaire, 21/12/2026 : « des joueurs qui nous suivent de
     nos anciens clubs dans les propositions de joueurs »). En partant, on retient les huit
     meilleurs de moins de 33 ans : ils reviendront sur la table du mercato tant qu'ils
     jouent quelque part dans ton championnat. */
  const quittes = (S.equipe || []).filter(j => j.age <= 32).sort((a, b) => b.niv - a.niv).slice(0, 8)
    .map(j => ({ nom: j.nom, club: clubQuitte, an: S.annee }));
  S.anciens = [...quittes, ...(S.anciens || []).filter(a => !quittes.some(q => q.nom === a.nom))].slice(0, 24);
  S.equipe = []; cLireEffectif(true);
  S.lignes = { def:50, mil:50, att:50 }; S.ligneRef = { ...S.lignes };
  S.liens.president = 58; S.liens.direction = 50; S.liens.supporters = 46; S.liens.presse = clamp(S.liens.presse);
  S.douce = 0; S.envBonus = 0;   // ce que tu avais lâché sur ton salaire restait à l'ancien club
  if (o.promesse) cPoserPromesse(o.promesse);
  /* La clause négociée : la direction s'est engagée sur le mercato. */
  if (o.clause === 'budget') S.liens.direction = clamp(S.liens.direction + 12);
  S.staffClause = o.clause === 'staff' ? club.nom : null;
  /* Voir `signerOffre()` : avoir fait monter les enchères se paie auprès du président. */
  if (o.nego && o.nego.type === 'plus') S.liens.president = clamp(S.liens.president - 5);
  if (o.cible === 'projet'){
    S.liens.president = Math.max(S.liens.president, 66); S.liens.direction = Math.max(S.liens.direction, 64);
    jrn('offre', `${club.nom} te donne trois ans pour construire.`);
  }
  arriverChez(passe, o);
  if (o.cible === 'coeur'){
    S.liens.supporters = Math.max(S.liens.supporters, 72); S.liens.president = Math.max(S.liens.president, 66);
    bougerProches(6);
    jrn('offre', `Tu rentres à ${club.nom}. Tu y gagneras moins, et tu le savais.`);
  }
  S.saisonsClub = 0;
  const rachat = !S.libre && cContratReste() > 0 ? cRachat() : 0;
  poserSalaire(o.salaire);
  S.ccontrat = o.ans || 2; S.ccVu = S.annee;
  if (rachat) jrn('offre', `${club.nom} te rachète ${sous(rachat)} à ${clubQuitte}.`);
  S.clubDescendu = false;
  S.europeOffre = !!o.europe;
  jrn('offre', `Tu signes à ${club.nom} (${nomDivision(S.division)}), ${sous(o.salaire)} par an.`
    + (o.promesse ? ` ${cPromesse(o.promesse).t}.` : ''));
  cDemarrerSaison();
}
function cResterAuClub(){
  /* On ne reste pas dans un club qui n'est plus dans le championnat (voir
     `cGenererOffres()`). S'il n'y a plus personne à qui dire oui, le parcours
     s'arrête — c'est la fin de carrière du joueur·euse quand le téléphone ne sonne
     plus, et elle a sa phrase dans le bilan. */
  if (S.clubDescendu && !(S.ligue.equipes || []).some(e => e.nom === S.club.nom))
    return cFinCarriere("ton club a quitté l'élite, et personne n'a rappelé");
  S.negoDit = null;
  /* Rester, c'est renégocier : ce que le club lâche dépend de ce qu'il pense de toi.
     Le montant est celui de l'onglet « Ton club », négocié ou non. */
  const a = (S.offres || []).find(x => x.actuel);
  poserSalaire(a ? a.salaire : cSalaireRester());
  S.ccontrat = a ? a.ans : Math.max(1, cContratReste()); S.ccVu = S.annee;
  if (a && a.clause === 'budget') S.liens.direction = clamp(S.liens.direction + 12);
  if (a && a.clause === 'staff') S.staffClause = S.club.nom;
  if (a && a.cible === 'conditions'){ S.priseEnCharge = S.club.nom; S.staffClause = S.club.nom; if (S.vie) S.vie.entretien = 0;
    jrn('offre', `${S.club.nom} paiera ton staff personnel tant que tu restes, et met plus dans l'enveloppe du staff.`); }
  if (a && a.nego && a.nego.type === 'plus' && a.nego.issue !== 'non') S.liens.president = clamp(S.liens.president - 5);
  jrn('offre', `Tu restes à ${S.club.nom}. ${sous(S.salaire)} par an, ${S.ccontrat} saison${S.ccontrat > 1 ? 's' : ''} de contrat.`);
  cDemarrerSaison();
}
function cFinCarriere(raison){
  S.fin = { raison, annee: S.annee };
  jrn('fin', `Fin du parcours : ${raison}.`);
  S.ecran = 'ccarriere'; sauver(); rendre();
}
/* Voir `raccrocher()` côté joueur·euse : deux temps sur le même bouton. */
function cRaccrocher(){
  if (!S.raccroche){ S.raccroche = 1; sauver(); return rendreSurPlace(); }
  cFinCarriere('tu as raccroché');
}
function cDemarrerSaison(){
  S.raccroche = 0;
  /* Le marché se joue APRÈS ta signature : un club construit autour de l'entraîneur
     qu'il vient de prendre, et tu lis ce qu'il a fait. */
  const mv = mercato();
  /* ON TE PREND DES JOUEURS, ET TU TOUCHES L'INDEMNITÉ (le propriétaire, 04/10/2026 :
     « on vient me prendre 3 joueurs mais je ne vois pas la valeur dans mon budget de
     transfert »). Il avait raison et c'était un trou complet : `mercato()` déplace les
     joueurs d'un `sq` à l'autre **sans un centime**, parce qu'il a été écrit pour
     équilibrer les forces du championnat, pas pour tenir une comptabilité. Mesuré sur
     271 étés : on te prend **1,22 joueur**, pour une valeur médiane de 55 k€ — et
     **zéro crédité**. Or c'est l'inverse du football : l'indemnité d'un départ est la
     première chose qui finance le marché d'un club vendeur. Au même prix que si tu
     l'avais vendu toi-même (`cVendre`) : le club a négocié, pas toi,
     mais l'argent rentre. */
  const partis = mv.filter(x => x.de === S.club.nom);
  const brut = partis.reduce((a, x) => a + cValeur(x.niv, x.age), 0);
  cLireEffectif(true);
  S.mercatoVu = mv;
  S.annee++;
  const e = monClub();
  S.club = { nom: S.club.nom, force: e ? e.force : S.club.force };
  /* Les demandes se tirent sur l'année qui commence : le prix du marché d'un joueur
     dépend de l'année, et une demande tirée la veille pouvait tomber sous lui. Et le mois
     compte aussi : tant que la journée restait à 34, un contrat qui finit était estimé au
     tarif de janvier (`cFacteurContrat()`), donc l'offre passait sous ce qu'on obtenait en le
     vendant soi-même (le propriétaire, 01/01/2027). */
  S.journee = 0;
  cOuvrirContrats();
  S.demandes = mgrDemandes(debutDemande(cTirerDemandes()));
  S.venduPart = cPartVente();
  const juin = cSoldeJuin();
  S.venduAuto = Math.round((brut + juin) * S.venduPart * 1000) / 1000;
  S.venduBrut = Math.round((brut + juin) * 1000) / 1000;
  if (brut) jrn('mercato', partis.length === 1
    ? `Un départ que tu n'as pas décidé : ${sous(S.venduAuto)} pour le mercato.`
    : `${partis.length} départs que tu n'as pas décidés : ${sous(S.venduAuto)} pour le mercato.`);
  /* LES CHANTIERS PASSENT L'ÉTÉ, un peu entamés : c'est ce qui les distingue d'une
     préparation, qui ne vaut que pour un samedi. Changer de club les efface (`cCh()`). */
  const chAvant = S.grp && S.grp.ch, chClub = S.grp && S.grp.chClub, chJ = S.grp && S.grp.chJeune;
  S.grp = { fr: 100, plan: 0, athle: 0 };
  if (chAvant){ S.grp.ch = {}; for (const k in chAvant) S.grp.ch[k] = chAvant[k] * (k === 'cohesion' ? C_COH_ETE : C_CH_ETE); S.grp.chClub = chClub; S.grp.chJeune = chJ; }
  S.journee = 0; S.arrets = 0; S.semaine = null; S.seance = null; S.match = null;
  S.dernier = null; S.annexe = null; S.eqJour = null; S.vire = null;
  S.serie = []; S.vuArrets = {}; S.vuMom = {}; S.recentArrets = []; S.recentMoments = []; S.hiverFait = false;
  S.prepaFaite = false; S.prepa = null; S.prepaSuite = '';
  S.treveFaite = false; S.ctreve = null; S.avance = 0; S.bonusDossiers = 0;
  S.paroles = []; S.essai = null;
  S.gensMot = []; S.avis = null;
  finSaisonPetites();
  S.stats = { j:0, v:0, n:0, d:0, bp:0, bc:0, decisions:0 };
  S.moi.an0 = { ...S.moi.base };
  /* LE MÉTIER S'APPREND, DONC LE PLAFOND MONTE (le propriétaire, 13/10/2026 : à
     cinquante-trois ans et treize saisons, ses quatre axes étaient collés à leur
     plafond — jeu 74,6/78, réseau 77/77 — et l'acquis récent à zéro, donc choisir sa
     semaine ne coûtait plus que des jambes et ne construisait plus rien). Le plafond
     d'un **joueur** est son potentiel et ne monte jamais, c'est sa règle du 27/09 ; un
     entraîneur n'est pas un joueur — il apprend, et une saison de plus élargit ce
     qu'il peut devenir. Lentement et borné : treize saisons valent huit points. */
  CAXES.forEach(a => S.moi.plafond[a] = Math.min(C_PLAFOND_VIEUX, S.moi.plafond[a] + C_EXP_PLAFOND));
  const podium = S.bilan && S.bilan.pos <= 3 && S.bilan.division === 1;
  const coupe = S.coupe && S.coupe.gagnee;
  /* Signé ailleurs, l'Europe est celle du club qu'on rejoint (son podium de l'an
     dernier), pas celle qu'on vient de quitter : `S.europeOffre`, posé à la signature. */
  const europe = S.europeOffre != null ? S.europeOffre : (podium || coupe);
  S.europeOffre = null; S.appelsRefus = []; S.appel = null;
  S.euro = { fmt: anneeFmt(S.annee), engage: !!((S.division || 1) === 1 && europe), vivant:true, tour:0, pts:0, hist:[], gagnee:false };
  S.coupe = { vivant:true, tour:0, hist:[], gagnee:false };
  S.bilan = null;
  cPoserObjectif();
  cPoserPlafond();
  arJuger();
  rgAppliquer();
  jrn('saison', `${S.annee}-${S.annee + 1} à ${S.club.nom} : ${cObjectifsTexte()}, en ${nomDivision()}.`);
  /* Et c'est ici que tu prends la main : le marché a tourné sans recruter pour toi,
     il t'a peut-être pris des joueurs, et la fenêtre s'ouvre sur ce qu'il en reste. */
  cOuvrirMercato(false);
}


/* ================== LA PRÉPARATION D'AVANT-SAISON ==================
   Le propriétaire, 05/10/2026 : « il manque une page prépa avant début du championnat ».
   Il avait raison, et l'audit du 04/10 l'avait relevé sans le traiter : l'intersaison du
   coach fait bilan → offres → mercato → vie, puis la première journée tombe. Le
   joueur·euse a son été depuis le 27/09 ; le coach n'avait rien, alors que la
   préparation est **le seul moment où il décide de l'état dans lequel son groupe
   arrive**. Quatre façons de passer six semaines, un coût et un gain chacune, aucune les
   deux — la règle du 30/09. */
const CPREPA = [
  { id:'stage', ico:'\u26f0\ufe0f', nom:"Trois semaines de stage", sous:"Du volume, des côtes, deux séances par jour",
    fit:-16, athle:4.5, ligne:-1.6,
    dits:[{c:'foot', t:"\ud83c\udfcb\ufe0f la condition du groupe, pour des mois"}, {c:'risk', t:"\ud83e\udec1 ils arriveront sur les jambes en août"}] },
  { id:'amicaux', ico:'\u26bd', nom:"Six amicaux, et une idée par match", sous:"Des petits clubs, et ton plan qu'on répète",
    fit:-8, axe:'jeu', trace:1.4, ligne:3, presse:-2,
    dits:[{c:'foot', t:"\ud83e\udde9 ton jeu : la trace"}, {c:'risk', t:"\ud83d\udcf0 la presse s'ennuie"}] },
  { id:'tournee', ico:'\u2708\ufe0f', nom:"La tournée que le club a vendue", sous:"Quatre vols, trois galas, des caméras",
    fit:-19, presse:7, supporters:5, prime:1.5,
    dits:[{c:'vie', t:"\ud83d\udcb0 une prime, et on parle de toi"}, {c:'risk', t:"\ud83e\udec1 six semaines pour rien dans les jambes"}] },
  { id:'tard', ico:'\ud83c\udf3f', nom:"On reprend tard", sous:"Tu les laisses rentrer, tu reprends à dix jours",
    fit:12, direction:-4,
    dits:[{c:'foot', t:"\ud83e\udec1 ils arriveront frais, et ça se verra"}, {c:'risk', t:"\ud83d\udcbc la direction trouve ça léger"}] },
];
function cOuvrirPrepa(){
  S.prepa = null; S.prepaSuite = '';
  cRevoirStaff();
  S.ecran = 'cprepa'; sauver(); rendre();
}
function cChoisirPrepa(id){
  const x = CPREPA.find(y => y.id === id) || CPREPA[0];
  S.grp.fr = clamp((S.grp.fr == null ? 100 : S.grp.fr) + x.fit, 0, 100);
  let suite = '';
  if (x.athle){ S.grp.athle = Math.min(C_ATHLE_MAX, (S.grp.athle || 0) + x.athle);
    suite = `Ils ont fini à genoux. En novembre, ils enchaîneront.`; }
  if (x.axe){ cBougerAxe(x.axe, x.trace || 1); suite = `Six matchs pour poser une idée. Elle tient.`; }
  if (x.ligne) cBougerVestiaire(x.ligne);
  if (x.presse) S.liens.presse = clamp(S.liens.presse + x.presse);
  if (x.supporters) S.liens.supporters = clamp(S.liens.supporters + x.supporters);
  if (x.direction) S.liens.direction = clamp(S.liens.direction + x.direction);
  if (x.prime){
    const g = Math.round((S.salaire || 0) * x.prime / 12 * 1000) / 1000;
    S.argent = Math.round(((S.argent || 0) + g) * 1000) / 1000;
    suite = `La tournée a rapporté. Ta part : ${sous(g)}.`;
  }
  if (x.id === 'tard') suite = `Ils sont revenus bronzés et frais. La direction, elle, a compté les jours.`;
  S.prepa = { id: x.id, nom: x.nom };
  S.prepaSuite = suite;
  jrn('saison', `Préparation : ${minuscule(x.nom)}.`);
  sauver(); rendre();
}
function cFinirPrepa(){
  S.prepaFaite = true;
  cVersSemaine();
}

/* ================== LE MERCATO, CÔTÉ ENTRAÎNEUR·EUSE ==================
   Le propriétaire, 21/09/2026 : « le **mercato est ma partie préférée** du mode
   entraîneur·euse » ; 01/10/2026 : « vas-y pour le mercato côté entraîneur ».
   Le monde avait déjà un marché qui tourne entre trente-six clubs (`mercato()`) ;
   ce qui manquait, c'est que tu y aies la main. Et il a fallu commencer par lui
   retirer la tienne : le marché automatique traitait ton club comme les autres, donc
   il recrutait à ta place. Il ne le fait plus — mais **il continue de te prendre des
   joueurs**, ce qui est la moitié du mercato qu'un entraîneur ne contrôle pas.

   TROIS MONNAIES, et c'est ce qui en fait une décision et non une liste de courses :
   1. **l'argent** du club, qui est fini ;
   2. **la masse salariale**, qui a un plafond — on peut le dépasser de 14 %, et la
      direction le fait payer à la fermeture de la fenêtre ;
   3. **le vestiaire** : une recrue dérange la ligne où elle arrive, et vendre un
      titulaire la casse. Un groupe qu'on ne touche pas est un groupe qui se trouve.
   Donc : recruter rend de la force et coûte les trois ; vendre rend de l'argent et
   coûte la force **et** le vestiaire ; ne rien faire garde le groupe et te laisse
   avec l'effectif que tu as. Aucune des trois n'est gratuite. */
const C_CAP_EFFECTIF = 22;
/* Ce qu'un joueur gagne chez toi : la même formule que la tienne, donc la même
   échelle d'époque (francs avant 2002). */
/* UN SALAIRE SE PAIE AVEC CE QUE LE CLUB GAGNE (22/12/2026). Deux défauts mesurés,
   une carrière de quatorze saisons au même club : le salaire suivait la force **du
   moment** de l'équipe, et il suivait la courbe d'un joueur, `((niv − 45)/30)^2,6`,
   si raide en bas qu'un groupe à 55 qui gagne cinq points **triple** sa masse
   salariale (mesuré : 1,2 fois le plafond la première année, 3,4 fois la quatrième).
   Désormais on part de ce que ce club paie un joueur de son niveau (sa stature : son
   histoire, ses dernières saisons, son propriétaire), et l'écart de niveau d'un joueur
   à cette stature se paie à `C_SAL_ECART` le point : dix points de mieux, deux fois
   plus cher. Au sommet c'est la même chose qu'avant (un joueur à 88 dans un club à 78
   coûtait 1,99 fois le salaire du club, il en coûte 2,0) ; en bas, la courbe cesse de
   faire n'importe quoi. */
const C_SAL_ECART = .07;
function cSalBase(st){ return salaireDe(st, 27, st, S.division || 1, null, true); }
/* UN GAMIN DU CENTRE SIGNE UN PREMIER CONTRAT (le propriétaire, 22/12/2026 : « je suis à
   Arsenal, et les jeunes du centre arrivent avec des contrats à 2 millions… ils ont
   rarement ces montants-là sortis de centre de formation »). Il était payé comme
   n'importe quel joueur de son âge et de son niveau **dans ce club**, donc la richesse
   du club passait en entier sur un gamin de dix-neuf ans. Un premier contrat pro vaut
   un cinquième de ça, et il court jusqu'à vingt-deux ans : après, il a signé son vrai
   contrat. Le drapeau suit le joueur (`c` dans l'effectif du club). Mesuré à un tiers :
   1,2 à 2,5 M€ à la Juventus pour des gamins de 18 à 21 ans, encore trop ; à un
   cinquième, 0,7 à 1,4 M€. */
const C_PREMIER_CONTRAT = .2;
/* LE CONTRAT FIXE LE SALAIRE (le propriétaire, 28/12/2026) : `salV`, posé à la signature, ne
   bouge plus jusqu'au bout. `cSalMarche()` est ce qu'il vaudrait aujourd'hui : l'écart entre
   les deux est ce qui fait frapper à la porte un joueur devenu trop fort pour sa paie. */
function cSalDe(j, st){ return j.salV != null ? j.salV : cSalMarche(j, st); }
function cSalMarche(j, st){
  if (st == null) st = cRecettes().st;
  const premier = (j.centre || j.cle === 'centre') && j.age <= 22 ? C_PREMIER_CONTRAT : 1;
  /* `salX` : l'écart négocié d'une sauvegarde d'avant le 28/12/2026 (voir `cFixerSalaires()`).
     Sans lui, la négociation du salaire ne valait que le jour de la signature. */
  const x = cSalBase(st) * ageSal(j.age) * premier * Math.exp(clamp(j.niv - st, -25, 25) * C_SAL_ECART);
  /* Le salaire minimum de la division vaut pour chacun (un premier contrat en touche la moitié),
     et une baisse négociée ne passe pas dessous. */
  const min = salaireMin(S.division || 1, j.age) * (premier < 1 ? .5 : 1);
  return Math.max(min, Math.max(min, x) * (j.salX || 1));
}
function cMasse(){ const st = cRecettes().st; return (S.equipe || []).reduce((t, j) => t + cSalDe(j, st), 0); }
/* LE PLAFOND SE POSE EN AOÛT, ET IL NE SUIT PAS TES DÉPENSES.
   Première version : `salaireDe(force) × 22 × 1.12` — ce qu'un club de cette force
   paierait pour vingt-deux joueurs **à son niveau moyen**. Mesuré sur 60 clubs, avant
   d'y toucher : un effectif intact est à **89 % du plafond** en médiane (ce qui était
   la promesse), mais l'étendue va de **45 % à 131 %** et **12 clubs sur 60 étaient
   déjà au-dessus sans qu'on ait rien fait** — on te punissait pour un effectif dont tu
   hérites. La cause est mécanique : `salaireDe` est **convexe en niveau**
   (`((niv−45)/30)^2,6`), donc la somme de vingt-deux vrais salaires dépasse vingt-deux
   fois le salaire du niveau moyen. Le plafond n'était pas calculé sur la même base que
   la masse.
   Il l'est maintenant : on prend le **plus grand** de ce qu'un club de cette force peut
   payer et de ce qu'il paie déjà, plus douze pour cent. Un effectif cher ne te coûte
   donc pas la place avant ton premier clic, et un effectif bon marché te laisse de quoi
   dépenser. Et il est **figé pour la saison** (`S.plafondMasse`) : c'était le défaut
   nommé de la 1.0 — « chaque recrue relevait le plafond, qui autorisait la suivante ». */
/* CE QUE LE CLUB GAGNE, EN POINTS DE STATURE (22/12/2026). Son histoire (`ancre`), ce
   que ses dernières saisons ont rapporté (`rec`) et son propriétaire (`proprio`) — voir
   `noterRecettes()`. Avant, le plafond se calculait sur la **force** de l'équipe et se
   recalait chaque été à 12 % au-dessus de ta masse : mesuré, un club où l'on reste
   gagnait un point de force par saison sur son poids historique (+7 en cinq ans), parce
   que l'argent suivait l'équipe et l'équipe suivait l'argent. */
function cClubLigue(){
  return toutesLesEquipes().concat(S.ligue.autre || []).find(e => e.nom === S.club.nom) || null;
}
function cRecettes(){
  const e = cClubLigue();
  if (!e || e.ancre == null) return { anc:S.club.force, rec:0, pro:0, st:S.club.force };
  if (e.proprio == null) e.proprio = tirerProprio();
  const rec = e.rec || 0, pro = e.proprio || 0;
  return { anc:e.ancre, rec, pro, st:clamp(e.ancre + rec + pro, 40, 82) };
}
function cPlafondBase(){
  /* Un effectif type : onze au niveau de ce que le club gagne, onze huit points en
     dessous (22/12/2026 : vingt-deux titulaires passaient le milliard). */
  const b = cSalBase(cRecettes().st);
  return b * (1 + Math.exp(-8 * C_SAL_ECART)) * C_CAP_EFFECTIF / 2;
}
/* Un effectif hérité un peu au-dessus de ce que le club gagne est toléré jusqu'à 12 %,
   sans quoi signer dans un club à la masse lourde mettrait en faute dès le premier jour.
   Au-delà, le plafond ne suit plus : c'est borné par les recettes, pas par la masse,
   donc ça ne se cumule pas d'un été à l'autre. */
/* CE QUE LA SAISON RAPPORTE AU CLUB (le propriétaire, 22/12/2026 : « si une équipe
   atteint son objectif… ça maintient sa masse salariale au moins au même montant. Si
   elle surperforme, elle aura du budget transfert, de la masse salariale en plus. Et
   s'il y a des trophées gagnés, pareil… Si ce n'est pas atteint ou partiellement
   atteint, il y a un aspect qui diminue et un aspect qui augmente »).
   Deux argents, deux sources, et c'est ce qui rend le « partiellement » lisible :
   - **la masse salariale vit du championnat** — la télévision, la billetterie, ce qui
     revient chaque année. Objectif tenu : on garde au moins ce qu'on paie aujourd'hui
     (les progrès du groupe sont financés) ; au-dessus, elle grandit ; en dessous, elle
     se resserre, et un groupe devenu plus cher que ses recettes se finance en vendant.
   - **le budget de transfert vit des coupes et du rang** — des primes, de l'argent qui
     ne revient pas. Chaque objectif tenu l'ouvre, chaque objectif manqué le ferme.
   Tout se dit en rapport à la stature du club (`cPlafondBase()`), donc une montée ou
   une descente ne fausse rien, et tout repart de zéro quand on change de club : ce qu'on
   a gagné ailleurs appartient à l'autre club. */
const C_CAPR_MIN = .85, C_CAPR_MAX = 1.7;
function cResultatsSaison(pos){
  const lig = S.objectif - pos;
  const cD = S.objCoupe == null ? null : cNiveauCoupe() - S.objCoupe;
  const eD = S.objEuro == null ? null : niveauEuro() - S.objEuro;
  const fin = S.finances && S.finances.club === S.club.nom ? S.finances : null;
  const capR0 = fin ? fin.capR : 1, masseR = cMasse() / cPlafondBase();
  const capR = clamp(lig >= 0 ? Math.max(capR0, masseR) * (1 + Math.min(lig, 6) * .03)
    : capR0 * (1 + Math.max(lig, -6) * .04), C_CAPR_MIN, C_CAPR_MAX);
  let budF = 1 + (lig >= 0 ? .05 * Math.min(lig, 5) : .05 * Math.max(lig, -4));
  if (cD != null) budF += cD >= 0 ? .1 + .08 * Math.min(cD, 3) : -.12;
  if (S.coupe.gagnee) budF += .15;
  if (eD != null) budF += eD >= 0 ? .15 + .12 * Math.min(eD, 3) : -.15;
  if (S.euro.gagnee) budF += .25;
  /* PARTIELLEMENT TENU, UN ASPECT BAISSE ET L'AUTRE MONTE (sa règle) : le championnat
     manqué fait baisser la masse ; une coupe ou l'Europe tenue doit alors faire monter
     le budget, quelle que soit la place. */
  const coupesTenues = (cD != null && cD >= 0 ? 1 : 0) + (eD != null && eD >= 0 ? 1 : 0);
  if (lig < 0 && coupesTenues) budF = Math.max(budF, 1 + .06 * coupesTenues);
  /* Et l'inverse : le championnat tenu garde la masse, une coupe manquée coupe le budget. */
  const coupesManquees = (cD != null && cD < 0 ? 1 : 0) + (eD != null && eD < 0 ? 1 : 0);
  if (lig >= 0 && coupesManquees) budF = Math.min(budF, 1 - .05 * coupesManquees);
  budF = clamp(budF, .5, 2.2);
  /* Le staff suit la masse et prend la moitié de ce que le budget a fait : une saison
     où tout est tenu l'ouvre d'un quart à près de moitié, une saison ratée le resserre
     d'un quart. */
  const staffF0 = (fin && fin.staffF) || 1;
  const staffF = clamp(staffF0 * (capR / capR0) * (1 + (budF - 1) * .5), .6, 2.5);
  const l = [{ quoi:'championnat', obj:`${S.objectif}ᵉ`, fait:`${pos}ᵉ`, d:lig }];
  if (cD != null) l.push({ quoi:'coupe', obj:`au moins ${C_MOT_COUPE[S.objCoupe]}`,
    fait: S.coupe.gagnee ? 'gagnée' : cNiveauCoupe() >= 4 ? 'battus en finale' : `sortis ${TOURS_COUPE[cNiveauCoupe()]}`, d:cD });
  if (eD != null) l.push({ quoi:'Europe', obj:motObjEuro(S.objEuro),
    fait: S.euro.gagnee ? 'gagnée' : `${clubsRestants() === 2 ? 'battus' : 'sortis'} ${finEuro()}`, d:eD });
  return { lignes:l, capR, capAvant:capR0, budF, masseR, staffF, staffAvant:staffF0 };
}
function cPoserPlafond(){
  cFixerSalaires();
  const base = cPlafondBase();
  if (!S.finances || S.finances.club !== S.club.nom){
    /* Un nouveau club paie déjà son effectif : on part de là, sans s'endetter au-delà. */
    S.finances = { club:S.club.nom, capR: clamp(cMasse() / base, 1, 1.3), budF:1, an:S.annee };
  } else if (S.finances.next && S.finances.an !== S.annee){
    S.finances.capR = S.finances.next.capR; S.finances.budF = S.finances.next.budF;
    if (S.finances.next.staffF) S.finances.staffF = S.finances.next.staffF;
    S.finances.vu = S.finances.next; S.finances.an = S.annee; S.finances.next = null;
  }
  /* Les contrats signés courent encore quand l'argent du club baisse : la direction laisse le
     temps de redescendre. Sous sa propre masse, le plafond ne permet pas de surenchérir. */
  S.plafondMasse = Math.max(base * S.finances.capR, cMasse() * .9);
  rgSaison();
}
function cPlafond(){
  /* Une sauvegarde d'avant ce lot (ou un club qu'on vient de rejoindre) n'a pas encore
     ses finances : on les pose au premier besoin, sur l'effectif qu'il paie. */
  if (!S.finances || S.finances.club !== S.club.nom) cPoserPlafond();
  return S.plafondMasse || cPlafondBase();
}
/* LA LIMITE DURE : on peut dépasser le plafond de 14 %, pas plus. Au-delà, la recrue est
   bloquée. Entre les deux, c'est permis, et ça se paie à la fermeture de la fenêtre
   (la direction, −7), puis en juin devant le gendarme. Une seule définition, lue par le blocage, la table et le bandeau. */
const C_TOLERANCE_MASSE = 1.14;
function cPlafondDur(){ return cPlafond() * C_TOLERANCE_MASSE; }
/* Ce que vaut un joueur sur le marché. Adossé au salaire pour hériter de l'échelle
   d'époque sans la recalculer, avec la courbe des valeurs : un jeune se paie cher
   parce qu'on achète ce qu'il sera, un trentenaire ne se paie presque plus. */
function cValeur(niv, age){
  const sal = salaireDe(niv, age, 62, 1, null, true);
  const k = age <= 21 ? 7 : age <= 24 ? 6 : age <= 28 ? 4.5 : age <= 31 ? 2.6 : age <= 33 ? 1.3 : .6;
  return Math.max(.002, sal * k);
}
/* UNE SEULE VALEUR MARCHANDE, POUR TOUT LE MONDE (le propriétaire, 24/12/2026 : « quand
   j'achète un joueur, la plupart du temps, sa valeur marchande baisse… et la valeur de
   mes joueurs, par rapport à la valeur des joueurs des autres équipes, elle est
   inférieure »). Deux chiffres différents portaient le même nom : un dossier affichait
   le **prix demandé** (jusqu'à 30 % au-dessus du marché), et l'onglet Vendre affichait
   ce qu'une vente mettrait **dans ton budget**, c'est-à-dire 90 % de la valeur moins la
   part du club — environ les sept dixièmes. Acheter à 10 et lire 7 le lendemain, c'était
   ça. La valeur marchande est maintenant la même chose partout : le niveau, l'âge et la
   saison qu'il fait. Et ce qu'on a payé tient lieu de plancher (`ancre`), qui s'efface
   d'un cinquième chaque été : un joueur ne perd pas sa valeur le jour où il signe. */
function cValeurMarche(j){
  const v = cValeur(j.niv, j.age) * cFormeVente(j);
  return Math.round(Math.max(v, j.ancre || 0) * (j.retraite ? .15 : cFacteurContrat(cReste(j))) * 1000) / 1000;
}
/* L'enveloppe de l'été. Elle suit ce que le club pèse, et ce que ta saison a
   rapporté : un président content ouvre le tiroir, un président qui doute le ferme.
   L'hiver vaut le quart de l'été — de quoi réparer, pas de quoi reconstruire. */
function cBudget(hiver){
  const base = cPlafond() * .40 * ((S.finances && S.finances.club === S.club.nom && S.finances.budF) || 1);
  const f = clamp(.45 + (S.liens.president - 50) * .011 + (S.liens.direction - 50) * .006, .25, 1.6);
  return Math.round(base * f * (hiver ? .25 : 1) * 1000) / 1000;
}

/* ---------------- les dossiers ---------------- */
/* QUI EST SUR LE MARCHÉ. Les trois quarts des dossiers sont de **vrais joueurs de
   vrais clubs** — ceux qu'on lit au classement et dans les buts encaissés — et c'est
   tout l'intérêt d'avoir un monde peuplé : le recruter le fait vraiment partir de
   chez eux. On garde la règle du marché automatique sur qui se laisse prendre : un
   remplaçant, un joueur d'un club plus petit, ou un trentenaire. */
const C_POSTE_NOM = { G:"gardien", D:"défenseur", M:"milieu de terrain", A:"attaquant" };
/* En quelle fenêtre un dossier promis arrivera : janvier quand l'époque a un mercato
   d'hiver et qu'il n'est pas encore passé, l'été sinon. Sans ça le texte promettait
   « janvier » dans une époque qui n'en a pas. */
function cMotFenetre(){
  const hiverAVenir = eraHasWinterMercato(S.annee) && !S.hiverFait && S.journee < J_HIVER;
  return hiverAVenir ? "en janvier" : "cet été";
}
/* TON POSTE LE PLUS FAIBLE : celui dont le dernier titulaire est le plus loin de ce
   que vaut le club. C'est l'étalon que `cMonOnze()` sert déjà au mercato, donc le
   dossier du directeur sportif parle du même trou que les dossiers de la table. */
function cPosteFaible(){ return cPostesFaibles()[0] || 'M'; }
function cPostesFaibles(){ return Object.keys(EFFECTIF).sort((a, b) => cMonOnze(a) - cMonOnze(b)); }
/* LE CANDIDAT DU DIRECTEUR SPORTIF — ET IL SE CONSTRUIT SUR LE BUDGET, PAS SUR LE
   NIVEAU. Première version : son niveau était tiré à `cMonOnze + 4 à 11` et son prix
   en découlait. Mesuré sur 150 dossiers, c'était une promesse intenable —
   **0 % achetable tout de suite, 93 % hors de portée quoi qu'on fasse, prix médian
   dix-sept fois le budget** : exactement le défaut que ce lot répare, refabriqué un
   étage plus haut. La cause est que `cValeur()` est convexe, donc onze points
   au-dessus de ton onze est un prix d'un autre monde.
   Il est donc tiré **à l'envers** : on part du prix que l'enveloppe de l'été peut
   tenir (« cher » veut dire qu'il la mange, pas qu'il la dépasse de dix-sept fois) et
   on cherche le niveau qui vaut ce prix-là. Il améliore toujours la ligne d'au moins
   un point — c'est tout l'objet du dossier — et ce plancher est ce qui domine le prix
   le plus souvent : mesuré après, prix médian **1,2 fois le budget**, l'argent suffit
   dans **35 %** des cas, une vente le débloque dans les **65 %** restants et il n'est
   **jamais** hors de portée (contre 0 / 7 / 93 avant). Témoin mesuré en même temps :
   les dossiers de club ordinaires sont payables à 100 %, donc celui-là est bien la
   seule vraie dépense de la table. */
function cCandidatDS(profil, posteVoulu){
  const poste = posteVoulu || cPosteFaible();
  const pris = nomsPris();
  /* Les deux profils qui ne sont pas « confirmés » se construisent autrement : le
     jeune est en dessous de ton onze avec beaucoup de marge, le briscard au-dessus,
     peu cher à l'achat (sa valeur s'effondre après trente ans) mais payé cher. */
  if (profil === 'jeune'){
    const age = ri(19, 21), niv = Math.round(clamp(cMonOnze(poste) - ri(2, 6), 38, 82));
    return { nom: nomAdverse(pris), poste, age, niv, pot: Math.min(92, niv + ri(10, 16)),
      de: null, cle:'ds', profil, prix: Math.round(cValeur(niv, age) * 1.15 * 1000) / 1000 };
  }
  if (profil === 'briscard'){
    const age = ri(31, 33), niv = Math.round(clamp(cMonOnze(poste) + ri(3, 6), 42, 88));
    return { nom: nomAdverse(pris), poste, age, niv, pot: niv, de: null, cle:'ds', profil, salMult: 1.3,
      prix: Math.round(cValeur(niv, age) * .9 * 1000) / 1000 };
  }
  const age = ri(23, 29);
  const cible = Math.max(.004, cBudget(false) * rnd(.5, .95)) / 1.3;
  let niv = clamp(cMonOnze(poste) + 1, 42, 86), ecart = Infinity;
  for (let v = Math.round(clamp(cMonOnze(poste) + 1, 42, 86)); v <= 86; v++){
    const e = Math.abs(cValeur(v, age) - cible);
    if (e < ecart){ ecart = e; niv = v; } else break;
  }
  return { nom: nomAdverse(nomsPris()), poste, age, niv: Math.round(niv), profil: profil || 'confirme',
    pot: potDe(Math.round(niv), age), de: null, cle:'ds',
    prix: Math.round(cValeur(niv, age) * 1.3 * 1000) / 1000 };
}
/* CE QUE LA DIRECTION TE LAISSE FAIRE, ENFIN LU (le propriétaire, 05/10/2026 :
   « la place de la direction et de la relation que j'ai avec la direction doit jouer
   dans les propositions de joueurs qu'on me fait. Et je pensais que c'est à ça que
   servait le bureau »). Sa lecture était la bonne et le code ne la tenait pas :
   `reseau` n'avait **qu'une** lecture mécanique — `cCote()`, qui t'appelle en juin —
   alors que son propre commentaire lui promettait deux choses (« ce que la direction
   te laisse faire, et qui t'appelle en juin »), et la première n'existait pas. La
   semaine « bureau » construisait donc un axe dont la moitié de la promesse était
   morte.
   `cRelais()` est ce relais, de −1 à +1 : le réseau pour six dixièmes (c'est toi qui
   décroches le téléphone), la direction pour quatre (c'est elle qui signe). Il décide
   de **deux choses** : combien de dossiers arrivent sur la table, et jusqu'où un club
   plus fort que le tien accepte de lâcher un titulaire. */
/* LE DÉNOMINATEUR EST CELUI DE L'AMPLITUDE RÉELLE, pas des cinquante points
   théoriques. Première version à /50 : mesurée sur cinq carrières par ligne, elle
   donnait **9,50 dossiers contre 8,64** entre « bureau chaque semaine » et « jamais le
   bureau » — un dossier d'écart, c'est-à-dire rien de sensible, parce que `reseau` est
   borné par son plafond (58-84) et que `direction` vit autour de 50. À /28 l'écart
   devient lisible, et c'est ce qu'il demandait : la relation avec la direction **se
   voit** dans ce qu'on te propose. */
function cRelais(){
  return clamp(((cAxe('reseau') - 50) * .6 + ((S.liens.direction || 50) - 50) * .4) / 28
    + cStaffVal('recruteur', [.07, .2, .35, .5, .62], 0), -1, 1);
}
/* ET ÇA SE DIT, sinon ça n'existe pas : une table longue ou courte sans raison
   affichée serait un chiffre de plus. La phrase nomme les deux jauges qui la font. */
function cMotRelais(){
  const r = cRelais();
  return r >= .5 ? "ton carnet et la direction t'ouvrent des portes"
    : r >= .15 ? "on te sort des dossiers quand tu appelles"
    : r >= -.15 ? "ce que le club sort sans se forcer"
    : r >= -.5 ? "tu décroches peu, et on te propose peu"
    : "personne ne te sort rien : le bureau, c'est aussi du travail";
}
/* LA FOURCHETTE EST LA SIENNE (le propriétaire, 05/10/2026 : « j'ai lu quelque part 20 ou
   30 dossiers lors du mercato, c'est beaucoup — une dizaine ça suffit, entre 7 et 15 je
   dirais, même entre 7 et 15 c'est suffisant, 30 c'est trop »). Mesuré sur la version
   livrée ce matin, la pile allait déjà de **7 à 12 l'été et 4 à 8 l'hiver** : les 20 ou 30
   qu'il a lus sont le nombre de **candidats** que la liste interne rassemble avant la
   composition, pas la table. Il reste que l'hiver pouvait descendre à quatre. Les deux
   fenêtres tiennent maintenant dans sa fourchette : **7 à 13 l'été, 5 à 9 l'hiver.** */
/* Ce que le monde du football sait de toi : la presse pour six dixièmes (c'est elle
   qui porte ton nom ailleurs), le réseau pour quatre (c'est lui qui décroche). Même
   forme et même dénominateur que `cRelais()`, pour une raison simple : ces jauges
   vivent dans la même bande. */
function cAppel(){
  return clamp((((S.liens.presse || 50) - 50) * .6 + (cAxe('reseau') - 50) * .4) / 28
    + (aCAchat('presse') ? .25 : 0) - (arDossier() ? AR_APPEL : 0), -1, 1);
}
function cNbDossiers(hiver){
  const base = hiver ? 7 : 10, amp = hiver ? 2 : 3;
  /* `S.bonusDossiers` est ce qu'une trêve passée en tribune a rapporté : trois noms
     dans un carnet, qui se posent sur la table de janvier et nulle part ailleurs. */
  return clamp(Math.round(base + cRelais() * amp) + (S.bonusDossiers || 0), 5, 16);
}
/* À QUEL POSTE ON TE PROPOSE QUELQU'UN. Un tirage uniforme sur quatre postes donnait
   **un dossier sur quatre pour un gardien** alors qu'un groupe en compte trois sur
   vingt-deux et que le onze n'en aligne qu'un : mesuré avant correction, 20 % de la
   table, et jusqu'à sept dossiers du même poste dans une pile de dix. Les postes sont
   désormais pondérés par ce que le onze **aligne** (G1 · D4 · M4 · A2), doublé par le
   trou que tu as à ce poste : on te propose d'abord là où ça manque. */
function cPoidsPoste(){
  const o = {};
  Object.keys(EFFECTIF).forEach(po => {
    const trou = Math.max(0, S.club.force - cMonOnze(po));
    o[po] = (FORMATION[po] || 1) * (1 + trou * .12);
  });
  return o;
}
function cPosteDemande(){
  const w = cPoidsPoste(), ks = Object.keys(w);
  const t = ks.reduce((a, k) => a + w[k], 0);
  let r = Math.random() * t;
  for (const k of ks){ r -= w[k]; if (r <= 0) return k; }
  return ks[ks.length - 1];
}
/* IL FAUT UN PEU DE TOUT SUR LA TABLE (le propriétaire, 05/10/2026 : « il faut que les
   joueurs que je reçois soient adaptés. Un peu de tout dans les prix, un peu de tout
   dans les postes. Des joueurs libres, des joueurs du centre, des joueurs de mes
   concurrents, des joueurs d'autres pays. Parfois je me retrouvais avec 10 dossiers de
   gardiens »). Le tri au seul mérite faisait exactement ça : mesuré sur 60 fenêtres,
   **35 % des piles ne couvraient même pas les quatre postes** et 25 % avaient cinq
   dossiers ou plus au même poste.
   La table se **compose** maintenant, dans cet ordre : le dossier promis par le
   directeur sportif, puis un de chaque famille présente, puis un de chaque poste, puis
   un de chaque bande de prix, et seulement ensuite le reste au mérite — avec un
   plafond par poste pour qu'aucun ne puisse inonder la pile. */
function cBandePrix(x, budget){
  if (x.prix <= 0) return 'gratuit';
  if (x.prix <= budget * .3) return 'petit';
  if (x.prix <= budget * .85) return 'moyen';
  return 'cher';
}
function cComposerDeck(l, n, budget){
  const pris = [], dedans = new Set(), cnt = {}, clubs = {};
  /* LE PLAFOND PAR POSTE S'APPLIQUE AUX GARANTIES AUSSI, et c'est la mesure qui l'a
     dit : une première version ne le posait qu'au remplissage final, donc les
     garanties de famille et de bande de prix pouvaient prendre quatre fois le même
     poste avant lui — six dossiers d'un seul poste dans une pile de dix. Et **les
     postes passent devant les familles** : à six dossiers l'hiver, garantir quatre
     familles d'abord ne laissait plus une ligne pour couvrir les quatre postes
     (mesuré : un quart des piles n'en couvrait pas quatre). */
  const cap = Math.max(2, Math.ceil(n / 4));
  const prendre = (x, fort) => {
    if (!x || dedans.has(x) || pris.length >= n) return;
    if (!fort && (cnt[x.poste] || 0) >= cap) return;
    pris.push(x); dedans.add(x); cnt[x.poste] = (cnt[x.poste] || 0) + 1;
    if (x.de) clubs[x.de] = (clubs[x.de] || 0) + 1;
  };
  /* Et deux joueurs d'un même club au plus : les remplaçants du plus riche remplissaient la
     table (jusqu'à six dossiers sur dix, 01/01/2027). */
  const libre = () => l.filter(x => !dedans.has(x) && !(x.de && clubs[x.de] >= 2 && x.cle !== 'ds'));
  const mieux = arr => arr.length ? arr[0] : null;       // l est déjà trié au mérite
  /* 1. le dossier promis : il passe devant tout, c'est ce qui le rend vrai */
  prendre(mieux(libre().filter(x => x.cle === 'ds')), true);
  prendre(mieux(libre().filter(x => x.detour)), true);   // celui qui a porté le maillot d'en face
  /* 2. un de chaque poste : c'est la garantie qui compte le plus, donc elle passe
     devant les familles — sinon une pile d'hiver n'a plus de place pour les quatre */
  Object.keys(EFFECTIF).forEach(po =>
    prendre(mieux(libre().filter(x => x.poste === po)), true));
  /* 3. une de chaque famille, pour qu'aucune porte ne reste fermée */
  // et en janvier, un joueur au bout de son contrat : c'est le seul moment pour le prendre
  prendre(mieux(libre().filter(x => x.finit)), true);
  ['pret', 'ancien', 'libre', 'centre', 'etranger', 'club'].forEach(cle =>
    prendre(mieux(libre().filter(x => x.cle === cle))));
  /* 4. une de chaque bande de prix qui existe vraiment, la plus chère d'abord :
     c'est elle qui manque quand le mérite trie tout seul */
  ['cher', 'moyen', 'petit', 'gratuit'].forEach(b =>
    prendre(mieux(libre().filter(x => cBandePrix(x, budget) === b))));
  /* 5. le reste au mérite, sous le plafond */
  libre().forEach(x => prendre(x));
  /* et s'il manque encore des lignes, on remplit sans le plafond : une table courte
     serait pire qu'une table un peu déséquilibrée */
  libre().forEach(x => prendre(x, true));
  return pris;
}
function cCibles(budget, hiver){
  const pris = nomsPris();
  const mien = monClub();
  const l = [];
  /* Rien ne vient d'un grand rival : ça passe par un arrêt (`transfuge.js`). */
  sansRival(toutesLesEquipes()).forEach(e => {
    if (e === mien) return;
    const d2 = (S.ligue.autre || []).some(x => x.nom === e.nom) ? (S.division === 1 ? 2 : 1) : (S.division || 1);
    Object.keys(EFFECTIF).forEach(po => {
      const ordre = e.sq.filter(j => j.p === po).sort((a, b) => b.v - a.v);
      ordre.forEach((j, i) => {
        if (j.pr) return;                 // il n'est là qu'en prêt
        const remplacant = i >= FORMATION[po];
        const petit = e.force < S.club.force - 2;
        /* Six mois de contrat : son club ne peut plus le retenir. */
        const fin = finDe(j.n, S.annee), finit = !!hiver && fin === S.annee && j.a <= 31;   // plus vieux, il pourrait raccrocher l'été même
        const vieux = j.a >= 29;
        if (!(remplacant || petit || vieux || finit)) return;
        /* Un club plus fort que le tien ne te lâche pas son titulaire : c'est ce qui
           t'empêche de bâtir le meilleur onze du championnat en un été. */
        if (!remplacant && e.force > S.club.force + (finit ? 4 : 1) + cRelais() * 3.5) return;
        l.push({ nom:j.n, fin, finit, poste:po, age:j.a, niv: Math.round(j.v), pot:j.t,
          de:e.nom, div:d2, cle:'club',
          prix: Math.round(cValeur(j.v, j.a) * (remplacant ? .85 : 1.15) * cFacteurContrat(fin - S.annee + 1) * 1000) / 1000 });
      });
    });
  });
  /* TES ANCIENS JOUEURS : ils veulent te suivre, donc ils poussent leur club à les
     laisser partir (un cinquième moins cher) et ils ne discutent pas leur salaire. On en
     garde trois au plus, les plus récents d'abord. */
  const miensNoms = new Set((S.equipe || []).map(j => j.nom));
  let nAnc = 0;
  (S.anciens || []).forEach(a => {
    if (nAnc >= 3 || miensNoms.has(a.nom)) return;
    const e = sansRival(toutesLesEquipes()).find(y => y !== mien && y.sq.some(j => j.n === a.nom && !j.pr));
    if (!e) return;
    const j = e.sq.find(z => z.n === a.nom);
    const d2 = (S.ligue.autre || []).some(x => x.nom === e.nom) ? (S.division === 1 ? 2 : 1) : (S.division || 1);
    for (let i = l.length - 1; i >= 0; i--) if (l[i].nom === a.nom) l.splice(i, 1);
    l.push({ nom:j.n, poste:j.p, age:j.a, niv: Math.round(j.v), pot:j.t, de:e.nom, div:d2,
      cle:'ancien', ancien:a.club, salMult:.9, fin: finDe(j.n, S.annee), finit: !!hiver && j.a <= 31 && finDe(j.n, S.annee) === S.annee,
      prix: Math.round(cValeur(j.v, j.a) * .8 * cFacteurContrat(finDe(j.n, S.annee) - S.annee + 1) * 1000) / 1000 });
    nAnc++;
  });
  cDossiersPret(hiver).forEach(x => { for (let i = l.length - 1; i >= 0; i--) if (l[i].nom === x.nom) l.splice(i, 1); l.push(x); });
  /* De l'étranger : on en a besoin, sinon un championnat serré ne laisse rien à
     acheter. Ils coûtent un peu plus cher — on ne les a pas vus jouer. */
  for (let k = 0; k < 3; k++){
    /* L'un des trois peut être quelqu'un qu'on a vu partir (detour.js). */
    const ex = k ? null : cDossierExil();
    const niv = ex ? ex.niv : Math.round(clamp(S.club.force + rnd(-3, 7), 40, 84));
    const age = ex ? ex.age : ri(21, 30);
    const nom = ex ? ex.nom : nomAdverse(pris), fin = finDe(nom, S.annee);
    l.push({ nom, poste: ex ? ex.poste : cPosteDemande(), age, niv, fin, via: ex ? ex.via : undefined, exDe: ex ? ex.exDe : undefined,
      pot: ex ? ex.pot : potDe(niv, age), de: null, cle:'etranger',
      prix: Math.round(cValeur(niv, age) * 1.25 * cFacteurContrat(fin - S.annee + 1) * 1000) / 1000 });
  }
  /* LES JOUEURS LIBRES (le propriétaire, 04/10/2026 : « y'a aucun joueur libre sur le
     mercato en dehors des joueurs du centre »). C'était vrai : la pile n'avait que des
     joueurs sous contrat, trois de l'étranger payants et deux gamins du centre. Or un
     joueur libre est **le levier du club pauvre** — aucune indemnité, seulement un
     salaire, et il le négocie d'autant mieux qu'il ne coûte rien à acheter (×1,3). Deux
     profils, parce que c'est ce que le football donne : un joueur en fin de carrière que
     son club n'a pas prolongé, et un jeune qu'on a laissé partir. */
  for (let k = 0; k < (hiver ? 1 : 2); k++){
    const vieux = Math.random() < .65;
    const age = vieux ? ri(30, 35) : ri(19, 23);
    const niv = Math.round(clamp(S.club.force + (vieux ? rnd(-2, 6) : rnd(-9, 1)), 38, 82));
    l.push({ nom: nomAdverse(pris), poste: cPosteDemande(), age, niv,
      pot: potDe(niv + (vieux ? 0 : rnd(3, 9)), age), de: null, cle:'libre', prix: 0,
      salMult: 1.3 });
  }
  /* Et le centre de formation : gratuit, faible, et c'est la seule porte de
     l'ambition « faire éclore ». */
  if (!hiver) for (let k = 0; k < 2; k++){
    const age = ri(18, 19);
    const niv = Math.round(clamp(S.club.force - rnd(5, 15), 36, 70));
    l.push({ nom: nomAdverse(pris), poste: cPosteDemande(), age, niv,
      pot: potDe(niv + rnd(4, 10), age), de: null, cle:'centre', prix: 0 });
  }
  /* Et le dossier que le directeur sportif a promis en cours de saison : il entre
     ici, et `cComposerDeck()` lui garde la première place de la table. */
  if (S.dossierDS){
    const d = Object.assign({}, S.dossierDS);
    /* Son nom a été tiré en cours de saison : un transfert a pu le prendre depuis.
       On le renomme plutôt que de fabriquer un doublon dans le championnat. */
    if (d.profil === 'retour'){
      /* Celui de la première semaine, lui, existe vraiment : on le reprend là où il joue. */
      const e = toutesLesEquipes().find(x => x.sq.some(j => j.n === d.nom)), j = e && e.sq.find(x => x.n === d.nom);
      d.de = e && e !== mien ? e.nom : null;
      if (j){ d.niv = Math.round(j.v); d.pot = j.t; d.age = j.a; }
      /* Il a quitté tes rivaux entre-temps : ce n'est plus un dossier « chez eux », seulement
         quelqu'un qui y a joué (detour.js). */
      if (d.rival && !(d.de && estDerby(S.club.nom, d.de))){ d.rival = false; d.via = ((S.exiles || []).find(x => x.nom === d.nom) || {}).club || null; }
      for (let i = l.length - 1; i >= 0; i--) if (l[i].nom === d.nom) l.splice(i, 1);
      if (e !== mien) l.push(d);
    } else {
      if (pris.has(d.nom)) d.nom = nomAdverse(pris);
      l.push(d);
    }
  }
  const stRec = cRecettes().st;
  l.forEach(x => { x.sal = Math.round(cSalDe(x, stRec)
    * (x.salMult || 1) * 1000) / 1000; });
  cMarquerPasse(l);
  l.forEach(cDouter);
  /* Faisable d'abord, hors de portée en dernier — c'est le tri de la 1.0, et c'est
     celui qu'il avait validé : on ne veut pas feuilleter dix dossiers injouables.
     **UN JEUNE NE SE JUGE PAS À CE QU'IL APPORTE SAMEDI** (mesuré le 01/10/2026 : sur
     560 dossiers, `{"club":560}` — ni un joueur de l'étranger, ni un gamin du centre
     n'arrivait jamais sur la table, parce que le tri par apport immédiat les coupait.
     Le centre était donc la seule porte de l'ambition « faire éclore » et elle était
     fermée.) Le mérite d'un dossier compte donc **la moitié de sa marge** quand il a
     vingt-et-un ans ou moins : un gamin libre à qui il reste dix points de potentiel
     vaut mieux qu'un trentenaire au niveau de ton onze. */
  const place = x => cMonOnze(x.poste);
  l.forEach(x => { const o = place(x);
    const marge = Math.max(0, (x.pot || x.niv) - x.niv);
    x.gain = cVu(x) - o;                     // ce qu'il ajoute à ton onze samedi
    x.merite = x.gain + (x.age <= 21 ? marge * .5 : 0);
    x.faisable = x.prix <= budget && cMasse() + x.sal <= cPlafondDur(); });
  l.sort((a, b) => (b.faisable ? 1 : 0) - (a.faisable ? 1 : 0)
    || b.merite - a.merite || a.prix - b.prix);
  /* ELLE EST COURTE (« c'est long », 04/10/2026) ET ELLE EST **COMPOSÉE**
     (05/10/2026) : sa longueur vient maintenant de ton réseau et de ta direction
     (`cNbDossiers()`), et son contenu de `cComposerDeck()` — un peu de tout dans les
     postes, dans les prix et dans les familles. Le tri d'affichage reste le sien :
     faisable d'abord, hors de portée en dernier. */
  /* Le dossier promis par le directeur sportif passe **en tête**, même s'il n'est pas
     faisable : « faisable d'abord » est une règle de feuilletage, et celui-là n'est pas
     à découvrir — c'est un rendez-vous qu'on a pris. Mesuré sans cette exception : il
     tombait en neuvième position sur neuf, donc à neuf clics de l'écran. */
  return cComposerDeck(l, cNbDossiers(hiver), Math.max(.001, budget))
    .sort((a, b) => (b.cle === 'ds' ? 1 : 0) - (a.cle === 'ds' ? 1 : 0)
      || (b.faisable ? 1 : 0) - (a.faisable ? 1 : 0)
      || b.merite - a.merite || a.prix - b.prix);
}
/* Le niveau du dernier titulaire à ce poste : l'étalon auquel on compare un dossier,
   et il se dit en mots, jamais en chiffre. */
function cMonOnze(po){
  const l = (S.equipe || []).filter(j => j.poste === po).sort((a, b) => b.niv - a.niv);
  const n = FORMATION[po] || 1;
  return l.length >= n ? l[n - 1].niv : (l.length ? l[l.length - 1].niv : S.club.force - 8);
}
/* ========== LE DOUTE ==========
   « Le doute sur les recrues, je suis d'accord » (le propriétaire, 29/12/2026). Un dossier
   ne dit plus ce que vaut un joueur : il dit ce que ton recruteur en croit, avec une
   fourchette (`doute`) d'autant plus courte qu'il est bon. `vu` est le milieu de la
   fourchette, et la vérité est toujours dedans. Le prix et le salaire suivent `vu`, pas la
   vérité : le marché se trompe avec toi, donc une bonne affaire existe, et un flop aussi.
   On connaît les siens : un ancien joueur n'a pas de fourchette, un gamin du centre presque pas. */
const C_DOUTE = [9, 7.2, 5.6, 4.2, 3];
const cVu = x => x.vu == null ? x.niv : x.vu;
function cDouter(x){
  if (x.cle === 'ancien') return;
  const f = x.cle === 'centre' ? .4 : x.cle === 'pret' ? .7 : x.cle === 'ds' ? .6 : !x.de && x.cle !== 'libre' ? 1.2 : 1;
  const w = C_DOUTE[Math.max(1, nivActif('recruteur')) - 1] * f, e = (Math.random() + Math.random() - 1) * w * .9;
  const r = (a, b) => b > 0 ? clamp(a / b, .4, 2.5) : 1;
  x.vu = Math.round((x.niv + e) * 10) / 10; x.doute = Math.round(w * 10) / 10;
  if (x.prix) x.prix = Math.round(x.prix * r(cValeur(x.vu, x.age), cValeur(x.niv, x.age)) * 1000) / 1000;
  const st = cRecettes().st; x.sal = Math.round(x.sal * r(cSalDe({ ...x, niv:x.vu }, st), cSalDe(x, st)) * 1000) / 1000;
}
/* L'ENVOYER LE REVOIR : la fourchette se resserre des deux tiers autour de la vérité, le prix
   ne bouge pas. Trois voyages par fenêtre, et pendant ce temps un autre club peut signer. */
const C_VOYAGES = 3;
const cPeutRevoir = x => !!x.doute && !x.revu && x.doute > 1.5 && ((S.marche || {}).voyages || 0) < C_VOYAGES && gLa('recruteur');
function cRevoir(){
  const m = S.marche, x = cCibleCourante(); if (!m || !x || !cPeutRevoir(x)) return;
  m.voyages = (m.voyages || 0) + 1; m.dit = null;
  if (x.cle !== 'centre' && x.cle !== 'ds' && x.cle !== 'pret' && Math.random() < clamp(.2 - cRelais() * .08, .08, .3)){
    m.dit = `Pendant que ton recruteur prenait le train, ${x.nom} a signé ailleurs.`; jrn('mercato', m.dit);
    cRater(x, "Il a signé ailleurs pendant que ton recruteur prenait le train.");
  } else { x.revu = true; x.vu = Math.round((x.niv + (x.vu - x.niv) * .3) * 10) / 10; x.doute = Math.round(x.doute * 3.3) / 10; x.gain = x.vu - cMonOnze(x.poste); }
  sauver(); rendreSurPlace();
}
/* Ce que ton recruteur en dit, avec la fourchette sous les yeux. */
function cMotRecruteur(x){
  const c = cVu(x) - cMonOnze(x.poste), w = x.doute || 0, a = c - w, b = c + w;
  if (x.cle === 'ancien') return "Celui-là, tu le connais mieux que moi.";
  return a >= 3 ? "Prends-le. Il est titulaire chez nous demain matin." : a >= -.5 ? "Il joue. Je suis sûr de moi."
    : b <= -5 ? "Il ne jouera pas chez nous." : b <= .5 ? "Un remplaçant, rien de plus."
    : w >= 6 ? "Je l'ai vu deux fois. Titulaire ou remplaçant, je ne jure de rien."
    : c >= 1 ? "Plutôt un titulaire. Plutôt." : c <= -2 ? "Plutôt un remplaçant, mais il peut surprendre." : "Il se battra pour une place.";
}
/* La vérité se voit en jouant : au bout de cinq matchs, tout le monde sait. */
function cVerdictRecrues(mot){
  (S.equipe || []).forEach(j => {
    if (j.vu == null || (j.nb || 0) < 5) return;
    const d = j.vrai - j.vu; delete j.vu; delete j.vrai;
    if (Math.abs(d) < 2) return;
    const t = d >= 4 ? `${j.nom} : une trouvaille. Personne ne l'avait vu à ce niveau-là.` : d > 0 ? `${j.nom} est meilleur que ce qu'on t'avait dit.`
      : d <= -4 ? `${j.nom} : tu t'es trompé, et tout le monde s'en est rendu compte.` : `${j.nom} est en dessous de ce qu'on t'avait dit.`;
    mot('recrue', d > 0, t); jrn('mercato', t);
  });
}

/* ---------------- la fenêtre ---------------- */
/* CE QUE LE CLUB GARDE SUR UNE VENTE : ENTRE 5 ET 15 % (le propriétaire, 27/12/2026 :
   « 50-50, c'est peu… en général c'est un pourcentage et ça dépasse jamais 10 %, peut-être
   15 % dans les clubs les plus gourmands… on n'a aucun intérêt en tant que coach à laisser
   des joueurs partir »). Avant : 20 % en moyenne et jusqu'à 38 %, sur un prix déjà rogné de
   10 %, avec un seuil au-delà duquel la moitié disparaissait. Un joueur part maintenant à
   sa valeur et le club prend un seul pourcentage : 10 % d'ordinaire, moins si le président
   et la direction te font confiance ou si le propriétaire investit, plus s'il se sert. */
const C_GARDE = .10, C_GARDE_MIN = .05, C_GARDE_MAX = .15;
function cGardeVente(){
  return clamp(C_GARDE - (S.liens.president - 50) * .0006 - (S.liens.direction - 50) * .0004
    - cRecettes().pro * .008, C_GARDE_MIN, C_GARDE_MAX);
}
function cPartVente(){ return 1 - cGardeVente(); }
/* UNE VENTE EST UNE VENTE, ET UNE DEMANDE VAUT PLUS QUE LE MARCHÉ (le propriétaire,
   21/12/2026, sur Chelsea qui voulait Esteves : « l'offre est du montant quasiment du
   prix de vente si c'est moi qui le vends… même s'ils refusent, moi je peux le revendre
   même plus cher de mon côté »). Deux défauts à la fois : vendre toi-même créditait
   **tout** le prix, quand une demande passait par la part du club et son plafond ; et
   une demande était tirée autour du prix du marché (×.9 à ×1,15). Refuser ou faire
   monter ne coûtait donc rien, puisqu'on pouvait toujours vendre plus cher seul.
   Désormais toute vente passe par la même porte (`cEncaisserVente()`), et un club qui vient
   chercher un joueur paie au-dessus du marché (`C_PRIME_DEMANDE`). Refuser, c'est renoncer
   à cette prime. */
const C_PRIME_DEMANDE = [1.12, 1.4];
/* UNE BONNE SAISON SE VEND (le propriétaire, 22/12/2026 : « mon meilleur attaquant est
   parti… j'ai l'impression qu'il m'a pas rapporté beaucoup, alors qu'il a fait une
   excellente saison »). La valeur ne lisait que le niveau et l'âge : une saison à 7,5
   de moyenne ne valait pas un centime de plus qu'une saison à 5,8. La moyenne de la
   saison (celle d'avant, tant que la nouvelle n'a pas commencé) fait bouger le prix
   de −25 % à +35 %, à plein à partir de douze matchs. Les demandes des autres clubs
   partent de ce prix, donc elles suivent aussi. */
function cFormeVente(j){
  let nb = 0, moy = null;
  if (j.nb) { nb = j.nb; moy = j.sum / j.nb; }
  else if (j.prev && j.prev.nb) { nb = j.prev.nb; moy = j.prev.moy; }
  if (!nb || moy == null) return 1;
  return 1 + clamp((moy - 5.7) * .3, -.25, .35) * Math.min(1, nb / 12);
}
/* Une recrue ne se revend pas plus cher qu'on ne l'a payée dans la même fenêtre. */
function cPrixVente(j){ const v = cValeurMarche(j); return j.recrue && j.paye != null ? Math.min(v, j.paye) : v; }
function cNetVente(prix){ return Math.round(prix * cPartVente() * 1000) / 1000; }
function cEncaisserVente(prix){
  const m = S.marche, credit = cNetVente(prix);
  m.vendu = Math.round(((m.vendu || 0) + credit) * 1000) / 1000;
  m.venduBrut = Math.round(((m.venduBrut || 0) + prix) * 1000) / 1000;
  m.venduPart = cPartVente();
  m.budget = Math.round((m.budget + credit) * 1000) / 1000;
  return credit;
}
function cOuvrirMercato(hiver){
  cTirerRetraites(); cFixerSalaires();
  /* L'indemnité des départs de l'été entre dans la fenêtre d'été, une seule fois :
     `mercato()` ne tourne qu'à `cDemarrerSaison()`, donc l'hiver n'en a pas. */
  const vendu = hiver ? 0 : (S.venduAuto || 0);
  const venduBrut = hiver ? 0 : (S.venduBrut || 0), venduPart = S.venduPart || cPartVente();
  /* Et il se consomme : l'écran du mercato rouvre une fenêtre quand il n'en trouve
     pas (une sauvegarde d'avant le lot du mercato), et sans cette remise à zéro il
     recréditerait l'indemnité de l'été passé. */
  S.venduAuto = 0; S.venduBrut = 0;
  const b = rgBudget(Math.round((cBudget(hiver) + vendu + debutCagnotte(hiver) + vecuCagnotte() + mgrCagnotte()) * 1000) / 1000, hiver);
  const demandes = cCalerDemandes(hiver ? mgrDemandes(cTirerPrecontrats()) : (S.demandes || []));
  S.demandes = null;
  S.marche = { hiver: !!hiver, budget: b, budget0: b, idx: 0, vendu, venduBrut, venduPart,
    deck: cCibles(b, hiver), in: [], out: [], fini: false, demandes };
  if (rivVendre()) S.marche.deck = cCibles(S.marche.budget, hiver);
  S.ecran = 'cmercato'; sauver(); rendre();
}
/* CE QUI N'A PAS ABOUTI (le propriétaire, 30/12/2026 : « on n'a pas le temps de lire la raison
   pour laquelle ils sont partis et de se rappeler de quel profil c'était »). La seule porte par
   laquelle un dossier quitte la table sans signer : il est gardé tel qu'il était, avec la raison
   en court (`mot`) et ce qu'il valait face au onze ce jour-là (`ec`). */
function cRater(x, mot){
  const m = S.marche; if (!m) return;
  m.rate = (m.rate || []).concat([{ ...x, mot, ec: Math.round((cVu(x) - cMonOnze(x.poste)) * 10) / 10 }]);
  const i = m.deck.indexOf(x); if (i >= 0) m.deck.splice(i, 1);
  if (m.idx >= m.deck.length) m.idx = Math.max(0, m.deck.length - 1);
}
function cCibleCourante(){ const m = S.marche; return m && m.deck[m.idx] || null; }
/* LES ONGLETS DU MERCATO (le propriétaire, 21/12/2026 : « comme pour les offres de
   contrat, avoir les onglets pour passer d'un joueur à l'autre, plutôt que de changer
   de page à chaque fois »). On saute directement au dossier qu'on veut. */
function cVoirDossier(i){ if (S.marche && S.marche.deck[i]){ S.marche.dit = null; S.marche.idx = i; sauver(); rendreSurPlace(); } }
/* PROPOSER MOINS (le propriétaire, 21/12/2026 : « de la négociation… pour signer des
   joueurs »). Une seule tentative par dossier : son club accepte 20 % de moins, fait un
   pas (10 %), ou **raccroche** — et le joueur ira ailleurs. Ce qui pèse : ton carnet et
   la direction (`cRelais()`, borné pour qu'un bon réseau réduise le risque sans
   l'effacer), et un ancien joueur qui veut te suivre pousse son club à lâcher.
   Négocier peut aussi **débloquer** un dossier trop cher : c'est souvent là que ça sert.
   Mesuré, réseau moyen : accepté une fois sur quatre, un pas une fois sur deux,
   raccroché un peu plus d'une fois sur quatre — 10 % d'économie en moyenne contre un
   dossier sur quatre perdu. */
function cProposerMoins(){
  const m = S.marche, x = cCibleCourante();
  if (!m || !x || !x.prix || x.nego) return;
  const r = clamp(.45 + cRelais() * .12 + (x.cle === 'ancien' ? .15 : 0) + rnd(-.3, .3), 0, 1);
  const qui = x.de || "Son club";
  const r3 = v => Math.round(v * 1000) / 1000;
  m.dit = null;
  if (r >= .6){ x.prix = r3(x.prix * .8); x.nego = { issue:'ok', t:`${qui} accepte : ${sous(x.prix)}.` }; }
  else if (r >= .32){ x.prix = r3(x.prix * .9); x.nego = { issue:'pas', t:`${qui} fait un pas : ${sous(x.prix)}, pas un centime de moins.` }; }
  else {
    const t = `${qui} a raccroché. ${x.nom} ira ailleurs.`;
    jrn('mercato', t);
    cRater(x, `${qui} a raccroché : tu proposais ${sous(r3(x.prix * .8))}.`);
    m.dit = t;
    return (sauver(), rendreSurPlace('.mdit, .gens'));
  }
  jrn('mercato', `${x.nom} : ${x.nego.t}`);
  m.deck.forEach(y => { y.faisable = y.prix <= m.budget && cMasse() + y.sal <= cPlafondDur(); });
  sauver(); rendreSurPlace();
}
/* LE JOUEUR NÉGOCIE AUSSI. Au moment de signer, il peut réclamer un meilleur salaire :
   un joueur qui arrive pour être titulaire, ou un joueur libre (il n'a rien coûté à
   acheter, il le sait), le fait plus souvent. C'est une décision : accepter la nouvelle
   ligne de masse salariale, ou passer. Un ancien et un gamin du centre ne discutent pas. */
function cDemandeSalaire(x){
  if (x.demandeVue || x.cle === 'pret' || x.cle === 'ancien' || x.cle === 'centre' || cVeutPlace(x)) return false;
  x.demandeVue = true;
  const p = .22 + (x.gain >= 4 ? .15 : 0) + (x.cle === 'libre' ? .1 : 0);
  if (Math.random() >= p) return false;
  x.salAvant = x.sal;
  x.sal = Math.round(x.sal * rnd(1.12, 1.25) * 1000) / 1000;
  x.demande = true;
  return true;
}
/* RÉPONDRE SUR LE SALAIRE (le propriétaire, 23/12/2026 : « plein de joueurs demandent
   une augmentation pour signer, mais moi je ne peux pas négocier une baisse… il n'y a
   pas de couper la poire en deux, il n'y a pas de refuser »). Trois réponses à une
   demande — accepter (`cRecruter`), couper la poire en deux, tenir son salaire d'avant —
   et, sans demande, proposer moins. Une seule tentative par dossier, et le joueur peut
   partir : plus on serre, plus il risque de dire non. Ton carnet et la direction
   (`cRelais()`) aident un peu, un ancien joueur beaucoup. */
/* Le salaire minimum de la division pour ce joueur : une baisse ne passe pas dessous. */
function cSalMinDe(x){ return salaireMin(S.division || 1, x.age) * ((x.centre || x.cle === 'centre') && x.age <= 22 ? .5 : 1); }
function cRepondreSalaire(choix){
  const m = S.marche, x = cCibleCourante();
  if (!m || !x || x.negoSal) return;
  if (choix !== 'baisse' && !x.demande) return;
  if (choix === 'baisse' && (x.demande || x.cle === 'centre' || x.cle === 'pret')) return;
  const r3 = v => Math.round(v * 1000) / 1000;
  const r = clamp(.5 + cRelais() * .1 + (x.cle === 'ancien' ? .2 : 0) + rnd(-.32, .32), 0, 1);
  m.dit = null;
  x.demandeVue = true;
  let t = null;
  if (choix === 'moitie'){
    if (r >= .3){ x.sal = r3((x.sal + x.salAvant) / 2); t = `Il accepte de couper la poire en deux : ${sous(x.sal)} par an.`; }
  } else if (choix === 'non'){
    if (r >= .55){ x.sal = x.salAvant; t = `Il cède : il signera à ${sous(x.sal)} par an, comme prévu.`; }
    else if (r >= .38){ x.sal = r3((x.sal + x.salAvant) / 2); t = `Il ne lâche pas tout : ${sous(x.sal)} par an, et c'est son dernier mot.`; }
  } else {
    if (r >= .6){ x.sal = r3(x.sal * .85); t = `Il accepte de baisser : ${sous(x.sal)} par an.`; }
    else if (r >= .32){ x.sal = r3(x.sal * .93); t = `Il fait un pas : ${sous(x.sal)} par an, pas moins.`; }
  }
  if (t && x.sal < cSalMinDe(x)){ x.sal = Math.round(cSalMinDe(x) * 1000) / 1000;
    t = `Il accepte de baisser jusqu'au minimum de la division : ${sous(x.sal)} par an.`; }
  if (!t){
    const d = `${x.nom} n'a pas apprécié. Il signera ailleurs.`;
    jrn('mercato', d);
    cRater(x, choix === 'baisse' ? `Il n'a pas voulu baisser son salaire.` : `Il réclamait ${sous(x.sal)} par an, et tu n'as pas suivi.`);
    m.dit = d;
    return (sauver(), rendreSurPlace('.mdit, .gens'));
  }
  x.demande = false;
  x.negoSal = { t };
  jrn('mercato', `${x.nom} : ${t}`);
  m.deck.forEach(y => { y.faisable = y.prix <= m.budget && cMasse() + y.sal <= cPlafondDur(); });
  sauver(); rendreSurPlace();
}
/* CE QUI BLOQUE, DIT AVANT LE CLIC ET **AU CENTIME** — avec la vente qui suffirait.
   C'est la seule chose que la coquille validée demandait et que le moteur ne faisait
   pas : « ce qui bloque est écrit au centime avec la vente qui suffirait — c'est ton
   reproche des 10 000 € manquants qu'on ne voyait pas » (`v2/coquilles.html`).
   Dire « il coûte plus que ce qu'il te reste » ne sert à rien : ce qu'on veut savoir,
   c'est **combien il manque** et **qui vendre** pour le trouver. */
function cManque(x){
  if (!x) return null;
  const argent = Math.max(0, x.prix - S.marche.budget);
  const sal = Math.max(0, (cMasse() + x.sal) - cPlafondDur());
  const place = (S.equipe || []).length >= C_CAP_EFFECTIF;
  return (argent || sal || place) ? { argent, sal, place } : null;
}
/* Qui vendre pour y arriver. On ne propose que des ventes **possibles** (on ne descend
   jamais sous le onze à un poste) et on ne propose que celles qui **suffisent** : une
   liste de ventes qui ne débloquent rien était le défaut de la 1.0. */
function cVentesQuiSuffisent(x){
  const m = cManque(x); if (!m) return [];
  return (S.equipe || []).filter(j => !j.recrue && !j.pret
      && (S.equipe || []).filter(y => y.poste === j.poste).length > FORMATION[j.poste])
    .map(j => ({ j, prix: cNetVente(cPrixVente(j)), sal: cSalDe(j) }))
    .filter(v => v.prix >= m.argent && v.sal >= m.sal)
    .sort((a, b) => a.j.niv - b.j.niv)
    .slice(0, 3);
}
function cBlocages(x){
  const m = cManque(x), non = x && rgBloque(x); if (!m && !non) return [];
  const b = non ? [non] : [];
  if (!m) return b;
  if (m.argent) b.push(`Il te manque ${sous(m.argent)} de budget de transfert.`);
  if (m.sal) b.push(`Et ${sous(m.sal)} de salaires au-delà de ce que la direction tolère.`);
  if (m.place) b.push(`Ton effectif est au complet : il faut vendre quelqu'un d'abord.`);
  return b;
}
/* Le plus gros achat et la plus grosse vente du parcours, pour le livre des records. Le prix
   est en monnaie interne, la même à toutes les époques. */
function cRecordArgent(cle, nom, prix){
  if (prix > 0 && (!S[cle] || prix > S[cle].prix)) S[cle] = { nom, prix, aff:sous(prix), an:S.annee, club:S.club.nom };
}
function cRecruter(role){
  const m = S.marche, x = cCibleCourante();
  if (!m || !x || cBlocages(x).length) return;
  m.dit = null;
  const place = cVeutPlace(x), contre = role === 'titulaire' ? cPlacePrise(x.poste) : null;
  if (place && role === 'titulaire' && cPourquoiPasTitulaire()) return;
  if (place && role !== 'titulaire' && !cSeBattre(x)) return (sauver(), rendreSurPlace('.mdit, .gens'));
  if (cDemandeSalaire(x)){ jrn('mercato', `${x.nom} réclame ${sous(x.sal)} par an avant de signer.`);
    return (sauver(), rendreSurPlace()); }
  const pris = nomsPris(), prend = cRoleRecrue(x);
  // il part vraiment de chez eux, et ils comblent le trou
  if (x.de){
    const e = toutesLesEquipes().find(y => y.nom === x.de);
    if (e){
      const i = e.sq.findIndex(j => j.n === x.nom);
      if (i >= 0) e.sq.splice(i, 1);
      if (x.cle !== 'pret') quitter(x, x.de, S.club.nom);
      while (e.sq.filter(j => j.p === x.poste).length < EFFECTIF[x.poste])
        e.sq.push(jeuneDuCentre(x.poste, e, pris));
      e.force = forceEffectif(e.sq);
    }
  }
  const j = { nom:x.nom, poste:x.poste, age:x.age, niv:x.niv, pot:x.pot,
    forme:0, blesse:0, susp:0, prog:0, note:null, recrue:true, centre: x.cle === 'centre' || undefined };
  // le salaire signé est celui qu'il touche, jusqu'au bout de son contrat
  j.salV = x.sal; j.adapt = cTirerAdaptation(x);
  if (x.prix > 0) j.ancre = x.prix;
  if (x.vu != null){ j.vu = x.vu; j.vrai = x.niv; }
  cRecordArgent('recAchat', j.nom, x.prix);
  if (x.cle === 'pret') j.pret = x.de;
  j.arr = S.annee; j.tc = 0;
  j.paye = x.prix; j.fin = S.annee + cDuree(j) - (m.hiver ? 0 : 1);
  S.equipe.push(j);
  m.budget = Math.round((m.budget - x.prix) * 1000) / 1000;
  m.in.push({ ...x });
  m.deck.splice(m.idx, 1);
  if (m.idx >= m.deck.length) m.idx = Math.max(0, m.deck.length - 1);
  /* UNE RECRUE DÉRANGE LA LIGNE OÙ ELLE ARRIVE, et la cohésion du groupe : c'est la troisième
     monnaie, celle qui empêche de recruter cinq fois sans rien payer. */
  const derange = cArrivee(x.poste, prend, x.nom);
  S.liens.presse = clamp(S.liens.presse + 2.5);
  S.liens.supporters = clamp(S.liens.supporters + (x.rival ? -14 : x.passe ? -6 : x.gain >= 4 ? 3 : 1));
  if (x.rival) j.exRival = x.de;       // le soir où il les retrouve (transfuge.js)
  if (x.via) rentrerExil(x.nom);
  cSyncEffectif();
  jrn('mercato', x.cle === 'pret' ? `${x.nom} arrive en prêt ${cDe(x.de)}, jusqu'en juin.` : `${x.nom} signe${x.de ? ` (de ${x.de})` : x.cle === 'centre' ? ' (du centre)' : x.via ? ` (de ${x.via})` : " (de l'étranger)"}${x.prix ? ` pour ${sous(x.prix)}` : ', libre'}.`);
  if (x.passe && x.cle !== 'pret') cSignerDetour(x, j);
  m.dit = place && role === 'titulaire' ? cPromettre(x.nom, contre) + derange : `${x.nom} est à toi.${derange}`;
  m.deck.forEach(y => { y.faisable = y.prix <= m.budget && cMasse() + y.sal <= cPlafondDur(); });
  sauver(); rendreSurPlace('.mdit, .gens');
}
function cVendre(nom){
  const m = S.marche; if (!m || m.clos) return;
  const j = (S.equipe || []).find(x => x.nom === nom); if (!j || j.pret) return;
  if ((S.equipe || []).filter(x => x.poste === j.poste).length <= FORMATION[j.poste]) return;
  const prix = cPrixVente(j);
  /* Il va quelque part : un club qui a besoin de ce poste, sinon à l'étranger. Un
     départ sans destination, c'est un joueur qui s'évapore. */
  const pris = nomsPris();
  const cand = sansRival(toutesLesEquipes()).filter(e => e.nom !== S.club.nom
    && e.sq.filter(y => y.p === j.poste).length < EFFECTIF[j.poste] + 1
    && j.niv > (e.sq.filter(y => y.p === j.poste).sort((a, b) => b.v - a.v)[FORMATION[j.poste] - 1] || { v:99 }).v);
  const vers = cand.length ? pick(cand) : null;
  quitter(j, S.club.nom, vers && vers.nom);
  if (vers){
    vers.sq.push({ n:j.nom, p:j.poste, a:j.age, v:j.niv, t:j.pot || potDe(j.niv, j.age) });
    vers.force = forceEffectif(vers.sq);
  }
  const titulaire = cMonOnze(j.poste) <= j.niv;
  S.equipe.splice(S.equipe.indexOf(j), 1); cOublierDemande(j.nom);
  const credit = cEncaisserVente(prix);
  cRecordArgent('recVente', j.nom, prix);
  m.out.push({ nom:j.nom, poste:j.poste, age:j.age, niv:j.niv, prix, net:credit, vers: vers ? vers.nom : null, titulaire });
  /* Vendre un titulaire casse la ligne : c'est le coût, et il est plus lourd que
     celui d'une recrue. Vendre un remplaçant ne coûte presque rien — c'est
     exactement ce qu'on veut qu'un coach apprenne. */
  const perdu = cDepart(j.poste, titulaire);
  m.dit = perdu ? `${j.nom} est parti.${perdu}` : null;
  if (titulaire) S.liens.supporters = clamp(S.liens.supporters - 4);
  cSyncEffectif();
  jrn('mercato', `${j.nom} part${vers ? ` à ${vers.nom}` : " à l'étranger"} pour ${sous(prix)} : ${sous(credit)} entrent dans ton budget.`);
  m.deck.forEach(y => { y.faisable = y.prix <= m.budget && cMasse() + y.sal <= cPlafondDur(); });
  sauver(); rendreSurPlace();
}
/* Ce que la fenêtre a produit, et ce qu'elle coûtera. */
/* ================== ON VIENT TE DEMANDER TES JOUEURS ==================
   Le propriétaire, 21/12/2026 : « tu peux rajouter la vente forcée ». Les départs que
   le marché décidait pour toi (en moyenne un par été, mesuré le 04/10) deviennent des
   **demandes** : un club, un joueur, un prix. Tu acceptes, tu fais monter, ou tu
   refuses. Et le joueur a son avis : un plus grand club ou l'étranger, il veut y aller ;
   un club plus petit, il n'en a pas envie. Refuser un joueur qui veut partir le fait
   bouder une douzaine de journées (le coach le choisit moins) ; refuser un joueur qui
   voulait rester le remercie. L'argent suit la même règle que tes ventes (`cGardeVente()`). */
function cTirerDemandes(){
  if (S.mode !== 'coach') return [];
  const n = Math.random() < .6 ? (Math.random() < .55 ? 2 : 1) : 0;
  const out = [], pris = new Set();
  const eqs = sansRival(toutesLesEquipes()).filter(e => e.nom !== S.club.nom);
  for (let k = 0; k < n; k++){
    const postes = Object.keys(EFFECTIF).filter(po =>
      (S.equipe || []).filter(j => j.poste === po && !pris.has(j.nom) && !j.retraite && !j.pret).length > FORMATION[po]);
    if (!postes.length) break;
    const po = pick(postes);
    const l = S.equipe.filter(j => j.poste === po && !pris.has(j.nom) && !j.retraite && !j.pret).sort((a, b) => b.niv - a.niv);
    const star = Math.random() < .33;
    const j = star ? l[0] : (l[FORMATION[po]] || l[0]);
    if (!j) continue;
    const tit = j === l[0] || l.indexOf(j) < FORMATION[po];
    const preneurs = eqs.filter(e => j.niv > (e.sq.filter(y => y.p === po)
      .sort((a, b) => b.v - a.v)[FORMATION[po] - 1] || { v:99 }).v);
    let vers = preneurs.length ? tirerPoids(preneurs, e => Math.max(1, e.force - 35)) : null;
    if (tit && Math.random() < .5) vers = null;   // un titulaire part souvent à l'étranger
    const veut = vers ? vers.force > S.club.force + 1 || Math.random() < .3 : Math.random() < .7;
    pris.add(j.nom);
    out.push({ nom:j.nom, poste:po, age:j.age, niv:j.niv, tit,
      vers: vers ? vers.nom : null, veut,
      prix: Math.round(cPrixVente(j) * rnd(C_PRIME_DEMANDE[0], C_PRIME_DEMANDE[1]) * 1000) / 1000 });
  }
  return out;
}
/* Une demande ne passe jamais sous ce qu'on toucherait en le vendant soi-même. */
function cCalerDemandes(l){
  (l || []).forEach(d => { const j = cJoueur(d.nom), p = j ? cPrixVente(j) * 1.05 : 0;
    if (d.prix < p) d.prix = Math.round(p * rnd(1.03, 1.2) * 1000) / 1000; });
  return l;
}
function cDemandeVendre(d, t){
  const m = S.marche;
  const j = (S.equipe || []).find(x => x.nom === d.nom);
  let perdu = '';
  if (j){
    const vers = d.vers ? toutesLesEquipes().find(e => e.nom === d.vers) : null;
    quitter(j, S.club.nom, vers && vers.nom);
    if (vers){ vers.sq.push({ n:j.nom, p:j.poste, a:j.age, v:j.niv, t:j.pot || potDe(j.niv, j.age) });
      vers.force = forceEffectif(vers.sq); }
    S.equipe.splice(S.equipe.indexOf(j), 1);
    perdu = cDepart(j.poste, d.tit);
    if (d.tit) S.liens.supporters = clamp(S.liens.supporters - 4);
    /* Le plancher du groupe : sous vingt, le centre fait monter quelqu'un. */
    const e = monClub();
    if (e && S.equipe.length < PLANCHER_GROUPE){
      cSyncEffectif();
      const g = jeuneDuCentre(j.poste, e, nomsPris());
      S.equipe.push({ nom:g.n, poste:g.p, age:g.a, niv: Math.round(g.v), pot:g.t,
        forme:0, blesse:0, susp:0, prog:0, note:null, centre:true, arr:S.annee, tc:0 });
      m.centre = (m.centre || []).concat([{ nom:g.n, age:g.a }]);
    }
    cSyncEffectif();
  }
  const credit = cEncaisserVente(d.prix);
  cRecordArgent('recVente', d.nom, d.prix);
  m.out.push({ nom:d.nom, poste:d.poste, age:d.age, niv:d.niv, prix:d.prix, net:credit, vers:d.vers, titulaire:d.tit });
  m.dit = t || `${d.nom} part ${d.vers ? `à ${d.vers}` : "à l'étranger"} pour ${sous(d.prix)} : ${sous(credit)} entrent dans ton budget.`;
  jrn('mercato', m.dit); m.dit += perdu;
  m.deck.forEach(y => { y.faisable = y.prix <= m.budget && cMasse() + y.sal <= cPlafondDur(); });
}
function cDemandeRefuser(d, doux){
  const j = (S.equipe || []).find(x => x.nom === d.nom);
  let t;
  if (d.pre) return cLaisserPre(d);
  if (d.promis) t = debutPromesseTrahie(d);
  else if (d.veut){
    if (j){ j.frustre = doux ? 6 : 12; j.rancune = Math.max(j.rancune || 0, 2); if (!doux && Math.random() < .6) j.greve = true; }
    if (!doux) cBougerLigne(LIGNE_DU_POSTE[d.poste], -1.5);
    t = `${d.nom} voulait partir. Il reste, et il te le fera sentir quelques semaines.`;
  } else {
    if (j) j.forme = clamp((j.forme || 0) + 2, -5, 5);
    t = `${d.nom} n'avait pas envie de partir : il est resté, et il s'en souviendra.`;
  }
  return t;
}
function cDemande(i, act){
  const m = S.marche; if (!m || !m.demandes || !m.demandes[i]) return;
  const d = m.demandes[i];
  m.dit = null;
  if (act === 'aligne'){ const j = cJoueur(d.nom); if (!d.pre || !j || cPourquoiPasProlonger(j, true)) return;
    m.demandes.splice(i, 1); m.dit = cSignerProlongation(j, true); jrn('mercato', m.dit); cSyncEffectif(); }
  else if (act === 'ok'){ m.demandes.splice(i, 1); cDemandeVendre(d); }
  else if (act === 'non'){ m.demandes.splice(i, 1); m.dit = cDemandeRefuser(d, false); jrn('mercato', m.dit); }
  else if (act === 'plus' && !d.nego && !d.pre){
    const r = clamp(.5 + (d.veut ? .08 : 0) + rnd(-.3, .3), 0, 1);
    const qui = d.vers || "Le club étranger";
    if (r >= .62){ d.prix = Math.round(d.prix * 1.25 * 1000) / 1000; m.demandes.splice(i, 1);
      cDemandeVendre(d, `${qui} accepte de monter : ${d.nom} part pour ${sous(d.prix)}.`); }
    else if (r >= .38){ d.prix = Math.round(d.prix * 1.12 * 1000) / 1000;
      d.nego = `${qui} monte à ${sous(d.prix)}, et pas plus.`; m.dit = d.nego; jrn('mercato', `${d.nom} : ${d.nego}`); }
    else { m.demandes.splice(i, 1);
      m.dit = `${qui} a laissé tomber. ` + cDemandeRefuser(d, true); jrn('mercato', m.dit);
      m.rate = (m.rate || []).concat([{ nom:d.nom, poste:d.poste, age:d.age, niv:d.niv, prix:d.prix, vente:true,
        mot:`${qui} a laissé tomber quand tu as demandé plus. Il reste chez toi.` }]); }
  }
  sauver(); rendreSurPlace('.mdit');
}
function cFermerMercato(){
  if (mgrDernierAppel()) return;   // 23 h : un dernier appel (manager.js)
  S.bonusDossiers = 0;
  /* Les demandes laissées sans réponse valent un refus : on n'a pas rappelé. */
  if (S.marche && (S.marche.demandes || []).length){
    S.marche.demandes.forEach(d => jrn('mercato', cDemandeRefuser(d, false)));
    S.marche.demandes = [];
  }
  /* Le dossier du directeur sportif a été sur la table : il ne revient pas une
     deuxième fenêtre, qu'on l'ait pris ou non. C'est le compteur de carrière que le
     lot du 02/10 avait appris à ses dépens — une porte qui compose se vide. */
  S.dossierDS = null;
  const m = S.marche;
  if (m){
    /* Le dépassement se juge en juin (gendarme.js). D'ici là, la direction le sait déjà. */
    const trop = rgExces();
    if (trop){
      S.regul.vu = S.annee;
      S.liens.direction = clamp(S.liens.direction - 7);
      jrn('mercato', `${sous(trop)} de salaires en trop. La direction l'a noté, et ${rgNom()} regardera en juin.`);
    }
    /* NE RIEN FAIRE EST AUSSI UNE DÉCISION, et elle a son coût quand le groupe ne
       tient pas : on te reprochera de ne pas avoir bougé. */
    if (!m.in.length && !m.out.length && cRangEffectif() > S.ligue.equipes.length * .6){
      S.liens.supporters = clamp(S.liens.supporters - 4);
      S.liens.presse = clamp(S.liens.presse - 3);
      jrn('mercato', `Aucun mouvement. Personne n'a aimé ça.`);
    }
    m.fini = true;
  }
  /* UNE RECRUE N'EN EST UNE QUE DANS SA FENÊTRE (le propriétaire, 04/10/2026 : « après
     une saison au club on n'est plus une recrue »). `j.recrue` était posé à la signature
     et **jamais retiré** : l'étiquette restait à vie, et surtout `cVentesQuiSuffisent()`
     écarte les recrues — donc un joueur signé une fois ne pouvait **plus jamais** être
     proposé pour financer un achat, dix saisons plus tard. On ne peut annuler un
     transfert que dans la fenêtre où il a été conclu : c'est la règle de la 1.0
     (`p.joinedWindow`), et elle manquait ici. */
  (S.equipe || []).forEach(j => { delete j.recrue; delete j.paye; });
  cSyncEffectif();
  /* L'objectif ne se rejuge qu'en août : un président ne révise pas sa demande en
     janvier parce que tu as recruté. */
  if (!(m && m.hiver)) cPoserObjectif();
  /* Et l'été finit sur le seul écran qui ne parle pas de football — jamais à l'hiver,
     où l'on est au milieu d'une saison. */
  if (!(m && m.hiver) && S.annee > (S.vie.anVie || 0)){
    S.vie.anVie = S.annee; S.vie.fait = null; S.vie.suite = ''; S.vie.suiteAchat = '';
    S.ecran = 'cvie'; sauver(); rendre(); return;
  }
  /* La préparation est le dernier temps avant la première journée — y compris la
     première saison, où il n'y a pas d'écran de vie. Jamais à l'hiver : on est au
     milieu d'une saison. */
  if (!(m && m.hiver) && !S.prepaFaite) return cOuvrirPrepa();
  cVersSemaine();
}

/* ---------------- les mots, jamais les chiffres ---------------- */
const CMOTS = {
  president: ["Il cherche ton remplaçant.", "Il ne te défend plus.", "Il attend de voir.",
    "Il te fait confiance.", "Il te soutient publiquement.", "Il construit avec toi."],
  direction: ["La direction te contourne.", "On t'informe, on ne te demande rien.",
    "On t'écoute, parfois.", "On te consulte.", "On te suit.", "C'est toi qui décides, en haut aussi."],
  presse: ["On écrit que tu es fini.", "On ne parle de toi qu'en mal.",
    "On t'ignore.", "On te cite.", "On t'écoute.", "Tu fais les titres, et en bien."],
  supporters: ["Le stade te siffle.", "On ne te croit pas.", "On attend de voir.",
    "Le stade t'apprécie.", "Le stade t'attend.", "C'est ton stade."],
};
/* `cDire` ne lit que `CMOTS`, le vocabulaire du coach. Elle portait une branche
   `k === 'vestiaire'` qui renvoyait vers `MOTS.vestiaire`, celui du joueur·euse :
   c'est l'autre porte par laquelle la mauvaise voix entrait, et elle est devenue
   morte en même temps que la case. Retirée, pour qu'ajouter une clé à `CLIENS_VUS`
   ne la rouvre pas sans qu'on le voie. */
function cDire(k){ return CMOTS[k][bande(S.liens[k])]; }
function cDirePresident(){ return CMOTS.president[bande(S.liens.president)]; }
/* Ce que chaque jauge change, écrit sous la phrase : la règle du projet, sans quoi
   rebrancher une jauge ne se voit pas. Les seuils sont ceux du moteur. */
function cPourquoi(k){
  if (k === 'president'){
    const v = S.liens.president;
    return v >= 64 ? "Il passera l'éponge sur une mauvaise série."
      : v >= 40 ? "C'est lui qui décidera en juin."
      : v >= 22 ? "Une mauvaise série de plus et c'est fini."
      : "Au prochain bilan de quart de saison, tu peux sauter.";
  }
  if (k === 'direction') return S.liens.direction > 62
    ? "Elle peut te protéger une fois si le président lâche, elle te laisse la main sur l'argent des ventes, et elle te sort des dossiers au mercato."
    : "Elle ne s'interposera pas, elle garde sa part sur l'argent des ventes, et elle ne se fatigue pas à te trouver des joueurs.";
  if (k === 'presse') return S.liens.presse > 56
    ? "On parle de toi ailleurs : plus de clubs t'appelleront en juin."
    : "Personne ne parle de toi ailleurs — et en juin, le téléphone sonne une fois.";
  if (k === 'supporters'){
    const v = S.liens.supporters;
    return v >= 72 ? "À domicile, ils vous portent : un demi-terrain de plus."
      : v >= 56 ? "À domicile, ils poussent un peu."
      : v >= 44 ? "À domicile, ça ne pèse presque rien."
      : "À domicile, le stade vous pèse plus qu'il ne vous porte.";
  }
  return null;
}
function cDireJambes(){
  const v = S.grp.fr;
  return v > 88 ? "Le groupe est frais. Tout est possible samedi."
    : v > 72 ? "Les jambes vont bien."
    : v > 58 ? "Ils tirent un peu la langue en fin de séance."
    : v > 40 ? "Le groupe est émoussé — samedi se jouera sur les nerfs."
    : v > 22 ? "Ils sont cuits. Tu le vois à la façon dont ils marchent."
    : "Vidés. Si tu ne lâches pas du lest, ça va casser quelque part.";
}
function cDireCondition(){
  const v = cCondition();
  return v >= 4.5 ? "Ils encaissent tout : ils récupèrent vite et ne se blessent presque plus."
    : v >= 2.5 ? "Le groupe est bien préparé : ça se voit à la récupération."
    : v >= 1 ? "Un peu de fond, pas beaucoup."
    : "Aucun fond. Ils récupèrent lentement et ça casse au moindre enchaînement.";
}
function cDireObjectif(){
  const p = cPlace();
  const base = p <= S.objectif ? `${p}ᵉ pour un objectif ${S.objectif}ᵉ — tu es dans les clous.`
    : p <= S.objectif + 3 ? `${p}ᵉ pour un objectif ${S.objectif}ᵉ — ça se joue de peu.`
    : `${p}ᵉ pour un objectif ${S.objectif}ᵉ. Il faut remonter.`;
  /* Et ce qu'il demande en plus, sinon on ne le découvrirait qu'au bilan. */
  /* Les objectifs de coupe et d'Europe décident du budget de l'été prochain : ils
     doivent se lire pendant la saison, pas seulement au bilan. */
  const autres = [];
  if (S.objCoupe != null) autres.push(`au moins ${C_MOT_COUPE[S.objCoupe]} de la coupe`);
  if (S.objEuro != null) autres.push(`${motObjEuro(S.objEuro)} en Europe`);
  return base + (autres.length ? ` La direction attend aussi ${autres.join(' et ')}.` : '')
    + (S.objectifPlus === 'coupe' ? ` Et il veut la coupe.`
    : S.objectifPlus === 'europe' ? ` Et il veut l'Europe.` : '');
}
/* Ce que la saison passée a fait à l'argent du club, en mots (fiche du mercato, bilan). */
function cMotFinances(capR, capAvant, budF){
  const dc = capR / (capAvant || 1) - 1, db = budF - 1;
  const m = dc > .015 ? `la masse salariale monte de ${Math.round(dc * 100)} %`
    : dc < -.015 ? `la masse salariale baisse de ${Math.round(-dc * 100)} %` : 'la masse salariale est maintenue';
  const b = db > .015 ? `le budget de transfert prend ${Math.round(db * 100)} %`
    : db < -.015 ? `le budget de transfert perd ${Math.round(-db * 100)} %` : 'le budget de transfert ne bouge pas';
  return m + ', ' + b;
}
function cDireAxe(a){
  const v = cAxe(a);
  const b = v >= 72 ? 3 : v >= 58 ? 2 : v >= 44 ? 1 : 0;
  return {
    jeu: ["Ton équipe ne produit rien que l'adversaire n'ait vu venir.",
      "Ton équipe joue, sans surprendre personne.",
      "Ton équipe sait ce qu'elle fait, et ça se voit au tableau.",
      "Ton équipe applique des choses que personne d'autre ne fait."][b],
    groupe: ["Le vestiaire t'échappe : ce qui tombe ne se relève pas.",
      "Le vestiaire tient, sans plus.",
      "Le vestiaire absorbe les coups durs.",
      "Le vestiaire te suivrait n'importe où, et ça se répare vite."][b],
    banc: ["Tes décisions de match tombent à côté plus souvent qu'elles ne devraient.",
      "Tu décides correctement, sans génie.",
      "Tes coups du banc marchent souvent.",
      "Tu changes un match avec un changement, et ça se sait."][b],
    reseau: ["Personne ne décroche : peu de dossiers au mercato, et personne en juin.",
      "Tu as quelques numéros, et quelques dossiers quand le mercato ouvre.",
      "On te rappelle : des dossiers sur la table, et des clubs qui pensent à toi.",
      "Un numéro pour chaque situation : la table est pleine, et on t'appelle en juin."][b],
  }[a];
}
