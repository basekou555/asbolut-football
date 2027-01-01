# Absolut Coach

Jeu de simulation de carrière football, 100 % statique (HTML, CSS, JavaScript sans build), en français, inspiré des mécaniques d'Absolut Director. Deux modes : entraîneur·euse et joueur·euse, à travers sept époques (1958 → aujourd'hui) avec clubs et joueurs réels.

## Intention (dite par le propriétaire, 21/09/2026)

**Vivre une carrière, dans un contexte de football.** L'équilibre entre les deux est le sujet,
et il doit rester **impossible à trouver** : devoir sacrifier quelque chose est le plaisir du
jeu, pas son défaut. Référence assumée : *Detroit: Become Human*.

- **On ne fait rien, on choisit.** Le jeu est une suite de décisions face à des interlocuteurs
  et à une situation qui évolue. Il n'exige aucune manipulation. *Composer une équipe,
  remplacer soi-même un blessé : hors sujet.* Décider quoi faire d'un blessé (le remplaçant,
  le jeune, le faire jouer quand même, déléguer à l'adjoint), où porter l'effort entre deux
  compétitions, comment aborder un adversaire qui joue de telle manière : **c'est ça, le jeu.**
- **Chaque décision a un effet court terme et un effet long terme**, et les deux doivent se
  voir. Faire jouer le remplaçant, c'est priver le jeune d'une occasion ; ça se paiera.
- **Après les décisions vient le temps où l'on souffle** et où l'on lit ce qu'elles ont produit.
  Ce moment doit être beau et distinct — c'était la force d'Absolut Director. La fin de saison
  est un **écran-bilan** (réussites, échecs, qui veut partir, qui veut rester, la famille, le
  club, le président, les supporters), pas une liste de plus.
- **Un écran ne doit pas ressembler au précédent.** La répétition visuelle tue le rythme.
- Une session dure **30 min à 1 h par jour**. Environ **dix moments de décision par saison**
  est le bon rythme (calibré et validé).
- Le football est un terrain familier pour le propriétaire : **les chiffres ne le gênent pas**,
  tant qu'ils servent une décision. (Un jeu de foot *sans aucune statistique*, rien que des
  décisions, est une piste qui l'intrigue — à garder en tête, pas à appliquer.)
- **Une carrière doit laisser une trace.** Aujourd'hui elle en laisse trop peu : « on ne
  s'attache pas vraiment aux carrières, c'est un peu sans effet sauf quand c'est le jackpot. »
  C'est le problème de fond à résoudre.
- Le jeu est fait **pour le propriétaire seul** : pas de tutoriel, pas d'onboarding public.
- Le **mercato est sa partie préférée** du mode entraîneur·euse. Le mode joueur·euse doit
  atteindre le même niveau, **mais autrement** : il lui manque son équivalent du mercato.
- Décisions tranchées : la **coupe doit devenir jouable** (comme suite de décisions, pas de
  matchs à opérer).

## Cartographie des deux modes (26/09/2026)

Demandée par le propriétaire : « il y a pas mal de choses construites à droite à gauche et ça manque
de cohérence… j'aimerais qu'on cartographie les deux modes pour identifier les trous, qu'on voie ce
qu'on a ajouté, comment ça s'est intégré, si ça a pris la place de quelque chose qui n'est plus
pertinent, et qu'on redéfinisse l'impact des jauges. » La carte lue est publiée ici :
**https://claude.ai/artifact/Nqe4MTf49wGfaB3qCHHroU**

Mesuré sur le code en production (`c27e4ea`), quatre carrières par mode, 24 saisons chacune, rythme
temps forts : **37,3 décisions par saison en mode entraîneur·euse** (dont 29,1 rendez-vous tirés
dans 19 familles) contre **22,8 en mode joueur·euse**, dont **14,0 la même semaine d'entraînement**
— 61 % des décisions du joueur·euse sont un écran unique à cinq options.

**Les orphelins trouvés** (chacun vérifié dans le code, pas dans ces notes) :
- **L'écran de mi-temps est mort** : `coachKickoff()` n'est plus appelé qu'en mode automatique, sa
  branche manuelle pose encore `pendingChoice='halftime'`, il n'existe aucune fonction de rendu et
  la table de dispatch ne le connaît pas. Les quatre `HALFTIME_CHOICES` sont injouables.
- **Management (`stats.technique`, mode entraîneur·euse) n'a aucune lecture mécanique** : son seul
  consommateur était `ctx.management` dans le choix « recadrer le vestiaire » de la mi-temps — mort,
  et jamais alimenté de toute façon. Huit options de rendez-vous la modifient encore et la barre
  latérale promet « vestiaire, jeunes, présidents ».
- **`coachAlertsAfter()` tourne à vide** : `state.alerts` n'est plus lu côté entraîneur·euse (c'était
  le déclencheur d'arrêt d'avant les rendez-vous). Vivant et utile côté joueur·euse.
- **Les trois libellés de `TEMPOS` décrivent l'ancien jeu** (« chaque journée se joue », « 34 matchs
  par saison », « avec ta compo ») : en mode entraîneur·euse le rythme ne règle plus que le nombre de
  rendez-vous par phase (10 / 8 / 4). Ils restent exacts en mode joueur·euse.
- **Le brassard ne se choisit plus** (posé automatiquement), mais reste lu par le rendez-vous du
  capitaine — l'une des trois familles jamais tirées (avec « deux fronts » et « le symptôme »).
- **`state.focus` et `state.lastFocus`** sont morts dans les deux modes (restes du système remplacé
  par les carrefours).
- **L'argent du joueur·euse** s'accumule dans `totals.earned`, s'affiche, et n'a aucune conséquence.
- **Supporters (entraîneur·euse)** ne fait rien d'autre que +2 de pression par phase sous 3,5 ;
  **Vestiaire (joueur·euse)** n'a aucun effet sur le joueur lui-même.

**Les trous, classés** : (1) le mode joueur·euse n'a aucun interlocuteur — 19 familles contre zéro ;
(2) 61 % de ses décisions sont le même écran ; (3) quatre indicateurs ne servent à rien ; (4) le
bilan de fin de saison n'existe qu'en mode entraîneur·euse ; (5) aucune décision en cours de match ;
(6) la coupe est simulée en un coup dans les deux modes ; (7) trois familles de rendez-vous sont
injouables ; (8) les trois attributs du joueur·euse sont un seul effet à trois noms.

**En attente de décision, non livré** (branche de travail) : le départ des attributs à 5,0 et la
qualité/défaut tirés au sort. Mesuré : les saisons à zéro match disparaissent (5 carrières sur 12 en
première saison → 0) mais le niveau final passe de 7,1 à 8,1 et les titres de 3,4 à 5,6 par
carrière. Baisser le potentiel (7,8-9,6 → 6,4-8,8) n'y change presque rien : ce n'est pas le bon
levier, et il ne se trouvera pas à l'aveugle.

## Le moteur 2.0 (`v2/`, 27/09/2026)

Après la cartographie rejetée, le propriétaire a demandé de repenser le jeu de A à Z, puis a validé
sept verrous, puis les coquilles vides, puis : « **Vas-y pour le moteur** ». Livré ici : **une saison
complète jouable au vrai rythme**, sans contenu de vie ni progression d'une saison sur l'autre —
juste pour qu'il sente les dix secondes par match. `v2/index.html`, servi à **/v2/** ; la version 1.0
reste intacte à la racine. Les deux sont copiées par `vercel.json` et `.github/workflows/pages.yml`.

- **Les sept verrous tenus par le code** : (1) aucune valeur de jauge n'arrive à l'écran — le moteur
  travaille sur 0-100 et ne sort que des phrases (`dire()`, `direCorps()`, `direFraicheur()`,
  `direJambes()`, `direStaff()`) et des directions (`m.mvt`) ; les seuls chiffres affichés sont le
  score, la note de match, les minutes, les journées et le classement ; (2) un match se joue en trois
  clics ; (3) le match est simulé, pas opéré ; (4) quatre axes (`tech`, `phys`, `ment`, `spec`) ;
  (5-7) le journal (`S.journal`) est la seule mémoire, tout y passe.
- **Fichiers** : `v2/moteur.js` (état, ligue, axes, semaine, arrêts, match, journal, sauvegarde
  `localStorage` clé `ac2` avec garde de version), `v2/ecrans.js` (tous les écrans, `rendre()`
  dispatche sur `S.ecran`), **`v2/coach.js`** et **`v2/ecransCoach.js`** (le mode entraîneur·euse,
  qui réutilise la ligue, le marché, la coupe, l'Europe, le film et les notes de `moteur.js` et
  n'écrit que ce qui change), `v2/style.css` (repris des coquilles validées), `v2/coquilles.html`
  (les maquettes, gardées comme référence). `S.mode` (`'joueur'` ou `'coach'`) est choisi à la
  première étape de la création et décide de tout le reste.
- **Trois couches par axe** : `base` (la trace), `boost` (l'acquis récent, divisé par deux à chaque
  match), `plafond` (jamais lu par le joueur). `plafondReel(a) = min(plafond natif, moyenne des
  autres axes + 25)` : on n'a pas un physique à 10 avec un mental à 1.
- **Le poids d'une séance, mesuré puis calibré.** Première version : `base += .25 × r × marge × 4`
  où `r = tirage × marge` — le produit double par la marge donnait **+0,8 de base sur 34 semaines
  tout donné sur un axe**, autant dire rien. Corrigé en `BOOST_SEANCE`=9 et `TRACE_SEANCE`=.55
  appliqués à `r`. Mesuré après, six politiques, huit saisons chacune : **aucune ne domine.**
  Tout donner sur l'axe du poste (`tech` pour un milieu) donne la plus grosse trace (**+7,3**) mais
  fait jouer moins (18,9 matchs) ; ne jamais travailler fait jouer le plus (19,5 matchs, 15,4
  titularisations) et ne laisse **rien** ; deux séances puis un repos est le meilleur compromis
  (22,0 matchs, 14,9 titularisations, +4,5 de trace). Travailler le mauvais axe **et** la semaine la
  plus lourde est puni deux fois (14,1 matchs, 4,0 titularisations).
- **Le compte rendu de séance jugeait le mauvais nombre** : il lisait le rendement `r`, qui près du
  plafond ne dépasse jamais 0,5, et disait donc « pour rien » presque à chaque fois. Il juge
  maintenant le **tirage** (0,4 / 1 / 1,6) ; la proximité du plafond est une phrase à part. Mesuré :
  4 excellentes / 11 correctes / 7 pour rien par saison.
- **Le championnat avait douze clubs à trois points les uns des autres** (`FILLERS` posés à `s:0`) :
  la place finale était un tirage au sort. Chaque club de complément prend maintenant un rang propre
  (`s: rnd(-1.7, 1)`). Un club de bas de tableau finit entre la 12ᵉ et la 15ᵉ place.
- **La note ne récompensait que ce qui se marque** : un gardien finissait à 6,2 de moyenne quand un
  attaquant tournait à 6,8, et cet écart se propageait (la note nourrit la confiance du coach, donc
  le temps de jeu). Le but encaissé compte maintenant pour les postes de derrière (+1 sur un clean
  sheet, +0,35 à un but, −0,5 à partir de quatre). Mesuré après, seize saisons par poste :
  **6,3 / 6,4 / 6,5 / 6,8** et 18 à 22 matchs. Et un gardien ne délivre plus trois passes décisives
  par saison (`chancePasse` par poste).
- **L'origine est un PRESET, et il tient toute la carrière** (le propriétaire, 27/09/2026 :
  « si avant ça tout est à 50-50-50, choisir *arrivé de l'étranger* fait que je commence avec 60 en
  mental, 60 en physique et 40 en technique… c'est mon preset, ça me tient sur toute ma carrière,
  entre guillemets je peux pas descendre, j'ai toujours eu un gros mental »). Deux conséquences dans
  le code : (1) les trois origines sont en **valeurs rondes — deux axes à 60, un à 40**, le quatrième
  (celui du poste) à 50 ; rien d'autre, pour que le départ se lise d'un coup d'œil ; (2) `S.moi.socle`
  est posé à la création (`min(50 + origine, base de départ)`) et **`bougerAxe()` est la seule porte
  par laquelle un axe bouge** : une hausse est libre jusqu'au plafond, une baisse s'arrête au socle.
  L'usure, quand elle viendra, passera par là et n'aura rien de plus à savoir.
  Il avait d'abord recalé le contenu des trois : « le terrain du quartier a la technique en bas alors
  que c'est le physique qui est plus juste ; pour l'étranger c'est l'inverse, le mental en haut et la
  technique en bas, et agent en positif à la place de vestiaire en négatif ; tu as mis agent dans la
  grande académie, mets le physique à la place et mets vestiaire en positif. » Sa lecture du football
  est plus juste que la mienne : **la rue donne le geste, pas le corps préparé**, et **partir à six
  mille kilomètres est d'abord du mental**. Académie = technique + physique, mental à 40, vestiaire ;
  quartier = technique + mental, physique à 40, le stade ; étranger = mental + physique, technique à
  40, l'agent. **Un choix que j'ai fait seul** : le mental de l'académie en défaut — sans lui elle
  n'avait aucun défaut et dominait les deux autres ; c'est l'axe que dit déjà son sous-titre.
  La **qualité et le défaut tirés au sort restent libres** et peuvent tomber sur n'importe quel axe,
  y compris sur le point fort de l'origine : demandé explicitement (« avoir des défauts ça rajoute un
  peu plus de flou… sinon on peut un peu trop optimiser si on connaît ce qui fonctionne »). Le socle
  est borné par le départ réel, donc un défaut qui passe sous lui ne le contredit pas.
- **L'arbitrage de la semaine : l'immédiat contre la trace.** Le banc d'essai a trouvé un défaut que
  je n'avais pas vu — **« toujours le mental » gagnait partout** pour un joueur formé en académie
  (21,4 matchs, 15,1 titularisations et +8,3 de trace, contre 18,8 et +2,7 pour la technique), donc le
  choix de la semaine n'en était pas un. Deux causes séparées, chacune corrigée et re-mesurée :
  1. **Les deux couches répondaient à la même chose.** `boost` et `base` étaient tous deux
     proportionnels au rendement `r = tirage × marge`, donc travailler son point faible gagnait sur
     les deux tableaux. Désormais `boost += BOOST_SEANCE × tirage × acquis` (ce que tu **tiens déjà**)
     et `base += TRACE_SEANCE × tirage × marge` (la **distance au plafond**). Travailler ta force
     répond tout de suite et ne monte plus beaucoup ; travailler ta faiblesse ne se voit pas samedi
     mais reste. `BOOST_SEANCE` retombe de 9 à 3,5 puisqu'il ne passe plus par la marge. Le compte
     rendu de séance dit laquelle des deux tu viens de faire, sans chiffre.
  2. **La séance la moins chère gagnait quoi qu'elle travaille** : la vidéo coûtait −3 de fraîcheur
     quand les autres coûtaient −6 à −11. Les quatre sont alignées (−8 / −11 / −7 / −8).
- **Le fond, la contrepartie du travail physique.** Une fois les coûts alignés, le banc montrait
  « toujours le physique » **dominé partout** (13 à 15 matchs, 24 % de fraîcheur, et pas la meilleure
  trace) : la séance la plus chère n'avait aucune contrepartie. `S.etats.fond` est la réserve que
  seul le travail physique construit (+3,5 par séance, +1 pour la séance de poste, −1,5 par journée) :
  on laisse moins de jambes dans un match (`×(1 − fond×.0022)`), on récupère mieux entre deux journées
  (`+ fond×.05`) et on se blesse moins (`.05 − fond×.0006`, plancher .012). Lisible en mots dans « Ta
  situation » (`direFond()`), jamais en chiffre. Premier calibrage trop fort (+7 par séance) : le
  physique devenait le meilleur choix partout, 23,3 matchs et 96 % de fraîcheur. Mesuré après
  calibrage, 30 saisons par ligne, trois croisements origine × poste : **aucune politique ne domine**,
  et le schéma est le même aux trois — celle qui fait le plus jouer (lever le pied, 17 à 19 matchs)
  laisse presque rien (+0,6), celle qui laisse le plus de trace (l'axe faible, +8 à +9) fait jouer
  deux à quatre matchs de moins, et « deux séances puis un repos » est au milieu (18 à 21 matchs,
  +4 de trace).
- **Chaque axe a son effet long terme, et ce n'est pas « du niveau »** (retour du propriétaire,
  27/09/2026, après lecture du banc : « lorsqu'on travaille le mental, ça nous avantage plus parce
  que c'est moins fatigant… ce qu'il faut, c'est que ce qu'on peut gagner avec le mental soit un peu
  moins important que pour le reste. Et le physique qui consomme beaucoup de fraîcheur, il faut qu'au
  cours de l'année on regagne de la fraîcheur grâce à lui, sur la vitesse de récupération. Pour la
  technique, à long terme, ça peut être sur notre capacité à faire la bonne décision sur les faits
  de match. Pour le mental… encaisser les choix du coach, les faits de match, l'impact de tout ce qui
  est hors football »). Sa lecture est meilleure que la mienne : tout n'allait que dans le niveau,
  donc les quatre séances se distinguaient seulement par leur coût. Désormais **une séance = un coût
  de fraîcheur maintenant, un effet nommé plus tard** :
  | axe | ce que ça coûte samedi | ce que ça construit |
  |---|---|---|
  | **Physique** (−11) | le plus cher | **le fond** : on récupère plus vite, on laisse moins de jambes dans un match, on se blesse moins |
  | **Technique** (−8) | cher | **le geste** : `choisirMoment()` ajoute `(tech−50)×.005` à **tous** les faits de match (et `×.009` quand le fait est déjà technique, sans double compte) |
  | **Au poste** (−8) | cher | **ta place** : `monStatut()` ajoute `(spec−50)×.09`, en plus du poids que `spec` a déjà dans `niveau()` |
  | **Mental** (−7) | le moins cher | **encaisser** : `encaisse()` (−1 à +1) amortit l'aléa **défavorable** de la note (`aleaNote()`), la chute de confiance du coach après un mauvais match, et les effets négatifs des arrêts sur les liens. Jamais les gains. |
  Et `rende` fait suivre la récompense au coût, exactement comme il le demandait : physique 1,15,
  technique et poste 1, **mental 0,85**. Le compte rendu de séance compare au rendement de sa propre
  séance, pas à un barème commun.
  Deux coefficients ont dû être relevés après une première mesure : la technique à `.0028` ne
  changeait la réussite des faits que de trois points, invisible dans le bruit (et donc pour le
  joueur) ; le poste à `.055` ne pesait que +0,28 de crédit face à un seuil à 1,5. Mesuré après,
  40 saisons par ligne, trois croisements : **aucune politique ne prend à la fois les matchs et la
  trace** — l'or des matchs va à « deux séances puis un repos » (18 à 21 matchs) et l'or de la trace
  à l'axe faible de l'origine (+8 à +10), et l'effet technique se voit enfin où il doit se voir
  (étranger attaquant, technique à 40 : **38 % de faits réussis** en la travaillant contre 30 à 34 %
  autrement). Le mental retombe à la moyenne quand il n'est pas l'axe faible (+3,9 contre +8,2 pour
  la technique chez l'étranger). Quatre phrases de plus dans « Ta situation » (`direFond()`,
  `direGeste()`, `direEncaisse()`, `direCorps()`), toujours sans un chiffre.
  **Limite connue du banc** : il ne joue qu'une saison, donc il sous-estime structurellement tout
  entraînement (le coût est immédiat, le gain différé). C'est écrit sous le tableau. Le vrai test
  viendra avec l'intersaison.
- **Ta place se dispute à des gens, pas à un nombre** (le propriétaire, 27/09/2026 : « pour le poste,
  ce qui peut être plus juste, c'est de se dire que plus on est fort au poste, plus on a de chances
  d'être titulaire **par rapport à ses concurrents**, aux autres joueurs du même poste. C'est une
  stat que le coach peut prendre en compte »). `monStatut()` comparait `niveauJour()` à
  `S.club.force + rnd(-4,4)` — un nombre abstrait. Désormais `S.concurrents` porte **un rival pour un
  gardien, deux pour les autres postes**, chacun avec un nom, un niveau (le titulaire en place démarre
  2 à 7 points **au-dessus** de la force du club, le second est à portée), une forme qui dérive
  (`vivreConcurrents()`, rappel vers zéro, borné à ±5) et un risque de blessure (3,5 % par journée) —
  et une absence t'ouvre la porte, ce qui est une des vraies façons d'entrer dans le onze.
  `valeurAuPoste()` rassemble ce que le coach regarde (niveau du jour, `spec` à `.09`, sa confiance,
  l'âge) et se mesure au meilleur rival disponible : au-dessus tu joues, à moins de 2,5 ça se joue à
  pile ou face, au-delà de 8 tu n'es pas dans ses plans. `direPlace()` et `concurrenceHTML()` le
  disent par leur nom, sur l'écran de la semaine : « Bamba est largement devant toi · Ferreira est à
  l'infirmerie ». **Effet secondaire mesuré, et important** : « toujours lever le pied » n'est plus
  la meilleure politique nulle part (11 à 14 matchs, contre 15 à 18 pour « deux séances puis un
  repos ») — quand il faut dépasser quelqu'un, ne rien travailler te laisse derrière lui.
- **LE MENTAL EST UNE RÉSERVE QUI SE VIDE ET QU'ON RECHARGE** (le propriétaire, 27/09/2026, après
  avoir jugé ma première version invisible : « le mental doit encaisser tous les mauvais choix. Il y
  a un fait de match, je tire au lieu de faire la passe, ça me retire un point. Un fait extérieur au
  foot, une mauvaise nouvelle, je perds un point. **Si je veux les regagner, il faut que je
  m'entraîne.** Et plus le mental est fort, moins les événements ont d'effet »). Sa définition est
  meilleure que la mienne, qui amortissait un aléa (`aleaNote()`) que le joueur ne voit jamais.
  Trois règles, et une seule porte : `coutMental(pts, raison)`.
  1. **Il se dépense.** Un fait de match raté coûte 1,1 (1,8 si le moment était chaud), perdre le fil
     2, une note sous 5,6 coûte 1,7, un rouge 2,2, une blessure 2,2, et les arrêts qui portent un
     `axes.ment` négatif passent par la même porte. Chaque perte garde **sa raison**, affichée après
     le match : « Tu rumines : « Presser », à la 85ᵉ, un match que tu voudrais oublier. »
  2. **Plus il est haut, moins il descend** : `perte × (1 − clamp(encaisse(), −.5, .8))`. Le mental
     amortit sa propre usure, exactement comme il le demandait.
  3. **Seule la séance mentale le répare vraiment.** `S.moi.pic` retient le plus haut atteint par
     chaque axe ; tant que la réserve est sous son pic, la séance mentale rend `REPARE_TETE`=2,6 par
     séance au lieu des 0,2 de la trace ordinaire — **retrouver la tête qu'on avait est rapide,
     devenir plus solide qu'on ne l'a jamais été reste lent.** Une petite récupération naturelle
     (+0,12 par journée, jamais au-delà du pic) empêche la spirale sans rendre la séance inutile.
  **Deux pièges trouvés à la mesure, et comment ils ont été fermés** :
  - *La spirale.* Le mental comptait dans `niveau()` (jusqu'à .30 du poids d'un gardien), donc chaque
    coup dur faisait perdre la place, et ne plus jouer coûtait encore du mental : mesuré, **6 à 13
    matchs par saison au lieu de 15 à 18**, et « toujours le mental » redevenait la seule politique
    tenable. Le retirer complètement de `niveau()` était pire — il compensait l'axe faible de
    certaines origines, et un défenseur du quartier tombait à **4,5 matchs et 3,4 de moyenne**. La
    solution : **`niveau()` lit `pic.ment`** (ce que tu vaux quand tu vas bien) et la réserve du
    moment ne pilote que la pression, l'amorti et la lucidité. Les quatre poids du poste restent
    intacts, donc tout le calibrage antérieur aussi. Et **rester sur le banc ne coûte plus de
    mental** : c'était le bout qui refermait la boucle sur elle-même.
  - *Le calibrage croisé.* Récupération naturelle posée à +0,35 alors que les coûts venaient d'être
    divisés par deux : la réserve ne descendait plus du tout, aucune séance de réparation ne se
    déclenchait en une saison entière. Mesuré après correction (30 saisons par ligne) : sans
    entretien le mental perd **8 à 13 points** sur une saison ; « toujours le mental » le remonte
    au-dessus du départ avec **11,2 séances de réparation**, et ne domine pas pour autant (15,5
    matchs contre 17,3 pour « toujours ton poste »).
  Le **banc d'essai** sépare désormais les deux natures : la colonne **trace** ne compte que ce qui
  se construit (technique + physique + poste) et la colonne **tête** montre la réserve restante.
  Trois colonnes, trois gagnants différents — la tête à « toujours le mental » (67 contre 57-60), la
  trace à « toujours la technique » (+7,7), les matchs à « toujours ton poste » (15,8).
  Ce que la première version avait apporté et qui **reste** : un fait de match est `chaud` quand vous
  êtes menés après la 55ᵉ ou dans une fin à un but près, le contexte s'affiche avant le clic suivi de
  `direTete()`, la pression coûte 12 points de réussite amortis par le mental, et perdre le fil
  s'écrit dans le film du match.
- **Une première saison jouée par le propriétaire, et six corrections** (27/09/2026, en gardien :
  « franchement c'est pas mal, mais ça manque de contenu »). Chacune est traitée ci-dessous.
  1. **Un effectif nommé et stable.** `S.equipe` porte dix coéquipiers avec un nom, un poste, un
     niveau, un âge et une **relation** avec toi qui dérive d'une journée à l'autre ; l'un d'eux est
     un jeune qui `monte`. Sans eux, « un coéquipier progresse », « ça se tend avec ton attaquant »
     et les notes du match n'avaient personne de qui parler — `coequipier()` tirait un nom au hasard
     à chaque ligne, donc les gens changeaient d'un match à l'autre.
  2. **Douze familles d'arrêts au lieu de quatre, et une anti-répétition qui marche.** « L'événement
     du kiné apparaît un peu tout le temps » : `ouvrirArrets()` faisait `pick()` sur les familles
     applicables, sans mémoire, et celle qui l'est toujours sortait sans cesse. Deux garde-fous : les
     **trois derniers genres** sont écartés, et le tirage est **pondéré par le nombre de passages**
     (`1/(1+n)^1,8`). Les nouvelles familles viennent de ses exemples : `rival` (ton concurrent a fait
     une séance énorme — tu restes une heure de plus, tu vas lui demander, tu laisses couler),
     `jeune` (le gamin progresse — tu passes du temps avec lui ?), `tension` (ça se tend avec un
     coéquipier nommé, dont la relation est passée sous 44), `agent` (il t'appelle, il bouge ou il
     attend juin), `coachPlan` (la vidéo et le retard d'une demi-seconde), `capitaine` (la réunion
     sans le staff), `serie` (quatre matchs sans se reconnaître), `famille`, `supporters`. Les
     familles qui visent quelqu'un portent `sujet()` et leurs textes sont des fonctions qui le
     **nomment**. Mesuré, 50 saisons : **18,1 arrêts par saison**, douze familles vues, la plus
     fréquente à **13 %** et le kiné retombé à 5 %.
  3. **Les notes des coéquipiers.** « On ne connaît pas la note de ses coéquipiers, du coup on ne sait
     pas si on a fait un bon match par rapport à l'ensemble de l'équipe. » `notesEquipe(m)` note tous
     ceux qui ont joué, l'écran les classe, marque la tienne, et `m.jugement` tranche en une phrase
     (« Le meilleur des tiens ce soir », « Sous le niveau de tes coéquipiers »).
  4. **Les notes osent les extrêmes.** « On fait quasiment que des matchs corrects… on peut appuyer
     un peu plus sur l'impact des faits de match sur la note, avec un point en plus ou en moins. »
     Un fait de match vaut désormais **0,95** au lieu de 0,3 ; perdre le fil coûte 0,7. Mesuré sur 600
     notes : médiane **6,1**, dixième centile **4,6**, quatre-vingt-dixième **8,1**, et **15,5 % de
     matchs sous 5,0** contre **17,5 % au-dessus de 7,5**. Il y a enfin des soirs de gala et des soirs
     qu'on veut oublier.
  5. **Un gardien ne rentre pas en cours de match.** « Normalement on ne fait pas de changement de
     gardien pendant les matchs. » Un gardien sur le banc a désormais **5 % de chances d'entrer**, et
     seulement pour la vraie raison : le titulaire sort blessé. Mesuré : 18 entrées sur 355 journées
     passées sur le banc.
  6. **« Ta situation » porte ses libellés.** « Les icônes, on ne sait pas toujours ce que ça
     représente, il y a plein d'infos. » Chaque ligne annonce de quoi elle parle (LE COACH, TON
     AGENT, TA PLACE, FRAÎCHEUR, TON FOND, TON GESTE, TA TÊTE…) et elles sont rangées en trois blocs :
     **les gens**, **ton corps**, **ton jeu**.
  Et, demandé dans la foulée : le **classement affiche les victoires, nuls et défaites** à côté des
  points, des journées et de la différence de buts.
  **Un piège d'outillage à retenir** : `io.open(p,'w')` vide le fichier *avant* que `write()`
  échoue — une erreur d'encodage a donc effacé `v2/ecrans.js` en entier. Les écritures de fichier
  passent maintenant par un temporaire suivi d'un `os.replace`.
- **Le contexte de l'équipe, et une fiche qui se lit** (le propriétaire, 27/09/2026, après la
  deuxième passe : « le bilan est cool. Ça manque un petit peu de clarté dans la page Ta situation.
  Et on a peu d'infos liées au reste de l'équipe : ça peut être cool d'avoir les moyennes de notes
  des autres joueurs, ce genre d'infos, ça apporte un peu plus de contexte à la situation »).
  - **`effectifHTML()`** : un repli qui liste tout le monde — coéquipiers, rivaux à ton poste et toi —
    **classé par moyenne de saison**, avec le nombre de matchs notés, l'âge, l'état de la relation en
    mots (`motRelation()` : proche, en bons termes, correct, un peu froid, tendu), et les marques
    utiles (*toi*, *ton poste*, *il monte*, *à l'infirmerie*). `notesEquipe()` accumule `sum`/`nb`
    sur chaque joueur pour que la moyenne existe. Ouvrable depuis l'écran de la semaine **et** depuis
    le bilan de fin de saison.
  - **« Ta situation » devient une fiche** : les libellés empilés au-dessus de chaque phrase
    hachaient la lecture. Désormais un nom à gauche, la phrase en face (une seule colonne sous
    430 px), trois sections — **Autour de toi**, **Toi**, **Ce qu'on sait de toi** — et le doublon
    de « Ta place » disparaît de l'écran de la semaine puisqu'il est dans la fiche.
- **L'ENTENTE SE JOUE PAR LIGNE, ET ELLE CHANGE LE FOOTBALL** (le propriétaire, 27/09/2026 :
  « il y a une petite réserve sur la relation avec chaque joueur individuellement. J'ai peur que ça
  fasse beaucoup et que ça ait peu d'impact… soit chaque ligne fait la moyenne de la relation du
  vestiaire, et du coup ça peut monter et descendre. Soit il n'y a pas vraiment de ligne, et ce
  qu'on fait a un impact global sur la note du vestiaire »). Sa réserve était juste : dix relations
  individuelles étaient **dix nombres invisibles** qui ne servaient qu'à déclencher un arrêt. Un
  effet purement global, lui, perd les noms — donc les histoires. La **ligne est le bon grain**, à
  une condition que j'ai posée en acceptant : qu'elle change **le football**, pas seulement une
  jauge. Sinon ce serait un nombre de plus.
  - **Trois ententes** (`S.lignes = {def, mil, att}`, 0-100, jamais à l'écran) ; **le vestiaire
    n'est plus une jauge, c'est leur moyenne** (`vestiaire()`). `S.equipe[].rel` a disparu.
  - **Un effet de match par poste, et pas le même** (`LIGNE_CLE`) : gardien et défenseur encaissent
    avec la **défense** (l'entente entre dans la seule espérance de buts encaissés, `ent × .08`,
    à comparer aux 2,4 de l'avantage du terrain) ; le milieu passe décisif s'il trouve l'**attaque**
    (`chancePasse × (1 + ent × .012)`) ; l'attaquant marque si le **milieu** le trouve (`chance`,
    même facteur). Mesuré, 60 saisons par ligne, entente forcée à 25 puis à 80 : le gardien passe de
    **2,03 à 1,91 but encaissé** par match et le défenseur de **2,05 à 1,80** ; le milieu de **7,9 à
    13,1 passes** décisives par saison pleine ; l'attaquant de **14,1 à 26,3 buts**. Sur l'amplitude
    réellement atteinte en jeu (5ᵉ-95ᵉ centile : **36 à 73**, moyenne 54, σ 11), ça fait ±20 %.
  - **Ce qui les fait bouger** : ta note nourrit **ta** ligne (±1,4), la défense répond de ce qu'elle
    encaisse, l'attaque de ce qu'elle marque, le milieu du résultat — que tu aies joué ou non ; une
    dérive d'une journée à l'autre avec rappel de 1 % vers 50, et les arrêts. Trois familles visent
    une ligne (`rival`, `jeune`, `tension`) : **31 % des arrêts** mesurés. `tension` se déclenche
    sur la ligne la plus basse (**sous 44 : 14 à 17 % des semaines**) et lui donne un visage, le plus
    ancien de la ligne — déterministe, pour que ce soit le même tant que ça va mal.
  - **Chaque ligne a son vocabulaire** (`MOTS_LIGNE`, six bandes × trois lignes) : la première
    version en partageait un seul, et les trois lignes affichaient souvent la même phrase — de quoi
    conclure qu'elles ne servent à rien. Une section **Les trois lignes** dans la fiche, avec
    l'enjeu écrit en face de celle qui te sert (« Plus ils te trouvent, plus tu marques »), et les
    mouvements de ligne dans « Ce que ça change » après le match.
  - **Une migration, pas une remise à zéro** (`VERSION` 5 → 6) : il était en train de tester la
    version déployée. `charger()` reconstruit les trois lignes depuis la sauvegarde v5 — le
    vestiaire qu'il avait, nuancé de moitié par ce que valait chaque ligne en relations
    individuelles — puis efface `liens.vestiaire` et les `rel`. Vérifié sur une vraie partie v5 de
    onze matchs : reprise à la 17ᵉ journée, saison terminée sans erreur.
  - **Rien d'autre n'a bougé** : banc d'essai rejoué avant/après (40 saisons par ligne, trois
    croisements), aucune politique ne prend à la fois les matchs et la trace, « deux séances puis un
    repos » reste devant sur les matchs (16,7 / 16,6 / 13,5 contre 16,8 / 15,4 / 13,1 avant).
- **Les mots du joueur, et un écran qui tient** (le propriétaire, 27/09/2026, après une
  deuxième partie en milieu de terrain : « le rythme, il est cool… le fait de faire un
  entraînement par semaine, on voit bien l'effet que ça a sur ton match, et c'est bien expliqué,
  surtout… la mécanique du moteur de base, elle est assez juste »). Deux reproches précis, tous
  deux traités.
  1. **« Le fond, le geste, la tête, comme appellation, c'est pas très clair, et je crois ne pas me
     souvenir de ce que ça représente. Je comprends pas pourquoi on a des mots différents. »**
     Il avait raison : les quatre axes portent déjà un nom sur l'écran de la semaine, et j'en avais
     inventé d'autres à côté. Ses renommages, appliqués tels quels : **corps → blessure**
     (`direCorps()`, ce qui te fait mal), **fond → ton corps** (`direFond()`, tenir et récupérer),
     **geste → technique**, **tête → mental**. Les phrases de `direFond()` ne disent plus « fond »
     et les pastilles des séances non plus (« ton corps : tu tiens et tu récupères », « la technique,
     sur les faits de match »). Et **chaque icône est celle de la séance qui nourrit la chose** —
     ⚽ la technique, 💪 le corps, 🧠 le mental — pour qu'on n'ait jamais à deviner ce qu'une icône
     représente. Sonde sur les six écrans du 2.0 : plus aucun ancien libellé à l'écran.
  2. **« L'écran, il est quand même très long… si on a les bons icônes et mis dans la bonne forme,
     plutôt que tout faire par ligne, ça peut permettre de faire de la place. »** Et l'ordre qu'il
     veut : « ta situation doit être la première chose qu'on voit, ensuite les choix qu'on doit
     faire, et après les autres informations — l'équipe d'abord, ensuite le classement qui est plus
     annexe. »
     - **L'écran de la semaine suit cet ordre** : `situationHTML(true)` ouvert en tête, puis la
       carte des séances, puis l'effectif, puis le classement.
     - **« Ta situation » passe de quatorze lignes à des cases** (`.sit`), deux colonnes sur un
       téléphone. En **colonnes CSS et non en grille** : dans une grille, la rangée prend la hauteur
       de sa case la plus haute, et une phrase de trois lignes en gonflait deux. Mesuré à 430 px,
       même carrière : **971 → 651 px (−33 %)**.
     - **L'effectif passe en tuiles rangées par ligne** : trois blocs (défense, milieu, attaque),
       deux tuiles par rangée, chaque bloc portant l'entente de sa ligne — là où elle a enfin des
       noms. À trois tuiles par rangée les noms se coupaient (« Dos San… ») : `minmax(142px)`.
       Mesuré : **771 → 549 px (−29 %)**, et la page entière tout dépliée **4 123 → 3 617 px**.
     - **Les trois ententes ne sont plus dans la fiche** : seule **celle qui te sert** y reste, avec
       son enjeu et un liéré d'or ; les deux autres sont dans l'effectif, avec les joueurs.
     - **Ce qui n'a pas été touché** : les six cartes de séance, qui font à elles seules le tiers de
       l'écran. C'est exactement ce qu'il vient de dire aimer (« c'est bien expliqué, surtout,
       l'effet que ça a sur ton match ») : raccourcir là aurait coûté ce qu'il garde.
- **VINGT-DEUX JOUEURS, ET DES TROUS QUI SE BOUCHENT** (le propriétaire, 27/09/2026 : « il me
  faut au moins 18 joueurs voire 22, parce que là s'il y a des blessures, des suspensions, il y a
  des trous dans l'équipe »). Le groupe était un onze pile (`PLAN = {G:1, D:4, M:4, A:2}`) : un
  blessé laissait littéralement une case vide, et `notesEquipe()` notait tout le monde avec 12 % de
  chance de ne pas avoir joué — dix à dix-sept notes pour un match à onze.
  - **`EFFECTIF = {G:3, D:7, M:7, A:5}`** (22, toi et tes rivaux compris) et **`FORMATION =
    {G:1, D:4, M:4, A:2}`** (le onze). `NOMS` passe de 16 à 40 : il en faut vingt et un distincts.
  - **Chaque coéquipier vit** (`vivreEquipe()`) : une forme qui dérive, 2,8 % de blessure et 1,3 %
    de suspension par journée. Mesuré : **1,8 absent en moyenne**, aucun absent 17 % des semaines,
    trois ou plus 29 %.
  - **`onzeDuJour(statut)` aligne le onze** parmi les valides et **mesure ce que l'infirmerie
    coûte** : chaque titulaire est comparé à celui qu'il remplace, rang par rang, et l'écart
    étalé sur onze entre dans `nous`. Mesuré : **−0,4 de force en moyenne, −4 au pire** — à
    comparer aux 2,4 de l'avantage du terrain. Un groupe profond absorbe, un groupe court paie.
    *Première version fausse* : je comparais les **sommes** des deux onze, donc un absent comptait
    pour tout son niveau et le onze perdait jusqu'à **onze points de force** pour trois blessés.
  - **`ROTATION` = 3,5** : sans tirage, le onze se choisissait strictement au niveau et **un tiers du
    groupe finissait la saison à zéro match** — vingt-deux joueurs dont onze décoratifs, c'est-à-dire
    le problème d'avant déguisé. Le même tirage sert au onze réel et au onze idéal, pour que
    l'écart ne mesure que l'infirmerie. Mesuré après : **1,1 joueur à zéro match** (le troisième
    gardien, en général), du moins utilisé au plus utilisé : 0 à 33 matchs.
  - **Seuls les onze titulaires sont notés** : **11,2 notes par match** au lieu de 10 à 17.
  - **À l'écran** : deux cases dans la fiche — **L'infirmerie** (qui manque, nommé) et **Le
    groupe** (ce que ça coûte au onze) — et les tuiles des absents grisées, marquées 🩼 ou 🟥.
    `direProfondeur()` tient compte du nombre d'absents : « quatre absents » à côté de « le onze est
    au complet » se lisait comme une contradiction, alors que c'est exactement ce qu'un groupe de
    vingt-deux est censé faire ; il dit maintenant « le groupe absorbe ».
  - **Migration 6 → 7** : le groupe est **complété poste par poste** depuis la sauvegarde existante,
    sans doublon de nom. Vérifié sur une vraie partie v6 (13 joueurs, 17ᵉ journée) : 22 joueurs
    après, lignes conservées, saison terminée sans erreur.
  - **L'équilibre ne bouge pas** : banc d'essai rejoué, « deux séances puis un repos » reste devant
    sur les matchs (17,3 / 16,3 / 15,2) et aucune politique ne prend à la fois les matchs et la trace.
- **Quatre retours de partie, quatre corrections** (le propriétaire, 27/09/2026).
  1. **« "Le geste sort le plus souvent", c'est mal formulé ; ce que tu essayes de dire, c'est
     *tu fais le bon geste au bon moment*. »** C'était exactement ça, et sa phrase est meilleure :
     la technique ne se juge pas à l'entraînement mais à l'instant où il faut la sortir. Les quatre
     bandes de `direGeste()` sont réécrites sur ce modèle.
  2. **« Il y a un onglet attaque à côté de le club, le vestiaire, etc., j'ai pas trop compris ce
     qu'il faisait là. »** La case de ta ligne portait le **nom de la ligne** en libellé, donc elle
     se lisait comme une jauge de plus — et pour un milieu c'était « L'ATTAQUE », ce qui n'a aucun
     sens à côté de « LE CLUB ». Le libellé devient **« Ta ligne »** et la phrase dit laquelle :
     « Avec l'attaque : un appel, un ballon. Plus tu les trouves, plus tu passes décisif. »
  3. **« Dans l'onglet effectif il n'y a pas la colonne des gardiens. »** Ils étaient fondus dans
     la défense, dont ils partagent bien l'entente mais pas le poste. L'effectif a maintenant
     **quatre groupes** (`GROUPES`) — gardiens, défense, milieu, attaque — et l'entente reste
     affichée sur les trois lignes.
  4. **« J'ai une note alors que j'ai pas joué de match… il devrait y avoir que 11 joueurs ou 13
     avec les remplaçants. »** Mesuré sur la version qu'il jouait : la liste de notes allait de
     **6 à 13 entrées** (l'ancien `notesEquipe()` notait tout l'effectif avec 12 % de chance de
     sauter quelqu'un). Le passage à vingt-deux l'avait déjà ramenée au onze ; il restait trois
     défauts, tous corrigés et re-mesurés sur 2 720 matchs, quatre postes, la moitié des carrières
     forcées sur le banc :
     - un poste à court laissait le onze à **neuf ou dix** : on fait monter quelqu'un d'un autre
       poste (la pénalité de −7 reste). **Un joueur de champ peut aller dans les buts, l'inverse
       jamais** — sans cette règle, douze matchs à deux gardiens ;
     - `moyenneNotes()` renvoie **6 quand on n'a aucune note**, commode pour les calculs mais le
       bilan en parlait comme d'une moyenne réelle. `S.bilan.note` vaut `null` à zéro match, et les
       trois textes du bilan ne se déclenchent plus sur ce 6 inventé (16 saisons à zéro match
       vérifiées) ;
     - garde-fou doublé dans `notesEquipe()` : tu n'entres dans les notes que si `m.minutes`.
     Résultat mesuré : **11 notes quand tu ne joues pas, 12 quand tu entres**, jamais autre chose,
     et **zéro note sans avoir joué** sur 2 720 matchs.
- **LE GROUPE VIT : DIX-HUIT CONVOQUÉS, UNE RÉSERVE, DES CHANGEMENTS** (le propriétaire,
  27/09/2026 : « un groupe c'est 18 joueurs, donc sur une équipe de 22 on peut dire qu'il y a
  toujours 4 absents du groupe… ceux qui sont pas dans le groupe, s'ils sont pas blessés ou
  suspendus, ils jouent avec la réserve, donc ils ont du temps de jeu et une note, mais elle n'a
  pas le même impact… l'entraîneur à chaque match fait des changements, au moins 3, parfois
  jusqu'à 5… une équipe qui perd va faire des changements plus tôt et des changements tactiques,
  là où une équipe qui gagne va faire rentrer des joueurs frais »).
  - **`TAILLE_GROUPE` = 18.** `equipeDuJour()` remplace `onzeDuJour()` et rend quatre listes :
    le **onze**, le **banc** (7), la **réserve** (les 4 laissés à la maison et valides) et les
    **absents**. Le choix du coach est `niveau du jour + rotation − rancune`.
  - **`planChangements()`** : trois entrées entre la 45ᵉ et la 68ᵉ (25 à 45 minutes), une ou deux
    en toute fin (5 à 15). **Menés**, on change plus tôt (−6 à −12 minutes) et on fait entrer
    devant ; **devant**, on renforce derrière et on sort **les jambes** les plus usées. Le gardien
    ne sort que blessé (5 %). Mesuré : **3 à 5 changements**, les trois premiers à la 57ᵉ en
    moyenne, les suivants à la 79ᵉ.
  - **Tu es une ligne du onze ou du banc comme les autres** : ton temps de jeu sort des mêmes
    changements. Mesuré : tu entres **71 %** des fois où tu es sur le banc, et tu **sors avant la
    fin 22 %** de tes titularisations (84 minutes en moyenne). *Première version* : « qui sort »
    était strictement le moins bon, donc tu ne sortais **jamais** (14 fois sur 900
    titularisations) ; un tirage de ±4 et la fraîcheur ont réglé ça.
  - **Sortir tôt est une vexation** : `vexer()` pose une `rancune` (2,2, qui s'estompe de 45 % par
    journée) retranchée du choix du onze suivant — « un joueur qui sort peut en vouloir au coach,
    donc il a moins de chances de jouer le match suivant ». Pour **toi**, une sortie avant la 62ᵉ
    coûte du mental et un point de confiance du coach, avec sa raison affichée.
  - **La réserve fait exister les jeunes** : `sumR`/`nbR` à part, une note affichée sous « Avec la
    réserve » après le match, et un effet **trois fois moindre sur la forme** (×.3 contre ×.9) —
    c'est la route lente vers le groupe, et elle existe. **La forme est désormais portée par les
    notes** (persistance .82 au lieu de .75), donc une bonne série en réserve finit par ouvrir la
    porte. Mesuré : **plus aucun joueur à zéro note** en fin de saison.
  - **Les remplaçants sont notés**, avec leurs minutes à l'écran, et leur note est amortie vers la
    moyenne selon le temps joué (×1 au-dessus de 70 minutes, ×.72 au-dessus de 30, ×.45 en
    dessous) : un joueur entré à la 80ᵉ ne fait ni un 10 ni un 3. Mesuré : **14 à 16 notes par
    match** (11 titulaires + 3 à 5 entrants), contre 11 à 12 avant.
  - **Les changements sont dans le film du match** (`m.chgVus`, en noms : sérialiser les objets du
    groupe en aurait fait des copies au rechargement).
  - **Deux bugs trouvés en route** : `m.res` était posé **après** `notesEquipe(m)` qui le lit, donc
    le bonus de victoire sur les notes des coéquipiers valait toujours zéro ; et `coequipier()`
    tirait un nom au hasard dans `NOMS` pour dire qui avait marqué — donc un buteur qui ne joue
    même pas au club. `surLeBanc()` prend quelqu'un qui est **réellement sur le terrain à cette
    minute**. Mesuré : **0 but sur 1 822** attribué à un inconnu.
- **LE 10 REDEVIENT RARE** (le propriétaire, 27/09/2026 : « s'il y a deux ou trois faits de match,
  il arrive parfois qu'on ait une note de 10, et le 10 ça doit quand même rester rare… le premier
  fait vaut un point, le deuxième 0,75, le troisième 0,5. Ça évite d'avoir une note de 10 si on
  met un doublé dans un match »). Sa table appliquée telle quelle (`POIDS_FAIT = [1, .75, .5,
  .35]`), symétrique pour les faits ratés, et **la même logique aux buts** (`POIDS_BUT = [.7, .5,
  .35, .25]`) puisque c'est le doublé qu'il nomme. Mesuré sur 1 207 de tes notes : 10ᵉ centile
  **4,7**, médiane **6,3**, 90ᵉ **8,1** — inchangés — mais le **maximum tombe de 10 à 9,8** et les
  notes à 9,5 et plus ne sont plus que **0,9 %**.
  **Migration 7 → 8** : rien à reconstruire, seulement `rancune`, `sumR` et `nbR` à poser.
  Vérifié sur une vraie partie v7 (17ᵉ journée) : reprise et saison terminée sans erreur.
- **NE PAS JOUER ÉTAIT UNE IMPASSE** (le propriétaire, 27/09/2026 : « j'ai joué 4 matchs alors que
  c'est au moins la 22ᵉ journée… je sais pas trop quoi faire pour entrer dedans… soit j'ai mon
  agent qui vient me voir, soit il y a des discussions avec le coach… ça doit amener des
  événements hors football pour compenser le fait qu'au niveau football il se passe pas
  grand-chose. Étant donné que je ne suis même pas dans le groupe le week-end, ce serait bien
  qu'il y ait des trucs positifs comme le temps avec la famille »). Mesuré avant de toucher à quoi
  que ce soit, 120 carrières par poste : une saison à **six matchs ou moins** arrivait dans **3 %**
  des carrières de milieu — et dans **63 %** de celles de gardien. Son cas n'était pas isolé,
  c'était la queue de la distribution, et elle n'avait aucune issue.
  - **La spirale du coach, fermée.** Ne pas jouer faisait baisser `S.liens.coach` de .5 par
    journée, or `coach` pèse .16 dans `valeurAuPoste()` : donc on jouait encore moins. Exactement
    la spirale du mental, et la seule porte de sortie qui se refermait. **Plancher à 42.**
  - **L'âge se desserre en cours de saison** (`+ journee × .13`, borné à zéro) : un coach ne donne
    pas le onze à un joueur de dix-huit ans **en août**, mais à force de le voir il finit par le
    lancer. Sans ce dégel, un joueur mal classé en août l'était encore en mai.
  - **Trois familles d'arrêts qui ne se déclenchent que là** (`S.sansJouer` compte les journées
    d'affilée sans une minute) : **`coachTemps`** (son bureau : demander ce qu'il faut faire,
    poser un ultimatum, attendre son tour), **`agentTemps`** (« je peux te sortir de là dès cet
    hiver, ou on serre les dents »), **`tempsLibre`** (« pour la première fois depuis longtemps,
    samedi t'appartient » : rentrer chez tes parents, aller au stade en tribune, travailler seul).
    Mesuré : **8 % / 6 % / 5 %** des arrêts, quinze familles au total.
  - **Le coup de fil du père ne tombe plus quand tu as tout ton temps** : `famille` exige
    maintenant que tu joues (`sansJouer < 2`), et `tempsLibre` prend le relais sinon. C'était son
    exemple : « j'ai pas mal de soucis avec mon père alors que j'ai peu de temps de jeu, donc
    normalement j'ai du temps pour lui ».
  - **Le rang est affiché** (`direRang()`), dans « Toi » : « 7ᵉ sur 7 à ton poste, 4 places dans le
    onze », suivi de **`direCommentMonter()`**, la phrase qui nomme le levier le plus court — le
    bureau du coach quand sa confiance est basse, le travail au poste quand l'écart est grand, une
    sortie en réserve quand c'est la forme qui manque.
  - **Mesuré après**, mêmes 120 carrières par poste : les saisons à six matchs ou moins passent de
    **3 % à 0 %** pour un joueur de champ et de **63 % à 36 %** pour un gardien ; le dixième
    centile monte de 15-17 à **20-21 matchs** (gardien : médiane 4 → **9**). L'arbitrage de la
    semaine tient toujours : l'or des matchs à « deux séances puis un repos » aux trois
    croisements (22,5 à 25,5), l'or de la trace ailleurs (physique +11,1 / technique +9,3 /
    poste +7,2).
- **UNE JAUGE QUI BOUGE SANS QUE LES MOTS BOUGENT N'EXISTE PAS** (le propriétaire, 27/09/2026 :
  « la stat "ta ligne", elle bouge jamais, du coup je comprends pas trop l'utilité »). Mesuré
  avant de toucher à quoi que ce soit, 60 carrières : la jauge parcourt bien **22 points** par
  saison, mais les bandes générales (`BANDES`) font **seize points de large**, donc la phrase ne
  changeait que **3,5 fois en 34 journées** — dix semaines avec le même mot, et **3 carrières sur
  60 où elle ne changeait jamais**. Il avait raison : du point de vue du joueur, elle ne bougeait
  pas. Deux corrections.
  1. **Huit paliers au lieu de six**, resserrés autour de là où une entente vit vraiment
     (`BANDES_LIGNE = [30, 38, 45, 51, 57, 63, 70]`, six à sept points de large). Deux phrases de
     plus par ligne.
  2. **La direction, qui est le vrai correctif.** Une jauge qui se déplace de deux points par
     journée ne change pas de palier avant des semaines. `S.ligneRef` est une moyenne lissée
     (`ref × .82 + valeur × .18` à chaque journée) ; l'écart à elle donne « Et ça va dans le bon
     sens » ou « Et ça se dégrade », **à l'intérieur même d'un palier**.
  Mesuré après, mêmes 60 carrières : la lecture de ta ligne change **13,1 fois par saison** (contre
  3,5), **7,3 lectures différentes** sur huit (contre 2,4 sur six), et **plus aucune carrière** où
  elle reste fixe. Aucune migration : `S.ligneRef` se pose tout seul au premier passage.
- **« Ta place » n'existe plus qu'à un seul endroit** (« il y a deux emplacements, celui dans la
  situation et celui dans ta semaine »). C'était vrai : la case **TA PLACE** (rang + levier) était
  dans la fiche et la **liste du poste** sur la carte de la semaine. Les deux sont réunies en une
  section **Ta place** dans « Ta situation » — le rang et le levier en tête, la hiérarchie complète
  en dessous. L'écran de la semaine ne garde que **la décision**, ce qui est sa fonction.
- **LE GROUPE ET LE VESTIAIRE : UN VRAI DOUBLON, MAIS PAS CELUI QU'IL CROYAIT** (le propriétaire,
  27/09/2026 : « c'est quoi la différence entre le groupe et le vestiaire ? Ça se superpose un peu
  les deux… il y a un truc à fusionner. Je sais plus c'est quoi leur utilité »). Mesuré sur 2 040
  semaines, ce que chacun pèse sur la force de l'équipe (l'avantage du terrain vaut **2,40**) :
  | case | ce que ça pèse | ce que c'est |
  |---|---|---|
  | **Le vestiaire** | −0,43 à **+0,77** | la **moyenne des trois ententes de ligne** |
  | **Le groupe** | **−2,44** à 0 | ce que l'infirmerie coûte au onze |
  | **Ta ligne** (gardien, défenseur) | −0,89 à **+1,84** | plus son effet direct sur les buts |
  Deux conclusions, toutes deux appliquées.
  1. **Le vrai doublon était ailleurs** : « L'infirmerie » et « Le groupe » étaient **deux cases
     pour le même événement vu sous deux angles** (qui manque / ce que ça coûte). Elles n'en font
     plus qu'une, **Le groupe** : « 5 absents, dont Hernandez et Nguyen. On est à l'os. Ce match
     part de plus loin. »
  2. **« Le vestiaire » disparaît des cases** (`LIENS_VUS`). Ce n'est pas une jauge à part : c'est,
     au mot près, la moyenne de trois ententes déjà lisibles dans « Ta ligne » et dans l'effectif,
     et elle pèse un tiers d'un avantage du terrain. Par la règle du projet — *chaque chiffre
     affiché doit avoir une conséquence visible* — elle n'avait pas sa place. Le moteur garde
     `vestiaire()` : il décide encore de deux familles d'arrêts et d'une ligne du bilan. Et
     l'effectif répond une fois pour toutes à la question : « L'entente du vestiaire, c'est la
     moyenne de ces trois lignes. »
- **LES SIX CARTES DE SÉANCE, RACCOURCIES** (le propriétaire, 27/09/2026 : « on peut réduire la
  taille de la section semaine, le truc des choix prend beaucoup de place, ça me fait beaucoup
  scroller, et du coup j'ai même pas tout en bas parfois alors que j'aimerais bien aller voir
  l'effectif plus souvent »). C'était le bloc que j'avais **explicitement laissé intact** deux
  passes plus tôt parce qu'il venait de dire l'aimer ; il le reprend, donc on le coupe — mais en
  gardant ce qu'il aime, c'est-à-dire **l'effet annoncé avant le clic**.
  - **Les sous-titres tiennent sur une ligne** (« Frappes, centres, gestés répétés jusqu'à la nuit »
    → « Frappes, centres, gestes répétés »), c'est ce qui doublait la hauteur d'une carte.
  - **Les pastilles sont resserrées** (« la technique, sur les faits de match » → « technique : les
    faits de match », « ta place : le coach te titularise » → « ta place dans le onze ») : à trois
    mots de moins elles tiennent sur **une seule rangée** au lieu de deux.
  - **Moins d'air** : `.opt` passe de 12/14 à 9/12 de marge intérieure, la colonne d'icône de 28 à
    24, l'interligne des pastilles de 7 à 5.
  - **La narration de l'écran disparaît** : « Trois jours de travail, et une seule chose que tu
    peux vraiment décider » était la même **trente-quatre fois par saison**.
  Mesuré à 430 px, même carrière : quatre cartes sur six tombent à **87 px** (une rangée de
  pastilles), la carte « Ta semaine » entière passe de **1 123 à 757 px (−33 %)**, et surtout
  **L'EFFECTIF remonte de 2 279 à 1 896 px** — 383 pixels de défilement en moins pour l'atteindre.
- **L'ÉCRAN DE RÉSULTAT SE CONTREDISAIT** (le propriétaire, 27/09/2026 : « dans ma semaine, il n'y a
  que l'impact de mon choix d'entraînement… le joueur qui met un triplé ou un doublé, dans la note
  du match, ça va pas se ressentir… dans les notes de match, il y a des joueurs qui n'ont pas de
  temps de jeu noté et d'autres qui en ont, on comprend pas »). Sondé sur **1 700 matchs** avant de
  toucher à quoi que ce soit, et le résultat a **corrigé ma lecture** : les minutes du film et
  celles des notes sont **cohérentes à 100 %** (0 écart sur 1 700 matchs), et aucun buteur ne manque
  à la liste des notes. Deux vrais défauts, et un défaut de lisibilité.
  1. **Un but ne se voyait pas dans la note du buteur.** Mesuré : 6,15 sans but, **6,48** avec un
     but, 7,22 avec trois — et encore, seulement parce qu'une équipe qui marque gagne, ce qui donne
     +0,55 à tout le monde. **Rien ne reliait le film à la note.** Les buts, les passes et les
     cartons des coéquipiers y entrent maintenant (`POIDS_BUT_AUTRE = [1.2, .85, .6, .4]`, même
     rendement décroissant que pour toi ; passe +0,4, jaune −0,25, rouge −1,3). Mesuré après :
     **6,15 / 7,63 / 8,47 / 8,72**. Un doublé vaut enfin un 8,5.
  2. **Les coéquipiers marquaient tout seuls** : seule *ta* passe décisive existait. Un but a
     maintenant 55 % de chances d'avoir un passeur nommé, le film le dit (« But de Garnier, servi
     par Nguyen ») et la note le compte.
  3. **La moitié des lignes n'affichait pas de minutes** (celles à 90), ce qui se lisait comme une
     incohérence alors que c'était une économie d'affichage. **Tout le monde a ses minutes.**
  Et **« Ta semaine » rappelle la décision de la semaine**, pas seulement le compte rendu de
  séance : `S.semaineArret` garde le titre de l'arrêt et l'option choisie, et l'écran l'affiche
  au-dessus (« *Nguyen a fait une séance énorme* — tu as choisi : « Rester une heure de plus,
  seul » »). Vérifié que rien ne se dérègle : tes notes restent à 10ᵉ **4,7**, médiane **6,3**,
  90ᵉ **8,1**, ton rang moyen dans la liste est **7,7 sur ~15**, et les quatre jugements se
  répartissent 399 / 383 / 137 / 128.
- **LES MINUTES DU MATCH DEVIENNENT POSSIBLES** (le propriétaire, 27/09/2026, capture à l'appui :
  « tu peux laisser l'économie d'affichage, je trouve que c'est une bonne idée. C'est juste que dans
  le cas sur lequel je suis tombé, il y avait plus que 11 joueurs sans information de temps — c'est
  pas possible — et 7 joueurs avec des durées affichées, c'est forcément un nombre pair sauf s'il y a
  un carton rouge, mais c'est pas indiqué »). Il avait raison sur les trois points, et il m'avait
  aussi repris sur la correction précédente : afficher « 90 min » pour tout le monde était la
  mauvaise réponse à une vraie incohérence. Les minutes ne s'affichent à nouveau que quand elles ne
  valent pas 90 — et derrière, **quatre défauts, une seule cause pour les deux premiers**.
  1. **Un joueur pouvait être deux fois dans le onze.** `equipeDuJour()` bouchait les trous **poste
     par poste** : le dépanneur était pris dans un poste **pas encore traité**, et ce poste le
     reprenait ensuite. D'où exactement ce qu'il a vu — douze joueurs à 90 minutes (un titulaire
     compté deux fois) et un nombre impair de sortants (un sortant compté deux fois). Les trous se
     bouchent maintenant **une fois tous les postes servis**. Mesuré, 2 040 matchs : **29 doublons de
     nom → 0**, jamais plus de onze joueurs à 90 minutes.
  2. **La relecture du groupe se faisait par nom** (`tous.find(y => y.nom === e.n)`) : deux entrées
     pouvaient désigner le même objet. Chaque nom n'est plus rendu qu'une fois.
  3. **Un rouge ne changeait rien** : l'expulsé gardait ses 90 minutes et pouvait même être remplacé
     après coup — y compris toi (« tu sors à la 79ᵉ » après une exclusion à la 67ᵉ). Il est
     désormais choisi parmi ceux qui devaient finir le match, son temps de jeu s'arrête là, son
     changement est annulé, et son rouge ne tombe plus à la 90ᵉ (où il serait invisible). C'est la
     seule façon d'avoir un nombre impair de sortants, exactement comme il le dit.
  4. **« Sortie sur blessure » nommait quelqu'un qui restait sur le terrain.** L'événement s'accroche
     maintenant à un changement réel : le film, les minutes et la pastille disent la même chose.
  **Les pastilles sont de retour** (« j'aimerais bien que sur les notes, à côté des joueurs, ceux qui
  ont marqué un but, ceux qui ont fait une passe décisive, ceux qui ont pris des cartons, ceux qui se
  sont blessés, comme on avait fait avant ») : `faitsHTML()` avec le vocabulaire de la 1.0
  (⚽ 🅰️ 🟨 🟥 🩼), alimenté par **les mêmes faits que ceux qui nourrissent la note**, donc le film et
  la note ne peuvent plus se contredire.
  **Six invariants vérifiés sur 2 040 matchs, tous à zéro écart** : le nombre de notes vaut onze
  titulaires plus un entrant par changement ; jamais plus de onze joueurs à 90 minutes ; les sortants
  valent deux par changement plus les expulsés qui devaient finir ; chaque pastille correspond à un
  événement du film ; un blessé est un vrai sortant à la bonne minute ; un expulsé n'est jamais
  remplacé.
- **ON REMPLACE UN JOUEUR PAR UN JOUEUR DE SON POSTE** (le propriétaire, 27/09/2026, sur la même
  capture : « les deux attaquants, ils ont joué 90 minutes, mais moi j'en ai joué que 34 et il n'y en
  a aucun qui est sorti. Donc là-dessus, c'est incohérent »). `planChangements()` appariait entrants
  et sortants **par ordre de mérite, sans regarder le poste** : le coach faisait donc entrer un
  attaquant à la place d'un défenseur, et le 4-4-2 finissait en 4-3-3 sans que personne ne l'ait
  décidé. Désormais on cherche d'abord **son poste**, puis un **poste voisin** (D↔M, M↔A), et le
  changement **tactique** — pousser devant quand on est mené — est **voulu et unique**.
  - Première version, le tactique en dernier recours : **0 sur 6 250 changements**. Il ne sortait
    jamais, alors qu'il avait été demandé (« une équipe qui perd va faire des changements plus tôt et
    des changements tactiques »). Rendu volontaire (mené, une fois sur trois), il est passé à 5 % —
    mais **deux d'affilée finissaient le match à deux défenseurs** (2-5-3 et 2-6-2 dans 7 % des
    matchs). Garde-fou : une ligne ne peut perdre qu'un homme sur son effectif nominal.
  - Mesuré après, 6 201 changements sur 1 632 matchs : **93,7 % même poste, 3,7 % poste voisin,
    2,6 % tactique**, et le onze finit le match en **4-4-2 dans 76 %** des cas (contre une dérive
    permanente avant). Le film nomme le changement tactique (« — trois devant »).
  - **L'équilibre de la semaine tient.** À 40 saisons par ligne, un croisement semblait basculé
    (« lever le pied » repassant devant « deux séances puis un repos ») ; à **150 saisons par ligne**
    l'écart disparaît (25,4 contre 24,6 matchs, 13,0 contre 11,1 titularisations) — c'était le bruit,
    et la bande de bruit du banc à 40 saisons est de ±1,6 match. Aux trois croisements, l'or des
    matchs et l'or de la trace restent sur deux lignes différentes.
  - **Pas de migration** : rien de tout cela ne vit dans la sauvegarde longue. Vérifié en reprenant
    une vraie partie de la version déployée à la 17ᵉ journée — saison terminée, 17 matchs, zéro
    écart de comptage, zéro erreur.
- **LE CHAMPIONNAT VIT, ET LE TITRE CHANGE DE MAINS** (le propriétaire, 27/09/2026 : « par
  championnat, mettre un petit système aléatoire pour les clubs adverses pour définir leur
  niveau… d'une année à l'autre j'aurai des clubs plus ou moins forts : peut-être une année deux
  clubs plus forts que moi, l'autre année cinq, une autre trois… dans certaines carrières c'était
  tout le temps les mêmes équipes qui gagnaient, donc si tu rejoignais cette équipe tu savais que
  tu allais remporter des trophées »). Le championnat était **entièrement retiré chaque année** :
  les dix-huit clubs changeaient d'identité d'une saison à l'autre et la force de chacun ne devait
  rien à ce qu'il avait fait.
  - **Les mêmes clubs toute la carrière**, chacun avec une **ancre** (son poids historique à cette
    époque, qui ne bouge pas), un **potentiel** qui dérive lentement (un petit club peut monter dans
    la hiérarchie, jamais d'un coup) et une **force qui se rejoue chaque été** :
    `élan + tirage + rappel vers le potentiel`. Ton club passe par la même porte : il n'a plus de
    règle à lui.
  - **L'élan est sur la force, pas sur le potentiel, et il est petit** (`ELAN_CLUB` = .12 par place).
    Mesuré palier par palier : à 0,3 par place c'est une boucle qui s'auto-entretient — le champion
    reste champion, **55 % de titres conservés quel que soit le reste du réglage**, et l'élan appliqué
    au potentiel est pire encore (écart 1ᵉr-5ᵉ de 12,8 au lieu de 8,6). À 0,12, le champion prend un
    point d'avance qui s'efface en deux ou trois ans : un vrai avantage, pas une rente — ce qu'il
    demandait (« elles ont fait un bon résultat… puis l'année d'après ça leur permet d'avoir leur
    chance »).
  - **Le vrai verrou était la pente de la hiérarchie.** À 4 points par point de poids historique, le
    premier était **douze à quatorze points au-dessus du cinquième** et le titre était joué avant
    août, *quel que soit* le tirage : 3,9 champions différents sur vingt saisons, titre conservé 59 %.
    À `PENTE_CLUB` = 2,4 l'écart tombe à neuf ou dix. Mesuré après, 25 carrières de vingt saisons :
    **5,8 champions différents, titre conservé 44 %**, et le nombre de clubs plus forts que le tien
    varie vraiment d'une année sur l'autre (0 dans 21 % des saisons, 1 à 5 dans 43 %, six ou plus
    dans 20 %) — son exemple, tel quel.
  - *(Les clubs adverses ont reçu un effectif nommé juste après — voir la section suivante.)*
- **TON POTENTIEL ET CELUI DES CLUBS SONT SUR LA MÊME ÉCHELLE.** Première version du championnat
  vivant : j'avais resserré la hiérarchie des clubs **sans** toucher à la tienne. Mesuré :
  niveau 88 quand le meilleur club vaut 66, donc `(niveauJour() − force) × .12` te faisait valoir
  **trois points à toi seul** — tu faisais champion ton club, 4,8 titres par carrière et un attaquant
  médian à 40 buts par saison. Le sommet d'un joueur doit rester un peu au-dessus du meilleur club,
  pas vingt points au-dessus : `POT_MIN`/`POT_MAX` = 56/80, niveau maximal médian **70**.
- **UN GRAND CLUB N'APPELLE PAS TOUS LES ÉTÉS.** La fenêtre des offres était symétrique
  (`|force − cote| < 7`), donc une fois ta cote haute **toutes** les offres venaient du haut du
  tableau et tu suivais le meilleur club d'année en année — c'est ça qui faisait les titres, pas le
  championnat. Le tirage est maintenant pondéré : un club à ta portée appelle volontiers, un club
  au-dessus de toi rarement (il a le choix). Mesuré : **3,3 titres** par carrière de vingt saisons
  (médiane 3, maximum 9, trois carrières sur quarante sans rien) et **6,6 clubs** traversés au lieu
  de 2,6.
- **LES BUTS REVIENNENT À L'ÉCHELLE D'UN VRAI CHAMPIONNAT** (« 32 buts par saison au sommet, c'est
  quand même conséquent, donc il faut être un bon joueur »). Ce n'était pas les scores mais **ta
  part** : à .38, un attaquant prenait plus d'un but sur trois de son club, alors qu'ils sont deux
  devant et cinq dans le groupe. Resserré à .28 (milieu .155, défenseur .055). Mesuré :
  | poste | première saison | médiane au sommet | 90ᵉ centile | carrière |
  |---|---|---|---|---|
  | attaquant | 9,4 | **22** | 36 | 454 |
  | milieu | 4,3 | 10 | 16 | 195 |
  | défenseur | 1,2 | 2 | 5 | 50 |
  | gardien | 0 | 0 | 0 | 0 |
  Les 32 buts dont il parlait sont désormais **au-dessus du quatre-vingtième centile** : il faut vraiment
  être un bon joueur, ce qu'il demandait.
  **L'équilibre de la semaine tient** aux trois croisements après tous ces changements, et
  « toujours lever le pied » n'est la meilleure politique nulle part.
- **LES CLUBS ADVERSES ONT UN EFFECTIF, PAS UN NOMBRE** (le propriétaire, 27/09/2026 : « les équipes
  en face et les joueurs d'en face qui ont leur potentiel aléatoire et qui ont leur croissance de
  leur côté, qui est dans les mêmes proportions que la nôtre »). Un club adverse était un nombre qui
  bougeait tout seul ; c'est maintenant **vingt-deux joueurs nommés** par club, avec un âge et un
  potentiel, qui suivent **la même courbe d'âge que tes coéquipiers**. La force du club n'est plus
  tirée : elle **découle** de son onze (`forceEffectif()`).
  - **Ce que ça change vraiment** : un club tombe parce que sa génération vieillit et remonte parce
    qu'il recrute — le mouvement a enfin une cause. Et le buteur d'en face a un nom : « 11ᵉ But de
    R. Chauvin (Olympique de Marseille) », le même homme d'un match à l'autre et d'une saison à
    l'autre. Mesuré : **763 buts adverses sur 763 sont nommés**.
  - **Le vivier** : dix-sept adversaires à vingt-deux joueurs, il en faut près de quatre cents
    distincts — les quarante de `NOMS` ne suffisaient pas. `NOMS_ADV` (232 noms) croisé avec une
    initiale donne 4 640 combinaisons. Un joueur adverse porte son initiale (« A. Sagna »), tes
    coéquipiers non : on connaît les siens par leur nom. Mesuré : **396 joueurs, zéro doublon**, au
    départ comme après vingt saisons.
  - **L'élan, le tirage et le rappel n'agissent plus sur la force mais sur ce que le club arrive à
    recruter** (`vise`). C'est le même mécanisme de loin, et il veut dire quelque chose de près.
  - **Un effectif de vingt-deux lisse tout, et il a fallu lui rendre un mercato.** Chaque joueur
    bouge d'un point par an, donc la force du onze suivait à peine et **le championnat s'est
    refigé** : 4,2 champions différents sur vingt saisons au lieu de 5,8, titre conservé 49 %.
    Désormais un club qui a bien fini **achète** et remplace ses plus faibles ; un club qui a coulé
    **perd ses meilleurs**, partis ailleurs (jusqu'à huit mouvements par été, tant que l'écart à
    `vise` dépasse 1,2). Mesuré après : **5,5 champions différents, titre conservé 45 %** — la bande
    où le réglage avait été posé.
  - **Un piège trouvé à la mesure** : `forceEffectif()` rend la moyenne du onze, et les titulaires
    étaient tirés **au-dessus** du niveau demandé (`+rnd(1,6)`). La force d'un club valait donc trois
    points de plus que ce qu'on lui avait donné — et comme tes coéquipiers se construisent à partir
    de la force de **ton** club, tu perdais ta place : mesuré, **24,8 matchs en première saison
    tombés à 18,5**, et les titularisations de 10,8 à 5,7. Les titulaires sont maintenant centrés
    (`rnd(-2.5, 2.5)`), les doublures en dessous.
  - **Le coût** : la sauvegarde passe de 25 Ko à 268 Ko après vingt saisons — l'essentiel est le
    journal, les 396 joueurs pèsent une vingtaine de kilo-octets. Très loin de la limite de
    `localStorage`.
  - **Ce qui n'est toujours pas fait** : pas de montée ni de descente, et aucun transfert entre le
    club adverse et le tien. Ça viendra avec la coupe et l'Europe.
  - **Vérifié** : l'équilibre de la semaine tient aux trois croisements (l'or des matchs à « deux
    séances puis un repos », l'or de la trace ailleurs) ; 40 carrières jouées de 18 à 38 ans sans une
    erreur ; les six invariants du tableau des notes à zéro écart ; et une vraie sauvegarde de la
    version déployée passe la trêve (les effectifs adverses se fabriquent au premier été) et rejoue
    une saison entière.
- **LA COUPE ET L'EUROPE, EN MILIEU DE SEMAINE** (le propriétaire, 21/09/2026 : « la **coupe doit
  devenir jouable** — comme suite de décisions, pas de matchs à opérer » ; 27/09/2026 : « une fois
  qu'on a vu ça, on peut passer à l'Europe aussi, et à la coupe »).
  - **Elles ne rallongent pas ta semaine, elles la coûtent.** Le match de coupe ou d'Europe se joue
    **avant** qu'on pose le groupe du week-end : ses minutes et sa fatigue entrent donc dans le choix
    du onze de samedi. Un mercredi européen, c'est des jambes en moins samedi — c'est là qu'est
    l'arbitrage, et il n'a pas besoin d'un écran de plus. La semaine garde ses trois clics : le
    mercredi se **lit**, il ne s'opère pas, et il n'a pas de fait de match (ceux-là restent pour
    samedi). L'écran de la semaine **l'annonce avant que tu choisisses ta séance**.
  - **La coupe** : cinq tours (`J_COUPE` = 8, 14, 20, 26, 31). Les deux premiers contre un club de
    division inférieure — c'est là que les surprises arrivent — puis un club du championnat. Un
    match nul se décide en prolongation. **Le coach tourne davantage en coupe** (`ROTATION_COUPE`=7,
    contre 3,5) : c'est la vérité du football, et ça donne au remplaçant une porte d'entrée qui
    n'existait pas.
  - **L'Europe** : on y va si on a fini **sur le podium** ou si on a **gagné la coupe**, donc jamais
    la première saison. Six matchs de groupe (huit points qualifient), puis quarts, demie, finale.
    L'adversaire sort de `EU_CLUBS` à l'époque jouée, avec une pente plus raide que celle du
    championnat de France (`PENTE_EURO`=4,2) : un grand d'Europe est au-dessus d'un grand de France.
  - **Mesuré, 600 saisons** : **44 % des saisons en Europe**, 3,1 tours de coupe par saison (on sort
    généralement en quarts), **79 coupes et 11 Europes gagnées** — la coupe une saison sur sept,
    l'Europe une campagne sur vingt-cinq. 3 628 matchs de mercredi, dont **70 % joués par toi**, et
    28,3 matchs par saison toutes compétitions confondues.
  - **L'équilibre de la semaine tient** aux trois croisements, avec une conséquence émergente qui
    est exactement l'effet recherché : quand le mercredi existe, « lever le pied » reprend de la
    valeur (25,6 matchs contre 26,1 pour « deux séances puis un repos » en académie milieu) — une
    saison européenne se paie.
  - Les trophées entrent dans la carrière (`carriere.coupes`, `carriere.europes`), le bilan de saison
    porte une case **Les coupes**, et le bilan de carrière marque chaque saison d'un 🏆, 🏅 ou ⭐.
- **LA QUALITÉ ET LE DÉFAUT SE DÉCOUVRENT À LA CRÉATION, À LA ROULETTE** (le propriétaire,
  27/09/2026, en deux temps). D'abord : « je ne comprends pas ce que représente nerfs d'acier et
  ischios en verre, pourquoi ils sont là et comme cela ». Ils étaient rangés **dans la même grille
  que la fraîcheur et le mental**, sans dire de quel axe ils parlent : « DES NERFS D'ACIER » (+15 de
  mental, pour toujours) se lisait à côté de « MENTAL : quand ça se tend, tu joues petit » (la
  réserve du moment) — et les deux se contredisaient à l'œil. Puis, une fois l'explication donnée :
  « il faut que ce soit dans la page de création qu'on les découvre. Une fois qu'on a choisi ce
  qu'on voulait pour la partie hors football, on doit les voir apparaître. C'est bien s'il y a une
  petite animation comme une roulette et tout… et là ensuite, tu peux les mettre dans la situation,
  dans la section toi. »
  - **Une quatrième étape de création** (`ecranTirage`), après le choix de l'ambition : deux rouleaux
    défilent parmi les qualités puis parmi les défauts, ralentissent (`55 + 240 × (t/durée)³`) et se
    posent sur les tiens, liséré d'or pour l'une, rouge pour l'autre. Une ligne dit ce que c'est :
    « quinze points en plus sur un axe, quinze en moins sur un autre, dans tes chiffres dès le
    premier match. Ça ne bougera plus : c'est ce que tu es. » `prefers-reduced-motion` les pose
    directement, sans animation.
  - **Chacun nomme son axe**, et ils reviennent **dans la section « Toi »** comme il le demande : une
    fois qu'on sait ce qu'ils sont, ils n'ont plus besoin d'une section à part. Au poste, l'étiquette
    nomme la **spécialité réelle** (« ta finition », « ta vision », « ton placement », « tes
    réflexes ») et non un « ton poste » abstrait.
  - **LES HUIT TEXTES DISENT D'ABORD LE NIVEAU** (le propriétaire, 27/09/2026 : « les formulations ne
    sont pas très bonnes… “tu arrives où le ballon était”, on ne comprend pas forcément. Et pareil
    pour la frappe : on ne comprend pas trop si c'est bien ou pas bien quand tu dis “ta frappe n'est
    pas normale”. Ça peut être “une frappe supérieure à la moyenne, le staff apprécie ta qualité de
    tir”… et pour le poste, “tu es en dessous de la moyenne dans tes qualités au poste, c'est
    quelque chose que tu traînes depuis toujours” »). Chaque phrase commence donc par **au-dessus**
    ou **en dessous de la moyenne**, suivie de ce que ça change concrètement — « Une qualité de tir
    au-dessus de la moyenne : le staff s'arrête pour regarder tes séances de frappe », « Un sens du
    jeu en dessous de la moyenne : tu réagis une demi-seconde après les autres, et tu traînes ça
    depuis toujours ». Les noms aussi (« Une frappe » → « La frappe », « Toujours un temps de
    retard » → « Le temps de retard »).
    **Deux pièges évités en relisant les huit textes aux quatre postes** : une première version
    insérait le nom de la spécialité dans la phrase, ce qui **répétait l'étiquette** (« tes réflexes
    — Tes réflexes est au-dessus… ») **et cassait l'accord** au pluriel. La phrase ne nomme plus
    l'axe : l'étiquette s'en charge.
  - **La découverte en jouant disparaît** : `decouverte()` les révélait au fil des matchs, ce qui était
    précisément la cause de l'incompréhension. `nouvellePartie()` les pose **déjà vus**, et `charger()`
    les donne aussi aux carrières commencées avant — sinon plus rien ne les leur montrerait.
- **TES BUTS DE FAIT DE MATCH N'AVAIENT PAS DE PASTILLE** (capture à l'appui : l'entête dit « 1 but »
  et la ligne de notes n'affiche que la passe). `faits` est construit depuis `m.evs`, or un but
  marqué sur un fait de match fait `m.bn++ ; m.buts++` **sans créer d'événement** : il était donc
  invisible. On lit `m.buts`, le vrai total, comme la note le faisait déjà. Mesuré : **zéro écart**
  entre la pastille et le total sur 600 saisons. Et le 🅰️ de la passe décisive, qui se lit comme un
  carton sur un téléphone, devient un crampon 👟.
- **LE MENTAL DIT DEUX CHOSES, ET IL FAUT LES DEUX** (le propriétaire, 27/09/2026 : « malgré le fait
  que j'ai un bon mental, je suis toujours, depuis le début de ma carrière, dans un mental de “quand
  ça se tend, tu joues petit”. Du coup je ne sais pas si c'est positif ou négatif. J'ai l'impression
  que mon mental n'évolue pas alors que je l'ai quand même pas mal entraîné »). `direEncaisse()` ne
  lisait que la **réserve du moment**, qui se vide à chaque coup dur : un joueur avec quinze points
  de mental en plus restait toute sa carrière dans la bande basse, **sans jamais savoir que c'était
  sa force**. Elle dit maintenant **ce que tu vaux quand tu vas bien** (`pic.ment`, ce que lit déjà
  `niveau()`) **et où en est ta réserve** — « Une tête au-dessus de la moyenne, et elle est
  entière », « Une tête dans la moyenne — et là elle est à plat : seule la séance mentale la
  remonte ». Mesuré, 30 carrières de vingt saisons : la ligne change **49 fois par carrière** quand
  on entraîne le mental (90 % du temps « entière ») et **63 fois** quand on ne l'entraîne jamais
  (31 % du temps « entamée » ou « à plat », contre 19 % « entière ») — avant, elle ne bougeait
  pratiquement pas.
- **LA PHRASE DU STAFF ÉTAIT FAUSSE, ET FIGÉE** (même retour, deux reproches) :
  1. « La finition : c'est ce qui te fait jouer. Mental : tu es en retard sur le groupe — alors que
     depuis le début j'ai plus quinze de mental. » `direStaff()` classait les axes sur `base.ment`,
     **la réserve qui se vide** : un joueur au mental fort y passait dernier dès le premier coup dur.
     Elle lit `pic.ment`, comme `niveau()`.
  2. « Cette phrase, elle n'évolue pas, et c'est dommage : ce qui me fait jouer au début, c'est
     peut-être pas ce qui me fait jouer après. » Elle comparait tes axes **entre eux**, un classement
     qui ne se réordonne presque jamais. Ils sont désormais **pesés par ce que ton poste en demande**
     (`POSTES[].w`) et comparés au **niveau du club**, et la phrase nomme ce qui a bougé depuis août
     (`S.moi.an0`, la photo des axes au coup d'envoi). Mesuré : elle change **202 fois par carrière**.
  Un piège évité à la relecture : la première version pouvait **nommer deux fois le même axe** et se
  contredire (« Mental : tu es en retard sur le groupe. Mental a pris un cran depuis août »). Quand
  l'axe qui bouge est déjà nommé, le mouvement se fond dans sa proposition (« … c'est ce qui te
  fait jouer, et ça monte »).
  **Une leçon de méthode, re-apprise à mes dépens** : j'ai écrit `v2/moteur.js` avec un
  `io.open(p,'w')` direct au lieu du temporaire + `os.replace` que ce fichier impose depuis le
  27/09/2026. Une sonde lancée dans la foulée a lu le fichier à moitié écrit et a signalé de faux
  écarts sur le tableau des notes — dix mille deux cents matchs les ont ensuite démentis. L'écriture
  atomique n'est pas une précaution contre les erreurs d'encodage seulement : c'est aussi ce qui
  empêche de mesurer un fichier qui n'existe pas encore.
- **UNE ÉTIQUETTE DOIT NOMMER UNE SÉANCE QU'ON PEUT FAIRE** (le propriétaire, 27/09/2026, deuxième
  passe sur les huit textes : « au lieu de mettre ta finition, mets ton poste. Sinon, c'est pas
  clair… parce que sinon, ça voudrait dire que c'est une qualité sur laquelle on ne peut pas avoir
  d'impact. Là, par exemple, tu as mis ta finition. Puis après, dans l'explication, tu as mis
  lecture du jeu au-dessus de la moyenne… Qu'est-ce que ça augmente ? Est-ce que ça augmente la
  technique ? le physique ? le mental ? le poste ? On ne sait pas »). Son argument est meilleur que
  ma trouvaille de la passe précédente : j'avais donné à chaque poste son mot propre
  (« ta finition », « tes réflexes ») en croyant gagner en précision, et j'avais en fait
  débranché l'étiquette de la seule chose qu'elle sert à désigner — **la séance qu'on peut
  choisir le lundi**. Les quatre séances s'appellent ta technique, ton physique, ton mental et
  ton poste ; une étiquette ne nomme plus rien d'autre.
  - **`motAxe('spec')` rend « ton poste »**, le champ `mot` de `POSTES` disparaît, et
    **`axeNom('spec')` rend « Ton poste »** — donc la phrase du staff ne dit plus
    « La finition, c'est ce qui te fait jouer » (qu'il avait citée comme incompréhensible) mais
    « Ton poste : c'est ce qui te fait jouer, et ça monte ». `POSTES[].spec` reste, pour l'unique
    endroit où la spécialité est à sa place : le nom du poste à la création.
  - **La mention « au-dessus / en dessous de la moyenne » n'est plus sur les huit** (« je pense
    qu'on n'est pas obligé de la mettre pour toutes ») : elle reste là où la phrase seule ne
    dirait pas si c'est bien ou mal (la frappe, le pied faible, le moteur), elle disparaît là où
    l'image tranche toute seule — **les ischios** (« cette gêne derrière la cuisse revient chaque
    hiver »), **le doute** (« un geste raté et tu joues petit pendant vingt minutes »), et **le
    sang-froid**, dont j'ai retiré le préfixe **de ma seule initiative** : « Une tête au-dessus de
    la moyenne » tombait juste à côté de `direEncaisse()`, qui écrit mot pour mot la même chose
    dans la même section.
  - **Ses reformulations, appliquées telles quelles** : « qualité de tir » → **toucher de balle** ;
    « côté gauche tu ne fais rien » → **« tu n'as pas de pied gauche, et les défenseurs l'ont bien
    compris »** ; et la symétrie qu'il a demandée pour le poste (« tu peux mettre la même chose en
    vrai… tu réagis une demi-seconde au-dessus de la moyenne à ton poste ») : **Le temps d'avance**
    fait face au **Temps de retard**, même phrase à un mot près. « La lecture du jeu » disparaît :
    il ne l'aimait pas (« ça fait pas assez jeu au poste ») et proposait « lecture du poste,
    peut-être, à la limite » — **j'ai préféré la symétrie**, qui dit le même football sans
    inventer un mot.
  - **Le piège évité à la relecture** : sa phrase du poste contenait déjà « à ton poste », donc
    la ligne se lisait « ton poste — Tu réagis une demi-seconde après les autres **à ton poste** ».
    L'étiquette le dit ; la phrase ne le répète plus. C'est le même piège que la passe précédente,
    trouvé de la même façon : en imprimant les huit textes aux quatre postes avant de livrer.
  - **Un mort trouvé au passage** : l'écran de création affichait la spécialité du poste à la place
    de « Au poste » dans les pastilles d'origine — sauf qu'**aucune des trois origines ne touche
    `spec`** (elles jouent tech, phys et ment). Du code mort depuis le début : retiré, rien ne
    change à l'écran.
  - **Vérifié** : les huit textes relus aux quatre postes, la phrase du staff et celle du mental
    avec eux ; la roulette de création rejouée jusqu'au coup d'envoi ; les six invariants du
    tableau des notes à zéro écart sur 2 040 matchs. **Aucun chiffre du moteur n'a bougé** — c'est
    une passe de mots.
- **Le banc d'essai (`v2/labo.html`)**, demandé par le propriétaire : « le tableau que tu m'as
  partagé, je sais pas ce que ça représente… j'aimerais bien aussi que je puisse faire [les
  simulations] sur le nombre de matchs en fonction des choix qu'on a fait. » La page rejoue des
  saisons entières avec le moteur du jeu et en fait la moyenne. Deux bancs : les **trois origines aux
  quatre postes**, et les **huit politiques de semaine** pour une origine et un poste choisis.
  Réglages : 5 à 50 saisons par ligne, l'époque. Les colonnes `matchs` et `trace` sont peintes en or
  et en rouge — **si une seule ligne prend les deux, le choix n'en est pas un**, c'est le test de
  l'équilibre. C'est le seul écran du 2.0 où les chiffres sont permis : ce n'est pas le jeu, c'est
  l'outil qui sert à le régler. `SIM = true` coupe `sauver()` pour que les milliers de saisons
  simulées n'écrasent pas la carrière rangée dans `localStorage` (vérifié par sonde). Accessible
  depuis l'écran du journal, et copié par `vercel.json` / le workflow Pages.
  `VERSION` passe à **2** : une sauvegarde v1 n'a ni `socle` ni `fond`, autant repartir propre.
- **L'ÉCRAN D'AVANT-MATCH NE PEUT PLUS MENTIR SUR SAMEDI** (le propriétaire, 27/09/2026 :
  « je suis tombé sur un fait d'avant-match qui disait que j'étais pas dans le groupe. Mais en fait,
  j'ai joué le match »). Il s'était d'abord repris tout seul sur les faits de match — et il avait
  raison de se reprendre : un `MOMENT` ne se tire que dans `if (m.minutes)`, il ne peut pas arriver
  à quelqu'un qui n'a pas joué. Le vrai défaut était juste avant.
  - **La cause** : le groupe se décidait dans `lancerMatch()`, donc **après** `ouvrirArrets()`. Deux
    familles affirment pourtant le week-end à venir — `banc` (« samedi, tu commences sur le banc »)
    et `tempsLibre` (« tu n'es même pas dans le groupe ») — et elles parlaient d'un onze qui
    n'existait pas encore. Le match, tiré dix secondes plus tard, les démentait.
  - **Le coach annonce son groupe avant les arrêts.** `choisirSemaine()` appelle `poserEquipeDuJour()`
    juste avant `ouvrirArrets()` — **après la séance**, puisque son coût de fraîcheur nourrit
    `valeurAuPoste()`. `S.eqJour` fige le groupe en **noms + `choix`** (les objets vivants portent des
    pointeurs `ref` qui n'ont rien à faire dans une sauvegarde) ; `equipeDuJourLue()` les reconstruit
    par nom et `lancerMatch()` joue **ce** groupe-là. `apresMatch()` remet `S.eqJour` à null : le
    groupe de samedi ne vaut que pour samedi. Les deux familles sont réécrites sur `S.eqJour.statut`.
    Mesuré, 60 carrières, 2 040 journées : **le statut annoncé avant les arrêts est tenu par le match
    2 040 fois sur 2 040**, et aucun des trois écrans qui annoncent le week-end n'est démenti.
  - **Et la mesure a trouvé mieux que le bug.** « Tu n'es même pas dans le groupe » était tiré sur
    `sansJouer >= 2`, sans regarder le groupe. Mesuré sur 120 carrières : dans **la queue** (dix
    matchs ou moins sur la saison, celle que le propriétaire jouait), on est hors du groupe **2,9 %
    des semaines** et sur le banc **79,2 %**. La phrase était donc fausse à peu près chaque fois
    qu'elle sortait — et surtout, **la vie qu'il réclamait était accrochée à la mauvaise
    situation** (« étant donné que je ne suis même pas dans le groupe le week-end, ce serait bien
    qu'il y ait des trucs positifs comme le temps avec la famille », 27/09/2026). Une seizième
    famille, **`bancLong`**, la met où elle se passe vraiment : dans le groupe, sur le banc, trois
    journées sans une minute — « tu voyages, tu t'échauffes, tu t'assois. Il ne se retourne pas.
    Dimanche, en revanche, t'appartient » (le passer avec les tiens / rester seul sur le terrain
    après le match / demander à l'adjoint ce qu'il regarde chez toi). `tempsLibre` reste sur le vrai
    forfait, et y devient rare parce que le forfait l'est.
  - **Mesuré avant/après dans la queue** : les décisions « tu ne joues pas » passent de **5,3 à
    4,7 par saison** (29 % → **25 % des écrans**) — le volume tient, et chacune dit maintenant vrai.
    Diversité générale : 18,3 arrêts par saison, **seize familles**, la plus fréquente à 12 %.
- **LA CARRIÈRE CONTINUE** (le propriétaire, 27/09/2026 : « j'aimerais bien qu'on avance un peu dans
  le process de construction du jeu, parce qu'il reste plein d'autres éléments. Et sortir un peu de
  la phase labo dans laquelle on est »). Le jeu s'arrêtait au bout d'une saison : c'est la pièce qui
  débloque tout le reste, parce que **la trace qu'une carrière doit laisser n'avait nulle part où
  s'inscrire**. L'enchaînement est : bilan → **l'été** → **les offres** → la saison suivante, et au
  bout, le **bilan de carrière**.
  - **L'été est une décision** (`ETE`, quatre options, chacune avec un effet tout de suite et un qui
    dure, aucune n'a les deux) : *rentrer chez toi* (le mental remonte à son pic — ce que la saison
    n'offre jamais — et le corps se répare, mais rien de gagné sur le terrain), *passer l'été à
    travailler* (ton axe le plus loin de son plafond monte, tu arrives à 78 % de fraîcheur en août),
    *réparer ton corps* (du fond d'avance, tu te blesses moins toute l'année), *te montrer* (l'agent,
    les supporters, et de meilleures propositions).
  - **LE PLAFOND EST TON POTENTIEL, ET IL NE MONTE JAMAIS.** Première version : il montait de la
    courbe d'âge chaque saison — mesuré sur 40 carrières entières, **toutes** finissaient au maximum
    (niveau max moyen 99,4, médiane 100). Un potentiel qui se rattrape n'est pas un potentiel. Il est
    tiré à la création, il ne bouge qu'à la baisse (`usureAge()`, à partir de 29 ans), et toute la
    carrière consiste à savoir **quelle part tu en auras révélée et combien de temps tu l'auras
    tenue**. La base monte vers lui d'autant plus vite qu'on a joué et bien joué (`.09 + .26 × part`,
    plus la note), et en redescend sans rien demander à personne.
  - **Le tirage du potentiel était trop haut** (`ri(72, 96)`), ce qui ne se voyait pas sur une seule
    saison puisque `plafondReel` le borne de toute façon à « la moyenne des autres axes + 25 », donc
    à 75 en août. Sur une carrière : niveau médian **88 pour un championnat dont le meilleur club
    vaut 78**. Resserré à `ri(62, 88)` — la première saison ne bouge pas, le sommet oui (niveau max
    médian **78**, de 67 à 88 selon le tirage).
  - **Les offres, une à la fois** (`genererOffres()`), comme il l'avait demandé pour la 1.0 : refuser
    la fait disparaître, la suivante peut être pire ou ne pas venir. Le club est décrit **en mots**
    (`motClub()`, `motPlace()`) : jamais sa force. Ton club peut ne pas prolonger (33 ans et moins de
    dix matchs, ou une saison blanche) — c'est la seule chose qui t'oblige à partir, et si personne
    n'appelle, la carrière s'arrête là.
  - **Le vestiaire n'est pas le même d'une année sur l'autre** (`renouvelerEffectif()`) : chacun
    prend un an et suit sa courbe, les plus de 35 ans s'en vont, le club recrute à ton poste. Changer
    de club refait un effectif entier (`creerEffectif()`, extrait de `nouvellePartie()`) et remet les
    ententes et la confiance du coach à zéro : tout est à refaire ailleurs.
  - **Le club dérivait en marche aléatoire**, donc il s'échappait vers le haut sur vingt saisons :
    mesuré, une carrière sur quarante gagnait **dix-sept titres sur vingt saisons** — exactement ce
    qu'il reprochait à la 1.0 (« j'ai tout gagné pendant 10 ans »). Il est maintenant **rappelé vers
    ce qu'il vaut dans le championnat de cette année-là** (`.55` de lui-même, `.45` du tirage).
    Mesuré après : **3,0 titres** par carrière de vingt saisons, médiane 3, maximum 7.
  - **Un gardien marquait trois buts par saison.** Le bonus de `spec` sur la chance de marquer était
    **additif** (`+ (spec−50) × .002`), donc il s'appliquait même à un poste dont la chance est zéro :
    63 buts en carrière pour un gardien. Il est devenu multiplicatif (`× clamp(1 + (spec−50)×.006,
    .7, 1.3)`) : il amplifie ce que ton poste permet, il ne crée rien, et **à spec 50 il ne change
    rien du tout**, donc la première saison est intacte. Mesuré après : gardien **0**, défenseur 4 buts
    par saison, milieu 13, attaquant 32.
  - **Le bilan de carrière** (`ecranCarriere`) : saisons, matchs, buts, passes, moyenne, titres, la
    meilleure saison nommée, et **saison par saison** — le club, les matchs, les buts, la place et la
    note. C'est là que la trace se lit. La carte porte `no-sticky` : le bouton collant coupait la
    liste en deux.
  - **Le bandeau ne ment plus hors saison** : pendant l'été, le mercato et la fin de carrière, il
    affichait encore « 34ᵉ journée sur 34 » et le classement de l'année passée ; il dit maintenant
    où on en est, avec l'âge et le nombre de saisons.
  - **Vérifié** : 40 carrières jouées de 18 à 38 ans sans une erreur ; l'équilibre de la semaine tient
    aux trois croisements (aucune politique ne prend à la fois les matchs et la trace) ; et une vraie
    partie de la version déployée, reprise à la 17ᵉ journée, finit sa saison, passe la trêve, signe
    ailleurs et **rejoue une saison entière** — `VERSION` 10, migration sans rien à reconstruire.
  - **Ce qui reste haut, et qu'il faudra peut-être resserrer** : un attaquant médian finit à **32 buts
    par saison** au sommet de sa carrière et 653 sur l'ensemble. Les chiffres de **première** saison,
    eux, sont justes (11,6 buts pour un attaquant, 5,3 pour un milieu, 1,3 pour un défenseur) : c'est
    donc le nombre de buts d'une **équipe dominante** qui gonfle, pas la part que tu en prends. Le
    levier serait `tameXG`, et il touche tous les scores : à mesurer avant d'y toucher.
- **LE MERCATO** (le propriétaire, 27/09/2026 : « vas-y pour le mercato »). C'était la dernière
  pièce manquante du monde, et elle a commencé par en révéler une autre : **ton club avait deux
  effectifs**. `S.ligue.equipes` lui donnait vingt-deux joueurs fantômes, vieillis et « transférés »
  comme ceux des autres, et sa force en découlait — pendant que tes vrais coéquipiers étaient tirés
  de cette force. Deux populations pour un seul vestiaire, dont une que tu ne verrais jamais.
  On ne peut transférer que des gens qui existent : il fallait donc les fusionner d'abord.
  - **Une seule population.** `syncClubSq()` écrit ton vestiaire dans l'effectif de ton club (toi
    compris, marqué `moi`), `relireClubSq()` le relit après l'été : ceux qui restent **gardent leur
    objet**, donc leur âge, leurs notes, leur histoire ; ceux qui partent disparaissent ; les
    arrivants naissent là. Le partage rivaux / coéquipiers se refait chaque été, donc une recrue peut
    passer devant toi et un rival qui décline redevient un coéquipier.
  - **Un transfert a un nom, un club de départ et un club d'arrivée.** `mercato()` fait acheter ceux
    qui ont besoin et vendre ceux qui sont au-dessus de ce qu'ils visent ; un club plus fort se sert
    chez un plus petit, un club qui doit vendre perd son meilleur. Mesuré : **82 mouvements par été**
    sur les deux divisions, dont **3,5 pour ton club**. Et quand tu signes ailleurs, **tes nouveaux
    coéquipiers sont les joueurs de ce club** — ceux dont tu lisais les noms au classement et dans
    les buts encaissés — et non un effectif tiré au sort pour l'occasion.
  - **Les ventes forcées, indispensables.** Sans elles le marché ne pousse que vers le haut (un club
    qui a besoin achète, un club qui a de trop ne fait rien) : mesuré, **la moyenne du championnat
    montait de six points en dix saisons**. Un club qui doit vendre vend donc son meilleur, à un
    preneur s'il s'en présente, à l'étranger sinon.
  - **Trois entrées et trois sorties par club et par été** (`MOUV_PAR_CLUB`). Sans plafond, un club
    très au-dessus de ce qu'il vise vend tout d'un coup : mesuré, **quatorze départs et quatorze
    gamins du centre en un seul mercato**, l'écran illisible et l'effectif calibré de la première
    saison effacé. Et le joueur **poussé dehors par une recrue a un nom** : il disparaissait en
    silence, ce qui fabriquait des départs sans départ.
  - **L'écran du mercato** (`ecranMercato`) : ce que le club a fait (arrivées et départs nommés, avec
    le club d'en face et sa division), **ta place** après coup, les montées et descentes, le mercato
    des autres en repli — puis **une décision** : rentrer une semaine plus tôt, aller demander au
    coach où tu en es, mettre ton agent au travail pour l'an prochain, ou prendre les nouveaux avec
    toi. Chacune a un effet tout de suite et un qui dure, aucune n'a les deux. Et après le clic,
    l'écran dit ce que ça a produit avant de lancer la saison.
- **LES MONTÉES ET LES DESCENTES.** Deux divisions existent (`S.ligue.equipes` est **toujours celle
  où tu joues**, `S.ligue.autre` l'autre) ; on ne simule que ton classement, et ce qui ne se joue pas
  se tire au sort pondéré par la force. Les trois derniers de l'élite descendent, les trois premiers
  de l'échelon inférieur montent — et **si c'est ton club, tu descends avec lui** et la saison
  suivante se joue là, avec le même moteur. Signer dans l'autre division change ta division aussi.
  Mesuré, 393 saisons : **16 descentes, 12 montées, 30 saisons passées en bas**. Une place de milieu
  de tableau cesse d'être décorative, et l'Europe ne s'ouvre qu'en première division.
  - **La prime de l'élite** (`PRIME_ELITE`, 6 points de potentiel). Sans elle, l'échange annuel
    gonflait le championnat : l'élite troquait chaque été ses trois plus faibles contre les trois
    meilleurs d'en dessous, dont les potentiels étaient les mêmes — **+5 points de moyenne en dix
    saisons** (mesuré). Un club de l'élite a plus d'argent, il le perd en descendant, et l'échange
    redevient neutre. C'est aussi ce qui donne à une descente son poids.
  - **Un titre est un titre de l'élite** : gagner l'échelon inférieur est une **montée**, comptée à
    part (`carriere.montees`). Sans ça le bilan de carrière annonçait des titres qui n'en étaient
    pas — mesuré, 13 sur 80 premières places.
- **LA FORCE D'UN CLUB EST LA MOYENNE DE SON ONZE, Y COMPRIS LE TIEN — ET C'EST TON CLUB DE DÉPART
  QUI S'ADAPTE.** `creerEffectif()` tirait ses titulaires à `force + 2 à 8` : la moyenne du onze
  valait cinq points de plus que la force annoncée. Tant que ton club avait deux effectifs, personne
  ne s'en apercevait — le moteur de match lisait la force et ignorait l'effectif. Depuis qu'il n'en a
  plus qu'un, cette moyenne **est** sa force, et ta carrière démarrait six places plus haut. Deux
  pistes mesurées et abandonnées : **centrer l'effectif** comme chez les autres clubs donne 17,3
  titularisations à dix-huit ans au lieu de 10,2 (tes rivaux tombent à ton niveau) ; **compenser
  ailleurs dans l'effectif** préserve les titularisations mais fabrique un club bancal et te fait
  entrer dans le groupe trop facilement (29 matchs au lieu de 25). La bonne réponse ne touche ni l'un
  ni l'autre : **on démarre dans un club plus faible**, les quatre derniers du championnat au lieu
  des huit derniers. Mesuré après : première saison **10ᵉ place, club à 52,7** contre 13,9ᵉ et 50,1.
- **CE QUE LE MARCHÉ A CHANGÉ À L'ÉQUILIBRE, MESURÉ.** 45 carrières de vingt saisons avant et après :
  | | avant (`e7e5568`) | après |
  |---|---|---|
  | champions différents sur 20 saisons | 6,0 | **6,7** |
  | titre conservé d'une année sur l'autre | 43 % | **40 %** |
  | écart de ton club à la moyenne, 10ᵉ saison | +9,5 | **+6,5** |
  | tes titres par saison jouée | 0,235 | **0,266** |
  Le championnat change plus souvent de mains et ton club domine moins ; en revanche tu gagnes 13 %
  de titres en plus, parce que les offres te parviennent désormais avec la force **réelle** des clubs
  de cet été-là (le championnat vit avant le mercato, et non après ta signature) et parce qu'un club
  construit autour de toi. Première version du `vise` ancrée sur le seul potentiel : le haut du
  tableau se comprimait et le chiffre montait à **+36 %** ; une mémoire partielle
  (`force × .45 + pot × .55`) le ramène à +13 % sans rendre au champion sa rente.
  **L'arbitrage de la semaine tient** aux trois croisements : l'or des matchs et l'or de la trace
  restent sur deux lignes différentes. « Deux séances puis un repos » garde les matchs et les
  titularisations sur deux croisements ; sur le troisième « lever le pied » passe devant de 1,2 match
  — la bande de bruit du banc à 40 saisons est de ±1,6.
  **Migration 10 → 11**, vérifiée sur une vraie partie de la version déployée (17ᵉ journée) : l'échelon
  inférieur se fabrique avec les clubs restés dehors, l'effectif fantôme est remplacé par le tien au
  chargement, la saison se termine, la trêve passe, le joueur signe **dans l'autre division** et
  rejoue une saison entière. 36 clubs, zéro doublon de nom, zéro effectif mal formé.
- **LE SCORE NE PEUT PLUS CONTREDIRE LE FILM** (le propriétaire, 27/09/2026, capture à l'appui : un
  3-0 dont le film ne montrait que deux buts). Trois endroits ajoutaient ou retiraient un but **sans
  toucher aux événements** : un fait de match réussi (`m.bn++`, donc un but au score qui n'apparaissait
  nulle part — et quand c'était ta passe qui l'avait servi, le buteur ne recevait rien non plus), une
  sortie de gardien ratée (`m.be++`), et un penalty arrêté (`m.be--`, qui effaçait un but que le film
  montrait encore). Les trois passent maintenant par un événement réel : le fait de match crée « Ton
  but » ou « But de X, sur ta passe », la sortie ratée crée un but adverse nommé, et le penalty arrêté
  **retire** le but qu'il arrête et le remplace par « Penalty pour X — tu l'arrêtes ». Septième
  invariant ajouté au tableau : **le score vaut les buts du film, 0 écart sur 2 040 matchs** (25 avant
  correction).
- **UNE BLESSURE A UNE CAUSE, ET TU N'ES PLUS « VALIDE » À L'INFIRMERIE** (le propriétaire,
  27/09/2026 : « je trouve que je me blesse sans explication », capture où la case BLESSURE dit
  « Rien ne te fait mal » pendant que la hiérarchie du poste, dix lignes plus haut, te marque
  *à l'infirmerie*). Trois corrections :
  1. le tirage de blessure avait déjà trois causes — le fond qu'on s'est construit, les ischios quand
     c'est ton défaut, les jambes vides — mais l'écran n'en disait aucune. On garde **celle qui pesait
     le plus lourd** et on l'écrit : « Tu as fini le match sur les jambes », « Encore cette gêne
     derrière la cuisse », « Un appui qui part de travers, personne autour » ;
  2. la case **BLESSURE** parlait de l'usure du corps, jamais de l'arrêt en cours : elle dit
     maintenant les deux, et l'arrêt d'abord (« À l'infirmerie : 3 journées encore ») ;
  3. **tu comptes dans les absents** quand c'est toi qui manques (« Toi et Diallo manquez ce
     samedi »), et « Ta place » ne te conseille plus de rester dans les plans quand tu ne joueras pas.
- **TON CORPS N'ÉTAIT BRANCHÉ SUR RIEN** (le propriétaire, 27/09/2026 : « l'onglet blessure dans ma
  situation n'est pas connecté à ma situation correctement »). Mesuré avant de toucher à quoi que ce
  soit, 1 020 semaines : `S.etats.corps` a une **médiane de 89 et un dixième centile de 86** — la
  case disait « Rien ne te fait mal » **86 % du temps** et n'atteignait jamais ses bandes basses,
  parce que les étés rendaient plus que la saison ne prenait (+12 ou +24 contre −5). Et elle ne
  servait à rien : aucune mécanique ne lisait ce chiffre. Deux fautes d'un coup, contre la règle du
  projet — *chaque chiffre affiché doit avoir une conséquence visible*.
  - **L'usure est une cible qui descend avec l'âge**, pas une punition qui s'empile. `cibleCorps(age)`
    vaut 96 jusqu'à vingt-cinq ans puis perd 1,9 par an ; le corps y revient de 5 % par semaine, et
    ce qu'on lui fait subir l'en écarte (les matchs, davantage quand on finit sur les jambes, les
    blessures, l'été de travail). **On répare, on ne rajeunit pas.**
  - **Première version, trop violente, et corrigée** : une usure qui s'accumulait (matchs + blessures
    + années) avec une blessure qui coûtait du corps et un corps usé qui faisait se blesser — la
    spirale. Mesuré : **corps à 77 dès vingt ans, 47 à vingt-trois, et une semaine sur trois à
    l'infirmerie**. Le rappel vers la cible est ce qui la ferme.
  - **Et elle sert enfin à quelque chose** : on se blesse un peu plus (`(88 − corps) × .0008`) et on
    récupère un peu moins vite (`× (1 − (88 − corps) × .002)`). Comme cela ajoutait des blessures à
    un jeu qui en comptait déjà beaucoup (11 à 20 % des semaines à l'infirmerie **avant** ce lot,
    mesuré sur la version déployée), le coût des jambes vides descend de 5 à 3,5 points : le total
    reste où il était.
  - **Les quatre bandes sont posées là où le corps passe vraiment** (89 / 80 / 71) : mesuré sur 24
    carrières entières, « Rien ne te fait mal » jusqu'à vingt-six ans, « Quelques douleurs » de
    vingt-sept à trente et un, « Tu récupères moins vite » de trente-deux à trente-six, « Ton corps
    commence à te lâcher » après. **La phrase change 127 fois par carrière** — elle ne bougeait
    pratiquement pas.
- **CE QUI S'EST PASSÉ SUR LE TERRAIN PÈSE PLUS QUE LA CHANCE** (le propriétaire, 27/09/2026 : « je
  trouve certaines notes un peu trop justes »). Mesuré sur 14 387 notes de coéquipiers : un but
  rapportait **+1,5** quand le tirage aléatoire de la note en valait **2,6 d'amplitude** — donc un
  buteur pouvait finir sous un défenseur qui n'avait rien fait, ce qu'il avait sous les yeux
  (Chevalier marque et prend 7,2, Garnier ne marque pas et prend 8,9). Le tirage tombe de
  `±1,3` à `±0,95`, un but passe de 1,2 à **1,5**, une passe décisive de 0,4 à **0,55**, et le clean
  sheet d'un défenseur de 0,8 à 0,7 — pour qu'un but batte toujours un match propre. Mesuré après :
  **un but 7,89** (contre 7,59), un doublé **9,20** (contre 8,58), un défenseur en clean sheet
  victorieux **7,10**, et la part des buteurs qui finissent sous la moyenne de ceux qui n'ont rien
  fait tombe de **3 % à 1 %**. L'étendue des notes ne bouge pas (10ᵉ 5,2 · médiane 6,2 · 90ᵉ 7,5) :
  c'est la chance qui a cédé sa place aux faits, pas le relief qui a disparu.
  **Vérifié** : les sept invariants du tableau des notes à zéro écart sur 2 040 matchs, les
  invariants du monde à zéro sur 14 carrières, l'arbitrage de la semaine tient aux trois croisements,
  `tests/simulate.js` → `ERRORS: none`.
- **LA VIE ET L'ARGENT** (le propriétaire, 27/09/2026 : « vas-y pour la vie et l'argent »). C'est le
  chantier qui attaque le problème de fond, dit dès le 21/09 : *« une carrière doit laisser une
  trace. Aujourd'hui elle en laisse trop peu — on ne s'attache pas vraiment aux carrières, c'est un
  peu sans effet sauf quand c'est le jackpot. »* Il n'avait jusqu'ici nulle part où se résoudre : le
  hors-football tenait dans quatre familles d'arrêts sur dix-sept, l'argent n'existait pas, et
  **l'ambition choisie à la création était stockée sans jamais être lue**.
  - **L'argent, à l'échelle de l'époque.** `salaireDe(niveau, âge, force du club, division)` en
    millions de 2015, rendu par `money()` d'`eras.js` : mesuré, un débutant touche **1 kF en 1962,
    19 k€ en 2018**, une star **201 kF** ou **3,5 M€**. Chaque offre porte **son salaire et sa
    durée**, et le salaire ne suit pas la force du club — un club moyen qui te veut vraiment paie
    plus qu'un grand qui hésite. C'est là qu'est l'arbitrage : jouer, ou gagner sa vie. Rester, c'est
    renégocier ; une saison rapporte le salaire plus les primes (titre, coupe, Europe, montée, et
    tes matchs joués).
  - **Les tiens** (`S.vie.proches`) ne sont pas une jauge de plus : ils décident de **ce que ta tête
    encaisse**. Avec du monde derrière toi, un mauvais samedi se répare dans la semaine (la
    récupération mentale passe de +0,12 à +0,3) ; sans personne, il s'installe et chaque coup dur
    coûte jusqu'à 30 % de plus. Le football les éloigne tout seul — chaque saison, et chaque
    changement de club — donc les garder est un arbitrage, pas un acquis. Mesuré, 24 carrières
    entières : ils tiennent autour de **55 à 65** quand on s'en occupe, et tombent quand on ne le
    fait pas.
  - **L'écran de la vie**, dernier temps de l'intersaison et le seul qui ne parle pas de football :
    bilan → l'été (ton corps) → les offres (ton club) → le mercato (ton vestiaire) → **la vie (toi)**.
    Trois façons de passer l'année (mettre de côté, faire vivre les tiens, en profiter) et, quand tu
    peux te le payer, un **chantier**.
  - **Les chantiers sont la seule chose du jeu qui survit à la carrière** : la maison des tiens, le
    diplôme, une école de foot dans ton quartier, une affaire à monter. Chacun coûte un multiple de
    ton **meilleur** salaire — et non de celui du moment, sinon une école de foot devenait bon marché
    à trente-sept ans, quand le salaire s'effondre et que le compte est plein. Premier calibrage trop
    bas : mesuré, **les quatre chantiers étaient construits dans les 24 carrières**. Après
    resserrement : diplôme et maison pour presque tout le monde, **l'affaire dans deux carrières sur
    trois, l'école dans une sur six**. Ce sont les deux grosses qui sont un choix.
  - **L'ambition, enfin lue.** Elle juge chaque saison et donne du mental quand tu obtiens ce que tu
    étais venu chercher, en coûte quand tu passes à côté. **Trois états et non deux** : mesuré avec
    deux, « tout gagner » ratait **97 saisons sur 118** — une ambition qui punit neuf fois sur dix
    n'est plus une ambition, c'est une taxe. Le presque-compte existe donc (un podium, une demi-finale),
    et on ne reproche pas à un joueur de vingt ans de n'avoir rien bâti tant que rien n'est à sa
    portée. Mesuré après, 24 carrières : gagner **63+/55−**, les proches 47/73, l'argent 67/53.
  - **Le bilan de carrière dit ce que tu laisses** : le jugement de ton ambition sur l'ensemble, les
    chantiers qui tiennent encore, ce qui reste sur le compte et où en sont les tiens. C'est là que
    la trace se lit, et c'était précisément ce qui manquait.
  - **Trois promesses d'écran qui ne correspondaient pas au code**, trouvées en relisant les
    pastilles : le diplôme annonçait « tu as la tête ailleurs cette saison » sans rien coûter (il
    coûte maintenant du travail au poste), la maison disait « une saison de salaire » pour trois ans,
    et l'affaire « une fois sur trois, ça coule » pour un risque annuel qui, cumulé, en valait trois
    sur quatre.
  - **Un piège fermé au passage** : `monEntree()` (ton club dans la ligue) était **masquée par une
    variable locale du même nom** dans le moteur de match — ta minute d'entrée. Les deux ne se
    croisaient pas encore ; la fonction s'appelle `monClub()`.
  - **Vérifié** : 24 carrières entières jouées de 18 à 38 ans avec tous les écrans, zéro erreur ;
    les invariants du monde à zéro ; l'arbitrage de la semaine tient aux trois croisements ;
    la monnaie d'époque relue sur quatre époques ; **migration 11 → 12 sur une vraie partie de la
    version déployée** (17ᵉ journée) — salaire recalculé au chargement, saison finie, trêve passée,
    écran de la vie joué, deuxième saison entière.
  - **Un écart connu et non reproduit** : sur un balayage de 8 160 matchs, **un seul** a compté 15
    notes pour 16 attendues (et un sortant de moins). Deux balayages de 8 160 matchs ensuite n'ont
    rien trouvé — environ un match sur seize mille. Le défaut est antérieur à ce lot (rien ici ne
    touche au moteur de match) et la sonde garde désormais le détail du match fautif pour la
    prochaine fois.
- **TRENTE ET UN FAITS DE MATCH, ET LES QUATRE JAUGES REBRANCHÉES** (le propriétaire,
  29/09/2026 : « vas-y code le et rebranche les quatre jauges »). C'est la mise en code de la page
  de décisions écrite avec lui et corrigée cas par cas —
  **https://claude.ai/artifact/VDvYbM8fkUtuAMyfu58eAW** — après une vingtaine d'allers-retours sur
  les récompenses et les conséquences.
  - **Trente et un faits au lieu de huit** : dix-huit par poste (deux à cinq chacun), six communs
    à tous les postes (le coéquipier qui craque, le ballon qu'il ne t'a pas donné, la ligne à dix,
    le jeune, la bagarre, la cuisse) et **sept réservés au mercredi** (le petit club, la pelouse,
    les tirs au but — une version pour le tireur, une pour le gardien —, le déplacement européen,
    le grand joueur en face, la finale). Chaque option porte **une issue réussie et une issue
    ratée**, chacune avec son texte, sa valeur de note, son événement et son deuxième effet.
  - **Chaque issue écrit dans le match** (`ecrireFait()`) : un but, une passe décisive, un but de
    l'équipe, un but encaissé, une occasion, un penalty arrêté ou manqué, un but sauvé, un carton
    (un deuxième jaune fait un rouge), une blessure, une sortie. Le film, le score, les pastilles
    et la note viennent donc **de la même source** : ils ne peuvent plus se contredire. Trois
    pastilles de plus (🧤 penalty arrêté, 🛡️ but sauvé, ❌ penalty manqué).
  - **Le mercredi a son fait**, un seul, joué avant que la note du match tombe. `jouerAnnexe()` rend
    la main à l'écran du moment (`S.faitAnnexe`) et `finirAnnexe()` reprend là où elle s'était
    arrêtée : la semaine garde ses trois clics.
  - **Et parfois ça va aux tirs au but.** Un nul de coupe était **toujours** tranché en
    prolongation, donc la séance n'existait pas — et les deux faits qui en parlent pouvaient tomber
    sur un 3-0, ce qui se lit tout de suite comme un défaut (vu à l'écran avant de livrer). Une fois
    sur deux le match va au bout : mesuré, **65 séances sur 1 107 mercredis**, et **26 faits de tirs
    au but joués, zéro sur un match qui n'y allait pas**.
  - **L'échelle des faits sur la note** (`ECHELLE_FAIT` = 1,8). Chaque issue porte sa valeur, posée
    cas par cas avec lui (« la note paie ce que l'action a évité » : un penalty sauvé 1,2, une action
    mineure évitée 0,4). Ces valeurs disent le **rapport** entre deux actions, pas des points de note
    absolus — et à l'échelle 1, mesuré sur 13 600 notes de trente carrières entières, elles rendaient
    un tiers de ce que rendait l'ancien forfait de 0,95 par fait : les matchs **sous 5,0 tombaient de
    5,8 % à 3,0 %** et les **9,0 et plus de 7,4 % à 2,9 %**, c'est-à-dire exactement le relief qu'il
    avait demandé le 27/09 (« des soirs de gala et des soirs qu'on veut oublier »). Un seul
    coefficient commun préserve tous ses arbitrages relatifs et rend le relief. Mesuré après :
    **10ᵉ 5,4 · médiane 7,0 · 90ᵉ 8,5**, sous 5,0 **5,2 %**, 9,0 et plus **5,0 %**, 9,5 et plus
    **2,1 %** (contre 2,7 % avant : le 10 reste rare). *Le nombre de faits n'était pas le levier* :
    monter à trois faits par match, comme il l'a demandé, n'a déplacé les queues que d'un dixième de
    point — c'est la valeur d'un fait qui les fait, pas leur nombre.
  - **Ton propre carton te coûtait zéro** : `notesEquipe()` retire .25 par jaune et 1,3 sur un rouge
    à un coéquipier, et ta note ne regardait pas les tiens. Il avait pourtant nommé ce canal lui-même
    (« chaque fait de match doit avoir un impact sur la note, que ce soit à travers la conséquence —
    exemple un but, un carton jaune, une suspension »). Même barème pour toi (`poidsCartons()`).
  - **Tu sors, donc quelqu'un entre.** Première version : la sortie coupait seulement tes minutes,
    ce qui était faux deux fois — pour un remplaçant, `m.minutes` est un nombre de minutes jouées et
    non la minute de sortie, donc le fait ne faisait **rien du tout** ; et pour un titulaire, tu
    quittais le terrain sans remplaçant, ce qui laissait **un nombre impair de sortants** (mesuré :
    33 matchs sur 2 040), exactement le défaut qu'il avait relevé sur les rouges. `sortirDuMatch()`
    l'accroche à un changement réel. Et **on ne remplace pas un expulsé** : ton rouge a déjà arrêté
    ton match, t'en faire aussi sortir te comptait deux fois.
  - **Un joueur entré en jeu peut ressortir**, et c'est la sonde qui avait tort : l'invariant
    supposait deux sortants par changement, alors qu'un remplaçant dont la cuisse lâche compte pour
    deux changements et une seule ligne de notes. Il compte désormais les joueurs **distincts**.
  - **Les quatre jauges.** Mesuré sur 25 carrières entières, avant et après :
    | jauge | avant | après | ce qu'elle fait maintenant |
    |---|---|---|---|
    | **le club** | 5ᵉ 23 · méd. 50 · 95ᵉ 70, **lue nulle part** | 5ᵉ 39 · méd. 57 · 95ᵉ 94 | il prolonge ou non en juin (seuils 64 et 28), il paie ±18 % à la renégociation, et il te protège : le plancher de la confiance du coach passe de 42 fixe à **36-50 selon lui** |
    | **les supporters** | 5ᵉ 51 · **méd. 100** | 5ᵉ 49 · méd. 68 · 95ᵉ 89 | **l'avantage du terrain à domicile** (`(v−50)×.034`, borné ±1,2 quand le terrain vaut 2,40) et ta cote aux offres |
    | **la sélection** | **0 partout, jamais lue** | 5ᵉ 0 · méd. 18 · 95ᵉ 74 | converge vers ce que tu vaux face au meilleur club du pays, et ouvre des clubs qui ne t'appelaient pas |
    | **les tiens** | 5ᵉ 0 · méd. 56 | 5ᵉ 1 · méd. 55 · 95ᵉ 100 | **les arrêts l'ouvrent enfin** (`liens:{ proches }`), et une **borne** arrive avec la porte |
  - **Deux jauges ne s'accumulent plus.** Les supporters n'avaient **que des gains** — pas de rappel,
    pas d'oubli — et personne ne s'en apercevait puisque rien ne les lisait : médiane **100** sur une
    carrière entière, donc l'avantage du terrain qu'on venait de leur donner aurait été une constante
    de +1,20, c'est-à-dire pas une décision. Un public s'entretient (rappel de 5 % par journée vers
    46). La sélection, elle, **converge** vers ce que tu vaux cette année-là au lieu de cumuler : un
    sélectionneur ne garde pas un crédit acquis à vingt-deux ans. Mesuré après : le stade pèse
    **−0,05 à +1,20** selon les matchs (médiane +0,63), et **10 carrières sur 25** passent au-dessus
    de 60 en sélection.
  - **LA BORNE, ET LA QUESTION QU'IL AVAIT POSÉE LUI-MÊME** : « si je fais que m'occuper de ma
    famille, ça va arrêter mon mental suffisamment pour pas avoir à entraîner le mental ». Maintenant
    que les arrêts peuvent faire bouger les tiens, la récupération naturelle s'arrête **deux points
    sous ton pic** (`BORNE_TETE`), jamais au pic. Mesuré, trois politiques sur des carrières
    entières :
    | politique | réserve | pic | manque |
    |---|---|---|---|
    | les tiens, jamais le mental | 59,0 | 61,6 | **2,60** |
    | le mental, jamais les tiens | 66,1 | 67,0 | 0,89 |
    | ni l'un ni l'autre | 40,4 | 53,4 | 12,96 |
    Les tiens te tiennent la réserve pleine à un cran près, **et ne montent jamais le pic** : le
    dernier cran ne s'achète qu'à l'entraînement. Sa lecture était juste, et la borne y répond.
  - **Chaque jauge dit ce qu'elle change** (`pourquoiLien()`, une ligne grise sous la phrase, aux
    **seuils du moteur** et non à des seuils d'écriture) : « Le club t'a oublié. *Ils ne passeront
    rien : une saison creuse, et c'est fini.* » Sans elle, rebrancher une jauge ne se verrait pas —
    c'est la règle du projet, chaque chiffre affiché doit avoir une conséquence visible. Première
    version relue à l'écran avant de livrer : le HTML passait par `esc()` et s'affichait en clair,
    et « Le stade t'apprécie » tombait à côté de « le stade est neutre ». Les deux corrigés.
  - **Le calibrage de la cote, mesuré et resserré** : à `.05` et `.055`, le stade et la sélection
    montaient la cote de deux points et demi et **tes titres par carrière de 5,2 à 6,7** — ce n'était
    plus un coup de pouce, c'était une promotion. À `.03` et `.035` ils valent ensemble un point et
    demi, du même ordre que l'agent : mesuré sur 24 carrières de vingt saisons, **5,3 titres contre
    6,3** avant, 4,8 champions différents contre 4,6, titre conservé **43 % contre 49 %**.
  - **Vérifié** : les **sept invariants du tableau des notes à zéro écart sur 6 120 matchs** (trois
    passages) ; **31 faits sur 31** tirés, score = film **0 écart** ; l'arbitrage de la semaine tient
    aux trois croisements (l'or des matchs à « deux séances puis un repos » partout, l'or de la trace
    ailleurs, et « lever le pied » n'est le meilleur nulle part) ; les invariants du monde à zéro
    (effectifs, postes, doublons) ; `tests/simulate.js` → `ERRORS: none` ; **migration 12 → 13** sur
    une vraie partie de la version déployée — saison finie, trêve passée, signature en D2, saison
    entière rejouée — et une sauvegarde prise **en plein match** (les faits ont changé de forme) est
    rendue au lundi de la même journée, sans erreur.
  - **Ce qui reste de la page de décisions** : les dix-sept arrêts réécrits (§ 2) et les douze
    familles nouvelles (§ 3) ne sont pas encore codés, et **le sous-système de la sélection** — la
    convocation, les deux matchs en pleine semaine, les jambes que ça coûte — est celui qu'il a
    lui-même remis au lot suivant (« oui, mais au prochain lot »). Seule la jauge est vivante.
- **LES SOIRS QU'ON VEUT OUBLIER** (le propriétaire, 29/09/2026 : « les matchs en dessous de 5,0,
  c'est très peu, trop peu »). Il lisait le **3,0 %** du lot précédent, qui était la mesure *avant*
  correction — la version livrée était à 5,2 %. Ça ne changeait rien à son point, et la mesure lui
  a donné raison plus fort qu'il ne le disait : ce n'est pas le bas qui manquait, c'est **le haut
  qui débordait**.
  - **Mesuré d'abord, terme par terme, sur 8 700 de tes notes.** Tu **gagnes 61 % de tes matchs**
    (un joueur de carrière finit dans un bon club), et tous les termes du barème tiraient vers le
    haut : résultat +0,22, tes buts +0,21, clean sheet +0,25, ton niveau au-dessus du club +0,13 —
    contre un seul terme négatif, un forfait de −0,4 sur une défaite **quel que soit le score**.
  - **Une défaite lourde est un soir qu'on veut oublier, à tous les postes.** Une défaite 4-0 te
    laissait une médiane de **6,1** et 18 % de notes sous 5,0, et pour un milieu ou un attaquant les
    buts encaissés ne comptaient **pas du tout**. L'écart au score pèse maintenant (−0,38 par but
    au-delà du premier, borné à −1,1) et quatre buts encaissés se paient partout (−0,45 pour les
    postes de devant, le clean sheet d'un défenseur passant de −0,5 à −0,7). Mesuré après : médiane
    **5,3** sur une défaite lourde, et **33 à 42 % de notes sous 5,0** selon le poste.
  - **Un résultat vaut ce qu'il a coûté** (`duelResultat()`). Gagner et garder sa cage inviolée
    payaient le même prix contre n'importe qui : au sommet d'une carrière, **42 % de tes matchs
    passaient au-dessus de 7,5** pour 4 % sous 5,0 — les grands soirs étaient devenus ordinaires,
    exactement l'argument qu'il faisait lui-même sur le 10. La récompense suit désormais la
    difficulté (×0,55 quand on écrase, ×1,3 quand on va chez plus fort) — et **seulement la
    récompense** : une défaite lourde coûte son prix plein quel que soit l'adversaire.
    *Un couplage trouvé à la mesure* : la difficulté incluait d'abord **ton propre apport**
    (`(niveauJour − force) × .12`), donc mieux tu t'entraînais, moins tes victoires payaient. C'est
    la difficulté de **l'équipe** qu'on lit, pas la tienne.
  - **L'aléa de la note n'est plus amorti par le mental.** Il l'était d'un côté seulement — la
    malchance, jamais la chance — ce qui donnait à un joueur au mental entraîné un biais vers le
    haut que rien à l'écran ne nommait. Le propriétaire avait déjà tranché le principe le 27/09 en
    redéfinissant le mental (« ma définition amortissait un aléa que le joueur ne voit jamais ») ;
    le mental se paie depuis par `coutMental()`, sur des événements qui ont un nom. Le tirage est
    symétrique (±0,85, contre ±0,95 chez tes coéquipiers).
  - **Mesuré après, et c'est le tableau qui compte** — la lecture par tranche de carrière, que je
    n'avais jamais faite :
    | saisons | 10ᵉ | médiane | 90ᵉ | sous 5,0 | au-dessus de 7,5 | victoires |
    |---|---|---|---|---|---|---|
    | 1 à 3 | 4,6 | 6,5 | 8,1 | **14,0 %** | 21,6 % | 39 % |
    | 4 à 8 | 5,4 | 7,1 | 8,5 | 5,4 % | 32,8 % | 59 % |
    | 9 à 14 | 5,6 | 7,2 | 8,6 | **3,9 %** | 38,3 % | **70 %** |
    | 15 et + | 4,9 | 6,7 | 8,2 | 10,8 % | 23,7 % | 54 % |
    Sur la carrière entière : **sous 5,0 de 5,2 % à 7,4 %**, au-dessus de 7,5 de 33,7 % à 32,1 %.
    Les mauvais soirs ne manquent pas — ils manquent **au milieu d'une carrière**, quand on gagne
    sept matchs sur dix dans un club qui domine, et c'est du football juste. Ce qui reste à décider,
    et qui est le sien : s'il en veut aussi au sommet, le levier n'est pas la note, c'est **le monde**
    (ton club qui domine son championnat).
  - **Une correction à une affirmation que j'ai faite** : j'avais écrit que « toujours lever le
    pied » n'était la meilleure politique nulle part. **C'est faux, et ça l'était déjà dans la
    version en ligne.** Mesuré à 100 saisons par ligne (ma mesure précédente était à 40, c'est-à-dire
    dans le bruit), sur le code déployé : « lever le pied » prend les matchs **et** les
    titularisations à deux croisements sur trois (académie milieu : 24,4 matchs et 12,7
    titularisations contre 22,1 et 9,8 pour « deux séances puis un repos »). La cause est dans
    `niveauJour()` : 50 points de fraîcheur d'écart valent **+2,5**, quand une saison entière
    d'entraînement en rend 1 à 1,5 en moyenne. Le lot présent **resserre** l'écart sans le fermer
    (+0,1 match et +1,0 titularisation au lieu de +2,3 et +2,9), et l'invariant faible tient
    toujours — aucune ligne ne prend à la fois les matchs et la trace. Fermer vraiment l'écart
    demande de toucher au poids de la fraîcheur dans `niveauJour()`, qui alimente aussi le moteur de
    match et la note : c'est un arbitrage de conception (se reposer *doit-il* faire jouer plus ?),
    donc c'est au propriétaire de trancher, pas un réglage à faire dans son dos.
  - **Vérifié** : les sept invariants du tableau des notes à zéro écart ; 31 faits sur 31, score =
    film 0 écart ; les invariants du monde à zéro ; `tests/simulate.js` → `ERRORS: none` ; **aucune
    migration nécessaire** (`m.ecartForce` manque à une sauvegarde v13 prise en plein match et vaut
    alors zéro, soit un duel neutre) — vérifié en reprenant une vraie partie de la version déployée,
    saison finie, trêve passée, saison entière rejouée.
- **LA SÉLECTION, ET UN COÛT QUI N'EXISTAIT PAS** (le propriétaire, 30/09/2026 : « on enchaîne »).
  Le dernier morceau de la page de décisions : la jauge vivait et ouvrait des clubs depuis le
  29/09, mais la convocation, les deux matchs de milieu de semaine et le calendrier international
  n'existaient pas. Ils existent — et la mesure a démenti ce que j'attendais du reste.
  - **Cinq fenêtres par saison** (`J_SELEC` = 5, 12, 18, 23, 30, toutes hors coupe et Europe), deux
    matchs d'un bloc, joués **avant** que le coach pose le groupe du week-end, comme le mercredi de
    coupe : la semaine garde ses trois clics, le mercredi se lit. **La convocation ne se re-décide
    pas** : le premier appel est l'arrêt `selection`, ensuite tu y es et tu y restes tant qu'on te
    garde — sinon ce serait un clic de plus toutes les cinq journées.
  - **Ta place là-haut n'est pas celle de ton club** (`statutSelec()`) : au-dessus de 75 tu es
    titulaire, au-dessus de 58 trois fois sur cinq, en dessous tu regardes beaucoup. Ce que tu y
    fais décide si on te rappelle (`(note − 6,2) × 7` sur la jauge), ce que le pays retient de toi
    (supporters, agent) et, sous 38, **on ne te rappelle plus** — la sortie du sous-système, sans
    laquelle une sélection obtenue une fois serait acquise à vie.
  - **On ne voyage pas depuis l'infirmerie.** Sans cette porte, la fenêtre jouait deux matchs à un
    joueur que l'écran de la semaine annonce blessé ou suspendu. Mesuré : **717 fenêtres sur 3 168**
    sont perdues comme ça, et ça coûte trois points de jauge — un autre a tenu la place, et il peut
    la garder.
  - **Deux corrections d'échelle, les deux trouvées à l'écran avant de livrer.** (1) Les nations
    étaient étalées comme un championnat (50 à 78) alors que l'espérance de buts est une
    exponentielle de l'écart divisé par 19, calibrée sur des écarts de club : d'où « l'Irlande 7–1 »
    et « le Mexique 6–1 ». Seize points du haut en bas (68 à 84) suffisent — entre nations, le
    dernier tient le match contre le premier. (2) `nous` valait « le meilleur club du pays + 4 »,
    donc **la force de la France dépendait de la division où tu jouais** : mesuré, elle perdait
    **64 %** de ses matchs et encaissait 2,18 buts. `FRANCE_FORCE` = 80, un grand sans être le plus
    grand. Mesuré après, 814 matchs : **1,63 but marqué, 1,24 encaissé, 46 % de victoires, 23 % de
    nuls**, et 3 % de matchs à sept buts ou plus.
  - **Mesuré, 260 carrières entières, 5 084 saisons, 3 168 fenêtres** : **177 carrières sur 260**
    (68 %) sont appelées au moins une fois, **premier appel à 25 ans** (médiane), **22 % des
    saisons** passées dans le groupe, **40 sélections** par carrière appelée (max 96), et **143
    fois** on ne rappelle plus. La note en sélection est de **6,18** contre 6,96 en club : une
    première sélection est dure, et ça se voit enfin dans un chiffre.
  - **CE QUE LA TRÊVE COÛTE, ET CE QU'ELLE NE COÛTE PAS — mesuré, et ça contredit ce que j'avais
    posé.** Elle prend 27 points de fraîcheur sur la semaine (35 au coup d'envoi de samedi contre 63
    une semaine ordinaire) et **rien d'autre** : à l'intérieur des mêmes saisons, le samedi d'après
    est le même : **97,4 % de titularisations contre 97,5 ; 83,8 minutes contre 83,9 ; 1,6 % de
    blessures contre 1,3 %** (n=2 208 contre 106 646 — le dernier écart vaut une erreur-type, donc
    ce n'est pas un résultat). La cause n'est pas la fenêtre, c'est la forme du vestiaire : quand on
    est appelé, on est **24 points au-dessus du dernier titulaire de son poste** (marge médiane,
    mesurée sur 10 828 semaines), et sur 3 168 fenêtres **une seule** est tombée une semaine où la
    place se jouait. J'avais ajouté une pénalité de « retour de sélection » sur le choix du onze et
    sur la minute du changement : mesurée, elle ne pouvait pas se déclencher. **Retirée** — une
    mécanique qui ne se déclenche jamais n'est pas un coût, c'est de la décoration, et c'est
    exactement la règle du projet prise à l'envers. Donc, dit franchement : **la trêve coûte des
    jambes et des blessures de dette, pas ton samedi.**
  - **Ce qui reste à décider, et c'est à lui** : si une semaine internationale doit coûter plus que
    des jambes, le levier n'est pas dans la sélection — c'est le poids de la fraîcheur sur le temps
    de jeu d'un titulaire indiscutable, compressé par construction (−6 minutes du frais au cuit
    après 21 ans, mesuré sur le code déployé). Et une correction à une affirmation de moi : le
    tableau « 71,3 → 52,5 minutes » du 30/09 était mesuré sur **la première saison seulement** (la
    sonde s'arrêtait au premier bilan) ; sur une carrière entière l'écart est de **−6 à −12
    minutes** selon l'âge, et c'est chez le jeune qu'il est fort.
  - **À l'écran** : un bloc « La sélection » sur l'écran de résultat (les deux scores, tes minutes,
    tes notes, et la ligne qui dit qu'on ne te rappelle plus), une case dans le bilan de saison, les
    sélections et les buts dans le bilan de carrière, l'annonce avant le choix de la séance
    (`direMercredi()`), et `pourquoiLien('selection')` qui dit enfin ce que la jauge fait des deux
    côtés : ta place dans la liste **et** les clubs qu'elle ouvre.
  - **Vérifié** : 31 faits sur 31 tirés, **score = film 0 écart** sur 11 332 faits, zéro doublon de
    nom ; 24 carrières entières de 18 à 38 ans avec tous les écrans, zéro erreur ;
    `tests/simulate.js` → `ERRORS: none` ; les notes restent dans leur bande (carrière entière
    moyenne **6,96**, sous 5,0 8,7 % ; saisons 1 à 3 : 17,1 %) et la moyenne reste au-dessus du
    pivot de 6,2 que lit la confiance du coach ; le banc d'essai à **250 saisons par ligne** tient
    l'invariant aux trois croisements (académie·M : matchs technique 22,5±0,44, trace poste +7,2 ;
    quartier·D : matchs mental 21,0±0,45, trace physique +9,9 ; étranger·A : les trois premiers sur
    les matchs sont dans une erreur-type, donc une égalité, et la trace va à la technique +9,2) ;
    les trois variantes de l'écran relues à l'écran (joué, banc, pas parti) sans un `undefined` ;
    **migration 14 → 15** sur une vraie sauvegarde de la version déployée (17ᵉ journée) — on n'y met
    personne d'office, le groupe se gagne par l'arrêt comme pour une carrière neuve — saison finie,
    trêve passée et **deuxième saison entière** jouée, et une sauvegarde prise **pendant** une
    fenêtre internationale se recharge sans erreur.
- **LE MODE ENTRAÎNEUR·EUSE EN 2.0** (le propriétaire, 01/10/2026 : « vas-y pour le mode entraîneur
  en 2.0 »). La dernière pièce du 2.0, et la moins coûteuse à écrire pour la plus grosse surface :
  **le monde était déjà là.** `moteur.js` porte deux divisions de dix-huit clubs à vingt-deux
  joueurs nommés, un marché qui les échange, des montées et des descentes, la coupe, l'Europe, le
  film d'un match et les notes de tout le monde. Un entraîneur·euse n'a pas besoin d'un autre
  monde : il a besoin d'une autre place dedans. `v2/coach.js` et `v2/ecransCoach.js` ne refont donc
  ni la ligue, ni le marché, ni les notes — ils refont **la semaine, le match vu du banc, les
  arrêts, le président et le bilan**. En une phrase : le joueur·euse se bat pour sa place dans un
  onze, l'entraîneur·euse se bat pour **garder son poste**.
  - **UN SEUL `if` DANS LE CODE PARTAGÉ, et c'est ce qui rend le lot possible.** `equipeDuJour()`
    ajoutait une ligne « moi » à la liste du groupe ; en mode entraîneur·euse **personne ne s'appelle
    moi**, et c'est tout ce que le choix du onze a besoin de savoir. Le groupe de dix-huit, les
    changements, les notes, la réserve, les sept invariants du tableau : tout marche ensuite sans une
    ligne de plus (`notesEquipe()` saute déjà `x.moi`, et `S.concurrents` est vide). Deuxième et
    dernier point de contact : `effectifTrie()`, qui poussait une ligne « toi ».
  - **Quatre axes, un effet mécanique chacun** — c'est la correction du défaut que la cartographie
    du 26/09 avait trouvé en 1.0, où `management` n'était lu nulle part : **le jeu** entre dans la
    force de l'équipe à chaque match (±1,65 quand l'avantage du terrain vaut 2,40), **le vestiaire**
    fait monter les trois ententes plus vite et les retient quand elles tombent (et amortit ce qu'une
    mauvaise série coûte au président), **le banc** décide de la réussite de tes décisions en cours
    de match, **le réseau** de ce que la direction te laisse faire et de qui t'appelle en juin.
  - **La semaine : six cartes, et ce sont les jambes de vingt-deux personnes qu'elle coûte.** La
    vidéo (un plan pour samedi), la semaine athlétique, les individuels (trois joueurs **nommés**),
    le vestiaire, le bureau, deux jours de repos. Chacune a un coût et un gain, aucune n'a les deux.
  - **L'écran de mi-temps était mort en 1.0** (`HALFTIME_CHOICES` injouables, relevé par la
    cartographie) : il revient, et il n'est plus seul. **Dix situations de match** — la mi-temps
    menés, la mi-temps devant, à dix, un cadre qui sort, un penalty, 0-0 à la 70ᵉ, un but d'avance à
    la 83ᵉ, le stade qui s'en prend à un des tiens, ton meilleur joueur qui marche, la décision de
    l'arbitre. Règle dure, la même que pour les trente et un faits du joueur·euse : **une issue ne
    touche jamais le score, elle crée un événement** — donc le film, le score, les pastilles et les
    notes viennent de la même source et ne peuvent pas se contredire. La réussite lit `banc` et
    l'entente de la ligne concernée.
  - **Quatorze familles d'arrêts** : la presse, le président, le capitaine, l'agent, le gamin,
    l'infirmerie, les supporters, le directeur sportif, chez toi, l'adversaire, le déplacement, la
    série, le carton qui pend, un autre club qui appelle.
  - **LA PORTE, et c'est le « ne pas jouer » de l'entraîneur·euse** : la confiance du président se
    juge par quart de saison (journées 9, 17, 24, 30) et sous 28 on est démis. La saison se joue
    alors sans toi, puis l'été arrive comme pour tout le monde.
  - **Mesuré, 24 carrières, 653 saisons, zéro erreur** : **40 décisions par saison** (16,9 arrêts +
    23,2 décisions de match) — dans la bande « 30 à 40 » qu'il avait nommée le 22/09 ; **14 familles
    sur 14** et **10 sur 10** tirées, **aucune option jamais prise** sur quarante-huit, la plus
    fréquente à 10,1 % ; objectif atteint **56 %** ; **1,25 renvoi par carrière** de 27 saisons ;
    2,6 titres et 2,1 coupes par carrière ; 9,3 clubs traversés ; 58 montées et 43 descentes.
  - **QUATRE DÉFAUTS TROUVÉS À LA MESURE, dont deux que je n'aurais pas vus à la lecture.**
    1. **Les jambes du groupe étaient collées à zéro** de la vingtième journée à la fin : à 9,6 de
       récupération pour 11 de coût par match, le net hebdomadaire était négatif **quelle que soit**
       la semaine choisie — il n'y avait donc plus rien à dépenser, et la décision ne coûtait plus
       rien. À 10,5, une semaine de repos sur trois tient la fraîcheur à plat ; tout le reste la
       creuse. Mesuré après : 10ᵉ centile 0, médiane 38, 90ᵉ 86 selon la politique.
    2. **Le président saturait à 100** (médiane 97,9 en fin de saison) et ne renvoyait donc
       **personne** : 0,15 fois par carrière de vingt-trois saisons. Un mode entraîneur·euse sans
       porte n'a pas de tension. Trois corrections : une victoire rapporte moins qu'une défaite ne
       coûte, le seuil de renvoi passe à 28, et surtout **sa confiance s'oublie — mais seulement vers
       le bas** (`si > 48`), parce qu'un rappel symétrique pardonnait tout seul une mauvaise série.
       C'est l'asymétrie validée le 22/09 : seuls les gains s'usent.
    3. **« Toujours l'athlétique » était dominée partout** (29,2 points et 15,8ᵉ place contre 37,7 et
       12,8, pour une trace de 0,7), et la cause était mécanique : `bougerForme()` est borné à ±5,
       donc la forme de tout le groupe **saturait au bout de cinq semaines** et les vingt-neuf
       suivantes étaient du coût pur. Ce qu'elle construit maintenant, c'est **la condition du
       groupe** — exactement la formulation qu'il avait donnée pour le physique du joueur·euse le
       30/09 (« il ne faut pas que ça augmente la fraîcheur, il faut que ça augmente la vitesse de
       récupération ») : on récupère plus vite entre deux journées, on se blesse moins, et ça s'en va
       si on ne l'entretient pas.
    4. **Deux options annonçaient un effet qui n'existait pas** : « les laisser venir et frapper dans
       le dos » écrivait `S.grp.ouvert` que rien ne lisait (il entre maintenant dans l'espérance de
       buts encaissés), et « le bureau » ne coûtait presque rien — 78 % de jambes **et** la deuxième
       trace du banc d'essai. Son coût sur les lignes passe de 1,6 à 2,6 : mesuré après, il garde sa
       trace (15,0) et finit **16ᵉ avec un président à 13**. C'est un arbitrage, pas un cadeau.
  - **LE BANC D'ESSAI DE L'ENTRAÎNEUR·EUSE** (neuf politiques, 60 saisons par ligne, erreurs-types) :
    **les trois ors vont à trois lignes différentes** — les points à « vidéo, athlé, repos »
    (34,9±1,5), la place à « vidéo, vestiaire, repos » (14,0±0,4), la trace à « toujours la vidéo »
    (+17,6±1,2). Les trois premiers sur les points sont dans une erreur-type les uns des autres :
    c'est une égalité, pas une victoire, et c'est exactement ce qu'on veut. « Toujours du repos »
    tient 99 % de fraîcheur, finit 14,4ᵉ et ne laisse **rien** (+1,3) — le même visage que « lever le
    pied » côté joueur·euse.
  - **Vérifié côté joueur·euse, parce que c'est là qu'était le risque** : les sept invariants du
    tableau des notes à zéro écart, 31 faits sur 31, **score = film 0 écart** sur 7 764 faits ;
    24 carrières entières de 18 à 38 ans avec tous les écrans, zéro erreur ; le banc d'essai du
    joueur·euse inchangé aux trois croisements (académie·M matchs « deux séances » 22,7 / trace
    « ton poste » +7,3 ; quartier·D 21,6 / physique +10,4 ; étranger·A « le mental » 21,1 /
    technique +9,6) ; `tests/simulate.js` → `ERRORS: none`.
  - **Vérifié côté entraîneur·euse** : les neuf écrans rendus sans un `undefined` (y compris le
    journal depuis chacun, le renvoi forcé et la fin de parcours) ; une partie sauvegardée à la 17ᵉ
    journée se recharge avec ses vingt-deux joueurs, **sans inventer de « moi » dans l'effectif du
    club**, et rejoue deux saisons entières. **Aucune migration** : `S.mode` existe depuis toujours
    dans la sauvegarde, et une vraie partie de joueur·euse de la version déployée (v15, 17ᵉ journée)
    finit sa saison, passe la trêve et rejoue une saison entière. Un défaut fermé au passage :
    `demarrer()` appliquait le chemin joueur·euse à toute sauvegarde — `syncClubSq()` inventait un
    joueur et `niveau()` rendait NaN.
  - **Ce qui n'est pas là, et ce sera le lot suivant** : **le mercato côté entraîneur·euse**. Le
    marché tourne et tu en lis le résultat sur un écran, mais tu ne choisis pas tes recrues — or
    c'est sa partie préférée du mode (21/09/2026). Manquent aussi l'écran de vie et l'argent du
    coach (la jauge `proches` existe et un arrêt la touche, il n'y a pas d'écran), et le banc
    d'essai de l'entraîneur·euse n'est pas encore une page de `labo.html` : il vit dans une sonde.
- **LES MINUTES NE PEUVENT PLUS SE CONTREDIRE** (le propriétaire, 01/10/2026, capture à l'appui :
  un fait de match annoncé à la **25ᵉ minute** dont le texte disait « il entre à la 72ᵉ pour son
  premier match »). Mesuré avant de toucher à quoi que ce soit, 1 985 faits joués : **578
  incohérences**, dans six familles distinctes. Il n'y avait pas un défaut mais une règle qui
  manquait — **un fait qui affirme un événement du match doit s'accrocher à l'événement réel**,
  exactement comme les issues le font depuis le 29/09 (`ecrireFait()`).
  | ce qui se contredisait | combien | ce qui le ferme |
  |---|---|---|
  | « il entre à la 72ᵉ » écrit en dur, fait tiré entre la 10ᵉ et la 88ᵉ | 169 | `ancre` : le jeune est un **entrant réel du film** (≤24 ans), avec son nom et sa minute |
  | « rouge pour un des tiens » sans expulsion au film | 162 | `ancre` sur une **vraie expulsion**, et le fait porte son nom |
  | « il reste vingt-cinq minutes » quelle que soit la minute | 151 | le temps restant est calculé (`90 - min`) |
  | fait du mercredi hors de ton temps de jeu (`ri(20, 85)` en aveugle) | 58 | `momentSemaine()` tire dans ta fenêtre réelle |
  | fait du samedi joué **après** ta sortie (la cuisse, un rouge) | 24 | `suiteMatch()` retire les faits hors fenêtre |
  | « tu sors à l'heure de jeu » / « tu joues les quatre-vingt-dix » démentis par le compteur | 13 | l'issue porte `mins` et **écrit** tes minutes, donc la note et la fraîcheur suivent |
  Deux phrases réécrites par ailleurs : « tu ne le vois plus de la mi-temps » (faux à la 80ᵉ) et
  « perdre le fil — vingt minutes à côté de la partie », qui devient « la fin du match » quand il
  reste moins de vingt minutes (journal **et** film).
  **Deux pièges trouvés à la mesure, et c'est elle qui les a trouvés, pas la lecture** :
  1. **L'âge d'un joueur n'est pas sur l'enveloppe.** Les listes du onze et du banc sont des
     enveloppes (`{nom, poste, niv, ref}`) ; à lire `c.entrant.age` au lieu de `c.entrant.ref.age`,
     le fait du jeune **ne sortait plus jamais** — 173 tirages devenus zéro.
  2. **Un rouge dans ton camp arrive 4,5 % des matchs.** Une fois `adix` ancré, il lui fallait
     l'événement **et** le tirage : 3 sorties sur 1 878 faits, autant dire une famille morte.
     Quand l'expulsion a vraiment eu lieu, le fait qui en parle **passe devant le tirage**
     (`prio`) : il revient à 15 pour 2 092. Et une ancre qui ne trouve pas son événement
     retire une fois dans le sac, sinon les deux familles ancrées mangeaient 10 % des faits.
  **Mesuré après, 2 092 faits joués : zéro incohérence** sur les six contrôles, et **29 familles
  sur 29** toujours tirées. `jeune` passe de 173 à 88 pour mille faits — il demande maintenant un
  jeune qui entre vraiment, ce qui est le prix de la vérité.
  **Vérifié** : les sept invariants du tableau des notes à zéro écart, **31 faits sur 31**,
  **score = film 0 écart** sur 5 045 faits, zéro doublon de nom ; 24 carrières entières de 18 à
  38 ans avec tous les écrans, zéro erreur ; le banc d'essai à 150 saisons par ligne tient
  l'invariant aux trois croisements et « toujours lever le pied » n'est le meilleur nulle part ;
  `tests/simulate.js` → `ERRORS: none` ; **aucune migration** — les textes sont résolus au tirage
  et non stockés comme fonctions, donc une sauvegarde prise en plein match se recharge telle
  quelle.
- **SIGNALER UN PROBLÈME, DEPUIS LE JEU** (le propriétaire, 01/10/2026 : « ça serait bien un bouton
  pour signaler les problèmes comme ça ça t'envoie le screen avec le prompt de correction »). Un ⚠
  dans le bandeau, donc **sur les dix-sept écrans des deux modes**, ouvre une fenêtre où il écrit une
  phrase ; le reste du message se fabrique tout seul.
  - **Ce qui part** : sa phrase, l'écran et la date, la saison et le club, **le détail de l'écran en
    cours** (le fait de match avec son identifiant, sa minute, son texte et ses options ; l'arrêt ;
    le match avec le film, les changements et les notes ; l'offre ; le bilan), **son état** (axes,
    plafonds, liens, lignes, fraîcheur, blessure), **le texte réellement affiché** et les **dix
    dernières lignes du journal**. Un bouton à part copie la sauvegarde, pour rejouer la scène.
  - **Le jeu est statique : il n'y a personne à qui envoyer.** Le bouton passe donc le message à son
    téléphone (`navigator.share`), sinon au presse-papiers, sinon il l'affiche sélectionné — trois
    chemins, parce que le presse-papiers est refusé dans la moitié des contextes mobiles.
  - **Pas de capture d'image, et c'est un choix.** La prendre demanderait une bibliothèque extérieure
    (`html2canvas`) à un jeu qui n'a aucune dépendance et marche hors ligne. Le rapport emporte le
    **texte** de l'écran, qui est ce qui sert vraiment : c'est avec ça qu'on a trouvé les 578
    incohérences de minutes. Il peut toujours joindre sa propre capture à côté.
  - **Les chiffres sont permis dans le rapport** : ce n'est pas le jeu, c'est l'outil qui sert à le
    réparer — la même exception que `labo.html`.
  - **Rien n'est sauvegardé** : `RAP` vit le temps de la fenêtre, et la fenêtre se pose sur le corps
    de la page, donc l'écran qui pose problème reste intact derrière. Le texte est capturé **avant**
    l'ouverture, sinon on rapporterait l'écran du rapport.
  - **La sauvegarde part avec le message** (le propriétaire, 01/10/2026 : « c'est pas pratique de
    devoir copier le texte, vaut mieux intégrer le message dans le copier »). Le bouton ne copiait
    que le JSON, donc il fallait coller la sauvegarde **puis** écrire le problème à côté — c'est
    ce qui s'est passé deux fois. Il copie maintenant **le rapport entier, la phrase en tête**, puis
    la sauvegarde à la suite. Vérifié : 3 Ko de rapport + 57 Ko de sauvegarde, le JSON reste
    relisible tel quel.
  - **Vérifié** : le rapport ouvert et refermé sur les **dix-sept écrans** des deux modes au fil de
    deux saisons, **zéro `undefined`, zéro `[object Object]`, zéro fenêtre qui reste** ; quatre champs
    remis d'aplomb à la mesure (l'adversaire est un objet en championnat et une chaîne le mercredi,
    un fait d'entraîneur·euse porte `titre`/`texte` là où un fait de joueur·euse porte `q`/`opts.p`,
    `m.mvt` est une liste d'objets, une offre porte `ans` et non `duree`) ; l'écran capturé est coupé
    à 1 400 caractères et le dit. Le reste du moteur n'est pas touché.
- **UN PENALTY DOIT FINIR QUELQUE PART** (le propriétaire, 01/10/2026, sauvegarde à l'appui :
  « le penalty n'est pas dans les stats »). Le film montrait « Penalty pour Stade Rennais » à la
  81ᵉ et c'était tout : l'événement était tiré à **14 % des matchs** et ne produisait **rien**
  — ni but au score, ni arrêt, ni raté, et personne ne le tirait. C'est la même règle que les
  minutes du matin même, prise par l'autre bout : **un événement qui affirme quelque chose doit
  se résoudre**.
  - Il s'accroche désormais à un **but réel** de ce camp-là — le film dit « sur penalty » et la
    note le compte déjà — ou il est **manqué**, et il porte alors un nom, une pastille ❌ et
    **1,1 de note en moins** pour celui qui l'a raté. Il se résout **après** que les buteurs sont
    nommés, sinon il n'y a personne à qui l'accrocher.
  - **Il n'est jamais le tien** : ton penalty à toi est une décision (`penA`, `pen`), pas un
    tirage, et un penalty raté tombé du ciel te coûterait sans que tu aies choisi.
  - **Un penalty n'a pas de passeur** : on ne l'accroche qu'à un but qui n'en a pas, sinon le film
    disait « But de X, servi par Y, sur penalty ».
  - **Mesuré, 3 060 matchs** : **0 penalty sans suite** (contre 14 % des matchs avant), 240
    transformés, 194 manqués, **0 penalty avec un passeur**, **score = film 0 écart**.
- **LES MOTS DU PENALTY** (même retour : « la phrase "tu l'envoies à l'opposé" n'est pas claire,
  mets "tu l'envoies au fond du cadre" ou "à côté" »). « À l'opposé » décrit un côté, pas une
  issue : on ne savait pas si c'était dedans. Les quatre issues de `penA` le disent maintenant,
  avec ses mots — **au fond du cadre** / **à côté**, pour toi comme pour le tireur habituel.
  **Vérifié** : les quatre relues à l'écran ; les sept invariants du tableau des notes à zéro
  écart, 31 faits sur 31, score = film 0 écart, zéro doublon de nom ; les minutes à zéro
  incohérence ; 24 carrières entières sans erreur ; `tests/simulate.js` → `ERRORS: none` ;
  **aucune migration** (une sauvegarde prise en plein match garde son événement `penalty`, que le
  film sait toujours afficher).
- **PERSONNE N'APPELAIT PLUS, PARCE QUE J'AVAIS DÉPASSÉ TOUT LE MONDE** (le propriétaire,
  01/10/2026, sauvegarde à l'appui : « ça fait deux saisons que j'ai aucune proposition de club »).
  La fenêtre des offres avait son plancher ancré sur **lui** et non sur le monde
  (`force > cote - 14`) : sa cote valait **99,2** quand le meilleur club du jeu vaut **73**, donc le
  filtre exigeait un club au-dessus de 85 et **aucun des trente-cinq** ne passait. Le garde-fou
  écrit pour qu'un grand club n'appelle pas tous les étés fermait la porte entièrement dès qu'on
  sortait de l'échelle du monde — l'inverse exact de ce que son propre commentaire annonçait.
  - **Mesuré avant de toucher à quoi que ce soit**, 20 carrières entières : ses deux saisons étaient
    le cas doux. De **23 à 32 ans** — tout le sommet d'une carrière — **53 à 68 % des intersaisons
    ne produisaient aucune offre**, et les suites sans rien allaient jusqu'à **douze saisons
    d'affilée**. Au-dessus de 80 de cote : **96 % d'intersaisons à zéro offre**.
  - **La référence est désormais le sommet du monde quand on est au-dessus de lui**
    (`ref = min(cote, sommet)`), donc le plancher suit le championnat et non le joueur. Mesuré
    après : **plus aucune suite au-delà de deux saisons** (une seule fois), et 0 à 10 % de zéro au
    sommet. Sur sa propre sauvegarde : 0 candidat sur 35 → **6 candidats, 2 à 4 offres** par été.
  - **Et la fenêtre a maintenant deux bords**, sans quoi un joueur qui domine son championnat
    recevait les dix-huit clubs **à poids égal** (le terme existant ne pénalise que les clubs
    au-dessus de la cote, et il devient inerte quand plus personne n'est au-dessus) : un club loin
    en dessous n'appelle pas non plus — il n'a pas les moyens, et tu n'irais pas. Mesuré sur un
    joueur qui signe toujours la meilleure offre : il atterrit dans le meilleur club du monde
    **19 % du temps**, 6,3 points en dessous de lui en moyenne.
  - **CE QUE LE DÉFAUT FABRIQUAIT, ET C'EST LE PLUS IMPORTANT** : ne plus recevoir d'offre, c'est
    `resterAuClub()` à vie dans le meilleur club qu'on ait atteint, pendant que le club se
    reconstruit autour de soi. Mesuré, 40 carrières de vingt saisons, avant / après :
    | | déployé | après |
    |---|---|---|
    | titres par carrière | 6,30 (méd. 7, max 14) | **3,27** (méd. 3, max 11) |
    | titres par saison | 0,316 | **0,164** |
    | clubs traversés | 4,7 | **7,3** |
    C'est exactement la bande pour laquelle la pondération des offres avait été calibrée le
    27/09 (**3,3 titres et 6,6 clubs**) : les 6,30 titres de la version en ligne étaient une dérive
    du bug, pas un réglage.
  - **Une sonde qui se trompait, corrigée au passage.** `v2coher.js` comptait 95 à 136
    « incohérences de minutes » — elle attendait `90 − minute d'entrée` pour un entrant et la minute
    de sortie pour un sortant, alors qu'**un joueur peut entrer puis ressortir** (son temps de jeu
    est sortie − entrée). La version déployée en affichait 136 avec la même sonde : c'était elle, pas
    le moteur. Elle lit maintenant l'entrée et la sortie de chaque nom : **0 écart des deux côtés**.
  - **Ce qui reste à décider, et c'est à lui** : avec trois titres au lieu de six, l'ambition
    « tout gagner » n'est plus satisfaite que **23 % des saisons** (contre 37 % sur la version
    déployée, et 53 % le jour où les trois états ont été posés). Sa règle était « une ambition qui
    punit neuf fois sur dix n'est plus une ambition » — 23 % n'y est pas, mais c'est l'ambition dure
    du jeu. Si elle doit redevenir atteignable, le levier est dans son barème, pas dans les offres.
  - **Vérifié** : les sept invariants du tableau des notes à zéro écart (dont la sonde corrigée),
    **31 faits sur 31**, score = film **0 écart** sur 5 567 faits, zéro doublon de nom, les
    incohérences de minutes à zéro ; 24 carrières entières de 18 à 38 ans avec tous les écrans,
    zéro erreur ; `tests/simulate.js` → `ERRORS: none` ; **aucune migration** (`VERSION` ne change
    pas, le calcul se refait à chaque été) — vérifié en reprenant une vraie partie de la version
    déployée à la 17ᵉ journée : saison finie, trêve passée, signature, **deuxième saison entière**
    jouée. Le banc d'essai de la semaine **ne peut pas être touché** : `uneSaison()` s'arrête au
    bilan, donc `genererOffres()` n'y est jamais appelé.
- **LE PLAFOND ÉTAIT DÉCORATIF, ET LES TIENS NE DEMANDAIENT RIEN** (le propriétaire,
  01/10/2026, après les trois propositions : « vas-y dans cet ordre »). Trois questions
  ouvertes, traitées dans l'ordre que j'avais proposé — et **deux des trois diagnostics
  que je lui avais donnés étaient faux**. La mesure les a corrigés avant le code.
  - **1. LE PLAFOND, ET CE N'ÉTAIT PAS UNE ACCUMULATION.** `bougerAxe()` promettait
    « une hausse libre **jusqu'au plafond** » et **ne lisait jamais le plafond** :
    mesuré, 12 carrières entières, **75 % des lectures au-dessus, +5 en moyenne,
    jusqu'à +22,9**. Deux causes séparées, la seconde étant la vraie :
    - le plancher de la marge d'une séance (`.12`) : collé au plafond, une séance rend
      encore deux points de trace par saison, et ça s'accumule vingt ans ;
    - **le potentiel pouvait être tiré sous le point de départ.** `ri(56, 80)` pendant
      que la base de départ monte à 75 (50, plus dix d'origine, plus quinze de qualité
      tirée) : **un axe sur quatre naissait au-dessus de son propre plafond**, jusqu'à
      dix-neuf points. C'est ça, et non la fuite hebdomadaire, qui rendait le plafond
      décoratif.
    Corrigé par deux lignes : `bougerAxe()` borne la hausse à
    `max(base, plafondReel(a), pic[a])`, et le tirage du potentiel garde `MARGE_POT`=6
    au-dessus du départ. **Les trois termes de la borne sont nécessaires** : `base` pour
    ne jamais raboter une carrière déjà au-dessus (elle cesse de monter, elle ne perd
    rien), `plafondReel` pour la vraie limite, et **`pic`** sans quoi la séance mentale
    ne pourrait plus rendre la tête qu'on avait quand `plafondReel` a baissé derrière
    soi — c'est-à-dire la spirale refermée le 27/09, qu'on rouvrirait sans le voir.
    **Mesuré après** : **0 hausse au-dessus de la borne sur 25 882**, **0 axe né
    au-dessus de son plafond**. Le sommet d'une carrière passe de 73,5 à 72,3 et les
    titres de 3,23 à 3,08 (dans le bruit de la sonde) : **`POT_MAX` n'a pas besoin de
    bouger**, ce qui répond à la question que je lui avais laissée.
    **Un résidu que je ne maquille pas** : 71 axes sur 80 finissent la carrière
    au-dessus d'un plafond **usé par l'âge** (jusqu'à +20, au plancher de 40). C'est le
    potentiel qui s'érode plus vite que la base ne le suit (×.55 par saison) — par
    construction, et borné.
  - **2. LE BUT : MESURÉ, ESSAYÉ, PUIS REMIS EN PLACE.** Je lui avais signalé deux
    écarts. Les deux existent, **aucun des deux n'est un défaut** :
    - *ton but paie 0,70, celui d'un coéquipier 1,50.* Essayé une table commune. Mesuré,
      28 carrières : un doublé te mettait à **9,09**, un triplé à **9,60**, les notes à
      9,5 et plus passaient de **3,2 % à 8,6 %** et les matchs au-dessus de 7,5 de
      **32,6 % à 42,5 %** — le 10 cessait d'être rare (27/09) et les grands soirs
      redevenaient ordinaires (29/09). Resserrer la suite de la table ne suffisait pas
      (encore 8,0 %). La raison est structurelle : **les deux notes ne portent pas la
      même chose** — la tienne additionne tes faits de match, ta forme, ta tête, tes
      cartons et la difficulté du duel, celle d'un coéquipier ne porte que le film. Un
      but y pèse plus parce qu'il y est presque seul. **Deux tables, et c'est juste.**
    - *réussir un fait paie +0,70 quand le rater coûte −1,71*, soit 2,4×. **Faux** :
      c'est la lecture de la formule, pas de la note. Mesuré par la note réelle sur
      l'arbre déployé, un fait **réussi paie +0,95** et un fait **raté coûte −1,40** —
      **1,5× et non 2,4×**, parce qu'un fait réussi gagne aussi le match et que le
      résultat se paie à part. Rien à corriger.
    Vérifié que le retour en arrière est complet : contre la version en ligne, la
    distribution est **identique** (moyenne 6,90 → 6,90 · sous 5,0 10,3 → 10,7 % ·
    au-dessus de 7,5 34,9 → 34,8 % · 9,5 et plus 3,5 → 4,0 %).
  - **3. LES TIENS SATURAIENT, COMME LES SUPPORTERS AVANT LE 29/09.** Son ambition
    « rester près des miens » ne lui reprochait jamais rien : mesuré, **satisfaite 100 %
    sur 140 saisons**. J'ai d'abord corrigé son barème (il lit maintenant **ce que la
    saison leur a fait** et non le niveau, avec le niveau comme plancher) — et ça n'a
    rien changé : **100 % → 98 %**. La cause était en dessous. Mesuré : `S.vie.proches`
    a une **médiane de 100**, et **64 % des semaines sont à 100 même en ne faisant
    jamais rien pour eux** — l'usure annuelle de 2,2 ne pèse rien face aux +16 d'un été
    et aux +22 d'une maison. Donc ni l'ambition ne pouvait rien lire, **ni la
    récupération mentale qu'ils pilotent** (+0,12 contre +0,3) ne variait jamais : une
    mécanique qui ne varie pas n'existe pas. Même correctif que pour le stade : **un
    rappel** (2,2 % par journée vers 46), le plancher du premier gros salaire tenant
    toujours en dessous. « Le football les éloigne tout seul » était écrit depuis le
    27/09 ; maintenant c'est vrai.
    **Mesuré après** : quand on s'en occupe, 5ᵉ 69 · **médiane 86** · 95ᵉ 97 ; quand on
    les néglige, 5ᵉ 57 · **médiane 68** · 95ᵉ 80 ; **0 % des semaines à 100** dans les
    deux cas. Et l'ambition devient un arbitrage : **54 % réussi · 46 % « tu as dérivé »
    · 0 % raté**, contre 99/1/0 en ligne.
  - **Et deux chiffres que la mesure a rendus à leur place** : « tout gagner » ne punit
    pas 77 % des saisons comme je l'avais écrit (ce chiffre fondait le presque-compte
    avec l'échec) mais **39 %**, inchangé par ce lot — sa règle (« une ambition qui punit
    neuf fois sur dix ») n'est pas franchie. Et « construire autre chose » n'est pas à
    90 % de raté : c'était une sonde dont le joueur **ne construisait jamais**. Avec un
    joueur qui bâtit : **14 % réussi · 75 % presque · 11 % raté**.
  - **Vérifié** : les sept invariants du tableau des notes à zéro écart, **31 faits sur
    31**, score = film **0 écart**, zéro doublon de nom, les incohérences de minutes à
    zéro ; 24 carrières entières de 18 à 38 ans avec tous les écrans, zéro erreur ;
    `tests/simulate.js` → `ERRORS: none` ; le banc d'essai à **250 saisons par ligne**
    tient l'invariant aux trois croisements (académie·M matchs technique 22,1±0,46 /
    trace poste +7,0 ; quartier·D matchs 21,6 à égalité / trace physique +10,1 ;
    étranger·A matchs physique 19,7 et poste 19,6 à une erreur-type / trace technique
    +9,2) et **« toujours lever le pied » ne prend les matchs nulle part** ; **aucune
    migration** — `MARGE_POT` ne s'applique qu'à la création, la borne de `bougerAxe()`
    ne rabote pas une base acquise, et `prochesAvant` se pose au premier bilan. Vérifié
    en reprenant une vraie partie de la version déployée à la 17ᵉ journée : saison
    finie, trêve passée, **deuxième saison entière** jouée.
- **LE MERCATO DU COACH, SA VIE, ET SON BANC D'ESSAI** (le propriétaire, 01/10/2026 : « Fait les
  3 »). Les trois dernières pièces manquantes du 2.0, dans l'ordre où je les lui avais proposées.
  Chacune a commencé par révéler un défaut plus ancien qu'elle, et c'est la mesure qui les a
  trouvés — aucun ne se voit à la lecture.
  - **1. LE MERCATO (sa partie préférée du mode, 21/09/2026).** Un dossier à la fois, comme en 1.0,
    et il a fallu commencer par fusionner deux effectifs : `S.ligue.equipes` donnait à **ton** club
    vingt-deux joueurs fantômes dont la force découlait, pendant que tes vrais joueurs étaient tirés
    de cette force — deux populations pour un vestiaire, dont une que tu ne verrais jamais. Et on ne
    transfère que des gens qui existent. `cOuvrirMercato()` (l'été **et** l'hiver, à la 17ᵉ journée
    quand l'époque a un mercato d'hiver), `cCibles()` (la pile, triée du faisable au hors de
    portée), `cRecruter()`, `cVendre()`, et surtout **`cManque()` + `cVentesQuiSuffisent()`** : ce
    qui bloque est écrit au centime, avec la vente qui le débloquerait — c'était son reproche de la
    1.0 (« les 10 000 € manquants qu'on ne voyait pas »).
    - **Le plafond salarial était sur la mauvaise base.** `salaireDe()` est **convexe en niveau**,
      donc la somme de vingt-deux vrais salaires dépasse vingt-deux fois le salaire du niveau moyen :
      mesuré, **12 clubs sur 60 étaient déjà au-dessus du plafond avant la moindre action**, et une
      fenêtre fermait à 159 %. `cPoserPlafond()` le fige par saison à
      `max(plafond du club, masse héritée × 1,12)` — ce qui évite aussi le défaut inverse noté en 1.0,
      où le plafond suivait tes propres dépenses. Mesuré après : **0 club sur 60** au-dessus à
      l'ouverture, 115 % au pire à la fermeture.
    - **Une mécanique morte dans la pile** : mesuré `{"club": 560}` — les dossiers de l'étranger et
      du centre de formation n'arrivaient **jamais** sur la table, donc la seule porte vers l'ambition
      « faire éclore » était fermée. Le tri lit maintenant `x.merite` (le potentiel compte pour
      moitié à 21 ans et moins) et des places sont réservées : `{"club":360,"centre":80,"etranger":120}`.
    - **Un `[object Object]` à l'écran, et personne pour le recevoir** : l'arrêt `capitaine` rendait
      l'**objet** joueur là où les cinq autres familles rendent un nom — donc le texte imprimait
      l'objet **et** `cAppliquer`'s `find(j => j.nom === sujet)` ne trouvait personne, si bien que
      l'effet ne s'appliquait à personne. Défaut antérieur, trouvé en rendant tous les écrans sur
      71 fenêtres de mercato.
    - **Mesuré, 86 fenêtres sur 12 carrières** (dont 27 d'hiver) : 12,4 dossiers par fenêtre,
      274 recrues et 333 départs, le marché automatique te prend 0,9 joueur par fenêtre, masse à la
      fermeture **85 % de médiane**, effectif à 22, et **333 des 342 dossiers bloqués** avaient une
      vente qui suffisait.
  - **2. LA VIE ET L'ARGENT DU COACH.** Même trou que côté joueur·euse avant le 27/09 : mesuré,
    `S.argent` avait une **médiane de zéro et un maximum de zéro** — il avait un salaire que
    personne ne lui versait. `cEncaisserLaSaison()` crédite le compte, `cPrimes()` nomme ce que
    l'année a rapporté (le titre, la coupe, l'Europe, la montée, **l'objectif tenu** — la prime d'un
    entraîneur, qui n'a pas de matchs joués à faire valoir), et `ecranCVie()` est le dernier temps
    de l'intersaison : bilan → l'été → les offres → le mercato → **toi**.
    - **Trois façons de passer l'année** (mettre de côté, faire vivre les tiens, payer ton staff de
      ta poche) et **quatre chantiers**, dans les mots d'un entraîneur : la maison des tiens,
      **écrire ta méthode**, **un centre à ton nom**, monter une affaire. Chacun coûte un multiple de
      ton **meilleur** salaire, et chacun laisse une trace que le bilan de carrière relit.
    - **UN ENTRAÎNEUR GAGNAIT 2 À 25 k€ PAR AN.** `cSalaire()` passait la **force d'un club** à
      `salaireDe()`, qui est la courbe d'un **joueur** — convexe, parce qu'un très bon joueur vaut dix
      fois un bon. Un club de D2 vaut 45, c'est-à-dire le pied de la courbe, c'est-à-dire rien :
      mesuré sur une carrière entière, **93 k€ sur le compte après vingt-cinq saisons**, et donc aucun
      chantier possible. `cSalaireDe()` est une courbe à soi (0,22 M€ en D2, 0,6 pour un milieu de
      Ligue 1, 2,7 pour un grand de France), avec le palmarès jusqu'à +80 %. Mesuré après : salaire
      maximal **630 k€ à 1,6 M€**, compte à 3-22 M€, et **2,75 chantiers par carrière** quand on
      bâtit contre 0 quand on garde tout.
    - **LA COTE NE VOYAIT PAS LE COACH.** Mesuré, 240 saisons : ses axes montent de 59 à 70 (leur
      plafond) entre la première saison et la dix-septième et sa cote **ne bougeait que de 49 à 54** —
      onze points de métier achetaient un point de cote, par le seul `reseau` à .08. Donc la force du
      club stagnait à 48 dans un monde dont le meilleur vaut 62-67, **53 % des saisons se jouaient en
      D2**, et « gagner » était hors de portée. C'est la boucle fermée de ce matin prise par l'autre
      bout : il fallait un grand club pour bien paraître, et bien paraître pour avoir un grand club.
      `cNiveauCoach()` (les trois axes hors réseau, qui garde son terme propre) entre dans `cCote()` à
      `.35`. Mesuré après : cote **47 → 63** sur la carrière, club max 65, **43 % de D2**.
    - **LES TIENS SATURAIENT AUX DEUX BOUTS, et mon commentaire disait le contraire.** J'avais écrit
      dans le code que la jauge du coach n'avait pas besoin d'un rappel (médiane 64 mesurée). C'était
      vrai **avant** que l'écran de vie existe : mesuré après, elle devient **bimodale** — 100 de
      médiane quand on s'occupe des siens (la maison vaut +22) et **5** quand on ne le fait jamais.
      Le même rappel que le joueur·euse (2,2 % par journée vers 46) ferme **les deux bouts d'un
      coup**. Mesuré : médiane **64 / 45 / 64** selon la politique, et 0 % de semaines à 100.
    - **UNE PROMESSE D'ÉCRAN SANS CONSÉQUENCE** : la pastille de « écrire ta méthode » annonçait « tu
      as la tête ailleurs cette saison » et `S.lectureDure` n'était **lu nulle part**. La saison où tu
      écris, tes séances rendent 35 % de moins, et le compte rendu le dit.
    - **L'ÉCRAN DE VIE S'OUVRAIT AVANT LA PREMIÈRE SAISON** : `anVie` partait à zéro, donc le mercato
      d'ouverture y renvoyait avant d'avoir entraîné — il n'y a pas d'intersaison avant d'avoir
      entraîné. Trouvé par le banc d'essai, qui cassait au deuxième écran.
    - **FAIRE ÉCLORE N'EST PAS AVOIR UN EFFECTIF JEUNE.** Les trois ambitions du coach n'avaient
      **jamais été mesurées**. Sur 454 saisons : « bâtir une maison » 50/39/11 (bien calibrée),
      « gagner » 10/10/**80**, et « faire éclore » **satisfaite 100 % du temps** — son test était
      « trois joueurs de moins de 23 ans à dix matchs », et un effectif de vingt-deux en compte
      **neuf** de médiane. Elle mesurait la pyramide des âges du club, qu'on ne choisit pas. Un jeune
      qui éclôt est un jeune que tu as **titularisé** et qui a **répondu** : 22 ans ou moins, la
      moitié de la saison, une moyenne au-dessus de 6,6. Mesuré après, sur 149 saisons de carrières
      entières : **24 % réussi · 32 % presque · 44 % raté** — un arbitrage, enfin.
    - **Et le rapport de bug ne savait décrire ni le mercato ni la vie**, dans aucun des deux modes,
      alors que c'est là qu'un chiffre d'argent peut mentir et que le rapport est l'outil avec lequel
      il me le dit. `rapportDetail()` a maintenant les deux branches : le dossier sur la table, le
      budget, la masse contre le plafond, ce qui bloque au centime ; et le compte, le salaire, les
      chantiers construits, ceux qui sont à portée et le catalogue avec ses prix.
  - **3. LE BANC D'ESSAI DU COACH, DANS `labo.html`.** Il vivait dans une sonde, donc le propriétaire
    ne pouvait pas le lancer lui-même alors qu'il lance celui du joueur·euse. Neuf politiques de
    semaine, et **chaque colonne qui décide porte son erreur-type** — y compris, désormais, celles
    des deux bancs du joueur·euse : c'est la leçon de méthode du 29/09, qui ne vivait que dans les
    sondes.
    - **Deux fausses lectures fermées, les deux vues à l'écran avant de livrer.** (a) Le banc cassait
      au premier écran (le mercato que le lot 1 ouvre en août) et annonçait les neuf politiques
      « remercié 100 % ». (b) Une politique qui fait virer à chaque saison affichait une place moyenne
      de **0** et **prenait l'or** : une case sans mesure vaut maintenant `null`, ne se peint pas et
      s'écrit « — ».
    - **Et l'invariant du coach n'était pas celui que j'avais écrit** : la **place** suit les points,
      c'est le même signal vu par le président. Ce qui doit se séparer, c'est **le résultat et la
      trace**. Mesuré à 20 saisons par ligne : le résultat à « vidéo, vestiaire, repos » (38,1±1,7
      points, 13,0ᵉ±0,8), la trace à « toujours la vidéo » (+16,3±1,7), et « toujours du repos » à
      36,0±2,7 — donc à égalité sur les points, ce que l'erreur-type dit et qu'une moyenne nue
      cachait.
  - **Vérifié** : les sept invariants du tableau des notes à zéro écart, **31 faits sur 31**,
    score = film **0 écart** sur 5 541 faits, zéro doublon de nom, les incohérences de minutes à
    zéro ; 24 carrières entières de joueur·euse avec tous les écrans, zéro erreur ;
    `tests/simulate.js` → `ERRORS: none` ; le banc de la semaine à **150 saisons par ligne** tient
    l'invariant aux trois croisements (académie·M matchs technique 22,0±0,61 / trace poste +6,8 ;
    quartier·D matchs semaine normale 21,8±0,63 / trace physique +10,0 ; étranger·A matchs poste
    19,9±0,65 / trace technique +9,1) et **« toujours lever le pied » ne prend les matchs nulle
    part** ; le rapport ouvert et refermé sur **les dix-neuf écrans** des deux modes, zéro
    `undefined`, zéro fenêtre qui reste ; **aucune migration** (`VERSION` ne bouge pas : `plafondMasse`
    retombe sur son calcul, `anVie` manquant ouvre l'écran de vie au premier été) — vérifié sur une
    vraie partie d'**entraîneur·euse** de la version déployée reprise à la 17ᵉ journée : remercié,
    signature ailleurs, mercato d'été, écran de vie, **deux saisons entières**, 22 joueurs, zéro
    doublon ; et sur une vraie partie de joueur·euse, deux saisons entières.
  - **Ce qui reste à décider, et c'est à lui** : l'ambition « gagner » du coach punit **80 à 87 % des
    saisons** (deux mesures de ~160 saisons), pour 0,33 titre et 0,72 coupe par carrière de 25
    saisons. Sa règle est « une ambition qui punit neuf fois sur dix n'est plus une ambition » : on
    n'y est pas, mais c'est deux fois plus dur que le « tout gagner » du joueur·euse (39 %). Si elle
    doit s'adoucir, le levier est sa bande *presque* (aujourd'hui podium ou montée — une finale de
    coupe n'y compte pas) ou le fait qu'un coach reste dans la moitié basse du tableau (force de club
    médiane 49, 90ᵉ centile 54, maximum 64 dans un monde dont le meilleur vaut 62-67).
- **UN FAIT DE MATCH NE LAISSAIT PRESQUE AUCUNE TRACE** (le propriétaire, 02/10/2026,
  rapport à l'appui : « pourquoi mon fait de match n'est pas comptabilisé dans résultat et
  dans mes stat », sur un penalty tiré et réussi à la 25ᵉ). Son but, lui, était bien compté
  (score 2-1, deux buts, pastilles ⚽⚽, la note à 8,4) : ce qui manquait, c'est tout le
  reste. Deux causes séparées, et une troisième chose qui n'existait pas.
  1. **« Ce que ça change » comparait un état d'après à un état d'après.** La photo des
     jauges (`g0`, `l0`, `e0`) était prise dans `finirMatch()`, c'est-à-dire **après** que
     les faits ont appliqué leurs effets par `effetFait()`. Son penalty réussi donnait
     `ment +1,5` et `supporters +3` ; la comparaison voyait zéro. `photoAvantMatch()` est
     désormais prise au **coup d'envoi** et rangée sur `m.av`, pour qu'une sauvegarde prise
     **en plein match** la retrouve au rechargement (sans elle, repli sur l'état du moment —
     l'ancien comportement, jamais une erreur).
  2. **Les axes et le corps n'avaient aucun canal** : `m.mvt` ne lisait que `S.liens`, les
     trois lignes et la fraîcheur. Mesuré, `tech`, `phys`, `spec` et `corps` étaient à
     **98 effets sur 98 invisibles**. Ils ont leur ligne, avec l'icône de la séance qui les
     nourrit (⚽ 💪 🧠 🎯), et un seuil à **.25 au lieu de .8** — possible sans risque parce
     qu'entre le coup d'envoi et la fin, **seuls les faits** touchent ces axes.
  3. **Tes faits n'étaient comptés nulle part** : ni dans la saison, ni dans la carrière.
     `S.stats.faits` / `faitsOk` les comptent, et les deux bilans portent une case
     **faits de match** (« 14/23 »).
  - **Mesuré, 510 faits joués, 561 effets appliqués** : les invisibles passent de **52 % à
    20 %**. Et le reste n'est pas un trou d'affichage : **35** sont des effets qui ne
    bougent réellement rien (un axe déjà au-dessus de son plafond — `bougerAxe` ne monte
    plus —, une jauge à 100), les autres sont des nets annulés par le match lui-même, et
    un +1 de mental dans une soirée qui en coûte 1,7 ne doit pas s'annoncer comme un gain.
  - **DEUX DÉFAUTS DANS MA PROPRE CORRECTION, vus à l'écran avant de livrer.** (a) Je
    comparais `base + boost`, or le **boost se divise par deux à chaque match** par
    construction : « Ton poste — ce match t'en a pris un peu » sortait à **tous** les
    matchs, fait ou pas. On compare la **base**, qui est la trace et ce qu'un fait déplace.
    (b) Le mental apparaissait **deux fois** sur un penalty manqué — sa ligne d'axe et le
    « Tu rumines : … » qui nomme déjà la raison. Il n'entre plus qu'**en gain**.
  - **Vérifié** : à **graine fixe**, le même match avant et après donne le **même score, la
    même note et les mêmes faits** — le lot est un lot d'affichage, aucun chiffre du moteur
    ne bouge ; **31 faits sur 31**, score = film **0 écart** sur 5 243 faits ; les minutes à
    zéro incohérence sur 2 004 faits ; zéro doublon de nom ; 24 carrières entières avec tous
    les écrans, zéro erreur ; `tests/simulate.js` → `ERRORS: none` ; **aucune migration**
    (`VERSION` ne bouge pas) — vérifié en reprenant une vraie partie de la version déployée
    **arrêtée sur un fait de match**, sans photo d'avant-match : repli, saison finie, trêve
    passée, **deuxième saison entière**. Le banc de la semaine n'est pas touché :
    `uneSaison()` ne lit jamais `m.mvt`.
  - **Ce que ça ne répare pas, et il faut le savoir** : le match **déjà joué** de sa
    sauvegarde ne changera pas — sa photo d'avant-match n'existe pas. C'est au match suivant
    que « Ce que ça change » dira ce que son penalty a produit.
  - **Un résidu trouvé en mesurant, et qui n'est pas de ce lot** : une sonde sur 1 700 matchs
    a signalé **une** ligne de notes à « 1 min » pour un entrant sorti la minute de son
    entrée (0 minute réelle). Quatre passages de plus — deux sur la version déployée, deux
    sur celle-ci — sont à **zéro** : c'est un cas pré-existant de l'ordre de un match sur
    cinq mille, de la même famille que l'écart « un match sur seize mille » déjà noté le
    27/09. `planChangements()` ne garantit pas deux minutes entre l'entrée et la sortie d'un
    même joueur là où `sortirDuMatch()` le fait.
- **RACCROCHER QUAND ON L'A DÉCIDÉ** (le propriétaire, 02/10/2026 : « il faut un bouton pour
  mettre fin à la carrière quand on veut prendre la retraite, un bouton suffit »). Une carrière
  ne s'arrêtait que de trois façons, et **aucune n'était la sienne** : l'âge (`FIN_CARRIERE`),
  le téléphone qui ne sonne plus (`finCarriere("personne")`), ou le renvoi suivi du silence
  côté entraîneur·euse. On pouvait donc être au sommet à trente ans et n'avoir aucun moyen de
  dire stop — alors que savoir s'arrêter est une décision de carrière, c'est-à-dire exactement
  le sujet du jeu.
  - **Où le bouton vit** : sur l'**écran des offres**, dans les deux modes, parce que c'est le
    seul moment où l'on choisit déjà où l'on joue l'année suivante. Pas sur l'écran de la
    semaine : on ne raccroche pas un lundi de février, et l'y mettre aurait posé un bouton de
    fin de partie à côté de trente-quatre décisions de séance par saison.
  - **Deux temps sur le même bouton**, et aucune boîte de dialogue : « 🏁 Raccrocher » affiche
    ce qu'il va se passer, puis « 🏁 Oui, j'arrête ma carrière » le fait. Vingt saisons ne
    s'effacent pas sur un clic de travers, et ça reste un bouton, comme demandé.
  - **N'importe quoi d'autre annule** : `S.raccroche` est remis à zéro à l'ouverture des offres,
    en refusant une proposition, en ouvrant le mercato et en démarrant la saison — donc une
    confirmation armée ne peut pas traîner jusqu'à l'été suivant et partir au premier clic.
    Mesuré : armée puis signature → éteinte ; l'été suivant → l'écran se rend sans confirmation.
  - **Le bilan de carrière le dit** : les deux écrans de fin ont leur phrase pour cette raison-là
    (« Tu t'es arrêté au moment que tu avais choisi. Tout le monde n'a pas ce luxe. » /
    « Tu as rendu le survêtement au moment que tu avais choisi. »), sinon on lirait « il y a un
    âge où le corps tranche à ta place » après avoir tranché soi-même.
  - **Pas de doublon** : sur la branche « plus personne n'appelle », où l'on est libre et où
    « Arrêter là » **est** la fin de carrière, le bouton ne s'affiche pas. Vérifié à l'écran.
  - **Aucun chiffre du moteur ne peut avoir bougé** : `S.raccroche` n'est lu que par
    `raccrocher()`, `cRaccrocher()` et `raccrocherHTML()` — rien d'autre dans les quatre
    fichiers. C'est un lot d'écran.
  - **Vérifié** : les trois branches de l'écran des offres et les deux écrans de fin rendus dans
    les deux modes, zéro `undefined`, le premier clic ne quitte pas l'écran et le second termine
    la carrière avec la bonne raison ; une sauvegarde prise **avec la confirmation armée** se
    recharge dessus et le clic suivant fonctionne ; les sept invariants du tableau des notes à
    zéro écart sur 1 700 matchs, 31 faits sur 31, score = film **0 écart** sur 5 620 faits, les
    minutes à zéro incohérence sur 2 003 faits ; 24 carrières entières de 18 à 38 ans avec tous
    les écrans, zéro erreur ; `tests/simulate.js` → `ERRORS: none` ; **aucune migration**
    (`VERSION` ne bouge pas : une sauvegarde v15 n'a pas de `raccroche`, ce qui vaut « pas de
    confirmation en attente ») — vérifié sur une vraie partie de joueur·euse **et** une vraie
    partie d'entraîneur·euse de la version déployée, reprises à la 17ᵉ journée, saison finie,
    trêve passée, deuxième saison jouée.
- **ON PEUT PARTIR À L'ÉTRANGER** (le propriétaire, 02/10/2026 : « il faut d'autres clubs,
  c'est ennuyeux de rester dans un seul pays »). Le monde du 2.0 était **trente-six clubs
  français** : `EU_CLUBS` ne servait que d'adversaire de coupe d'Europe, `WORLD_CLUBS`
  n'était lu nulle part, et le « parti à l'étranger » du mercato n'était pas une
  destination mais une sortie du monde. On joue maintenant **cinq championnats**, dans les
  deux modes.
  - **CE QUI DÉCIDE DES DESTINATIONS, C'EST LE VIVIER**, et c'est une mesure, pas un choix
    de goût : il faut **dix-huit clubs** pour une saison de trente-quatre journées, sur
    laquelle tout est calibré (le rythme des décisions, les cinq tours de coupe, les cinq
    fenêtres de sélection, les trois bancs d'essai). Mesuré sur `EU_CLUBS` + les clubs de
    complément : l'Angleterre en fournit 28, l'Italie 23, l'Espagne et l'Allemagne 22 —
    mais les Pays-Bas 15, le Portugal 13, la Belgique 12, et l'Amérique du Sud **neuf en
    1970**. Les quatre premiers sont donc jouables ; les autres restent ce qu'ils étaient,
    des adversaires d'Europe. Un championnat à quatorze clubs jouerait vingt-six journées,
    c'est-à-dire qu'il faudrait re-régler tout le reste.
  - **`S.pays` est le pays où tu joues, et le monde simulé est le sien.** `creerLigue()`
    prend un pays ; la France garde ses deux divisions, l'étranger n'en a qu'une (le vivier
    n'en porte pas deux). **Le championnat qu'on quitte est rangé dans `S.mondes`** et
    vieilli d'autant d'étés qu'on a passés ailleurs : y revenir, c'est retrouver les clubs
    qu'on a connus, pas un championnat d'inconnus. La sauvegarde passe de 268 à **352-385 Ko**
    après une carrière à deux pays.
  - **Hors de France, pas de montée ni de descente — mais le bas de tableau compte quand
    même** : les trois derniers quittent l'élite et trois clubs du vivier prennent leur
    place (`renouvelerElite()`). Et **si c'est ton club, il n'y a pas d'échelon inférieur où
    te suivre : ton contrat tombe et il faut partir.** C'est la deuxième chose du jeu qui
    t'y oblige, après le non-renouvellement — avec une offre garantie, parce qu'une cause de
    départ forcé ajoutée aujourd'hui ne doit pas finir une carrière à vingt-quatre ans sur
    un tirage à zéro offre.
  - **L'ÉPOQUE DÉCIDE DE QUI APPELLE, PAS SEULEMENT DE LA FRÉQUENCE.** Avant l'arrêt Bosman,
    un club n'aligne que deux étrangers : il ne dépense une de ces deux places que pour
    quelqu'un dont il est sûr, donc **seuls les clubs d'histoire** font venir un joueur de
    l'étranger. Après 1995, tout le tableau peut appeler. Mesuré, une offre de l'étranger
    arrive dans **8 à 23 % des intersaisons avant Bosman et 42 à 49 % après**.
  - **L'argent est l'autre moitié de la raison de partir** : un facteur par pays et par
    époque (`PAYS[].sal`) — l'Italie de 1984 à 1999 et l'Angleterre d'après les droits télé
    paient ce que la France ne paie pas. Premier calibrage à 1,9 / 1,7 / 1,55 / 1,3 : le
    salaire médian d'une offre étrangère valait **deux fois** celui d'une offre française,
    donc l'argent n'était plus un arbitrage. Resserré à 1,5 / 1,45 / 1,35 / 1,2.
  - **CINQ DÉFAUTS TROUVÉS À LA MESURE, et le quatrième est le plus important.**
    1. **Un championnat a besoin de clubs de réserve.** Avec un vivier de dix-huit ou
       dix-neuf clubs, `renouvelerElite()` sortait les trois derniers et ne trouvait
       personne : mesuré, **l'Espagne tombait de 18 à 16 clubs en deux saisons et
       l'Allemagne à 15**. Les listes de complément passent à vingt-deux clubs par pays, et
       on ne sort plus que ce qu'on peut remplacer.
    2. **204 doublons de club et 272 de joueur sur dix-huit carrières** : en rentrant en
       France, un club rangé dans l'échelon inférieur du monde qu'on avait quitté n'était
       pas trouvé dans l'élite — `assurerClub()` ne regardait qu'une division — donc on
       l'ajoutait et il existait **deux fois, avec ses vingt-deux joueurs**.
    3. **Partir était une promotion, pas une décision** : avec les seuls clubs d'histoire,
       **toute** offre venue d'ailleurs était un grand club — 4,45 titres par carrière pour
       qui partait systématiquement contre 2,83 sur la version déployée. C'est ce qui a
       amené la règle de Bosman ci-dessus, et un coût d'adaptation : changer de **pays**
       démarre à 40 de confiance du coach et 44 de confiance du club, là où changer de club
       remet 50 et 52. Le coach ne te connaît pas, et c'est lui qui fait le onze.
    4. **LE COÛT QUE J'ANNONÇAIS N'ÉTAIT PAS PAYÉ.** Mesuré sur 30 carrières par ligne :
       partir dès qu'on pouvait laissait **les tiens à 64 et sept sélections**, exactement
       comme en restant. Le −12 du jour de la signature était effacé en une saison par le
       rappel des proches (2,2 % par journée vers 46), et le −16 sur la sélection par sa
       convergence. Je promettais donc un prix que personne ne payait, ce qui est la règle
       du projet prise à l'envers. **Vivre loin est un état, pas un événement** : la cible
       du rappel tombe à 33 quand on joue à l'étranger, et la cible de la sélection est
       amortie (×0,68 avant Bosman, ×0,9 après — un sélectionneur ne se déplaçait pas pour
       suivre un expatrié, et même à la télévision il regarde d'abord son championnat).
       Premier calibrage trop dur (×0,5 / ×0,82) : **zéro sélection de médiane**, c'est-à-dire
       un sous-système supprimé plutôt que taxé.
    5. **« Les tiens restent ici » s'affichait à quelqu'un qui rentrait chez lui.** Vu à
       l'écran avant de livrer : une offre française quand on joue en Angleterre annonçait
       le prix d'un départ. `S.natal` existe, rentrer **rend** dix points aux tiens, ne coûte
       pas de mental, ne coûte plus la sélection, et la phrase dit « le sélectionneur te
       reverra jouer chaque semaine ».
  - **MESURÉ, 90 CARRIÈRES PAR LIGNE** (l'erreur-type sur les titres vaut 0,26) :
    | | on ne part jamais | on part dès qu'on peut |
    |---|---|---|
    | titres par carrière | 3,22 | **3,79** (+0,57, soit 2,2 erreurs-types) |
    | gagné sur la carrière | 21,6 | **25,9** (+20 %) |
    | les tiens à la fin | **64** | 59 |
    | sélections | **5** | **0** |
    | clubs traversés | 9 | 14 |
    | matchs | 582 | 579 |
    Donc **c'est un arbitrage, et il est net** : on échange sa carrière internationale et
    une part de sa vie de famille contre des trophées de club et de l'argent. C'est, mot
    pour mot, l'histoire des Français partis en Italie ou en Espagne avant Bosman.
  - **Ce qui reste à décider, et c'est à lui** : les +20 % d'argent rendent **les deux gros
    chantiers moins rares** — mesuré sur les 24 carrières de `v2vie` : l'affaire passe de 12
    à 17 carrières sur 24 et l'école de foot de 3 à 7. Si les chantiers doivent rester un
    choix, le levier est leur prix, pas les offres. Et si +0,57 titre lui paraît trop, le
    levier est la fenêtre des offres étrangères (`ETRANGER_AVANT` / `ETRANGER_APRES`).
  - **Ce qui n'est pas là** : les Pays-Bas, le Portugal, la Belgique et l'Amérique du Sud
    (pas assez de clubs pour dix-huit sans inventer des noms) ; et quelques clubs de
    complément sont anachroniques dans les premières époques (Brighton en 1962), comme ils
    l'étaient déjà en 1.0.
  - **Vérifié** : les sept invariants du tableau des notes à zéro écart sur 1 700 matchs,
    **31 faits sur 31**, score = film **0 écart** sur 5 638 faits, les minutes à zéro
    incohérence, **zéro doublon de nom** et **dix-huit clubs dans les cinq championnats** sur
    90 carrières par ligne ; 24 carrières entières avec tous les écrans, zéro erreur ; les
    écrans d'offre relus dans les trois sens (partir, rentrer, repartir) sans un
    `undefined`, le rapport de bug ouvert dessus ; le mode entraîneur·euse joué sur douze
    carrières entières (50 % des intersaisons avec une offre étrangère, cinq pays, zéro
    erreur) ; `tests/simulate.js` → `ERRORS: none` ; **aucune migration** (`VERSION` reste à
    15 : une sauvegarde v15 n'a pas de `pays`, ce qui vaut la France, ni de `mondes`) —
    vérifié sur une vraie partie de joueur·euse **et** d'entraîneur·euse de la version
    déployée, reprises à la 17ᵉ journée, saison finie, trêve passée, deuxième saison jouée.
- **LA TRÊVE, LA BOUTIQUE, ET LES PROJETS QUI VIVENT** (le propriétaire, 02/10/2026 :
  « je ne vois pas les pages des temps hors football », puis, à la question : « où est la
  boutique ? Je pensais qu'il y aurait des arrêts pour les projets, pour l'image, etc. Je
  pensais qu'il y aurait des pauses dans les trêves »). **Mesuré avant de rien toucher**,
  20 saisons jouées d'affilée : les trois écrans hors football existaient et sortaient
  bien — l'été, le mercato, la vie, **un par saison** — plus **5,8 arrêts hors football
  par saison** (31 % des arrêts : la famille, la rumeur, le sponsor, le père au stade).
  Rien ne manquait de ce côté-là. Ce qui manquait, ce sont **ses trois mots** :
  1. **Une boutique.** L'argent n'avait que quatre choses à acheter — les quatre
     chantiers — une fois par an, rangées comme des options parmi d'autres. Il n'y avait
     pas de **lieu** où dépenser, et rien qui transforme un compte en football.
  2. **Des arrêts pour les projets.** Un chantier était un achat et une ligne au bilan de
     carrière : après, il ne se passait plus rien.
  3. **Des pauses dans les trêves.** Il n'y en avait **aucune** : trente-quatre journées
     d'affilée, et le seul temps où l'on souffle était en juin.
  - **LA TRÊVE D'HIVER** (`J_TREVE` = 17) coupe la saison en deux : on y lit sa
    demi-saison (matchs, titularisations, moyenne, place), **la boutique ouvre**, et on
    décide de quinze jours — dix jours au soleil (des jambes et la tête, mais le coach te
    trouve en retard), rester au centre (ton axe le plus loin de son plafond, et il voit
    qui est là), rentrer chez toi (les tiens, vraiment), te faire soigner (le corps, et
    moins de blessures jusqu'en juin). Aucune n'a le beurre et l'argent du beurre.
  - **LA BOUTIQUE** : cinq achats, chacun branché sur une mécanique **qui existait déjà**,
    donc chacun mesurable — un kiné à toi (le tirage de blessure, ×0,66), un préparateur
    personnel (`recupPhys()`, +14 %), un analyste vidéo (la réussite des faits, +6 points),
    un attaché de presse (le sponsor vient trois fois au lieu de deux et paie la moitié de
    plus), l'agent qui compte (+3 de cote aux offres, deux fois ce que vaut le stade d'un
    bout à l'autre). Et les quatre chantiers au même endroit, sous **ce qui restera après**.
    Ce qu'on ne peut pas se payer **s'affiche quand même**, éteint, avec ce qui manque au
    centime : savoir qu'une école de foot coûte trois fois ce qu'on a est une information.
  - **CE QU'ON ACHÈTE SE PAIE CHAQUE ANNÉE** (`ENTRETIEN`), et c'est la correction qui a
    fait le lot. Mesuré sans entretien, dix carrières : **les cinq achats étaient pris dans
    dix carrières sur dix** et l'école de foot n'était **jamais** construite — la boutique
    n'était pas un arbitrage, c'était une liste de courses qu'on finit par cocher, et elle
    mangeait la seule chose qui survit à la carrière. Un kiné, un préparateur, un attaché de
    presse sont des **salaires** : ils reviennent tous les ans, et le jour où tu ne peux
    plus payer, ils vont ailleurs. Les chantiers, eux, ne coûtent rien après : c'est ce qui
    les distingue. Calibré en deux passes — à 30 % du prix par an **plus rien ne tenait**
    (zéro achat possédé à la fin, le compte à sec, aucun chantier), à **12 %** garder les
    cinq coûte plus qu'une saison ne rapporte mais **un ou deux se tiennent**.
  - **QUATRE FAMILLES D'ARRÊTS QUI N'EXISTENT QUE SI TU POSSÈDES LA CHOSE** : l'école de
    foot (ton éducateur part), l'affaire (une ardoise et le local d'à côté), l'examen du
    diplôme (le dossier à rendre la semaine d'un déplacement), ton attaché de presse (une
    grande marque veut écrire ton histoire à sa façon). Chacune peut faire grandir ou perdre
    ce que tu as payé.
  - **LE PIÈGE DE CE LOT, ET IL A COÛTÉ CHER : UNE PORTE QUI COMPOSE A BESOIN D'UN COMPTEUR
    DE CARRIÈRE, JAMAIS DE SAISON.** `S.vuArrets` est remis à zéro chaque saison. Le choix
    « remettre de l'argent et agrandir » multipliait donc le rendement de l'affaire par 1,6
    **deux fois par saison, vingt saisons de suite** : mesuré, une carrière a terminé à
    **3 937 M€ de gains** contre 37 de médiane. Même cause pour l'examen du diplôme, qui
    revenait **1,3 fois par saison jusqu'à la retraite** au lieu de se finir. L'affaire ne
    s'agrandit plus qu'une fois (`grandi`), et le diplôme se termine en deux dossiers.
  - **ET CE QUI MANQUAIT VRAIMENT, C'ÉTAIT PENDANT LA SAISON.** Les pages hors football
    arrivaient en juin puis disparaissaient : pendant les trente-quatre journées, **ton
    argent, ton staff et tes chantiers n'apparaissaient nulle part** — seule la case « Les
    tiens » parlait d'autre chose que de football. « Ta situation » a maintenant une section
    **En dehors du terrain** : ton compte et ce que ton staff coûte par an, ton staff avec
    ce que chaque chose change, et ce que tu as bâti avec l'année.
  - **Un plantage trouvé en cherchant** : `ouvrirVie()` écrivait dans `S.vie.fait` sans
    garde, donc une sauvegarde sans objet `vie` faisait **planter le bouton du mercato en
    silence** — et on ne pouvait alors jamais atteindre la page de la vie, exactement le
    symptôme qu'il décrivait. Seule une partie d'avant la vie et l'argent peut être dans cet
    état, mais le plantage était réel.
  - **Mesuré, dix carrières par politique** — et les deux donnent deux carrières
    différentes, ce qui est le test :
    | | on achète tout ce qu'on peut | on s'offre une chose et on la garde |
    |---|---|---|
    | staff encore là à la fin | 3 achats sur 10 carrières | **le kiné dans 9 sur 10** |
    | chantiers construits | le diplôme seul | diplôme 9, **maison 8** |
    | titres par carrière | **3,30** | 2,10 |
    | reste à la fin | 1 (à sec) | 5 |
    Le football aidé gagne des titres et ne laisse rien ; une carrière qui bâtit gagne moins.
    C'est l'arbitrage, et il est net. Sur une politique de vie réaliste (24 carrières) :
    gains médians **37,5** (contre 25,9 avant la boutique, 51 avec le bug), et les chantiers
    **diplôme 23 · maison 22 · affaire 13 · école 11** sur 24.
  - **Les sondes et le banc d'essai ont dû apprendre l'écran** : `labo.html` s'arrêtait à la
    17ᵉ journée et toutes les lignes affichaient une demi-saison. Le banc **rentre chez lui**
    à la trêve — le choix qui ne touche pas le football, le même sur les neuf lignes, donc il
    ne biaise pas la comparaison des semaines, qui est la seule chose qu'il mesure.
  - **L'invariant de la semaine tient**, banc à 120 saisons par ligne : les matchs et la
    trace restent sur deux lignes différentes aux trois croisements (académie·M matchs
    physique et mental 22,4 à égalité / trace poste +7,0 ; quartier·D matchs « lever le
    pied » 21,4 / trace physique +10,1 ; étranger·A matchs physique 20,7 / trace technique
    +9,3).
  - **Ce qui n'est pas là, et c'est le prochain lot** : **le mode entraîneur·euse n'a ni
    trêve ni boutique.** Il a ses quatre chantiers et son écran de vie en juin, rien de plus.
    Et l'« image » n'est pas devenue une jauge : `supporters` l'est déjà, et une cinquième
    jauge sans conséquence propre serait un chiffre de plus — ce que la règle du projet
    interdit. L'image passe donc par l'attaché de presse et par l'arrêt qu'il ouvre.
  - **Vérifié** : les sept invariants du tableau des notes à zéro écart, **31 faits sur 31**,
    score = film **0 écart** sur 5 192 faits, les minutes à zéro incohérence ; 24 carrières
    entières avec tous les écrans, zéro erreur ; les quatre écrans nouveaux ou changés rendus
    sur vingt saisons (la trêve avant et après le choix, la boutique, la vie, la semaine),
    **zéro `undefined`**, le rapport de bug ouvert sur la trêve et décrivant les prix au
    centime ; `tests/simulate.js` → `ERRORS: none` ; **aucune migration** (`VERSION` reste à
    15 : une sauvegarde v15 n'a ni `treve` ni `achats`, et les deux valent « rien ») —
    vérifié sur une vraie partie de joueur·euse de la version déployée reprise à la 17ᵉ
    journée (la trêve de cette saison-là est déjà passée, elle vient la suivante), sur une
    partie d'entraîneur·euse, et sur une sauvegarde prise **en plein match**.
- **Ce qui n'est pas encore là** : rien du 2.0. (Les deux modes, les trente et un faits de match, les
  vingt-neuf arrêts, les quatorze familles et dix situations de match du coach, la sélection, les deux
  mercatos, la vie et l'argent des deux côtés, la trêve, les offres, la progression d'une saison sur
  l'autre, l'usure et les trois bancs d'essai sont livrés.)
- **ON PEUT ÊTRE MAUVAIS UN SOIR OÙ L'ÉQUIPE GAGNE** (le propriétaire, 29/09/2026, en répondant
  au tableau par la seule ligne du milieu de carrière : « 3 % »). J'avais écrit que le levier des
  mauvais soirs au sommet était « le monde » et que c'était son arbitrage ; il a tranché en pointant
  le chiffre. **Et mon diagnostic était incomplet.**
  - **Mesuré au sommet d'une carrière** : les notes sous 5,0 venaient presque uniquement des
    **défaites** (18,8 % d'entre elles) — et comme on gagne alors 65 % de ses matchs, une victoire
    n'en donnait que **2,0 %**. Quand l'équipe gagnait, tu ne pouvais pas passer à côté de ton match.
  - **La cause n'était pas le monde, c'était que ton état n'entrait pas dans ta note.** Ta forme se
    promène entre 59 et 100 et ta réserve mentale entre 24 et 76, et les deux ne passaient que par
    `(niveauJour − force) × .035` : **moins d'un dixième de note d'un extrême à l'autre**. Contre la
    règle du projet — un chiffre affiché doit avoir une conséquence visible.
  - **`poidsEtat()`, deux termes personnels** : la forme (un creux se paie le samedi suivant, ±0,75)
    et la tête (« quand ça se tend, tu joues petit » n'était qu'une phrase : l'écart à ton pic coûte
    jusqu'à 0,35, une réserve pleine rend 0,1). Aucun des deux ne récompense le repos — c'était la
    condition, pour ne pas renforcer « lever le pied ».
  - **Première version fausse, et la spirale qu'elle rouvrait.** Centrée sur une valeur fixe (78),
    elle punissait deux fois ceux qui n'y peuvent rien : un débutant a une forme basse **en
    permanence** et une tête chroniquement entamée. Mesuré : il tombait à **5,0 de moyenne et perdait
    cinq matchs par saison** (16,2 contre 21,4), exactement l'impasse que le propriétaire avait déjà
    fait fermer. `S.formeRef` est désormais une moyenne lissée de ta propre forme — comme `S.ligneRef`
    l'est pour ton entente : un jeune régulièrement moyen vaut zéro, et **c'est le creux qui se paie,
    à tout âge**.
  - **Mesuré après, 40 carrières entières** :
    | saisons | 10ᵉ | médiane | 90ᵉ | sous 5,0 | au-dessus de 7,5 | victoires |
    |---|---|---|---|---|---|---|
    | 1 à 3 | 4,4 | 6,5 | 8,2 | 16,9 % | 21,4 % | 41 % |
    | 4 à 8 | 5,1 | 7,0 | 8,6 | 8,8 % | 32,6 % | 57 % |
    | 9 à 14 | 5,2 | 7,0 | 8,6 | **7,5 %** | 33,5 % | 66 % |
    | 15 et + | 4,5 | 6,5 | 8,3 | 15,5 % | 22,8 % | 53 % |
    Sa ligne passe de **3,9 % à 7,5 %**. Sur la carrière entière : **sous 5,0 de 5,2 % ce matin à
    11,0 %**, au-dessus de 7,5 de 33,7 % à 30,1 %, moyenne 6,77 (elle reste au-dessus du pivot de
    6,2 que lit la confiance du coach, ce qui est la contrainte à ne pas franchir).
  - **Le banc d'essai s'améliore au passage** : « lever le pied » ne prend le temps de jeu qu'à **un
    croisement sur trois** (contre deux sur trois dans la version déployée), et l'invariant tient
    partout — aucune ligne ne prend à la fois les matchs et la trace.
  - **Vérifié** : les sept invariants du tableau des notes à zéro écart ; les invariants du monde à
    zéro ; `tests/simulate.js` → `ERRORS: none` ; **aucune migration** (`S.formeRef` se pose tout
    seul au premier passage) — vérifié en reprenant une vraie partie de la version déployée, saison
    finie, trêve passée, saison entière rejouée. Ton rang moyen dans la liste des notes reste au
    **47ᵉ centile** : tu restes meilleur que la moyenne de tes coéquipiers, tu es juste plus exposé.
- **CE QUI FAIT JOUER, ET UNE AFFIRMATION DE MOI QUI ÉTAIT FAUSSE** (le propriétaire, 30/09/2026,
  en réponse à la question ouverte : « lever le pied doit faire augmenter la fraîcheur, mais c'est
  la fraîcheur, la qualité au poste, et peut-être aussi le physique et la technique qui fait
  jouer »).
  - **Je lui avais dit deux fois que « toujours lever le pied » dominait. C'est faux.** Le banc
    d'essai (`v2sem.js`) **codait 40 saisons en dur** et ignorait la variable `NS` : quand j'ai
    écrit « mesuré à 100 saisons par ligne », il en tournait toujours 40. À **250 saisons avec
    l'erreur-type** (±0,5 match), « lever le pied » n'est **le meilleur nulle part** : 20,7 contre
    21,1 pour « deux séances puis un repos » en académie milieu, 21,4 contre 22,9 en quartier
    défenseur, 17,7 contre 19,2 chez l'étranger attaquant. L'invariant que le propriétaire avait
    posé tenait depuis le début ; c'est moi qui lisais du bruit. La sonde honore maintenant `NS`.
  - **Et le choix du coach est déjà ce qu'il décrit.** Décomposé terme par terme sur une saison,
    l'écart moyen entre « lever le pied » et « deux séances puis un repos » :
    | terme | lever le pied | deux séances | l'écart |
    |---|---|---|---|
    | fraîcheur | +0,64 | +0,01 | −0,64 |
    | ton niveau (les quatre axes) | +53,81 | +54,56 | **+0,75** |
    | ta qualité au poste | +0,30 | +0,89 | **+0,59** |
    | confiance du coach | −1,87 | −2,38 | −0,52 |
    | **TOTAL** | **+45,94** | **+46,00** | **+0,06** |
    S'entraîner gagne sur le niveau et le poste exactement ce que le repos gagne sur la fraîcheur.
    La fraîcheur, la qualité au poste, le physique et la technique pèsent déjà tous les quatre —
    les trois derniers par les poids de poste de `niveau()` (le physique vaut .32 chez un
    défenseur, la technique .32 chez un milieu).
  - **LE VRAI TROU ÉTAIT AILLEURS : LE PHYSIQUE N'ÉTAIT JAMAIS REMBOURSÉ.** Le propriétaire l'avait
    demandé le 27/09 (« le physique qui consomme beaucoup de fraîcheur, il faut qu'au cours de
    l'année on regagne de la fraîcheur grâce à lui, sur la vitesse de récupération ») et le code ne
    le tenait pas. Mesuré à 200 saisons par ligne : « toujours le physique » finissait avec **la
    fraîcheur la plus basse de toutes les séances** (34 à 43 % contre 80 à 100 %) et était **la
    politique qui faisait le moins jouer aux trois croisements** (16,3 / 20,1 / 15,7). La séance la
    plus chère (−11) n'avait aucun retour : le fond ne rendait que `.05` par point, soit 3,3 par
    journée à fond 65, contre 3 à 4 de surcoût par semaine.
  - **Le fond rend `.13` le point.** À fond 65 il rend 8,5 par journée. Mesuré après, 250 saisons
    par ligne : le physique remonte à **66 à 80 % de fraîcheur** et gagne deux matchs (18,5 / 21,7 /
    16,9), sans prendre l'or des matchs à personne, et il garde l'or de la trace en quartier
    défenseur (+10,6). **Le réglage est chirurgical** : qui ne travaille jamais le physique a un
    fond de zéro et ne voit aucune différence — les autres lignes du banc ne bougent pas.
  - **L'invariant tient aux trois croisements** : l'or des matchs et l'or de la trace restent sur
    deux lignes différentes. Là où « lever le pied » est nominalement en tête (académie milieu 21,0
    contre 20,7 ; quartier défenseur 22,4 contre 22,1), **l'écart est trois fois plus petit que
    l'erreur-type** : c'est une égalité, pas une victoire.
  - **Vérifié** : les sept invariants du tableau des notes à zéro écart ; les invariants du monde à
    zéro ; `tests/simulate.js` → `ERRORS: none` ; la distribution des notes par tranche de carrière
    est inchangée (deux passages : 14,4 / 7,5 / 6,8 / 15,1 puis 15,1 / 9,1 / 8,3 / 16,7 de notes
    sous 5,0 — ils encadrent les 16,9 / 8,8 / 7,5 / 15,5 de la veille) ; aucune migration, `fond`
    existe déjà dans la sauvegarde.
  - **La leçon de méthode** : une sonde qui ignore son propre paramètre d'échantillon est pire
    qu'une sonde absente — elle donne une fausse confiance. Toute conclusion du banc porte
    désormais son **erreur-type** à côté du chiffre, et une différence plus petite qu'elle ne se
    raconte pas comme un résultat.
- **LE PHYSIQUE EST LA RÉSERVE, IL N'EN A PAS UNE À CÔTÉ** (le propriétaire, 30/09/2026 : « le
  physique, il joue sur deux choses. Il joue sur la capacité à se blesser… Et il faut que ça joue
  sur la fraîcheur. **Il ne faut pas qu'un entraînement de physique augmente la fraîcheur. Il faut
  qu'il augmente la vitesse de récupération de la fraîcheur.** Un physique à 30 sur 100 va provoquer
  des blessures fréquentes… un physique à 80, il se blesse très très peu, en vitesse de récupération
  il doit pouvoir enchaîner les matchs, jouer un match complet et faire un entraînement sans que ça
  tape trop dans ses réserves pour le match du week-end. **Plus il y a de physique, plus il peut
  assumer de charge intensive, à l'entraînement et au match, sans avoir à se reposer.** »)
  - **`S.etats.fond` disparaît.** C'était une cinquième valeur à entretenir, inventée par moi à côté
    de l'axe, qui portait exactement les trois effets qu'il vient de décrire — et qui se vidait de
    son côté (−1,5 par journée) pendant que l'axe, lui, restait. Sa lecture est meilleure : ce qui
    encaisse, c'est **le physique lui-même**, celui que la séance entraîne et que le joueur lit à
    l'écran. Deux fonctions et trois branchements remplacent toute la réserve :
    `chargePhys() = clamp(1 − (phys − 50) × .006, .62, 1.24)` sur **le coût** d'une séance et d'un
    match, et `recupPhys() = clamp(1 + (phys − 50) × .016, .62, 1.5)` sur **la vitesse de
    récupération** hebdomadaire. Le risque de blessure lit `(phys − 50) × .0009`. Les deux sont
    **neutres à 50** : qui ne travaille jamais le physique ne voit aucune différence, exactement
    comme avec l'ancien fond à zéro.
  - **Sa règle est tenue à la lettre** : la séance physique reste **la plus chère du jeu** (−11 de
    fraîcheur, contre −8 / −8 / −7). Elle n'en rend jamais ; elle rend la vitesse à laquelle on la
    récupère et la charge qu'on encaisse sans la perdre. C'est pour ça que `fit` n'est amorti que
    quand il est négatif : un coût est amorti par le physique, un gain (lever le pied, +8) ne l'est
    pas.
  - **Son exemple, mesuré tel qu'il l'a posé.** À physique forcé, en s'entraînant chaque semaine et
    sans jamais lever le pied :
    | physique | une blessure tous les | avec les ischios fragiles | fraîcheur |
    |---|---|---|---|
    | 30 | **9,8 matchs** | **5,9 matchs** | 41 % |
    | 50 | 14,6 matchs | 8,7 matchs | 58 % |
    | 80 | **21,7 matchs** | 14,5 matchs | **76 %** |
    Un physique à 80 enchaîne donc les matchs en travaillant toutes les semaines, ce qui était le
    cœur de sa phrase ; un physique à 30 se blesse deux fois plus souvent et ne tient pas le rythme.
    *Une erreur de mesure au passage* : compté en **nombre** de blessures, le physique bas semblait
    se blesser moins (0,8 contre 1,2) — parce qu'il joue beaucoup moins de matchs, donc tire beaucoup
    moins souvent. Seul le **taux par match** dit quelque chose.
  - **À l'échelle d'une carrière entière**, trois politiques :
    | politique | matchs | matchs complets | une blessure tous les | fraîcheur |
    |---|---|---|---|---|
    | jamais le physique | 434 | 337 | 11,9 | 88 % |
    | **le physique une semaine sur trois** | **452** | **361** | **14,1** | 71 % |
    | toujours le physique | 453 | 315 | 12,3 | **43 %** |
    Aucune ne domine : tout donner au physique coûte plus de fraîcheur qu'il n'en rend et fait perdre
    des matchs complets ; ne jamais y toucher se blesse le plus. **Le compromis est le meilleur**, ce
    qui est le comportement qu'on veut d'un axe.
  - **Trois phrases d'écran remises d'aplomb.** `direFond()` disait « Ton corps suit, et récupère
    entre deux matchs » à côté d'une fraîcheur de **9 %** : elle lisait une réserve et se lisait comme
    un état. Elle décrit maintenant une **capacité**, jamais le moment (« Tu encaisses tout : les
    matchs s'enchaînent et une séance ne te coûte presque rien. ») — la fraîcheur, juste au-dessus,
    dit où on en est aujourd'hui. La pastille de la séance physique dit ce qu'elle fait (« 💪
    récupérer vite, se blesser moins ») et la raison de blessure ne parle plus de fond (« Tu n'as pas
    **le corps** pour encaisser ces rythmes-là »).
  - **Deux morts trouvés en nettoyant** : l'été `soin` posait `fond: 26` (devenu `corps: 16`, qui
    porte déjà les blessures et la récupération) et le choix de mercato « rentrer plus tôt » écrivait
    `S.ete.fond += 8` que plus personne ne lisait (devenu `bougerAxe('phys', 1.2)` — dix jours de
    charge, et le corps s'en souvient). `v2/labo.html` affichait encore une colonne `fond` qui serait
    devenue `undefined` : elle montre le physique.
  - **L'invariant de la semaine tient**, banc à **250 saisons par ligne** : aux trois croisements,
    les matchs, les titularisations et la trace vont à **trois lignes différentes** (académie milieu :
    matchs « le mental » 21,8, titularisations « deux séances » 8,9, trace « ton poste » +8,1 ;
    quartier défenseur : 21,5 / 11,9 / +10,8 physique ; étranger attaquant : 20,3 / 6,5 / +10,0
    technique). Et **« toujours lever le pied » ne prend les matchs nulle part**.
  - **Vérifié** : les sept invariants du tableau des notes à **zéro écart sur 4 080 matchs**, score =
    film **0 écart**, zéro doublon de nom, aucun entrant à zéro minute ; 24 carrières entières de 18
    à 38 ans avec tous les écrans, zéro erreur ; les notes par tranche de carrière dans la même bande
    (14,0 / 8,3 / 7,0 / 14,2 % sous 5,0) ; `tests/simulate.js` → `ERRORS: none` ; **aucune migration**
    — une sauvegarde v13 porte un `etats.fond` que plus rien ne lit, et une vraie partie de la version
    déployée reprend à la 17ᵉ journée, finit sa saison, passe la trêve et rejoue une saison entière.

- **LE REMBOURSEMENT DU PHYSIQUE N'ARRIVAIT QU'À L'ÉCHELLE D'UNE CARRIÈRE** (le propriétaire,
  30/09/2026 : « ça doit pas forcément faire augmenter sa fraîcheur. Mais peut-être qu'on avait codé
  quelque chose dans ce style-là : **s'il y a eu un entraînement de physique, dans la semaine qui
  suit, il récupère des points de fraîcheur.** Je ne sais plus comment on l'avait codé, mais il faut
  que ce soit une des deux versions — et celle que je t'ai proposée en premier est peut-être plus
  juste »). Les deux versions ont bien existé, à trois jours d'intervalle : la réserve `fond`
  (supprimée le matin même) et la **vitesse de récupération** pilotée par l'axe. C'est la seconde
  qu'il avait demandée en premier, et c'est celle en place — sa question portait donc sur son
  calibrage, et la mesure lui a donné raison.
  - **Mesuré avant de toucher à quoi que ce soit** : une séance physique rendait **0,36 point de
    fraîcheur** la semaine suivante, pour un coût de 11. Trois pour cent. La séance ajoute 2,3 points
    à l'axe, dont l'essentiel est du `boost` qui se divise par deux à chaque match — et le boost était
    **retombé à 0,39 avant la séance physique suivante**. Le seul vrai paiement venait du **niveau**
    de l'axe (6,5 points par journée à physique 30, **14,2 à 80**), c'est-à-dire d'années de travail.
    À l'échelle de la semaine, la séance la plus chère du jeu n'était toujours pas remboursée.
  - **`recupPhys()` a maintenant deux termes, et il fallait les deux** : *ce que tu es* (le niveau de
    l'axe, `(base.phys − 50) × .016`, la trace d'une carrière) et *ce que tu viens de faire*
    (`min(boost.phys × RECUP_SEANCE, RECUP_SEANCE_MAX)`, avec `RECUP_SEANCE`=.135). Le boost se
    divisant par deux à chaque match, le remboursement **arrive la semaine qui suit, fort, puis
    s'éteint** — exactement la forme qu'il décrit. Mesuré après : une séance rend **2,0 points** au
    lieu de 0,36, puis la récupération retombe (13,7 · 12,5 · 11,8 sur les trois journées qui
    suivent).
  - **`RECUP_SEANCE_MAX` est ce qui garde le choix de la semaine vivant** : une séance est
    remboursée, dix séances d'affilée ne le sont pas dix fois. Sans ce plafond, « toujours le
    physique » encaisse 34 remboursements par saison et redevient la meilleure politique partout —
    le piège déjà rencontré avec le fond à +7.
  - **Avant / après sur la même sonde, 250 saisons par ligne, avec les erreurs-types.** Les deux
    lignes témoins ne font jamais de physique, donc elles ne peuvent pas bouger : elles donnent le
    bruit (0,3 à 1,4 match d'un passage à l'autre).
    | croisement | fraîcheur | matchs | titularisations | trace |
    |---|---|---|---|---|
    | académie · M | 52,0±2,4 → **73,4±1,9** | 18,4±0,46 → 20,9±0,46 | 6,3 → 7,7 | +7,3 → +7,2 |
    | quartier · D | 24,5±1,7 → **38,2±2,0** | 19,8±0,52 → 20,5±0,46 | 9,1 → 9,7 | +10,4 → **+10,8** |
    | étranger · A | 59,1±2,3 → **81,4±1,7** | 17,3±0,44 → 18,8±0,50 | 3,7 → 4,3 | +6,9 → +6,9 |
    Le gain de fraîcheur est de **+14 à +22 points**, loin au-delà du bruit ; le gain en matchs est
    de 0,7 à 2,5, dont il faut retirer le ~0,7 de dérive des témoins. **Le physique cesse d'être la
    ligne punie** sans prendre l'or des matchs à personne : « deux séances puis un repos » garde les
    matchs aux trois croisements (22,2 / 21,4 / 21,0 contre 20,9 / 20,5 / 18,8).
  - **Le remboursement se dit, sinon il n'existe pas** (la règle du projet). Le compte rendu d'une
    séance physique finit par : « Samedi tu le paieras. C'est la semaine d'après que tes jambes te
    le rendront. » Vérifié à l'écran sur dix journées : la phrase sort à chaque séance physique et le
    moteur la tient.
  - **Une correction à une affirmation de moi**, mesurée à 250 saisons avec les erreurs-types : je
    lui avais écrit que « toujours lever le pied » ne prend les matchs nulle part. Sur les **matchs**
    c'est vrai (son avance à quartier·D est de 0,3 sur « au hasard », **dans une erreur-type**), mais
    sur les **titularisations** à quartier·D il prend l'or franchement (12,9±0,56 contre 11,7±0,49,
    trois erreurs-types) — avant comme après ce lot. C'est la question de conception déjà posée et
    non tranchée : **le poids de la fraîcheur dans `niveauJour()`** (50 points d'écart valent +2,5).
    Se reposer *doit-il* faire titulariser plus ? C'est à lui de le dire.
  - **Ce que la fraîcheur gagnée ne fait pas** : elle n'entre dans la note que par
    `(niveauJour − force) × .035`, donc les +22 points du plus gros croisement valent **0,025 de
    note** — calculé sur la formule, pas mesuré. Ce qu'elle change, c'est le temps de jeu, mesuré
    ci-dessus. La sonde des notes par tranche de carrière joue `spec, spec, repos`, donc sans séance
    physique le boost reste à zéro et **les deux formules y donnent le même nombre** : elle est
    inchangée par construction (carrière entière : moyenne 6,96 · médiane 7,0 · 10ᵉ 5,1 · 90ᵉ 8,8 ·
    sous 5,0 8,6 % ; saisons 1 à 3 : 12,5 % sous 5,0).
  - **Un mort d'outillage réparé** : le banc d'essai (`v2sem.js`) affichait encore une colonne `fond`
    à `NaN` depuis sa suppression, et ne portait pas les erreurs-types que la leçon de méthode du
    29/09 impose. Il montre le **physique** et chaque colonne qui décide porte son erreur-type.
  - **Vérifié** : sept invariants du tableau des notes à **zéro écart sur 4 080 matchs**, score =
    film **0 écart**, zéro doublon de nom, aucun entrant à zéro minute ; 24 carrières entières de 18
    à 38 ans avec tous les écrans, zéro erreur ; `tests/simulate.js` → `ERRORS: none` ; **aucune
    migration** (`RECUP_SEANCE` ne lit que `base.phys` et `boost.phys`, déjà dans la sauvegarde).

- **LA FRAÎCHEUR NE FAIT PLUS TITULARISER, ELLE FAIT TENIR — ET ELLE PEUT PASSER SOUS ZÉRO**
  (le propriétaire, 30/09/2026, en tranchant la question de conception que je lui avais laissée :
  « non, le repos — la fraîcheur — ne doit pas faire titulariser plus. Mais par contre il joue sur le
  temps de jeu du joueur : **moins on est frais, moins on peut jouer longtemps.** Et d'ailleurs celui
  qui ne fait que s'entraîner au physique et enchaîner les matchs se blesse, car la fraîcheur ne se
  régénère pas assez vite : **il est censé pouvoir tomber dans le négatif.** ») Trois décisions, trois
  changements.
  1. **LA FRAÎCHEUR SORT DU CHOIX DU ONZE.** Mesuré avant d'y toucher : elle valait **4,5 points** de
     `valeurAuPoste()` entre 100 % et 10 % — plus que la confiance du coach d'un bout à l'autre. Se
     reposer était donc la façon la plus rapide d'entrer dans le onze, ce qui n'est pas du football, et
     c'était la cause que j'avais nommée sans la trancher. `niveauCoach()` (niveau + forme) remplace
     `niveauJour()` dans `valeurAuPoste()` ; `niveauJour()` garde la fraîcheur là où elle doit rester :
     le moteur de match, ta contribution à la force de l'équipe, ta note. Mesuré après : **écart 0** —
     `valeurAuPoste()` vaut 46,2 à 100 % comme à 10 %.
  2. **ELLE DÉCIDE DE COMBIEN DE TEMPS TU RESTES.** Première version : j'ai seulement relevé le poids
     des jambes dans *qui* sort (`.05/.08` → `.09/.13`). Mesuré, et **c'était un dixième de sa
     phrase** : 70,4 minutes en étant frais contre **64,9 à −35**, et **15 % des matchs encore finis à
     90 minutes en pleine dette**. La cause est mécanique : la fraîcheur décidait *qui* sortait mais
     pas *quand*, et comme il n'y a que trois à cinq changements, l'effet **saturait** — être le
     premier candidat plaçait dans le premier créneau (≈ 57ᵉ), rien de plus. `tot()` avance donc la
     minute du changement avec la dette du sortant, jusqu'à vingt-deux minutes plus tôt (plancher à la
     35ᵉ). Mesuré après, 1 143 titularisations rangées par la fraîcheur au coup d'envoi :
     | fraîcheur au coup d'envoi | minutes | a fini les 90 | sorti avant la 60ᵉ |
     |---|---|---|---|
     | 80 à 100 | **71,3** | 33 % | 31 % |
     | 60 à 80 | 69,7 | 29 % | 35 % |
     | 40 à 60 | 65,7 | 25 % | 47 % |
     | 0 à 40 | 57,8 | 16 % | 70 % |
     | **dans le rouge (< 0)** | **52,5** | 18 % | **76 %** |
     **Un résidu que je n'ai pas maquillé** : 18 % des titularisations dans le rouge finissent encore
     les 90 minutes, parce qu'un changement demande un remplaçant **de ton poste ou d'un poste voisin**
     dans les trois à cinq premiers candidats du coach. C'est une vraie contrainte d'effectif, pas un
     oubli, et à n = 78 elle est dans le bruit de la bande 0-40 (16 %). Inventer un chemin « on sort
     toujours l'homme cuit » casserait les garde-fous de formation gagnés le 27/09 (le 2-5-3).
  3. **LA DETTE EXISTE MAINTENANT POUR DE BON.** La fraîcheur était bornée à zéro — et **le plancher
     était réellement atteint** : mesuré, « toujours le physique » y était collé **5,1 % des journées**
     et son cinquième centile valait 0. La dette était donc déjà dans le jeu, le modèle la tronquait,
     donc elle ne se payait pas. `PLANCHER_FR` = −35 et `clampFr()` remplacent le `clamp()` par défaut
     aux six endroits qui écrivent la fraîcheur ; `risqueDette` ajoute `(−fraîcheur) × .0045` au tirage
     de blessure, et la raison s'écrit (« Tu joues sur la réserve depuis des semaines. Ça devait
     arriver. »). Mesuré, son cas exact — ne travailler que le physique :
     | | avant | après |
     |---|---|---|
     | fraîcheur minimale | 0 | **−35** |
     | 5ᵉ centile | 0 | **−18,4** |
     | journées collées au plancher | 5,1 % | 11,8 % |
     | semaines à l'infirmerie | 11,3 % | **15 %** |
     C'est exactement ce qu'il décrivait, et **le cercle se referme tout seul** : l'infirmerie rend les
     14 points de récupération hebdomadaire, donc elle est la seule porte de sortie de la dette.
  - **Les mots du négatif** : un état que le moteur peut atteindre doit pouvoir se dire. `direFraicheur()`
    passe de quatre à six bandes et **nomme la conséquence**, puisque c'est désormais son seul effet sur
    ta place (« Vidé — le coach te sortira tôt », « À bout — tu ne finiras pas le match », « Dans le
    rouge — tu joues sur la réserve, et ça va casser ») et `direJambes()` gagne les deux dernières.
    Vérifié à l'écran de 95 à −35 : aucune bande muette, aucun `undefined`.
  - **L'INVARIANT TIENT AUX TROIS CROISEMENTS — et j'ai failli conclure le contraire sur du bruit.** À
    250 saisons par ligne, étranger·A montrait « toujours la technique » prenant **les matchs (21,4) et
    la trace (+9,8)**, soit une ligne qui prend les deux. L'écart aux suivants ne valait que 1,7
    erreur-type, donc j'ai remonté l'échantillon plutôt que de le raconter : **à 600 saisons c'est
    « toujours le mental » qui prend les matchs** (20,23±0,35 contre 19,92±0,33) et la technique garde
    la trace (+10,0 contre +3,9). C'était du bruit — la leçon de méthode du 29/09, appliquée à temps
    cette fois.
  - **Une conséquence émergente, et c'est la sienne.** À quartier·D (physique 40, donc une charge qui
    coûte 6 % plus cher et une récupération 16 % plus lente), **toutes** les politiques d'entraînement
    finissent la saison entre 5 % et 21 % de fraîcheur, et « lever le pied » reprend l'or des matchs
    (21,9). Mais **plus du tout par le choix du coach** — il n'y lit plus la fraîcheur : par les
    **blessures**, c'est-à-dire par la disponibilité. C'est mot pour mot le mécanisme qu'il a décrit, et
    l'invariant tient puisque cette ligne a la pire trace (+4,4 contre +11,1 pour le physique).
  - **Vérifié** : sept invariants du tableau des notes à **zéro écart sur 4 080 matchs**, score = film
    **0 écart**, zéro doublon de nom, aucun entrant à zéro minute ; 24 carrières entières de 18 à 38 ans
    avec tous les écrans, zéro erreur ; `tests/simulate.js` → `ERRORS: none` ; les notes se creusent
    légèrement comme la dette l'exige (carrière entière : moyenne **6,83**, sous 5,0 de 8,6 % à
    **9,8 %** ; saisons 1 à 3 : 15,9 % sous 5,0) et la moyenne reste **au-dessus du pivot de 6,2** que
    lit la confiance du coach, ce qui est la contrainte à ne pas franchir ; **aucune migration** — une
    sauvegarde v13 porte une fraîcheur positive, qui est dans le nouveau domaine.

- **LES VINGT-NEUF ARRÊTS** (le propriétaire, 30/09/2026 : « vas-y pour les arrêts »). Mise en code
  des §2 et §3 de la page de décisions — **https://claude.ai/artifact/VDvYbM8fkUtuAMyfu58eAW** — soit
  les dix-sept arrêts réécrits et les douze familles nouvelles. C'était le dernier gros morceau de
  contenu : le moteur était solide depuis une semaine, et les décisions qu'il servait étaient encore
  des marqueurs de forme.
  - **Le défaut qu'il avait trouvé en mesurant les cinquante options d'avant** : **dix-neuf étaient un
    gain gratuit, douze une perte sèche, et dix-neuf seulement un vrai arbitrage** — 62 % des options
    du jeu ne décidaient rien. La règle appliquée aux seize familles réécrites, et c'est la seule :
    **chaque option coûte et gagne quelque chose, dans deux monnaies différentes.** La plupart passent
    de trois options à deux, parce qu'une troisième option tiède est exactement ce qui fabriquait les
    gratuités. Le kiné (`corps`) est **laissé tel quel** : c'était déjà la seule famille conforme, et
    c'est elle qui a servi de modèle aux autres.
  - **Douze familles nouvelles**, classées par le trou qu'elles bouchent. Les quatre premières
    n'existaient nulle part dans la semaine et ce sont celles où **l'argent et le contrat deviennent
    des décisions** : `contrat` (signer, demander plus, attendre juin), `sponsor`, `premierGros`
    (une fois par carrière, quand ton salaire a doublé), `offreHiver`. Puis le football qui manquait :
    `nouveauCoach`, `brassard`, `retour` (de blessure), `piqure`, `double` (changer de poste). Puis le
    hors-football : `pereStade`, `rumeur`, `selection`.
  - **Les mécaniques que ça demandait, toutes nouvelles.** Chacune est une **porte** dans `appliquer()`,
    comme `liens` ou `axes` : une option reste une donnée, jamais du code.
    | porte | ce qu'elle fait |
    |---|---|
    | `promesse` | une **conséquence différée** : promettre un résultat au micro, faire venir son père au stade, revenir d'infirmerie trop tôt. `reglerPromesses()` la règle après le match, une fois, et elle se dit |
    | `brassard` | les journées où chaque note sous 5,6 coûte **le double** en mental — c'est tout ce que le brassard coûte, et c'est assez |
    | `piqure` | le corps ne remonte plus **cette saison** : échanger la fin de sa carrière contre samedi |
    | `forfait` | un forfait décidé après que le coach a annoncé son groupe : `poserEquipeDuJour()` est rappelé, sinon le match jouerait le onze d'avant |
    | `renego` | le seul **pari** de la semaine : ce que le club lâche dépend de ce qu'il pense de toi et de ta saison |
    | `poste` | `changerPoste()` — le socle descend avec la base, la seule chose du jeu qui le fasse, et c'est juste : « j'ai toujours été bon à ce poste » ne veut plus rien dire quand on change de poste |
    | `prime` / `debours` | l'argent en mois de salaire, qui entre ou qui sort |
    | `prochesPlancher` | aider les tiens au premier gros salaire **ne s'oublie pas** : la seule jauge du jeu à recevoir un plancher, et il tient toute la carrière |
    | `avant` | une famille peut changer l'état **avant** que tu choisisses : le nouveau coach remet sa confiance à 50 en arrivant, pas après ta réponse |
    Et chaque décision qui produit quelque chose tout de suite **le dit** : `S.semaineArret.suite` ramène
    la phrase (« La prime est tombée : 4 k€ », « Il a pris un stylo et il a barré le chiffre ») sous ton
    choix dans « Ta semaine ».
  - **Mesuré, 40 carrières entières, 774 saisons, 13 977 arrêts** : **29 familles sur 29 tirées**,
    **aucune option jamais prise** sur les soixante-cinq, **18,1 arrêts par saison** (inchangé) et la
    plus fréquente à **9,1 %** contre 12 % avant — la diversité gagne parce qu'il y a douze familles de
    plus, pas parce que le tirage a changé. Les sept phrases de résultat sortent toutes, les six issues
    de promesse aussi, et la rechute du retour de blessure tombe à **41 %** (spec : 40 %). Tu changes de
    poste dans **6 carrières sur 40**.
  - **DEUX DÉFAUTS DANS MON PROPRE CODE, TROUVÉS À LA MESURE.** Le second est le plus intéressant :
    1. `S.reprise = 0` au lieu de 2 à la sortie d'infirmerie — la fenêtre où le coach peut te demander
       de jouer avant l'heure ne s'ouvrait jamais. Elle se pose maintenant là où l'infirmerie se vide.
    2. **Les promesses se réglaient dans `apresMatch()`, donc après l'écran de résultat.** `m.mvt` est
       ce que cet écran affiche : le joueur n'aurait **jamais vu** une promesse se tenir ou se retourner
       contre lui. Mesuré : zéro promesse visible sur 774 saisons. Déplacé dans `finirMatch()`, avant
       le rendu. Une conséquence invisible n'existe pas — c'est la règle du projet, et je l'avais
       enfreinte en écrivant la mécanique censée la servir.
  - **Un cas fermé au passage** : un remplaçant expulsé **à la minute où il entre** restait à zéro
    minute au compteur. Un match sur huit mille, et c'était devenu un peu plus probable depuis que les
    changements peuvent avancer de vingt minutes (lot précédent). Le carton est décalé d'une minute
    après l'entrée ; vérifié trois fois de suite à zéro sur 4 080 matchs.
  - **L'invariant de la semaine, banc à 250 saisons par ligne** : matchs et trace restent sur deux
    lignes différentes à académie·M (mental 22,7 / poste +7,6) et quartier·D (normale 20,9 / physique
    +9,8). À étranger·A les trois premiers sur les matchs sont **dans une erreur-type** (technique
    20,3±0,48 · mental 20,2 · au hasard 20,2) : c'est une égalité, pas une victoire, et la trace va à
    la technique (+9,5). Les titularisations montent partout d'un demi-point à un point, ce qui est
    attendu : les options gratuites ont disparu, donc chaque décision paie désormais quelque chose.
  - **Vérifié** : sept invariants du tableau des notes à zéro écart, score = film **0 écart**, zéro
    doublon de nom, aucun entrant à zéro minute (trois passages) ; 24 carrières entières de 18 à 38 ans
    avec tous les écrans, zéro erreur ; `tests/simulate.js` → `ERRORS: none` ; les notes restent dans
    leur bande (carrière entière : moyenne **6,85**, sous 5,0 **10,1 %** ; saisons 1 à 3 : 16,1 %) et la
    moyenne reste au-dessus du pivot de 6,2 que lit la confiance du coach ; **migration 13 → 14** sur
    une vraie sauvegarde de la version déployée, reprise **en plein match** puis à la 17ᵉ journée, fin
    de saison, trêve passée et **deuxième saison entière** jouée.
  - **Ce qui reste de la page** : le **sous-système** de la sélection. La famille `selection` est
    codée — c'est la décision, et son prix est dans les jambes de samedi (−12 de fraîcheur) — mais la
    convocation, les deux matchs de milieu de semaine dans le film et le calendrier international
    n'existent pas. C'est le sujet qu'il avait lui-même mis après celui-ci.

- **QUATRE BUTS DOIVENT FAIRE UN SOIR DE GALA** (le propriétaire, 02/10/2026, rapport de bug à
  l'appui : « c'est assez rare de mettre 4 buts d'avoir 8 » — un quadruplé à **7,9**, quatrième des
  siens, derrière deux défenseurs qui n'avaient pas marqué et un remplaçant entré dix minutes).
  Mesuré avant d'y toucher, 26 624 de tes notes contre 491 229 notes de coéquipiers : sa soirée
  n'était pas un coup de malchance, c'était le barème.
  | buts | ta note | la note d'un coéquipier |
  |---|---|---|
  | 0 | 6,11 | 6,31 |
  | 1 | 7,20 | 8,09 |
  | 2 | 7,93 | **9,21** |
  | 3 | 8,39 | 9,77 |
  | 4 | **8,74** | 9,84 |
  Autrement dit **un coéquipier qui en mettait deux passait devant toi qui en mettais quatre**, et
  quand tu marquais deux fois ou plus tu n'étais le meilleur des tiens que 37 % du temps. Trois
  causes séparées, chacune mesurée, chacune corrigée.
  1. **L'échelle de ton but, pas la forme de sa table.** Le rendement décroissant est sa propre règle
     du 27/09 (« le premier fait vaut un point, le deuxième 0,75, le troisième 0,5 ») et elle reste ;
     ce qui était faux, c'est que le **premier but** valait .7 là où le premier fait de match vaut 1,
     donc la somme plafonnait à +1,8 quelle que soit la soirée. `POIDS_BUT` devient `[1, .75, .5,
     .35]` — la même table que les faits, parce qu'un but **est** un fait de match. Mesuré : un but
     7,52 · un doublé 8,41 · un triplé 8,94 · quatre buts **9,37**.
  2. **La même soirée se jugeait sur deux échelles.** `duelResultat()` fait suivre la récompense à la
     difficulté depuis le 29/09 — mais il n'était appliqué qu'à **ta** note. Dans une victoire 5-0
     chez plus faible (son cas : écart de force 11), ton résultat payait 0,28 et le leur 0,55, et le
     clean sheet d'un défenseur 0,55 pour toi contre 0,70 pour lui. C'est ce qui mettait deux
     défenseurs sans un but au-dessus d'un quadruplé. Leur récompense est amortie comme la tienne.
  3. **Et il restait une table de faveur.** Après les deux premières corrections, un triplé de toi à
     **8,2 derrière trois coéquipiers à un but** (8,8 · 8,6 · 8,3) dans un 6-0 — vu à l'écran avant
     de livrer. La deuxième table (`POIDS_BUT_AUTRE` à 1,5 le premier but) n'existait que pour une
     raison : la tienne était trop petite, donc il fallait payer leurs buts plus cher pour qu'un but
     se voie dans la liste. Cette raison avait disparu au point 1, donc la garder était un privilège
     sans explication. **Une seule table pour tout le monde**, la passe décisive comprise (.4 partout
     au lieu de .55 pour eux). Mesuré, nombre de coéquipiers qui te dépassent en ayant marqué
     **moins** de buts que toi : 0,98 → **0,80**, et personne au-dessus de toi 68 % → **77 %** des
     soirs où tu marques au moins deux fois. Leurs notes ne bougent que de 6,41 à **6,35** en
     moyenne : c'est le haut de la liste qui se range, pas le niveau général.
  **C'est bien l'inverse du choix du 01/10**, et c'est volontaire : ce jour-là j'avais essayé de
  donner **leur** table (1,5 / 1 / 0,7 / 0,45) **à toi**, ce qui mettait 10 % de tes notes à 9,5 et
  plus et 39 % au-dessus de 7,5 — le 10 cessait d'être rare. Re-mesuré ici : 9,5+ à **10,0 %** avec
  leur table contre 3,9 % avec la tienne. La bonne direction était l'autre : aligner **leur** table
  sur la tienne, ce qui n'avait jamais été mesuré.
  **Mesuré après, 26 465 de tes notes** :
  | buts | ta note | ton rang | 9,5 et plus |
  |---|---|---|---|
  | 0 | 6,07 | — | 0,1 % |
  | 1 | 7,50 | — | 2,9 % |
  | 2 | 8,45 | 2,1 (médiane 1) | 17,1 % |
  | 3 et + | 9,0 à 9,3 | **1,4** (médiane 1) | 38 à 57 % |
  Et l'écart au meilleur du match, les soirs où tu marques deux fois, tombe de 0,78 à **0,21** de
  moyenne (médiane 0 : tu es le meilleur).
  **Ce que ça coûte, et je ne le maquille pas** : tes notes à 9,5 et plus passent de **1,7 % à
  3,9 %**. Les deux tiers de cette hausse sont sur des soirées à deux buts ou plus (0,1 % sans but,
  2,9 % avec un seul), donc le 10 reste lié à une vraie performance — mais c'est le double de ce
  qu'il y avait. Le reste de la bande ne bouge pas : moyenne 6,70 → **6,80**, sous 5,0 11,7 →
  **12,1 %**, au-dessus de 7,5 29,3 → **32,6 %** (la bande historique est 30-34 %), et la moyenne
  reste au-dessus du pivot de 6,2 que lit la confiance du coach.
  **Et le monde ne bouge pas** : à 120 carrières entières avant et après, titres par carrière
  **4,12 → 4,14**, gagné 30,5 → 29,5, matchs 586 → 590. C'était le risque réel de ce lot — ta note
  nourrit la confiance du coach, donc ton temps de jeu, donc ta cote, donc les offres — et il ne
  s'est pas réalisé.
  **Ce qui n'est pas aligné, et volontairement, deux fois** : (1) le **coût** d'une défaite lourde,
  qui te prend jusqu'à 1,1 point quand il leur en prend 0,45 — ta note doit être plus exposée que la
  leur, c'est la demande du 29/09 ; (2) leur part de chance reste à ±0,95 contre ±0,85 chez toi,
  parce que ta note a tes faits, ta forme, ta tête et tes cartons pour faire l'écart et que la leur
  n'a que le film.
  **Vérifié** : les sept invariants du tableau des notes à zéro écart, **31 faits sur 31**, score =
  film **0 écart** sur 5 789 faits, les minutes à zéro incohérence, zéro doublon de nom et dix-huit
  clubs dans les cinq championnats ; 24 carrières entières de 18 à 38 ans avec tous les écrans, zéro
  erreur ; l'écran de résultat relu sur des triplés et des quadruplés (un 4 buts en 5-0 à l'extérieur
  donne **10, meilleur des tiens** ; un 4 buts dans un 4-1 serré donne 8,7, premier aussi), zéro
  `undefined` ; `tests/simulate.js` → `ERRORS: none` ; le banc de la semaine tient l'invariant aux
  trois croisements (académie·M matchs « le mental » 23,1±0,51 / trace « ton poste » +7,2 ;
  quartier·D matchs « deux séances » 21,0±0,51 / trace « le physique » +10,1 ; étranger·A, où à 250
  saisons « la technique » semblait prendre les deux, **tranché à 700 saisons** : les matchs vont au
  mental 20,0±0,33 et la trace à la technique +9,3, qui est à 19,6 sur les matchs — c'était du bruit,
  la leçon de méthode du 29/09 appliquée à temps) ; **aucune migration** (`VERSION` ne bouge pas :
  aucun champ de sauvegarde ne change, les notes déjà jouées gardent la leur) — vérifié sur une vraie
  partie de **joueur·euse** et une vraie partie d'**entraîneur·euse** de la version déployée,
  reprises à la 17ᵉ journée, saison finie, trêve passée, **deux saisons entières** jouées, 22 joueurs
  et zéro doublon.
  **Ce qui reste à décider, et c'est à lui** : les 3,9 % de notes à 9,5 et plus. Si le 10 doit
  redevenir aussi rare qu'avant, le levier est la queue de `POIDS_BUT` (le troisième et le quatrième
  but), pas le premier — c'est le premier qui porte la comparaison avec ses coéquipiers.
  **Un piège d'outillage trouvé en route** : mes sondes de carrière appelaient `choisirVie()` sans
  `finirVie()`, donc **elles s'arrêtaient toutes à la fin de la première saison** sans le dire — 20
  matchs par « carrière » au lieu de 580, et une distribution de notes mesurée sur des joueurs de
  dix-huit ans (moyenne 5,8 au lieu de 6,8). Une sonde qui s'arrête en silence est pire qu'une sonde
  absente, comme celle qui ignorait son propre `NS` le 30/09.

- **L'ENTRE-DEUX NE VENAIT PAS DE LA TABLE DES BUTS** (le propriétaire, 02/10/2026, après le lot des
  quatre buts : « il faut trouver un [milieu] entre 2 » — entre l'ancien barème, où un quadruplé
  valait 8,7 pour 1,9 % de notes à 9,5 et plus, et le nouveau, où il vaut 9,4 pour 4,8 %).
  **Et le levier que je lui avais annoncé était le mauvais.** J'avais écrit que c'était la queue de
  `POIDS_BUT` (le troisième et le quatrième but) ; mesuré sur 45 carrières entières par ligne :
  | | ta note à 4 buts | 9,5 et plus | un 10 | meilleur des tiens à 2 buts et + |
  |---|---|---|---|---|
  | avant le lot `[.7,.5,.35,.25]` | 8,76 | 1,9 % | 0,5 % | 63 % |
  | en ligne `[1,.75,.5,.35]` | 9,36 | 4,2 % | 1,7 % | 74 % |
  | queue resserrée `[1,.6,.4,.25]` | 9,18 | **3,3 %** | 1,2 % | 70 % |
  | queue resserrée `[1,.55,.35,.2]` | 8,98 | **3,3 %** | 1,1 % | 68 % |
  Resserrer la queue **reprend le quadruplé sans rendre le 10 rare** : c'est le pire des deux
  mondes. La raison est arithmétique — une soirée à trois ou quatre buts est rare, donc sa queue ne
  pèse presque rien dans la distribution ; **les 9,5 se fabriquent sur des soirées à un ou deux
  buts**, quand tous les termes positifs tombent du même côté.
  - **Donc on ne touche pas à ce qu'un but vaut : on comprime le haut de la somme.** C'est son
    propre principe du 27/09 (le rendement décroissant) appliqué **au total** au lieu de chaque
    table : au-dessus de `SEUIL_HAUT` = 8,6, un dixième de plus n'en vaut plus que `PENTE_HAUT` =
    0,65. Une seule fonction, `plafonnerNote()`, aux quatre endroits qui écrivent une note.
  - **Elle s'applique à toute la liste, la tienne et les leurs.** Ne comprimer que la tienne
    rouvrirait l'asymétrie fermée le matin même — un coéquipier monterait à 10 là où tu plafonnes à
    9,8. Mesuré après : **zéro coéquipier à 9,5 et plus**, leur moyenne 6,36 → 6,33.
  - **Mesuré après, 27 307 de tes notes** : un but 7,48 · un doublé 8,33 · un triplé 8,88 ·
    **quatre buts 9,20** (médiane 9,3) ; **9,5 et plus 1,9 %** (le niveau d'avant le lot) et **un 10
    à 0,3 %** contre 1,7 % — plus rare qu'il ne l'a jamais été depuis le 29/09. Tu restes le
    meilleur des tiens **73 %** des soirs où tu marques deux fois (contre 75 % sans compression et
    63 % avant le lot), rang médian **1**, écart au meilleur du match **0,18**. Et le reste de la
    bande revient où elle était : moyenne 6,84, sous 5,0 **11,3 %**, au-dessus de 7,5 **33,9 %**.
  - **Le monde ne bouge pas** : 120 carrières entières, **4,13 titres par carrière** contre 4,12
    avant le lot des buts et 4,14 après — trois mesures dans le même point. 18 clubs dans les cinq
    championnats, zéro doublon.
  - **Un résidu mesuré, et il n'est pas de ce lot** : **20 % des soirées à trois buts et plus
    finissent sous 8,5**, et la cause dominante est **un fait de match raté** (108 cas sur 160,
    contre 46 pour ta forme et ta tête). Un premier fait raté coûte 1,8 quand un premier but paie 1 :
    deux décisions manquées effacent un triplé (mesuré : 3 buts, 5-0, **note 6,6**, deux faits
    ratés). C'est le calibrage de `ECHELLE_FAIT` du 29/09, inchangé ici — et déjà mesuré le 01/10 par
    la note réelle à 1,5× et non 1,8×, parce qu'un fait réussi gagne aussi le match. Si cet écart
    doit se réduire, le levier est **l'asymétrie de `ECHELLE_FAIT`** (payer un raté moins cher qu'un
    réussi), et c'est son arbitrage, pas un réglage à faire dans son dos.
  - **Vérifié** : les sept invariants du tableau des notes à zéro écart sur 850 matchs, **31 faits
    sur 31**, score = film **0 écart** sur 5 245 faits, les minutes à zéro incohérence, zéro doublon
    de nom ; 24 carrières entières de 18 à 38 ans avec tous les écrans, zéro erreur ; l'écran de
    résultat relu sur des triplés et des quadruplés sans un `undefined` ; `tests/simulate.js` →
    `ERRORS: none` ; le banc de la semaine à **250 saisons par ligne** tient l'invariant aux trois
    croisements (académie·M matchs « le physique » 22,1±0,46 / trace « ton poste » +6,6 ; quartier·D
    matchs « deux séances » 21,6±0,50 / trace « le physique » +9,8 ; étranger·A matchs « le
    physique » 20,8±0,53 / trace « la technique » +9,1) et **« toujours lever le pied » ne prend les
    matchs nulle part** ; **aucune migration** (`VERSION` ne bouge pas, aucun champ de sauvegarde ne
    change) — vérifié sur une vraie partie de **joueur·euse** et une d'**entraîneur·euse** de la
    version déployée, reprises à la 17ᵉ journée, deux saisons entières jouées, 22 joueurs, zéro
    doublon.

- **TU NE MARQUES PAS APRÈS AVOIR QUITTÉ LE TERRAIN** (le propriétaire, 02/10/2026, rapport à
  l'appui : « je suis sorti et j'ai mis 2 buts »). Sorti à la 66ᵉ sur la cuisse, et le film lui
  donnait un but à la **72ᵉ** et un autre à la **73ᵉ** — quatre buts au compteur pour deux marqués.
  **C'est un défaut d'ordre, pas de tirage**, et c'est la même famille que les minutes du 01/10 et
  le penalty du même jour : *ce que le film affirme doit être vrai au moment où il l'affirme*.
  - **La cause** : le moteur attribue tes buts dans la fenêtre qu'il connaît
    (`e.min >= entree && e.min <= sortie`), **puis** un fait de match referme cette fenêtre — la
    cuisse qu'on écoute, un deuxième jaune — et les buts déjà posés restaient les tiens. Un rouge
    tiré **avant** l'attribution était déjà traité (le moteur coupe `m.minutes`) ; celui qu'un
    **fait** crée ne l'était pas du tout : ton match continuait après ton expulsion.
  - **`finirTonMatch(m, min)` est la porte unique** : elle coupe tes minutes **et rend à un
    coéquipier réellement sur le terrain** (`surLeBanc()`) les buts et les passes qui tombent après.
    Les événements ne sont ni ajoutés ni retirés, donc **le score vaut toujours le film** : c'est le
    buteur qui change, pas le but. `sortirDuMatch()` et le rouge né d'un fait y passent tous les deux.
  - **Un expulsé ne se remplace pas, et ça m'a coûté une passe.** Le moteur choisit ses expulsés
    parmi ceux qui devaient finir le match, donc il n'a jamais de changement à annuler ; un rouge né
    d'un fait, si. Première version : le film montrait « tu sors à la 57ᵉ » pour un match arrêté à la
    49ᵉ — **la sonde des sept invariants l'a trouvé en un passage** (1 match sur 850). Le changement
    prévu est annulé et le nom entre dans `m.expulses`.
  - **Mesuré avant, 20 794 matchs joués** : **117 matchs (0,6 %)** où un de tes buts ou une de tes
    passes tombe après ta sortie — **96 buts et 41 passes** — et **17 matchs** qui continuaient après
    ton propre rouge. Le pire cas trouvé : entré à la 56ᵉ, sorti à la 59ᵉ, un but crédité à la 76ᵉ.
    **Mesuré après, 21 144 matchs : zéro sur les deux contrôles**, trois passages.
  - **Rien d'autre ne bouge** : la distribution de tes notes est identique (un but 7,52 · doublé 8,41
    · triplé 8,90 · quatre buts **9,20** ; moyenne 6,81, sous 5,0 11,7 %, au-dessus de 7,5 33,1 %,
    9,5 et plus 1,9 %) — ce qui est attendu, puisque le correctif ne retire des buts qu'aux 0,6 % de
    matchs où ils étaient faux.
  - **Vérifié** : les sept invariants du tableau des notes à zéro écart **sur trois passages** de
    850 matchs, **31 faits sur 31**, score = film **0 écart** sur 5 344 faits, les minutes à zéro
    incohérence, dix-huit clubs dans les cinq championnats et zéro doublon ; 24 carrières entières
    avec tous les écrans, zéro erreur ; `tests/simulate.js` → `ERRORS: none` ; le banc de la semaine
    à **250 saisons par ligne** tient l'invariant aux trois croisements (académie·M matchs « le
    mental » 22,2±0,50 / trace « ton poste » +7,3 ; quartier·D matchs « deux séances » 21,4±0,48 /
    trace « le physique » +9,7 ; étranger·A matchs « le mental » 21,1±0,52 / trace « la technique »
    +9,0) ; **aucune migration** (`VERSION` ne bouge pas, aucun champ de sauvegarde ne change) —
    vérifié sur une vraie partie de joueur·euse et une d'entraîneur·euse de la version déployée,
    reprises à la 17ᵉ journée, deux saisons entières jouées.
  - **Ce que ça ne répare pas** : le match **déjà joué** de sa sauvegarde garde ses quatre buts — les
    événements sont écrits. C'est au match suivant que le compte sera juste.

- **LA BOUTIQUE ÉTAIT UN MUR PUIS UNE INONDATION, JAMAIS UNE ÉCHELLE** (le propriétaire,
  02/10/2026, rapport à l'appui depuis l'écran de la trêve : « les prix ne sont pas donnés, il
  n'y a pas assez d'articles, il doit en avoir pour tous les prix » — 697 kF en poche et **les
  cinq lignes du staff comme les quatre chantiers affichant « il te manque… »**, donc aucun prix
  qui lui soit réellement proposé). Mesuré avant d'y toucher, 622 ouvertures de boutique sur
  319 saisons, et les deux politiques disent la même chose :
  | | on ne dépense jamais | on achète tout ce qu'on peut |
  |---|---|---|
  | ouvertures où **rien** n'est à portée | 19,0 % | **87,9 %** |
  | dont 18-21 ans | **92,0 %** | 94,6 % |
  | dont 26-29 ans | 0 % | 78,9 % |
  | articles à portée, médiane | **9 sur 9** | 0 |
  Deux trous et non un : **le bas manquait** (compte médian 0,03 à dix-neuf ans contre 0,31
  pour le moins cher) et, quand on ne dépense pas, **tout devient atteignable d'un coup à
  vingt-six ans**. Entre les deux, aucun barreau. Trois corrections, plus deux défauts que son
  deuxième rapport a fait sortir.
  - **LE SALAIRE TOMBAIT EN UNE FOIS, EN JUIN.** La boutique d'hiver était donc structurellement
    plus pauvre que celle de l'été — et c'est sur celle d'hiver qu'il est tombé : 697 kF en poche
    quand le moins cher valait 820 kF. **La moitié du salaire est versée à la trêve**
    (`S.avance`), l'autre au bilan ; `encaisserLaSaison()` ne verse que le reste et `S.vie.gagne`
    reste le total, donc **ce qu'une saison rapporte ne change pas d'un centime**. Mesuré après :
    rien à portée **8,2 % à la trêve contre 8,0 % à l'été** — les deux écrans sont désormais au
    même niveau, là où l'hiver était le pauvre des deux.
  - **QUATRE PETITES CHOSES, QUI NE VALENT QUE LA SAISON** (`PETITES`, un quart à un demi
    salaire) : faire venir les tiens à chaque match, un logement à côté du centre, un préparateur
    mental pour la saison, les images de l'adversaire chaque semaine. Chacune branche une
    mécanique **qui existait déjà** — `bougerProches` et l'usure annuelle, `recupPhys()` (×1,09,
    le même canal que le préparateur), la récupération naturelle de la tête (×2, sans toucher au
    pic), la réussite des faits de match (+.035, la moitié de l'analyste à toi). Et **elles ne
    s'empilent pas** : `S.vie.petites` est vidé à chaque `demarrerSaison()`, donc elles ne
    demandent aucun entretien — ce qui est précisément ce que l'`ENTRETIEN` à 12 % protège côté
    staff. On les reprend chaque année si on veut, et c'est de l'argent qui ne construit rien.
  - **UN BARREAU EN HAUT** : `club` (🏟️ racheter le club de tes débuts), **neuf** années de ton
    meilleur salaire, la chose la plus chère du jeu. Pure trace, avec une seule conséquence en
    cours de carrière et par une porte qui existe : les tiens y sont tous les dimanches, donc
    `bougerProches(+5)` par saison, soit l'essentiel de ce que l'année leur prend. *Un piège
    fermé en l'écrivant* : le `else` de `faireChantier()` posait un `rend`, donc racheter un club
    de bas de tableau en aurait fait une affaire **qui rapporte**. Un club de football ne
    rapporte rien, c'est tout son sujet. Mesuré, douze carrières entières : il est à portée
    **7 fois sur 12**, et toujours entre **31 et 35 ans** — c'est le barreau que la fin de
    carrière n'avait pas, et il n'existe que pour qui a gardé son argent.
  - **UNE FIN DE CARRIÈRE NE DISAIT PAS POURQUOI** (son deuxième rapport du 02/10 : le journal
    d'une carrière arrêtée **à vingt-six ans** à 49 buts par saison, quatrième de D1 et
    international). Il y a quatre raisons de s'arrêter et le journal — « la seule mémoire du jeu »
    — n'en écrivait aucune : « Fin de carrière à 26 ans. » et rien d'autre. Il dit maintenant
    laquelle, comme le mode entraîneur·euse le faisait déjà. **Et c'est ce qui a permis de
    trancher son cas** : à vingt-six ans avec 33 matchs, `S.libre` est faux, donc ni le
    non-renouvellement ni l'épuisement des offres ne peuvent terminer la carrière — il ne restait
    que le bouton 🏁 Raccrocher, livré le matin même.
  - **UNE CONFIRMATION NE PEUT PAS ÊTRE AU MÊME ENDROIT QUE CE QU'ELLE CONFIRME.** C'est le vrai
    défaut derrière cette carrière perdue : le second bouton **remplaçait le premier**, même
    place et même style, et le « n'importe quoi d'autre sur cet écran annule » ne protégeait de
    rien — un double-tap n'est rien d'autre. Désormais le bouton qui tombe sous le doigt est
    **« Non, je continue »** (`annulerRaccroche()`, partagé par les deux modes) et arrêter demande
    d'aller chercher l'autre, qui est ailleurs et qui est **rouge** (`.btn.danger`, le seul bouton
    du jeu qui détruit quelque chose).
  - **MESURÉ APRÈS**, mêmes sondes, treize articles au catalogue au lieu de neuf :
    | | avant | après |
    |---|---|---|
    | rien à portée — on ne dépense jamais | 19,0 % | **8,1 %** |
    | rien à portée — on achète tout ce qu'on peut | 87,9 % | **30,6 %** |
    | dont 18-21 ans (on ne dépense pas) | 92,0 % | **41,5 %** |
    | dont 22-25 ans (on achète tout) | 75,8 % | **13,3 %** |
    | dont 26-29 ans (on achète tout) | 78,9 % | **3,9 %** |
    | âge du premier achat possible (médiane) | 22 | **19** |
    Et la politique raisonnable — s'offrir une chose et la garder — trouve quelque chose à son
    prix **99,2 % du temps entre vingt-deux et vingt-neuf ans**, en gardant son kiné et en
    construisant seize diplômes et deux maisons sur seize carrières.
  - **CE QUE ÇA COÛTE, ET JE NE LE MAQUILLE PAS.** Deux endroits où le mur reste, tous deux pour
    la même raison — les prix sont indexés sur le **meilleur** salaire, qui ne redescend jamais :
    (1) **à 34-38 ans, 64 à 77 % des ouvertures n'offrent rien** à qui a dépensé, parce que le
    salaire s'est effondré et que le compte est vide ; (2) à dix-huit ans en août, avant le moindre
    versement, le compte est à zéro et rien n'est à portée — la trêve est le premier moment où
    quelque chose devient possible. Et la politique gloutonne est **punie plus fort qu'avant** :
    acheter tout ce qui est à portée à chaque ouverture ne garde plus aucun staff et ne construit
    plus qu'**un diplôme** (contre quinze diplômes et une maison avant), parce que les petites
    choses mangent le compte chaque année. C'est la forme voulue — louer coûte peu et ne laisse
    rien — mais c'est à lui de juger si c'est trop dur.
  - **Vérifié** : les sept invariants du tableau des notes à zéro écart sur 850 matchs, **31 faits
    sur 31**, score = film **0 écart** sur 5 304 faits, les minutes à zéro incohérence sur 1 064
    faits ; 24 carrières entières de 18 à 38 ans avec tous les écrans, zéro erreur, et le gagné
    sur la carrière inchangé (médiane **37,1** contre 37,5 avant — l'avance ne crée pas d'argent) ;
    les écrans de trêve, de vie et des offres relus à dix-neuf comme à vingt et un ans, **zéro
    `undefined`**, et le rapport de bug décrivant les prix des petites choses et l'avance versée au
    centime ; `tests/simulate.js` → `ERRORS: none` ; le banc de la semaine à **150 saisons par
    ligne** tient l'invariant aux trois croisements (académie·M matchs « le mental » 21,7±0,71 /
    trace « ton poste » +7,0 ; quartier·D matchs « au hasard » 22,0±0,62 / trace « le physique »
    +9,4 ; étranger·A matchs « ton poste » 21,4±0,64 / trace « la technique » +9,2) et **« toujours
    lever le pied » ne prend les matchs nulle part** — il ne pouvait pas bouger, la sonde n'achète
    jamais ; **aucune migration** (`VERSION` reste à 15 : une sauvegarde v15 n'a ni `avance` ni
    `vie.petites`, et les deux valent « rien ») — vérifié sur une vraie partie de **joueur·euse**
    et une d'**entraîneur·euse** de la version déployée, reprises à la 17ᵉ journée, **deux saisons
    entières** jouées, 22 joueurs, zéro doublon.
  - **Ce qui reste à décider, et c'est à lui** : son journal montre **49 à 60 buts par saison**
    entre vingt et un et vingt-cinq ans, là où la mesure du 27/09 donnait 22 de médiane au sommet
    et 36 au quatre-vingt-dixième centile. Sa carrière est un cas extrême (deux Europes, premier de
    D1), mais si ce plafond doit redescendre, le levier est `tameXG` — et il touche **tous** les
    scores du jeu, donc ça se mesure avant d'y toucher. Et le mode entraîneur·euse n'a toujours ni
    trêve ni boutique.

- **AIDER QUELQU'UN DOIT COÛTER TON MATCH** (le propriétaire, 02/10/2026, rapport à l'appui :
  « je relève le joueur à chaque fois, ce n'est pas assez puni »). Il avait raison, et le code
  disait exactement pourquoi : « Aller le relever » rapportait **+4 d'entente *et* +0,3 de note**
  deux fois sur trois, et son échec ne coûtait que 0,3 de note et un demi-point de mental —
  alors que son propre texte d'échec dit « tu as perdu vingt secondes et le fil ». La réussite
  ne le disait pas.
  - **LA CAUSE : LA RÈGLE DU 30/09 N'A JAMAIS ÉTÉ APPLIQUÉE AUX FAITS DE MATCH.** Ce jour-là les
    soixante-cinq options des vingt-neuf arrêts ont été réécrites pour que **chacune coûte et
    gagne quelque chose, dans deux monnaies différentes**. Les trente et un faits de match n'ont
    jamais eu ce passage. Mesuré sur leurs 62 options : **57 ne coûtent rien du tout quand elles
    réussissent**. Pour un fait d'action c'est juste — le prix est dans l'échec, et risquer *est*
    le sujet (`tir[0] Frapper`, p=0,24, coûte 0,95 de note quand ça rate). Mais pour les **cinq
    faits où l'on choisit entre le groupe et son propre match**, ça fait de la bonne action un
    gain pur, répétable trente-quatre fois par saison.
  - **CE QUI CHANGE, et c'est ce que le football dit déjà** : aller relever quelqu'un, jouer
    simple pour un jeune, monter dans une bagarre — on garde ce que ça donne au groupe, et on
    perd un peu de sa propre soirée. `craque[0]` **−0,3 de note** au lieu de +0,3, `jeune[0]`
    **−0,25** au lieu de +0,2, `bagarre[0]` **−0,2** au lieu de +0,2, `finale[0]` **0** au lieu
    de +0,4 (parler avant un match n'est pas une performance), `adix[0]` +0,1 au lieu de +0,5 —
    celui-là reste un choix tactique qui marche, pas une faveur. Et les trois textes de réussite
    disent maintenant ce qu'ils coûtent (« et toi, tu as regardé passer deux ballons »).
  - **UN DEUXIÈME DÉFAUT TROUVÉ EN MESURANT, et c'est le plus mécanique** : `vestiaire: N` passe
    par `bougerVestiaire()`, qui bouge **les trois lignes** — donc une valeur écrite pour une
    ligne en valait trois, et « Parler » avant une finale donnait **vingt-quatre points
    d'entente**. Les dix-neuf valeurs de `vestiaire` des faits sont divisées par deux : le geste
    touche toujours tout le vestiaire — c'est ce qu'est un vestiaire — mais à l'échelle de ce
    qu'il fait.
  - **MESURÉ, et c'est l'arithmétique qui compte ici, pas la simulation** : l'espérance de
    `craque[0]` passe de **+0,06 à −0,30 de note** pour les mêmes +2,40 d'entente, contre +0,25
    de note et −0,75 d'entente pour « le laisser ». **Le prix d'aider a triplé** : 0,55 de note
    contre 3,15 d'entente à chaque fois, au lieu de 0,19.
  - **ET UNE CORRECTION À MOI, dans les deux sens.** J'ai d'abord annoncé au propriétaire que
    toujours prendre l'option du groupe valait **+0,4 titre par carrière**. **C'était du bruit** :
    à 12 carrières par ligne, l'écart-type sur les titres vaut 0,6 à 0,9, donc 3,8 contre 3,4 ne
    dit rien — et les 2,8 contre 3,4 mesurés après ne disent rien non plus. C'est la leçon de
    méthode du 29/09 reprise à mes dépens, deux lots après l'avoir écrite. Ce qui est solide,
    c'est l'entente : médiane **69,8 contre 56,0** avant, **65,4 contre 55,2** après, sur 7 000 à
    8 000 semaines — le gain gratuit perd un quart de sa valeur et le prix est dans la note.
    *Deuxième correction* : les deux politiques ne sont pas un A/B propre, parce que la sonde
    choisit l'option qui maximise l'entente **sur les 31 faits** et que diviser `vestiaire` a
    changé ses choix ailleurs (`cuisse[1]` passe devant `grand[0]`). D'où l'arithmétique par
    option ci-dessus, qui est exacte.
  - **Ce que j'ai cru et que la mesure a démenti** : je pensais trouver les trois ententes
    saturées à 100, puisque les siennes sont à 98/100/100. Faux en général — mesuré, médiane
    **69,8** et **5 % seulement** des lectures à 100, les trois à la fois dans **0,2 %** des
    semaines. Sa partie est le haut de la distribution : à 8,03 de moyenne, sa note seule donne
    **+1,4 par match** à sa ligne contre un rappel de **−0,5 par journée** au sommet, donc elle
    est collée au plafond par ses performances, pas par ses choix. C'est pour ça que, chez lui,
    ni l'une ni l'autre option ne changeait quoi que ce soit.
  - **Vérifié** : les sept invariants du tableau des notes à zéro écart sur 850 matchs, **31 faits
    sur 31**, score = film **0 écart** sur 5 145 faits, les minutes à zéro incohérence sur 1 062
    faits ; 24 carrières entières de 18 à 38 ans avec tous les écrans, zéro erreur ;
    `tests/simulate.js` → `ERRORS: none` ; tes notes s'élargissent d'un dixième comme le coût
    l'exige (10ᵉ **4,9** · médiane **7,0** · 90ᵉ **8,8**) et la moyenne reste au-dessus du pivot
    de 6,2 que lit la confiance du coach ; **aucune migration** (`VERSION` reste à 15 : seules des
    valeurs de données changent, et une note déjà jouée garde la sienne) — vérifié sur une vraie
    partie de **joueur·euse** et une d'**entraîneur·euse** de la version déployée, reprises à la
    17ᵉ journée, **deux saisons entières** jouées, 22 joueurs, zéro doublon.
  - **Ce qui reste à décider, et c'est à lui** : **rien n'amortit la répétition** dans le 2.0.
    `amorti()` ne réduit que les pertes (par le mental), jamais les gains répétés — la 1.0 avait
    `MEETING_FATIGUE` et `boostFactor()` pour exactement ça (« accepter un choix qui ne sert pas
    le match suivant fait remonter la corde »), et le 2.0 n'a pas d'équivalent, ni dans les
    arrêts ni dans les faits. Le coût sur la note rend la répétition payante à payer, il ne la
    décourage pas. Et les `vestiaire` des **arrêts** gardent leur échelle d'origine : ils ont été
    calibrés le 30/09 avec leur propre mesure, et les toucher l'invaliderait sans raison.

- **CE QU'UN JOUEUR A FAIT DE SA SAISON, ET UN DÉFENSEUR QUI MARQUAIT TROP** (le propriétaire,
  04/10/2026 : « petit ajout sur l'effectif, j'aimerais bien savoir les stats des joueurs, qui fait
  des passes d[écisives], etc. »). Les faits existaient déjà, nommés, pour la note et pour les
  pastilles d'après-match — ils n'étaient simplement **jamais additionnés**. `notesEquipe()` les
  accumule maintenant sur chaque joueur (`sB`, `sP`, `sJ`, `sRC`, `sMin`), `effectifTrie()` les
  porte et chaque tuile de l'effectif affiche une troisième ligne, avec le vocabulaire des notes
  d'après-match (⚽ 👟 🟨 🟥 et les minutes) : ce sont les **mêmes** faits, donc l'effectif ne peut
  pas contredire le film. Une ligne vide ne s'affiche pas — un troisième gardien qui n'a pas joué
  n'a pas besoin d'une rangée de zéros. L'écran est partagé, donc les deux modes l'ont.
  - **UN DÉFENSEUR CENTRAL MARQUAIT PLUS QU'UN ATTAQUANT, et c'est l'affichage qui l'a révélé.**
    Première version rendue à l'écran : des défenseurs à cinq buts. Mesuré sur 612 matchs :
    **buts D 38 % · M 40 % · A 22 %**, et les passes décisives pareil (D 40 % · M 38 % · A 22 %).
    La cause est arithmétique — `surLeBanc(m, min, 'but')` tirait **uniformément** parmi les dix
    joueurs de champ sur le terrain, et il y a quatre défenseurs pour deux attaquants. C'est
    l'inverse du football, et ça vivait depuis le début parce que rien ne l'affichait. Le tirage est
    pondéré par le poste (`POIDS_BUTEUR` A 7 · M 2,4 · D 1,1 ; `POIDS_PASSEUR` M 3,4 · A 2,2 · D ,9)
    et le passeur a enfin ses propres poids — il empruntait ceux du buteur. Mesuré après :
    **buts A 49 % · M 34 % · D 17 %**, passes **M 67 % · D 18 % · A 16 %**. Les **cartons restent
    uniformes** : la mesure les donnait déjà justes (D 40 % · M 38 % · A 12 % · G 9 %), donc il n'y
    avait rien à régler.
  - **TA LIGNE NE COMPTAIT PAS LA MÊME CHOSE QUE LES AUTRES.** `S.stats.buts` compte toutes les
    compétitions, alors qu'un coéquipier n'a **aucune** statistique le mercredi (`finirAnnexe()`
    n'appelle pas `notesEquipe()` — le mercredi se lit, il ne s'opère pas). Mesuré avant de le voir :
    la somme des buts de l'effectif dépassait d'un but ce que le club avait marqué en championnat, et
    c'était ta ligne. `S.stats.ch` ne compte que le championnat, et c'est elle que l'effectif
    affiche. Mesuré après : **buts de l'effectif = buts du club, 4 fois sur 4**.
  - **LA SAISON DU COACH NE REPARTAIT PAS DE ZÉRO.** `relireClubSq()` remet les compteurs du
    joueur·euse chaque été ; `cLireEffectif()` ne touchait rien, donc la moyenne et les matchs
    affichés dans l'effectif d'un entraîneur·euse étaient ceux de **toute la carrière** du joueur.
    Invisible jusqu'ici (une moyenne de carrière ressemble à une moyenne de saison), impossible à
    ignorer dès qu'on affiche « 23 buts ». Corrigé, mesuré : tous les compteurs à zéro après l'été.
  - **Un piège évité** : `m.rouge` n'est posé qu'après le calcul de la note, donc on ne peut pas le
    lire là où les compteurs s'incrémentent. Les cartons se comptent comme `poidsCartons()` les
    compte — les événements du film **plus** `m.jaune`, qu'un fait de match incrémente de son côté.
  - **Vérifié** : les sept invariants du tableau des notes à zéro écart sur 850 matchs, **31 faits
    sur 31**, score = film **0 écart** sur 5 495 faits, les minutes à zéro incohérence sur 1 077
    faits ; 24 carrières entières de joueur·euse et **8 d'entraîneur·euse (193 saisons)** avec tous
    les écrans, zéro erreur ; l'effectif rendu dans les deux modes, **zéro tuile qui déborde et zéro
    ligne coupée** (22 et 20 lignes de stats) ; `tests/simulate.js` → `ERRORS: none` ; le banc de la
    semaine à 150 saisons par ligne tient l'invariant aux trois croisements (académie·M matchs « le
    mental » 21,7±0,67 / trace « ton poste » +6,8 ; quartier·D matchs « au hasard » 20,9±0,60 /
    trace « le physique » +10,2 ; étranger·A, où la technique prend nominalement les deux, **20,4
    contre 20,0 pour « deux séances » est dans la demi-erreur-type**, donc une égalité) et
    « toujours lever le pied » ne prend les matchs nulle part ; **aucune migration** (`VERSION` reste
    à 15 : les nouveaux compteurs valent zéro quand ils manquent) — vérifié sur une vraie partie de
    **joueur·euse** et une d'**entraîneur·euse** de la version déployée, reprises à la 17ᵉ journée,
    deux saisons entières jouées, zéro doublon.
  - **Ce que ça ne répare pas** : une partie en cours n'a pas l'historique des buts de chaque
    joueur — il n'était stocké nulle part. Les compteurs partent donc de zéro au prochain match,
    à côté d'une moyenne de saison déjà remplie.

- **ON TE PREND TROIS JOUEURS ET TU NE TOUCHES RIEN** (le propriétaire, 04/10/2026 : « on vient me
  prendre 3 joueurs mais je ne vois pas la valeur dans mon budget de transfert »). Il avait raison, et
  c'était un trou complet : `mercato()` déplace les joueurs d'un `sq` à l'autre **sans un centime**,
  parce qu'il a été écrit pour équilibrer les forces du championnat et non pour tenir une
  comptabilité. L'écran disait déjà « On est venu te prendre 3 joueurs » avec les noms — et le budget
  ne bougeait pas d'un euro. C'est l'inverse du football : l'indemnité d'un départ est la première
  chose qui finance le marché d'un club vendeur, et `cVendre()` la créditait déjà pour **tes** ventes.
  - **Mesuré avant d'y toucher, 781 étés sur 30 carrières de la version déployée** : on te prend
    **1,16 joueur par été** (médiane 0, maximum 3, rien du tout dans 53 % des étés), pour une valeur
    moyenne de **2,34 M€** — et **0,000 crédité**.
  - **L'indemnité entre dans la fenêtre d'été**, au même prix que si tu l'avais vendu toi-même
    (`cValeur × .9`, comme `cVendre`) : le club a négocié, pas toi, mais l'argent rentre. Elle se
    consomme une fois (`S.venduAuto` remis à zéro à l'ouverture), et **l'hiver n'en a pas** puisque
    `mercato()` ne tourne qu'à `cDemarrerSaison()`.
  - **ET ELLE NE PEUT PAS ENTRER À CENT POUR CENT**, parce que la distribution a une queue énorme :
    médiane 0, moyenne 2,34, **maximum 48 M€** — un jeune de 21 ans dans un grand club vaut cinquante
    fois le budget d'une saison. À 100 %, le budget d'été médian passe de 0,26 à 0,95 et sa moyenne de
    1,54 à 4,1 : ce n'est plus un crédit, c'est une autre échelle. `C_PART_VENTE` = **.55** — un club
    ne remet pas tout sur la table, il rembourse, il paie des salaires, il garde. Mesuré après :
    budget d'été **médian 0,26 → 0,82**, moyenne **1,54 → 3,27**.
  - **Ça se dit à trois endroits**, sinon ça n'existe pas : la fiche du mercato (« Budget de transfert
    · 58 k€ **dont 5 k€ des départs** »), le bandeau des départs (« On est venu te prendre un
    joueur **— 5 k€ dans le budget**. K. Lanvin → l'étranger ») et le journal (« 3 départs que tu
    n'as pas décidés : 782 k€ pour le mercato. »).
  - **Relu adversairement avant de livrer** : les **trois** sites de `mouv.push()` de `mercato()`
    portent `age` et `niv` (`pousserDehors()` compris), donc pas de `NaN` dans le budget ; et
    `C_PART_VENTE` est déclaré après `cDemarrerSaison()` dans le fichier mais lu au seul moment de
    l'exécution, donc hors zone morte temporelle.
  - **Ce qui reste à décider, et c'est à lui** : à 30 carrières, les titres par carrière passent de
    **2,23 à 3,03**. Un coach qui touche l'argent de ses ventes recrute mieux et gagne plus — c'est
    juste, et ça va dans le sens de l'ambition « gagner » qui punit 80 à 87 % des saisons. Mais
    **l'erreur-type n'était pas encore mesurée au moment de la livraison**, donc je ne dis pas si
    +0,80 est un résultat ou du bruit. Le levier est `C_PART_VENTE`, et le choix de combien un départ
    forcé doit rapporter lui appartient.

- **QUATRE REPROCHES SUR LE MERCATO DU COACH, QUATRE DÉFAUTS** (le propriétaire, 04/10/2026,
  dans la foulée du crédit des départs). Chacun était exact, et deux avaient une conséquence
  mécanique que l'étiquette cachait.
  1. **« On les remplace par des joueurs automatiquement, c'est qui ces joueurs ? »** La branche des
     ventes forcées de `mercato()` poussait un `jeuneDuCentre()` dans ton effectif **sans laisser de
     trace** : un inconnu apparaissait, sans âge annoncé et sans provenance. Il est maintenant inscrit
     dans les mouvements (`centre:true`) et l'écran le nomme : « O. Vincent (19 ans), B. Goujon
     (18 ans) et E. Quentin (20 ans) sont montés du centre pour prendre les places. » Le mercato des
     autres clubs les ignore, sinon la liste se remplirait de dix-sept gamins.
  2. **« Y'a aucun joueur libre sur le mercato en dehors des joueurs du centre. »** Vrai : la pile
     n'avait que des joueurs sous contrat, trois de l'étranger payants et deux gamins du centre. Or un
     joueur libre est **le levier du club pauvre** — aucune indemnité, seulement un salaire, et il le
     négocie d'autant mieux qu'il ne coûte rien à acheter (`salMult` 1,3). Deux profils, parce que
     c'est ce que le football donne : un joueur en fin de carrière que son club n'a pas prolongé
     (65 %, 30-35 ans) et un jeune qu'on a laissé partir. Mesuré : **21 dossiers libres sur 119**,
     et le sous-titre dit lequel des deux (« libre, son club ne l'a pas prolongé »).
  3. **« C'est long. »** Quatorze dossiers à un par écran, avec l'effectif complet sous chacun.
     La pile tombe à **dix en été et sept en hiver**, les places réservées aux familles qui ne
     viennent pas d'un club montant de cinq à six puisqu'il y a maintenant les libres. Mesuré :
     É10 / H7 sur quatorze fenêtres.
  4. **« Après une saison au club, on n'est plus une recrue. »** Et ce n'était pas qu'une étiquette :
     `j.recrue` était posé à la signature et **jamais retiré**, or `cVentesQuiSuffisent()` écarte les
     recrues — donc un joueur signé une fois ne pouvait **plus jamais** être proposé pour financer un
     achat, dix saisons plus tard. On ne peut annuler un transfert que dans la fenêtre où il a été
     conclu : c'est la règle de la 1.0 (`p.joinedWindow`), et elle manquait ici. Effacé à
     `cFermerMercato()`. Mesuré : **0 joueur portant encore « recrue »** après fermeture, sur
     quatorze fenêtres.
  - **Deux défauts de français trouvés à l'écran avant de livrer** : les deux phrases du bandeau des
    départs se collaient (« → l'étranger**P. Moulin** (20 ans) ») — `.lack b` et `.lack .sub` passent
    en `display:block` ; et « A et B et C » n'est pas du français (`etListe()` : des virgules, un seul
    « et »).

- **LE CLUB GARDE SA PART, ET UNE RÉGRESSION QUE J'AVAIS INTRODUITE** (le propriétaire,
  05/10/2026, deux points).
  1. **« 20 % de ce que le joueur rapporte va au club, le reste au budget de transfert, et ça varie
     selon la direction et le président — enfin la relation avec eux. »** Sa règle est meilleure que
     mon forfait à 55 % posé la veille : le club prend sa part, et **combien il t'en laisse dit ce
     qu'il pense de toi**. `cPartVente()` = `clamp(.80 + (président−50)×.003 + (direction−50)×.002,
     .62, .94)` — à 50-50 le club garde 20 %, au mieux 6 %, au pire 38 %. C'est une **deuxième
     lecture mécanique** pour les deux jauges, qui n'en avaient qu'une chacune (la porte et le
     facteur du budget de base), et l'écart d'un bout à l'autre vaut deux fois ce facteur. L'écran
     le dit en trois lignes : « dont 246 k€ des départs », « **Ce que le club a gardé** · 53 k€ sur
     299 k€ », et « Le club en garde **18 %** — la part habituelle » (ou « ils te laissent la main »
     / « ils gardent large, et tu sais pourquoi »).
  2. **« À chaque mise à jour je prends les stats de mes joueurs. »** C'était une **régression du
     04/10, de moi** : la remise à zéro de la saison avait été posée dans `cLireEffectif()`, or
     `demarrer()` l'appelle **à chaque chargement de page**. Donc chaque mise en ligne — et chaque
     simple rechargement — effaçait les statistiques, la forme, **les blessures, les suspensions et
     les rancunes** de tout le groupe. Mesuré sur la version en ligne, à la 14ᵉ journée : 20 buts,
     9 passes, 13 860 minutes, 210 notes, une blessure et une suspension → **tout à zéro après
     rechargement**. Recharger la page soignait donc l'infirmerie. `cLireEffectif(neuf)` ne remet à
     zéro que sur les quatre sites du jeu (partie neuve, été, signature ailleurs, démarrage de
     saison) ; la relecture d'une sauvegarde ne touche plus à rien. Mesuré après : **rien perdu**.
  - **ET L'ERREUR-TYPE QUE JE N'AVAIS PAS, LA VOICI — elle démonte ce que j'avais rapporté la
    veille.** Mesurée enfin : les titres par carrière ont un **écart-type de 1,95**, soit presque
    leur moyenne. À 30 carrières, l'erreur-type vaut donc 0,36 et le « 2,23 → 3,03 » que j'avais
    annoncé ne valait que 2,2 erreurs-types — et à 12 carrières avec la part à 80 % je mesure
    **2,00 ± 0,56**, c'est-à-dire *en dessous* des deux. **Je ne peux donc pas dire que l'argent des
    ventes change les titres**, dans un sens ni dans l'autre : il faudrait une centaine de carrières
    par ligne pour distinguer 2,2 de 3,0. Ce qui est au-dessus du bruit, c'est le budget : moyenne
    d'été **1,54 → 3,82**.
  - **Vérifié** : 6 carrières entières d'entraîneur·euse (147 saisons) avec tous les écrans, zéro
    erreur ; l'écran du mercato rendu sur quatorze fenêtres, les piles É10/H7, les trois lignes du
    partage correctes ; le rechargement ne perd plus rien (comparé à la version en ligne, qui
    perdait tout) ; migration sur de vraies sauvegardes déployées des deux modes, deux saisons
    entières, zéro doublon. **Aucune migration** (`VERSION` reste à 15).

- **ON NE PERD PAS SES TROIS MEILLEURS CHAQUE ÉTÉ, ET UNE PAGE DE PRÉPARATION** (le propriétaire,
  05/10/2026 : « tu ne peux pas vendre les 3 meilleurs joueurs toutes les saisons, et en plus dans
  tes clubs concurrents au championnat certains parmi les meilleurs — et en plus tu essaies de les
  vendre dans d'autres championnats » ; « il manque une page prépa avant début du championnat »).
  - **MESURÉ AVANT, 8 carrières de 20 saisons** : on te prend **0,99 joueur par été**, mais **trois
    d'un coup dans 23 % des étés**, et **81 % partent chez un club de ton propre championnat**. Les
    deux reproches étaient dans le code à la lettre : le tirage prenait le **meilleur** du poste, et
    `preneurs` ne regardait que `toutesLesEquipes()`, c'est-à-dire tes rivaux.
  - **DEUX ITÉRATIONS RATÉES AVANT LA BONNE, et c'est la mesure qui l'a dit chaque fois.**
    (a) Prendre un remplaçant au lieu du meilleur **a empiré le compte** : 0,99 → **1,51 départ par
    été** et 23 % → 42 % d'étés à trois. La cause est mécanique — vendre un remplaçant ne fait
    presque pas baisser `force` (la moyenne du onze), donc le club restait vendeur et repartait pour
    un tour. (b) Plafonner les sorties de la seule branche des ventes forcées n'a rien donné non
    plus : la **branche d'achat** prend aussi chez toi, avec son propre `MOUV_PAR_CLUB`.
  - **CE QUI MARCHE : un plafond de départs par club, sur les deux branches, et un seul titulaire.**
    `MOUV_SORTIES` = 2 dans les deux branches, `nOutTit < 1` dans les deux aussi, et un titulaire ne
    va chez un club du **même championnat** que si le vendeur **doit** vendre. Dans la branche des
    ventes forcées, un titulaire part à l'étranger deux fois sur trois. Mesuré après :
    | | avant | après |
    |---|---|---|
    | départs par été | 0,99 · **max 3** | 1,09 · **max 2** |
    | étés à trois départs | **23 %** | **0 %** |
    | titulaires partis chez un rival d'ici | 73 % | **37 %** |
    | titulaires partis à l'étranger | 27 % | **63 %** |
    Le marqueur `tit` est désormais écrit par le moteur au lieu d'être deviné sur le niveau : les
    comptes de titulaires d'avant et d'après ne sont **pas** comparables, et je ne prétends pas le
    contraire.
  - **ET LE CHAMPIONNAT NE SE VIDE PAS, parce qu'une porte a été ouverte en même temps.** Envoyer
    les stars dehors sans rien laisser entrer aurait fait baisser le niveau moyen année après année :
    un club qui a besoin et qui ne trouve personne **ici** importe maintenant de l'étranger
    (`recrue()`), ce qui n'existait pas — la branche d'achat ne lisait que les clubs du pays. Mesuré
    sur 20 saisons : niveau moyen 54,5 → 59,2, dans la bande des tirages de la version déployée
    (52,8 → 54,2 et 57,3 selon la graine), donc **pas de conclusion à 8 carrières**, seulement
    l'absence d'effondrement.
  - **LA PRÉPARATION D'AVANT-SAISON** (`CPREPA`, écran `cprepa`) : l'audit du 04/10 l'avait relevée
    sans la traiter — le joueur·euse a son été depuis le 27/09, le coach n'avait rien, alors que la
    préparation est **le seul moment où il décide de l'état dans lequel son groupe arrive**. Quatre
    façons de passer six semaines, un coût et un gain chacune, aucune les deux : trois semaines de
    stage (la condition du groupe, mais ils arrivent sur les jambes et personne n'a aimé), six
    amicaux avec une idée par match (ton jeu et les lignes, la presse s'ennuie), la tournée que le
    club a vendue (une prime, la presse et le stade, rien de construit), on reprend tard (frais, et
    la direction trouve ça léger). L'écran ne ressemble à aucun autre : pas de classement, pas
    d'effectif, pas d'adversaire — six semaines et une décision. Il arrive après la vie l'été, et
    après le mercato pour la première saison (jamais l'hiver). Mesuré, les quatre choix : le groupe
    arrive à **84 % + condition 4,5** après le stage, 92 % après les amicaux, 81 % après la tournée,
    **100 %** si on reprend tard.
  - **Vérifié** : 6 carrières entières d'entraîneur·euse (156 saisons) avec tous les écrans, zéro
    erreur, et `cprepa` à 1,8 % des écrans ; **16 carrières entières de joueur·euse**, zéro erreur
    (le marché est partagé, c'était le vrai risque) ; les sept invariants du tableau des notes à zéro
    écart, score = film **0 écart** ; migration sur de vraies sauvegardes déployées des deux modes,
    deux saisons entières, zéro doublon ; **aucune migration** (`VERSION` reste à 15 : `prepaFaite`
    manquant vaut « pas encore faite », et elle s'ouvrira au premier été).
  - **Un résidu connu, revu une fois sur deux passages** : une ligne de notes à « 1 min » pour un
    entrant sorti la minute de son entrée. C'est le cas d'un match sur cinq mille déjà noté le
    02/10 (`planChangements()` ne garantit pas deux minutes entre l'entrée et la sortie d'un même
    joueur) ; rien ici ne touche au moteur de match.

- **TON CLUB GARDE LA PLACE LIBRE, IL NE REÇOIT PAS UN GAMIN QU'IL N'A PAS CHOISI** (le
  propriétaire, 05/10/2026 : « pourquoi à l'intersaison on me rajoute des joueurs super nuls ? »).
  **Mesuré avant, 139 arrivées sur 149 saisons** : le centre t'envoyait **0,93 joueur par été** à un
  niveau médian de **42 quand ton club vaut 54** — douze points sous la force du club, huit sous le
  onzième de ton effectif, et **le plus faible du groupe dans 43 % des cas**. Il avait raison, et
  deux choses étaient fausses à la fois.
  1. **Le gamin était trop mauvais** : `(vise) − rnd(4, 14)`. Un club qui perd un homme fait monter
     son meilleur espoir, pas son quinzième : `rnd(3, 10)`.
  2. **Et surtout, ton club ne devrait pas être comblé du tout.** Tu viens de toucher l'indemnité du
     départ (lot du 04/10) : c'est à toi de la dépenser. `combleLeTrou()` laisse donc la place libre
     dans ton groupe — l'écran la nomme (« Une place est restée libre dans ton groupe — à toi de la
     remplir, avec l'argent des départs »), `cManque()` autorise déjà le recrutement puisque
     l'effectif n'est plus au complet, et si tu n'en fais rien le centre la comble au tour suivant.
     C'est une décision avec un coût, pas une punition.
  - **Le plancher est ce qui empêche le groupe de fondre** (`PLANCHER_GROUPE` = 20) : sans lui, un
    coach qui ne recrute jamais perdrait deux joueurs par été, indéfiniment. Mesuré sur le pire cas —
    un coach qui ferme la fenêtre sans rien faire, 20 saisons : taille du groupe **min 21, médiane 21,
    maximum 22, jamais sous 20**.
  - **Uniquement en mode entraîneur·euse** : un joueur·euse ne compose pas son effectif, et un trou
    laissé là affaiblirait son équipe sans qu'il puisse rien y faire. `combleLeTrou()` rend `true`
    tout de suite hors mode coach.
  - **Mesuré après** : **0,93 → 0,43 gamin par été** (il n'arrive plus que sous le plancher), niveau
    médian **42 → 44**, écart au onzième **−8 → −7**, et il est le plus faible du groupe **43 % →
    34 %**. Et la sonde ne recrute jamais : un coach qui utilise l'argent du départ n'en verra
    pratiquement plus.
  - **Vérifié** : 6 carrières entières d'entraîneur·euse (152 saisons) et **14 de joueur·euse** avec
    tous les écrans, zéro erreur ; les sept invariants du tableau des notes à zéro écart ; migration
    sur de vraies sauvegardes déployées des deux modes, deux saisons entières, zéro doublon ;
    **aucune migration** (`VERSION` reste à 15).

- **LA TABLE DU MERCATO SE COMPOSE, ET LE DOSSIER DE LA DIRECTION ARRIVE VRAIMENT** (le
  propriétaire, 05/10/2026, trois reproches sur le mercato du coach : « pendant la saison, il y a
  la direction qui me propose des joueurs, je les accepte, mais je les vois jamais arriver » ;
  « il faut un peu de tout dans les prix, un peu de tout dans les postes, des joueurs libres, des
  joueurs du centre, des joueurs de mes concurrents, des joueurs d'autres pays — parfois je me
  retrouvais avec 10 dossiers de gardiens » ; « la relation que j'ai avec la direction doit jouer
  dans les propositions de joueurs qu'on me fait, et je pensais que c'est à ça que servait le
  bureau »). Les trois étaient dans le code à la lettre, et chacun a été mesuré avant d'y toucher.
  1. **L'ARRÊT DU DIRECTEUR SPORTIF NE PRODUISAIT AUCUN JOUEUR.** « Lui dire oui, et porter le
     dossier » rendait `axes:{reseau:1}` et `liens:{direction:6, president:-3}` — **et rien
     d'autre**. Le texte promettait « un joueur à ton poste faible, cher, disponible en janvier »
     et personne ne venait, jamais. Mesuré : 30 acceptations sur 6 carrières, **0 arrivée**.
     Désormais le candidat est tiré **avant le clic** (nouveau crochet `cible()` sur une famille
     d'arrêt, rangé en objet simple dans `S.arret.cible`), donc le texte le **nomme** — sans ça on
     ne pourrait pas le reconnaître en arrivant — et la porte `dossier` de `cAppliquer()` le range
     dans `S.dossierDS`. `cCibles()` le pose sur la table de la fenêtre suivante, **en première
     position** et quoi que dise le tri : « faisable d'abord » est une règle de feuilletage, et
     celui-là n'est pas à découvrir, c'est un rendez-vous (mesuré sans l'exception : il tombait
     neuvième sur neuf). `cFermerMercato()` le consomme — il ne revient pas une deuxième fenêtre.
     Mesuré après : **30 acceptés, 30 arrivés, 0 manquant.**
     **ET MON PREMIER DOSSIER ÉTAIT INTENABLE, ce qui refabriquait le défaut un étage plus haut.**
     Son niveau était tiré à `cMonOnze + 4 à 11` et son prix en découlait ; or `cValeur()` est
     convexe. Mesuré sur 150 dossiers : **prix médian 17 fois le budget, 0 % payable, 93 % hors de
     portée quoi qu'on fasse**. Il est donc construit **à l'envers** — on part du prix que
     l'enveloppe de l'été peut tenir et on cherche le niveau qui vaut ce prix — avec un plancher à
     `cMonOnze + 1` (il doit améliorer la ligne, c'est tout l'objet du dossier), et c'est ce
     plancher qui domine le prix le plus souvent. Mesuré après : prix médian **1,2 fois le
     budget**, l'argent suffit dans **35 %** des cas, une vente nommée le débloque dans les
     **65 %** restants, **0 % hors de portée**. Témoin mesuré en même temps : les dossiers de club
     ordinaires sont payables à **100 %**, donc celui-là est bien la seule vraie dépense de la
     table — ce que « cher » veut dire.
  2. **DIX DOSSIERS DE GARDIENS : c'était arithmétique.** Le poste des familles qui ne viennent pas
     d'un club était `pick(Object.keys(EFFECTIF))`, un tirage **uniforme sur quatre postes**, alors
     qu'un groupe compte trois gardiens sur vingt-deux et que le onze n'en aligne qu'un. Et le
     reste de la table était trié au seul mérite, sans aucune contrainte de composition. Mesuré sur
     60 fenêtres : **G 20 % de la table**, **jusqu'à 7 dossiers du même poste** dans une pile de
     dix, **25 % des piles à cinq ou plus d'un seul poste** et **35 % qui ne couvraient même pas
     les quatre postes**.
     Les postes sont désormais pondérés par ce que le onze **aligne** (`cPoidsPoste()` : G1 · D4 ·
     M4 · A2), doublé par le trou que tu as à ce poste — on te propose d'abord là où ça manque. Et
     la table se **compose** (`cComposerDeck()`) au lieu d'être triée : le dossier promis, puis un
     de chaque poste, puis un de chaque famille, puis un de chaque bande de prix, puis le reste au
     mérite sous un plafond par poste.
     | | avant | après |
     |---|---|---|
     | postes | G 20 % · D 26 % · M 31 % · A 23 % | G 17 % · D 28 % · M 30 % · A 26 % |
     | même poste, au pire | **7** | **3** |
     | piles à 5+ d'un seul poste | 25 % | **0 %** |
     | piles couvrant moins de 4 postes | 35 % | **0 %** |
     | 90ᵉ centile des prix | 0,99 | 0,79 (max 9,3) |
     **Deux défauts dans ma propre composition, les deux trouvés à la mesure** : le plafond par
     poste ne s'appliquait qu'au remplissage final, donc les garanties de famille et de bande de
     prix pouvaient prendre quatre fois le même poste avant lui (six dossiers d'un poste dans une
     pile de dix) ; et les familles passaient **avant** les postes, si bien qu'une pile d'hiver à
     six dossiers n'avait plus de place pour couvrir les quatre postes.
  3. **LE BUREAU SERT ENFIN À CE QU'IL ANNONÇAIT.** Sa lecture était la bonne et le code ne la
     tenait pas : `reseau` n'avait **qu'une** lecture mécanique — `cCote()`, qui t'appelle en juin —
     alors que son propre commentaire lui promettait deux choses (« ce que la direction te laisse
     faire, et qui t'appelle en juin ») et que la première n'existait nulle part. La semaine
     « bureau » construisait donc un axe dont la moitié de la promesse était morte.
     `cRelais()` (−1 à +1 : le réseau pour six dixièmes, la direction pour quatre) décide de deux
     choses — **combien de dossiers arrivent** (`cNbDossiers()`) et **jusqu'où un club plus fort
     que le tien lâche un titulaire** (le seuil passe de `+1` fixe à `+1 + relais × 3,5`). C'est
     une deuxième lecture mécanique pour `reseau` et une troisième pour `direction`.
     **Le dénominateur a dû être resserré.** Première version à /50 : mesuré sur cinq carrières par
     ligne, « bureau chaque semaine » donnait **9,50 dossiers contre 8,64** — un dossier, c'est-à-dire
     rien de sensible, parce que `reseau` est borné par son plafond (58-84) et que `direction` vit
     autour de 50. À /28, et mesuré **à jauges forcées, tout le reste égal** (120 tirages par ligne,
     même budget) :
     | réseau + direction | dossiers | le meilleur, au-dessus de ton onze | dossiers chers |
     |---|---|---|---|
     | 38 / 32 (relais −0,51) | **7** | +9,8 ± 0,20 | 1,1 |
     | 50 / 50 (relais 0) | 9 | +10,7 ± 0,27 | 1,6 |
     | 80 / 72 (relais +0,96) | **12** | **+11,3 ± 0,27** | 2,0 |
     **Et ça se dit**, sinon ça n'existe pas : une ligne dans la fiche du mercato (« Ce que ton
     réseau a sorti · 11 dossiers — *ton carnet et la direction t'ouvrent des portes* »),
     `cPourquoi('direction')` qui nomme les dossiers, et les quatre phrases de l'axe `reseau`
     réécrites pour dire les deux choses qu'il fait.
     **Un A/B par politique de semaine ne peut pas isoler cet effet**, et je l'ai essayé avant de
     comprendre pourquoi : « toujours le bureau » change tout le football (0,13 titre par carrière
     contre 1,38), donc le club, donc `cMonOnze`, donc l'étalon auquel on mesure un dossier — le
     meilleur dossier y paraissait *meilleur* sans bureau. Seule la mesure à jauges forcées dit
     quelque chose. Et l'arbitrage va dans le bon sens : le bureau construit ton marché, pas ton
     samedi.
  - **Deux bugs trouvés à l'écran avant de livrer** : `nomsPris()` rend un **Set**, pas un tableau
    (`pris.includes` → `pris.has`, sans quoi l'ouverture du mercato plantait dès qu'un dossier était
    promis) ; et la sous-ligne du réseau se collait au chiffre (`display:block`, le même défaut que
    les deux phrases de `.lack` du 04/10).
  - **Deux sondes mises à jour, parce qu'elles étaient antérieures à l'écran de préparation** livré
    la veille : `cvie2.js` et `cmig.js` calaient sur `cprepa` et rendaient donc des carrières d'une
    saison avec des colonnes vides (0 titre, force de club 0). Une sonde qui s'arrête en silence est
    pire qu'une sonde absente — la leçon du 30/09, reprise une troisième fois.
  - **Vérifié** : les sept invariants du tableau des notes à zéro écart sur 850 matchs, **31 faits
    sur 31**, score = film **0 écart** sur 5 053 faits ; `tests/simulate.js` → `ERRORS: none` ;
    **aucune migration** (`VERSION` reste à 15 : une sauvegarde v15 n'a pas de `dossierDS`, ce qui
    vaut « rien de promis », et une sauvegarde arrêtée sur cet arrêt-là n'a pas de `cible` — on en
    fabrique une, ce qui est cohérent puisque son texte ne nommait personne).
  - **Ce qui reste à décider, et c'est à lui** : le dossier du directeur sportif ne vient
    **qu'une fois à la fois** (`!S.dossierDS` dans sa condition) et il est consommé par la fenêtre
    suivante. Si la direction doit pouvoir en porter deux dans une saison, le levier est là. Et le
    seuil `relais × 3,5` sur ce qu'un club plus fort lâche n'a pas été mesuré sur une carrière
    entière en isolation : un coach au réseau maximal peut prendre un titulaire à un club quatre
    points au-dessus du sien, ce qui est voulu, mais son effet cumulé sur vingt saisons reste à
    mesurer si le championnat lui paraît trop facile à rattraper.

- **LE CLASSEMENT NE PEUT PLUS MENTIR, ET L'ARGENT A L'ÉCHELLE DE SON ÉPOQUE** (le propriétaire,
  05/10/2026, quatre points en jouant le haut du championnat anglais aujourd'hui). Les quatre
  étaient justes ; deux étaient des défauts, un était une mesure à refaire, un était une demande.
  1. **GAGNER ET DESCENDRE : UN DÉFAUT D'ORDRE, ET IL N'ÉTAIT QUE CÔTÉ COACH** (« des fois je suis
     à une position du classement, je gagne un match, et je descends… j'ai l'impression que le
     classement évolue d'une manière incompréhensible »). `autresMatchs()` était appelé dans
     `cApresMatch()`, c'est-à-dire **après** que tu as lu l'écran de résultat : le classement de cet
     écran comptait donc ton match et **aucun des huit autres**. Mesuré sur 329 matchs : **un match
     d'écart entre les clubs à 100 % des journées**. Tu te voyais deuxième sur une journée
     incomplète, puis la semaine suivante affichait la vraie journée — d'où « j'ai gagné et je suis
     descendu ». Le mode joueur·euse le fait correctement depuis toujours, **dans `finirMatch()`** :
     c'était une asymétrie, pas un choix. Déplacé dans `cFinirMatch()`, juste après le classement.
     Mesuré après : **écart max 0, 0 % des journées**, et **zéro victoire suivie d'une descente** sur
     614 matchs (le tri reste points, puis différence de buts, puis buts marqués — un soir où un
     rival à égalité gagne 5-0 quand tu gagnes 1-0 peut encore te passer, et c'est du football).
  2. **L'ARGENT ÉTAIT CINQ FOIS TROP PETIT AU SOMMET DE L'ÉPOQUE MODERNE** (« les montants de
     transfert se comptent en millions d'euros, mais genre 1 million, 2 millions — ça ressemble pas
     du tout aux montants des clubs qui jouent à ce niveau-là »). Mesuré, Manchester City en 2024 :
     meilleur joueur **21,8 M€**, budget de transfert **24,6 M€**, plafond salarial **99,6 M€**.
     Le levier est **chirurgical** : `moneyScale` n'est lu **que par `money()`** — c'est un facteur
     d'affichage pur, donc le multiplier **par quatre** change tous les montants lus et **aucune
     mécanique** (pas un plafond, pas un budget, pas une valeur, pas un arbitrage). Il est appliqué
     aux **sept** époques pour que les rapports entre elles ne bougent pas d'un pouce : seul le
     niveau absolu monte. Mesuré après, même club : **meilleur joueur 55,2 M€, budget 157,7 M€,
     plafond 629 M€**, et des dossiers à 145 et 162 M€ sur la table.
     **Une erreur de mesure à ne pas refaire** : ma première lecture annonçait un budget de **48 k€**
     pour Manchester City. C'était la sonde — elle changeait `S.club` sans rappeler
     `cPoserPlafond()`, donc le plafond restait celui du club de départ. Le jeu, lui, le repose à
     chaque `cDemarrerSaison()`, y compris juste après une signature.
  3. **LA PILE N'A JAMAIS FAIT 20 OU 30 DOSSIERS** (« j'ai lu quelque part 20 ou 30 dossiers lors du
     mercato, c'est beaucoup — entre 7 et 15 c'est suffisant »). Mesuré sur la version livrée le matin
     même : **7 à 12 l'été, 4 à 8 l'hiver**. Les 20 ou 30 qu'il a lus sont le nombre de **candidats**
     que la liste interne rassemble avant la composition, pas la table. Il restait que l'hiver pouvait
     descendre à quatre : les deux fenêtres tiennent maintenant dans sa fourchette — **7 à 13 l'été,
     5 à 9 l'hiver**.
  4. **L'EFFECTIF SE TRIE** (« des fois j'ai besoin de trier par poste, des fois par note, des fois
     par valeur marchande ; c'est cool si on peut appuyer sur la colonne et ça permet de la trier
     dans un sens ou dans l'autre »). Les tuiles n'ont pas de colonnes à cliquer, donc ce sont des
     pastilles : **par ligne · note · buts · minutes · âge · valeur**, et une deuxième pression
     renverse le sens. `par ligne` garde les quatre blocs (c'est la lecture de football) ; les cinq
     autres **aplatissent en une seule liste** — comparer des valeurs marchandes bloc par bloc ne
     veut rien dire — et la tuile porte alors son poste, sinon on ne sait plus qui est qui parmi
     vingt-deux. La **valeur marchande** entre dans la tuile et n'existe **qu'en mode
     entraîneur·euse** : un joueur·euse ne vend personne, l'afficher serait un chiffre sans
     conséquence. L'état du tri vit **hors de la sauvegarde** (comme `dashOpen` en 1.0) : c'est une
     façon de regarder, pas une donnée de carrière. Vérifié : les six tris donnent six ordres
     différents, et le renversement marche.
  - **Vérifié** : `tests/simulate.js` → `ERRORS: none` (la 1.0 partage `eras.js`, donc le lot
    l'affecte) ; carrières d'entraîneur·euse et de joueur·euse avec tous les écrans, zéro erreur,
    zéro `undefined` / `NaN` / `[object Object]` ; le classement du coach à **écart 0** ;
    **aucune migration** (`VERSION` reste à 15 : `moneyScale` est un facteur d'affichage, et l'état
    du tri n'est pas sauvegardé).
  5. **UN CLUB QUI N'EXISTE PLUS, ET UN PLANTAGE** (trouvé en mesurant, pas demandé — et
     **antérieur à ce lot**). Hors de France il n'y a pas de division inférieure : les trois
     derniers **quittent l'élite** et `renouvelerElite()` les retire de `S.ligue.equipes` en posant
     `S.clubDescendu`. Le mode joueur·euse le lit depuis le 02/10 (offre garantie, `S.libre` forcé) ;
     le mode entraîneur·euse ne le lisait **nulle part**. Un coach pouvait donc « rester » dans un
     club absent du championnat, et `cFinirMatch()` plantait à la première journée sur
     `c[S.club.nom].j++` — le classement n'a pas de ligne pour un club qui n'y est plus. Trouvé par
     la sonde de carrières une fois qu'elle a su passer l'écran de préparation (avant, elle
     s'arrêtait à la première saison et ne pouvait pas l'atteindre). Désormais `clubDescendu` force
     `libre`, donc l'offre est garantie, rester est impossible, et si personne n'appelle le parcours
     s'arrête proprement (`cFinCarriere`) au lieu de planter. Mesuré après : **10 carrières,
     250 saisons, zéro erreur**, et 8 213 semaines sans un club absent du classement.
  6. **UNE SEULE PROPOSITION DE CLUB PENDANT TROIS OU QUATRE SAISONS** (le propriétaire,
     05/10/2026). C'était arithmétique : sous contrat, le nombre d'offres valait
     `1 + Bernoulli(0,45)`, donc **une seule offre 55 % des étés** et quatre étés de suite comme ça
     **9 % du temps** — et rien là-dedans ne dépendait de ce qu'il construit. `cAppel()` branche les
     deux jauges qui le disent déjà en mots : **la presse**, dont `cPourquoi('presse')` promettait
     « c'est elle qui fait qu'un autre club pense à toi » sans **aucune** lecture mécanique (c'est sa
     première), et **le réseau**, qui ne servait qu'à la cote. Mesuré à jauges forcées, sous contrat
     et sans l'arrêt qui donne un bonus — son cas exact, 400 tirages par ligne :
     | | une seule offre | quatre étés de suite |
     |---|---|---|
     | avant (tirage pur) | **55 %** | 9,2 % |
     | personne ne parle de toi (presse 34, réseau 44) | 62 à 64 % | 14 à 17 % |
     | ordinaire (50 / 55) | **34 à 42 %** | 1,4 à 3,0 % |
     | on parle de toi (72 / 78) | **10 à 15 %** | 0,0 % |
     (deux passages de 400 tirages par ligne : l'écart entre les deux est le bruit
     d'échantillonnage, deux erreurs-types sur une proportion de 38 %.)
     Le cas le plus dur existe encore, et c'est voulu : il est maintenant la **conséquence** d'une
     jauge négligée, pas un tirage. La phrase de la presse le dit (« Personne ne parle de toi
     ailleurs — et en juin, le téléphone sonne une fois »).
  - **Ce qui reste à décider, et c'est à lui** : (a) l'Angleterre paie **1,5 fois** la France depuis
    2004 (`PAYS.EN.sal`), là où la réalité est plutôt deux à trois fois — ce facteur-là est
    **mécanique** (il entre dans les salaires, donc dans les plafonds, les budgets et les valeurs),
    donc le monter change l'équilibre entre championnats et se mesure avant ; (b) le salaire du coach
    reste bas par rapport au reste (`cSalaireDe` a sa propre courbe, calibrée le 01/10 avant ce
    changement d'échelle) : un grand d'Angleterre paierait son entraîneur une dizaine de millions, à
    comparer aux 629 M€ de masse salariale de son effectif.

- **LE TRI ÉTAIT AU MAUVAIS ENDROIT** (le propriétaire, 05/10/2026 : « tu as fait les boutons de
  tri du mercato ? »). Non — et sa question était la bonne. Sa demande de la veille disait
  « **au niveau du mercato** j'aimerais bien pouvoir trier l'effectif… c'est cool si on peut
  appuyer sur **la colonne** et ça permet de la trier dans un sens ou dans l'autre », et j'avais
  livré des **pastilles** sur l'effectif de **l'écran de la semaine**. Les deux moitiés de sa
  phrase étaient fausses : pas le bon écran, et pas la bonne forme.
  - **L'écran du mercato a un vrai tableau** (`cVendreHTML`, le seul `table.sq` du jeu) avec de
    vraies colonnes, et c'est l'écran où l'on choisit qui vendre — donc c'est là qu'il le
    demandait, et ce sont **les en-têtes qu'on appuie**. Les six colonnes trient : **poste ·
    joueur · âge · moyenne · salaire · valeur marchande**, une deuxième pression renverse le
    sens, et l'en-tête actif porte sa flèche en or.
  - **Le poste se trie sur l'ordre du terrain** (`ORDRE_POSTE`, gardien d'abord) et non sur la
    lettre, sinon on lirait A · D · G · M.
  - **Le tri lit exactement les nombres affichés** : la ligne est fabriquée une fois, salaire et
    valeur compris, et la valeur est celle d'une **vente** (×.9) — celle que `cVendre()` créditera.
  - **Les pastilles de l'effectif restent** : elles répondent à la même demande sur l'écran de la
    semaine, où il n'y a pas de colonnes mais des tuiles. Deux écrans, deux formes, deux états
    (`triEff` et `triVendre`), tous deux **hors de la sauvegarde** : c'est une façon de regarder,
    pas une donnée de carrière.
  - **Deux défauts vus à l'écran avant de livrer, et un troisième qui était antérieur** : la
    flèche tombait **sous** son libellé (« MOY. » puis « ↓ » à la ligne) ; les montants cassaient
    en « 42,7 / M€ », ce qui **doublait la hauteur** de chaque rangée sur un téléphone — à
    vingt-deux joueurs, ça compte ; et **`th.r` n'existait pas**, donc les titres des trois
    colonnes de nombres étaient alignés à gauche de leurs nombres depuis toujours. `white-space:
    nowrap` sur les en-têtes et les montants, et `table.sq th.r{text-align:right}`.
  - **Mesuré** : 22 lignes, **six ordres distincts sur six tris**, l'en-tête actif porte sa
    flèche, zéro `undefined` / `NaN` / `[object Object]` sur les douze rendus (six tris × deux
    sens). Le « renverse » n'est exact que pour **Joueur** : partout ailleurs il y a des ex æquo
    (quatre joueurs à 33 ans, deux à 43,1 M€) et un tri stable garde leur ordre relatif dans les
    deux sens — ce n'est pas un défaut, c'est ce qu'un tri stable fait.
  - **La portée est d'un seul écran** : `table.sq` n'existe qu'ici, et les quatre noms
    (`ORDRE_POSTE`, `triVendre`, `TRIS_VENDRE`, `cTrierVendre`) ne vivent que dans
    `ecransCoach.js`. Le mode joueur·euse n'est pas touché.
  - **Deux sondes à moi qui mentaient, et c'est la troisième fois que cette leçon revient.**
    (a) La première comptait **44 lignes pour 22 joueurs** : son extracteur attrapait la
    colonne du nom **et** celle de l'âge, donc le « renverse » qu'elle calculait ne voulait
    rien dire. (b) La seconde annonçait « la fenêtre du rapport reste ouverte » sur les six
    tris : elle cherchait `.rap`, qui est le **bouton ⚠ du bandeau**, toujours présent — la
    vraie fenêtre est `#modalRap`. **Une sonde qui devine un sélecteur au lieu de le lire
    dans le code invente son propre résultat** ; les deux fois, c'est en regardant le chiffre
    qui clochait (44, et un défaut sur six lignes sur six) que la sonde s'est trahie.
    Re-mesuré avec les bons sélecteurs : le rapport ⚠ s'ouvre sur **les six tris**, décrit
    bien le mercato (2 616 caractères d'aperçu), zéro `undefined`, aucune fenêtre qui reste,
    `RAP` vidé, et l'écran reste `cmercato`.
  - **Vérifié** : syntaxe des quatre fichiers ; le tableau rendu à **430 px** (429 px dans une
    fenêtre de 360, donc le bouton Vendre se rejoint par le défilement du `.scrollx`, comme
    avant — **la page**, elle, ne déborde pas) ; **aucune migration** (`VERSION` reste à 15 :
    `triVendre` n'est pas sauvegardé). **Aucun chiffre du moteur n'a bougé** — c'est un lot
    d'écran.

- **LE MERCREDI DU COACH ÉTAIT ÉCRIT POUR UN JOUEUR** (le propriétaire, 05/10/2026 : « j'ai les
  mêmes infos que quand je suis joueur, en mode entraîneur, pour les coupes et l'Europe »).
  L'écran de résultat du coach appelait **`annexeHTML()`, la fonction du joueur·euse** — et comme
  `cJouerAnnexe()` ne pose ni `minutes` ni `statut` (un coach ne joue pas), elle tombait toujours
  sur sa dernière branche. **Mesuré : 192 matchs de mercredi sur 192, la même phrase — « Tu
  n'étais pas du voyage »**, c'est-à-dire la voix du joueur·euse *et* une phrase fausse, puisqu'un
  entraîneur y était forcément.
  - **La fuite était unique, et c'est la mesure qui l'a bornée.** Sonde sur **2 500 écrans de
    coach** (les onze écrans du mode, une carrière entière) cherchant tout ce qui ne peut se dire
    que du terrain — tes minutes, ta note, le banc, la sélection, « tu entres », « tu sors »,
    « perdu le fil » : **une seule occurrence, celle-là**. `filmHTML()` est partagé et contient
    cinq « tu », mais tous derrière des drapeaux `moi` qui n'existent pas en mode coach ;
    `selecHTML()` n'est jamais appelé. Vérifié, pas supposé.
  - **Ce qu'un coach lit d'un mercredi, c'est ce que ça coûte à samedi.** `cAnnexeHTML()` garde le
    tour et le score (ils sont justes) et remplace le temps de jeu par les deux choses que le
    moteur calcule déjà à ce moment-là et jetait : **la rotation** (`m.cadres`, combien de ton onze
    le plus fort a joué) et **les jambes qui restent** (`m.fr`, la fraîcheur du groupe juste après
    le coût de `C_MERCREDI_FR`). C'est l'arbitrage du mercredi, et il n'était écrit nulle part.
  - **La photo est prise au moment où le coût tombe**, pas à l'affichage : l'écran de résultat se
    lit après le samedi, donc `S.grp.fr` a déjà rebougé — sans `m.fr`, le coach lirait les jambes
    d'après-match et non le prix de son mercredi.
  - **MES PREMIÈRES BANDES ÉTAIENT ÉCRITES À L'ESTIME, ET DEUX SUR QUATRE NE SERAIENT JAMAIS
    SORTIES.** Mesuré sur **371 mercredis**, trois politiques de semaine : `cadres` vit entre **5
    et 10** (médiane 8 : 5 % 2 · 6 % 9 · 7 % 13 · 8 % 36 · 9 % 30 · 10 % 9) et la fraîcheur
    d'après-mercredi entre **0 et 93** (médiane 36), pas de 30 à 100. Mes seuils (9 / 6 / 3 et
    80 / 64 / 48 / 30) laissaient donc deux phrases muettes — et une bande qui ne sort jamais est
    de la décoration, ce que la règle du projet interdit. Reposées sur les quantiles mesurés.
    **Mesuré après, 290 mercredis : les neuf bandes sortent** — rotation 35 / 31 / 21 / 13 %,
    jambes 35 / 25 / 21 / 13 / 6 %, zéro rendu douteux.
  - **Et la mesure a trouvé autre chose, qui n'est pas de ce lot** : `ROTATION_COUPE` = 7 contre
    `ROTATION` = 3,5 est censé faire tourner davantage en coupe, et **ça ne déplace la rotation que
    d'un joueur** — médiane 8 cadres dans les deux compétitions, la coupe n'ayant qu'une queue
    basse un peu plus épaisse (7 cadres : 18 % en coupe contre 7 % en Europe). Le tirage est un
    bruit ajouté au choix du onze, donc doubler sa largeur ne réordonne qu'un ou deux hommes sur
    vingt-deux. À lui de dire si la coupe doit vraiment être le tour des remplaçants ; le levier
    est `ROTATION_COUPE`, et il se mesure avant d'y toucher.
  - **Deux sondes à moi tombées en panne, encore.** (a) J'ai écrit un `cApresVire()` qui n'existe
    pas — la vraie fonction est `cApresVirage()` ; (b) j'ai géré un écran `cete` qui **n'existe
    pas en mode coach** (l'été du coach, c'est `cvie` puis `cprepa`), et la boucle non bornée qui
    en résultait a fait tomber le navigateur deux fois. Les noms viennent maintenant de la sonde
    coach qui marche, et la boucle casse si un écran se répète quatre cents fois.
  - **Vérifié** : la sonde de voix rejouée après coup — **aucune voix de joueur·euse sur les 2 500
    écrans** ; les neuf bandes mesurées non muettes ; `annexeHTML()` **n'est pas touchée**, donc le
    mode joueur·euse est inchangé ; **aucune migration** (`VERSION` reste à 15 : une sauvegarde
    sans `fr` ni `cadres` retombe sur les jambes du moment et se tait sur la rotation, plutôt que
    d'inventer un chiffre).

- **ON NE SAVAIT PAS SI ON AVAIT GAGNÉ** (le propriétaire, 05/10/2026 : « en coupe et en Europe
  on ne sait jamais vraiment si on a gagné — un petit défaite ou victoire et/ou qualification
  ne ferait pas de mal »). Il avait raison deux fois, et la deuxième est la plus grosse :
  l'en-tête du mercredi n'écrivait que `en quarts · 1–1 contre Torino`, donc **le résultat
  n'était porté que par la couleur du bloc** (aucun mot, et un nul de phase de groupes ne se
  lisait pas du tout) ; et **la qualification n'était écrite nulle part à l'écran** alors que
  `suiteAnnexe()` la calcule depuis toujours — elle n'allait que dans le journal, c'est-à-dire
  pas là où on lit son match.
  - **Le mot vient du score** (`motScore()` : Victoire · Match nul · Défaite), et il peut
    légitimement ne pas coller à `m.res` : un 1-1 perdu aux tirs au but reste un match nul, et
    c'est la phrase suivante qui dit qu'on est sortis. Mesuré sur 353 mercredis : les deux
    s'accordent 334 fois, et les 19 désaccords sont **tous** des séances de tirs au but.
  - **La qualification est retenue sur `m.suite` au moment où elle se décide**, dans
    `suiteAnnexe()`, et non recalculée à l'affichage : l'écran de résultat se lit après samedi,
    donc `S.coupe` et `S.euro` ont déjà pu bouger — la même leçon que `m.fr` côté coach
    (05/10/2026). Un seul endroit, donc **les deux modes disent exactement la même chose** :
    `enTeteAnnexe()` et `suiteAnnexeHTML()` sont partagés par `annexeHTML()` et `cAnnexeHTML()`.
  - **Trois formulations que la mesure a corrigées, toutes vues dans la sortie de la sonde** :
    (1) « Éliminés **en finale** » ne se dit pas — on y perd, on n'en sort pas : c'est
    **« Battus en finale »** ; (2) « Éliminés en phase de groupes avec **1 points** » — le
    singulier manquait ; (3) « 10 points en 4 journées — **il en faut huit pour passer** »,
    c'est-à-dire promettre un seuil déjà franchi : les points ne redescendent pas, donc à huit
    avant la dernière journée c'est fait, et la phrase le dit (« les huit sont là, les quarts
    sont joués »).
  - **Mesuré, 734 mercredis sur 8 carrières entières (4 par mode)** : **46 branches distinctes
    tirées** (les cinq tours de coupe gagnés et perdus, la finale gagnée et perdue, les six
    journées de groupe, la décision du groupe dans les deux sens, les trois tours à élimination
    directe d'Europe, et chacune en version quatre-vingt-dix minutes, prolongation et tirs au
    but), **zéro mercredi sans suite**, **zéro rendu douteux** (`undefined` / `NaN` /
    `[object` / `null`) sur 734 rendus.
  - **C'est un lot d'affichage, et c'est prouvé, pas affirmé** : à **graine fixe**, la même
    carrière de vingt saisons jouée sur le code déployé et sur celui-ci donne les **mêmes 680
    scores, les mêmes 680 notes, les mêmes 149 mercredis et les mêmes 20 classements** —
    identiques caractère pour caractère.
  - **Vérifié** : les invariants du tableau des notes à zéro écart sur 850 matchs
    (`incohérences de minutes film / notes : 0`, buteurs absents 0, `ERREURS: aucune`) ;
    `tests/simulate.js` → `ERRORS: none` ; le ⚠ ouvert et refermé sur l'écran de résultat des
    deux modes, zéro `undefined`, aucune fenêtre qui reste ; **aucune migration** (`VERSION`
    reste à 15) — vérifié sur une vraie partie de la version déployée **arrêtée pile sur un
    écran de résultat de mercredi** : son `annexe` n'a pas de `suite`, l'écran **se taît** au
    lieu d'inventer une qualification depuis un état qui a bougé, puis **deux saisons entières**
    sont rejouées (joueur·euse comme entraîneur·euse, 22 joueurs, zéro erreur).
  - **Deux sondes à moi remises d'aplomb, et c'est la quatrième fois que cette leçon revient** :
    `v2inv.js` ne connaissait pas l'écran de la **trêve** (livré le 02/10), donc il n'atteignait
    jamais le bilan et plantait sur `S.bilan.note` ; et son invariant « onze ou douze notes »
    est **périmé depuis les dix-huit convoqués** (27/09) — le compte juste est onze titulaires
    plus un entrant par changement, et c'est `v2coher.js` qui le vérifie. Une sonde qui porte un
    invariant d'une version antérieure ne mesure pas le jeu, elle mesure son propre retard.

- **« LE VESTIAIRE » ÉTAIT DEUX CASES, ET L'UNE PARLAIT À UN JOUEUR** (le propriétaire,
  05/10/2026 : « la ligne vestiaire dans l'entraîneur ne donne pas les bonnes infos »).
  Trois défauts dans la même case, chacun mesuré avant d'y toucher.
  1. **Deux cases, même nom, même icône ✊**, à une section d'écart dans la fiche : celle de
    « Ton équipe » lisait `vestiaire()` (la moyenne des trois ententes de ligne), celle de
    « Ton métier » lit `cAxe('groupe')` (ton métier d'homme de vestiaire, ce que la séance
    construit). **Mesuré sur 5 006 semaines : les deux diffèrent de dix points ou plus 85 %
    du temps** (médiane 17, maximum 42) — donc lire l'une en croyant l'autre trompait
    presque toujours, et rien à l'écran ne disait laquelle était laquelle.
  2. **Elle parlait avec `MOTS.vestiaire`, le vocabulaire du joueur·euse** : « On te sert
    volontiers » (13 % des semaines), « Tu comptes ici » (14 %), « Tu es un joueur du
    groupe » (4 %) — **31 % des semaines** un entraîneur lisait une phrase qui n'a de sens
    que pour quelqu'un qui joue. Même famille que la fuite du mercredi du 05/10.
  3. **Elle passait par `bande()`**, les bandes générales de seize points, là où une entente
    a ses huit bandes resserrées et sa direction depuis le 27/09 : mesuré, **4 lectures sur
    6** et la plus fréquente à 45 %.
  - **La case est retirée**, comme elle l'a été côté joueur·euse le 02/10 et pour la même
    raison : c'est au mot près la moyenne de trois nombres **déjà lisibles deux sections plus
    bas**, dans la bonne voix et avec les bonnes bandes. Sa conséquence mécanique n'est pas
    perdue — elle passe dans l'en-tête des trois lignes, là où les trois nombres sont
    (« Leur moyenne est l'entente du vestiaire, et elle entre dans la force de l'équipe »).
  - **ET LA SONDE A TROUVÉ DEUX AUTRES LECTEURS QUE JE N'AVAIS PAS VUS.** (a) `cDire()`
    portait une branche `k === 'vestiaire'` qui renvoyait vers `MOTS.vestiaire` : devenue
    morte avec la case, retirée pour qu'ajouter une clé à `CLIENS_VUS` ne la rouvre pas sans
    qu'on le voie. (b) **`coach.js:818`, le bloc « Ce que ça change » après un match,
    appelait `dire('supporters')`** au lieu de `cDire('supporters')` — donc « Ton nom circule
    un peu » à un entraîneur là où son propre `CMOTS.supporters` dit « On attend de voir ».
    Mesuré après : **zéro fuite sur 3 021 écrans de coach**, et plus aucun lecteur vivant de
    `MOTS.*` dans les deux fichiers du mode.
  - **LA LEÇON DE SONDE, ET C'EST LA CINQUIÈME FOIS** : la sonde de voix du 05/10 avait
    conclu « une seule occurrence » avec des aiguilles **écrites de mémoire** (« tes
    minutes », « ta note », « le banc »). Les aiguilles viennent maintenant de `MOTS`
    lui-même, moins les phrases que `CMOTS` partage légitimement — sans cette soustraction
    elle criait au défaut sur « Le stade t'apprécie » et « Il te fait confiance », qui sont
    dans les deux vocabulaires et justes pour un coach. **Une sonde dont les aiguilles ne
    sont pas lues dans le code mesure ce dont je me souviens, pas ce que le jeu dit.**
  - **UNE CORRECTION À MOI, EN COURS DE MESURE.** J'ai d'abord annoncé que la moyenne des
    lignes **saturait** en mode entraîneur·euse (médiane 98, 90ᵉ centile 99) et accusé
    l'absence de rappel vers 50. **Les deux étaient faux** : le rappel existe (`cApresMatch`,
    identique au joueur·euse), et les 98 venaient de **ma politique de sonde**, qui prenait la
    séance vestiaire une semaine sur quatre. Mesuré proprement : médiane **97 avec cette
    séance, 77 sans, 60 en ne faisant que du repos** — et **77 en mode joueur·euse**, soit
    exactement la même jauge des deux côtés. Il n'y avait rien à corriger dans le moteur.
  - **Vérifié** : la fiche rendue sur 901 semaines, **zéro case en double, zéro fuite de
    voix, zéro rendu douteux**, les trois lignes toujours présentes 3 sur 3 ; les invariants
    du tableau des notes à zéro écart sur 850 matchs ; **à graine fixe, les mêmes 680 scores,
    680 notes, 149 mercredis et 20 classements** qu'avant — lot d'affichage, aucun chiffre du
    moteur ne bouge ; `tests/simulate.js` → `ERRORS: none` ; migration sur une vraie partie
    d'entraîneur·euse de la version déployée (deux saisons entières, 22 joueurs, zéro
    doublon) ; **aucune migration** (`VERSION` reste à 15 : aucun champ de sauvegarde ne
    change).

- **LE RAPPORT N'EMPORTAIT PAS LA CARRIÈRE** (le propriétaire, 13/10/2026, en apprenant que le ⚠
  ne copie que les dix dernières lignes du journal : « c'est possible de changer ça ? »). La
  sauvegarde — la seule chose qui porte le journal entier et qui permet de rejouer une scène —
  était derrière un **deuxième** bouton, lui-même replié dans « Ce qui part avec ». Donc le geste
  naturel (écrire une phrase, appuyer sur le bouton) laissait la carrière sur son téléphone, et
  c'est exactement le reproche qu'il avait déjà fait le 01/10 à la version d'avant (« c'est pas
  pratique de devoir copier le texte »). Trois changements.
  1. **La sauvegarde part par le bouton principal** (`rapportComplet()`), qui dit son poids :
     « Copier (avec la sauvegarde, 80 Ko) ». Le rapport **sans** elle devient l'option repliée —
     utile pour un défaut purement visuel, où 80 Ko sont du bruit.
  2. **Le presse-papiers passe devant le partage.** Un partage de quatre-vingts kilo-octets peut
     être tronqué par la cible **sans le dire**, alors que le presse-papiers les tient ou refuse
     net. L'ordre des trois chemins devient : presse-papiers → partage → texte sélectionné à
     l'écran (ce dernier affiche alors la sauvegarde, 64 Ko mesurés).
  3. **Le journal lisible passe de dix à trente lignes**, et l'en-tête dit sur combien
     (« LES 30 DERNIÈRES LIGNES SUR 249 ») en renvoyant à la sauvegarde pour le reste : trente
     lignes couvrent la saison en cours, qui est presque toujours là où est le problème.
  - **Mesuré**, deux modes, deux saisons jouées : rapport seul 3,2-3,7 Ko, avec la sauvegarde
    78-84 Ko, **sauvegarde relisible comme JSON** (131 à 249 lignes de journal), la phrase en tête,
    zéro `undefined`, aucune fenêtre qui reste. Les **trois chemins forcés un par un** : copié
    63,7 Ko · partagé 63,7 Ko · sélectionné 64 Ko, chacun avec la sauvegarde.
  - **Aucun chiffre du moteur ne peut avoir bougé** : le lot ne touche que `v2/ecrans.js`, et
    seulement les quatre fonctions du rapport (`ouvrirRapport`, `envoyerRapport`, `rapportTexte`,
    plus `rapportComplet` qui remplace `copierSauvegarde`). **Aucune migration** (`VERSION` reste
    à 15).

- **TREIZE SAISONS LUES, SIX DÉFAUTS, « FAIT TOUT »** (le propriétaire, 13/10/2026, après m'avoir
  envoyé le journal entier d'une carrière d'entraîneur·euse — Dunkerque, Levante, Middlesbrough,
  Real Sociedad, Atlético, 7 titres, 2 Europes — puis : « quels sont les points d'amélioration ? »,
  puis « fait tout »). Les six sont sortis de **sa partie**, pas d'une sonde, et c'est la première
  fois : un journal de quinze saisons dit en une lecture ce qu'aucun banc d'essai ne cherchait.
  1. **DEUX DE SES SAISONS AVAIENT ÉTÉ EFFACÉES.** Son bilan annonçait **13 saisons et 3 clubs**
     pour quinze saisons dans cinq clubs : Dunkerque et Levante, les deux où il s'est fait virer,
     n'étaient **nulle part** — ni dans les clubs, ni dans la liste saison par saison. La cause :
     `cApresVirage()` incrémentait un compteur de renvois et sautait droit à l'été, sans jamais
     passer par l'enregistrement de la saison. Les deux seules saisons dures d'une carrière ne
     laissaient donc aucune trace, ce qui est l'inverse exact de la phrase d'ouverture du projet.
     `cNoterSaison(pos, div, vire)` est la porte unique, appelée des deux côtés ; les **trophées ne
     se comptent pas** sur une saison remerciée (on n'était plus là en mai) et le parcours le
     marque (« objectif 13ᵉ · remercié en route »). Mesuré, 10 carrières : **264 saisons jouées
     pour 235 notées et 17 clubs manquants → 263 pour 263, zéro club manquant, 48 saisons
     remerciées sur 48 notées.**
  2. **À PARTIR DE LA TROISIÈME SAISON, PLUS RIEN NE POUVAIT LUI ARRIVER.** Président **100**,
     direction 100, presse 94, supporters 97 — et ses deux renvois tous les deux dans les deux
     premières saisons. La porte est à 28 : onze saisons sans le moindre risque. La cause n'est pas
     le coût d'une défaite mais l'empilement des gains — la fin de saison seule rend +20 à qui finit
     premier avec une coupe, et `clamp` posait le reste à 100 chaque juin. `cGainPresident()` amortit
     **les gains par ce qu'il te donne déjà**.
     **ET SEULEMENT CEUX DE JUIN, et c'est la mesure qui l'a imposé** : ma première version amortissait
     aussi le gain d'une victoire, et un **bon** entraîneur se faisait alors remercier **5,6 fois par
     carrière au lieu de 0,7** — une porte à tambour, c'est-à-dire l'excès inverse. Le point fixe
     d'une saison (1,7 par victoire contre un oubli de 3,5 %) posait déjà la confiance à 67 tout seul :
     les 98 venaient de juin. Mesuré après : président **médiane 57 · 95ᵉ 75 · maximum 90** contre
     58 / 89 / **98** — le plafond n'est plus atteignable, il reste toujours de quoi tomber.
  3. **L'ARGENT DES DÉPARTS FORCÉS FABRIQUAIT LES 10-0.** Son journal annonce **181 puis 201 M€** pour
     deux départs qu'il n'a pas décidés, c'est-à-dire plus que tout le reste de son budget réuni — et
     il en garde **94 %** parce que président et direction sont à 100. La valeur d'un joueur est
     convexe, donc deux départs d'un grand club financent cinq recrues : son Atlético valait **80 quand
     le deuxième du championnat valait 71**, pour 129 buts à 34 et des 10-0. Sa règle du 05/10 (le club
     garde sa part, et combien il t'en laisse dit ce qu'il pense de toi) **ne change pas** ; ce qui
     entre dans l'enveloppe de transfert est **plafonné** à `C_PLAF_VENTE`=1,3 fois ce que le club met
     d'ordinaire, le reste allant aux salaires et à la dette, et l'écran le dit. Mesuré : le plafond ne
     mord que **5 % des fenêtres** — exactement les cas extrêmes, et le sien.
  4. **LA SEMAINE NE CONSTRUISAIT PLUS RIEN.** À cinquante-trois ans, ses quatre axes étaient collés à
     leur plafond (jeu 74,6/78, **réseau 77/77**) et l'acquis récent à zéro : choisir sa séance le lundi
     ne coûtait plus que des jambes. Le plafond d'un **joueur** est son potentiel et ne monte jamais
     (sa règle du 27/09) ; un entraîneur apprend, donc le sien grandit — `C_EXP_PLAFOND`=0,65 par
     saison, borné à 90. Mesuré, fin de carrière : **axes collés au plafond 70 % → 25 %**, plafond
     médian 69 → 87.
  5. **LES OPTIONS NE SE SOUVENAIENT PAS DE LUI.** « Promettre qu'il jouera tout » à l'agent une
     douzaine de fois, « Le lancer samedi » autant, « Protéger les joueurs » autant — et chaque fois
     le même effet. La 1.0 avait `MEETING_FATIGUE` pour exactement ça et le 2.0 ne l'a jamais eu. Un
     compteur **de carrière** (`S.vuOptions` — jamais de saison : c'est le piège du 02/10) et deux
     effets selon ce qu'on répète : un **arrêt** voit ce qu'il rapporte s'user (les coûts restent
     pleins, l'asymétrie du 22/09), une **décision de match** prend moins souvent (−3 points par
     passage, borné à −15) parce qu'ils l'ont déjà entendue. Les deux premiers passages sont pleins,
     le rendement descend aux trois quarts au sixième, et l'option **le dit avant le clic** (« Déjà
     pris 3 fois — ça porte moins »).
     **Le calibrage est venu d'une mesure, pas de l'estime** : à un plancher de la moitié, un
     entraîneur qui prend toujours la même option se faisait remercier **sept fois par carrière**,
     parce que ses gains de confiance étaient divisés par deux quand ses coûts restaient pleins — une
     taxe, pas un arbitrage.
     **Et l'effet mesuré est exactement celui qu'on veut** : un entraîneur qui **varie** ses réponses
     est désormais **plus en sécurité qu'avant** (2,9 → **2,1 renvois** par carrière) et celui qui
     répète toujours la même ne l'est plus (0,7 → 7,1). Répéter n'est plus la stratégie sûre.
  6. **L'OBJECTIF ÉTAIT 1ᵉ ET ATTEINT SIX FOIS DE SUITE.** Un objectif qui ne bouge plus ne demande
     plus rien. Quand on est premier et qu'on l'a tenu, le président ne peut plus demander mieux au
     classement — alors il demande ailleurs, et c'est tout ce qui reste à gagner : **la coupe, ou
     l'Europe** (`S.objectifPlus`). Ça se dit pendant la saison (« Et il veut la coupe. », dans la
     fiche) et ça se juge en juin (−9 de confiance si elle ne vient pas, et le bilan le nomme).
  - **Vérifié** : 20 carrières entières d'entraîneur·euse sur deux politiques, zéro erreur, **zéro
    écran bloqué** ; les onze écrans du mode rendus sur une carrière entière (2 500 rendus), **zéro
    `undefined` / `NaN` / `[object Object]`** ; les six textes nouveaux relus un par un, y compris les
    trois branches de la demande en plus et la marque d'une saison remerciée ; **migration sur de
    vraies sauvegardes de la version déployée** des deux modes, reprises à la 17ᵉ journée, **deux
    saisons entières** jouées, 22 joueurs, zéro doublon ; **aucune migration** (`VERSION` reste à 15 :
    une sauvegarde v15 n'a ni `vuOptions`, ni `objectifPlus`, ni `venduPlaf`, et les trois valent
    « rien » ; les plafonds grandissent à partir de ce qu'ils valent).
  - **Ce qui reste à décider, et c'est à lui** : (a) les 2,1 renvois par carrière d'un entraîneur qui
    varie — c'est la tension qu'il demandait, mais le levier est `C_SEUIL_PORTE` s'il la trouve trop
    dure ; (b) le plafond qui grandit rend l'entraîneur meilleur, donc son club aussi : à politique
    égale les titres passent de 0,80 à 1,30 par carrière sur dix carrières, ce qui est **dans le bruit**
    (l'écart-type sur les titres vaut presque leur moyenne, mesuré le 05/10) — à re-mesurer sur une
    centaine de carrières si le championnat lui paraît trop facile.

- **L'INTERSAISON DU COACH NE SERVAIT À RIEN, ET SES OFFRES NON PLUS** (le propriétaire,
  18/10/2026, deux messages : « dans l'aspect entraîneur, il n'y avait rien du tout. Il n'y avait
  pas de boutique, donc impossible de dépenser les sous que j'avais. Donc la trêve intersaison, ça
  ne servait pas à grand-chose : il n'y avait que les trois options qui revenaient en boucle. Donc
  c'était pas ouf. » puis « et pareil pour les offres de club. Il y a peu d'offres, elles sont pas
  très très intéressantes, donc je sais pas, il y a un truc qui est mal réfléchi »). Les deux
  reproches tiennent par le même bout, et CLAUDE.md le signalait depuis le 02/10 sans le traiter :
  **en mode entraîneur·euse, tout ce qui n'est pas un samedi n'avait aucune conséquence.**
  - **L'ARGENT NE TOUCHAIT RIEN.** Mesuré, douze parcours entiers : le compte finit à **267 M€ de
    médiane** pour **quatre chantiers** à acheter, une fois par an, en juin. Le coach a donc
    maintenant la même boutique que le joueur·euse, dans ses mots, et **chaque ligne branche une
    mécanique qui existait déjà** — c'est la seule règle : quatre **petites choses** qui ne valent
    que la saison (l'avion des déplacements → `cRecup()` ; les images de l'adversaire →
    la réussite des situations de match ; les familles aux déplacements → les trois ententes ;
    un éducateur de plus → le jeune qui monte), cinq pièces de **staff** qui suivent de club en
    club (un recruteur → `cRelais()`, donc la table du mercato ; un préparateur physique →
    récupération et blessures ; un analyste vidéo → les situations de match ; un attaché de presse
    → `cAppel()`, donc le nombre d'offres en juin ; l'agent qui compte → `cCote()`), et les
    chantiers, dont un nouveau : **racheter le club de tes débuts**, neuf ans de salaire, la chose
    la plus chère du jeu.
  - **CE QU'ON GARDE SE PAIE CHAQUE ANNÉE** (`C_ENTRETIEN` = 12 %, le réglage mesuré côté
    joueur·euse le 02/10) : c'est ce qui fait de la boutique un arbitrage et non une liste de
    courses. Mesuré, six parcours par politique : qui achète tout ce qu'il peut finit à **49 M€**
    avec **un seul homme de staff encore là** (le recruteur, dans trois parcours sur six) mais
    **six méthodes et trois maisons** construites ; qui ne dépense jamais finit à **204 M€** et
    **ne laisse rien**. Les deux carrières ne se ressemblent pas, et c'est le test.
  - **LA TRÊVE D'HIVER EXISTE** (`ctreve`, à la 17ᵉ journée, juste avant le mercato d'hiver qui
    s'ouvre à la même journée). Quatre façons de passer quinze jours, un coût et un gain chacune,
    aucune les deux : un stage au chaud (la condition du groupe, mais tu paies et personne n'a vu
    sa famille), tout revoir au club (ton jeu et ton banc, mais ils n'ont pas coupé), rentrer chez
    toi (les tiens et des jambes, rien de construit), prendre la route voir des matchs (**trois
    dossiers de plus sur la table de janvier** et ton réseau, mais le groupe n'a rien gagné). Et
    **la moitié du salaire est versée là** (`S.avance`), l'autre en juin : le total d'une saison
    ne change pas d'un centime, mais la boutique d'hiver n'est plus structurellement pauvre —
    c'était la correction mesurée côté joueur·euse le 02/10.
  - **CINQ FAÇONS DE PASSER L'ÉTÉ AU LIEU DE TROIS**, les deux nouvelles sortant du métier et non
    du compte : aller voir comment on travaille ailleurs (ton jeu, ton réseau, et six semaines de
    moins chez toi) et en profiter (la presse et le stade, mais le vestiaire trouve que tu parles
    beaucoup). Et **la même option deux étés de suite rend moins** (`cLasse`, l'usure posée le
    13/10 sur les arrêts, appliquée ici parce que c'est exactement le reproche) : seuls les gains
    s'usent, l'option le dit avant le clic.
  - **L'ARGENT ET LE STAFF SE VOIENT PENDANT LA SAISON.** Les écrans hors football arrivaient en
    juin puis disparaissaient : une section **En dehors du terrain** dans la fiche dit le compte,
    ce que le staff coûte par an, ce que chacun change, et ce qu'on a bâti. Un achat invisible
    neuf mois sur douze n'existe pas.
  - **LES OFFRES : LE DÉFAUT ÉTAIT QU'IL N'Y AVAIT RIEN À ARBITRER.** Le salaire d'une offre était
    une fonction **déterministe** de la force du club, donc deux propositions se rangeaient
    toujours dans le même ordre sur les deux colonnes, et une fois au sommet aucune ne pouvait être
    meilleure sur quoi que ce soit. Mesuré avant d'y toucher, 289 intersaisons sous contrat : la
    meilleure offre payait **34 % de moins** que le poste en cours, médiane, et la cote médiane
    valait **82** — collée à son plafond, quand le meilleur club du jeu vaut 73, donc le centre de
    la fenêtre était sorti de l'échelle du monde (le défaut corrigé le 01/10 côté joueur·euse).
    Trois corrections : la fenêtre se compare au **sommet du monde** quand on est au-dessus de lui ;
    chaque offre porte une **envie** (ce que ce club-là est prêt à mettre), qui décide du salaire
    (×0,82 à ×1,37) — la règle posée le 27/09 pour le joueur·euse, « un club moyen qui te veut
    vraiment paie plus qu'un grand qui hésite » ; et **une promesse sur trois offres** :
    carte blanche sur le mercato (la direction part à 68), trois ans et on ne te juge pas en
    novembre (le président part à 72, contrat de trois ans), un groupe jeune à faire éclore (trois
    places de moins à l'objectif, qui s'usent sur trois saisons), la ville t'attend (le stade part
    à 64). Chacune repose une jauge qui existe, donc elle vaut exactement ce que cette jauge vaut.
  - **ET CE QUE TU AS FAIT PÈSE, PAS SEULEMENT LÀ OÙ TU ES** : `cCote()` partait de la force du
    club et ne gagnait que ±2 selon que l'objectif était atteint, donc un entraîneur qui finit
    premier avec le douzième budget valait son club, et la fenêtre lui proposait indéfiniment des
    clubs de son niveau. On lit l'écart entre la place promise et la place tenue.
  - **MESURÉ, AVANT / APRÈS, MÊME POLITIQUE** (on reste sauf quand on est libre), **par position
    dans le monde** — c'est la seule lecture qui dit quelque chose, puisqu'au sommet aucune offre
    ne peut battre son club sur la force, et c'est du football :
    | la meilleure offre paie, contre mon poste | avant | après |
    |---|---|---|
    | mon club dans les trois premiers du monde | **−18 %** (33 % mieux payées) | **−13 %** (39 %) |
    | à mi-chemin (4 à 9 points du sommet) | +39 % (70 %) | **+64 %** (75 %) |
    | loin du sommet (10 et plus) | +35 % (72 %) | **+77 %** (83 %) |
    Et une offre sur trois porte une promesse, contre zéro (**39 %** mesuré). Le gain est donc
    **modeste au sommet et large en dessous** : un entraîneur qui a déjà le meilleur club ne verra
    jamais mieux, mais celui qui monte voit maintenant la différence. Le nombre d'offres ne bouge
    presque pas (2,76 → 2,91 de moyenne, une seule offre 5 % → 7 % des étés) : ce n'était pas là
    qu'était le défaut, et je ne prétends pas l'avoir corrigé.
  - **L'ÉQUILIBRE DU MONDE NE BOUGE PAS, et c'était le vrai risque du lot** : à 16 parcours
    entiers, **5,31 ±1,48 titres par parcours** contre 5,30 ±1,32 sur la version déployée, et la
    force du dernier club 70 contre 71. (Ma première version de `cSurperf()` les avait fait tomber
    à 3,00 ±1,41 avec 3,50 renvois au lieu de 2,60 : c'est elle, mesurée, qui a imposé le
    recentrage décrit ci-dessus.) **Un écart que je ne maquille pas** : les renvois sont à 1,75
    contre 2,60, mais les deux lignes n'ont ni le même échantillon (16 contre 10) ni la même
    variance — je ne dis donc pas que le métier est devenu plus sûr.
  - **Vérifié** : les sept invariants du tableau des notes à zéro écart sur 1 020 matchs (score =
    film 0, notes = 11 titulaires + entrants 0, pastilles 0), les incohérences de minutes à zéro
    sur 850 matchs ; douze parcours entiers d'entraîneur·euse avec **508 rendus des douze écrans,
    zéro `undefined` / `NaN` / `[object Object]`**, les quatre trêves, les cinq options de vie et
    les quatre promesses toutes tirées ; la fiche et la boutique rendues **tout possédé** (cinq
    pièces de staff, quatre petites choses, deux chantiers) sans un rendu douteux, et les quatre
    écrans d'offre relus un par un ; `tests/simulate.js` → `ERRORS: none` ; **aucune migration**
    (`VERSION` reste à 15 : une sauvegarde v15 d'entraîneur·euse n'a ni `ctreve`, ni `treveFaite`,
    ni `avance`, ni `vie.achats`, ni `vie.petites`, et les cinq valent « rien ») — vérifié sur une
    vraie partie d'entraîneur·euse de la version déployée, reprise au mercato d'ouverture, **deux
    saisons entières** jouées avec la trêve, la boutique et l'écran de vie, 22 joueurs, zéro
    doublon, zéro erreur.
  - **Un mort d'outillage fermé au passage** : le banc d'essai de l'entraîneur·euse
    (`v2/labo.html`) cassait à la 17ᵉ journée sur le nouvel écran et aurait annoncé « remercié » sur
    les neuf lignes — la sonde muette que la leçon de méthode du 29/09 interdit. Il rentre chez lui
    à la trêve, **le même choix sur les neuf lignes**, donc il ne biaise pas la comparaison des
    semaines, qui est la seule chose qu'il mesure.

- **LE JEU S'INSTALLE ET SE JOUE HORS LIGNE** (le propriétaire, 06/12/2026 : « tu peux faire une
  web app du jeu »). Le jeu **était** déjà une web app : une page statique, sans serveur, sans
  dépendance, dont toute la mémoire tient dans `localStorage`. Ce qui lui manquait, c'est les deux
  choses qui font qu'on l'ouvre comme une application : **s'ajouter à l'écran d'accueil** et
  **marcher sans réseau**. Deux fichiers (`v2/manifest.webmanifest`, `v2/sw.js`), quatre icônes, et
  huit lignes dans l'en-tête de `v2/index.html`.
  - **Le manifeste** : `display: standalone` (plus de barre d'adresse), `scope` et `start_url` à
    `./` — donc l'app est **/v2/**, pas la racine, et la 1.0 n'est pas embarquée avec elle. Fond et
    couleur de thème repris de `--bg` (`#0b1210`), pour que l'écran de lancement soit celui du jeu.
  - **Les icônes sont rendues par Chromium**, pas par une bibliothèque : un SVG (le rond central et
    la ligne médiane, en or sur le vert du jeu) photographié en 192, 512, 512 masquable et 180 pour
    iOS. Le projet n'a toujours **aucune dépendance**.
  - **LA STRATÉGIE DU CACHE EST UN CHOIX, PAS UN RÉGLAGE PAR DÉFAUT.** « On sert le cache, on
    rafraîchit derrière » (*stale-while-revalidate*) : le jeu s'ouvre instantanément et marche dans
    le métro, et une mise en ligne est prise **au lancement suivant**. L'autre voie — un numéro de
    version dans le nom du cache — oblige à le changer à chaque livraison, et **un numéro qu'on
    oublie sert une version périmée pour toujours**. C'est le vrai risque d'un service worker, et la
    seule façon sûre de le fermer est de ne pas dépendre de ma mémoire. Mesuré sur le build réel :
    on modifie un fichier, **lancement A = l'ancienne version, lancement B = la nouvelle**.
  - **LES POLICES NE SE RANGEAIENT PAS, ET C'EST LA MESURE QUI L'A DIT.** Premier jet : le cache
    d'exécution attrape tout ce qui passe, donc les trois polices Google aussi. Faux au premier
    lancement — **0 entrée distante après un passage, 4 après deux** : au premier, la page n'est pas
    encore contrôlée par le service worker, donc la feuille de style et ses woff2 passent à côté.
    Quelqu'un qui ouvre le jeu une fois, l'ajoute à son écran d'accueil et prend l'avion aurait donc
    perdu Bebas Neue et Libre Baskerville. `rangerPolices()` va les chercher **à l'installation** :
    la feuille d'abord, puis les fichiers qu'elle nomme. Mesuré après : **25 entrées dont 14
    distantes après UN seul lancement**, et — cache HTTP du navigateur **explicitement vidé**, donc
    le service worker seul — les trois polices répondent `true` hors ligne.
  - **La portée ne limite pas ce qu'on peut intercepter.** `scope` vaut `/v2/`, mais un service
    worker intercepte toutes les requêtes de ses pages, y compris hors de sa portée et hors de son
    origine. Vérifié plutôt que supposé : `../eras.js` (hors portée) répond **21 133 octets et
    contient bien `ERAS`** hors ligne, et les polices (autre origine) aussi.
  - **LA SAUVEGARDE N'EST PAS CONCERNÉE, et c'était la seule chose à ne pas casser.** Elle est dans
    `localStorage`, qu'un service worker ne voit même pas : vider le cache ne peut pas effacer une
    carrière. Vérifié de bout en bout — une partie jouée jusqu'à la 5ᵉ journée survit au passage
    hors ligne, à quatre journées jouées **sans réseau**, à une mise à jour du code et à deux
    rechargements : 9ᵉ journée, 6 matchs, le même nom.
  - **Le jeu ne dépend pas du service worker pour s'afficher** : il est enregistré après
    `demarrer()`, dans un `addEventListener('load')`, et l'échec est avalé. Un navigateur qui ne
    les connaît pas joue exactement comme avant.
  - **L'écart connu, et je ne le maquille pas** : un fichier **nouveau** (ajouté par une livraison)
    n'est pas dans le cache, donc il est pris sur le réseau et peut se retrouver à côté de ses
    voisins de la veille, le temps d'un lancement. Ça se répare tout seul au lancement d'après.
  - **Vérifié** : le build de `vercel.json` rejoué pour de vrai, les six fichiers nouveaux présents
    dans `dist/v2/` ; service worker actif avec la bonne portée ; manifeste valide, **les quatre
    icônes répondent 200** ; rechargement en ligne servi par le cache ; **rechargement complet hors
    ligne** → le jeu démarre à la bonne journée avec la bonne carrière ; quatre journées jouées hors
    ligne ; le chemin de mise à jour (A ancienne / B nouvelle) ; relu à l'écran hors ligne, cache
    HTTP vidé, avec toute sa typographie ; zéro erreur JS ; `tests/simulate.js` → `ERRORS: none`.
  - **LE BUILD DE VERCEL A UNE LIMITE DE 256 CARACTÈRES, et mes six noms de fichiers l'ont fait
    déborder** : le premier déploiement est revenu en `ERROR` avec « `buildCommand` should NOT be
    longer than 256 characters ». La commande nommait ses seize fichiers un par un — donc chaque
    fichier nouveau demandait deux modifications (ici et dans le workflow Pages) à ne pas oublier,
    et le seizième faisait tomber le build. On copie maintenant les **dossiers**, et on retire la
    seule chose qu'on ne veut pas servir : `cp v2/* dist/v2/ && rm -f dist/v2/coquilles.html`.
    107 caractères, et plus rien à penser au prochain fichier. Vérifié en rejouant le build :
    onze fichiers à la racine, treize dans `v2/`, les maquettes exclues.
  - **Comment il l'installe** : ouvrir **/v2/** dans Safari ou Chrome, puis « Ajouter à l'écran
    d'accueil ». L'app s'ouvre ensuite en plein écran, démarre sans réseau, et garde sa carrière.

- **LE JEU CHANGE D'ADRESSE, ET LA CARRIÈRE SUIT** (le propriétaire, 06/12/2026 : « on peut
  changer l'URL mdrr »). L'adresse était celle d'un autre projet (`bouge-tes-fesses-by-vaness`),
  et elle s'affiche désormais sur l'écran d'accueil d'un téléphone. Nouvelle adresse, choisie par lui :
  **`absolute-foot.vercel.app`**, que Vercel a refusé (« Project not found » : le nom est très
  probablement pris par un autre projet). Le bandeau essaie donc **quatre noms candidats** et prend le
  premier qui sert ce jeu (`ADRESSES_NOUVELLES`) — absolute-foot, absolute-foot-basek, absolutefoot,
  absolute-foot-game (il avait d'abord tapé `absolute_foot_by_basek.app` des tirets bas et `.app` seul : Vercel refuse
  les tirets bas, et un `.app` sans `.vercel` est un domaine à acheter). L'ancienne reste servie : on ne supprime rien.
  - **Je n'ai pas pu ajouter le domaine** : le connecteur Vercel est en lecture seule sur ce
    projet (403 « You don't have permission to update the project »), et il n'y a pas de CLI
    `vercel` dans la session. C'est au propriétaire de l'ajouter (Settings → Domains).
  - **CHANGER D'ADRESSE, C'EST CHANGER DE STOCKAGE** — le vrai sujet du lot. `localStorage`
    appartient à une origine : sur la nouvelle, le jeu démarrerait vide. `v2/demenagement.js`
    emporte la carrière : sur l'ancienne adresse un bandeau propose « Emporter ma carrière », la
    sauvegarde part **compressée dans l'ancre de l'URL** (`#demenagement=…`, jamais envoyée au
    serveur, effacée de la barre d'adresse dès qu'elle est lue) et se range sur la nouvelle
    **avant** que `demarrer()` ne lise quoi que ce soit.
  - **On ne perd jamais rien** : si la nouvelle adresse a déjà une carrière au moins aussi avancée
    (longueur du journal, qui ne fait que s'allonger), elle est gardée ; sinon l'ancienne est
    rangée sous `ac2-avant-demenagement`. Emporter deux fois est sans danger.
  - **Le code peut être en ligne avant le domaine** : le bandeau n'apparaît que si la nouvelle
    adresse répond **et** sert ce jeu (le `name` de son manifeste). Un nom pris par quelqu'un
    d'autre n'afficherait rien. Si le propriétaire choisit un autre nom, c'est la liste
    `ADRESSES_NOUVELLES` à compléter.
  - **Mesuré** avec Playwright en servant les deux vraies adresses depuis les fichiers locaux
    (donc deux stockages distincts, comme en vrai), sur une carrière de treize saisons : la
    sauvegarde de **314 Ko** voyage dans **49 Ko** d'URL (19 %), arrive **identique à l'octet**,
    au même écran ; pas de bandeau tant que la nouvelle adresse n'existe pas ; renvoyer une
    carrière moins avancée ne remplace rien ; un colis abîmé ne change rien et le dit ; un
    chargement ordinaire n'affiche rien ; zéro erreur JS.
  - **Le piège à connaître** : un service worker sert la page de la veille au premier lancement
    après une livraison — le bandeau apparaît donc au **deuxième** chargement de l'ancienne
    adresse. Et le déménagement se fait **depuis le navigateur** : une app déjà installée depuis
    l'ancienne adresse a son propre stockage sur iPhone.

- **DES JOUEURS DISPARAISSAIENT DE TON GROUPE, ET DES JEUNES APPARAISSAIENT SANS RAISON**
  (le propriétaire, 19/12/2026, en mode entraîneur·euse : « il y a des joueurs de mon équipe qui
  disparaissent, et des jeunes du centre qui apparaissent un peu au hasard », puis : « vérifie bien
  s'il n'y a pas d'autres cas »).
  - **La cause : l'usure de l'été passait par ton club en silence.** `faireVivreLigue()` vieillit tous
    les effectifs avant les offres : fins de carrière (37 ans, une chance sur cinq dès 33), contrats
    non renouvelés (2 % par joueur et par an), puis le centre qui comble. Le mode joueur·euse le
    lisait déjà (il compare le groupe de mai à celui d'août) ; `cLireEffectif()` l'avalait sans un
    mot. Mesuré sur la version en ligne, 45 étés : **54 départs muets sur 111** et **105 arrivées sur
    129 sans explication**, et un groupe qui pouvait monter à **23** pour un plafond de 22.
  - **Et la règle du 05/10 n'y était pas appliquée** (« ton club garde la place libre ») :
    `combleLeTrou()` n'était lu que dans `mercato()`. `vieillirEffectif()` le lit maintenant, avec un
    remplaçant garanti par poste.
  - **`cNoterEte()`** garde la différence avant/après l'été ; l'écran du mercato a une section
    **Pendant l'été** (qui raccroche, qui part à l'étranger, qui monte du centre) et le journal écrit
    chaque mouvement. Le gamin que la branche d'achat de `mercato()` donnait à un vendeur est inscrit
    dans les mouvements, comme celui de la branche des ventes forcées.
  - **Les autres pistes, vérifiées une par une** (sa remarque était juste, il fallait le prouver) :
    rechargement de la page — `demarrer()` reconstruit ton groupe depuis l'effectif du club, donc une
    désynchronisation y ferait disparaître des joueurs —, mercato d'hiver, cours de saison, recrues,
    ventes, rechargement en plein mercato, changement de club. Sonde sur 10 carrières : **0
    désynchronisation, 0 perte sur 573 rechargements et 235 rechargements au mercato, 0 mouvement en
    cours de saison ou en hiver**, sur la version en ligne comme sur celle-ci. L'été était la seule
    cause.
  - **Trouvé au passage, en mode joueur·euse** : un joueur importé de l'étranger s'écrivait « prend X
    à null » au journal, « sort du centre de formation » à l'écran, et le mercato des autres laissait
    l'origine vide (« — → Club »). Les imports portent `etranger:true`, et les trois textes le disent.
  - **Mesuré après** : 0 départ muet, 0 arrivée inexpliquée sur 110 étés ; groupe de 21 à 22 ;
    `tests/simulate.js` → `ERRORS: none` ; aucune migration (`S.eteClub` manquant vaut « rien à dire »).

- **LA PAGE D'ACCUEIL S'ALLÈGE, ET UNE PRESTATION A UN PRIX** (le propriétaire, 19/12/2026 :
  « il faut absolument alléger cette page-là, la page d'accueil il y a beaucoup d'infos » ; « les
  montants, ça dépend des clubs, d'un club à l'autre je vais payer le triple ; étant donné que mon
  salaire monte, le prix des prestations monte aussi, alors que c'est censé être les mêmes
  prestations. C'est incohérent »).
  - **« Ta situation » ne remonte que ce qui a bougé.** Mesuré sur un téléphone : 16 cases et 3
    lignes, **1 460 px avant le seul choix de la semaine** en entraîneur·euse. `sitCourte()` garde la
    photo des phrases de la semaine passée (`S.sitVu`, une fois par journée) et n'affiche en tête que
    celles qui ont changé (six au plus, sans leur ligne d'explication) ; le reste est replié, intact,
    sous « Toute ta situation ». `celSit()` alimente la photo par `SIT_COLLECT`. Écran de la semaine :
    **2 670 → 1 662 px** (entraîneur·euse), **2 507 → 1 459 px** (joueur·euse), et le choix est dans
    le premier écran. Mesuré : 2 à 4 cases en tête d'habitude en joueur·euse, 4 à 6 en entraîneur·euse.
  - **Un prix fixe par prestation.** Tout coûtait un multiple du **meilleur salaire** (« deux ans de
    salaire » pour un kiné) : trente fois plus cher pour une star que pour un débutant, et différent
    d'un club à l'autre. Chaque article porte maintenant `prix`, en millions de 2015 comme tout l'argent
    du jeu ; `money()` le met à l'échelle de l'époque, c'est la seule chose qui le fait bouger. Les
    prestations communes aux deux modes ont le même prix (maison 3, attaché de presse 0,6, agent 1,
    analyste 0,5). L'échelle, mesurée sur un joueur qui épargne : un petit achat à portée une fois sur
    deux à 18 ans, un staff entre 20 et 23 ans, tout à portée seulement à partir de 32 ans (le rachat du
    club, 40, est le dernier barreau). Les pastilles « 💰 X ans de salaire » disent ce que ça coûte
    d'autre (« et son salaire, chaque année », « cette saison seulement »).
  - **Aucune migration** : les achats déjà faits restent, l'entretien se recalcule sur le prix fixe.

- **LE MATCH SE JOUE AUSSI PENDANT LE MATCH, ET UNE SÉRIE COMPTE** (le propriétaire,
  19/12/2026 : « peu importe mes choix, le match il était voué à être perdu… je peux pas
  capitaliser sur une tendance… je peux enchaîner 5 victoires de suite et ne pas monter au
  classement », puis : « faut que je puisse faire plus de choix au cours du match… des
  changements pour influencer la dynamique du match… jouer plus offensif, plus défensif, en
  tant que joueur », et sur la proposition : « ça me va, ajoute l'option ne rien faire
  aussi »). Mesuré avant, 2 456 matchs de coach : **39 % des matchs sans aucune décision**,
  une décision qui ne change le résultat qu'**un match sur six**, et **38 % de victoires
  après une victoire contre 37 % après une défaite** — aucun élan. Le classement, lui,
  était juste (1,20 point par match obtenu contre 1,16 pour les autres clubs ; une série
  de cinq victoires fait monter de deux places en médiane).
  - **La dynamique d'équipe, pour tous les clubs** (`dynDe()`, `noterForme()`,
    `DYN_POIDS` = 1,2). Les cinq derniers matchs, le plus récent pesant le plus, entrent
    dans la force de chaque club, le tien compris, dans `autresMatchs()` comme dans tes
    matchs. **Elle compte ce qu'on fait de mieux que prévu, pas les résultats bruts**
    (`espResultat()`, l'espérance P(V) − P(D) à l'écart de force du match) : la première
    version sur les résultats bruts enfonçait les petits et lançait les gros — ton club de
    départ perdait 0,15 point par match. Mesuré après : le match qui suit une bonne
    surprise est meilleur de **0,12 à 0,13** (en V − D) que celui qui suit une mauvaise,
    contre **0,01** sans dynamique ; le classement s'étire un peu (écart-type des points
    finaux **14,1 → 15,6-16,6**), parce qu'il y a plus de séries dans les deux sens. Les
    cinq phrases de `direDynamique()` sortent toutes. Elle repart de zéro chaque saison,
    avec le classement.
  - **La forme au classement** : cinq pastilles V/N/D à côté de chaque club
    (`formeHTML()`), et une case **La dynamique** dans les deux fiches, qui dit si l'équipe
    joue au-dessus ou en dessous de ce qu'elle vaut.
  - **L'approche du coach** (`CAPPROCHES`, sur l'écran de la semaine) : aller les chercher
    (plus de buts des deux côtés), fermer le jeu (moins), ou comme d'habitude. Elle sert
    le favori quand on ouvre, l'outsider quand on ferme — c'est une lecture de
    l'adversaire, donc l'écran dit qui est favori, sans un chiffre (`cDireFavori()`).
    Elle reste jusqu'à ce qu'on la change : **aucun clic de plus**.
  - **Deux consignes en cours de match** (`CCONSIGNES`, écran `cconsigne`) : à la
    **mi-temps** (monter d'un cran, resserrer) et vers la **65ᵉ** (un attaquant de plus,
    du sang frais poste pour poste, un défenseur de plus). **Seulement quand le match se joue** (mené de deux buts au plus, un but
    d'avance au plus), et la 65ᵉ seulement si le score a bougé depuis la pause ou si la
    pause ne s'est pas arrêtée : avec deux arrêts systématiques c'était 1,8 par match.
    Mesuré après : **0,85 mi-temps et 0,31 changements par match**, soit **73 → 100
    décisions par saison** pour le coach.
  - **Choisir réécrit la suite** (`cRejouerApres()`) : le score jusqu'à la minute ne
    bouge pas, les buts d'après sont retirés au sort avec la consigne, et les buteurs sont
    repris parmi ceux qui sont réellement sur le terrain. **Les changements sont de vrais changements** (`cFaireTactique()`,
    `cFaireFrais()`) : le film, les minutes et les notes les comptent, et l'écran nomme
    qui entre et qui sort avant le clic. Ton **banc** grossit l'effet voulu et amortit le
    prix ; depuis la tribune, tu passes moins bien. Chaque consigne coûte ailleurs que
    dans le score : des jambes (monter), le stade et la presse (fermer), la rancune de
    celui qui sort (changements).
  - **Mesuré sur le même match rejoué**, chaque politique 4 758 fois (la seule mesure qui
    ne se noie pas dans le bruit des carrières) : lire le match (attaquer mené, fermer
    devant) rapporte **+0,09 point par match** sur « ne rien changer », le faire à
    contresens **−0,02**. Mener d'un but et fermer : **+0,28** ; être favori et attaquer :
    **+0,31** ; mené d'un but et fermer : **−0,08**. « Ne rien changer » reste le choix
    neutre. Premier réglage asymétrique (attaquer +35 % pour nous, +20 % pour eux) :
    **toute** consigne battait « ne rien changer », même à contresens — ce n'était plus
    une lecture, c'était un réflexe. Les effets sont presque symétriques.
  - **L'attitude du joueur·euse** (`ATTITUDES`, sur l'écran de la semaine, aucun clic de
    plus) : pour l'équipe, prendre des risques, tenir ta place, comme d'habitude. Elle ne
    pèse sur le score que si tu commences. Mesuré, 30 saisons par ligne : un milieu qui
    joue pour l'équipe passe de **2,8 à 5,6 passes décisives** ; un attaquant qui prend
    des risques de **5,2 à 7,6 buts** et de 15,7 à 24,4 faits de match, mais son équipe
    encaisse **1,69 au lieu de 1,42** quand il est titulaire ; tenir sa place fait encaisser
    moins et rassure le coach. Premier réglage trop fort sur la durée (entente +0,6 et
    coach +0,5 par match : l'entente d'un défenseur montait de 73 à 90 en une saison, et
    son effet sur les buts encaissés avec elle) : ramené à +0,3 et +0,3.
  - **Quatre défauts anciens trouvés en mesurant**, tous dans la version en ligne :
    1. **`shuffle()` ne mélangeait pas** : un tri avec un comparateur au hasard laisse les
       éléments près de leur place. Les minutes des buts tombaient en deuxième mi-temps
       **55 % du temps au lieu de 50 %**, et rejouer la suite d'un match donnait 16 % de
       buts de moins que le premier tirage — c'est ce qui faisait passer toutes les
       consignes devant « ne rien changer ». Fisher-Yates. Mesuré sur 60 saisons par
       poste : matchs joués et buts inchangés, notes 0,1 plus basses (à peine plus que
       le bruit).
    2. **Un but né d'une décision de coach** était attribué à la minute de la décision et
       placé jusqu'à huit minutes plus tard : **3 à 7 buts pour mille matchs** marqués par
       un joueur déjà remplacé. Le buteur est choisi à la minute du but.
    3. **Un expulsé pouvait encore marquer** : `surLeTerrainA()` ne retirait pas les
       expulsés. C'est fait, pour les deux modes.
    4. **Le film du coach écrivait « 💨 — »** à chaque décision de match : la ligne
       attendait les champs d'un fait de joueur·euse. `cChoisirMoment()` les pose.
    Et **un match rechargé en plein milieu perdait ses liens** (« celui qui sort »
    n'était plus le même objet que « celui qui joue ») : `relierMatch()` les refait par
    le nom au chargement.
  - **Vérifié** : 200 saisons de coach (6 472 matchs) avec consignes au hasard, **score =
    film 0 écart, 0 but marqué hors du terrain, 0 erreur** ; 360 saisons de joueur·euse,
    même contrôle ; la page rechargée **pendant** une consigne reprend au bon écran et le
    nombre de notes est juste ; quatre vraies sauvegardes de la version en ligne (coach et
    joueur·euse, en semaine et en plein match) reprises et deux saisons jouées ;
    `tests/simulate.js` → `ERRORS: none` ; **aucune migration** (`VERSION` reste à 15 : un
    classement sans `fs` vaut une dynamique nulle, un match sans `consignes` n'en a pas).
  - **« NE RIEN CHANGER » A ÉTÉ RETIRÉ** (le propriétaire, 20/12/2026, après livraison : « retire
    ne [rien] faire »). Quand le match se joue, on choisit : la mi-temps propose deux consignes,
    la 65ᵉ celles que le banc permet, et **sans changement possible il n'y a pas d'arrêt** (on
    ne montre pas un écran à une seule option). « Comme d'habitude » reste l'état par défaut de
    l'approche et de l'attitude, parce que ce sont des réglages qui durent et non des arrêts.
    Le banc d'essai ne choisit pas de consigne (il passe l'arrêt sans effet, le même sur toutes
    ses lignes). Mesuré après, 80 saisons : 0,86 mi-temps et 0,28 changements par match, score
    = film 0 écart, 0 but hors du terrain, 0 erreur.
  - **Ce qui reste** : un cas ancien, une fois sur 6 000 matchs — un groupe de coach si décimé
    qu'il aligne dix joueurs sans remplaçant.
  - **UNE SEULE OPTION N'EST PAS UNE DÉCISION** (le propriétaire, 21/12/2026, capture à l'appui :
    « j'ai qu'une proposition » à la 65ᵉ). Mesuré : **42 % des arrêts de la 65ᵉ** n'avaient qu'une
    option, parce qu'il n'y avait aucun changement prévu à avancer. `cPaireNeuve()` propose alors un
    changement neuf poste pour poste (« Du sang frais »), et un arrêt à moins de deux options est
    sauté. Mesuré après : **0 sur 317 arrêts**, score = film 0 écart, 0 but hors du terrain.

- **LA BOUTIQUE REFAITE** (le propriétaire, 21/12/2026 : « vas-y pour la refonte de la boutique »,
  sur la proposition du 19/12).
  - **Joueur·euse : quatre métiers à trois niveaux** (kiné, préparateur physique, préparateur
    mental, diététicien puis chef). On commence par une personne, on finit avec un cabinet. Le prix
    monte avec la qualité, jamais avec le salaire ; l'entretien (12 %) se compte sur tout ce qu'on a
    payé (`coutTenu()`). Effets par niveau : blessures ×.66/.55/.46, récupération ×1,14/1,22/1,30,
    recharge de la tête ×1,5/1,9/2,3, et la cible du corps relevée de 1,6/3/4,4 (`cibleCorpsSoigne()`,
    donc on vieillit moins vite). Une sauvegarde d'avant qui a un kiné a un kiné de niveau 1
    (`nivStaff()`).
  - **La boutique vient à toi pendant la saison** : l'arrêt `staffUp` propose le cran suivant d'un
    métier quand il est à ta portée, une fois par saison au plus. Mesuré : **0,5 proposition par
    saison** quand on dit non.
  - **Entraîneur·euse : le staff technique est payé par le club.** Adjoint (nouveau : le bureau ne
    défait plus les lignes, la tribune coûte moins au match), préparateur, analyste et recruteur
    quittent la boutique et entrent sur une **enveloppe staff** qui grandit avec le club
    (`cEnveloppeStaff()`, 0,2 à 1,4 par an, ×.75 en D2). On les choisit et on les reconduit **à la
    préparation de chaque été** (`cStaffHTML()`) ; si l'enveloppe baisse, le dernier arrivé part et
    l'écran le dit (`cRevoirStaff()`). Ton salaire ne paie plus que l'attaché de presse, l'agent, les
    petites choses et ta vie. Une sauvegarde qui avait payé ce staff de sa poche le voit passer sur
    l'enveloppe (`cStaff()`, migration paresseuse). Mesuré, un coach qui prend tout ce qu'il peut :
    1,8 personne sur 4 en moyenne, toujours sous l'enveloppe.
  - **Deux achats de vie, dans les deux modes** : la voiture (on rentre plus souvent, l'usure
    annuelle des tiens baisse de 1,2) et le club de ton enfant (+3 aux tiens chaque année).
  - **Vérifié** : 15 carrières de joueur·euse et 12 d'entraîneur·euse avec tous les écrans, zéro
    erreur et zéro rendu douteux ; invariants du coach à zéro ; migration des sauvegardes de la
    version en ligne ; `tests/simulate.js` → `ERRORS: none`. **Aucune migration de version.**
  - **Ce qui reste à décider** : un coach n'a pas encore de proposition de staff en cours de
    saison (le joueur·euse oui), et le chef / diététicien n'existe pas côté coach.

- **LE COACH : PLUS À ACHETER, TOUTES SES OFFRES, ET SES ANCIENS JOUEURS** (le propriétaire,
  21/12/2026, quatre messages : « pas assez de propositions pour le coach, les propositions
  d'achat en boutique surtout » ; « j'ai qu'une seule offre de club à l'intersaison… ça met
  beaucoup de temps avant d'avoir des propositions de clubs internationaux ou à ce niveau-là » ;
  « des joueurs qui nous suivent de nos anciens clubs » ; « t'aurais pas supprimé les joueurs que
  les autres clubs m'achètent ? »).
  - **La boutique du coach passe de 13 à 23 articles**, chacun branché sur une mécanique qui
    existe. Quatre personnes payées de ta poche : un mentor (tes séances rendent 12 % de plus), un
    préparateur mental pour toi (le métier use moitié moins les tiens), un conseiller en
    communication (une défaite coûte moitié moins avec la presse), un avocat (chaque offre paie
    10 % de plus). Quatre petites choses pour la saison : un chef au centre (blessures ×.85,
    récupération ×1,04 — le chef/diététicien qui manquait), un dîner par mois avec le président,
    les cars des supporters, des cours de langue (les lignes montent d'un quart de plus, et
    seulement à l'étranger, sinon l'article ne s'affiche pas). Deux chantiers : la maison au bord
    de la mer (+2,5 aux tiens chaque année) et une fondation à ton nom.
  - **Deux propositions pendant la saison**, une fois par saison chacune : `achat` (quelqu'un pour
    toi, à ta portée) et `enveloppe` (« je le prends sur ton salaire, tant que tu es chez nous » :
    un homme de staff de plus contre une baisse de salaire, `S.envBonus`, remis à zéro quand on
    change de club). Mesuré, 20 carrières : **19 à 23 articles en vente par ouverture, au moins un
    à portée 99,6 % du temps**, 0,64 proposition `achat` par saison quand on dit non, zéro erreur.
  - **Sous contrat, on ne voyait qu'une offre.** L'écran montrait la première avec « Rester » ou
    « Signer », et rester fermait la fenêtre — alors qu'il y en avait **2,9 en moyenne** (mesuré :
    une seule offre dans 4 % des étés seulement). Des onglets (`cVoirOffre()`) montrent maintenant
    tous les clubs qui ont appelé. Libre, la règle du joueur·euse reste : refuser fait disparaître.
  - **Un cran au-dessus quand tu as tenu ton objectif** : si aucune offre ne monte, un club trois
    à dix points au-dessus du tien appelle en plus. Mesuré, 228 étés : l'écart de ton club au
    sommet du monde passe de **−13,1 à −8,8** entre la 4ᵉ et la 7ᵉ saison et de **−8,6 à −5,5**
    entre la 8ᵉ et la 12ᵉ. 85 à 90 % des étés ont déjà au moins une offre de l'étranger : elles
    existaient, elles étaient cachées derrière la première.
  - **Tes anciens joueurs te suivent** (`S.anciens`) : en partant, on retient les huit meilleurs de
    moins de 33 ans ; tant qu'ils jouent dans ton championnat, jusqu'à trois reviennent sur la
    table du mercato (famille `ancien`, garantie par `cComposerDeck()`), un cinquième moins chers
    et sans discuter leur salaire, avec « il a joué pour toi à … ». Mesuré : **89 % des tables**
    après un changement de club en ont au moins un. *Défaut vu à l'écran avant de livrer* : le
    nom du club était lu après la signature, donc le dossier nommait le nouveau club.
  - **Les ventes n'avaient pas disparu** : mesuré sur 140 étés, avant et après la correction du
    19/12, les autres clubs te prennent **1,06 puis 1,13 joueur par été**, dans 59 puis 62 % des
    étés. Quatre étés sur dix sans départ, c'est le tirage, pas un défaut.
  - **Vérifié** : invariants du coach à zéro (score = film, buts hors terrain, notes) ; migration
    des sauvegardes en ligne ; `tests/simulate.js` → `ERRORS: none` ; écrans relus à 430 px.
    **Aucune migration** (`S.anciens`, `S.envBonus` manquants valent « rien »).

- **LA NÉGOCIATION, ET UN DIRECTEUR SPORTIF QUI DEMANDE UN PROFIL** (le propriétaire, 21/12/2026 :
  « et si on mettait un peu de négociation, sur le contrat pour les clubs ou pour signer des
  joueurs » ; il a écarté l'échange de joueurs — « le joueur est censé accepter le club, le club
  accepter le joueur, les salaires… » — et validé les ventes forcées). Règle tenue : une
  négociation est **une décision, une seule tentative**, jamais un marchandage qu'on opère.
  - **Ton contrat, dans les deux modes** (`negocier()`, `negoHTML()`). Devant une offre : signer,
    **demander plus** (+20 %) ou **demander une clause** (joueur·euse : une place promise, le coach
    part 10 points plus haut ; coach : de l'argent pour le mercato, la direction +12). Le club
    répond avec son `envie` — côté joueur·euse elle est **lue sur le tirage du salaire qui existait
    déjà**, donc l'économie ne bouge pas d'un centime — et accepte, coupe la poire en deux, ou
    **raccroche** (l'offre disparaît comme une offre refusée). Demander plus, même réussi, coûte
    5 points de confiance au club (ou au président) : sans ça, avec un bon agent, c'était gratuit.
    **L'agent lit le club avant le clic** (`motAgentNego()`) : formel, flou ou aveugle selon sa
    jauge (le réseau pour le coach), avec un écart propre à l'offre quand il est flou.
    Mesuré, 96 saisons de joueur·euse et 72 de coach : demander plus → **50 % accepté / 31 % la
    moitié / 19 % raccroche** (coach 40 / 41 / 19), +15 % de salaire en moyenne quand l'offre
    tient ; la clause → 57 % / 22 % refusée / 21 % raccroche. Et l'agent dit vrai : quand il est
    formel et dit « ils te veulent vraiment », **0 %** de raccrochés ; quand il dit « ils
    hésitent », **64 à 83 %**.
  - **Proposer moins pour une recrue** (`cProposerMoins()`) : −20 % accepté, −10 % « pas un
    centime de moins », ou son club raccroche et le joueur part ailleurs. Le réseau et la direction
    (`cRelais()`) réduisent le risque sans l'effacer, un ancien joueur pousse son club à lâcher.
    Mesuré sur 657 tentatives : **31 / 48 / 21 %**. Ça peut **débloquer** un dossier trop cher.
    Puis **le joueur peut réclamer plus de salaire** au moment de signer (+12 à 25 %, plus souvent
    un titulaire ou un joueur libre ; jamais un ancien ni un gamin du centre) : accepter ou passer.
  - **Les ventes forcées deviennent des demandes** (`cTirerDemandes()`, `cDemande()`). En mode
    entraîneur·euse le marché ne vend plus ton joueur tout seul (`achetePasSeul()` exclut aussi ton
    club comme vendeur) : un club, un joueur, un prix — **accepter, faire monter (+25 % / +12 % /
    ils laissent tomber), refuser**. Le joueur a son avis : un plus grand club ou l'étranger, il
    veut partir ; un plus petit, non. Refuser quelqu'un qui veut partir le fait bouder douze
    journées (`j.frustre`, le coach le choisit moins) ; refuser quelqu'un qui voulait rester lui
    rend de la forme. L'argent suit la règle du 05/10 (la part du club et le plafond). Une demande
    sans réponse à la fermeture vaut un refus. Mesuré : **0,8 demande par été**, 45 % veulent
    partir ; faire monter → 33 % vendu plus cher, 45 % contre-offre, 22 % abandon. Le groupe ne
    descend pas sous vingt : le centre comble, et l'écran le dit.
  - **Le directeur sportif demande un profil** (« je mets tout le temps garder la proposition… il
    n'y a aucun intérêt à dire non ») : un confirmé à ton poste le plus faible, un confirmé au
    deuxième, **un jeune à faire grandir** (sous ton onze, dix à seize points de marge), **un
    briscard** (au-dessus de ton onze, peu cher à l'achat, salaire ×1,3, il décline). Le joueur est
    trouvé au clic et la suite le nomme. Les libellés d'option peuvent désormais être des fonctions
    (`o.l(sujet, cible)`).
  - **Des onglets au mercato** (« comme pour les offres de contrat ») : un par dossier, ⛔ sur ceux
    qui sont bloqués, et on saute directement à celui qu'on veut (`cVoirDossier()`). « Précédent »
    et « Passer » faisaient doublon avec eux (« fais attention aux doublons ») : la rangée sous le
    dossier ne garde que **Négocier** et **Recruter**. Et l'agent s'appelle l'agent aussi côté coach.
  - **LA PAGE DU MERCATO, REFAITE** (le propriétaire : « c'est une page importante… comment tu la
    modifierais ? », puis « vas-y pour les six changements »). Elle faisait environ 3 000 px sur un
    téléphone. Désormais : (1) **trois onglets** — Recruter, Vendre (avec le nombre de demandes en
    attente), Ce qui a bougé — `S.marche.vue`, `cMercVue()` ; (2) **un bandeau d'une ligne qui reste
    en haut** (budget, masse avec sa barre, effectif), le détail replié dessous ; (3) **les dossiers
    rangés par poste avec leur prix**, et la fiche réduite à ce qu'il coûte et qui tu as à son poste ;
    (4) **ce qui bloque devient un bouton** : « Vendre X · + prix » vend directement, et un lien
    ouvre ton effectif filtré à ce poste (`cAllerVendre()`) ; (5) **le tableau de l'effectif filtrable
    par poste** (`filtreVendre`, hors sauvegarde comme `triVendre`), le salaire sous le nom pour
    tenir sans défiler de côté ; (6) **la fermeture toujours en bas de l'écran**, avec le résumé de
    la fenêtre (recrues, départs, budget restant, demandes sans réponse). Mesuré à 430 px : Recruter
    **1 294 px**, Vendre 2 207, Ce qui a bougé 1 869, contre ~3 000 pour l'ancienne page entière. Les
    trois onglets et trois filtres rendus à chaque mercato de 96 saisons : zéro texte cassé.
  - **Aucune migration** (`VERSION` reste à 15) : une offre sans `envie` vaut 0,5, une sauvegarde
    arrêtée sur l'ancien arrêt du directeur sportif garde le joueur qu'il nommait.

- **LA BOUTIQUE DU COACH NE PAIE PLUS POUR L'ÉQUIPE, ET UNE PETITE CHOSE DURE SIX MOIS** (le
  propriétaire, 21/12/2026 : « l'avion pour les joueurs… les images de l'adversaire… le chef au
  centre d'entraînement, c'est pas à moi de le payer… il faut que ça soit des trucs plus
  personnels… financer le trajet des familles sur 6 mois… parce que c'est soit la moitié du
  championnat, soit toute l'année, c'est un peu bizarre »).
  - **Quatre petites choses retirées** (l'avion, les images, le chef, l'éducateur : des dépenses
    d'équipe) et leurs lecteurs avec elles. **Trois ajoutées, pour toi** : un appartement pour les
    tiens à côté du club (les tiens, chaque journée), une table pour les agents le dimanche soir
    (ton réseau), des séminaires d'entraîneurs (ton jeu).
  - **Une petite chose vaut dix-sept journées de championnat, quel que soit le moment de l'achat**
    (`DUREE_PETITE`, `poserPetite()`, `userPetites()`, dans les deux modes) : achetée à la trêve,
    elle traverse l'été. Les écrans disent ce qui reste (« encore 9 journées »). Mesuré : **63
    expirations sur 63, toutes à exactement 17 journées**. Une sauvegarde d'avant garde l'ancienne
    règle jusqu'à l'été (pas de migration). **Les prix sont divisés par deux** (le propriétaire,
    21/12/2026 : « si la durée est de 6 mois, adapte les prix ») : ils avaient été posés pour une
    saison entière, dans les deux modes.
- **LES INDIVIDUELS NE SERVAIENT À RIEN, ET LE BUREAU NE DISAIT PAS CE QU'IL FAISAIT** (même
  jour : « j'ai l'impression que leur utilisation avait plus trop d'impact sur les joueurs » ;
  « je sais pas si les joueurs s'entraînent ou si c'est comme deux jours de repos »).
  - **La forme d'un joueur n'entrait pas dans la force de l'équipe** en mode entraîneur·euse : elle
    ne servait qu'à choisir le onze. Les individuels montaient trois joueurs de +3,4 et samedi n'en
    savait rien — mesuré, 0,99 point par match en ne faisant que ça, contre 1,05 pour la vidéo.
    `cFormeOnze()` fait entrer la forme moyenne du onze dans `cForce()`, centrée sur ce qu'un onze
    porte d'habitude (0,4) et à `C_FORME_ONZE`=.3 (à .55, les individuels écrasaient tout : 1,27
    point par match). Mesuré, une séance répétée toute la saison, 20 à 24 carrières : vidéo
    **1,08**, individuels **1,13**, vestiaire **1,12**, athlétique **0,97** — dans le bruit les uns
    des autres, donc un choix et non un réflexe.
  - **Les trois joueurs sont pris parmi les quinze qui jouent**, pas dans la réserve : mesuré avant,
    19 % des séances allaient à quelqu'un qui ne jouait pas samedi.
  - **La phrase « tu ne progresses plus beaucoup » parlait de toi** (ton banc, près de son plafond),
    et sortait une semaine sur deux : il la lisait comme « la séance ne sert plus ». Elle le dit
    (« eux ont pris quelque chose ; toi, tu n'apprends plus grand-chose ») et remplace la phrase sur
    ton tirage au lieu de la contredire.
  - **Le bureau** : une séance normale sans toi — jambes inchangées (`fit:0`), rien de construit
    pour eux, les lignes se relâchent (moins avec un adjoint). La carte et le compte rendu le
    disent.
  - **Vérifié** : invariants du coach à zéro (score = film, buts hors terrain, notes) ; migration des
    sauvegardes en ligne (coach et joueur·euse, en semaine et en plein match) ; `tests/simulate.js`
    → `ERRORS: none`. Le mode joueur·euse n'est pas touché par la forme du onze.
- **L'ONGLET « VENDRE » DU MERCATO REPREND LES TUILES DE L'EFFECTIF** (le propriétaire, 21/12/2026 :
  « il faudrait que je puisse voir les stats de mes joueurs… remettre la fenêtre d'effectif comme
  celle de la page des entraînements, adaptée au format Mercato »). Le tableau ne montrait que l'âge,
  la moyenne, le salaire et la valeur. `cVendreHTML()` rend désormais les tuiles de `effectifHTML()`
  (par ligne, ou à plat une fois trié) avec buts, passes, cartons, minutes, puis le salaire, ce que la
  vente rapporterait (×.9) et le bouton. Tris : par ligne, note, buts, minutes, âge, salaire, valeur ;
  le filtre par poste reste (le lien « ce qui bloque » y renvoie). Les deux rangées de boutons défilent
  au lieu de s'empiler (`.tris.defile`). Vérifié à 430 px : 22 tuiles, rien ne déborde, aucun texte
  cassé ; `tests/simulate.js` → `ERRORS: none`.

- **LA SEMAINE DU COACH : PRÉPARER SAMEDI, AVANCER UN CHANTIER, OU SOUFFLER** (le propriétaire,
  21/12/2026 : « il y aurait 3 propositions. Préparer samedi, avancer un chantier. Ou le repos… si je
  choisis de préparer le samedi à chaque fois, je suis sûr de faire un bon match… lorsqu'on prépare le
  samedi, c'est beaucoup plus fatigant… avancer les chantiers, la quantité de travail est moins
  importante… se reposer, ça deviendrait vraiment une solution pour gérer le rythme »). Les six cartes
  d'avant (vidéo, athlétique, individuels, vestiaire, bureau, repos) disparaissent ; le bureau et les
  individuels avec elles.
  - **Chaque club joue d'une manière, et elle ne change pas** (`STYLES_ADV`, `cStyleDe()` : cinq
    manières — le pressing, le bloc bas, le contre, le jeu direct, les coups de pied arrêtés — tirées
    du nom du club, donc stables d'une saison à l'autre). Chaque manière a **deux réponses** ; l'une
    des deux est la bonne cette semaine-là (`cPrepSem()`, tirée une fois par journée).
  - **Préparer samedi** : un effet fort pour ce seul match et **huit points de jambes** (`C_PREP_FR`),
    1,7 fois plus une semaine de coupe ou d'Europe. Chaque manière a une réponse **sûre** et une
    réponse **pari** (`C_PREP`) : la sûre rapporte 2,2 quand elle est la bonne et 0,9 à côté, le pari
    3,6 ou **se retourne contre toi** (−0,6). À l'aveugle les deux valent la même chose (1,55 et
    1,5) : c'est ce que tu sais de l'adversaire qui rend le pari intéressant.
  - **L'ADN d'un club, et la touche de son entraîneur** (le propriétaire, 21/12/2026 : « c'est un peu
    nul si les équipes adverses ont tout le temps les mêmes stratégies… le Barça avec le tiki-taka…
    Marseille c'est droit au but… mais l'entraîneur va venir apporter sa touche »). `ADN_CLUBS`
    écrit l'ADN des clubs qui en ont un connu, les autres le tirent de leur nom : il ne bouge jamais.
    L'entraîneur adverse est nommé, apporte une autre manière (`touche`) et sa **tendance** (`tend` :
    pour chaque manière, la réponse qui passe le plus souvent contre ses joueurs) ; un sur trois s'en
    va chaque été (`C_DEPART_COACH`) et tout ça part avec lui. Une semaine, le club joue son ADN
    62 % du temps (`C_PART_ADN`), et la tendance est la bonne réponse 72 % du temps
    (`C_TENDANCE`). La fiche adversaire dit leur jeu, ce que leur entraîneur y ajoute et ce que tes
    préparations contre eux ont donné : c'est la mémoire qui rend le pari jouable.
  - **Ton staff tient en une ligne** (« Ton staff : leur pressing tombe après une heure de jeu »), et
    il peut se tromper : `cJusteStaff()` = 60 % de base, +16 avec un analyste, +5 avec un adjoint, et
    ton jeu. Un bon staff a raison, un staff faible se trompe — et c'est le film qui le dit
    (`cPrepLigne()` : « ✅ leur pressing est tombé », « ❌ leur pressing a tenu », ou « 🤷 le plan
    était le bon ; l'exécution, non »). Les buts travaillés portent leur phrase dans le film
    (`cNoterButsTravailles()`).
  - **La réussite d'un plan défensif se juge à ce qu'on attendait**, et c'est la mesure qui l'a
    imposé : « zéro ou un but encaissé » ne validait le bon plan défensif que **39 %** du temps
    (offensif 72 %), donc le film disait « l'exécution, non » à un plan qui avait marché. On compare
    aux buts que le match promettait (`m.lam.e`) : **63 % et 65 %**.
  - **Avancer un chantier** (`CTRAVAUX` : le pressing, les coups de pied arrêtés, intégrer le gamin,
    la condition) : cinq points de jambes (`C_CH_FR`), rien samedi, et ça paie **dans tous les
    matchs d'après**. Un chantier devient **opérationnel à 55** (`C_CH_PALIER`, `chEff()` : il ne
    rend que 30 % de son effet avant, puis 70 à 100 %) ; l'écran dit combien de séances il reste
    pour y arriver, puis combien de semaines il tient sans entretien.
    Rendement décroissant (`C_CH_GAIN` × (1 − niveau)), s'oublie de 3 % par journée, un plafond. Un
    chantier appartient à un club (on repart de zéro en changeant) et **passe l'été à 75 %**.
    `cChForce()` en fait de la force (pressing jusqu'à 1,2, arrêtés 0,5) ; la condition entre dans
    `cCondition()` ; le gamin progresse plus vite.
  - **Souffler** : onze points de jambes. `cJambes()` fait payer les jambes vides plus qu'elles ne
    rapportent pleines (`(fr−80)×.022 − max(0, 40−fr)×.045`) : **toujours préparer doit échouer**.
  - **L'entraîneur progresse par l'expérience**, plus par les séances (`cExperience()`, `C_EXP` = .5 :
    chaque match apprend un peu, d'autant moins qu'on est près du plafond).
  - **LE CALIBRAGE, MESURÉ AU BANC D'ESSAI** (21/12/2026, 60 carrières par politique, deux saisons,
    points par match saisons remerciées comprises, erreur-type 0,04 à 0,06). Première version
    (sûr 1,5/0,6, pari 2,8/−0,8, dix points de jambes pour préparer, **deux** pour un chantier) :
    « toujours un chantier » était la meilleure ligne de la première saison (**0,89**) et préparer ne
    rapportait rien de mesurable — un chantier à deux points de jambes était gratuit. Après :
    | politique | pts/match saison 1 | saison 2 |
    |---|---|---|
    | toujours préparer | 0,66 | 0,86 |
    | toujours un chantier | 0,66 | 0,96 |
    | toujours souffler | 0,90 | 0,94 (rien de construit) |
    | préparer, souffler | 0,88 | 1,04 |
    | parier, chantier, souffler | 0,86 | **1,16** |
    | chantier, chantier, préparer, souffler | 0,89 | 1,01 |
    **Chaque politique pure perd quelque part** : préparer toujours et construire toujours tombent à
    0,66 la première saison et souffler toujours ne laisse rien. **Correction du 21/12/2026** :
    « passe derrière les mélanges dès la deuxième » était trop fort. Re-mesuré sur **quatre saisons,
    150 carrières par ligne** : à la quatrième, toujours souffler fait **1,12 ± 0,04** point par
    match, « chantier, souffler » 1,22 ± 0,04 — l'écart vaut deux erreurs-types et demie, donc les
    mélanges passent devant, mais de peu.
  - **Un « gel » du banc qui n'était pas le jeu.** Les bancs de l'entraîneur·euse tombaient en panne
    de mémoire. Mesuré à part : **140 carrières d'affilée** dans une seule page, tas stable à
    **4 à 5 Mo**, 150 à 590 ms par carrière, zéro erreur. C'était l'outillage de la sonde (le
    débogueur branché, une seule évaluation géante, deux bancs en parallèle), pas une fuite du jeu.
  - **Vérifié** : invariants du coach sur une carrière avec semaines et consignes au hasard — score =
    film **0 écart**, **0 but hors du terrain**, 0 note fausse, zéro erreur ; `tests/simulate.js` →
    `ERRORS: none`. **Aucune migration** (`VERSION` reste à 15 : un club sans `stylesClubs` reçoit
    son ADN et un entraîneur au premier passage).

- **LA FICHE ADVERSAIRE REMPLACE LE CLASSEMENT SUR L'ÉCRAN DE LA SEMAINE** (le propriétaire,
  21/12/2026 : « mon positionnement, je le connais grâce aux infos qui sont en haut ; quand je vais
  sur le classement, c'est surtout pour chercher la position de l'adversaire »). `ficheAdvHTML()`,
  dans les deux modes : chez vous ou chez eux, sa place et ses points, sa forme en mots
  (`serieMots()`) et son élan (`direElanAdv()`), ses trois hommes forts nommés avec leur poste, puis
  le classement **autour de lui et de toi** (mini-tableau, `…` entre les deux). Le classement complet
  reste dessous, replié.

- **LA SAISON PASSÉE RESTE LISIBLE APRÈS L'ÉTÉ** (même jour : « voir les stats de mes joueurs » au
  mercato). Les compteurs repartent à zéro chaque été, donc au mercato d'été — le moment où l'on
  choisit qui vendre — tout l'effectif affichait « — » et « 0 m ». `garderSaisonPassee()` (moteur.js)
  photographie la saison avant la remise à zéro (`j.prev` : matchs, moyenne, buts, passes), dans les
  deux modes ; tant qu'un joueur n'a pas rejoué (`sansSaison()`), sa tuile montre sa moyenne de
  l'an dernier en italique grisé, « 31 m l'an dernier », ses buts et ses passes, et les tris par note
  et par buts la lisent (`noteTri`). Une recrue n'a pas de photo : elle n'a pas joué pour toi.

- **LE BANDEAU DU MERCATO DIT CE QUI RESTE, ET LES DOSSIERS ONT UNE COULEUR** (le propriétaire,
  21/12/2026 : « mettre tant de millions pour tant de millions restants pour la masse salariale, on
  peut juste laisser le delta » ; « un code couleur pour les joueurs… et une couleur pour le joueur
  sélectionné » ; « je peux dépasser ma masse salariale ? » ; « une petite distinction salaire et
  transfert » ; « pourquoi il y a un grand espace entre les salaires et l'effectif ? »).
  - **Trois cases nommées** : *Transferts* (ce qu'on peut payer à l'achat), *Salaires* (la marge
    disponible, et non « X sur Y ») et *Effectif*. La barre jaune est retirée, l'écart entre les cases
    resserré.
  - **On peut dépasser, un peu** : la direction tolère **14 %** au-dessus du plafond
    (`C_TOLERANCE_MASSE`, `cPlafondDur()`) et l'écran le dit, au lieu de laisser croire que le
    plafond était un mur.
  - **Cinq crans de couleur** face à ton onze au même poste (`cCranNiveau()` : très au-dessus,
    au-dessus, au niveau, un cran sous, bien en dessous), avec une légende ; la phrase de la fiche
    (`MOTS_CRAN`) lit le même cran, donc les deux ne peuvent pas se contredire. Le dossier ouvert
    porte une pastille dorée.

- **TROIS RETOUCHES DU MERCATO** : « Négocier » dit ce qu'il propose et le risque (« 1,2 M€ · il
  peut raccrocher ») ; « Recruter » bloqué dit pourquoi (« bloqué : voir ci-dessus ») ; « Le mercato
  des autres » montre six mouvements et replie le reste.

- **« TOUT RÉUSSIT SI JE FAIS LES BONS CHOIX » : MESURÉ, NON** (le propriétaire, 21/12/2026 :
  « j'ai pas envie de prendre une direction dans laquelle, si je fais tous les bons choix, il y a
  tout qui réussit »). Banc d'essai sur quatre saisons, 150 carrières par ligne, points par match à
  la quatrième : toujours souffler **1,12 ± 0,04**, un joueur « malin » qui lit l'adversaire
  **1,14**, le même qui sait en plus quelle réponse est la bonne **1,19**, et un **oracle** qui sait
  tout, alterné avec chantiers et récupération, **1,23 ± 0,04**. Tout savoir rapporte donc environ
  **+0,1 point par match** sur ne rien faire, et l'oracle se fait encore remercier. Le risque est
  plutôt l'inverse : les choix de la semaine pèsent peu. (Les pourcentages de renvoi de ce banc ne
  sont pas encore vérifiés : ne pas les citer.)
- **« SOUFFLER » DEVIENT UNE SEMAINE DE RÉCUPÉRATION** (même jour : « plutôt que dire qu'il passe
  deux jours à la maison… l'idée, c'est de se concentrer sur la récupération »). Seul le texte
  change ; les onze points de jambes restent.
- **LES DOSSIERS DU MERCATO D'ÉTÉ PORTENT LA SAISON PASSÉE** (« c'est bien si on a les stats de
  l'année d'avant, comme ça on peut se baser sur des données ») : `cSaisonCible()` /
  `cSaisonCibleHTML()` — matchs, moyenne, buts, passes de l'an dernier. Mesuré : **41 dossiers sur
  41**.
- **UNE TUILE D'EFFECTIF EN TROIS LIGNES, SANS « … »** (« certaines cases ont trois petits points,
  on n'a pas l'info complète » ; « sur la même ligne le nom, le nombre de matchs et l'âge… retirer
  les matchs en réserve, ça n'a pas trop d'impact… deuxième ligne les stats, troisième la valeur
  marchande et le salaire »). `tuileEffHTML(x, o)`, partagée par l'effectif de la semaine et
  l'onglet Vendre (qui passe à une colonne, `.lineup.rangs`). Le compte de la réserve est retiré.
  Mesuré : 132 tuiles, aucune coupée, aucune qui déborde ; à 390 px, zéro texte coupé.
- **L'ONGLET « TON CLUB » DANS LES OFFRES** (« ce serait bien qu'il y ait les informations de mon
  contrat avec mon club actuel dans les propositions… et que celle-là aussi elle puisse être
  négociée plutôt que de repartir dans un nouveau club »).
  - **Coach** : sous contrat, la première pastille est **✍️ Ton club** (`cOffreActuelle()`, posée
    par `cGenererOffres` et, pour une sauvegarde arrêtée sur cet écran, par `cAssurerActuelle()`) :
    la division, ce qu'on te demandait et où tu as fini, ton salaire d'aujourd'hui et celui pour
    rester, puis la même négociation que les autres offres. **Ton club ne raccroche pas, il
    refuse** : un refus coûte 6 de confiance au président et l'offre reste (`refusMaison()` dans
    `negocier()`). Sa bonne volonté suit le président (`.45 + (président − 50) × .012`) ; partie à
    .3, la clause était refusée 7 fois sur 7. Chaque autre offre rappelle ce que ton club propose
    pour rester. **Le salaire pour rester se renégocie à partir du tien** (`cSalaireRester()`, la
    règle du joueur·euse : à mi-chemin, jamais plus de 20 % de baisse) — recalculé de zéro, une
    descente le divisait par deux (568 k€ → 283 k€, vu à l'écran).
  - **Joueur·euse, d'abord une ligne, puis le même onglet** (le propriétaire, 21/12/2026 : « oui,
    rends-le négociable en mode joueur aussi »). Sous contrat, deux onglets : **📞 le club qui
    appelle** (une offre à la fois, la règle du joueur·euse reste) et **✍️ Ton club** (`offreClub()`,
    `voirOffreClub()`), avec la division, ta saison, la hausse ou la baisse, ce que le club pense de
    toi, puis la même négociation. Si personne n'appelle, l'écran ouvre directement sur ton club.
    Sa bonne volonté suit la jauge du club (`.45 + (club − 50) × .012`) ; un refus lui coûte 6, une
    hausse obtenue 5, et la clause « une place promise » donne +10 au coach. Le salaire pour rester
    part de `salaireRester()`. L'ancien bouton « Rester à » de l'onglet entrant disparaît (doublon).
    Mesuré, 10 carrières × 10 saisons : 90 étés sous contrat (12 sans appel), demander plus **21 /
    15 / 2** (accepté / moitié / refus), la clause **15 / 14**, 73 maintiens et 17 départs, **zéro
    erreur et zéro rendu douteux**, le salaire posé = celui négocié.
  - Mesuré, 110 étés de coach : ton club, à qui on demande plus, accepte **7** fois, coupe la poire
    en deux **5**, refuse **3** ; la clause passe **6 fois sur 11** ; **zéro rendu douteux**, l'onglet
    toujours en tête sous contrat et jamais quand on est libre, le salaire posé = celui affiché.
- **TRIER UN TABLEAU NE REMONTE PLUS EN HAUT DE LA PAGE** (« si je veux changer l'ordre des notes…
  ça va me remonter tout en haut de la page, après je dois redescendre à chaque fois »).
  `rendre()` remonte en haut, ce qui est juste quand on change d'étape. `rendreSurPlace()` garde le
  bouton touché à la même hauteur à l'écran (retrouvé par son `onclick` ; retenu au clic, Safari ne
  donnant pas le focus à un bouton touché) et l'état des blocs repliés. Branché sur les tris de
  l'effectif et de l'onglet Vendre, le filtre par poste, les onglets des offres et des dossiers,
  l'approche du coach, l'attitude du joueur·euse, « Non, je continue » et le poste et l'année de la
  création. Mesuré dans le navigateur : le bouton reste au pixel près, dans les deux modes.
  *Piège de mesure* : un bouton caché sous le bandeau collant du mercato fait défiler l'outil de
  test lui-même.

- **UNE DEMANDE VAUT PLUS QUE LE MARCHÉ** (le propriétaire, 21/12/2026, sur Chelsea qui voulait
  Esteves pour 5,1 M€ quand sa tuile disait 5,2 M€ « à la vente » : « même s'ils refusent, moi je
  peux le revendre même plus cher de mon côté »). Deux défauts. (1) Vendre soi-même créditait
  **tout** le prix, alors qu'une demande passait par la part du club et le plafond de l'enveloppe :
  toute vente passe désormais par la même porte (`cPrixVente()`, `cNetVente()`,
  `cEncaisserVente()`), et la tuile dit « pour ton budget », le montant net. (2) Une demande était
  tirée autour du prix du marché (×0,9 à ×1,15) : elle paie maintenant **12 à 40 % au-dessus**
  (`C_PRIME_DEMANDE`), et **la prime passe au-dessus du plafond** — sans ça, une fois l'enveloppe
  pleine, les deux rapportaient la même somme (mesuré : 20 demandes sur 59). Les demandes se tirent
  sur l'année qui commence (le prix du marché dépend de l'année ; tirées la veille, elles pouvaient
  tomber sous lui). La demande affiche ce qu'une vente à la main rapporterait. Mesuré, 96 saisons
  de coach : la demande rapporte plus que la vente à la main **76 fois sur 78** (les deux autres :
  des joueurs à quelques milliers d'euros, écart perdu à l'arrondi), ratio au prix du marché 1,11 à
  1,50, crédit = montant affiché à chaque fois, zéro erreur.
- **LE BANDEAU DE LA VIE** (même jour : « garder la ligne du haut comme on a fait pour le
  mercato… le montant que je vais gagner cette année, ce que j'ai de côté, ce que j'ai construit…
  et après le reste défile en dessous »). `vieBandeauHTML()` (partagé), collant en haut de l'écran
  de la vie et de la trêve, dans les deux modes : ce que la saison rapporte (ou l'avance versée à
  la trêve), ce qu'on a de côté, ce qu'on possède en icônes avec son coût par an, ce qu'on a
  construit en icônes. Il remplace les trois tuiles, la liste « Ce que tu as déjà construit » et la
  phrase d'ouverture de la boutique, qui disaient la même chose. Sur l'écran de la vie, **le choix
  de l'année passe avant la boutique**.
- **LE DÉCOMPTE QUITTE « TA SITUATION »** (le propriétaire, 21/12/2026, capture à l'appui : « Payé
  de ta poche, faut retirer les encore x journées pour qu'elle disparaisse »). « Encore 15 journées »
  changeait chaque semaine, donc la case remontait **toutes les semaines** dans « Ce qui a bougé »
  (`sitCourte()` compare les phrases). Le décompte est retiré des cases « Payé de ta poche »
  (entraîneur·euse) et « Pour six mois » (joueur·euse) ; il reste dans la boutique, où l'on décide
  d'acheter. Mesuré, 14 semaines par mode après un achat : la case n'est en tête **qu'une fois**, la
  semaine de l'achat.

- **DEUX CHANTIERS REVUS : LA COHÉSION ET LES JEUNES** (le propriétaire, 21/12/2026 : « on peut
  plus entraîner les lignes vu qu'il n'y a plus d'entraînement de vestiaire » ; « plutôt
  qu'intégrer un gamin, est-ce qu'on n'intégrerait pas plusieurs ? »).
  - **La cohésion** (`cohesion`, cinquième chantier) : opérationnelle, elle fait monter les trois
    lignes chaque semaine (`C_COH_SEM`) et grossit ce qui les rapproche, en amortissant ce qui les
    éloigne (`C_COH_AMP`, dans `cBougerLigne()`). Mesuré, 40 saisons : lignes médianes **53 → 61**.
  - **Intégrer les jeunes** porte sur les trois plus jeunes de vingt-deux ans ou moins
    (`cJeunesChantier()`, `C_CH_JEUNE_GAIN` = .3 chacun) ; le gamin qui monte garde sa croissance
    de base (+.3 par semaine). Mesuré avant : le chantier ne valait que +4 de niveau à un seul
    joueur. À .6 par jeune, il valait +35 au total (trop) ; à .3 : **+20 au total** (+4 au gamin, +8
    à chacun des deux autres). Le chantier appartient au club : un départ ne le remet plus à zéro.
  - **On ne peut pas tout tenir** (calculé) : quatre séances d'affilée mènent un chantier au palier,
    le maximum pratique est ~85, et chaque chantier perd 3 % par semaine. En alternant deux semaines
    de chantier et une de récupération, on tient **trois chantiers opérationnels** en fin de saison,
    quatre seulement en ne récupérant jamais — jamais les cinq.
  - Aucune migration : une sauvegarde sans `cohesion` part de zéro.

- **DOUZE SITUATIONS DE MATCH DE PLUS POUR LE COACH, ET ELLES NOMMENT QUELQU'UN QUI JOUE** (le
  propriétaire, 21/12/2026 : « dans le mode coach… on a moins de faits de match… c'est souvent le
  même, la 88ᵉ, est-ce que vous musclez derrière… et votre meilleur joueur, il court pas depuis
  10 minutes », puis « code les douze situations »). Mesuré avant, 1 256 matchs : **18 situations
  par saison, dont 68 % pour deux d'entre elles** (« l'arbitre » et « il ne court pas »), parce
  qu'elles étaient applicables huit matchs sur dix.
  - **Douze nouvelles** (`CMOMENTS`) : leur buteur qui a déjà marqué (`danger`), un jaune tôt
    (`jaune_tot`), l'égalisation tardive (`egalise`), ils passent à trois devant (`trois_devant`),
    le groupe cuit (`cuits`), un coup franc et qui le tire (`coup_franc`), la pelouse lourde
    (`pelouse`), l'échauffourée (`echauffouree`), un des leurs sort sur civière (`blesse_eux`), le
    jeune entré qui rate tout (`jeune_rate`), ils jouent la montre (`montre`), ton gardien grimace
    (`gardien`).
  - **Le tirage est pondéré** (`poids`) et **une situation qui parle d'un événement tombe juste
    après lui** (`minDe`, `cMinApres()`, `cEgalisation()`) : tirée à une minute au hasard,
    l'échauffourée ou le jeune qui rate ne sortaient presque jamais.
  - **Elles nomment quelqu'un qui est sur le terrain** : `cCx()` lit le onze à la minute
    (`cSurTerrain()`) — « il ne court pas » et « le stade siffle » nommaient parfois un joueur qui
    n'était pas là. **« Le sortir » le fait sortir pour de vrai** (`cPaireDe()`, `cSortir()` : son
    changement prévu est avancé, sinon un remplaçant de son poste entre), et l'écran dit qui entre.
    Une situation ne propose de sortir quelqu'un que si c'est possible.
  - **Un penalty ou un coup franc est marqué par celui qui le tire**, une minute après (`par`,
    `fixe`), et `cRejouerApres()` ne lui reprend plus son but. Le penalty s'accroche au penalty du
    film. Un but d'après dont l'auteur est sorti change de main (`cReprendreButeurs()`), et les
    situations d'après sont revalidées sur le nouveau score (`cRevaliderMoments()`).
  - **Le joueur nommé garde quelque chose** : sa forme (`joueur`) et sa rancune (`vexe`).
  - **Mesuré après, 40 saisons, 1 254 matchs** : **23,5 situations par saison**, vingt familles
    tirées, la plus fréquente à **12,4 %** (coup franc, la montre, le gardien), « l'arbitre » et
    « il ne court pas » à **13,6 % à elles deux** ; score = film **0 écart**, **0 but marqué hors
    du terrain**, nombre de notes juste, **0 texte cassé**, 150 sorties demandées et **0 ratée**.
    Rechargement en pleine situation et vraie sauvegarde de la version en ligne arrêtée sur une
    situation : reprise et saison finie, zéro erreur. Aucune migration.
  - **Ce qui reste** : un penalty du film qui ne tombe pas sur une situation reste sans suite côté
    coach (« Penalty pour X » et rien), comme avant ; l'égalisation tardive est rare (0,4 %) parce
    que le football l'est.

- **UN FAIT DE MATCH ET SON BUT TIENNENT SUR UNE LIGNE** (le propriétaire, 22/12/2026, capture à
  l'appui : « j'ai pas 3 buts sur ce match »). Il en avait deux, et le compteur le disait ; mais le
  film montrait « Ton but » à la 32ᵉ puis, à la même minute, « 🎯 Frapper — Au fond. » : deux lignes
  pour un seul but, qui se lisaient comme trois. `ecrireFait()` marque ce qu'il écrit (`e.fait`,
  l'identifiant du fait) et `filmHTML()` pose le fait en légende de son événement (« ⚽ Ton but —
  Reprendre de volée — Lucarne. »). Un fait sans événement garde sa ligne. Mesuré, 816 matchs :
  un ⚽ par but **816 fois sur 816**, 315 faits joués, chacun sur **une** ligne, 93 fusionnés, zéro
  rendu douteux. Aucune migration : un match d'avant garde ses deux lignes.

- **« CE QUI A BOUGÉ » VOIT LA FRAÎCHEUR ET TON RANG** (le propriétaire, 22/12/2026 : « on voit
  jamais si ma fraîcheur est modifiée… si je suis passé de troisième à quatrième dans la
  hiérarchie »). Trois causes : on ne comparait que les **phrases**, or une phrase est une bande
  (la fraîcheur perd quinze points sans quitter « En jambes ») ; le rang au poste n'était **pas
  une case**, donc jamais comparé ; et l'affichage s'arrêtait à six cases, prises dans l'ordre de
  la fiche (les jauges d'abord). Une case porte maintenant un nombre caché (`chiffreSit()`,
  jamais affiché) : s'il a bougé d'un seuil, elle remonte avec la direction en mots (« Plus frais
  que la semaine dernière », « Tu passes de 3ᵉ à 2ᵉ »). Rang, fraîcheur, mental, ta ligne, les
  jauges et les tiens ; tri par importance (`prio` : ta place, puis la fraîcheur) ; huit cases au
  plus. `rangOrd()` écrit « 1er ». Mesuré, 528 semaines de joueur·euse : rang changé **67 fois,
  vu 67** ; fraîcheur changée de 6 points ou plus **138 fois, vue 138** ; zéro rendu douteux. Mode
  entraîneur·euse rendu sur 30 semaines, zéro erreur (seule la limite passe de six à huit). Aucune
  migration : une photo d'avant ne porte que des phrases et se lit toujours.

- **UNE ANNÉE DE VIE NE PREND PLUS TOUT LE COMPTE** (le propriétaire, 22/12/2026 : « faire venir
  les proches quand c'est l'été, ça prend tout ton argent, et profiter, ça prend tout ton argent…
  c'est sûrement proportionnel à ce qu'on gagne, mais que ça prenne tout, c'est beaucoup »).
  Le prix suit toujours ce qu'on gagne (joueur·euse : les tiens 30 %, en profiter 40 % de la
  saison ; entraîneur·euse : les tiens 30 %, le staff 30 %, se former 22 % du salaire), mais
  `prixVie()` le plafonne à **40 % du compte** (`PART_COMPTE_MAX`) ; quand le plafond mord, l'effet
  baisse d'autant (`f`, jamais sous la moitié) et les coûts (les tiens qu'on laisse) restent pleins.
  Le prix réel est affiché avant le clic (`ditAvecPrix()`). Mesuré, 6 + 6 carrières de 14 saisons :
  « en profiter » prenait tout le compte **5 fois sur 24 → 0**, part médiane du compte **42 % →
  26 %** ; les tiens côté coach **2 sur 24 → 0** ; zéro erreur. Aucune migration.

- **LE PLUS DÉCISIF NE FINIT PLUS DERNIER** (le propriétaire, 22/12/2026, rapport à l'appui :
  « on a gagné 2-1, j'ai mis un but et une passe D, et j'ai 5,6, la note la plus basse de
  l'équipe »). Décomposé : victoire amortie contre plus faible (+0,28), but +1, passe +0,4,
  mais un centre raté sur coup franc −1,71 et un creux de forme −0,75. Mesuré, 2 047 matchs :
  avec deux contributions ou plus **et un fait raté**, médiane **7,1** et moitié basse des tiens
  **31 %** (8,5 et 3 % sans fait raté). `amortiDecisif()` : chaque but ou passe décisive retire un
  tiers du coût des faits ratés (`1/(1 + .5 × contributions)`). Mesuré après : **8,1**, moitié
  basse **10 %**, dernier 1 % ; sans contribution rien ne change. Aucune migration.

- **LES SALAIRES DU COACH REVIENNENT SUR TERRE** (le propriétaire, 22/12/2026 : « la masse
  salariale du Real Madrid est à 500 millions, et j'ai des joueurs qui peuvent avoir des
  prétentions salariales de genre 80 millions »). La cause : la courbe des salaires est convexe
  et multipliée par la richesse du club, puis par ×4 d'affichage depuis le 05/10 ; et le plafond
  comptait les vingt-deux joueurs au niveau d'un titulaire. `salaireDe()` prend un sixième
  paramètre `compresse` : au-dessus de `SEUIL_SAL` (1,5 en interne) le salaire suit une racine
  (`haut()`), donc **rien ne change pour un club moyen** et seul le haut se tasse. Le mode
  entraîneur·euse l'utilise partout (salaires, valeur, dossiers) ; le joueur·euse non (sa
  boutique est calibrée sur la courbe actuelle). `cPlafondBase()` compte onze joueurs au niveau du
  club et onze huit points en dessous. Mesuré, 8 carrières de 16 saisons, grands clubs depuis
  2018 : le mieux payé **57 → 26 M€** de médiane (max **126 → 49**), masse salariale **411 → 298
  M€** (max **1 422 → 688**), plafond max **2 246 → 828 M€**, la plus grosse valeur **199 →
  122 M€** (max **439 → 214**), budget de transfert **136 → 74 M€** et prix du plus cher dossier
  **163 → 103 M€**. Aucun plafond dépassé à l'ouverture d'été ; l'hiver, la progression des
  joueurs pousse la masse au-dessus de la tolérance **3 fois sur 123** (avant : 4 au-dessus du
  plafond sur 122). Zéro erreur, zéro rendu douteux. Aucune migration : le plafond est figé pour
  la saison en cours et se recalcule à la suivante.

- **TOUTES LES STATS DANS LES TUILES ET LES DOSSIERS DU MERCATO** (le propriétaire, 22/12/2026 :
  « t'as laissé que les buts et les passes décisives… les minutes de jeu… les cartons… remettre
  toutes les infos »). Au mercato d'été, la saison courante est vide, donc les tuiles lisaient la
  photo de l'an dernier (`j.prev`), qui ne gardait que matchs, moyenne, buts et passes. Elle garde
  maintenant jaunes, rouges et minutes (`garderSaisonPassee()`), `statsJoueurHTML()` lit la même
  liste sur la saison en cours ou sur la photo, et le tri par minutes aussi. Les dossiers
  (`cSaisonCible()`) tirent minutes et cartons **après** le reste, donc ce qu'ils disaient déjà ne
  change pas. Vérifié sur trois saisons de coach : 22 tuiles sur 22 avec leurs stats l'été (sauf
  dans un club qu'on vient de rejoindre, où personne n'a joué pour toi), zéro rendu douteux. Une
  photo d'avant ce lot n'a que buts et passes ; le reste revient l'été suivant.

- **L'ARGENT D'UN CLUB SUIT SES RECETTES ET SES OBJECTIFS, PLUS SON EFFECTIF** (le propriétaire,
  22/12/2026 : « la masse salariale et le budget de transfert, si pour les meilleurs clubs elle fait
  que monter, ça crée un déséquilibre… dans la vraie vie elle se calcule en fonction des recettes du
  club, de l'investissement du propriétaire », puis : « si une équipe atteint son objectif… ça
  maintient sa masse salariale ; si elle surperforme… budget transfert et masse salariale en plus ;
  et les trophées… au moins les quarts de la coupe, passer le premier tour de la Coupe d'Europe… si
  c'est partiellement atteint, un aspect diminue et un aspect augmente »). Mesuré avant : le plafond
  partait de la masse héritée ×1,12 chaque saison, et la masse suivait la courbe convexe des joueurs —
  cinq points de mieux dans l'effectif triplaient les salaires, donc un club qui gagne voyait son
  plafond grimper sans fin (masse/base **3,4 à 7** après quatre à huit ans).
  - **Les recettes d'un club** (moteur.js, `noterRecettes()`, chaque été pour tous les clubs) :
    `rec`, ses résultats récents (lissés, la place compte, le titre en plus), et `proprio`, son
    propriétaire (un sur cinq investit, un sur huit se sert, retiré 6 % des étés). `cRecettes().st`
    = ancre + rec + proprio : la **stature** du club, ce qu'il peut payer.
  - **Un salaire se compare à la stature** (`cSalDe()`) : celui d'un joueur au niveau du club, puis
    ×2 tous les dix points au-dessus (`C_SAL_ECART`), avec la courbe d'âge (`ageSal()`, extraite de
    `salaireDe()`). La masse salariale (`cMasse()`) et les salaires des dossiers en découlent.
    `cPlafondBase()` est la masse d'un effectif normal pour cette stature.
  - **Les objectifs décident de l'argent de l'été suivant** (`cResultatsSaison()`, au bilan).
    `cPoserObjectif()` pose aussi un objectif de **coupe** (`S.objCoupe` : les huitièmes, les quarts
    ou les demies selon le rang de l'effectif) et d'**Europe** quand on y est (`S.objEuro` : sortir
    des poules, ou les demies pour un des deux plus gros). Le championnat décide de la masse :
    tenu → **au moins maintenue** (+3 % par place de mieux), manqué → −4 % par place. Le budget de
    transfert lit tout : championnat ±5 % par place, coupe tenue +10 % et plus, manquée −12 %, Europe
    +15 % ou −15 %, un trophée en plus. Et **la règle « partiellement atteint »** est forcée dans les
    deux sens : championnat manqué mais une coupe tenue → le budget monte malgré tout ; championnat
    tenu mais une coupe manquée → le budget baisse. La masse est bornée entre 0,85 et 1,7 fois la
    base. Rangé dans `S.finances` (le nom `S.fin` était déjà pris par la fin de carrière), remis à
    zéro quand on change de club, appliqué par `cPoserPlafond()` au début de la saison suivante.
  - **À l'écran** : la fiche dit les objectifs de coupe et d'Europe pendant la saison
    (`cDireObjectif()`) ; le bilan a un bloc **Ce que la saison rapporte au club** (chaque objectif,
    ✅ ou ❌, et ce que ça fait à la masse et au budget, `cFinancesBilanHTML()`) ; le détail du budget
    du mercato rappelle ce que la saison passée a rapporté et ce que le club gagne (`cMotRecettes()`).
  - **Mesuré**, 10 carrières de 14 saisons : masse/base **0,82 à 1,18** pendant les cinq premières
    années au même club (contre 3,4 à 7 avant) ; seuls les clubs qui réussissent huit ans de suite
    montent à 1,65. Objectifs : tout tenu → masse +4 à +13 %, budget **+31 à +63 %** ; rien tenu →
    masse −11 à −18 %, budget **−27 à −42 %** ; à moitié → masse −6 à −9 %, budget +7 à +11 %. Zéro
    rendu douteux sur les bilans et les mercatos ; score = film **0 écart**, **0 but hors du terrain**
    sur 938 matchs ; `tests/simulate.js` → `ERRORS: none`.
  - **Aucune migration** : une sauvegarde d'avant n'a ni `finances` ni objectifs de coupe ; `cPlafond()`
    les pose au premier besoin sur l'effectif qu'on paie. Vérifié sur une partie de la version en
    ligne reprise à la 17ᵉ journée, deux saisons jouées, zéro erreur.
  - **Ce qui reste** : le mode joueur·euse n'est pas touché (ses salaires gardent leur courbe), et un
    club qui réussit longtemps grossit encore (jusqu'à 1,7 fois la base) — c'est voulu, mais le plafond
    se règle là si l'écart redevient trop grand.

- **« DÉJÀ PRIS N FOIS » N'EST PLUS ÉCRIT SOUS LES OPTIONS DU COACH** (le propriétaire,
  22/12/2026 : « tu peux retirer les vous avez pris cette décision x fois »). `cDireLasse()`
  renvoie `null` : la ligne disparaît des arrêts, des situations de match, de la trêve et de
  l'écran de vie. L'usure d'une option répétée (`cLasse()`, posée le 13/10) reste la même ;
  elle ne se dit plus avant le clic.

- **QUATRE RETOURS SUR LE COACH, ET UN STAFF QUI MONTE EN GAMME** (le propriétaire, 22/12/2026).
  - **Des offres toute l'année** (« il y a certains clubs qui virent leur entraîneur au cours de
    l'année… ils vont chercher des nouveaux coachs ») : un club qui renvoie le sien en cours de
    saison peut t'appeler (`cTirerAppel()`, écran `cappel`) — sous contrat aux journées 9, 17 et 24,
    libre aux journées 12 à 27. Accepter, c'est partir tout de suite (−8 avec la presse) ; refuser ne
    coûte rien. Mesuré : 0,40 appel accepté par renvoi, 0,30 appel par saison sous contrat. **Chaque
    offre dit tous ses objectifs** (championnat, coupe, Europe, `cObjectifsOffre()`), l'été comme en
    cours de saison. `cOrd()` écrit « 1er ».
  - **Le salaire du coach** suit la masse salariale : compressé au-dessus de `C_SAL_HAUT` = .8.
    Mesuré : **12 M€ dans un club de force 66 et plus, 6,6 % de la masse salariale**. Reste à décider :
    dans un petit club (force < 55) le coach touche 0,94 M€, à peu près la masse salariale entière de
    l'effectif *(réglé le 23/12/2026, voir plus bas)*.
  - **« Ce qui a bougé » dit ce que chaque départ a rapporté**, et une bonne saison fait monter le prix
    de vente (`cFormeVente()`).
  - **Un jeune du centre signe un premier contrat** (« dans un grand club ils arrivent avec des contrats
    à 2 millions ») : `C_PREMIER_CONTRAT` = .2 sur son salaire jusqu'à 22 ans.
  - **Le staff technique a trois niveaux** (« j'ai du budget, mais je peux pas recruter mieux ») : chaque
    rôle a un nom par niveau (un adjoint de confiance → un adjoint qui a déjà dirigé → un ancien
    entraîneur de haut niveau ; un recruteur → une cellule → un réseau jusqu'à l'étranger…), un salaire
    ×1 / ×1,8 / ×2,8 (`C_STAFF_SAL`) et un effet qui monte (`cStaffVal()`) : analyste .16/.22/.27 de
    justesse, adjoint .05/.07/.09, préparateur récupération ×1,14/1,21/1,27 et blessures ×.7/.58/.48,
    recruteur .35/.5/.62 de relais, analyste en situation de match .06/.085/.105. On monte d'un cran à la
    préparation de l'été (`cMonterStaff()`), sur l'enveloppe du club, et l'écran dit ce que le cran
    suivant change, ce qu'il coûte, ou ce qui manque. L'enveloppe grandit plus vite au-dessus de 60
    (+.03 par point) et plafonne à 2 au lieu de 1,4. Si elle baisse, on redescend d'abord d'un cran
    avant de renvoyer quelqu'un. Mesuré, 6 carrières de 14 saisons : somme des niveaux **1,4** sous 50
    de force, **5,1** de 62 à 68, **7,4 sur 12** au-dessus de 68 — un grand club ne paie pas tout le
    monde au plus haut, il choisit. Zéro erreur, invariants du coach à zéro (score = film, buts hors du
    terrain, notes), `tests/simulate.js` → `ERRORS: none`. **Aucune migration** : un niveau absent vaut 1.

- **LES SALAIRES TIENNENT AUX DEUX BOUTS, ET LE COACH A UN CONTRAT** (le propriétaire, 23/12/2026 :
  « tu me recommandes quoi pour le salaire des coachs dans les petits clubs et pour la durée du
  contrat ? Et côté joueur… est-ce que ça continue à monter infiniment pour les gros clubs ? », puis
  « fais les trois dans cet ordre et fusionne »).
  1. **Le joueur·euse a la même compression du haut que le coach** : `salaireDe()` passe par `haut()`
     sauf si on lui dit `compresse === false`. Mesuré, 6 carrières de 14 saisons depuis 2010 : salaire
     médian **0,5 M€ à 18-21 ans, 12 à 22-25, 14 à 26-29**, le plus haut d'une carrière **11 à 34 M€**
     (au lieu de grimper sans fin dans les grands clubs). La boutique, à prix fixes, ne bouge pas.
  2. **Un salaire minimum par division** (`salaireMin()`, `SAL_MIN_D1` = .12, `SAL_MIN_D2` = .035,
     modulé par l'âge, l'époque et le pays) : sous le niveau 50 la courbe tombait à zéro, donc un petit
     club payait tout son effectif quelques milliers d'euros. **Le salaire du coach devient une part de
     la masse salariale du club** (`cSalaireDe()` : 3,5 %, jusqu'à +2,5 points avec le palmarès, la
     presse ±15 %, plancher à 1,2 fois le minimum). Mesuré, 8 carrières de coach : dans un club sous 55
     de force, **0,49 M€ et 5,3 % de la masse** (contre 0,94 et 84 %) ; au-dessus de 66, **13,5 M€ et
     8 %**. Ce que ça coûte : un coach débutant est plus pauvre (compte 0,35 M€ au lieu de 1,2 au
     départ).
  3. **Le contrat du coach dure un à trois ans** (`S.ccontrat`, les saisons qui restent, celle en cours
     comprise ; décompté une fois par été dans `cOuvrirEte()`). Les offres d'été portent 1 à 3 ans
     (3 avec la promesse « on ne te juge pas en novembre »), les appels en cours de saison la fin de
     saison plus 1 ou 2 ans. **Viré, le club te doit 60 % du salaire des saisons qui restaient**
     (`C_INDEMNITE`), versé tout de suite et dit sur l'écran du renvoi. **Partir sous contrat, c'est
     être racheté** (`cRachat()`, 80 % du reste, au prorata en cours de saison) : l'offre le dit, le
     journal aussi. **Un an avant la fin, le président décide** (`cModeContrat()`) : à 45 de confiance
     et plus il prolonge (l'onglet « Ton club » propose deux ou trois ans), en dessous il ne propose
     rien et on finit l'année ; au terme, sous 55, le contrat n'est pas renouvelé et l'on est libre.
     Mesuré, 8 carrières de 14 saisons : l'onglet « Ton club » en mode *prolonge* 43 fois, *fin* 7,
     *en cours* 22 ; 15 renvois dont 12 avec indemnité ; 8 contrats arrivés au bout sans
     renouvellement ; 21 rachats ; durées signées 1 an ×15, 2 ans ×54, 3 ans ×30 ; zéro erreur, zéro
     texte cassé.
  - **Vérifié** : invariants du coach à zéro (score = film, buts hors du terrain, notes) ;
    `tests/simulate.js` → `ERRORS: none` ; staff par niveaux et anciennes sauvegardes rejoués.
    **Aucune migration** : une sauvegarde sans `ccontrat` vaut deux saisons de contrat.

- **LE PLAN DU COACH, LA MI-TEMPS, LES GESTES, ET UNE SEMAINE QUI SE LIT D'UN COUP D'ŒIL**
  (le propriétaire, 23/12/2026, milieu à Chelsea, ses quatre axes au plafond : il veut le plan de
  jeu du coach, des choix sur la façon de le jouer, et une tension entre suivre le plan et se
  montrer — « même si je peux pas faire un match à moi tout seul, faut que j'ai plus de
  possibilités de jeu » ; puis « profite pour améliorer ui/ux de la page du joueur, je passe
  encore beaucoup de temps à chercher les infos du joueur, fraîcheur par exemple »).
  - **Le coach a un plan pour chaque match** (`planDuCoach()`, gardé dans `S.planJ`), tiré de la
    manière de jouer de l'adversaire — l'ADN du club et la touche de son entraîneur, les mêmes
    que côté entraîneur·euse (`cStyleClub()`) — et de sa réponse habituelle. Il est **juste deux
    fois sur trois** (mesuré : 66 %). **Il l'explique selon sa confiance en toi** : clair à 55 et
    plus, flou à 40, vague en dessous (mesuré : 42 / 33 / 25 %). L'écran de la semaine le dit, et
    le résultat dit s'il a tenu (`planResHTML()`).
  - **Dans les faits du samedi, deux étiquettes** (`enrichirMoments()`) : 📋 *dans le plan*
    (une option de plus, 0,58 de base, rendue meilleure par un plan clair et juste, et qui pèse
    sur le score une fois sur trois quand le plan était le bon — elle rassure le coach, pas le
    stade) et ⭐ *pour toi* (l'option qui te met en avant : le stade et l'agent aiment, le coach
    moins, et beaucoup moins quand elle rate). Mesuré : le plan est proposé dans **40 %** des
    faits, l'option « pour toi » repérée dans **21 %**.
  - **La mi-temps est une décision** (`ecranMiTemps()`, `choisirMiTemps()`) quand tu es sur le
    terrain et que le match se joue (deux buts d'écart au plus) : jouer la consigne, demander le
    ballon, servir les autres. Mesuré : **0,74 par match joué**. *Aucune n'est gratuite* — la
    première version donnait +1,5 de confiance du coach à chaque mi-temps pour la consigne, et
    « lever le pied » repassait devant au banc d'essai (25,6 matchs contre 24,5) : la consigne
    coûte maintenant un peu de stade et ne paie le coach que si le plan était juste, servir les
    autres coûte l'agent, demander le ballon coûte le coach. Le gain de confiance de l'option du
    plan est descendu de 1,5 à 0,8 pour la même raison.
  - **Au plafond, on travaille un geste** (`GESTES`, `travaillerGeste()`) : deux par axe et par
    poste, appris en six bonnes séances. Un geste appris ouvre une option meilleure (+0,15) dans
    les faits qui l'appellent, et le sang-froid (mental) efface le coût de la pression. Mesuré :
    l'option geste apparaît dans **30 %** des faits, et une carrière en a sept ou huit sur huit
    après quatre ou cinq saisons. « Ta situation » a une case **Tes gestes**.
  - **Une bande d'état en tête de la semaine** (`etatHTML()`) : fraîcheur, corps, mental, ta
    place, le coach et son plan, en mots et en couleur, avec une flèche quand ça a bougé.
    « Ce qui a bougé » ne répète plus ce que la bande montre déjà.
  - **UN BUG ANCIEN, ET C'EST LE PLUS GROS DU LOT** : écouter sa cuisse dans un fait de match
    posait la blessure comme un **objet** au lieu d'un nombre. L'écran affichait « [object
    Object] journée d'absence », et surtout le compte à rebours ne savait pas décrémenter un
    objet : **le joueur restait à l'infirmerie jusqu'à la fin de la saison**. Mesuré au banc
    d'essai, sur la version en ligne avec ce seul correctif : **21,0 → 23,7 matchs par saison**
    (quartier·D, deux séances puis un repos). C'est tout l'écart entre la version en ligne et
    celle-ci ; le plan, les faits et la mi-temps, désactivés un par un, ne bougent les matchs que
    dans le bruit. Et « de le » / « de les » s'écrivent « du » / « des » (`deNom()`).
  - **Vérifié** : banc de la semaine à 150 saisons par ligne — « toujours lever le pied » n'est
    le meilleur nulle part ; académie·M matchs « le mental » 25,7±0,40 / trace « ton poste » +7,1 ;
    quartier·D matchs « deux séances » 24,5±0,43 / trace « le physique » +10,3 ; étranger·A la
    technique est nominalement devant sur les deux (23,8 et +9,8) mais à 0,4 match de « deux
    séances », dans l'erreur-type, comme aux mesures précédentes de ce croisement. 2 176 matchs :
    score = film **0 écart**, 0 but hors du terrain, 0 note fausse, **0 texte cassé** ;
    `tests/simulate.js` → `ERRORS: none` ; 4 carrières par mode sur 10 saisons, zéro erreur ;
    **aucune migration** (`VERSION` reste à 15 : un match sans `plan` n'en a pas) — vérifié sur une
    vraie sauvegarde de la version en ligne arrêtée sur un écran de résultat, et sur deux parties
    reprises en semaine et à la trêve, deux saisons entières jouées.

- **UNE RECRUE QUI RÉCLAME PLUS, ON PEUT LUI RÉPONDRE — ET CE QU'ON SIGNE COMPTE VRAIMENT** (le
  propriétaire, 23/12/2026 : « j'ai plein de joueurs qui demandent une augmentation de salaire pour
  signer. Mais moi, je peux pas négocier une baisse de salaire… libre à eux de refuser. Libre à moi
  aussi de refuser leur augmentation, mais je peux pas. Il n'y a pas de couper la poire en deux, il
  n'y a pas de refuser »). Au mercato du coach, une seule tentative par dossier
  (`cRepondreSalaire()`), et chaque réponse peut le faire partir :
  - **quand il réclame plus** : ✂️ *couper la poire en deux* (il accepte **83 %** du temps, part
    17 %) ou ✋ *refuser la hausse* (il revient à son salaire **49 %**, coupe la poire en deux 26 %,
    part **25 %**) ;
  - **quand il ne réclame rien** : 📉 *proposer moins de salaire* (−15 % une fois sur cinq, −7 % la
    moitié du temps, il part une fois sur quatre). Jamais pour un gamin du centre, et **jamais sous
    le minimum de la division** (`cSalMinDe()`) : le bouton disparaît quand on y est déjà.
  Ton réseau et la direction (`cRelais()`) rendent le joueur plus conciliant, un ancien joueur à toi
  bien plus. Mesuré sur 300 tentatives par réponse.
  - **UN DÉFAUT PLUS ANCIEN, TROUVÉ EN MESURANT** : le salaire d'un joueur signé était toujours
    recalculé par `cSalDe()` (niveau, stature du club, âge). Tout ce que le dossier affichait —
    l'augmentation qu'il réclamait, la baisse obtenue — **disparaissait à la signature** : c'était
    décoratif. `j.salX` garde maintenant l'écart négocié (×0,6 à ×1,8), appliqué **après** le
    minimum de la division, et il se rapproche du marché d'un tiers chaque été (`cOuvrirEte()`,
    ×0,6 de l'écart) : un contrat se renégocie avec le temps. Mesuré : salaire payé = salaire
    affiché sur 224 signatures (10 à moins de 1,1 % d'écart, l'arrondi d'affichage).
  - **Vérifié** : les trois boutons rendus à 430 px sans texte cassé ; `tests/simulate.js` →
    `ERRORS: none` ; carrières de coach avec mercatos, zéro erreur ; **aucune migration** (un joueur
    sans `salX` est payé au prix du marché, comme avant).

- **LA COUPE ET L'EUROPE SE JOUENT COMME LE SAMEDI** (le propriétaire, 24/12/2026 : « étant donné
  que la Coupe et l'Europe, c'est devenu un objectif à part entière, il faut qu'on puisse jouer le
  match à part entière aussi, comme les matchs du week-end »). Le mercredi était simulé en un coup
  (`jouerAnnexe()` / `cJouerAnnexe()`) ; il passe désormais par le même moteur que le samedi.
  - **Joueur·euse** : `lancerMatch(info)` pose `m.mer` ; faits de match, mi-temps et film comme un
    samedi, puis `trancherMer()` (prolongation ou tirs au but sur un nul, jamais en poules
    d'Europe), `finMercredi()` et l'écran de résultat avec la suite (qualifié, éliminé). Les
    compteurs de saison de l'effectif ne comptent toujours que le championnat.
  - **Entraîneur·euse** : `cLancerMatch(info)`, situations de match et consignes comme un samedi,
    puis `cFinMercredi()` ; la rotation et les jambes qui restent sont toujours dites.
  - **Un nul se tranche au coup de sifflet final**, pas au coup d'envoi : tiré au coup d'envoi côté
    coach, les consignes réécrivaient le score et la séance ne tombait que **3 fois sur 37 nuls**.
  - Le banc d'essai (`SIM`) garde l'ancienne simulation du mercredi, donc il ne bouge pas.
  - **Mesuré** : joueur·euse, 6 carrières × 8 saisons — 292 mercredis dont 220 joués, 18 tirs au
    but, 15 prolongations ; coach, 8 × 8 — 225 mercredis, 22 tirs au but, 14 prolongations, 222
    consignes. Les deux : score = film **0 écart**, notes justes, 0 texte cassé, rechargement en
    plein mercredi repris sans erreur ; `tests/simulate.js` → `ERRORS: none`.
- **L'APPROCHE DU COACH PASSE AU-DESSUS DES SÉANCES** (le propriétaire, 24/12/2026 : « j'aimerais
  bien qu'elle soit au-dessus »). `cApprocheHTML()` est rendue juste après les jambes, avant
  « Préparer samedi ». Vérifié sur 2 047 semaines.

- **UNE SEULE VALEUR MARCHANDE, ET UN STAFF QUI SUIT LES RÉSULTATS** (le propriétaire, 24/12/2026 :
  « quand j'achète un joueur, la plupart du temps, sa valeur marchande baisse… la valeur de mes
  joueurs, par rapport à celle des joueurs des autres équipes, elle est inférieure… ce serait bien de
  pouvoir négocier une augmentation du budget du staff… ou incorporer la masse salariale du staff dans
  une partie de la masse salariale de l'équipe »).
  - **Deux chiffres portaient le même nom.** Un dossier affichait le **prix demandé** (×0,8 à ×1,3 du
    marché) ; l'onglet Vendre affichait ce qu'une vente mettrait **dans ton budget** (90 % de la valeur
    moins la part du club, soit environ 0,72). Acheter à 10 et lire 7 le lendemain, c'était ça, et c'est
    aussi pourquoi tes joueurs paraissaient valoir moins que ceux des autres. `cValeurMarche(j)` (niveau,
    âge, saison) est la seule valeur affichée partout ; l'onglet Vendre montre la valeur **puis** « X si
    tu le vends », avec la part du club dite en clair ; un dossier dit sa valeur marchande et l'écart
    avec le prix demandé (« on t'en demande 15 % de plus »).
  - **Ce qu'on a payé tient lieu de plancher** (`j.ancre`), qui perd un cinquième chaque été. Mesuré,
    22 recrues sur 12 carrières : **0 valeur sous le prix payé** juste après l'achat (médiane 1,13 fois le
    prix, puisqu'un remplaçant ou un ancien joueur s'achète sous le marché).
  - **L'enveloppe du staff vit des résultats** (`S.finances.staffF`, posé au bilan par
    `cResultatsSaison()` : elle suit la masse et la moitié de ce que fait le budget de transfert, bornée
    entre ×0,6 et ×2,5, plafonnée à 3,2 au total). Une part fixe de la masse n'était pas possible : la
    masse est en monnaie d'époque et à paliers, le staff non — mesuré, la même part donnait de 5 % à 86 %
    de l'enveloppe actuelle selon le club. Le bilan le dit (« L'enveloppe du staff grandit de 24 % »,
    27 bilans sur 27), et l'écran du staff aussi. Mesuré, 8 carrières de 8 saisons : facteur médian 1,
    90ᵉ centile 1,49, maximum 1,68 ; enveloppe 0,36 / 0,66 / 1,41 (10ᵉ / médiane / 90ᵉ).
  - **Une deuxième clause dans la négociation du coach** : « De l'argent pour ton staff », +30 % sur
    l'enveloppe tant qu'on reste dans ce club (`S.staffClause`), avec les mêmes risques que l'autre
    clause. Mesuré sur 24 tentatives : 10 acceptées, 7 refusées, 7 clubs qui raccrochent.
  - **Vérifié** : 12 carrières d'entraîneur·euse avec tous les écrans, zéro erreur, zéro texte cassé ;
    22 tuiles de l'onglet Vendre à 390 px sans débordement ; `tests/simulate.js` → `ERRORS: none`.
    **Aucune migration** : sans `staffF` le facteur vaut 1, sans `ancre` la valeur est celle du marché.

- **UNE AIDE PAR ÉCRAN, ET LE MERCREDI SANS CADRE** (le propriétaire, 24/12/2026 : « il y a de plus
  en plus d'explications dans l'affichage du jeu, et ça prend de plus en plus de place… un petit point
  d'interrogation à côté du bouton signaler », puis : « chaque explication doit rester dans la page où
  elle était posée… il faut un bouton aide quand tu es dans la page Mercato, adapté au Mercato » ; et
  « sur les matchs de coupe et d'Europe, le rectangle de résultats est resté… retirer le carré et
  garder le texte explicatif »).
  - **Un ? à côté du ⚠** (`boutonAide()`, `ouvrirAide()`, `aideEcran()` dans `ecrans.js`), seulement
    sur les écrans qui ont une aide, et qui ne dit que ce qui concerne cet écran. Règle de tri : une
    explication générale (une légende, une règle) va dans l'aide ; ce qui décrit l'état du moment reste
    sur la page. Les lignes grises sous les cases de « Ta situation » restent : elles changent avec
    l'état.
  - **Ce qui a quitté les pages** : la légende de l'effectif (semaine, bilan, mercato) ; « elle reste
    jusqu'à ce que tu la changes » sous l'attitude et l'approche ; l'explication des chantiers ; « tes
    axes et le hasard trancheront » sous un fait de match ; la phrase sur la réserve après le match ;
    « refuser la fait disparaître » sur une offre ; au mercato, la valeur et la vente (avec la part du
    club du moment), les demandes sans réponse, « ne rien faire est une décision » ; au staff, « elle
    suit tes résultats, ceux qui sont là restent » ; dans la boutique du coach, « ton staff est payé par
    le club ». L'aide du résultat ajoute la légende des pastilles (⚽ 👟 🟨 🟥 🩼 🧤 🛡️ ❌).
  - **Le mercredi joué n'a plus de cadre** (`merBlocHTML()`, `cAnnexeHTML()` avec `joue`) : le score
    et le résultat sont déjà en tête, le cadre les répétait. Il reste le texte (la qualification, la
    rotation, les jambes). Le cadre reste quand le mercredi est lu sur l'écran du samedi (non joué).
  - **Vérifié** : quatre carrières (deux par mode, deux saisons) avec tous les écrans, le ? ouvert et
    refermé à chaque passage sur douze écrans, zéro texte cassé, zéro fenêtre qui reste ; plus aucun
    cadre de résultat sur 22 mercredis joués ; `tests/simulate.js` → `ERRORS: none`. Aucune migration.

- **LES MOYENS DU CLUB SUR CHAQUE OFFRE** (le propriétaire, 24/12/2026 : « sur les offres des clubs,
  ce serait bien qu'il y ait la masse salariale, budget de transfert proposé et tout »). Une case
  **Les moyens** sur chaque offre d'été du coach, ton club compris : le budget de transferts, la masse
  salariale engagée et le plafond (avec la marge, ou « rien de libre »), l'enveloppe du staff ; face à
  une autre offre, ceux de ton club en rappel.
  - **`cFinancesOffre(o)`** (coach.js) refait les calculs de `cPlafondBase()`, `cPoserPlafond()`,
    `cBudget()` et `cEnveloppeStaff()` sur la stature du club qui appelle et sur ce que tu y
    trouverais en signant : président à 58 (72 avec la promesse de patience, −5 si tu as fait monter
    le salaire), direction à 50 (68 avec carte blanche, +12 avec la clause), clause du staff comprise.
    Pour ton club, c'est ce que la saison passée a rapporté à la suivante (`S.finances.next`).
  - **Un pays déjà connu garde ses deux divisions** : le club qui appelle peut y être en bas, et c'est
    là qu'on signerait (le calcul le croyait en première division : quatre fois trop d'argent annoncé).
  - **Mesuré**, 70 signatures sur 10 carrières, chiffre annoncé contre chiffre trouvé en arrivant :
    clubs connus **0,1 % d'écart médian** (budget, plafond, masse), 20 % au pire quand le marché
    d'été, qui tourne après la signature, change l'effectif ; ton club **0,0 %** ; un club étranger
    jamais vu n'a pas d'effectif avant qu'on signe, donc sa masse est estimée (« environ », 5 %
    médian, jusqu'au double). Zéro texte cassé ; l'aide de l'écran des offres explique les trois
    chiffres ; `tests/simulate.js` → `ERRORS: none`. Aucune migration.
  - **Ce qui n'est pas fait** : l'appel en cours de saison n'a pas cette case — son argent serait
    celui du mercato d'hiver, que le calcul ne sait pas encore annoncer.

- **TON AGENT DEMANDE OÙ CHERCHER, ET UNE OFFRE DE L'ÉTÉ VA DANS TON SENS** (le propriétaire,
  26/12/2026 : « j'ai qu'une proposition depuis 2 ou 3 mercatos… j'ai tout gagné. Je pourrais
  retourner dans mon club d'enfance ou dans mon club de cœur et les aider, quitte à baisser mon
  salaire… Quand l'argent c'est plus un problème, on a d'autres envies », puis, en corrigeant ma
  première lecture : « faut pas que toutes les offres de l'été soient comme ça. Il faut qu'au cours
  de la saison, l'agent te propose de choisir là où il va se concentrer »).
  - **Un arrêt une fois par saison** (`agentCible`, dans les deux modes), entre la 12ᵉ et la 28ᵉ
    journée ; il passe devant le tirage (`prio`) à partir de la 24ᵉ s'il n'est pas encore venu, pour
    arriver avant juin. Dans les deux modes : un club plus grand ici, un autre championnat, ton club
    de cœur, le plus gros contrat (sa liste, 26/12/2026 ; « un club qui te laisse construire », côté
    coach, a été remplacé par le gros contrat, ×1,3 à ×1,55).
    Chaque option coûte ailleurs (le club ou le président apprend que tu regardes, les tiens, le
    stade, ton agent qui y gagne moins). Les options sont calculées à l'ouverture (`opts`) : « plus
    grand, ici » n'est proposé que s'il y a quelqu'un au-dessus, le club de cœur que s'il existe.
  - **En juin, une offre vient de ce côté-là, en tête** (`clubCible()`, `S.cibleAgent`) ; les autres
    sont tirées comme avant. L'écran le dit (`motCible()`). Si plus personne n'est au-dessus de ton
    club en juin, l'agent cherche plus grand à l'étranger.
  - **Ton club de cœur se choisit à la création** (écran `coeur`, `choisirCoeur()`, `S.coeur`), dans
    les deux modes, parmi les clubs du pays — « comme on ne choisit pas le club dans lequel on
    commence ». Sans choix (ou pour une sauvegarde d'avant), c'est le club de tes débuts ; si tu y es,
    celui où tu as passé le plus de saisons. Mesuré : l'option apparaît dans 41 arrêts sur 48
    (joueur·euse) et 42 sur 48 (coach). Il paie moins (×.55 à ×.75 côté joueur·euse, ×.7 côté coach) et te veut
    vraiment (`envie` 1) ; côté coach il promet trois ans de patience. Signer : le stade (74 / 72),
    le club ou le président (66), les tiens (+8 / +6), et le journal le dit.
  - **Le plus gros contrat** paie ×1,45 à ×1,75 ; **un club qui te laisse construire** porte une
    promesse (budget, patience ou jeunes).
  - **Mesuré**, 6 carrières par mode sur 8 saisons : 48 arrêts par mode, offre promise **42 fois sur
    42** côté joueur·euse et **48 sur 48** côté coach (avant le repli à l'étranger : 46 sur 47),
    12 retours au club de cœur signés, 0 texte cassé, 0 erreur ; `tests/simulate.js` → `ERRORS:
    none`. **Aucune migration** : une sauvegarde sans `cibleAgent` n'a pas d'offre promise.
- **SIX PISTES POUR L'AGENT, ET CHACUNE A SA PART D'INCONNU** (le propriétaire, 26/12/2026 :
  « l'autre championnat, il faut que mon joueur rentre dans leur budget… si je suis l'un des
  meilleurs, je ne vais pas dans un club de deuxième partie de tableau allemande » ; « rester avec
  un meilleur salaire, et si le club ne peut pas augmenter le salaire, il paye des trucs dans la
  boutique » ; « un club plus ambitieux, sans dire où » ; côté coach : « un club qui te laisse
  construire… ou sinon on met les deux »).
  - **Les pistes** (`ciblesPossibles()`) : *plus ambitieux* (un des quatre plus forts d'un
    championnat, ici ou ailleurs, plus fort que ton club — l'option ne dit pas lequel,
    `clubsAmbitieux()`), *plus grand ici*, *un autre championnat*, *ton club de cœur*, *rester mieux
    payé*, *le plus gros contrat* ; le coach a en plus *un club qui te laisse construire*.
  - **Un autre championnat, à ton niveau** : on ne tire plus que des clubs à cinq points au plus de
    ce que tu vaux (sinon les trois plus proches). Mesuré : écart au club actuel −2 à +9.
  - **Le grand club d'ici peut dire non** (`grandVeut()`, 30 à 90 % selon l'écart) : l'écran des
    offres le dit en le nommant, et le journal aussi (`S.agentEchec`, `agentEchecHTML()`). Mesuré :
    3 refus sur 9 (joueur·euse), 3 sur 7 (coach).
  - **Rester, mieux payé** (`issueRester()`) : ton club (le président côté coach) peut refuser ;
    s'il accepte, il monte le salaire de 20 à 35 %, ou, s'il ne peut pas (plus souvent un petit
    club), **il paie ton staff** (`S.priseEnCharge` : l'entretien de la boutique tombe à zéro tant
    que tu restes ; côté coach, en plus, l'enveloppe du staff par `staffClause`). Libre ou en fin de
    contrat sans prolongation, l'agent échoue et le dit. L'onglet « Ton club » s'ouvre sur l'offre
    obtenue. Mesuré : sur 15 demandes, 6 refus ou échecs, 6 hausses, 3 prises en charge ; le salaire
    posé est celui affiché 5 fois sur 5, le staff payé 3 fois sur 3.
  - **Le club qui te laisse construire** (coach) : trois ans, deux places de marge sur l'objectif,
    une promesse (budget, patience ou jeunes), et en signant président à 66 et direction à 64.
  - **Si l'agent ne trouve rien** (personne au-dessus de ton club en juin, pas de place au club de
    cœur), il le dit au lieu de se taire (`motRienTrouve()`).
  - **Vérifié**, 6 carrières par mode sur 8 saisons : offre ou échec annoncé **42 fois sur 42**
    (joueur·euse) et **48 sur 48** (coach), 0 texte cassé, 0 erreur ; `tests/simulate.js` →
    `ERRORS: none`. **Aucune migration** (`priseEnCharge`, `agentEchec` absents valent « rien »).
  - **Quatre pistes par saison, choisies selon ta situation** (le propriétaire, 26/12/2026 :
    « qu'on n'ait que 4 propositions parmi les 6… mais que les 6 existent », puis « pas forcément
    au hasard, plutôt en fonction de l'avancement dans le jeu et des conditions du joueur ») :
    `ciblesPossibles()` garde les `NB_CIBLES` = 4 pistes au plus fort poids (`poidsCibles()`, lu
    sur `situationAgent()`), plus un peu de jeu (`ALEA_CIBLES` = 1) pour que deux saisons
    semblables ne donnent pas toujours les mêmes, rendues dans leur ordre habituel. Ce qui pèse :
    la phase de carrière (joueur·euse : avant 22 ans, 22-29, 30 et plus ; coach : trois premières
    saisons, puis 55 ans), l'écart entre ce que tu vaux et ton club, ce que ton club ou ton
    président pense de toi, le contrat qui arrive au bout, le temps de jeu, les années au club,
    l'argent de côté (plus de huit ans de salaire : « l'argent n'est plus un problème ») et les
    tiens. Plus ambitieux au cœur de la carrière quand tu dépasses ton club ; le club de cœur en
    fin de carrière ou quand l'argent ne compte plus ; le gros contrat tant que l'argent compte ;
    rester quand on t'aime et que le contrat finit ; construire (coach) quand le président doute
    ou que tu vaux plus que ton club. Calculé une fois à l'ouverture de l'arrêt.
    Mesuré, 4 carrières par mode sur 14 saisons (100 arrêts) : toujours **4 options**, l'offre
    promise ou l'échec annoncé **41 fois sur 41** (joueur·euse) et **56 sur 56** (coach), zéro erreur,
    zéro texte cassé. Joueur·euse : le club de cœur sort **21 %** des fois en début de carrière, 67 %
    au milieu, **100 %** en fin ou quand on est riche ; le gros contrat 100 % tant que l'argent compte,
    **0 %** en fin de carrière riche. Coach : construire 79 % au début, le club de cœur **19 %** au
    milieu et **88 %** en fin de carrière, rester 71 % au début et 25 % ensuite. Premier réglage : le
    club de cœur du coach ne sortait jamais en milieu de carrière (d'où +0,8 après huit saisons).
- **LA COMPOSITION DU COACH : UNE IDÉE, ET LES NOMS QU'ELLE CHANGE** (le propriétaire, 27/12/2026 :
  « choisir la composition d'équipe, mais avec plusieurs presets… ton meilleur 11 possible, ou tu fais
  tourner, ou tu fais jouer les jeunes… choisir l'équipe, quand on est entraîneur, c'est à plus
  d'importance. Il n'y a aucun moment, en fait »).
  - **`CCOMPOS`, en tête de la semaine** (`cCompoHTML()`, au-dessus de l'approche) : le meilleur onze,
    faire tourner (tous les titulaires fatigués soufflent, voir plus bas), lancer les jeunes (jusqu'à quatre joueurs de
    22 ans ou moins), et les semaines de coupe ou d'Europe **tout pour mercredi**. Ces semaines-là,
    faire tourner veut dire les remplaçants mercredi et les titulaires samedi. Le choix reste jusqu'à
    ce qu'on le change : aucun clic de plus. L'écran nomme qui entre et qui souffle.
  - **Le onze affiché est celui qui joue** : figé au choix de la semaine (`cFigerCompo()`), passé à
    `equipeDuJour(rot, forces)`. Plus de tirage au sort sur les titulaires en mode entraîneur·euse.
  - **Chaque joueur a sa fatigue** (`j.charge`, un match entier = 1, −0,5 par semaine, −60 % à la
    trêve). Au-delà de deux il perd de son niveau (`cUsure()`) et se blesse plus ; 🪫 dans l'effectif
    et sous la composition dès trois (`C_CUIT`). Un bon remplaçant qui ne commence pas pendant six journées perd
    sa forme. La force compare ta fatigue à celle d'une équipe normale (`C_USURE_REF`). Un jeune que tu
    lances gagne 0,3 de niveau par match, jusqu'à son potentiel ; un jeune déjà titulaire, non (compté,
    tout l'effectif montait de deux points par saison).
  - **Trois réponses d'arrêts changent vraiment le onze** (`onze`, `cForcerOnze()`) : « Le lancer
    samedi », « Le faire jouer samedi », « Le mettre au repos ». Avant, elles n'agissaient que sur la
    forme. Reste « Le faire jouer » (le blessé), à voir dans la revue des arrêts.
  - **Défaut en ligne depuis le 24/12, corrigé** : `notesEquipe()` efface `m.onze`, et le mercredi le
    lisait après. `cadres` valait toujours zéro (« 0 cadres seulement ») et la forme ne bougeait pas.
  - **Mesuré**, première saison, 200 carrières par ligne, points par match (± 0,022) : selon
    l'adversaire et la fatigue **0,95**, toujours le meilleur onze **0,92**, une semaine sur trois en
    rotation 0,93, toujours tourner **0,86**, toujours les jeunes **0,86** (mais +13 points de niveau
    répartis sur les jeunes). La version d'avant : 0,95 à 0,97. L'écart entre bien lire et ne jamais
    toucher est dans le bruit : le choix pèse peu en moyenne. Et lancer les jeunes n'aide pas encore
    l'ambition « faire éclore » (0,18 jeune éclos par saison contre 0,17).
  - Aucune migration ; sauvegardes de la version en ligne reprises dans les deux modes, score = film.
- **ON FAIT SOUFFLER CEUX QUI SONT FATIGUÉS, PAS TROIS HOMMES** (le propriétaire, 27/12/2026 :
  « plutôt que de sortir les 3, fatigués, faut faire sortir le nombre de personnes qui sont en dessous
  à un certain niveau de fatigue »). « Faire tourner » sort tous ceux qui portent la 🪫 (trois matchs
  de fatigue ou plus), tant qu'il y a quelqu'un de plus frais à leur poste ; personne de fatigué, le
  meilleur onze joue. Qui ne commence aucun match de la semaine récupère trois fois plus
  (`C_CHARGE_PAUSE`), sinon il ressortait fatigué la semaine d'après ; un gardien ne se fatigue pas.
  Les semaines de coupe ou d'Europe ne changent pas (les remplaçants mercredi). Mesuré, 20 saisons :
  la première 🪫 vers la 10ᵉ journée ; en tournant toujours, 0 à 5 hommes sortent (personne deux
  semaines sur trois) ; en attendant trois fatigués, 3 ou 4 le plus souvent, 6 au plus. Points par
  match, 60 carrières : 0,97 ± 0,04 contre 0,94 ± 0,04 pour le meilleur onze, donc une égalité
  (l'ancienne rotation forcée de trois : 0,86).
- **LE CLUB GARDE 5 À 15 % D'UNE VENTE, ET RIEN D'AUTRE** (même jour : « 50-50, c'est peu… en général
  c'est un pourcentage et ça dépasse jamais 10 %… peut-être dans les clubs les plus gourmands, 15 %…
  on n'a aucun intérêt en tant que coach à laisser des joueurs partir »). Trois retenues s'empilaient :
  le joueur partait à 90 % de sa valeur, le club gardait 20 % en moyenne (jusqu'à 38 %), et au-delà
  d'un seuil le reste était perdu, puis compté pour moitié. Il n'en reste qu'une (`cGardeVente()`) :
  10 % d'ordinaire, moins si le président et la direction te font confiance ou si le propriétaire
  investit, plus s'il se sert. Ça annule sa règle du 05/10 (20 %) et le plafond du 13/10
  (`C_PLAF_VENTE`). L'onglet Vendre dit le pourcentage du moment. Mesuré : 45 M€ → 40,5 M€ ; 60 ventes,
  crédit = montant affiché à chaque fois, retenue de 5 à 14 %. Et le risque que le plafond du 13/10
  fermait ne revient pas : un coach de grand club qui vend ses deux meilleurs chaque été et réinvestit
  tout (14 carrières × 5 saisons) touche 2,4 fois plus de ses ventes, sans prendre le large (titres
  par saison 0,17 ± 0,07 contre 0,24 ± 0,06 avant ; écart au meilleur rival −3,6 contre −4,5 à la
  cinquième saison) : la masse salariale borne ce qu'il peut aligner.
- **LA VISION : GARDER LA FLAMME** (le propriétaire, 27/12/2026 : « un arrêt qui, au début du jeu, te
  fait hésiter, à la fin il s'émousse… j'ai envie qu'on réfléchisse à comment garder cette
  flamme-là… plutôt que de juste rajouter 3 options partout », puis : « j'aime bien la vision. Faudrait
  qu'on pense les autres parties du jeu dans cet état d'esprit-là aussi »). **Rien n'est codé.**
  - **Les règles** : (1) une situation est vraie (elle lit l'adversaire, le score, le temps, qui est
    sorti ; aucun choix presque sûr) ; (2) le même choix n'a pas le même enjeu dans un petit club, un
    club installé et un grand club ; (3) certains contenus n'existent qu'à un moment de la carrière ;
    (4) une troisième option se gagne par ce qu'on a construit, et un grand club en ferme aussi ;
    (5) un choix revient plus tard.
  - **Mesuré**, 8 parcours de coach de 14 saisons : la réussite d'une situation ne lit que toi (axe
    `banc`, entente, analyste). « Sortir un attaquant » à dix : 78 % aux saisons 1-2, 93 % (le plafond)
    ensuite ; situations où un choix atteint 75 % : 31 % puis 70 % après la 8ᵉ saison ; vestiaire
    médian 60 puis 98 ; aucun renvoi après la 8ᵉ. Et **un rouge n'affaiblit pas l'équipe** : 1,53 but
    encaissé (1,32 attendu) contre 1,47 (1,30) à onze.
  - **Les étapes proposées** : un essai sur quatre arrêts (le rouge, le but d'avance à la fin, le gamin,
    l'agent) avec la promesse au gamin qui revient ; toutes les situations de match ; les arrêts hors
    match par moment de carrière ; les arrêts qui se répondent ; le mode joueur·euse.
  - **Ce que le propriétaire a répondu** (27/12/2026), à relire avant de coder l'essai : il ne risque
    plus rien « une fois que j'ai tout acheté dans la boutique ». Au coach, il monte un chantier jusqu'à
    le maîtriser puis passe au suivant, et ne prépare samedi que contre un gros ou un voisin au
    classement ; en match il tranche vite (« la question se pose pas trop » : le tireur attitré huit fois
    sur dix, un autre à 4-0 ; le gardien blessé sort à 4-0, reste contre un gros). **Ce qui le fait
    hésiter est côté joueur·euse** : pour moi, le plan du coach, l'équipe ou mon geste — mais le geste
    est « le choix le plus sécurisant », donc l'option « pour toi » devient la dernière. Il aime débloquer
    des options sans savoir ni comment ni quand. Et **la mise en place du début est à retravailler**.
- **PLUSIEURS PARTIES À LA FOIS** (le propriétaire, 27/12/2026 : « pouvoir jouer plusieurs parties en
  même temps, sans avoir à raccrocher les crampons »). `v2/parties.js`, bouton 📁 dans le bandeau des
  deux modes : six parties au plus, reprendre, relire une carrière finie, effacer en deux temps.
  - **Une clé par partie** : `ac2` (celle d'avant, sans migration), `ac2-2` à `ac2-6` ; `ac2-active` dit
    laquelle s'ouvre, `CLE` la garde en mémoire (un deuxième onglet ne peut pas faire écrire dans la
    mauvaise). « Une autre carrière » n'efface plus la précédente.
  - **Celles qui attendent sont compressées** (`rangerPartie()`), et seulement après relecture : une
    carrière de seize saisons pèse 384 Ko (coach) à 534 Ko (joueur·euse), et 690 Ko tombent à 136.
  - **Une sauvegarde qui échoue s'affiche** (`alerteSauvegarde()`) ; elle se taisait, et on ne quitte plus
    une partie qui n'a pas pu s'écrire. Le déménagement range une carrière inconnue à côté des autres.
  - Vérifié : 19 contrôles au navigateur (allers-retours rapides, six parties, septième refusée, partie
    illisible, mémoire pleine, création abandonnée), zéro erreur, une partie revient identique.
- **UN GESTE N'OUVRE QUE LES ACTIONS OÙ IL A UN SENS** (même message : « j'avais un penalty et le geste
  débloqué, c'était passe à l'aveugle »). Le jeu prenait le dernier geste appris de l'axe et le collait sur
  l'option la mieux payée du fait. `GESTES[].va` dit pour chaque fait quelle option il améliore et avec
  quels mots (« L'enrouler par-dessus le mur ») ; la technique et le physique ont des gestes propres au
  poste. `remplacerGestes()` change au chargement ceux qui n'existent plus à ce poste, aucun n'est perdu.
  Mesuré, tous les gestes acquis, 2 500 matchs par poste : tous servent, l'option apparaît dans 34 à
  47 % des faits, zéro libellé faux, score = film.
- **À FAIRE ENSEMBLE** : la revue des arrêts et des situations de match, et leurs troisièmes options.
  Mesuré le 27/12 : 92 % des décisions du coach et 41 % de celles du joueur·euse n'ont que deux options.
- **QUATRE DÉCISIONS OÙ QUELQU'UN D'AUTRE PAIE** (le propriétaire, 28/12/2026 : « il y a des joueurs qui
  me demandent de leur promettre qu'ils vont jouer, sinon ils partent… un des aspects qui te fait
  douter, c'est quand la décision, elle impacte aussi les autres », puis « ouais ça marche »).
  - **La règle, qui vaut pour la suite** : ce qu'on maîtrise garde sa force, et **ce qui fait hésiter,
    c'est à qui ça coûte, écrit avant le clic**. L'usure du geste et des chantiers, que j'avais
    proposée, est **rejetée** (« toujours une bonne excuse pour pas que ça marche »).
  - **La parole** (`S.paroles`, « TA PAROLE » dans `coach.js`) remplace l'arrêt de l'agent, dont la
    promesse n'était vérifiée par rien. Un remplaçant demande 6 titularisations sur ses 8 prochains
    matchs de championnat, 7 si on a déjà trahi (`S.credit`). Il entre seul dans le onze de samedi à la
    place d'un homme nommé, on peut dire « pas samedi », la semaine affiche le compte. Tenue : il
    prolonge. Trahie : il part libre en juin (`j.partJuin`, `cPartirLibres()`), le vestiaire l'apprend.
    Celui qui a payé peut partir aussi. On peut vendre avant celui qui partira libre.
  - **Le gamin** nomme celui qu'il pousse dehors ; il est jugé sur **sa note** (`cReglerEssai()`), plus
    avant le coup d'envoi ; au troisième « attends », il part.
  - **Le penalty** est réclamé par un attaquant ou un milieu qui ne marque plus (`j.sec`) ; la réussite
    est celle du tireur (niveau, forme), pas celle du banc.
  - **Le carton rouge affaiblit vraiment** (`C_ROUGE`, dans les deux sens) : la suite du match est
    rejouée à dix, la situation arrive à chaque fois, et on choisit qui paie (un attaquant sacrifié ou
    un milieu qui court pour deux et peut se blesser). Le mode joueur·euse n'est pas touché.
  - **Mesuré**. À dix, 402 rouges : **1,35 fois** les buts encaissés prévus à onze et **0,76
    fois** les buts marqués (avant, un rouge ne changeait presque rien). Promettre toujours, « gagne ta place »
    toujours, refuser toujours : **1,13 / 1,20 / 1,11** point par match (± 0,05), donc aucune réponse
    évidente ; refuser coûte cinq fois plus de départs libres que promettre (33 contre 7 sur 96
    saisons). 128 carrières de deux saisons : **1,11 contre 1,10** point par match avant. Renvois : 82
    contre 65 sur 256 saisons, un écart trop petit pour conclure. Score = film 0 écart, 0 but hors du
    terrain, 0 texte cassé. Aucune migration.
  - **Limites** : une parole se tient presque toujours si on ne dit jamais « pas samedi » (89 sur 95) ;
    le prix est chez l'autre. « Le faire jouer » (le blessé) ne met toujours pas le blessé dans le onze.
  - **La suite convenue** : la boutique où ton staff reste des gens (idée approuvée), puis le début de
    partie. Et côté joueur·euse, le geste deviendra un choix « pour toi », sans rater plus souvent.
- **TON STAFF, CE SONT DES GENS** (le propriétaire, 28/12/2026 : « vas-y pour la boutique avec le
  staff », après « une fois que j'ai tout acheté dans la boutique, je ne risque plus rien »). Tout vit
  dans **`v2/gens.js`**, commun aux deux modes. Un achat n'est plus un objet : `S.gens[id]` porte un
  nom, l'année d'arrivée et un **lien** (0-100, jamais affiché en chiffre, dit en mots par `gMotLien()`).
  - **Rien ne s'use** : ce qu'on a payé garde sa force. Le lien ne décide que de rester ou partir :
    sous 25 en juin, il s'en va (`gensEte()`) et le poste repart du premier cran ; au-dessus de 78 il
    refuse les autres clubs sans le dire ; un coach qui change de club n'emmène que ceux au-dessus de 40.
  - **Dix situations** (`G_FAMILLES`), trois au plus par saison, chacune écrite une fois et branchée dans
    `ARRETS` et `CARRETS`, avec un délai avant qu'une même histoire revienne (`ans`). Communes : on veut
    te le prendre (le laisser partir pour la place de sa vie, ou lui demander d'y renoncer), un drame chez
    lui (l'absence coupe son effet, `nivActif()`), deux d'entre eux ne sont pas d'accord (plus on a de
    monde, plus ça arrive : tout acheter ne met pas à l'abri ; une troisième option s'ouvre après trois ans
    avec les deux), celui qu'on avait laissé partir voudrait revenir et quelqu'un d'autre a sa place.
    Joueur·euse : il ne veut pas que tu joues, le coach a appelé ton préparateur mental, dix minutes
    d'images sur ton concurrent, le dimanche chez tes parents. Entraîneur·euse : il veut arrêter un
    titulaire nommé, le président veut une tête.
  - **Un choix revient** : l'adjoint parti entraîner un club du championnat est vraiment sur l'autre banc
    (`cStyleClub().ex`) — préparer samedi contre lui rapporte 55 %, mais ton staff connaît ses plans ; un
    ancien kiné parti en bons termes te fait gagner deux journées d'infirmerie, une fois par saison.
  - **Monter d'un cran en cours de saison** (`staffUp`) est un choix entre deux personnes : un autre dès
    lundi, ou celui que tu as, prêt à la prochaine coupure (`S.vie.montee`).
  - **La trace** : le bilan de carrière a « Ceux qui ont travaillé avec toi » (`gensFinalHTML()`).
  - **Mesuré** : joueur·euse, 300 saisons de chaque côté — 25,4 matchs par saison contre 25,0, 2,03 points
    par match contre 2,01, blessé 16,3 % des semaines contre 16,1 ; 1,8 situation par saison, 1,3 côté
    entraîneur·euse. Entraîneur·euse, 500 parcours de six
    saisons de chaque côté : **1,41 point par match contre 1,39** (± 0,012), 1,1 renvoi contre 1,2 (un
    premier échantillon de 30 parcours montrait une baisse de 0,13 : c'était le hasard). Jouer contre
    l'avis de ton kiné : **24 % de blessures contre 9 %** (1 200 matchs de chaque). Score = film 0 écart,
    0 texte cassé, 0 erreur ; sauvegardes de la version en ligne reprises dans les deux modes. **Aucune
    migration** : une personne se fabrique au premier regard.
  - **Trouvé au passage** : le banc d'essai de l'entraîneur·euse (`labo.html`) s'arrêtait à la journée zéro
    depuis l'écran de préparation (05/10) et affichait « remercié » partout. Réparé ; `minuscule()` est
    dans `moteur.js` parce que le banc n'a pas les écrans. Et une pastille longue passe à la ligne au lieu
    de sortir de l'écran.
  - **Limites** : l'attaché de presse, l'agent, l'avocat et le conseiller n'ont qu'un nom et une trace, pas
    de situation à eux ; dans un petit club, le coach n'a qu'une ou deux personnes, donc peu d'histoires.
  - **La suite convenue** : le début de partie, puis le geste du joueur·euse en choix « pour toi ».
- **LE PARCOURS SUR LA PAGE DES OFFRES, ET UN JOURNAL QUI SE FEUILLETTE** (le propriétaire, 28/12/2026 :
  « dans la page de l'été où on a les propositions de club, tu peux remettre le parcours aussi ? Le
  journal, il est très très dense, c'est compliqué de retrouver les infos »).
  - **`parcoursHTML(ouvert)`** (ecrans.js) est commun aux deux modes : une ligne par saison (club, place,
    trophées, bilan ou note), les totaux dans le titre. Ouvert sous les offres, replié au bilan de
    saison ; les fins de carrière lisent les mêmes lignes (`parcoursLignes()`). Il remplace
    `carriereHTML()` et `cCarriereHTML()`.
  - **Le journal** : une saison par bloc replié, titrée comme le parcours, la dernière ouverte. Un filtre
    (`JRN_FILTRES`, hors sauvegarde) : l'essentiel (au départ), résultats, choix, en match, mercato, vie,
    tout. Mesuré : une saison fait 170 lignes, dont les trois quarts sont des séances, des faits de match
    et des scores ; l'essentiel en garde quatre ou cinq.
  - Corrigé au passage : ouvert l'été, le journal affichait en tête un classement faux (la ligue d'après),
    et une première place en D2 portait un 🏆 au bilan de carrière du joueur·euse.
- **L'APPROCHE DU SAMEDI EST RETIRÉE** (le propriétaire, 28/12/2026 : « faut retirer du coup
  l'approche du samedi », puis « ce serait bien qu'on regarde s'il y a des trucs à retirer aussi »).
  `CAPPROCHES` posait la même question que « Préparer samedi » juste en dessous et que la consigne de la
  mi-temps. Une partie qui avait choisi autre chose que « comme d'habitude » revient au neutre, sans
  migration ; la ligne « sur le papier » (qui est favori) reste, à côté des jambes. Une dizaine
  de fonctions et constantes que plus rien n'appelait sont parties aussi.
  - **Mesuré pour la suite** (24 saisons de coach, 30 de joueur·euse) : l'écran de la semaine du coach
    fait 2 870 px de haut, dont 660 pour les cinq chantiers ; dans « Toute ta situation », les quatre
    cases « Ton métier » changent 0,1 à 0,4 fois par saison, la qualité et le défaut jamais ; « La
    condition » dit la même phrase 90 % du temps, et le chantier la redit. En match, « ton gardien se
    tient l'épaule », le coup franc et « ils jouent la montre » font 34 % des situations du coach.
- **SEPT CHOSES RETIRÉES, RANGÉES OU RENDUES PLUS RARES** (le propriétaire, 28/12/2026 : « oui, tu peux
  faire les 7 », sur la liste ci-dessus).
  - **L'attitude du joueur·euse est retirée** (`ATTITUDES`) : le plan du coach, la mi-temps et les options
    en match posent déjà la question. Une partie qui en avait choisi une revient au neutre, sans migration.
  - **« Ta situation » ne garde que ce qui bouge** : la case « La condition » disparaît (le chantier la
    dit) ; les quatre axes de l'entraîneur·euse passent au bilan de saison (`cMetierHTML()`, avec « tu as
    progressé » contre `an0`) ; la qualité et le défaut sont avec le parcours et en tête du journal, dans
    les deux modes (`ceQueTuEsHTML()`).
  - **Les chantiers** : on montre les deux en cours les plus avancés et ceux à entretenir ; le reste est
    replié, avec ce qui tient seul écrit dessus. Rien de commencé : les cinq sont là. L'écran de la semaine
    du coach passe de 2 870 à 2 500 px (médiane).
  - **Des situations plus rares** : au coach, le gardien et la montre une fois par saison, le coup franc
    deux (`parAn`), et chaque situation pèse moins à chaque passage (`S.vuMom`) ; les trois font 18 %
    des situations au lieu de 34. Au joueur·euse, la cuisse, la bagarre et l'erreur d'un coéquipier passent
    de 2,4-2,6 à 1,0-1,2 par saison (`tirerFait()`, `S.vuFaits`).
  - Mesuré : 81 saisons, zéro erreur ; score = film ; anciennes sauvegardes reprises.
- **LE DÉBUT DE PARTIE : DES SCÈNES, ET QUELQU'UN QUI REVIENT** (le propriétaire, 27 et 28/12/2026 :
  « un des trucs qu'on peut améliorer, c'est le setup du début », puis « oui, code le début de partie »).
  Tout vit dans **`v2/debut.js`**, commun aux deux modes, et dans `S.debut`.
  - **Le déroulé** : l'ambition se choisit dans une scène (la table de la cuisine, ou le bureau du
    président, trois soirs possibles), puis le club de cœur, la roulette (joueur·euse), **une scène tirée au
    sort** et une fixe. Joueur·euse : l'agent, le genou, le poste ou le contrat, puis la table de la
    cantine. Entraîneur·euse : ton meilleur joueur veut partir, de l'argent pour un seul, il en faut un
    dehors, un ancien à toi, une équipe faite pour défendre, puis le brassard. Une nouvelle partie évite les
    deux ou trois dernières scènes vues (`ac2-debuts`, hors sauvegarde). « Départ rapide » les saute.
  - **Les gens nommés existent** : ce sont les joueurs de ton effectif, et ce que la scène dit est vrai
    (« il lui manque un milieu » : `dFaireLeTrou()` libère vraiment la dernière place du onze).
  - **Les choix continuent** : le genou caché peut lâcher à l'automne ; un an de contrat, et le club te
    laisse partir en juin s'il n'est pas convaincu (**36 %** mesuré, deux offres garanties) ; le poste prêté
    pour un an, rendu ou non selon ta saison ; l'allié de la cantine se fâche quand tu lui passes devant ;
    le joueur à qui on a promis un départ reçoit une vraie demande l'été d'après, et refuser trahit ta
    parole ; l'argent gardé revient au mercato suivant ; le brassard rangé un mois fait apparaître celui que
    les autres écoutent. `S.capitaine` : le capitaine est nommé dans l'effectif et dans les arrêts.
  - **Quelqu'un revient** (`dRevient`, une fois, quatre à sept ans après) avec un texte et des choix qui
    dépendent de ce que tu avais fait. Côté coach, c'est un vrai joueur : toujours chez toi, dans un autre
    club (il peut revenir par le mercato), ou en train de passer ses diplômes. Le bilan de carrière a un
    bloc « Comment ça avait commencé ».
  - **Rejetées par lui, à ne pas reproposer** : tirer ou servir son ami devant le recruteur, le titulaire de
    33 ans contre le jeune, la place de l'ancien patron, les salaires en retard, la recrue du président,
    l'adjoint en place. **La règle à en tirer** : pas de scène dont tout le monde connaît déjà la réponse.
  - **Mesuré** : première saison, 68 à 90 parties par choix. Changer de poste donne **18 titularisations
    contre 10** en restant, avec une note plus basse (5,9 contre 6,1) ; les autres choix du joueur·euse restent dans la
    bande habituelle (17 à 24 matchs). Entraîneur·euse : 0,85 à 1,01 point par match selon le choix (± 0,04), contre
    0,94 sans scène. Le retour arrive dans **24 carrières sur 24** (joueur·euse, neuf saisons) ; les 40
    choix rendus, zéro erreur, zéro texte cassé, score = film. Aucune migration.
  - **Trouvé au passage** : après un changement de poste en première saison, tes anciens rivaux n'avaient
    plus de poste (« undefined » dans les notes). Corrigé, et réparé au chargement ; le bandeau affiche
    enfin le nouveau poste.
- **CE QUI SE JOUE VRAIMENT, ET DES CHOIX QUI REVIENNENT** (le propriétaire, 28/12/2026 : « Fait tout », en
  réponse à la suite convenue — le geste, puis la vision « garder la flamme » du 27/12). Deux fichiers communs
  aux deux modes : **`v2/enjeux.js`** (les matchs, le prix d'un choix) et **`v2/fils.js`** (les histoires en
  deux temps).
  - **Un geste est un choix pour toi** (`prixGeste()`, `payerGeste()`). Il réussit **aussi souvent qu'avant**
    (mesuré à niveau égal : 70 % puis 70 % pour un milieu, 79 % puis 80 % pour un attaquant), et quelqu'un le
    paie, écrit avant le clic : le coéquipier nommé qui était seul, celui qui couvre derrière toi, ou le coach.
    Au troisième ballon refusé au même homme (`S.oublis`), il vient te voir (`gesteOubli`) : lui **promettre le
    prochain** (l'action suivante le nomme, `S.dette`, et le trahir coûte), lui tenir tête (il ne te cherche plus
    six journées, `S.froid`), ou, avec trois gestes acquis, **lui apprendre le tien** (`S.eleve`).
  - **Celui que tu as en face a un nom** (`poserFace()`) : l'écran dit s'il est bon, et ça pèse surtout sur
    l'option la plus osée. En moyenne zéro (mesuré : −0,07 et +0,17 point de niveau), ce samedi-là, non.
  - **Entraîneur·euse : leur façon de jouer** rend une option meilleure que l'autre (`C_FACE`), et l'écran le
    dit. L'option la plus sûre change selon l'adversaire dans 7 situations sur 19. `cReussite()` est le seul
    endroit qui calcule une réussite ; son plafond passe de .93 à .88.
  - **Un chantier opérationnel ouvre une troisième option** en match (`C_PLUS`, neuf), sans être annoncée, et
    elle se paie : un homme vidé, un tireur vexé, une combinaison qui ne surprend plus.
  - **Petit club, club installé, grand club** (`rangClub()`) : reculer se paie dans un grand club même quand ça
    marche, un point tenu se fête dans un petit, et la presse, le stade ou le président coûtent ×1,5 ou ×0,6.
  - **Dix histoires en deux temps**, chacune une fois par carrière, une nouvelle au plus par saison, et la suite
    dépend du premier choix. Joueur·euse : le copain du centre (avant 22 ans), celui qui boite, les primes, ton
    frère agent, celui qui prendra ta place (après 31 ans). Entraîneur·euse : deux retards, « lui ou moi », le
    gamin en vitrine (pas dans un grand club), le secret du docteur, ton cœur (après 54 ans). À trente ans, le
    coach ne montre plus de vidéo, il demande ton avis (`coachAvis`). Le bilan de carrière a « Ce que tu as
    choisi pour les autres ». Une blessure annoncée tombe après le match (`filsSemaine()`), jamais avant.
  - **Mesuré** contre la version en ligne, 36 carrières de cinq saisons par version : joueur·euse **1,94 point
    par match contre 1,90**, 78 % de gestes réussis contre 80 % ; entraîneur·euse (24 par version) 1,25 contre
    1,30 (± 0,06) et 0,7 renvoi contre 1,1 : rien ne dépasse le hasard. Score = film, 0 texte cassé, 0 erreur ;
    parties de la version en ligne reprises en semaine, en arrêt et en plein match. Aucune migration.
  - **Limite** : un entraîneur au sommet a encore une option à 75 % ou plus dans **79 %** des situations (7 % au
    début). C'est sa règle (ce qu'on maîtrise garde sa force) : c'est le prix qui fait hésiter, pas le risque.
    Et « ils jouent la montre » n'arrive plus à 0-4.

- **LE MERCREDI A UN NOM, ET DEUX MATCHS FONT DEUX ONZE** (le propriétaire, 28/12/2026 : « je sais jamais
  qui je vais affronter parce que c'est le nom du match du samedi qui est affiché », puis « les matchs
  s'enchaînent… je peux pas changer de 11 entre le premier et le deuxième match »).
  - **L'adversaire de coupe ou d'Europe était tiré au coup d'envoi**, donc aucun écran ne pouvait le nommer.
    `advMer()` le tire une fois pour la semaine (`S.advMer`) ; `programmeHTML()` affiche les deux matchs à la
    même taille, dans l'ordre, avec le lieu et ce que vaut l'adversaire, dans les deux modes (et la
    sélection, dont le texte montrait des astérisques).
  - **Entraîneur·euse : le onze de mercredi (`S.compoMer`) se choisit sur la semaine, celui de samedi
    (`S.compo`) sur un écran entre les deux** (`csamedi`), quand on sait qui est fatigué ou blessé.
    « Tout pour mercredi » disparaît ; le samedi a « Reposer ceux de mercredi » (jusqu'à sept). Les paroles
    données (championnat seulement) ne s'affichent que là. Un clic de plus, seulement ces semaines-là.
  - **Trouvé sur une capture, en ligne depuis le 22/12** : la première semaine d'une carrière de
    joueur·euse, « Ta situation » affichait du code (`d => d > 0 ? h : b`). Les sondes cherchent `=>` aussi.
  - Mesuré : 83 mercredis, nom affiché = nom joué, onze annoncé = onze joué ; 16 parcours de coach de quatre
    saisons, 1,28 point par match contre 1,31 avant (± 0,07) ; score = film ; sauvegardes de la version en
    ligne reprises dans les deux modes. Aucune migration.
- **UN STAFF COMPLET PARTOUT, ET CINQ NIVEAUX** (le propriétaire, 28/12/2026 : « chaque club devrait avoir au
  moins un staff complet… plutôt que de ne pas en avoir, c'est de pas avoir la même qualité… plutôt que d'en
  mettre 3, peut-être monter à 5 niveaux, et comme ça tu peux avoir de tous les prix »).
  - **Les quatre postes de l'entraîneur·euse sont toujours occupés**, du bénévole (★) à la cellule de
    performance (★★★★★). Les niveaux 3, 4 et 5 sont les trois d'avant (même prix, même effet) ; 1 et 2 coûtent
    12 et 45 % du niveau 3. L'enveloppe ne change pas : elle décide de la qualité, et on choisit qui monter.
  - **Un cran par été pour celui qui est là** ; pour aller plus vite, « Chercher quelqu'un d'autre » montre les
    cinq prix, et dit que l'autre s'en va et que les trois restants s'en souviendront.
  - **Chaque club a déjà son staff** (`cStaffMaison()`, 60 % de l'enveloppe, un poste plus soigné que les
    autres, toujours le même pour un club). Ceux qui te suivent y ont au moins les moyens de la maison ;
    ceux qui restent sont remplacés sur place. Une enveloppe qui baisse fait perdre des crans, jamais un poste.
  - L'arrêt « Le président et ton staff » nomme celui qui arrive et celui qui part. Les offres disent ce que
    l'enveloppe permet (« de quoi payer les quatre à ★★★☆☆ »).
  - **Mesuré**, 60 parcours de deux saisons de chaque côté : **1,14 point par match contre 1,08** (± 0,03 chacun),
    0,42 renvoi contre 0,45 : au mieux un léger coup de pouce aux petits clubs, à la limite du hasard. Sur dix saisons,
    niveau moyen 1,5 dans les plus petits clubs, 2,7 au-dessus de 60 de force. Score = film, 0 erreur, 0
    texte cassé ; parties de la version en ligne reprises dans les deux modes (un poste vide reçoit
    quelqu'un, les niveaux 1-3 deviennent 3-5 au premier regard, `S.cstaffV`). `VERSION` ne bouge pas.
  - Ça remplace, dans les notes du 19 et du 22/12, les postes vides, les trois niveaux et la limite « dans un
    petit club, le coach n'a qu'une ou deux personnes ».

- **LES CONTRATS DES JOUEURS, ET CE QUE CHACUN DEVIENT** (le propriétaire, 28/12/2026 : « dans la page
  Mercato, une information qui manque, c'est les durées de contrat… ça te permet de savoir qui vendre en
  priorité, qui pourra partir libre… les joueurs qui progressent, qui stagnent et qui régressent… et au
  Mercato d'hiver, s'il leur reste 6 mois de contrat, qu'ils puissent négocier avec d'autres clubs »). Les
  arrêts parlaient de contrats, aucun joueur n'en avait. Tout vit dans **`v2/contrats.js`** (mode
  entraîneur·euse seulement).
  - **Chaque joueur a une fin de contrat** (`j.fin`). Pour les autres clubs elle se calcule sur le nom
    (`finDe()`), donc rien de plus dans la sauvegarde. Environ six contrats finissent chaque année.
  - **En juin, ceux qui arrivent au bout prolongent ou partent libres** (`cFinirContrats()`), selon ce qu'ils
    jouent, le niveau du club, l'entente de leur ligne et leurs rancunes (`cEnvie()`, dit en mots au
    mercato). Trois départs imprévus au plus. Ça remplace le tirage de 2 % par an.
  - **Prolonger** (deux saisons ou moins) coûte un salaire plus haut et une prime ; qui veut partir refuse.
  - **Un contrat court fait baisser la valeur** (×.92 à deux ans, ×.75 la dernière saison, ×.55 en janvier),
    dans les deux sens : tes joueurs comme les dossiers. Une recrue ne se revend pas plus cher qu'on ne
    l'a payée dans la même fenêtre.
  - **En janvier**, un club peut faire signer un des tiens pour juin : le prolonger (cher, et le vestiaire
    l'apprend), le vendre tout de suite, ou le garder jusqu'en juin. Et toi, « Le faire signer pour juin » :
    sans indemnité, 20 % de salaire en plus, deux au plus, et il peut dire non.
  - **Les scènes disent vrai** : un joueur trahi dont le contrat court encore ne part plus « libre », il
    s'en va en juin pour la moitié de sa valeur (`cPartEnJuin()`), et l'argent entre au mercato d'été.
  - **📈 ➡️ 📉** (`cTend()`) sur chaque tuile et chaque dossier : ce que le moteur fera l'été prochain, et ce qui
    s'est vu depuis un an (« va progresser » contre « progresse »). « Il monte » disparaît côté coach. Tris par
    contrat et par progression.
  - **Mesuré**, 120 saisons : annoncé en progrès, il progresse 659 fois sur 662 ; annoncé en baisse, il
    baisse 498 fois sur 605. Sans jamais prolonger, 1,7 départ libre par été ; en prolongeant, 0,35. Prime et
    salaire payés = affichés 60 fois sur 60, aucun doublon, zéro erreur. Aucune migration.
- **LES JAMBES DU GROUPE NE TOMBENT PLUS À ZÉRO, ET ÊTRE FATIGUÉ SE PAIE** (même jour : « les joueurs,
  ils étaient souvent vidés… je fais très peu repos, mais beaucoup de chantiers… et on peut être vraiment dans
  la case fatigué et avoir des bonnes performances »). Les deux étaient vrais. Mesuré avec sept chantiers pour
  une semaine de repos : « vidés » 38 % des semaines dans un petit club, 53 % dans un grand, et 1,90 point
  par match vidé contre 1,86 frais. Une semaine rendait juste ce que coûte un match : tout le reste creusait.
  - **Un rappel** (`C_JAMBES_RAPPEL` = .2, sous 70) : plus elles sont vides, plus elles reviennent. Chaque
    façon de travailler a son niveau : jambes médianes 55 en ne faisant que des chantiers (5 avant), 34 en
    préparant toujours (0), 80 avec un repos sur trois. « Vidés » tombe à 0 % en faisant des chantiers.
  - **La pente sous 60** (`cJambes()`) : 45 de jambes coûte 1,6 de force au lieu de 0,8.
  - L'ordre des politiques tient (40 parcours de deux saisons, points par match ± 0,04) : toujours préparer
    **0,95**, toujours un chantier 1,01 à 1,06, un repos sur trois **1,08**.
- **LES NOUVEAUX, UNE PROGRESSION QUI N'EST PLUS GARANTIE, DES CONTRATS PLUS CLAIRS** (le propriétaire,
  28/12/2026 : « il faut faire une distinction entre les jeunes et les nouveaux… quand on fait jouer les
  jeunes, c'est eux déjà les meilleurs du onze » ; « au lieu de va progresser, peut progresser… que ce soit pas
  une garantie, juste une tendance » ; « sur les contrats, un truc un peu plus clair, un peu plus précis »).
  - **Un nouveau n'est pas encore installé** (`cEstNouveau()`) : une recrue de la saison (`j.arr`), ou un joueur
    de vingt-deux ans ou moins hors du meilleur onze, tant qu'il n'a pas commencé dix matchs pour toi
    (`j.tc`). « Lancer les jeunes » et « Intégrer les jeunes » deviennent **les nouveaux** ; ils prennent
    confiance, leur ligne monte, et ceux de vingt-six ans ou moins progressent. Étiquette « nouveau » dans l'effectif.
  - **La cause des jeunes trop forts** : le gamin qui monte (`monte`) était le plus jeune, titulaire ou non, et
    gagnait 0,3 par semaine sans regarder son potentiel. Il est choisi hors du onze, reste le même toute la
    saison, gagne 0,12 et s'arrête à son potentiel (`cGrandir()`). Mesuré : 73 % des joueurs du chantier déjà
    titulaires avant, **31 %** après (des recrues) ; le gamin passe de +13,9 à **+4,7** par saison.
  - **La progression est une tendance** (`anneeDe()`, tous les clubs, les deux modes) : une année pour rien, normale
    ou double. Chez toi, un jeune sur le banc stagne une fois sur trois, un titulaire une sur dix. Mesuré :
    annoncé en progrès, il progresse **74 %** du temps (99 % avant) ; en déclin, il baisse **60 %** du temps (82 %).
  - **Les mots** (`cTend()`) : « peut progresser », « peut décliner » pour ce qu'on espère ; « progresse », « stagne,
    peut repartir », « tient son niveau », « moins performant » pour ce qu'on a vu depuis un an.
  - **Les contrats** : la durée puis la date (« dernière année (juin 2014) », « 1 an et demi (juin 2015) »), rouge la
    dernière année, orange l'avant-dernière ; ce qui arrive **sans rien faire** ; le salaire avant → après et la
    prime ; sur un dossier, son contrat actuel et celui qu'il signerait. En tête, qui devrait rester, qui hésite,
    qui veut partir.
  - « Faire éclore » demande 6,5 de moyenne au lieu de 6,6 (20 / 13 / 36 contre 17 / 14 / 33 avant). Points par
    match 1,12 contre 1,01 (± 0,05, trente parcours) : pas de baisse. Aucune migration.
- **LE SALAIRE SIGNÉ, LA RETRAITE ANNONCÉE, LA PLACE D'UNE RECRUE, L'ADAPTATION** (le propriétaire,
  28/12/2026, sur ma liste de manques : « les 3 premières, elles sont bien. La 4e aussi »). Tout est dans
  `v2/contrats.js`, mode entraîneur·euse seulement.
  - **Le contrat fixe le salaire** (`j.salV`) : il suivait le niveau chaque été malgré la signature. Il ne
    bouge plus jusqu'au bout, sauf au salaire minimum, et une descente le fait baisser (`cClauseDescente()`).
    `cSalMarche()` est ce qu'il vaudrait aujourd'hui. À plus de 25 % d'écart, un joueur qui joue **sort son
    contrat** (arrêt `augment`, une fois par saison) : l'augmenter, payer plus contre deux ans de plus, ou
    refuser (il s'en souvient en fin de contrat, une fois sur cinq il demande son départ). Possible 4 saisons
    sur 10 dans un petit club, 7 sur 10 dans un grand. `salX` ne sert plus.
  - Le plafond des salaires ne descend plus sous 90 % de la masse déjà signée : sans ça, 20 % des mercatos
    s'ouvraient au-dessus de la limite (7 % avant) ; 0 % après.
  - **La retraite s'annonce en août** (`cTirerRetraites()`, 🏁) : on ne paie plus une prime à quelqu'un qui
    arrête. Mesuré avant : 19 sur 122 raccrochaient l'été de leur prolongation. Après : 19 annonces, 19
    retraites, aucune surprise.
  - **Une recrue demande sa place** (`cVeutPlace()` : 21 ans ou plus, au niveau du onze) : « Tu seras titulaire »
    est une vraie parole (six titularisations sur huit, celui qui sort est nommé) ; « Tu te battras pour ta place »
    coûte 12 % de salaire en plus, et il dit non une fois sur quatre.
  - **L'adaptation** (`j.adapt`, 🧭) : 2 à 3,5 points de niveau en moins au début, une recrue sur deux venue d'un
    autre pays, une sur cinq sinon, jamais un ancien joueur ni un gamin du centre. Jouer et « Intégrer les
    nouveaux » vont plus vite. Il reste dans le meilleur onze : c'est au coach de choisir.
  - Points par match 1,46 à 1,57 (trois passages de 72 saisons) contre 1,57 avant, score = film, zéro erreur, sauvegardes reprises. Aucune migration.
- **LE PRÊT, EN VERSION SIMPLE** (le propriétaire, 28/12/2026 : « t'achètes, tu vends, on se prend pas la
  tête… faut qu'on arrive à rester dans cette démarche-là », puis « c'est ok pour le prêt simplifié »). Dans
  **`v2/prets.js`**, mode entraîneur·euse seulement. Deux joueurs au plus dans chaque sens, tout le monde rentre en
  juin : pas d'option d'achat, d'échange ni de négociation, et il n'en veut pas.
  - **Prêter** (bouton « Prêter » sur la tuile, onglet Vendre) : 25 ans ou moins, hors de ton onze, deux saisons
    de contrat ou plus, si un club moins fort le ferait jouer. Ce club, nommé, paie son salaire. Une fois sur
    cinq ça ne prend pas. Ses matchs se lisent sous l'effectif ; on ne peut pas le rappeler.
  - **Se faire prêter** : un ou deux remplaçants de clubs plus forts parmi les dossiers. Rien à l'achat, son
    salaire. Ni vendu, ni prolongé, ni compté dans « Faire éclore ».
  - **`pr`** (effectif d'un club) et **`pret`** (`S.equipe`) portent le club propriétaire : `cRentrerPrets()` rend
    chacun au sien en juin, même si on a changé de banc. `S.pretes` garde la fiche de ceux qu'on a prêtés.
  - **Mesuré** : prêté et titulaire là-bas, un jeune gagne **4,2** de niveau dans l'année ; resté chez toi avec moins
    de dix matchs, **2,1** ; prêté sans jouer, 0,8. Points par match 1,29 ± 0,04 avec prêts, 1,22 ± 0,04 sans :
    dans le hasard. Aucun joueur perdu ni en double, rechargement et changement de club vérifiés. Aucune migration.
  - **Deux erreurs trouvées au passage.** Le script `ct3.js` ne jouait plus les matchs à partir de la deuxième
    carrière : refait sur 240 saisons, zéro erreur, mais un joueur annoncé en progrès gagne au moins un point
    dans **85 à 89 %** des cas quand la saison est vraiment jouée, et non 74 %. Et dans `gens.js` et `fils.js`, une
    situation jugée possible était retirée au sort avant d'être racontée : elle pouvait être vide et bloquer la
    semaine (un cas sur 1 500 saisons environ, déjà en ligne). On raconte celle qu'on a jugée.
- **APRÈS UNE GRANDE SAISON, LA SUIVANTE ÉTAIT MAL NOTÉE** (le propriétaire, 29/12/2026 : « c'est bizarre
  que mon joueur soit aussi mal noté alors qu'il a des stats aussi bonnes. J'imagine que son âge a un
  impact »). Ce n'était pas l'âge : son niveau est à un point de son sommet. La forme repartait à 60 en
  août, mais **sa référence** (`S.formeRef`) gardait celle de mai. Recalculé sur sa sauvegarde : 97 contre
  60, donc **−0,75 à chaque match pendant huit journées**, puis encore −0,5 à la onzième ; et ces notes
  faisaient baisser la forme pour de vrai.
  - **La référence repart avec la forme** (`demarrerSaison()`). Une partie en cours est remise d'aplomb
    une fois au chargement (`S.formeRefV`), sans changer `VERSION` ; les notes déjà jouées restent.
  - **Une forme en hausse rapporte moins** (`FORME_HAUT` = .2, contre .75) : l'erreur d'août cachait que
    tout le reste de la saison était gonflé. Sans ce réglage la moyenne montait à 7,65.
  - **Un match décisif ne s'efface plus** : la méforme, la tête et le hasard coûtent moins cher avec un but
    ou une passe (`malus()`, la règle du 22/12 sur les actions ratées).
  - **« Ta note : ▲ … ▼ … »** sous le jugement du match, deux raisons de chaque côté au plus. Le calcul et la
    phrase lisent la même liste (`termesNote()`), donc elle ne peut pas raconter autre chose.
  - **Mesuré**, 277 saisons avant, 144 après : notes des six premières journées **6,78 → 7,39** (7,53 le
    reste de l'année), sous 6,5 avec deux buts ou passes 2,8 → **2,2 %**, avec une seule 14,9 → 11,3 % ;
    l'ensemble ne bouge presque pas (7,32 → 7,42, sous 5,0 5,6 → 5,1 %, 9,5 et plus 4,3 → 4,4 %).
  - **Les pastilles s'arrêtaient à trois** (même jour, capture : cinq passes décisives, trois 👟). Au-delà on
    écrit le nombre (`👟×5`, `⚽×4`). Et « Un des rares à surnager » ne sort plus après une victoire.

- **LA NOTE EST UNE ADDITION DE CE QU'ON A FAIT** (le propriétaire, 29/12/2026 : « je vois pas comment
  le système de notes est pensé, je suis même pas sûr qu'il ait été bien pensé depuis le début », puis
  « comment tu arbitres tout ça ? » et « je trouve que c'est mieux de partir de 5 »). Tout est dans
  **`v2/notes.js`**, commun aux deux modes ; les treize termes d'avant ont disparu (`termesNote()`,
  `POIDS_BUT`, `poidsEtat()`, `aleaNote()`, `formeRef`…). Mesuré avant, 7 600 matchs : 22 % des notes ne
  devaient rien au joueur (le score et le hasard), et un coéquipier était noté par un autre calcul.
  - **On part de 5**, chaque ligne est arrondie au dixième et affichée : l'addition tombe juste (0 écart
    sur toutes les notes mesurées). On touche une note pour la lire, la tienne est ouverte.
  - **Le poste dit combien** (`VOL`) : gardien arrêts, sorties, relances courtes et longues ; défenseur
    duels, interceptions, hors-jeu provoqués ; milieu ballons récupérés, passes vers l'avant, occasions
    créées ; attaquant appels, tirs, occasions manquées. Tout le monde peut tout faire, buts et passes
    compris ; un gardien passe décisif une fois de temps en temps, et marque presque jamais.
  - **L'état dit ce qu'on réussit** (`noterJoueur()`), il ne touche plus la note : le niveau de l'axe face à
    l'adversaire (physique : duels, ballons ; technique : passes, occasions, relances ; poste : tirs,
    arrêts, interceptions ; mental : appels, hors-jeu, et moins d'erreurs), la forme (la réussite), la
    fraîcheur (le nombre d'actions). Calculé pour un milieu, à match égal : douze points de niveau en plus
    ou en moins 6,9 / 6,1 ; forme au plus haut ou au plus bas 6,8 / 6,2 ; vidé 6,1 au lieu de 6,5 ; le
    mental seul ne pèse qu'un dixième ou deux (il joue surtout dans les faits de match).
  - **Une action vaut ce qu'elle change** (`ACT`, `valeurButs()`) : but de la victoire 1,5, ouverture ou
    égalisation 1,3, break 1, but de plus ,7 ; une passe décisive 55 % du but. Un choix en match a sa ligne
    et son nom. Au-dessus de 8,5, tout compte moitié (une ligne aussi).
  - **Un entrant reste près de 5** ; `noteV()` ramène sa note à 90 minutes pour le coach, la forme et le
    mental, et les moyennes pèsent les minutes (`moyenneNotes()`, `ajouterNote()`).
  - **Les seuils qui lisent une note ont suivi le départ à 5** (coach, forme, stade, offres, progression,
    « Faire éclore » à 6,3). La forme d'un coéquipier se juge surtout contre la moyenne de son équipe ce soir-là :
    sans ça une petite équipe perdait la forme toute l'année (−0,95 contre +0,47 avant ; +0,51 après).
  - **Mesuré**, plusieurs passages de 80 à 110 saisons : tes notes 7,0 à 7,2 de moyenne (7,3 avant), sous 5 7 à
    8 % (6 % avant), 9,5 et plus 1,4 à 2,2 % (3,7 à 4 % avant), un 10 0,2 à 0,7 % ; un but 7,6, trois
    contributions ou plus 9,0 ; coéquipiers 90 minutes G 6,6 · D 6,6 · M 6,9 · A 7,0. Matchs par saison 28
    à 31 et titres 0,27 à 0,36, comme avant. Entraîneur·euse 1,30 et 1,40 point par match (± 0,09) contre 1,20
    (± 0,06) : dans le hasard. Sauvegardes de la version en ligne reprises, y compris en plein match. Aucune migration.
  - **Trouvé au passage** : un carton jaune né d'un choix en match comptait double, dans la note et vers la
    suspension.
  - **Limite** : les actions sont tirées pour chaque joueur à partir du score et des forces, elles ne
    décident pas du score ; l'adversaire n'a pas de statistiques.
- **LE SCORE NAÎT DES OCCASIONS, CHAQUE CLUB A UN STYLE, ET LA NOTE SUIT** (le propriétaire, 29/12/2026 :
  « pourquoi ces actions, elles expliquent pas le score… elles décident pas du score ? », puis « ok, pour le
  score, c'est très bien comme ça. Pour le style, j'aime bien ce que tu as proposé »). Le socle est dans
  **`v2/jeu.js`**, commun aux deux modes.
  - **Des occasions d'abord, des buts ensuite** (`tirerOccasions()`, `poserOccasions()`) : le niveau, la forme et
    les jambes décident combien on s'en crée et combien on en met. Chacune a une difficulté (`OCC` : pousser au
    fond, face au gardien, tête, frappe, de loin, penalty), un tireur, un passeur, ou un défenseur qui l'empêche.
    La moyenne de buts reste celle d'avant. L'écran de résultat dit « Occasions : 7 – 3 », rien de plus.
  - **Cinq styles, chacun en bat deux et perd contre deux** (`STYLE_BAT`) : l'attaque placée, le pressing, le bloc
    bas, le contre, le jeu direct. Un style qui en bat un autre vaut au plus 2,5 points de force environ, selon ce qu'on le
    maîtrise : le niveau décide toujours. Deux pressings font 13 occasions, deux blocs bas 8,5.
  - **Entraîneur·euse, trois questions séparées.** La **stratégie** (écran `cstrat`, journées 0, 9, 17 et 25) : le
    style, face aux adversaires des semaines qui viennent. La **semaine** : préparer, un chantier (« Notre
    style » remplace le pressing), récupérer. Le **onze** : deux idées de plus, « Taillé pour notre style » et
    « Ceux qui sont en forme », cachées quand elles ne changent rien. Chaque joueur de champ a une **qualité**
    (technicien, rapide, infatigable, solide, passeur), bonne pour deux styles, lue dans l'effectif et les dossiers.
  - **La 65ᵉ nomme qui entre et pourquoi** (il manque de rythme, il n'est pas installé, tu lui as promis), ou on
    laisse l'équipe comme ça. Les changements habituels se font quand même.
  - **Joueur·euse : un mercato d'hiver** (écran `hiver`, après la trêve) quand tu joues peu, ou quand tu
    brilles : signer, le dire à ton coach, ou te taire. Mesuré : une offre toutes les trois ou quatre saisons.
  - **Les notes.** Un but se partage entre le tireur et le passeur selon sa difficulté ; le résultat pèse
    ±0,3 à 0,6. Physique : les duels. Fraîcheur : tenir après la 60ᵉ. Forme : la réussite du moment. Mental :
    les erreurs. Chacun, poussé d'un bout à l'autre, déplace la note d'environ 0,6 point (0,2 à 1,1 selon le
    poste) ; le niveau (± 12), d'environ un point. Tous les seuils qui lisent une moyenne ont baissé d'autant (`NOTE_DECALE`).
  - **Mesuré.** Une équipe : victoire **6,3** (6,7 dans un grand club), nul **5,5 à 5,8**, défaite **4,6 à 4,8**. Toi : 7,4 /
    6,1 à 6,4 / 5,4 à 5,6 ; deux buts ou passes dans une victoire, 8,2. Matchs par saison 25 à 28 (26 avant), titres 0,10 à 0,28
    (0,16, petits échantillons). Coach, 200 parcours de deux saisons : 0,98 point par match avant ; les cinq styles entre 0,94 et 0,98
    (± 0,02), garder le sien 0,92 et 0,98 (deux passages), choisir selon le calendrier et ses joueurs 1,03 et 1,04, au hasard 0,92. Score = film, addition
    exacte, 0 erreur, 0 texte cassé ; sauvegardes de la version en ligne reprises. Aucune migration.
  - **Trouvé au passage** : un choix de coupe qui te faisait sortir à l'heure de jeu ne coupait que tes minutes ; tu
    pouvais encore marquer à la 80ᵉ. Et un penalty du film finit maintenant quelque part côté coach aussi.
  - **Limites** : les idées de onze se valent (0,93 à 0,97 point par match) ; le choix de la 65ᵉ sert les joueurs,
    pas le résultat du soir.

- **TROIS ONZE, ET UN ADJOINT QUI CONSEILLE** (le propriétaire, 29/12/2026 : « j'ai peur que ça crée… la
  catégorie de ceux qui rentrent ni dans l'un ni dans l'autre, et que eux se retrouvent à ne jamais jouer »,
  puis « le plus en forme, le plus fort, et ceux qui attendent, faudrait leur trouver un autre nom » et « le rôle
  du coach adjoint, il était un peu invisible »). Mode entraîneur·euse seulement.
  - **Six idées de onze deviennent trois** (`CCOMPOS`) : **Le plus fort** (le niveau, et un joueur fait pour le
    style passe devant à niveau proche), **Le plus en forme** (forme et fatigue ensemble), **Faire tourner**
    (d'abord « Place au banc », renommé par lui ; jusqu'à quatre joueurs qui n'ont pas commencé depuis trois matchs, sept un mercredi). « Reposer ceux de
    mercredi » reste le samedi d'une semaine à deux matchs. L'écran nomme ceux qui attendent, avec le nombre de matchs
    (`cAttend()`). Les anciens choix se traduisent au chargement (`COMPO_AVANT`).
  - **L'adjoint a son rôle** (`v2/adjoint.js`, `cConseil()`) : une fois par semaine, il dit quel onze il mettrait et
    quel chantier il avancerait (🧢 sur les deux). Il compare la force de chaque onze samedi, la fatigue, ceux
    qui attendent, et ce qu'une séance rapporterait sur les huit prochains matchs. Il voit la meilleure réponse 40, 50,
    60, 70 ou 80 % du temps selon son niveau (95 au départ ; lui : « j'aurais monté à 80 max… faut qu'on ait une part
    d'instinct aussi ») ; à partir de trois étoiles il dit pourquoi, et la raison est toujours vraie.
  - **Un rôle par personne** : l'analyste seul lit l'adversaire (`cJusteStaff()`, l'adjoint n'y compte plus, l'analyste
    pèse un peu plus). L'écran les nomme tous les deux. Les coups de pied arrêtés passent de 0,5 à 1,4 de force
    et la condition récupère mieux (.05 → .08) : mesuré, ces deux chantiers ne rapportaient rien.
  - **Mesuré**. Joueurs de champ qui commencent trois matchs ou moins dans la saison : 3,4 sur 19 avec toujours « Le plus fort »,
    1,4 avec « Le plus en forme », **0** avec « Faire tourner », 0,2 à 0,7 en alternant. Points par match, 250 parcours
    (± 0,02) : suivre un adjoint cinq étoiles **1,00**, une étoile 0,985, tout au hasard 0,94. L'écart entre une et cinq
    étoiles est dans le hasard : ses conseils se valent en points, c'est surtout le choix du chantier qui compte.
  - **Trouvé** : le préparateur physique promettait des blessures « deux fois plus rares ». Il n'agit que sur un groupe vidé :
    21 blessures par saison à une comme à cinq étoiles tant que les jambes vont bien, 30 contre 25 quand elles sont vides. Le texte dit vrai maintenant. **Personne ne s'occupe des
    blessures** : c'est la place d'un kiné, proposée au propriétaire, pas codée.
  - Vérifié : onze annoncé = onze joué sur 594 matchs, score = film, 0 erreur, 0 texte cassé ; sauvegardes de la version
    en ligne et anciens choix de onze repris. Aucune migration.

- **QUATRE REGARDS DIFFÉRENTS, UN KINÉ, ET DES ÉCRANS DEUX FOIS PLUS COURTS** (le propriétaire,
  29/12/2026 : « la limite entre l'analyste, l'adjoint et le préparateur, elle est un peu floue… que ce
  que chacun conseille, ce soit pas la même chose » ; « le kiné, c'est celui qui soigne les bobos » ;
  « j'aime pas que le jeu il soit autant explicatif tout le temps… il faut réussir à rendre ça le plus
  digeste et le plus rapidement possible »). Mode entraîneur·euse pour le staff, les deux pour les écrans.
  - **Chacun son regard** (`adjoint.js`, `cConseil()`) : 🎥 l'analyste, ce qui gênera l'adversaire (samedi ou
    les suivants, et le style quatre fois par saison) ; 🧢 l'adjoint, le onze et ce qui fera progresser
    l'équipe, plus un avis à la mi-temps et à la 65ᵉ (`cAvisMatch()`) ; 💪 le préparateur, ce qui fatigue le
    moins ; 🩹 le kiné, qui va casser, jamais de football. Aucun ne dépasse 80 %. Une ligne par personne, et
    son icône sur le choix qu'il ferait. Ils sont d'accord (à deux au moins) une semaine sur cinq.
  - **La réussite des choix en match passe de l'analyste à l'adjoint.** Les chantiers ne fatiguent plus tous
    pareil (`C_CH_COUT`, `C_STYLE_COUT`) : arrêtés 2, cohésion 3, nouveaux 4, condition 8, le style de 4 (bloc
    bas) à 8 (pressing). Les coups de pied arrêtés valent deux fois plus contre un bloc bas (`cArretesFace()`).
  - **Le kiné est un cinquième poste**, enveloppe augmentée d'autant (`C_ENV_CINQ`). **Une seule porte pour les
    blessures** (`cRisque()`) : la malchance, celui qui enchaîne, un groupe vidé. Enchaîner ne coûtait presque
    rien avant, alors que l'écran prévenait. Il fait aussi revenir plus vite (`cSoigne()`). La scène « il veut
    arrêter untel » est la sienne. Une partie d'avant reçoit un kiné au mieux de l'enveloppe.
  - **La 65ᵉ ne s'arrête que si elle a une raison** : le score a bougé, tu mènes de deux buts et quelqu'un
    attend, ou une parole est en jeu. Arrêts mi-temps + 65ᵉ : 1,75 par match avant, 1,3 après.
  - **LA RÈGLE DES ÉCRANS : un choix, ce qu'il rapporte, ce qu'il coûte.** Pas de phrase qui explique une
    règle : elle va dans le « ? ». Trois pastilles en tête de la semaine, la fiche adversaire repliée, les
    notes à deux par rangée, les changements sur une ligne, les consignes dans le film, la boutique en trois
    rayons repliés, « ce qui a bougé » à quatre cases. Mots affichés par saison : entraîneur·euse
    **41 700 → 27 600**, joueur·euse 35 300 → 25 400 ; la semaine du coach 467 → 260 mots, 2 531 → 1 716 px.
  - **Mesuré.** Du premier au dernier niveau : kiné **2,08 → 1,04** blessé en moyenne, préparateur jambes 60 → 73,
    adjoint 57 → 64 % de choix réussis, analyste 54 → 77 % de lectures justes. Tout le staff à ★ ou à ★★★★★, en
    les écoutant à tour de rôle : **0,87 contre 1,13** point par match (± 0,03), quand l'écart d'avant était dans
    le hasard. À ★★★, n'écouter que l'analyste vide les jambes (0,85), que le préparateur ne construit pas assez
    (0,91), que l'adjoint 0,97 ; analyste et adjoint avec une récupération sur deux semaines, 1,09.
  - **Ce que tous les ajouts des 28 et 29/12 ont fait au jeu**, contre la version en ligne : entraîneur·euse 0,91
    point par match contre 0,90 (± 0,05), même place (12,6ᵉ), 1,28 but marqué contre 1,29 ; joueur·euse 26 à 27
    matchs par saison contre 28 à 29, 8,7 buts contre 9,4, notes 6,8 contre 7,35 (voulu : on part de 5). L'équilibre
    n'a pas bougé. Blessés du coach en vraie partie : 2,3 contre 1,9, parce qu'un petit club a un petit kiné.
  - Vérifié : score = film, notes et onze annoncés justes, 0 texte cassé, sauvegardes reprises. Aucune migration.
  - **Limite** : l'analyste conseille de préparer samedi neuf semaines sur dix ; le suivre toujours épuise l'équipe.
- **ON VOIT D'ABORD, ON LIT SEULEMENT SI ON TOUCHE** (le propriétaire, 29/12/2026, sur les maquettes : « j'aime
  trop la nouvelle DA… franchement, je vois aucun retour sur les pages »). Les composants sont dans **`v2/da.js`**,
  communs aux deux modes : l'affiche du match, les jauges à cinq crans, le curseur du rapport de force, les puces
  (une icône et une flèche ; on touche pour lire), les tuiles à deux colonnes, les cases, la ligne du match (nos
  moments au-dessus, les leurs en dessous), la barre du bas qui ouvre l'adversaire, l'effectif, la situation.
  - **La règle pour tout écran nouveau** : une seule chose en grand, les choix visibles sans défiler, chaque choix dit
    ce qu'il rapporte (bleu) et ce qu'il coûte (rouge). Le reste est une puce, un volet, ou va dans le « ? ».
    Une icône seule ne se devine pas : une puce sans flèche ni nombre porte un mot (`motPuce()`).
  - **Mesuré** à 390 px, avant puis après : semaine du coach 1 649 px et 197 mots → **870 et 89** ; résultat 1 329 et 205 →
    **moins d'un écran et 60** ; bilan 2 187 et 297 → 895 et 83 ; mercato 1 863 et 250 → 1 120 et 190 ; semaine du
    joueur·euse 1 653 et 229 → **moins d'un écran et 77**. L'onglet Vendre est à une ligne par joueur (on touche pour vendre,
    prolonger, prêter).
- **LE DOUTE SUR LES RECRUES** (même jour : « le doute sur les recrues, je suis d'accord »). Mode entraîneur·euse, dans
  `coach.js` (« LE DOUTE »). Un dossier porte `vu` et `doute` : une bande dorée entre **remplaçant** et **titulaire** (ses
  mots), avec un trait au niveau de ton onze. Le joueur est toujours dans la bande. Elle est courte avec un bon
  recruteur (± 8 points à ★, ± 5 à ★★★), nulle pour un ancien joueur à toi, petite pour un gamin du centre. Prix et salaire
  suivent `vu` : une bonne affaire existe, un flop aussi. « Envoyer le recruteur » (trois voyages) raccourcit la bande des deux tiers ;
  pendant ce temps, un autre signe (25 fois sur 159). Au bout de cinq matchs, le verdict tombe si l'écart est d'au moins deux points.
  Mesuré : 816 dossiers, **0 hors de la bande**, écart médian 2,2 points.
- **LES DERBYS ET LES RIVAUX** (« ça j'aime bien ») : **`v2/rivaux.js`**. Le vrai derby (`DERBYS`) compte double pour le stade et le
  club ou le président ; un club sans derby a **un rival**, le club de sa taille, toujours le même, et on tient les comptes
  (`S.duels`) ; l'homme qui a pris ta place, ou ton ancien adjoint ; ton ancien club. L'affiche devient rouge avant le choix. Trois
  arrêts : les supporters aux grilles, la question au joueur·euse, « tu fêteras, si tu marques ? ». Mesuré avant d'ajouter le rival :
  6 matchs spéciaux en 1 025 semaines ; après, **3 par saison**.
- **LE LIVRE DES RECORDS, SUR TOUTES SES PARTIES** (« basé sur toutes les expériences de jeu qu'on a eues ») :
  **`v2/records.js`**, clé `ac2-records`, hors sauvegarde. Il relit une fois le journal des parties existantes, puis juge chaque saison
  au bilan : un bandeau pour le premier record battu, une ligne pour les suivants, et ceux ratés de peu. Effacer une partie
  n'efface pas ses records. Le livre entier est dans 📁 et sous le bilan.
- **LES GENS AUTOUR DU JOUEUR·EUSE DONNENT LEUR AVIS** (« au cours de la saison, on le voit un peu moins ») : `avisProches()` dans
  `gens.js`. L'adjoint du club, puis ceux qu'on paie (préparateur, kiné, mental, analyste) et les tiens : chacun a sa raison,
  son icône est sur la séance qu'il choisirait, et ils se contredisent. Ce qu'ils ont évité ou rendu s'écrit après le match
  (`gensApport()`) et au bilan.
- **Mesuré sur l'ensemble**, contre la version en ligne : coach autour de **1,0 point par match des deux côtés** (130 parcours chacun, écart de 0,03 au plus pour une marge de ± 0,03),
  joueur·euse 26 matchs par saison contre 24, notes 6,25 contre 6,23 : l'équilibre ne bouge pas. Score = film, 0 texte cassé, 0 page
  qui déborde sur dix saisons ; sauvegardes de la version en ligne reprises, y compris en plein match. Aucune migration.
- **Refusés, à ne pas reproposer** : devenir sélectionneur, le jour des jeunes. **Les idées de Football Manager deviennent des arrêts**, pas
  des réglages permanents (« prendre les quatre points et regarder comment on peut s'en inspirer pour créer des arrêts ») : la
  liste lui est proposée, rien n'est codé.

- **NEUF ARRÊTS VENUS DE FOOTBALL MANAGER** (le propriétaire, 29 et 30/12/2026 : « regarder comment nous on
  peut s'inspirer de ce qu'ils font pour créer des arrêts plutôt », puis « je m'attendais à plus de trucs
  inspirés de Football Manager. Mais ceux que tu as proposés, ils sont bien. On en cherchera d'autres plus
  tard »). Tout est dans **`v2/terrain.js`**, commun aux deux modes. Deux règles : chaque situation part d'un
  vrai fait de la partie, et celui qui paie est nommé avant le clic.
  - **Coach, en match** : `lateral` (un défenseur débordé, après trois occasions contre vous ; rester bas, le
    sortir, envoyer un milieu l'aider, lui faire confiance) et `fort` (leur homme fort, trois points au-dessus
    de ton club : un homme sur lui, tout le monde, ou garder le ballon). Deux fois par saison au plus. Elles
    changent la suite du match par `fac`, pas le score directement.
  - **Coach, dans la semaine**, une fois par saison au plus : `compte` (l'analyste a compté les buts encaissés par
    quart d'heure, `S.tranches` ; ce qu'on décide dure six matchs et n'agit que sur ce quart d'heure, `S.fuite`),
    `plaque` (plus d'un quart des buts sont de lui ou viennent de lui), `courir` (il marque et ne défend pas, deux
    coéquipiers nommés se plaignent), `influence` (un ancien qui rumine et le gamin qui l'imite).
  - **Joueur·euse** : `coule` (ton défenseur est débordé : redescendre ou rester devant), `colle` (on te colle un
    homme : l'emmener loin, ou demander le ballon), `soiree` (l'ancien t'invite à sortir, avant 23 ans, deux fois
    dans une carrière).
  - **Mesuré** : fréquence par saison, `lateral` 1,6 · `fort` 1,8 · `influence` 0,75 · `courir` 0,5 · `compte` 0,4 ·
    `plaque` 0,2 ; joueur·euse `coule` 1,4 · `colle` 1,2 · `soiree` 0,5. « Changer plus tôt » : premier au dernier
    changement avancés de huit minutes, buts encaissés après la 75ᵉ 0,33 → 0,21 par match. Points par match du
    coach 0,96 contre 0,98 pour la version en ligne (68 parcours de deux saisons de chaque côté, ± 0,04) : égalité.
    Score = film, 0 but hors du terrain, 0 texte cassé, sauvegardes reprises. Aucune migration.

- **UN BUT RESTE UN BUT** (le propriétaire, 30/12/2026 : « je mets 2 buts, une passe D et j'ai 7… même si c'est
  peut-être des buts faciles, je trouve que c'est peu »). Un but poussé au fond quand on menait déjà valait 0,3, soit
  deux duels gagnés. Plancher : **0,8 pour un but, 0,45 pour une passe décisive** (`BUT_MIN`, `PASSE_MIN`, notes.js),
  pour toi comme pour tes coéquipiers. Son match passe d'environ 7 à 7,6. Mesuré, 60 débuts de saison de chaque côté :
  la moyenne ne bouge pas (6,36 → 6,35 et 6,23), deux buts et une passe : le dixième centile passe de 6,8 à 7,0-7,5.
- **« SITUATION » ET « EFFECTIF » : ON VOIT, ON TOUCHE POUR LIRE** (même jour : « un des trucs que j'ai bien aimé, c'est
  le fait de cacher les informations sous un bouton… il y a peut-être un truc à faire un peu pareil pour l'effectif et pour
  la situation »).
  - **Situation** : `secSit()` et `celSit()` (sixième paramètre `o` : `v` une jauge, `mot` un mot, `ton`, `html`). Une case
    par chose, une flèche si ça a bougé, la phrase sous la section quand on touche. « Ta place » devient une case, et la
    hiérarchie du poste s'ouvre dessous.
  - **Effectif** : `ligneEffHTML()`, un joueur par case (nom, alertes, et à droite **ce qu'on a choisi de trier**) ; le
    détail s'ouvre quand on touche, un seul à la fois, avec sa forme en jauge (et ses jambes au coach). L'entente d'une
    ligne est une jauge dans son titre (`teteLigne()`, aussi dans l'onglet Vendre).
  - **Bug corrigé** : passer de l'onglet adversaire à l'onglet Effectif pouvait montrer un volet vide (il héritait de l'état
    replié du classement dans `rendreSurPlace()`).
- **LES TABLETTES** (« c'est pas optimisé pour les tablettes »). Le jeu restait à 560 px de large, en taille de téléphone. Au-delà
  de 740 px, tout grandit (`zoom` sur `.wrap`) ; **au-delà de 1 000 px (tablette couchée, ordinateur), l'écran se coupe en deux** :
  ce qu'on décide à gauche, le volet à droite, toujours ouvert (`.cote`, `LARGE` dans da.js) ; au résultat, le film et les
  notes sont à droite. Un écran sans volet reste centré.
- On ne « perd plus le fil » d'un match qu'on vient de quitter (vu : « tu sors à la 56ᵉ », puis « tu perds le fil à la 57ᵉ »).

- **LA PASSE VERS L'AVANT D'UN DÉFENSEUR VAUT MOINS** (le propriétaire, 30/12/2026 : « c'est pas le même exercice en
  fonction de la position où on est sur le terrain »). Mesuré : elles rapportaient 0,4 ou plus dans 15 % des matchs d'un
  défenseur. Elles sont plus faciles derrière (`ACT.avant.D` : réussite .78, .02 la passe, ratée toujours −.06) ; une
  interception passe de .13 à .17 et un duel gagné de .15 à .16. Après : **0 %** à 0,4 ou plus, 0,04 en moyenne au lieu de
  0,14, les interceptions deviennent sa première ligne, et sa moyenne reste celle d'un milieu (5,74 et 5,74). Une clé de poste
  dans `ACT` remplace les valeurs de la ligne pour ce poste.

- **L'AIDE EST À JOUR, ET ELLE SE TOUCHE** (le propriétaire, 30/12/2026 : « je crois que la page aide, elle est pas à
  jour »). Elle décrivait l'effectif d'avant, ne disait rien des onglets du bas, de la Situation, du plan du coach ni des
  options 📋 et ⭐, et six écrans où l'on décide n'en avaient pas. `aideEcran()` est réécrite : arrêts, mi-temps, consignes,
  club qui appelle, départ en janvier en plus. Un titre par sujet, le premier ouvert, un seul à la fois.
  - **⏳ voulait dire trois choses** : il ne garde que « il attend son tour ». Un contrat qui finit en juin est 📄, un
    chantier à entretenir 🔁.
  - **La règle** : un écran qui change, ou un symbole nouveau, change son aide dans le même lot. Vérifié en jouant deux
    saisons par mode et en comparant les symboles affichés sur chaque écran à ceux que son aide explique.
- **LE MOIS DE JANVIER DU JOUEUR·EUSE** (le propriétaire, 30/12/2026 : « T'es sûr d'avoir mis le mercato d'hiver
  pour les joueurs ? », puis « oui, code le mois de janvier »). Il existait, mais invisible : mesuré, une offre un hiver
  sur trois et **rien à l'écran** les autres années. Tout est dans **`v2/janvier.js`** (écran `hiver`, `S.janvier`).
  - **Chaque hiver à partir de janvier 2000** (`eraHasWinterMercato`), après la trêve. D'abord ce que ton club a fait à ton
    poste (`jaMouvement()`) : un vrai joueur d'un vrai club arrive et le moins fort s'en va chez lui, ou celui qui était devant
    toi part. Mesuré : 10 à 17 % d'arrivées (plus si tu es blessé longtemps), 3 à 9 % de départs. Puis ton agent demande :
    trouve-moi un club / écoute / je reste. Chercher peut se savoir (22 à 43 %, moins avec un bon agent) : −9 coach, −6 club.
  - **Jusqu'à trois clubs**, à l'étranger ou dans l'autre division compris, en onglets. Personne n'appelle : l'écran dit la vraie raison.
    Dans un championnat jamais vu, ta place est « sur le papier » ; annoncé dans leur onze, tu y es 94 % du temps.
  - **Arriver en cours de saison** : `jaAutomne()` joue leurs dix-sept journées, `installer()` est commun avec l'été, plus
    d'Europe cette saison.
  - **Mesuré**, 60 carrières de douze ans par ligne : quand tu joues peu, partir donne **11,0 titularisations** sur la fin de saison contre
    **6,3** en restant ; partir tous les hivers coûte des titres (0,19 par an contre 0,28 ± 0,02). 0 hiver muet, 0 joueur en double, 0 erreur ;
    une partie arrêtée sur l'ancien écran garde son offre. Aucune migration.
  - L'arrêt « L'offre d'hiver » est retiré : il faisait doublon, et il sortait même avant 2000, quand personne ne partait en janvier.
- **LA FORME DES MOTS** (le propriétaire, 30/12/2026, capture de « Ton staff » à l'appui : « c'est du texte, des longues
  phrases… c'est ça qui rend un peu le jeu immersif. Dans le fond, on est pas mal. Mais dans la forme, ça peut être plus joli »).
  Aucun mot n'est retiré, on les range. Tout est dans **`v2/mots.js`**, commun aux deux modes. **La règle pour tout texte nouveau** :
  - **Quelqu'un parle : une bulle** (`causerHTML()`, `bulleHTML()`). Le texte est coupé à ses « … » ; ce qui est autour devient le décor, en plus
    petit. Un mot cité au milieu d'une phrase n'est pas une bulle. L'icône du titre d'un arrêt dit qui parle (`VOIX`).
  - **Plusieurs choses à la suite : une rangée par chose** (`lisHTML()`), jamais une ligne de « · » : ton staff (nom, métier, effet, étoiles), les absents
    et leurs journées, tes gestes, ce que tu as bâti, ce que tu paies pour six mois, les avis, ta qualité et ton défaut.
  - **Ce qu'un choix rapporte ou coûte : une pastille** bleue, orange ou rouge avec son icône ; le texte, lui, est clair (`pills()`).
  - Une case touchée : la première phrase en grand, le reste en petit, la conséquence sous un trait (`detailHTML()`).
  - Mesuré : 134 textes, 88 avec une bulle, 0 mot perdu ; la plupart des écrans gardent leur hauteur, les offres prennent 230 px de plus.
    Corrigé au passage : « Ce que tu as bâti » était une case vide.
- **« RIVALITÉ », PLUS « DERBY »** (même jour : « j'ai un match Barça-Real et t'as mis derby… toutes les rivalités ne sont pas des
  derbys »). Le mot « derby » n'est plus affiché nulle part ; `derby` reste le nom interne des grandes rivalités, celles qui comptent double.

- **LE STAFF DU JOUEUR·EUSE MONTE JUSQU'À CINQ ÉTOILES, ET ÇA SE FAIT DEPUIS « SITUATION »** (le propriétaire,
  30/12/2026 : « je ne peux pas améliorer mon staff en mode joueur »). Vérifié sur sa sauvegarde : quatre métiers étaient déjà
  à leur maximum (trois étoiles), trois n'avaient aucun niveau, 18 M€ dormaient, et rien ne le disait.
  - **Les sept métiers ont cinq crans** (`BOUTIQUE[].niv`, effets dans `STAFF_FX`, lus par `fxStaff()`). Les anciens effets n'ont
    pas bougé ; les crans 4 et 5 sont chers (4 à 10, plus 12 % par an) et aident un peu plus.
  - **`staffJoueurHTML()`** : une rangée par métier, la même dans la boutique et dans « Situation » (case Ton staff, toute l'année),
    avec ses étoiles et le prix du cran suivant, ou « au maximum ». Un premier toucher montre, un deuxième paie ; l'écran reste en place.
  - **Quand l'argent manque en juin**, le plus cher perd un cran, et ainsi de suite ; quelqu'un ne s'en va que quand tout le monde est
    au premier. `majEntretien()` recompte le coût par an à chaque achat.
  - **L'arrêt « mieux que lui »** (`staffUp`) propose maintenant quelqu'un de **deux** crans au-dessus, et l'autre perd sa place ; l'aider à
    grandir lui en donne un, tout de suite. `S.vie.montee` ne sert plus qu'aux anciennes sauvegardes.
  - **Mesuré**, 50 carrières de dix ans par ligne, staff imposé : sans personne 20 % des semaines à l'infirmerie, trois étoiles partout 10 %,
    cinq **8 %** ; matchs par saison 31 / 36 / 37 ; notes 7,0 partout ; titres par saison 0,62 / 0,61 / 0,66 (± 0,03) : pas de carrière trop
    facile. En achetant tout ce qu'on peut, on tient 24 étoiles sur 35 au bout de dix ans. Aucune migration.

- **LA DURÉE D'UN CHANTIER EST JUSTE, ET LE STAFF OUBLIE CE QUI EST EN PLACE** (le propriétaire, 30/12/2026 : « il est écrit tient
  3 semaines, mais c'est pas respecté… j'ai l'impression que ça reste tout le temps cette semaine », puis « ils recommandent des
  entraînements où on est déjà opérationnel »). Mode entraîneur·euse.
  - **Trois causes.** L'écran passait de « tient 3 semaines » à « à entretenir » sans décompte ; le style remonte à chaque match et
    l'écran l'ignorait (vu : 22 semaines de suite « à entretenir » sans jamais retomber) ; l'adjoint et l'analyste n'avaient aucune limite, le
    préparateur s'arrêtait à 80 (en place dès 55). **Un conseil de l'adjoint sur trois** visait un chantier en place.
  - **`cChApres(id, l)`** (coach.js) est la seule règle de ce qu'une semaine sans séance change ; le moteur, l'écran et le staff la lisent. Le
    nombre comprend la semaine en cours et baisse d'un par semaine : ✅ tient 4 semaines, 🔁 tient 2 semaines, 🔁 retombe après samedi, ou
    « tient jusqu'en juin ». Après une séance, le compte rendu dit combien de semaines ça tient.
  - **`cChConseillables()`** : personne ne conseille un chantier en place, sauf la semaine où il va retomber. S'il n'y a rien à dire, on se tait.
  - **Mesuré**, 500 saisons : 13 166 durées annoncées, 63 fausses, toutes pour la même raison : la combinaison sur coup de pied arrêté jouée
    en match, qui fait retomber le chantier. L'option le dit maintenant avant le clic. Conseils de l'adjoint sur du déjà en place : 33 % → **4 %**, tous la
    dernière semaine. Suivre le staff : 1,06 point par match contre 1,03 (± 0,02), une égalité. La vitesse des chantiers n'a pas changé. Aucune migration.
- **LES CHANTIERS SE VOIENT SUR LE TERRAIN, ET LE STYLE S'USE** (le propriétaire, 30/12/2026 : « je me rends pas toujours
  compte de l'impact du chantier sur le terrain » ; « un style, il peut se dégrader parce que les adversaires comprennent ta
  mécanique… il faut de temps en temps reprendre les bases »). Mode entraîneur·euse.
  - **Il avait raison sur les coups de pied arrêtés** : le chantier ajoutait un peu de force, et le film collait l'étiquette au
    hasard sur des buts qui auraient eu lieu. Un but sur six environ vient maintenant d'un corner ou d'un coup franc chez tout
    le monde (`CPA_PART`, jeu.js), et le chantier crée **de vraies occasions en plus** (`C_CPA_BUTS`, `cTravailSegs()`).
  - **La condition agit après la 75ᵉ** (`C_TARD`) : on y marque plus, on y encaisse moins, en plus de la récupération et des blessures.
  - **Le style ne garde que ses bases en jouant** (50) ; le reste perd 15 % par semaine (`C_STYLE_USE`). Il tient quatre ou cinq
    semaines après une séance, un peu plus que les autres. « Il ne retombe plus tant qu'on le joue » : proposé, **refusé**.
  - **Sous le score** (`cTravailSoirHTML()`) : la préparation et ce qu'elle valait, chaque but venu d'un chantier. La préparation porte ▲▲
    ou ▲▲▲ sur sa tuile (« pas assez marketée »). **Dans Situation et au bilan** (`cTravailCases()`, `S.trav`) : ce que chacun a donné
    cette saison, en place et sans lui. Ce sont des comptes, pas des estimations.
  - **Mesuré**, 110 saisons par ligne, chantier à zéro puis en place (± 0,04 point par match) : arrêtés 1,10 → 1,28, **8,3 → 14,5 buts
    par saison** sur coup de pied arrêté ; condition 1,04 → 1,23, fins de match **10,0–13,3 → 13,3–10,7** et 1,35 → 0,91 blessé ;
    cohésion 1,11 → 1,21 ; style 1,09 → 1,32.
- **LE VESTIAIRE PEUT PRENDRE FEU** (même message : « c'est un long fleuve tranquille… j'ai 62 ans dans le jeu, et j'ai jamais vu un
  vestiaire prendre feu »). Mesuré avant : après la douzième saison, une ligne était à 95 ou plus **82 %** des semaines. Tout est dans
  **`v2/vestiaire.js`**, mode entraîneur·euse.
  - **Plus une ligne est haute, moins elle monte** (`bougerLigne()`, coach seulement) : 82 → 6 à 9 %, médiane 88 en fin de carrière.
  - **Sept étincelles, chacune partie d'un vrai fait** (`FY_CAUSES`) : deux joueurs pour une place, ceux qui ne jouent plus, la causerie dans
    le journal, un salaire qui sort, quatre matchs sans gagner, deux vedettes quand tout va bien, une recrue et un ancien. Trois temps :
    l'étincelle, ça se voit dehors, ça brûle (il part, tu prends tout sur toi, ou on finit la saison comme ça). `S.foyer` est le
    feu en cours, `S.fyHist` les anciens ; chaque semaine, les trois lignes s'éloignent. La cohésion en place le rend deux fois plus rare.
  - **Mesuré** : 0,9 feu par saison, **un sur trois se propage** ; points par match inchangés.
- **UNE ACTION NE FAIT PLUS SAUTER LA PAGE** (même jour : « quand on achète un élément en boutique, très souvent ça referme toutes les
  fenêtres… au mercato, la ligne elle retourne tout à gauche »). Les deux modes.
  - **La règle : ce qui reste sur la même page passe par `rendreSurPlace()`**, jamais par `rendre()`. Elle garde la hauteur (le bouton,
    sinon l'article `data-a`, sinon le bloc), les blocs ouverts par leur titre, les cases ouvertes et les rangées qui défilent.
  - **Les dossiers du mercato sont tous à l'écran, une rangée par poste**, chacun avec sa bande remplaçant-titulaire en petit.
  - **Mesuré** en appuyant sur chaque bouton de chaque écran : 28 sauts ou fermetures côté coach et 13 côté joueur·euse, contre
    trois et zéro. Les trois restants sont voulus : après une signature, on remonte à la table.
  - Aucune migration : `S.trav`, `S.foyer` et `S.fyHist` absents valent « rien ».
- **CE QUI N'A PAS ABOUTI AU MERCATO** (le propriétaire, 30/12/2026 : « les joueurs avec qui la négociation n'a pas abouti,
  qu'ils soient mis dans les mouvements… on n'a pas le temps de lire la raison pour laquelle ils sont partis et de se rappeler
  de quel profil c'était »). Mode entraîneur·euse, onglet **Mouvements**, section « Ça n'a pas abouti ».
  - **`cRater(x, mot)`** (coach.js) est la seule porte par laquelle un dossier quitte la table sans signer : `S.marche.rate` garde le
    dossier, la raison en court et ce qu'il valait face au onze ce jour-là. Six causes : le club raccroche, il refuse de baisser son
    salaire, il réclamait plus, il voulait une place de titulaire, il a signé ailleurs pendant le voyage du recruteur, ou il n'a pas voulu
    signer pour juin. Une vente que tu as fait capoter en demandant plus y est aussi (« il reste chez toi »).
  - Le nom, le poste, l'âge, la raison, le prix et la bande remplaçant-titulaire se voient ; on touche pour le reste (`cRatesHTML()`).
    La liste repart à zéro à chaque mercato. **« Signés pour juin »** a maintenant sa section : ceux-là n'apparaissaient nulle part.
  - Corrigé au passage : « 1000 k€ » s'écrit « 1.0 M€ » (`money()`).
  - Mesuré : 60 mercatos, 181 dossiers perdus, chacun une fois dans la liste, 0 texte cassé, 0 débordement. Aucune migration.
- **CHANGER L'ÉQUIPE DÉFAIT LA COHÉSION** (le propriétaire, 30/12/2026 : « ramener un joueur qui devient titulaire ou qui rentre dans la
  rotation, ça déstabilise, parce qu'il faut apprendre à jouer avec lui »). Mode entraîneur·euse. Vérifié : le chantier ne bougeait
  jamais avec l'effectif, et une recrue coûtait la même entente à sa ligne, star ou gamin, sans que rien ne le dise.
  - **`cArrivee(poste, role)`** et **`cDepart(poste, tit)`** (coach.js, `C_DERANGE`) sont les seules portes. Un titulaire garde 82 % du
    chantier et coûte 15 % de l'entente de sa ligne au-dessus de 35 ; un joueur de rotation 92 % et 7 % ; une doublure presque rien. Un titulaire
    vendu : 90 %. Les départs et les arrivées de juin comptent aussi. Le rôle (`cRoleRecrue()`) se lit sur ce que croit le recruteur, comme l'écran.
  - **En échange**, un groupe qui ne change pas passe l'été à 90 % de sa cohésion (`C_COH_ETE`) au lieu de 75 %.
  - **C'est dit avant de signer** (case « La cohésion », ▼▼ ou ▼, avec la raison) et après (« L'attaque doit apprendre à jouer avec lui »).
  - Mesuré : à 80, un titulaire laisse la cohésion à 66, deux à 54 (plus en place) ; une ligne à 88 passe à 80. Quatre titulaires dans un été :
    41 → 20, et le niveau revient vers 55 en vingt journées avec une séance sur quatre. Recruter reste payant (1,55 point par match à quatre
    recrues, 1,39 sans, petits échantillons de huit parcours). 0 erreur, 0 texte cassé, sauvegardes reprises. Aucune migration.

- **L'ANALYSTE NE PARLE QUE DE SAMEDI, ET LES FLÈCHES SONT DEVENUES DES MOTS** (le propriétaire, 30/12/2026 :
  « l'analyste, son rôle c'était de se concentrer que sur le match suivant… les chantiers, je pensais que c'était pour
  l'adjoint et pour le préparateur » ; « pourquoi il y a des flèches vertes et qu'est-ce qu'elles signifient ? »).
  Mode entraîneur·euse.
  - `cConseilAnalyste()` conseillait un chantier (le style ou les coups de pied arrêtés) quand il le jugeait plus rentable :
    **18 %** des semaines. Il choisit maintenant toujours une des deux préparations de samedi ; les chantiers sont à l'adjoint
    et au préparateur. Il donne encore son avis sur le style, quatre fois par saison.
  - ▲▲ et ▲▲▲ ou ▼ sur les préparations deviennent des mots (voir l'entrée suivante : « prudent » ou « osé », sans dire
    combien). Le nom du style est le même dans l'avis et sur la tuile (« L'attaque placée »).
  - Mesuré, 600 saisons de chaque côté en suivant le staff : 1,03 point par match contre 1,05 (± 0,02), une égalité. Aucune migration.

- **ON NE SAIT PLUS D'AVANCE, ET ON CHOISIT QUEL MATCH ON PRÉPARE** (le propriétaire, 30/12/2026 : « les flèches, elles
  sont pas pertinentes, je préfère qu'on ne sache pas… j'ai l'impression que la bonne réponse me sera quasiment tout le
  temps indiquée, et que ça me garantit presque une victoire… je prépare la demi-finale et je la perds quand même »).
  Mode entraîneur·euse.
  - **Sa demi-finale n'était pas préparée.** Une semaine à deux matchs, la préparation visait toujours samedi, et ses jambes en
    moins tombaient sur mercredi. `cViseMer()` / `cViserMatch()` (`S.prepVise`) : on choisit « Préparer mercredi » ou « Préparer
    samedi », mercredi par défaut. `S.prepMer`, `S.grp.planMer`, `S.prep.mer`, `cAttacherPrep()` : elle ne compte que pour ce match.
  - **La crainte d'une victoire garantie, calculée** (match équilibré, victoires) : sans préparer 37 %, prudent juste 44 %, osé juste
    49 %, prudent à côté 40 %, osé à côté 35 %. C'est le texte qui exagérait (« bien plus que de jouer à domicile ») : retiré. Les forces
    n'ont pas changé.
  - **Le vrai défaut : suivre l'analyste était toujours le bon choix.** Il se prononçait chaque semaine et voyait juste de 55 à 80 %.
    Il hésite maintenant 40 à 20 % des semaines selon ses étoiles (`C_ANA_MUET`), et tombe juste de 53 à 69 % quand il tranche (72 au
    mieux). Mesuré à cinq étoiles : juste 54 % des semaines, faux 25, il hésite 21 ; avant, juste 79. Son avis sur le style (quatre fois
    par saison) passe de 40-80 % à 35-65 % (`C_AVIS_STYLE`) ; se tromper de style coûte peu, 0,1 à 0,3 point de force.
  - Les tuiles disaient « prudent » ou « osé » ; retiré dans l'entrée suivante.
  - Vérifié : 86 mercredis joués, chaque préparation comptée pour le bon match ; points par match 1,03 contre 0,99 à 1,06 (± 0,02) ;
    sauvegardes de la version en ligne reprises, 0 texte cassé. Aucune migration.

- **DEUX PRÉPARATIONS SANS ÉTIQUETTE, ET UN STYLE DE JEU EN FOURCHETTES** (le propriétaire, 30/12/2026 : « est-ce que c'est
  pas plus pertinent de retirer l'info entre laquelle est la prudente et laquelle est la osée » ; « une fourchette… plus
  l'analyste il est bon, plus le chiffre est haut et plus la fourchette est petite »). Mode entraîneur·euse.
  - Une tuile de préparation ne dit plus que ce qu'on ferait sur le terrain (`STYLES_ADV[].rep[].s`).
  - L'écran s'appelle « Ton style de jeu » (et le chantier « Notre style de jeu »). `cFourchettes()` : « Marche contre 3 à 6
    équipes sur 8, souffre contre 1 à 4 ». Le vrai compte est **toujours dedans** (0 erreur sur 7 200) ; largeur 5 à une étoile, 1 à
    cinq ; moyenne pour un vrai 3,4 : **0,4 à 5,4** contre **2,9 à 3,9**. La maîtrise et les titulaires faits pour le style restent
    exacts : ce ne sont pas des infos d'analyste. Il ne désigne plus un style (`cAvisStyle()` et `C_AVIS_STYLE` retirés).
- **ONZE ARRÊTS DE PLUS, VENUS DE FOOTBALL MANAGER** (même jour : « je les aime tous, moi, je veux tous les voir », sauf le
  gardien de la coupe, **écarté**). Tout est dans **`v2/vecu.js`**, commun aux deux modes ; leur porte dans une option est `vecu`.
  - **Coach, dans la semaine** : `euroListe` (rayer un joueur pour l'Europe : quatre profils différents parmi les moins forts, « pas
    juste l'ancien ou le jeune » ; il ne joue aucun mercredi d'Europe, `horsListe()`, `pourEurope()`, 📝 dans l'effectif), `adieu` (le dernier match de
    celui qui a annoncé sa retraite : commencer, entrer à la fin, ou non), `maladroit` (14 occasions et presque pas de but, comptées
    pour de vrai dans `j.sOc`), `depayse` (une recrue pas adaptée : deux semaines chez elle 🏡, rester, ou faire venir les siens),
    `unSeul` (le centre de formation, qui sort de meilleurs gamins même après ton départ, ou de l'argent au prochain mercato), `leurCoach`
    (leur entraîneur vise ton défenseur).
  - **En match** : `triple` (deux buts, il veut le troisième), `deuxHommes` (l'un boite, l'autre a un jaune : un vrai rouge peut tomber,
    `cExpulserMoment()`).
  - **Joueur·euse** : `avisPres` (le président demande s'il doit changer de coach ; le nouveau arrive vraiment la semaine d'après),
    `arreteCa` (ranger un geste neuf matchs, ou continuer : au premier raté, le banc, à coup sûr), `clause` (une clause de départ : un plus
    grand club appelle presque chaque été ; sans elle, mieux payé, mais ton club dit non).
  - **Mesuré**, 260 saisons de coach et 298 de joueur·euse au hasard, 0 texte cassé, 0 blocage, score = film. Par saison, coach : `leurCoach`,
    `maladroit`, `deuxHommes` et `triple` 0,2 à 0,4, `adieu` 0,2, `unSeul` 0,2 ; joueur·euse : `arreteCa` 0,3, `clause` 0,1, `avisPres` 0,06.
    Forcés un par un : le joueur rayé a joué 0 match d'Europe sur 60 et tous les autres ; l'ancien entre 60 fois sur 60 ; gamins du centre
    39,9 → 44,4 de niveau ; un plus grand club appelle 141 fois sur 150 avec la clause, 108 sans rien signer, 35 sans clause. Points par match du coach
    1,01 contre 1,03 (± 0,02) : égalité. Sauvegardes de la version en ligne reprises. Aucune migration.

- **LE STAFF SE PAIE À L'ANNÉE, UN SEUL PRIX, DIX À VINGT FOIS PLUS BAS** (le propriétaire, 31/12/2026 : « les montants
  du staff pour le joueur, ils montent extrêmement haut. Je sais pas si on les paye qu'une fois ou tous les ans, mais je
  vois des 30 millions d'euros. L'agent ou le préparateur physique, c'est abusé »). On payait les deux : un prix d'entrée, puis
  12 % de tout ce qu'on avait payé, chaque année. Le dernier kiné, en 2018 : 40 M€, puis 10,5 M€ par an.
  - **`prix` est un salaire d'un an** (`BOUTIQUE[].niv`, `CBOUTIQUE`) : 2 M€ par an pour ce kiné, 80 k€ pour le premier. On paie
    jusqu'en juin en le prenant (`resteAnnee()`), la différence pour un cran de plus (`coutMonter()`, `cCoutGens()`), puis chaque
    juin (`majEntretien()`, `cMajEntretien()`). `ENTRETIEN` et `C_ENTRETIEN` disparaissent. L'écran dit « par an » partout, et ce
    qu'on paie aujourd'hui. Une partie en cours passe au nouveau tarif au chargement ; ce qui a été payé n'est pas rendu.
  - **L'attaché de presse rapportait trois salaires par an** au dernier niveau : invisible tant qu'il coûtait des millions. Ses contrats
    paient ×1,15 à ×1,6 (au lieu de 1,5 à 2,5), et la grande marque deux mois et demi de salaire (au lieu de treize).
  - **Mesuré**, 40 carrières en achetant tout ce qu'on peut, avant puis après : tout le staff au maximum **vers 23 ans** (17 à 19 étoiles sur 35 au
    mieux avant), infirmerie 11,2 → 7,8 % des semaines, matchs par saison 32,6 → 33,6, titres par saison 0,29 → 0,35 (à la limite du
    hasard). Le tout au maximum coûte 2,7, soit environ les trois quarts de ce que gagne une bonne saison.
  - Aucune migration.
- **UNE ÉTOILE PAR PERSONNE ET PAR AN, ET DES GROS ACHATS AU PRIX DE LA VRAIE VIE** (le propriétaire, 31/12/2026 : « Oui et
  oui baisse aussi »).
  - **Le staff du joueur·euse** suit la règle de l'entraîneur·euse : `aGrandi()` et `S.staffCran`. Quelqu'un qui arrive ou qui progresse
    attend l'été suivant ; l'écran dit « une étoile par an ». Seul un autre, deux crans au-dessus (`staffUp`), va plus vite, et il prend la place.
  - **Les prix**, en 2025 : reprendre les études 6,7 M€ → 112 k€, la voiture 1,7 M€ → 336 k€, le club de ton enfant 560 k€, la maison 17 → 1,4 M€,
    l'affaire 34 → 2,8 M€, l'école de foot 112 → 14 M€, racheter le club de tes débuts 224 → 84 M€. Côté entraîneur·euse : la méthode 112 k€, la maison à la mer 2,2 M€,
    la fondation 3,4 M€, le club de quartier 4,5 M€, le centre 14 M€. Même chose, même prix dans les deux modes.
  - **Suivent la baisse** : les petites choses pour six mois (divisées par deux à cinq, sinon six mois de préparateur mental coûtaient plus qu'un an du
    premier), et ce que l'école ou l'affaire redemandent (`frais`, compté sur le prix de la chose et non sur ton salaire). L'affaire rapporte toujours
    16 % de son prix : sa rente baisse donc aussi. Ceux qui en ont déjà une gardent la leur.
  - **Mesuré**, 32 carrières de joueur·euse : tout le staff au maximum vers 25 ans (23 avant la limite), les six premiers achats entre 21 et 25 ans, le club vers
    **28 ans**, 24 carrières sur 32. Titres par saison 0,25 à 0,33 : pas de changement visible. Entraîneur·euse, 8 parcours de dix-huit ans : de petits achats dès la première
    année, le centre ou le club entre la huitième et la seizième. 0 erreur, 0 texte cassé, anciennes parties reprises. Aucune migration.
- **PRÉPARER ET CONSTRUIRE NE SE RESSEMBLENT PLUS** (le propriétaire, 31/12/2026 : « il faut bien faire la différence sur la page
  semaine entre préparation et les chantiers »). Mode entraîneur·euse. Les deux étaient des tuiles identiques dans la même grille, sans titre.
  - **🎯 Préparer samedi** (« ce match seulement ») : deux cartes au bord doré, le coût en jambes une fois dans le titre puisqu'il est le même.
    Une semaine à deux matchs, « Préparer un match », puis mercredi ou samedi.
  - **🔧 Avancer un chantier** (« pour tous les matchs suivants ») : une liste (`.chl`), un chantier par ligne, avec sa barre (pleine = en place, orange =
    il va retomber). Le style s'écrit « Notre style : le pressing », pour ne plus passer pour une préparation contre l'adversaire.
  - `teteHTML()` (da.js) est le titre d'une famille de choix. Hauteur médiane de la page : 914 px, 870 avant. Aucune règle du jeu ne change.

- **UN JOUEUR PROLONGÉ PARTAIT QUAND MÊME, À MOITIÉ PRIX** (le propriétaire, 31/12/2026, sauvegarde à l'appui :
  « pourquoi mon joueur part à moitié prix ? »). Mode entraîneur·euse. E. Pascal avait prolongé jusqu'en 2046 par le
  bouton de sa tuile (onglet Vendre) ; la demande du club qui le voulait pour juin restait affichée, et **une demande sans
  réponse vaut un refus** à la fermeture : il « signait ailleurs », et comme son contrat courait, il partait à moitié prix.
  - **`cOublierDemande(nom)`** (contrats.js) : la demande tombe dès qu'on prolonge, vend ou prête le joueur. Même trou l'été :
    on pouvait vendre un joueur puis accepter la demande, et être payé deux fois. Mesuré, 60 essais chacun : **60 et 60 avant, 0 et 0 après**.
  - **Un seul prix pour prolonger un joueur convoité** (`cConvoite()`) : la tuile était moins chère que la réponse au club.
  - **`cReparerJuin()`**, une fois au chargement : le club reçoit l'autre moitié si le journal montre la prolongation puis la
    signature ailleurs. Sur sa partie : +45,8 M€ de budget. Une partie en cours de saison garde son joueur.
  - Le vrai départ à moitié prix (parole trahie, augmentation refusée) existe toujours : l'écran et l'aide disent maintenant pourquoi.
- **LE GENDARME DES COMPTES : ON EST JUGÉ EN JUIN** (le propriétaire, 31/12/2026 : « t'es pas censé dépasser. Si tu dépasses, soit
  tu dois verser de l'argent, soit tu es sanctionné dans les points… on peut te refuser de prendre des joueurs. Comme ce que vit
  Marseille… Si t'as dépassé au mois de janvier, mais qu'au mois de juin t'as régularisé, ça va… juste montrer qu'elles s'appliquent »).
  Mode entraîneur·euse, dans **`v2/gendarme.js`**. Avant, dépasser n'ôtait que sept points à la direction, écrits dans un volet replié.
  - **Un seul jugement, au bilan de juin** (`rgJuin()`, écran `cgendarme`, avant l'été), par la DNCG en France et son équivalent
    ailleurs (`rgNom()`). `rgExces()` compte les salaires de ceux qui restent : ni ceux qui partent en juin, ni ceux qu'on te prête, ni ce
    que tu as trouvé en arrivant (`S.regul.herit`). Pendant la saison, on peut toujours monter à 14 % au-dessus.
  - **Trois issues, chacune écrite avant le clic** : vendre un ou deux joueurs nommés à 70 % de leur prix ; payer une amende (1,5 à 3 fois
    le dépassement) sur le mercato d'été ; se défendre. Si ça rate, selon la gravité (3 et 8 % du plafond) et la récidive (trois ans) : un
    départ pour chaque recrue, aucune recrue, ou 3 ou 6 points en moins. Un sursis rend la suivante plus lourde.
  - **Un avertissement au printemps** (arrêt `salaires`) : vendre quelqu'un en juin (80 %), prendre une étoile à ton staff, ou attendre.
  - **Ça se voit** : bandeau et encadré au-dessus de « Fermer le mercato » avec ce qu'on risque, puce ⚖️ sur la semaine, « Situation »,
    bilan (✅ quand c'est rentré dans l'ordre), ⚖️ −3 dans le classement. Les points restent au club si tu pars (`S.malus`), et un autre club
    est puni de temps en temps (16 % des étés).
  - **Mesuré** : un coach qui recrute jusqu'à la limite est averti dans 13 % des saisons et jugé dans 3 à 7 % ; un coach qui ne
    recrute pas, presque jamais (1 fois sur 260).
- **NEUF SITUATIONS DE PLUS, VENUES DE FOOTBALL MANAGER** (même jour : « code les deux avec tous les arrêts sauf… » celui que j'aimais
  le moins, compris comme la taille du terrain ; ajoutée le 01/01/2027, voir plus bas). Dans **`v2/manager.js`**, commun aux deux modes ; leur porte est `mgr`.
  - **Coach** : `chance` (tu gagnes en ayant moins d'occasions qu'eux, comptées sur quatre matchs), `vingt3` (à la fermeture du mercato, une
    fois et demie le prix d'un titulaire ; l'argent attend le mercato suivant et le marché est fermé derrière, `S.marche.clos`),
    `europePart` (« sans l'Europe, je m'en vais » : jugé fin mai), `greve` (celui dont tu as refusé le départ), `reculer` (un milieu ou un
    attaquant de 29 ans ou plus change de poste et vieillit moins vite).
  - **Joueur·euse** : `numero` (le numéro d'un vrai partant ; ou « au premier qui marque »), `record` (à un, deux ou trois buts du record, le
    coach veut te reposer avant la coupe ou l'Europe), `accompagner` (aller voir le coach avec un coéquipier), `joueurAdjoint` (33 ans et plus).
  - Ce qu'on a promis (l'Europe, un départ) et l'argent gardé se lisent dans « Situation » (`mgrCases()`).
  - **Mesuré**, par saison : `vingt3` et `greve` 0,3 · `europePart` et `reculer` 0,2 · `chance` 0,15 ; joueur·euse `accompagner` 0,1 · `record` 0,07 ·
    `numero` 0,04 · `joueurAdjoint` une fois par carrière. Points par match du coach 1,00 contre 1,00 avant (± 0,02, 520 parcours de chaque côté),
    renvois 220 contre 201 : dans le hasard. 0 texte cassé, 0 page qui saute, sauvegardes de la version en ligne reprises. Aucune migration.
- **TON NUMÉRO PRÉFÉRÉ SE LIBÈRE** (le propriétaire, 01/01/2027 : « c'est pas forcément le numéro 10… ton numéro préféré se
  libère. Et il y a un autre joueur qui le veut »). Remplace la première version de l'arrêt `numero`, qui imposait le 1, le 5, le 9 ou le 10
  selon le poste. Mode joueur·euse, dans `manager.js`.
  - On choisit son numéro à la création, sous le poste (`S.numPref`) ; une partie d'avant le choisit dans « Situation », case Ton numéro. Avant 1995
    on jouait de 1 à 11 : ni question ni case (`NUM_FIXES`).
  - **Quelqu'un le porte déjà dans chaque club** (`S.numTenu`, un ancien de préférence, à un poste qui a du sens : `numPostes()`), et la case dit qui.
    Au-dessus de 11, il est libre 4 fois sur 10 en arrivant. `numSaison()` regarde chaque été et à chaque signature : le porteur est parti, l'arrêt arrive.
  - **Un autre le veut, nommé, avec sa raison.** Le 7, le 9 et le 10 gardent leur poids (le stade, l'agent) ; les autres touchent le moral. Le lui
    laisser, c'est ne pas l'avoir tant qu'il est au club ; « au premier qui marque » devant.
  - Mesuré, 333 saisons d'un joueur qui reste trois ou quatre ans par club : 0,13 par saison, soit deux fois par carrière (un joueur
    qui change de club chaque été : 0,07, et 0,01 avant que le porteur soit un ancien). 0 texte cassé, sauvegardes reprises. Aucune migration.
- **LA TAILLE DU TERRAIN** (le propriétaire, 01/01/2027 : « j'ai rien contre la taille des terrains, tu peux le mettre aussi »). Mode
  entraîneur·euse, arrêt `terrain` dans `manager.js`, en août (journées 0 à 3), pas deux années de suite. Large, étroit, ou comme l'an dernier,
  jusqu'en mai (`S.terrain`).
  - **La crainte était une réponse évidente dès qu'on connaît son style.** `terrainForce()` lit donc trois choses vraies, à domicile seulement : ton style
    (`TER_STYLE`), celui du visiteur (le terrain l'aide aussi), et ton onze (`TER_JOUEUR` : rapides et techniciens veulent de l'espace, les solides non).
    L'arrêt les dit : combien de visiteurs aiment l'espace, et qui chez toi y gagne ou y perd, nommé et compté.
  - **Ce que ça coûte** : large, 3 de jambes à chaque match chez toi ; étroit, le stade (−0,6). Et si tu changes de style en cours d'année, les lignes restent.
  - **Ça se voit** : 📏 sous le score quand ça a compté, case Ton terrain dans « Situation » avec ton bilan à domicile.
  - Mesuré, 130 parcours par ligne, points par match à domicile : bon choix **1,35**, rien **1,26**, mauvais **1,18** (premier réglage, deux fois plus faible : aucun
    écart visible). Le onze contredit le style dans 23 effectifs sur 160. À peu près une saison sur trois. 0 texte cassé, sauvegardes reprises. Aucune migration.
- **DEUX LIGNES PAR CHOIX, PAS PLUS** (le propriétaire, 01/01/2027, sur le terrain livré une heure plus tôt : « t'as tendance à vouloir
  mettre trop d'infos… ça fait de l'info pour mettre de l'info… la plus-value, c'est pas dans le fait qu'il y ait beaucoup d'infos au moment de faire
  le choix »). Mesuré : les arrêts des derniers jours demandaient 80 à 130 mots, les premiers 40 à 60, et dans 68 situations sur 128 un choix portait trois
  lignes ou plus. La règle du 29/12 (« un choix, ce qu'il rapporte, ce qu'il coûte ») existait déjà : je ne la tenais plus.
  - **La règle, pour tout arrêt nouveau** : un choix dit **une** chose qu'il rapporte et **une** qu'il coûte, en gardant celle qui fait hésiter (souvent la
    personne qui paie). Le reste agit quand même et se voit **après**. Le texte pose la scène : pas de décompte, pas de statistique. **Si le choix a besoin
    de chiffres pour être intéressant, c'est l'idée qui est à revoir.** Et si une crainte d'« évidence » apparaît, on ne la règle pas en ajoutant des données.
  - 140 options coupées à deux lignes, dans les deux modes (arrêts, situations de match, trêve, été, vie, scènes du début). En match, « ici, un résultat
    tenu se fête » ne s'affiche plus ; dans un grand club, « reculer se paie » prend la place du coût habituel (`cOptsVues()`).
  - **Un nom seulement quand il compte** (le propriétaire, même jour : « j'aurais pas forcément mis des noms… plutôt tes joueurs rapides… il faut un
    peu de tout. C'est bien qu'il y ait du contexte quand il y a plusieurs personnes qui rentrent en compte, ou quand c'est en lien avec des trucs qui
    datent de plusieurs saisons. Mais faut pas le faire partout, tout le temps »). Nommer quand la scène porte sur cette personne, qu'on tranche entre deux
    gens, ou qu'un vieux choix revient. Sinon, un groupe (« tes joueurs rapides »). **Varier : une scène courte entre deux scènes chargées.**
  - Le terrain : deux choix, quatre lignes, aucun nom, un texte sans compte (50 mots → 24). Étroit rend 1,5 de jambes par match chez toi (« moins d'espace à
    couvrir ») et coûte 0,8 au stade. Textes raccourcis : le staff
    qu'on te propose, le président et ton staff, l'agent, la liste pour l'Europe.
  - **Aucun autre effet du jeu ne change.** Exception voulue : au mercato, les prix restent tous affichés.

- **UN VRAI GROUPE EN EUROPE, L'ADVERSAIRE DE MERCREDI, ET « FAIRE TOURNER » QUI LIT LES JAMBES** (le propriétaire,
  01/01/2027 : « quand c'est l'Europe, j'ai pas les infos de l'équipe d'en face… le classement, quand c'est les poules » ; « mon
  analyste, il me propose pas la meilleure option » ; « faire tourner, ça fait pas jouer ceux qui ont le plus de jambes »).
  - **Les poules n'existaient pas** : un adversaire au hasard à chaque journée, huit points pour passer. Tout est dans **`v2/europe.js`**, commun aux
    deux modes : quatre clubs (`S.euro.groupe`), aller et retour, l'autre match du groupe joué le même soir, les deux premiers en quarts.
    Le tableau est dans la puce ⭐, dans la fiche de l'adversaire et sous le score les soirs d'Europe. Calculé : un club de haut de tableau
    passe un peu moins souvent qu'avant (52 à 54 % contre 57 à 60).
  - **L'adversaire de mercredi a son onglet** (`voletMer()`) à côté de celui de samedi : pays, niveau, style, entraîneur, hommes forts,
    résultat de l'aller. Un club hors du championnat a maintenant des joueurs (`effectifHors()`, `equipeAdv()`), donc ses buteurs ont un nom.
  - **L'analyste donne un choix à chaque match, mercredi et samedi.** Les semaines où il ne tranchait pas, rien ne s'affichait et on croyait à un
    oubli. Quand il doute, c'est à pile ou face et il le dit (🎥?). Ses chances de voir juste n'ont pas changé.
  - **Le samedi d'une semaine à deux matchs** est la page de la semaine sans les chantiers ni les préparations : puces, onze, adversaire, effectif, situation.
  - **Chaque idée de onze lit une seule chose, sa définition** : le plus fort, le niveau (ni la forme ni le style de jeu) ; le plus en forme, la
    jauge Forme ; tourner, la jauge Jambes, puis ceux qui attendent depuis trois matchs. À jauge égale, le meilleur joue. L'effectif se
    trie par forme et par jambes, donc ça se vérifie. « Reposer ceux de mercredi » disparaît : c'est ce que fait Tourner.
  - **Mesuré** : avec l'ancien « Faire tourner », un joueur plus frais restait sur le banc dans 246 compositions sur 311 ; maintenant **0 sur 337**. Un
    joueur vidé ne commence plus que si personne n'est plus frais à son poste, et l'écran le dit. Points par match, 60 saisons par ligne
    (± 0,05) : plus fort 0,91, en forme 0,97, tourner 0,96, suivre l'adjoint 1,04 ; avant, 0,97 / 0,99 / 0,94 / 1,03 : dans le hasard.
  - **Aucune migration** : une partie prise pendant les poules garde les adversaires déjà joués et ses points.
- **LA COUPE A UN VRAI TIRAGE, ET LE ONZE PRÉVU EST ENTOURÉ EN VERT** (le propriétaire, 01/01/2027 : « pour la coupe, il faut un
  équivalent, même si c'est pas des poules, faut les infos » ; « dans l'effectif on pourrait entourer en vert le 11 titulaire prévu si on met
  l'équipe la plus forte ou la plus en forme ou celle qui tourne »).
  - **Tout est dans `v2/tableau.js`**, commun aux deux modes, pour la coupe et pour les tours finaux d'Europe (`S.coupe.tab`, `S.euro.tab`). L'adversaire était
    tiré la semaine du match. Il y a maintenant trente-deux clubs des deux divisions et de plus petits ; les autres matchs se jouent le même soir
    (`avancerTab()`), et le tour suivant est connu dès qu'on passe. Un club sorti ne revient pas (avant, on pouvait le rejouer).
  - **À l'écran** : la puce 🏅 (ton parcours, le prochain match, les clubs encore en course, une surprise du tour), la même chose dans la fiche de l'adversaire
    de mercredi et sous le score quand on passe. ⭐ fait pareil après les poules.
  - **Deux défauts trouvés** : on recevait à chaque tour (les jours de coupe étaient tous pairs), et une finale de coupe se jouait à l'extérieur, celle d'Europe à domicile.
    Le tirage décide, et une finale est sur terrain neutre (`avantageTerrain()`). Un club de D2 croise l'élite : avant, il ne jouait que des clubs de D2. On lui demande un
    tour de moins (`cPoserObjectif()`, `cObjectifsOffre()`).
  - **Mesuré** (chances de gagner la coupe, avant puis après) : trois plus forts de l'élite 21 → 25 %, milieu 5 → 4 à 5, bas 1 → 1 ; quarts atteints au milieu 78 → 57 %
    (les huitièmes ne sont plus toujours contre un petit). Les plus forts de D2 24 → 5 %.
  - **Le vert** (`onzePrevu()`, `.ef.onze`) : onglet Effectif de la semaine, du samedi et des arrêts de l'entraîneur·euse. Les trois idées sont au-dessus (`cCompoSegHTML()`) : on en change, le vert
    se déplace ; cachées sur tablette couchée, où elles sont déjà à côté.
  - **Tourner fait jouer et progresser**, mesuré sur 60 saisons par ligne : un remplaçant d'août commence 14,5 matchs contre 12,6 avec « Plus fort », et un jeune de 24 ans ou moins gagne
    4,5 de niveau dans l'année contre 3,5. Le nombre de matchs était le même avant (14,3) : ce qui a changé, c'est qui joue.
  - Vérifié : 0 club joué deux fois, 35 000 sauvegardes relues, 56 parties de la version en ligne arrêtées en semaine de coupe reprises (l'adversaire annoncé est gardé). Aucune migration.
- **L'EUROPE AU FORMAT DE SON ÉPOQUE, ET PLUS DE RAFALES DE BUTS** (le propriétaire, 01/01/2027 : « on est passé des poules… à une poule
  unique. Ce serait bien qu'on garde les différentes versions en fonction des époques » ; « 4 buts en 2 minutes, c'est un peu bizarre »). Les deux modes.
  - **Trois formats** (`EURO_FMT`, europe.js ; `S.euro.fmt` retient celui de la saison) : jusqu'en 1993, trente-deux clubs et **aller-retour** à chaque tour (à
    partir de 1967 le but à l'extérieur départage) ; 1994 à 2023, les **poules** ; depuis 2024, le **classement de trente-six clubs** : huit adversaires
    différents, les huit premiers en huitièmes (et ils reçoivent), un barrage du 9ᵉ au 24ᵉ. Simplifié : les formules mixtes de 1991 à 1993, et un seul match par tour depuis 1994.
  - **Une seule porte par question** : `nulPermis()` (un nul y est un résultat), `ecartTour()` et `passeTour()` (qui passe, sur un ou deux matchs),
    `rondeDe(t)`, `tourEuro(t)`, `clubsRestants()`, `niveauEuro()`. Ne jamais relire un numéro de match en dur (`t <= 5`, `hist.length > 6`).
  - **À l'écran** : « aller 1–2 » à côté du match retour, ce qu'il faut défendre ou remonter après l'aller, le classement réduit à tes voisins et aux deux places qui
    comptent (8ᵉ, 24ᵉ). Sous le score, seulement ton prochain match ; le tableau entier est dans la puce ⭐. L'aide change avec l'époque.
  - Il faut des petits clubs pour remplir (`PETITS_EURO` : Jeunesse Esch, Linfield, Bodø/Glimt…). Objectif du président : les quarts avant 1994, sortir des poules, les huitièmes depuis 2024.
  - **Mesuré** : premier objectif tenu par un bon club (68 de force) 47 à 56 % avant 1994, 67 à 70 % en poules, 66 % depuis 2024 ; gagner l'Europe 4 / 6 / 2 %, et
    16 / 16 / 9 % pour un des plus forts. Depuis 2024 une campagne fait dix matchs au lieu de sept : plus de mercredis, donc plus de jambes.
  - **Les buts** (`minuteBut()`, jeu.js) : cinq minutes d'écart au moins, sauf une fois sur douze. Deux buts en deux minutes ou moins : **20 % des matchs → 2 à 3 %** ; trois
    en quatre minutes 2 à 4 % → 0,1 % ; même nombre de buts, et 0 but d'un joueur sorti.
  - **Aucune migration** : une campagne commencée avant finit en poules, quelle que soit l'année (vérifié en 1985, 2018 et 2026).
- **LE MERCATO ET UN VESTIAIRE EN FEU SE RESSENTENT, ET LE BILAN DIT CE QUI S'EST PASSÉ** (le propriétaire, 01/01/2027 :
  « dans mon récap de l'année, mon vestiaire il avait pris feu, alors que toute la saison la cohésion elle était au maximum » ; « le mercato
  il impacte encore trop légèrement la cohésion »). Mode entraîneur·euse. Vérifié sur sa sauvegarde : une bagarre à la 23ᵉ journée, éteinte le
  jour même, et le bilan écrivait « il a pris feu ».
  - **La cause commune** : dans un club qui gagne, les ententes remontaient plus vite que ce qu'on leur enlevait, et tout ce qui dépassait 70
    affichait la même phrase et la même jauge pleine. Mesuré sur sa partie : cinq titulaires changés en un été, jamais sous 81 ; un vestiaire
    qui brûle douze semaines, 80 au plus bas.
  - **`cPlafondLigne(k)`** (coach.js) est ce qu'une ligne peut atteindre. Une recrue a des **repères** à prendre (`j.rep` : 1 pour un titulaire, .5 en
    rotation) : tant qu'elle ne les a pas, sa ligne reste en dessous. Une dizaine de matchs, moins avec « Intégrer les nouveaux » et « La cohésion ».
    Arrivées et départs coûtent plus (`C_DERANGE`, `C_PART_LIGNE`), ceux de l'été aussi. L'écran nomme qui cherche encore ses repères.
  - **Le feu** (`fyPrendre()`, `FY_PLAF`) prend une part de ce qu'on avait, et les victoires ne le cachent plus. Éteindre une étincelle du premier coup
    ne rapporte plus rien (avant, une bagarre améliorait l'entente).
  - **Le bilan raconte** : « J. Fabre et S. Dubois se sont battus. Réglé tout de suite. » 🧯 ; « il a pris feu » 🔥 seulement si ça s'est propagé.
  - **Deux phrases de plus en haut de chaque ligne** (`BANDES_LIGNE`, les deux modes) et `cranLigne()` : la jauge bouge entre 50 et 100.
  - **Mesuré**, sa partie (ententes en août, puis au plus bas, puis en fin de saison) : un titulaire changé 90 · 89 · 94, trois **76 · 76 · 89**, cinq
    **70 · 69 · 91** ; un feu qui se voit dehors 96 → 69, un feu qui brûle 96 → 52. Recruter reste payant, dans des clubs de toutes tailles (24
    parcours de quatre ans par ligne) : 1,42 point par match à trois ou quatre recrues contre 1,21 sans (± 0,07) ; avant, 1,36 et 1,18. 0 erreur, 0 texte cassé. Aucune migration : une
    recrue d'avant est déjà installée.
- **UNE OFFRE NE PASSE PLUS SOUS LE PRIX D'UNE VENTE** (le propriétaire, 01/01/2027 : « j'ai encore des offres, des clubs pour mes
  joueurs qui sont en dessous du prix quand je le vends de mon côté »). Mode entraîneur·euse. La règle du 21/12 ne tenait pas pour les contrats qui finissent.
  - **Deux causes** : l'été, les demandes étaient tirées alors que la journée était encore à 34, donc un contrat en dernière année était estimé au tarif de
    janvier (55 % de sa valeur au lieu de 75) ; `S.journee` repasse à zéro avant. En janvier, un club qui voulait un joueur pour juin offrait 85 à 110 % du prix ; 108 à 130 maintenant.
  - **`cCalerDemandes()`** est la dernière porte : à l'ouverture du mercato et au chargement, aucune demande ne reste à moins de 5 % au-dessus.
  - Mesuré : sous le prix 25 fois sur 29 l'été (dernière année) et 105 sur 171 en janvier ; après, **0 sur 471**. Sur sa partie, E. Dabo passe de 0,87 à 1,11 fois le prix. Aucune migration.
- **ON NE TRAVERSE PLUS UNE GRANDE RIVALITÉ, SAUF QUAND C'EST UNE AFFAIRE** (le propriétaire, 01/01/2027 : « moi étant entraîneur de l'OL, j'ai
  beaucoup d'offres de joueurs du PSG, alors qu'il y a une grosse rivalité et que dans la vraie vie, c'est jamais le cas… ou que ça crée des arrêts un peu spéciaux »). Tout est dans **`v2/transfuge.js`**.
  - **`sansRival()` et `estDerby()` ferment le marché ordinaire** entre deux grands rivaux, dans tous les sens : dossiers, prêts, ventes, demandes, départs libres, mercato des
    autres clubs, offres au joueur·euse. Rivalités ajoutées : OL-PSG, OL-OM, Liverpool-Manchester United, Chelsea-Tottenham, Juventus-Napoli. Les pistes données à l'agent et les offres de banc au coach ne sont pas touchées.
  - **Deux dossiers d'un même club au plus** : les remplaçants du plus riche remplissaient la table (jusqu'à six sur dix).
  - **Trois arrêts d'entraîneur·euse** (porte `riv`), trois ans au moins entre deux fois le même : `transfuge` (un vrai joueur de chez eux veut venir, à portée de ta bourse ; le stade t'en voudra s'il signe),
    `trahison` (ils offrent 1,8 fois le prix d'un titulaire : il y va vraiment au mercato suivant, `S.venteRival`), `retourRival` (la première fois qu'il rejoue contre eux, `j.exRival` ; s'il gagne, le stade l'adopte, s'il perd, « il l'a fait exprès »).
    **Un de joueur·euse** : `rivalAppelle` (écouter amène une vraie offre en juin, au moins 1,4 fois le salaire, et ça se sait quatre fois sur dix).
  - **Mesuré** : 0 transfert entre rivaux sur 3 429, 0 dossier du PSG en 70 mercatos de l'OL ; 108 saisons de coach : `transfuge` et `trahison` 10 à 16 fois chacun ; 144 de joueur·euse : 23 appels, 8 passages.
    0 texte cassé, 0 erreur. Aucune migration : un mercato déjà ouvert perd ses dossiers de rivaux au chargement (`rivNettoyer()`).

- **D'UN RIVAL À L'AUTRE, PAR UN DÉTOUR** (le propriétaire, 01/01/2027 : « un cas qui est cool, c'est les cas où le joueur il a joué dans un
  premier club rival, après il a fait un club intermédiaire et après il va dans l'autre club rival… un joueur du PSG qui va à la Juve et puis après qui se
  retrouve à Marseille »). Tout est dans **`v2/detour.js`**, commun aux deux modes.
  - **Le jeu se souvient d'où vient quelqu'un**, par le nom : `S.chemins` (les clubs à grand rival qu'il a quittés) et `S.exiles` (ceux qui sont partis à l'étranger :
    ils ont un club là-bas, ils vieillissent, ils peuvent rentrer un à cinq ans après). **`quitter(j, de, vers)` est la seule porte**, à appeler à chaque départ. Le mercato des autres va
    chercher un exilé avant d'inventer quelqu'un, donc les autres clubs font des détours aussi.
  - **Au mercato du coach** : 🔥 sur le dossier et une case « Le stade ». Signer coûte 6 au stade (14 en direct). Un tel dossier est sûr d'être sur la table au plus tous les trois ans.
  - **L'arrêt `photo`** (📸, une photo de lui avec l'autre écusson) : l'envoyer parler aux supporters (six chances sur dix qu'ils l'adoptent), ou « il répondra sur le terrain » (sifflé à domicile
    jusqu'à un but ou une note de 7, `j.siffle`, `detourMatch()`). Puis `retourRival` quand il les recroise.
  - **Toi aussi** (`monPasse()`, `arriverChez()`) : l'offre dit que tu as été chez le rival, le stade part de 37 (30 si tu traverses directement, entraîneur·euse compris). Joueur·euse : `autreMaillot` (👕, un gamin
    te tend ton ancien maillot), et « Tu fêteras, si tu marques ? » arrive aussi quand ton ancien club est le rival.
  - **Les rivalités passent de 63 à 131** (même jour : « tu peux te faire une petite recherche… j'ai pas vu les rivalités allemandes, espagnoles »), vérifiées sur les pages Wikipédia des cinq pays ;
    Fribourg-Stuttgart et Kaiserslautern-Mayence ou Francfort n'y étaient pas lisibles et viennent de ce qu'on sait. Quatre au plus par club. Écartées : celles où l'on passe couramment de l'un à l'autre (Arsenal-Chelsea, Milan-Juventus), parce qu'ici une rivalité ferme le marché.
  - `cDe()` met l'article d'un nom de club (« du Paris Saint-Germain », « de l'Olympique Lyonnais »).
  - **Mesuré**, 108 saisons de coach dans des clubs à rival : un dossier à détour dans 36 mercatos sur 250 ; 0 transfert direct entre rivaux sur 2 850, 11 détours chez les autres clubs en 252 saisons. Points par match 1,57 contre 1,42
    avant, petits échantillons : rien à en conclure. 0 doublon de nom, 7 Ko de plus dans une longue sauvegarde, 0 texte cassé. Aucune migration.
- **LA DETTE RESTE AU CLUB, TON NOM EST SALI** (le propriétaire, 01/01/2027 : « si je me fais virer du club et que j'ai mis le club dans le rouge avec les
  achats, que je suis puni par la DNCG, que ça me suive dans ma carrière… que le club il m'en veuille, que je sois un ennemi du club à
  présent »). Mode entraîneur·euse, dans **`v2/ardoise.js`** (`S.ardoises`, une par club). Avant, tout s'effaçait en rendant les clés.
  - **Elle naît** (`arLaisse()`, `arNoter()`) quand on est viré ou qu'on part en cours de saison avec des salaires en trop, ou en laissant une sanction
    de juin. L'écran du renvoi, l'offre et l'appel le disent avant le clic.
  - **Le club est jugé sans toi** (`arJuger()`, avant `rgAppliquer()`) : des points, et son meilleur joueur, un vrai, bradé à l'étranger.
  - **Il t'en veut dix ans** (`arEnnemi()`) : ni ventes, ni achats, ni appels (`sansRival()` le filtre aussi), 💢 sur l'affiche, et son stade pèse un
    tiers de plus (`AR_STADE`).
  - **La première version te punissait aussi chez ton club suivant** (plafond des salaires plus strict, DNCG plus sévère) : **retiré** (le propriétaire,
    même jour : « faut pas que la dette elle suive l'entraîneur… que le club m'en veuille, et que ça salisse mon nom, comme un coach qui a envoyé le club dans
    le rouge et qui s'est taillé »). Rien de ce qui te suit ne touche l'argent de ton nouveau club.
  - **Trois ans, ton nom est sali** (`arDossier()`) : des clubs moins forts et moins nombreux (`arSale()`, `AR_APPEL`), la presse (−8), et un président qui perd
    patience un peu plus tôt (`AR_PATIENCE`). L'écran des offres nomme un club qui a renoncé (`arHesite()`), « Situation » a une case Ton nom, le parcours écrit « laissé dans le rouge ».
  - **Trois arrêts** : « La première question » (ta présentation au club suivant), « Un numéro de là-bas » (rendre ton indemnité, dire que c'est ta faute, ou
    accuser le président : l'argent, ta réputation, ou ce club pour toujours) et « Des billets avec ta tête dessus » (le premier retour chez eux).
  - **Dans le rouge, le président perd patience plus tôt** (`C_ROUGE_PATIENCE`) : sans ce lien la scène était presque invisible. Écrit au-dessus de
    « Fermer le mercato ».
  - **Mesuré** : un coach qui recrute jusqu'à la limite y a droit dans une carrière de dix ans sur quatre (une sur seize avant), 89 renvois contre 82
    sur 480 saisons. Un coach qui ne dépasse jamais ne voit rien changer. 0 offre, appel ou dossier d'un club ennemi. Même été
    rejoué avec et sans le nom sali, 1 200 fois chacun : 1,4 offre au lieu de 1,8, et la meilleure vient d'un club trois à quatre points moins fort.
  - **Trouvé au passage** : un joueur des rivaux promis par son agent, parti ailleurs entre-temps, s'affichait « 🔥 null, vos rivaux ».
  - Aucune migration.
- **LES STATS D'UN GARDIEN** (le propriétaire, 01/01/2027 : « pour les gardiens on peut leur mettre des stats genre buts encaissés et
  arrêts »). Un gardien n'avait que ses minutes et ses cartons. Il a ses **arrêts**, ses **buts encaissés** et ses **matchs sans encaisser**
  (une heure de jeu au moins), dans les deux modes.
  - Tout est dans `notes.js` (`compterGardien()`, `vuGardien()`, `motGardien()`, `zeroGardien()`) : les arrêts sont ceux de sa note, les buts ceux
    du film pendant qu'il était là. Un but à la minute du changement est pour celui qui sort, jamais pour les deux. Championnat seulement, comme les buts des autres.
  - **Où ça se voit** : la case d'un joueur (effectif, onglet Vendre), 🥅 quand on trie par buts, la saison passée, les dossiers du mercato et les prêts
    (`cSaisonCible()`, calé sur les matchs joués : 1,5 but par match pour un club moyen, 0,075 de moins par point de force). Si tu es gardien : le
    bilan, le parcours et la fin de carrière, où les arrêts remplacent les buts (`garCarriere()`, seulement si toutes tes saisons les portent).
  - Une partie en cours n'a pas le début de la saison : on écrit « depuis la 18ᵉ journée » (`sGj`) au lieu d'un faux total.
  - **Mesuré**, 1 632 matchs joués : buts comptés = buts encaissés partout, sauf 9 matchs où un joueur de champ a fini dans les buts (gardien expulsé ou
    tous absents). De 0,9 à 2,3 buts et 1,6 à 2,9 arrêts par match selon le club. 0 texte cassé, sauvegardes reprises. Aucune migration.

## Fichiers
- `index.html` charge dans l'ordre : `profile.js` (styles de jeu, nationalités), `players.js` (≈400 joueurs réels `[nom, poste, naissance, niveau, nationalité]`), `eras.js` (époques, clubs FR/Europe/monde avec force par décennie, entraîneurs réels), `content.js` (incidents, coups du sort, dilemmes, carrefours, roulettes, arnaques, présidents — vingt événements de vie et vingt dilemmes par mode), `core.js` (moteur partagé : joueurs, effectifs, marché, championnats, coupes, développement, badges, persistance), `match.js` (le match : familles de styles, approche, entraînement, fraîcheur, suspensions, compo automatique, moteur minute par minute avec buts, penaltys, cartons, blessures, remplacements, mi-temps, notes, récit), `coach.js` (carrière entraîneur·euse), `player.js` (carrière joueur·euse), `ui.js` (tous les écrans).
- Tout l'état d'une carrière est dans l'objet global `state` (sérialisé dans localStorage). `state.pendingChoice` désigne l'écran courant ; `render()` dans `ui.js` dispatche.
- Une saison se joue journée par journée : `state.matchday` avance dans `state.comp.schedule`, le match courant est `state.match` (identifiants de joueurs seulement, résolus via `coachSquadMap()` / `playerSquadMap()`). Écrans entraîneur·euse : `meeting` → `matchResult` → `phaseResult` à la fin de chaque quart de saison → `seasonEnd`. Le mode joueur·euse garde `prematch` → `penalty` → `matchResult` (son pivot reste à faire).
- **Le bilan de fin de saison** (`renderSeasonEnd`) est le temps où l'on souffle : le film de l'année (le grand soir, le soir qu'on oublie, les derniers arbitrages), le vestiaire (qui a grandi, qui veut partir, qui resterait), le président et sa phrase, les jauges avant → après, ce qu'il en reste. Les données sont assemblées dans `season.bilan` par `coachEndSeason()`, à partir de `state.seasonStats.g0` (photo des jauges au coup d'envoi) et `state.seasonStats.decisions`. Le détail chiffré (classement, coupes, progressions) est replié dans un `<details>`.
- **Les rendez-vous (mode entraîneur·euse)** : on ne compose plus et on ne joue plus les matchs. `coachAdvance()` déroule le calendrier, joue tout avec la compo de l'adjoint, et ne s'arrête que si `coachDrawMeeting()` renvoie un rendez-vous (`state.meeting`, écran `meeting`). Chaque rendez-vous est une décision ; `coachChooseMeeting()` applique ses effets puis **joue le match dans la foulée**, et l'écran `matchResult` est la réponse à la décision (rappelée en tête par `recapHTML()` depuis `state.meetingRecap`). Quota par phase : `MEETING_QUOTA` (8 / 6 / 3 selon `state.tempo`), soit **13 à 17 rendez-vous par saison** mesurés. Le propriétaire a corrigé une mauvaise lecture de ma part : le nombre d'arrêts n'a jamais été le problème, c'est leur **nature** (opérer vs choisir). 30 à 40 décisions par saison lui conviendraient ; on monte progressivement. Les matchs joués en coulisses vont dans `state.skipped`, affichés via `state.sinceLast`.
- **Les deux côtés d'une carrière, à parts égales.** Chaque rendez-vous déclare son `side` : `terrain` (le métier) ou `vie` (les gens, la maison, la maison-club). Après l'ajout des cinq familles sportives, le terrain était monté à **84 %** des rendez-vous — parce que ses familles sont presque toujours applicables, quand l'humain restait verrouillé derrière des conditions étroites. Le propriétaire a tranché : « réduis les parties footballistiques, le reste compte aussi ». Quatre familles de plus côté vie — `coachMeetingAgent` (l'agent d'un joueur dont le contrat finit), `coachMeetingFans` (une banderole ou une délégation, quand la jauge supporters descend ou que la série est mauvaise), `coachMeetingHome` (l'anniversaire, le spectacle de fin d'année, le rendez-vous repoussé deux fois, ton père au téléphone — la seule famille qui touche `proches` en plein), `coachMeetingBoard` (le sponsor, le directeur sportif, le conseil) — et surtout `coachDrawMeeting()` **tire du côté en retard sur la saison** dès que l'écart atteint deux (`state.seasonStats.sides`). Un écart de un rendrait la suite prévisible ; deux rendez-vous de terrain d'affilée sont une saison normale. Mesuré après : **56 % terrain / 44 % vie**, 22 décisions par saison.
- **Dix-neuf familles de rendez-vous**, toutes dans `coach.js`. Cinq ajoutées le 22/09/2026 sur demande du propriétaire (« pas assez de problèmes liés au football et au sportif, surtout dans la préparation des matchs, dans la récupération ») : `coachMeetingPrep` (la semaine d'avant : plan de jeu, semaine athlétique, coups de pied arrêtés, deux jours de repos), `coachMeetingRecovery` (les 72 h entre deux matchs, quand la fraîcheur est entre 82 et 92 %), `coachMeetingShape` (un problème de jeu et non d'humeur : plus de 1,7 but encaissé par match, ou moins de 0,9 marqué), `coachMeetingCards` (un cadre à un carton de la suspension avant un match qui compte), `coachMeetingPitch` (la pelouse et le gel, en déplacement l'hiver). Quota relevé à 10 / 8 / 4. L'anti-répétition garde les **cinq** derniers genres, pas trois : celles qui sont toujours disponibles faisaient le papier peint (la semaine d'entraînement montait seule à 24 % des écrans avant correction). Les dix premières : `coachMeetingPress` (la conférence : protéger les joueurs, les secouer, promettre un résultat, langue de bois), `coachMeetingBonus` (la prime avant un gros match), `coachMeetingReturn` (un revenant : le titulariser, une mi-temps, deux semaines de plus), `coachMeetingTravel` (le déplacement : avion la veille, car le matin, car la veille), plus les six premières : `coachMeetingInjured` (un cadre absent : le remplaçant, le jeune, le faire jouer quand même, déléguer à l'adjoint), `coachMeetingFronts` (championnat ou coupe d'Europe → `state.effort`, qui pèse sur `coachBonus()`), `coachMeetingCaptain` (le capitaine plaide pour un joueur au moral bas), `coachMeetingPresident` (le président veut voir jouer son gros salaire), `coachMeetingSquad` (un symptôme : fraîcheur sous 82 %, vestiaire sous 45), `coachMeetingOpponent` (leur style, et comment l'aborder). `coachDrawMeeting()` rassemble **tous** les candidats applicables puis écarte les genres vus dans les trois derniers (`state.recentMeetings`) : deux écrans de suite du même genre tuent le rythme.
- **Une décision ne peut plus être allumée en permanence** (retour du propriétaire, 22/09/2026 : « c'était trop facile au niveau des choix, 1/2 phase ou 1/4 de phase suffisent »). Première mesure : **raccourcir la portée ne changeait rien** — 88 % des matchs portés par une décision avec une portée d'une phase, 92 % avec une demi-phase, parce que les rendez-vous s'enchaînent assez vite pour qu'une décision écrase la précédente avant d'expirer. Le vrai levier n'était pas la durée mais la **répétition** : un joueur qui prend toujours l'option qui aide le match gardait un bonus à plein toute la saison. Deux changements : la portée tombe à une demi-phase (`MEETING_SPAN`) avec une **extinction linéaire** (`activeBoost()` renvoie `v × restant/portée`), et surtout chaque gain immédiat consécutif est amorti (`MEETING_FATIGUE`=.35, `boostFactor()` = `1/(1+.35×streak)`) — accepter un choix qui ne sert pas le match suivant fait remonter la corde, et `state.boostStreak` se remet à zéro à chaque phase. L'amorti est **asymétrique** : seuls les gains s'usent, jamais les coûts. Mesuré : le bonus moyen porté par le joueur glouton tombe de **1,37 à 0,78** (−43 %), et l'équilibre général d'un jeu varié ne bouge pas (51 % du tableau avant comme après, sur 82 et 89 saisons simulées). `matchChip()` affiche la valeur réellement appliquée et dit quand elle est amortie.
- **Le poids d'une décision**, mesuré et calibré : `plan.bonus` × `MEETING_WEIGHT` (2,2) alimente `state.matchBoost={v,until}`, qui porte **jusqu'à la fin de la phase** et non sur un seul match. Un bonus d'un match ne pouvait structurellement pas compenser une jauge abîmée pour toujours ; chercher le gain immédiat était donc une stratégie strictement perdante (mesuré : 0 titre et 71 % du tableau contre 9 titres et 43 % pour la politique inverse). Après correction, aucune ne domine : le court terme prend les titres (7 contre 4), le long terme la régularité et la confiance. Le poids des jauges dans `coachBonus()` passe de .05/.03/.015 à .055/.042/.022 (tactique / vestiaire / staff) — à .06/.06/.03 le jeu devenait trivial, jusqu'à 32 titres par carrière. `activeBoost()` / `boostLabel()` exposent la décision en cours ; elle apparaît avant le clic (`matchChip()`), dans « pourquoi ce résultat » et dans le tableau de bord.
- **Un seul chiffre par question** (check-up du 22/09/2026, demandé par le propriétaire : « les infos ne sont pas toujours les bonnes aux bons endroits »). Quatre écrans répondaient à « quelle est la force de mon équipe » avec quatre formules différentes : `coachBonus()` jouait .055/.042/.022, `coachStrengthBreakdown()` affichait .05/.03/.015, `coachBonusLines()` oubliait le staff, et `impactLines()` (bilan de phase) inventait .08 pour la tactique. Désormais `STRENGTH_W` est la seule définition ; `coachStrengthBreakdown()` en découle et **inclut l'effort** (±0,8, qui manquait au total), `coachBonusLines()` et `impactLines()` ne sont plus que des lectures de ses lignes. `gaugeHelp()` écrit le calcul dans le sens où il se produit (« Tactique 31 : 19 points en dessous de 50, à 0,055 le point »). `phaseRec.strength` passe par `coachStrengthShown()` : l'ancien `coachStrength()` embarquait l'aléa du jour (`rand(-1.5,1.5)`) et affichait donc un tirage au sort comme une mesure. Vocabulaire fixé partout : **niveau de l'effectif** (l'onze et le banc) et **force en match** (tout compris). `tests/simulate.js` assert à chaque phase que le total affiché est celui que le moteur joue et que le détail fait le total.
- **La confiance du président s'explique** : c'est le chiffre qui licencie, il n'avait aucune décomposition. `coachFinishPhase()` construit `ph.confWhy` (place contre objectif, bilan V/D, podium, zone rouge, masse salariale au-delà de 110 % du plafond, tempérament du président qui amplifie ou adoucit une sanction) et `confWhyHTML()` l'affiche sous le bilan de phase.
- **Le détail doit faire le total** : le bilan annonçait « objectif manqué −4 · relégation −6 · +2 » pour une cote qui perdait un point. Les mérites bruts sont désormais affichés **après amortissement** (`scale`), avec une ligne qui nomme l'amorti, une autre le plafond ou le plancher quand la cote sature, et le non-renouvellement (−4) qui tombait après le calcul est réinjecté dans `season.cote`.
- **L'objectif révisé s'annonce** : `coachStartSeason()` ne peut que durcir l'objectif promis à la signature (`Math.min` du promis et du rang de ton effectif). Il le faisait en silence — l'offre disait 10e, la saison jouait 6e. `c.objectivePromised` et `c.objectiveNote` sont posés, journalisés, affichés sur l'écran de plan de jeu et rappelés dans le tableau de bord.
- `coachApplyPlan()` traduit une décision en effet sur le match qui suit : `forceIn` (titulariser quelqu'un, celui qu'on sort perd du moral), `playHurt` (`state.hurtGamble`, 45 % de rechute aggravée), `rotate`, `approach`, `style`, `training`, `bonus` ponctuel (`state.nextMatchBonus`), `effort`, `delegate` (l'adjoint tranche, d'autant mieux que la jauge Staff est haute).
- Tableau de bord : `renderDashboard()` / `renderPlayerDashboard()` dans `ui.js`, ouverts par le bouton `#dashBtn` du bandeau (`openDashboard()` / `closeDashboard()`, état dans la variable `dashOpen` de `ui.js`, hors sauvegarde). `coachStrengthBreakdown()` (coach.js) décompose `coachBonus()` ligne par ligne avec son explication chiffrée ; `state.seasonStats.trainWeeks` compte les semaines de chaque entraînement et `p.lastDev` retient le gain appliqué à chaque joueur par `developSquad()` à l'intersaison. La carte porte la classe `dash-card`, qui la dispense du bouton collant.
- **Un joueur se décrit par sa manière de jouer, plus par son caractère** (demande du propriétaire, 23/09/2026 : « plutôt que d'avoir des joueurs qui ont des personnalités de fêtard ou d'égo, avoir des joueurs liés à un style de jeu qui s'assoit bien ou moins bien au mien »). `TRAITS` (leader, ego, fêtard, fragile…) est remplacé par `PROFILS` dans `profile.js` : dix profils footballistiques (Métronome, Poumon, Flèche, Roc, Dribbleur, Couteau suisse, Renard des surfaces, Tour de contrôle, Cerveau, Soldat), chacun avec `loves` et `hates` parmi les quatorze styles. `styleFit(p,styleId)` renvoie +1 / 0 / −1, `playerProfil(p)` traduit au passage les anciennes sauvegardes via `TRAIT_TO_PROFIL`. Toutes les mécaniques que portaient les traits sont reprises par les profils, mais découlent maintenant du football : `lead` (brassard et `captainBonus`), `aggr` (cartons), `injury` (fragilité), `recovery` (fraîcheur), `dev` (progression), `fans` (popularité).
- **L'accord entre l'effectif et ton style est une ligne de force à part entière** : `coachStyleFit()` compte le onze (`plus` / `minus`) et vaut `moyenne × FIT_WEIGHT` (2,2) dans `coachBonus()` comme dans la décomposition. Mesuré d'abord sans rien d'autre : l'écart entre le meilleur et le pire style pour un effectif donné ne valait que **1,19** de force, parce que des profils tirés au hasard se moyennent à zéro. `generateSquad()` donne donc une identité à chaque effectif — le club a recruté pour le football qu'il veut jouer : 50 % des joueurs prennent un profil qui aime `offer.styleWanted`, la moitié du reste un profil qui au moins ne le déteste pas. Écart mesuré après : **2,65 de force**, davantage que le bonus de style du club (1,2). Imposer son style favori à un effectif bâti pour autre chose se paie donc, et se répare au mercato. L'écran de plan de jeu affiche `✅ n · ⚠️ n` par style et marque le onze type ; la carte du mercato porte `profilCardHTML()` (ce qu'il aime, ce qui le gêne, comment ça tombe dans ton jeu) et l'effectif une pastille `fitTag()`.
- **Écarter un dossier au mercato** : `coachDropTarget(i)` marque `t.dropped`, `marketDeck()` le filtre, la pile raccourcit et le dossier ne revient pas dans la fenêtre ; `coachUndropAll()` remet tout sur la table. Les compteurs d'onglets ignorent les dossiers écartés. `tests/simulate.js` assert que la pile perd bien un dossier, qu'il ne revient pas, et que tout remettre les rend tous.
- **Le championnat répond, et l'échelle des clubs a été resserrée** (retour du propriétaire, 25/09/2026 : « j'ai tout gagné pendant 10 ans »). Diagnostic mesuré, carrière d'élite forcée sur douze saisons : **74 % des saisons championnes à partir de la 6e**, écart à la moyenne du championnat montant de −0,2 à **+15** dès la 4e saison, zéro licenciement. Trois causes, toutes corrigées, chacune vérifiée séparément :
  1. **L'échelle d'un championnat était trop étalée** : `tierBaseStrength` allait de 66 à 88 en Europe, donc un grand club était mécaniquement 15 points au-dessus de la moyenne **dès sa première saison**. Resserrée à 14 points d'amplitude (europe 71→85, ligue1 68→83, etranger 63→77) ; `coteToStrength` recalé en conséquence (`46+cote*.39`). Les clubs de complément (`FILLERS`) étaient posés en dur (56-63, 60-67, 62) et tiraient la moyenne vers le bas : ils se calculent maintenant par rapport au championnat qu'ils remplissent (`fillStrength()` = moyenne − rand(0,5)).
  2. **Le plafond salarial suivait encore ton effectif** : `max(force du club, moyenne du onze − 2)` — chaque recrue relevait le plafond, qui autorisait la suivante. C'était le plancher `squadWages()*1.05` sous un autre nom. Il se calcule désormais sur la seule force du club, et `coachAcceptOffer()` normalise la masse salariale héritée à 85 % du plafond pour qu'on n'arrive jamais déjà au-dessus (mesuré : 0 % de mercatos au-dessus du plafond à la signature, contre 27 % avant).
  3. **Rien ne rattrapait jamais** : `state.leagueArms[championnat]` monte de `min(4, (écart−2)×0,8)` par saison passée au-dessus (plafond 30) et redescend de 1 par saison ordinaire. `coachStartSeason()` l'ajoute à chaque rival, `coachArmLeague()` le calcule en fin de saison sur l'effectif de l'année écoulée, c'est journalisé, affiché dans le bilan (« Le championnat s'arme contre toi ») et dans le tableau de bord. Mémorisé par championnat : on retrouve armé celui qu'on a quitté.
  Résultat mesuré : titres à partir de la 6e saison **74 % → 49 %**, écart au superclub **15,5 → 8,8**, et surtout l'écart **décroît** désormais sur une carrière (10,7 à la 5e saison, 3,7 à la 9e) au lieu de grimper.
- **Les scores saturent** (retour du propriétaire, 25/09/2026 : « il y a des matchs où je gagnais 12-0, 15-0 »). L'espérance de buts était une exponentielle sans borne (`1,35 × exp(écart/19)`) : mesuré sur 4 000 matchs par palier, à +35 de force elle attendait **9,4 buts** et 24 % des matchs finissaient à douze buts ou plus, avec des records à 22. `tameXG()` dans `core.js` laisse les matchs ordinaires intacts (identiques jusqu'à +10 d'écart) et comprime la queue au-delà de 2,6 buts attendus, avec une asymptote à 4,8. Appliqué aux deux moteurs : `simMatch()` (matchs joués en coulisses, donc le classement) et `matchLambdas()` (le tien). Après : à +35, moyenne 4,3 et 0,13 % de matchs à douze buts ou plus ; les buts par match d'une saison restent à 2,6–3,3.
- **La diversité des rendez-vous ne se règle pas au tirage mais à la disponibilité** (« les problèmes revenaient trop vite, trop souvent »). Pondérer le tirage par le nombre de passages (`pickByWeight`, poids `1/(1+n)^1,8`) n'a presque rien changé : à chaque arrêt, seules trois ou quatre familles étaient applicables. Les verrous `it.score>=N` (« ce match compte ») datent d'une époque où l'on s'arrêtait rarement ; avec huit arrêts par phase ils affamaient le tirage. Desserrés (la presse n'en a plus, le président 1, l'adversaire et le déplacement 2, la prime 3, les cartons aucun, la pelouse s'ouvre aux phases 1 et 3), et `MEETING_CAP` (3) **devait** empêcher une famille de revenir plus de trois fois par saison. Mesuré : la famille dominante passe de 15 % à 13 % des écrans, la pelouse de 0 à 6 %, les cartons de 1 à 4 %, quatorze familles au-dessus de 2 %. **Correction du 26/09/2026 (cartographie) : ce gain vient du tirage pondéré, pas du plafond.** Le filtre qui applique `MEETING_CAP` a une porte de sortie — si aucune famille non plafonnée n'est disponible, on retombe sur la liste complète — et avec trois ou quatre familles applicables par arrêt, elle s'ouvre souvent : la presse est mesurée à **5,3 par saison** pour un plafond de 3.
- **Le monde arrête de se répéter** (retour du propriétaire, 26/09/2026 : « il y a des dilemmes qui doivent apparaître qu'une fois et qui apparaissent dix fois dans la carrière avec les mêmes joueurs ; et il y a des dilemmes qui n'apparaissent pas »). Recensement sur 46 saisons simulées avant de toucher à quoi que ce soit — **douze contenus sur cinquante n'étaient jamais tirés** (dont deux seulement datés après 2000, donc hors de portée de la sonde), et « Le micro tendu » était apparu **109 fois**. Trois causes séparées :
  1. **Les vingt dilemmes n'entraient dans le sac que si leur jauge était sous 40.** Supporters, Staff, Formation et Proches ne descendent jamais si bas dans une carrière tenue : dix dilemmes étaient donc morts. La jauge pèse maintenant sur le **poids** et non sur l'admission (sous 25 → 9, sous 40 → 6, sous 55 → 2,5, au-dessus → 0,8). Contenus morts : 12 → 5, dont deux datés.
  2. **Une seule mémoire là où il en fallait deux.** `state.metFor` est remis à zéro chaque saison et suffit pour les histoires qui se répètent légitimement (un blessé, un carton qui pend). Les autres ne se jouent qu'**une fois par joueur et par carrière** : `metOnce()` / `markOnce()` sur `state.seenFor` (jamais remis à zéro) pour `president`, `capitaine`, `agent` et `retour`. Chacune porte désormais `mt.aboutId`, et `tests/simulate.js` échoue si une histoire se rejoue sur le même joueur — l'identifiant plutôt que le nom, pour ne pas confondre deux homonymes.
  3. **Chaque famille n'avait qu'un ou deux textes.** `pickScene(kind, scenes)` tire une scène en évitant la précédente (`state.lastScene`). La presse en a douze selon la série en cours (mauvaise, bonne, quelconque), la semaine d'entraînement cinq, la tribune huit selon la jauge supporters, la prime trois. L'écran le plus revu passe de **109 à 29 fois** sur 45 saisons.
- **Les autres clubs vivent aussi** (« il y a un décalage entre l'évolution de mes joueurs et l'évolution des joueurs des autres équipes »). C'était exact : tes joueurs progressent par `developSquad()`, tandis qu'un club adverse n'était qu'un nombre recalculé à l'identique chaque saison. `coachDriftLeague()` / `leagueDrift()` donnent à chaque club sa propre marche aléatoire, mémorisée par championnat et par club, avec rappel vers zéro (`was*.88 + rand(-1.6,1.6)`, bornée à ±7) pour qu'aucun ne s'échappe indéfiniment. C'est **indépendant de `leagueArms`**, qui est une réaction à toi ; celle-ci est la vie du championnat sans toi. Mesuré sur dix saisons au même club : un rival se déplace de **4,2 places** dans la hiérarchie et sa force varie de 3,9 points, et la dérive persiste d'une saison sur l'autre au lieu d'être un bruit remis à zéro.
- **Le mode joueur·euse a enfin une boucle de décisions : sa semaine** (retour du propriétaire, 26/09/2026 : « le joueur n'a pas assez de choses à faire, de responsabilités. On ne joue pas assez sur ses entraînements. Ce qui serait cool, c'est qu'avant ou après un match il décide de plus ou moins s'entraîner »). Diagnostic : la progression ne tenait qu'à **une seule formule annuelle** d'âge × temps de jeu dans `playerEndSeason()` — l'entraînement n'existait pas, et l'écran d'avant-match était une fiche à lire. `PTRAINING` (cinq semaines : rester après l'entraînement, salle et sprints, vidéo et mental, la semaine du groupe, lever le pied) est posé **sur l'écran d'avant-match**, qui devient la décision : chaque option coûte de la fraîcheur pour le match qui suit (`t.fit`, de +8 à −11) et dépose une charge (`ss.load[aspect]`, `ss.trainLoad`) qui ne paiera qu'en juin. `playerWeekPasses()` fait suivre la récupération au choix. `pEffort()` est la charge moyenne des semaines décidées, `pLoadShare()` dit vers quoi elle a poussé, et `pTrainingCurve()` **dépend de l'archétype** : un bosseur plafonne sans volume (×0,55) et dépasse les autres à plein régime (×1,30) ; un génie n'en tire presque rien (×0,95 à ×1,23). Le travail accélère une progression et freine un déclin, jamais l'inverse. Mesuré sur ~10 saisons, quatre carrières par politique : un **bosseur** finit à 82,6 de niveau en donnant tout contre 70,5 en levant le pied (douze points) ; un **génie** finit *moins bien* en se surentraînant (74,8 contre 78,9) ; un profil neutre arbitre entre le niveau (80,9) et les notes (7,11 en levant le pied contre 6,64). La fraîcheur au coup d'envoi passe de 100 % à 40 % selon la politique. Le tableau de bord joueur·euse affiche la charge, le multiplicateur, la répartition et le bilan de la saison précédente.
- **Ce qui n'arrive qu'une fois dans une vie n'arrive qu'une fois** : le propriétaire a vu « la naissance de ton premier enfant » cinq ou six fois dans une carrière. La mémoire des dix derniers tirages (`state.recentEvents`) ne pouvait pas l'empêcher. Un contenu peut désormais porter `once:true` (mémorisé dans `state.seenEvents`, jamais remis à zéro) et `when:()=>…` pour dépendre d'une situation ; `eventAllowed()` et `markEventSeen()` dans `weightedDraw()` s'en occupent pour les deux modes. Les naissances sont devenues une **suite** : `p-famille` est le premier enfant (`once`), `ph-enfant2` les suivants (`when:()=>state.kids>=1`), et `state.kids` compte la famille. `tests/simulate.js` échoue si un événement unique se rejoue.
- **L'intersaison du joueur·euse est une suite de quatre décisions, pas un écran d'offres** (retour du propriétaire, 26/09/2026 : « l'intersaison d'un joueur ne doit pas seulement être résumée en un seul choix… et plutôt que de me laisser choisir entre les propositions, ce serait bien que j'aie une proposition sans savoir si j'en aurai de meilleures »). Écrans `vacances` → `ete` → `envies` → `offerOne`.
  1. **`PVACANCES`** — **quatre** façons de passer six semaines, chacune avec sa propre raison d'être choisie (retour du propriétaire, 26/09/2026 : « en famille au calme, à deux loin de tout, tous ensemble dans une grande maison, c'est un peu la même chose » — les trois sont fusionnées en une ; « partir un mois avec les amis, qu'est-ce qu'il y a de positif ? Il manque ce point de vue… la famille ça peut être +2 au mental, les amis +4 mais plus fatigant physiquement »). **Du temps avec les proches** (entourage +12, pression −10, corps +7, mental +2, et tout l'été reste pour travailler), **un mois avec les amis** (mental +4 et supporters +3, mais entourage −8, corps −8, forme −12, récupération réduite toute la saison, 10 % de risque de blessure), **surf et sensations** (mental +5, physique +1, 18 % de risque), **tournée commerciale** (argent et notoriété, corps −9, entourage −6, pression +5). Surtout, chaque option porte un `prep` : ce qu'elle laisse de l'été pour travailler — « c'est une période où je ne m'entraîne pas, donc je suis moins performant le reste de l'année ». Un mois d'absence **retient la charge de la préparation à 55 %** (tournée 60 %, sensations 90 %, proches 100 %), et l'écran de préparation affiche la charge **réellement retenue**, pas celle de l'option.
  2. **`PSUMMER`** — repos complet, entretien léger, préparateur personnel, stage intensif (12 % de risque). Pose `state.summerLoad` (la charge qui comptera en juin) et `state.summerFatigue` (0-2), qui **baisse la fraîcheur de départ** (100 / 92 / 85) et **la récupération hebdomadaire de 12 ou 25 % toute la saison** — l'effet long terme sur une saison entière qu'il demandait.
  3. **`PWISHES`** — ce que tu demandes à ton agent (rester, du temps de jeu, un grand club, le meilleur contrat, l'étranger, rentrer chez toi) pondère l'ordre des offres via `playerWishScore()`.
  4. **`offerOne`** — **une proposition à la fois**. Signer ou refuser ; refuser la fait disparaître pour de bon et la suivante peut être pire, ou ne pas venir (mesuré : ~3 offres par intersaison, donc tout refuser laisse sans club dans 30/30 cas). `playerAgentRead()` dit ce que ton agent sait de ce qui reste, **selon la jauge entourage** : formel au-dessus de 70, évasif au-dessus de 45, aveugle en dessous — la jauge sert enfin à trancher.
  `pEffort()` mélange l'été et la saison à **poids fixes** (35 / 65) et non au prorata des semaines : mesuré, un ratio de semaines noyait l'été dans les trente-quatre d'un rythme complet (charge identique à 0,04 près quelle que soit la préparation) et le surpondérait dans un rythme rapide. Grille mesurée en deuxième saison (la première n'a pas d'été), profil bosseur : du repos complet avec des semaines légères (×0,55, +1,5 de progression) au stage intensif avec tout donné (×1,45, +5,2, mais 36 % de fraîcheur) — et une voie intermédiaire qui vaut le détour, charger l'été puis lever le pied en saison (×0,87, +2,8, fraîcheur 99 %). Un facteur 3,5 de progression par saison entre les extrêmes.
- **Une carrière décline, et ça se dit** (retour du propriétaire, 26/09/2026 : « à la fin de carrière le joueur baisse en note globale mais les clubs proposés restent le Real, le Barça, le Bayern… au bout d'un moment le club n'est pas censé vouloir le garder, il faut penser aux prochaines générations… même à partir des stats du joueur, le club devrait dire : nous on trouve que t'es pas performant, physiquement t'es plus au top. On ne ressent pas cette continuité dans le jeu »). Diagnostic mesuré avant de toucher à quoi que ce soit, sur 165 saisons simulées : les offres de grands clubs à 33 ans et plus n'étaient pas absurdes en soi (joueur à 78-81 contre club à 81-85, **écart +3**), mais **rien ne disait le déclin et rien n'en tirait de conséquence** — à 34 ans le joueur gardait 74 % de temps de jeu, et `clubKeeps` ne regardait ni l'âge, ni le niveau par rapport au club. Quatre corrections :
  1. **Qui t'appelle dépend de ton niveau du moment** : `playerTiers()` lisait `state.selected`, un drapeau permanent — une seule sélection à 24 ans ouvrait les super-clubs jusqu'à 38 ans. Il découle maintenant de `pRating()`, avec des coupes à 33 et 35 ans. Mesuré après : écart moyen à 33 ans et plus **+3 → −1,7** (on te propose des clubs légèrement en dessous de toi), et les super-clubs ne recrutent plus personne au-delà de 34 ans.
  2. **Le club décide, une fois, et il le dit** : `playerClubWants()` regarde l'âge, le niveau contre la force du club, la note et le temps de jeu de la saison écoulée, et le corps (« Le médecin du club a été clair : physiquement, tu n'es plus au top »). `playerClubDecision()` tranche **au bilan de saison** et pose `state.clubLeft` ; `playerGenerateOffers()` ne recalcule rien, il lit — sinon l'intersaison pouvait contredire ce que le bilan venait d'annoncer. Un contrat qui court encore protège ta place : le club aimerait tourner la page, c'est dit (`state.clubStuck`, rappelé dans la barre latérale toute la saison), mais il te paie. Mesuré sur 187 saisons : **33 non-renouvellements**, dont les motifs de fin de carrière qui n'existaient pas avant, et **24 saisons « on pense à l'après-toi »**.
  3. **La légende maison** : huit saisons au même club et il te garde jusqu'au bout (`wants.legend`, `state.legendOf`), quoi que disent les chiffres. C'est l'exception que le propriétaire avait imaginée lui-même.
  4. **Ne pas jouer coûte** : une saison sous 18 % de temps de jeu applique mental −3, pression +6, supporters −4, vestiaire −3 (doublé sous 6 %), affiché dans le bilan (`season.idle`). Et les semaines vides deviennent des décisions : `PLAYER_SITUATIONS` (content.js) ne se tire que quand la situation est vraie (`when`) et pèse 14 dans le sac — `ps-tribune` (des semaines sans une minute : parler au coach, travailler seul, passer par l'agent, **mettre la tête ailleurs**), `ps-tribune-long` (une saison qui passe sans toi, dont « vivre autre chose en attendant »), `ps-corps` (le corps ne suit plus), `ps-depart` (le club pense à la suite, dont parler de l'après : le diplôme, un rôle au club), `ps-jeune` (le gamin qui prend ta place). `state.benchRun` compte les journées sans entrer et s'affiche dès trois. Mesuré : **44 situations sur 187 saisons** (≈ 4 par carrière) contre zéro avant ; `renderEvent` accepte un `text` calculé pour que la situation parle de *ta* saison.
- **Une seule échelle à l'écran : sur 10** (demande du propriétaire, 26/09/2026 : « une échelle sur 10, tout à 5 au départ », et, à la question de savoir jusqu'où aller : **tout le jeu**). Décision d'implémentation : **le moteur garde ses valeurs sur 100**, seul l'affichage divise par dix. Tout le calibrage mesuré (`STRENGTH_W`, `tameXG`, `leagueArms`, les seuils de dilemmes, les poids de tirage) reste donc valable, et un point de moteur devient **un dixième affiché**. Trois fonctions dans `core.js` : `sur10()` pour une valeur, `d10()` pour une variation, `fo()` pour une contribution à la force en match (deux décimales, parce qu'un dixième de jauge pèse quelques centièmes de force) ; `niv()` est `sur10()` sous son nom de métier. `SC10` (ui.js) liste les clés concernées et `fxVal()` s'en sert dans `effectChips()`, `effectInline()`, `stateTable()` et `deltaChips()`.
  - Ce qui passe sur 10 : les quatre jauges des deux modes, les attributs (tactique, management, réseau, réputation, technique, physique, mental), la pression, la confiance du président, la confiance du coach, la cote, **et tous les niveaux** — note globale, niveau d'un joueur, force d'un club, force en match. Le niveau ne pouvait pas rester sur 100 quand les attributs qui le composent sont sur 10 : la note globale est leur moyenne pondérée.
  - Ce qui garde son unité : l'argent, les pourcentages (fraîcheur, temps de jeu), les notes de match (déjà sur 10), la dynamique (−6 à +6), les semaines, les buts, les places au classement.
  - Le texte suit le chiffre : `gaugeHelp()` dit maintenant « Vestiaire 7,1 : 2,1 au-dessus de la moyenne (5,0), à 0,042 de force le point », et les descriptions d'entraînement, les seuils écrits en dur dans l'écran des règles et la pénalité de la saison en tribune ont été recalés. **Toute la typographie numérique passe à la virgule française** : « 5,1 » et « 47.1 » sur la même carte étaient un défaut d'un seul coup d'œil.
  - Vérifié par deux sondes qui rendent **tous** les écrans des deux modes (`checkup.js`, `pscreens.js` dans le scratchpad) et cherchent les nombres à deux chiffres restés sur l'ancienne échelle. Deux bugs trouvés comme ça : un `niveau NaN` sur les dossiers de jeunes du mercato (le potentiel inconnu n'est pas un nombre) et les concurrents au poste restés sur 100 dans le tableau de bord.
- Cohérence des clubs : `state.cote` (entraîneur·euse) et `playerTargetStrength()` (joueur·euse) fixent le niveau de club visé ; `generateCoachOffers()` / `playerGenerateOffers()` filtrent les offres autour de ce niveau et respectent les contrats (`club.contractEnd`, offres `poach`, rupture avec malus).
- Nationalités : chaque joueur porte `p.nat` (code pays). `NAT_INFO` dans `profile.js` donne drapeau et nom ; `natTag(p)` dans `ui.js` l'affiche dans l'effectif, sur le marché et dans la composition, et `quotaHTML()` nomme les joueurs qui occupent le quota. `quotaActive()` : le quota ne concerne que les clubs français avant l'arrêt Bosman (`eraForeignersMax`).
- **Le mercato en dossiers** : `renderMercato()` présente **un joueur à la fois** (`state.market.idx`, `marketDeck()` trié par `marketRank()` — faisable d'abord, hors de portée en dernier). Sous la carte : ma situation (budget, masse salariale et sa barre, effectif, quota), les joueurs que j'ai déjà à son poste (`coachRivals`), ce qui bloque (`coachBlockers`) et les ventes qui débloqueraient (`coachSaleOptions`, affichées seulement si `coachSalesCover()` confirme qu'elles suffisent). Trois actions : précédent, recruter, passer. **L'effectif complet reste affiché sous la carte** (demande du propriétaire : c'est là qu'il choisit qui vendre), avec niveau, salaire, valeur et un bouton Vendre par joueur.
- Écrans longs : la carte du mercato et celles des tableaux de bord portent la classe `no-sticky`, qui les dispense du bouton collant en bas d'écran.
- Salaires : `playerWage(p, year, tier)` (niveau, âge, palier, époque). Le plafond `clubWageCap(club)` se calcule sur le **niveau réel de l'effectif** (`max(force du club, moyenne du onze − 2)`), plus sur `Math.max(squadWages()*1.05, …)` : ce plancher faisait monter le plafond avec tes propres dépenses, donc on ne pouvait jamais le dépasser et la pénalité de confiance du président ne se déclenchait jamais. Mesuré avant de le retirer : il ne dominait que dans 8 % des cas, dépassement maximal 1,22×.
- **Vendre une recrue** : `coachSell()` n'annule un transfert que dans la **fenêtre de mercato où il a été conclu** (`p.joinedWindow`, `marketWindow()` → `2015-E` ou `2015-H`). Avant, `joinedYear===state.year` rendait un joueur acheté en été non vendable à sa valeur en hiver : on ne pouvait que le rendre au prix payé, alors qu'il avait joué une demi-saison et évolué. L'écran marque ces joueurs d'une étiquette « recrue » et le bouton dit « Annuler » au lieu de « Vendre ».
- **Valeur d'un joueur** : `playerValue()` = `valueForRating(niveau, âge, année)` × la forme de la saison en cours (moyenne des notes, `p.sumRating/p.rated`, bornée à ±25 %, dès quatre matchs notés) — sans ce second terme la valeur ne bougeait qu'une fois l'an et le mercato d'hiver semblait figé. `valueAgeFactor()` est une **courbe continue** à trois pentes (×.93/an de 23 à 28, ×.85 jusqu'à 32, ×.75 ensuite) : l'ancienne fonction en escalier à quatre marches faisait perdre 13 % à un joueur qui progressait en passant 24 ans, valait exactement pareil à 26, 27 et 28 ans, puis chutait de 35 % d'un coup à 29. `developSquad()` fait aussi dériver `dev` entre 24 et 30 ans selon le temps de jeu et le staff : cette tranche d'âge était complètement figée.
- **La progression suit les performances**, pas seulement le temps de jeu : `developSquad()` calcule `perf = (moyenne des notes − 6,1) × min(1, matchs/12)`, borné à ±0,6, et l'ajoute à `dev` avec un coefficient par tranche d'âge (.025 avant 24 ans, .022 de 24 à 30, .018 après 31). Le centre 6,1 est mesuré : sur 228 saisons simulées, médiane 6,13, dixième centile 5,63, quatre-vingt-dixième 6,52. Effet mesuré sur cinq saisons à temps de jeu égal — un jeune de 21 ans gagne **+10, +15 ou +20** de niveau selon qu'il tourne à 5,6, 6,1 ou 6,6 ; un joueur de 27 ans perd **−10, −6 ou −3**. `devNotes` nomme les joueurs dont la saison a fait la différence, dans un sens comme dans l'autre.
- Mercato d'hiver : ouvert par `coachAfterPhase()` quand `state.phase===2` et `eraHasWinterMercato(state.year)` (à partir de 2000). Son enveloppe est les restes de l'été **plus 25 % du budget du club** — sans ce rappel, un été dépensé le rendait vide donc invisible. Une crise de pression à la phase 2 repasse par `coachAfterPhase()` (`next:'afterPhase'`) pour ne pas le sauter.
- Roulette : `coachChooseRoulette()` laisse toujours une suite. `state.rouletteEcho` ({icon,label,short,delta,seasons}) s'ajoute à `coachBonus()` et s'use d'une saison à chaque `coachEndSeason()`. `state.rouletteFate` (`exclusive` ou `exile`, défini par `fate` dans `COACH_ROULETTES`) contraint `generateCoachOffers()` et `accessibleTiers()` ; l'exclusivité fait signer dans le club de l'émir (objectif 1er, +10 de pression par saison) puis `coachFateProtects()` empêche tout licenciement, l'exil fait rompre le contrat d'un club de l'élite et se lève sur un titre ou une coupe deux saisons après.
- Un carrefour par phase : `coachPlayPhase()` / `playerPlayPhase()` appellent `coachDrawPhaseEvent()` / `playerDrawPhaseEvent()`, qui construisent **un seul sac pondéré** (dilemmes dont la jauge est sous 40, carrefours, incidents, événements de vie) et tirent via `weightedDraw()` ; `state.recentEvents` (dix derniers) évite les répétitions. La phase 0 est toujours un carrefour de reprise. L'intersaison ne tire plus d'événement : elle garde la roulette, les graines et les offres.
- Carrefours : `COACH_CROSSROADS` / `PLAYER_CROSSROADS` (content.js) sont des situations `{id,icon,title,text,phase?,menu:[3 clés]}` dont le `menu` renvoie à `FOCUS_AREAS` (coach.js) / `PFOCUS_AREAS` (player.js). `coachChooseCrossroad()` applique `focusScaled(gain,read,.7)` au chantier choisi et `focusScaled(loss,read,.65)` aux deux autres. `focusScaled()` applique des rendements décroissants aux gains et amortit les pertes près du bas, pour que rien ne tende vers 0 ni vers 100. `renderCrossroad()` dans `ui.js` les affiche comme n'importe quel événement.
- La jauge `proches` (coach) et `entourage` (joueur·euse) amortissent ou amplifient les montées de pression dans `coachApplyEffects` ; l'usure annuelle de `proches` dans `coachEndSeason()` est proportionnelle à son niveau, pour qu'une longue carrière abîme le foyer sans l'effacer. Projections : `coachProject(k,v,base)` / `playerProject(k,v)` renvoient `{cur,next}` (et `as` quand l'effet vise une autre jauge que son nom, comme `reputation` → supporters) ; `coachApplyEffects` / `playerApplyEffects` **appliquent via ces mêmes fonctions**, donc l'affichage ne peut pas diverger du moteur, et `tests/simulate.js` l'assert à chaque événement. `coachApplyEffects` fige `base={proches}` au début du lot pour que l'amorti de la pression ne dépende pas de l'ordre des clés. Côté écran, `effectChips()` montre `43→54`, `effectInline()` la même chose en une ligne pour les renoncements, et `stateTable()` liste sous les choix l'état des indicateurs touchés. `renderCrossroad()` calcule les effets avec `focusScaled(...,.7/.65)`, exactement comme `coachChooseCrossroad()`. Chaque option d'événement affiche son coût via `effectChips()` dans `ui.js` ; un choix peut porter une `seed` que `plantSeed()` range dans `state.seeds` et que `coachRipeSeed()` fait germer deux ou trois saisons plus tard.
- Interface : les polices sont chargées par `<link>` dans `index.html` (pas d'`@import`). Sous 900 px, la dernière `.btn-row` d'une carte qui contient un bouton principal devient collante (`position:sticky`), la barre latérale est repliée dans `<details class="side-fold">` (état retenu par `applySideFold()` dans `ui.js`) et les colonnes âge et saison du tableau de compo sont masquées.
- Argent interne en « millions de 2015 », affiché via `money(v, year)` (francs avant 2002, échelle d'époque).

## Conventions
- Pas de dépendance ni d'outil de build : `vercel.json` et `.github/workflows/pages.yml` copient simplement les fichiers.
- Textes en français avec écriture inclusive (entraîneur·euse, joueur·euse).
- Chaque chiffre affiché doit avoir une conséquence visible en jeu (retour du propriétaire après la version 1).
- **Les comptes rendus sont courts, mais ils expliquent** (le propriétaire, 30/09/2026 : « il y a
  trop de blabla et trop d'explications, je veux que tu sois plus synthétique quand tu as fini tes
  productions », puis : « tu peux expliquer de manière concise »). Quand un lot est livré : le lien,
  ce qui change et **pourquoi, en une phrase chacun**, les chiffres qui comptent, ce qui reste à
  décider. Ce qu'on coupe, ce n'est pas l'explication, c'est ce qui l'entoure : le récit du
  raisonnement, les fausses pistes, la reformulation de ce qu'il vient de dire, et les tableaux qui
  n'appuient aucune décision. Le détail va dans ce fichier et dans la description de la pull
  request.

## Vérifier
- Syntaxe : `for f in *.js; do node -e "new Function(require('fs').readFileSync('$f','utf8'))"; done`
- Simulation complète des deux modes : `node tests/simulate.js` (Chromium headless via playwright-core). Doit finir par `ERRORS: none`. Les lignes par carrière servent à juger l'équilibrage (licenciements, titres, arnaques, écart de force `gap`).
