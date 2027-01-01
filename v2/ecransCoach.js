/* ============================================================
   LES ÉCRANS DE L'ENTRAÎNEUR·EUSE
   Ils réutilisent tout ce qui est commun — le classement, l'effectif, le film du
   match, les notes, le journal — et n'écrivent que ce qui change. Les sept verrous
   tiennent : aucun chiffre de jauge n'arrive ici, seulement des phrases.
   « Un écran ne doit pas ressembler au précédent » : la semaine est une carte de
   décisions, le match une situation, le résultat un film, le bilan un temps où
   l'on souffle.
   ============================================================ */

function cTopHTML(){
  const hors = { cbilan:"Le bilan", cvire:"La porte", coffres:"Les offres",
    cmercato: S.marche && S.marche.hiver ? "Mercato d'hiver" : "Mercato", cvie:"La vie", cprepa:"Prépa",
    ccarriere:"La fin", cappel:"Un appel", cgendarme:"Les comptes" }[S.ecran];
  return hautHTML({ titre: nomCourt(S.club.nom), sous: hors ? `${S.moi.age} ans` : `${placeHTML(cPlace())}, objectif ${cOrd(S.objectif)}`,
    droite: hors ? `${hors} ${S.annee}` : `J${Math.min(S.journee + 1, JOURNEES)}` });
}

/* ---------------- ta situation ---------------- */
/* La fiche, en cases et non en lignes — c'est la forme qu'il a validée le
   27/09/2026 pour le joueur·euse (971 → 651 px à 430 px de large). Chaque case
   porte son libellé, sa phrase, et **la conséquence** en dessous : sans elle,
   une jauge affichée n'aurait pas sa place ici. */
const CLIENS_VUS = ['president', 'direction', 'presse', 'supporters'];
const CLIEN_ICO = { president:'🏛️', direction:'💼', presse:'📰', supporters:'📣' };
const CLIEN_NOM = { president:"Le président", direction:"La direction",
  presse:"La presse", supporters:"Le stade" };
function cSituation(){
  SIT_COLLECT = [];
  const gens = CLIENS_VUS.map(k => celSit(CLIEN_ICO[k], CLIEN_NOM[k], cDire(k), k, cPourquoi(k), { v:S.liens[k] })).join('');
  const maLigne = k => `${LIGNE_NOM[k]} : ${minuscule(direLigne(k))}${direTendance(k)}${cMotReperes(k)}`;
  /* « LE VESTIAIRE » NE PEUT PAS ÊTRE DEUX CASES (le propriétaire, 05/10/2026 :
     « la ligne vestiaire dans l'entraîneur ne donne pas les bonnes infos »). Il y
     en avait deux, **même nom et même icône ✊**, à une section d'écart : celle-ci
     lisait `vestiaire()` (la moyenne des trois ententes) et celle de « Ton métier »
     lit `cAxe('groupe')` (ton métier d'homme de vestiaire, ce que la séance
     construit). Mesuré sur 5 006 semaines : **les deux diffèrent de dix points ou
     plus 85 % du temps** (médiane 17, maximum 42), donc on ne pouvait pas lire
     l'une en croyant l'autre sans se tromper.
     Et elle était fausse deux fois de plus : (1) elle parlait avec `MOTS.vestiaire`,
     **le vocabulaire du joueur·euse** — « On te sert volontiers », « Tu es un joueur
     du groupe » : 31 % des semaines un entraîneur lisait une phrase qui n'a de sens
     que pour quelqu'un qui joue (le seul usage de `MOTS.*` de ce fichier, même
     famille que la fuite du mercredi du 05/10) ; (2) elle passait par `bande()`, les
     bandes générales de seize points, là où une entente a ses huit bandes
     resserrées et sa direction depuis le 27/09 — mesuré, **4 lectures sur 6** et la
     plus fréquente à 45 %.
     Elle est donc retirée, comme elle l'a été côté joueur·euse le 02/10 et pour la
     même raison : c'est au mot près la moyenne de trois nombres **déjà lisibles
     deux sections plus bas**, dans la bonne voix et avec les bonnes bandes. Sa
     conséquence mécanique n'est pas perdue pour autant — elle passe dans l'en-tête
     des trois lignes, là où les trois nombres sont. */
  const equipe = [
    celSit('🫁', "Les jambes", cDireJambes(), 'fit',
      "C'est ce que l'équipe produira samedi — et ce qu'une semaine chargée coûte.", { v:S.grp.fr, ton: S.grp.fr >= 60 ? 'ok' : S.grp.fr >= 38 ? 'moy' : 'mal' }),
    celSit('🏥', "Le groupe", cDireInfirmerie(), 'grp', null, avecAbsents(null, S.equipe.filter(j => j.blesse > 0 || j.susp > 0).length)),
    rgCase(), arCases(), mgrCases(),
    fyLa() ? celSit('🔥', "Le vestiaire", fyPuce().t, 'feu', fyPuce().pq, { mot:fyPuce().mot, ton:'mal' }) : '',
    celSit('📈', "La dynamique", direDynamique(S.club.nom), 'dyn', POURQUOI_DYN, vDyn(S.club.nom)),
    celSit('📋', "L'objectif", cDireObjectif(), 'obj', cPourquoi('president'), { mot:`${rangOrd(cPlace())} pour ${rangOrd(S.objectif)}`, ton: cPlace() <= S.objectif ? '' : cPlace() <= S.objectif + 2 ? 'moy' : 'mal' }),
  ].join('');
  /* EN DEHORS DU TERRAIN, PENDANT LA SAISON. Les écrans hors football arrivaient en
     juin puis disparaissaient : pendant les trente-quatre journées, le compte, le staff
     payé de sa poche et les chantiers n'apparaissaient **nulle part**. Un achat
     invisible neuf mois sur douze n'existe pas. */
  const st = ((S.vie || {}).achats || []).map(id => CBOUTIQUE.find(x => x.id === id)).filter(Boolean);
  const pt = ((S.vie || {}).petites || []).map(id => CPETITES.find(x => x.id === id)).filter(Boolean);
  const tr = ((S.vie || {}).chantiers || []).filter(x => !x.coule);
  const hors = [
    celSit('💰', "Ton compte", `${sous(S.argent || 0)} de côté${S.priseEnCharge && S.priseEnCharge === S.club.nom
      ? ' · ton club paie ton staff personnel' : (S.vie || {}).entretien
      ? ` · ${sous(S.vie.entretien)} par an pour ton staff` : ''}.`, 'arg',
      "Il se dépense à la trêve d'hiver et en juin, et ce qu'on garde se paie chaque année.", { mot:esc(sous(S.argent || 0)) }),
    celSit('🧑‍🏫', "Ton staff",
      C_STAFF.map(c => `${c.ico} ${cNivStaff(c.id)}★`).join(' · ') + C_STAFF.map(c => pers(c.id)).filter(q => q.absent || q.lien < G_SUIT).map(q => ` · ${q.prenom} ${q.absent ? 'est absent' : 'regarde ailleurs'}`).join(''), 'stf',
      `Payé par le club, sur une enveloppe de ${sous(cEnveloppeStaff())} par an. Tu le revois à la préparation de l'été.`, { mot:`${Math.round(C_STAFF.reduce((a, x) => a + cNivStaff(x.id), 0) / C_STAFF.length * 10) / 10}`.replace('.', ',') + ' ★', lis:C_STAFF.map(c => ligneGens(c.id, '', cNivStaff(c.id), c.ico)) }),
    st.length || pt.length ? celSit('🛎️', "Payé de ta poche",
      st.map(c => `${c.ico} ${minuscule(c.quoi)}`)
        .concat(pt.map(c => `${c.ico} ${minuscule(c.quoi)}`)).join(' · '), 'poche',
      "Ce que tu t'offres à toi : l'attaché de presse, l'agent, et ce qui ne dure que six mois.", { mot:`${st.length + pt.length} chose${st.length + pt.length > 1 ? 's' : ''}`,
        lis: st.map(c => gMetas()[c.id] ? ligneGens(c.id, maj1(c.quoi), 0, c.ico) : { ico:c.ico, t:c.nom, s:maj1(c.quoi) }).concat(pt.map(c => ({ ico:c.ico, t:c.nom, s:maj1(c.quoi) }))) }) : '',
    celSit('✍️', "Ton contrat", cContratReste() > 1
      ? `${sous(S.salaire || 0)} par an, jusqu'en juin ${S.annee + cContratReste()}.`
      : `${sous(S.salaire || 0)} par an. Il finit en juin.`, 'ctr',
      cContratReste() > 1 ? "Viré avant la fin, le club te doit une indemnité ; un autre club devra te racheter."
        : "Un an avant la fin, le club prolonge ou ne propose rien. Le président décide.", { mot: `juin ${S.annee + Math.max(1, cContratReste())}`, ton: cContratReste() > 1 ? '' : 'moy' }),
    tr.length ? celSit('🏗️', "Ce que tu as bâti", tr.map(x => x.nom).join(' · '), 'ch',
      "C'est la seule chose du parcours qui te survit.", { mot:bati(tr, CCHANTIERS).map(x => x.ico).join(' '), lis:bati(tr, CCHANTIERS) }) : '',
  ].filter(Boolean).join('');
  const h = SENS_JAUGE("En hausse depuis la semaine dernière.", "En baisse depuis la semaine dernière.");
  CLIENS_VUS.forEach(k => chiffreSit(CLIEN_NOM[k], S.liens[k], 3, h, 20));
  chiffreSit("La dynamique", dynDe(S.club.nom) * 10, 5, () => ' ', 10);
  chiffreSit("Le groupe", S.equipe.filter(j => j.blesse > 0 || j.susp > 0).length, 1, () => ' ', 5, 'nombre');
  const lignes = LIGNES.map(k => celSit({ def:'🛡️', mil:'🧭', att:'🎯' }[k], LIGNE_NOM[k], maLigne(k), k, ENJEU_LIGNE_COACH[k], { v:cranLigne(S.lignes[k]) })).join('');
  LIGNES.forEach(k => chiffreSit(LIGNE_NOM[k], S.lignes[k], 4, SENS_JAUGE("L'entente a monté.", "L'entente a baissé."), 40));
  return sitCourte(`
    <p class="sub">${esc(S.moi.nom)}, ${S.moi.age} ans · saison ${S.annee}-${S.annee + 1}</p>
    ${secSit("Ton équipe", equipe + lignes)}
    ${(t => t ? secSit("Ce que ton travail a donné cette saison", t) : '')(cTravailCases())}
    ${secSit("Autour de toi", gens)}
    ${secSit("En dehors du terrain", hors)}`, ['Les jambes', "L'objectif"]);
}
/* TON MÉTIER SE LIT EN JUIN (28/12/2026) : les quatre axes changent de phrase moins d'une
   fois toutes les deux saisons, donc ils étaient du bruit chaque semaine. Au bilan, ils
   disent aussi ce que l'année a fait bouger (`an0`, la photo d'août). */
function cMetierHTML(){
  const a0 = S.moi.an0 || {};
  return `<div class="sit">${CAXES.map(a => {
    const d = (S.moi.base[a] || 0) - (a0[a] == null ? S.moi.base[a] : a0[a]);
    return `<div><span class="k">${{ jeu:'🧠', groupe:'✊', banc:'🪑', reseau:'🤝' }[a]} ${CAXE_NOM[a]}</span>
      <span class="v">${d >= 1 ? '<b>Tu as progressé.</b> ' : ''}${esc(cDireAxe(a))}
      <span class="sub" style="display:block">${{ jeu:"Il entre dans la force de l'équipe à chaque match.",
        groupe:"Les ententes montent plus vite, et tombent moins.",
        banc:"C'est la réussite de tes décisions en cours de match.",
        reseau:"C'est lui qui fait qu'un club t'appelle, et que la direction te suit." }[a]}</span></span></div>`; }).join('')}</div>`;
}
const ENJEU_LIGNE_COACH = {
  def:"Plus ils se trouvent, moins vous encaissez.",
  mil:"C'est par eux que le jeu passe, ou ne passe pas.",
  att:"Plus ils sont servis, plus vous marquez." };
function cDireInfirmerie(){
  const out = S.equipe.filter(j => j.blesse > 0 || j.susp > 0);
  if (!out.length) return "Tout le monde est disponible. Le onze est celui que tu veux.";
  const noms = out.slice(0, 3).map(j => j.nom);
  const q = out.length <= 2 ? `Le groupe absorbe.` : out.length <= 4 ? `Ça commence à faire.` : `On est à l'os.`;
  return `${out.length} absent${out.length > 1 ? 's' : ''}, dont ${liste(noms)}. ${q}`;
}

/* CE QUE LA PRÉPARATION A DONNÉ, dit après le match. Une bonne préparation n'est pas
   une garantie : le plan peut être le bon et l'exécution non. Une réponse `def` se
   juge sur les buts encaissés, les autres sur les buts marqués. */
function cPrepLigne(m){
  const p = m.prep; if (!p || !STYLES_ADV[p.style]) return null;
  const r = STYLES_ADV[p.style].rep[p.k];
  const bn = m.evs.filter(e => e.type === 'but' && e.nous).length;
  const be = m.evs.filter(e => e.type === 'but' && !e.nous).length;
  /* Un plan défensif se juge à ce qu'on attendait d'eux, pas à un « un but au plus » fixe :
     mesuré, un club du bas de tableau ne le tenait que 39 % des fois avec le bon plan. */
  const tient = Math.max(1, Math.round((m.lam && m.lam.e) || 1)), ok = p.bon && (r.def ? be <= tient : bn >= 1);
  const t = ok ? r.ok : p.bon ? "Le plan était le bon ; l'exécution, non."
    : r.ko + (p.pari ? " Le pari s'est retourné contre nous." : '') + (bn > be ? " Le match s'est gagné ailleurs." : '');
  const staff = p.suivi ? (p.bon ? '' : p.muet ? " Ton analyste hésitait, lui aussi." : " Ton analyste s'était trompé.") : (p.bon ? (p.muet ? " Ton analyste hésitait ; toi, tu as vu juste." : " Tu as eu raison contre ton analyste.") : '');
  return { ico:'🎯', et: ok ? '✅' : p.bon ? '🤷' : '❌', nom:'Ta préparation', t: t + staff };
}
/* CE QUE LE TRAVAIL DE LA SEMAINE A DONNÉ CE SOIR (le propriétaire, 30/12/2026 : « je vois l'effet
   des préparations de match… mais il est un peu sous-marketé par rapport à l'effet qu'il a », et
   « je me rends pas toujours compte de l'impact du chantier sur le terrain »). Juste sous le
   score : la préparation et ce qu'elle a valu, puis chaque but qui vient d'un chantier. */
function cTravailSoirHTML(m){
  const p = cPrepLigne(m);
  const but = (e, ico, t) => ({ ico, t, s:`${e.qui}, ${e.min}ᵉ minute.`, ton:'bon' });
  const f = m.mer ? null : (m.arret || {}).feu;
  const l = [f && { ico: f === 'dure' ? '🔥' : '🧯', t: f === 'dure' ? "Le vestiaire brûle toujours" : "Le vestiaire s'est calmé", s:m.arret.suite, ton: f === 'dure' ? 'rate' : 'bon' },
    p && { ico:'🎯', t: p.et === '✅' ? "Ta préparation a payé" : p.et === '🤷' ? "Bien préparé, mal joué" : "Ta préparation est tombée à côté", s:p.t, ton: p.et === '✅' ? 'bon' : p.et === '❌' ? 'rate' : '' },
    Math.abs(m.ter || 0) >= .6 && { ico:'📏', t: m.ter > 0 ? "Ton terrain vous a aidés" : "Ton terrain les a aidés", s: m.ter > 0 ? "Ils n'aiment pas ces lignes-là, vous si." : "Ces lignes-là leur allaient mieux qu'à vous.", ton: m.ter > 0 ? 'bon' : 'rate' },
    ...m.evs.filter(e => e.type === 'but' && e.nous && !e.pen).map(e => e.trav ? but(e, '🚩', `${e.cpa === 'corner' ? 'Le corner' : 'Le coup franc'} travaillé à l'entraînement`)
      : e.tard ? but(e, '🏃', "Vous aviez encore des jambes") : null)].filter(Boolean);
  return l.length ? `<div class="soir">${lisHTML(l)}</div>` : '';
}
/* LA PREUVE DE LA SAISON : ce que chaque chantier a donné quand il était en place, et sans lui. */
const nbMot = (n, m) => `${n || 'aucun'} ${m}${n > 1 ? 's' : ''}`;
function cTravailCases(){
  const T = cTrav(), P = T.prep, garde = SIT_COLLECT, m1 = z => virg(Math.round(z[1] / z[0] * 10) / 10); SIT_COLLECT = null;
  const sur = z => nbMot(z[0], 'match'), r = [], np = P.bon[0] + P.faux[0];
  const deux = (z, f) => { const l = [z.on[0] ? `En place : ${f(z.on)}.` : '', z.off[0] ? `${z.on[0] ? 'Sinon' : "Pas encore en place"} : ${f(z.off)}.` : '']; return l.filter(Boolean).join(' '); };
  const avec = z => (z.on[0] || z.off[0]);
  if (np) r.push(celSit('🎯', "Préparer samedi", [P.bon[0] ? `Quand tu vois juste : ${m1(P.bon)} point par match (${sur(P.bon)}).` : "Tu n'as pas encore vu juste.", P.faux[0] ? `À côté : ${m1(P.faux)} (${sur(P.faux)}).` : '', P.sans[0] ? `Sans préparer : ${m1(P.sans)} (${sur(P.sans)}).` : ''].filter(Boolean).join(' '), 'tv', "Une bonne préparation aide, elle ne gagne pas le match toute seule, et ça se paie en jambes.", { mot:`${P.bon[0]} sur ${np}` }));
  const a = T.v.arretes, c = T.v.condition, s = T.v.style, k = T.v.cohesion, J = Object.entries(T.jeunes).filter(([, v]) => v >= 1).sort((x, y) => y[1] - x[1]).map(([n]) => n);
  if (a && avec(a)) r.push(celSit('🚩', "Coups de pied arrêtés", deux(a, z => `${nbMot(z[1], 'but')} en ${sur(z)}`), 'tv', "Des corners et des coups francs de plus à chaque match, surtout contre un bloc bas.", { mot:nbMot(a.on[1] + a.off[1], 'but') }));
  if (c && avec(c)) r.push(celSit('🏃', "La condition", `Après la 75ᵉ. ${deux(c, z => `${z[1]} marqué${z[1] > 1 ? 's' : ''}, ${z[2]} encaissé${z[2] > 1 ? 's' : ''} en ${sur(z)}`)}`, 'tv', "Les fins de match, la récupération et les blessures.", { mot:`${c.on[1] + c.off[1]}–${c.on[2] + c.off[2]} à la fin` }));
  const oc = z => `${m1(z)} occasions par match contre ${virg(Math.round(z[2] / z[0] * 10) / 10)}`, tot = s && [s.on[0] + s.off[0], s.on[1] + s.off[1], s.on[2] + s.off[2]];
  if (s && avec(s)) r.push(celSit('🧭', "Notre style de jeu", deux(s, oc), 'tv', "Mieux on le maîtrise, plus on s'en crée, et moins on en laisse.", { mot:`${m1(tot)} – ${virg(Math.round(tot[2] / tot[0] * 10) / 10)}` }));
  const pente = z => { const v = z[1] / z[0]; return v > .15 ? "l'entente monte" : v < -.15 ? "l'entente baisse" : "l'entente ne bouge pas"; };
  if (k && avec(k)) r.push(celSit('🤝', "La cohésion", deux(k, pente), 'tv', "Elle rapproche les trois lignes, et un vestiaire uni s'enflamme moins.", { mot: k.on[0] ? `${sur(k.on)}` : 'pas en place' }));
  if (J.length) r.push(celSit('🌱', "Les nouveaux", `${etListe(J.slice(0, 4))} ${J.length > 1 ? 'ont' : 'a'} progressé en travaillant avec toi.`, 'tv', null, { mot:`${J.length} progrès` }));
  SIT_COLLECT = garde;
  return r.join('');
}
/* ---------------- la semaine ---------------- */
/* TROIS FAMILLES DE CHOIX (21/12/2026) : préparer samedi, avancer un chantier,
   souffler. L'adversaire a sa fiche juste en dessous (sa manière de jouer, qui est
   ce qu'on prépare) ; la carte de la semaine dit ce que ton staff en pense, en une
   ligne, et ce que chaque choix coûte en jambes. */
function ecranCSemaine(){
  const adv = adversaire(S.journee), info = matchAnnexe(S.journee), merc = !!info, sit = cSituation();
  const vise = cViseMer(), p = cPrepSem(vise), st = STYLES_ADV[p.style], ch = cCh(), jeunes = cNouveauxChantier();
  /* UN CHOIX, CE QU'IL RAPPORTE, CE QU'IL COÛTE. Ce qui explique une règle est derrière le « ? ». */
  const pips = c => c >= 6 ? 3 : c >= 4 ? 2 : 1;
  const sam = cOnzeCompo(cCompoDe(merc).id, merc);
  const prep = st.rep.map((r, k) => tuileHTML({ nom:r.l, coin:cQuiConseille('prep' + k), ton:'neutre', bas:esc(r.s), onclick:`cChoisirSemaine('prep${k}')` })).join('');
  /* DEUX FAMILLES, DEUX FORMES (31/12/2026) : deux cartes pour un seul match, une liste avec
     sa barre pour ce qui se construit. La barre est pleine quand le chantier est en place. */
  const carteCh = c => {
    const l = ch[c.id] || 0, vide = c.id === 'jeune' && !jeunes.length, d = chantierDit(l, c.id);
    const nom = c.id === 'style' ? `Notre style : ${STYLES_ADV[cStrat().s].nom}` : c.id === 'jeune' && jeunes.length ? `Installer ${jeunes.length > 2 ? `${jeunes[0].nom} et ${jeunes.length - 1} autres` : etListe(jeunes.map(j => j.nom))}` : c.nom;
    const plein = vide ? 0 : clamp(Math.round(l / C_CH_PALIER * 100), 0, 100), qui = cQuiConseille('ch:' + c.id);
    return `<button class="chr${vide ? ' off' : ''}"${vide ? ' disabled' : ` onclick="cChoisirSemaine('ch:${c.id}')"`}>
      <b>${esc(nom)}${qui ? ` <em>${qui}</em>` : ''}</b><span class="b ${d.c === 'foot' ? '' : d.c}">${vide ? 'tout le monde est installé' : d.t}</span>${pipsHTML(pips(cCoutCh(c.id)))}
      <s class="${d.c === 'risk' ? 'moy' : ''}" style="width:${plein}%"></s></button>`;
  };
  /* ON NE MONTRE QUE CE QUI DEMANDE UNE SÉANCE (28/12/2026) : les deux chantiers en cours
     les plus avancés, ceux qui vont retomber, et ceux que ton staff conseille. */
  const nv = c => ch[c.id] || 0;
  const enCours = CTRAVAUX.filter(c => nv(c) >= 8 && nv(c) < C_CH_PALIER).sort((a, b) => nv(b) - nv(a)).slice(0, 2);
  const neuf = !CTRAVAUX.some(c => nv(c) >= 8);
  const montres = CTRAVAUX.filter(c => neuf || cQuiConseille('ch:' + c.id) || enCours.includes(c) || nv(c) >= C_CH_PALIER && semainesAuDessus(nv(c), c.id) <= 3);
  const plies = CTRAVAUX.filter(c => !montres.includes(c)), tiennent = plies.filter(c => nv(c) >= C_CH_PALIER).length;
  const mots = cStaffMotsHTML(sam.onze);
  return `${afficheHTML({ feu:!!feuAffiche(adv), rdv:rdvs(adv), cases:cCases(adv, vise), pied: feuAffiche(adv) ? esc(feuAffiche(adv).pied) : '' })}
    ${S.tribune ? `<div class="lack"><b>Tu es suspendu de banc.</b> Depuis la tribune, tes choix passeront moins bien.</div>` : ''}
    ${gensMotHTML()}
    ${pucesHTML([...pucesCoupes(), fyPuce(), rgPuceSem(), ...sit.puces.filter(x => x && !/salaires|points retirés/.test(x.nom || '')), mots && { ico:'🗣️', et:'avis', nom:'Ton staff', html:mots }])}
    ${cCompoHTML(merc)}
    ${teteHTML('🎯', merc ? 'Préparer un match' : 'Préparer samedi', merc ? 'un seul des deux' : 'ce match seulement', pipsHTML(3))}
    ${merc ? segHTML([true, false].map(k => ({ on:vise === k, onclick:`cViserMatch(${k})`, t:k ? 'Mercredi' : 'Samedi' }))) : ''}
    <div class="tuiles prep">${prep}</div>
    ${teteHTML('🔧', 'Avancer un chantier', 'pour tous les matchs suivants')}
    <div class="chl">${montres.map(carteCh).join('')}
      ${plies.length ? `<details class="fold"><summary>${plies.length} autre${plies.length > 1 ? 's' : ''} chantier${plies.length > 1 ? 's' : ''}${tiennent ? ` <i>${tiennent} en place</i>` : ''}</summary>${plies.map(carteCh).join('')}</details>` : ''}</div>
    <div class="tuiles">${tuileHTML({ large:true, ico:'🧊', nom:'Récupérer', bas:'les jambes reviennent', coin:cQuiConseille('repos'), onclick:"cChoisirSemaine('repos')" })}</div>
    ${barreHTML([voletMer(a => cConnaitreAdvHTML(a.nom)), voletAdv(adv, () => cConnaitreAdvHTML(adv.nom)), voletEff(), voletSit(sit.complet)])}`;
}
/* Ce qu'une pastille de chantier dit : où il en est, et la seule chose utile à savoir
   pour décider — combien de séances avant qu'il paie, ou combien de temps il tient seul. */
function chantierDit(l, id){
  if (l < C_CH_PALIER){ const n = seancesPourPalier(l, id); return { c: l < 8 ? 'neutre' : 'foot', t:`🔧 encore ${n} séance${n > 1 ? 's' : ''}` }; }
  const n = semainesAuDessus(l, id);
  return n >= JOURNEES - S.journee ? { c:'foot', t:"✅ tient jusqu'en juin" }
    : n === 1 ? { c:'risk', t:"🔁 retombe après samedi" }
    : n === 2 ? { c:'risk', t:"🔁 tient 2 semaines" } : { c:'foot', t:`✅ tient ${n} semaines` };
}
/* Trois pastilles, comme celles du joueur·euse : nos jambes, le rapport de force, leur jeu. */
function cCases(adv, merc){
  const v = S.grp.fr, f = merc ? { ...advMer(matchAnnexe(S.journee)), dom: matchAnnexe(S.journee).dom } : adv;
  const eux = jeuAdverse(f, merc), d = duelStyles(notreJeu().s, eux.s);
  return [{ nom:'Jambes', v: jaugeHTML(v, v > 58 ? 'ok' : v > 40 ? 'moy' : 'mal') },
    { nom: merc ? 'Mercredi' : 'Sur le papier', v: balanceHTML(cEcartFavori(f, merc)) },
    { nom:'Leur jeu', v:`<b>${esc(maj1(STYLES_ADV[eux.s].nom))}${d > 0 ? ' 👍' : d < 0 ? ' 👎' : ''}</b>` }];
}
/* CE QU'ON SAIT D'EUX (le propriétaire, 21/12/2026 : « certains clubs ont leur ADN…
   Mais l'entraîneur, il va venir apporter sa touche »). La fiche dit leur jeu de
   toujours, ce que leur entraîneur y ajoute, et ce que tes préparations contre eux ont
   donné — en marquant celles d'avant son arrivée, qui ne valent plus grand-chose. */
function cConnaitreAdvHTML(nom){
  const r = cStyleClub(nom), A = STYLES_ADV[r.adn], T = STYLES_ADV[r.touche];
  const n = S.annee - r.depuis;
  const depuis = n <= 0 ? "arrivé cet été" : `là depuis ${n} saison${n > 1 ? 's' : ''}`;
  const mem = ((S.memAdv || {})[nom] || []).slice().reverse();
  const lignes = mem.map(x => {
    const st = STYLES_ADV[x.style], rep = st && st.rep[x.k];
    if (!rep) return '';
    const autre = x.coach !== r.coach ? ` <i>(du temps de ${esc(x.coach || 'son prédécesseur')})</i>` : '';
    return `<div>${x.bon ? '✅' : '❌'} ${esc(String(x.an))} · contre ${esc(st.nom)} : ${esc(rep.l.toLowerCase())}${autre}</div>`;
  }).filter(Boolean).join('');
  return `<h3>Leur jeu</h3>
  <p class="sub" style="margin:-2px 0 6px">${A.ico} <b>Leur ADN : ${esc(A.nom)}.</b> ${T.ico} Leur entraîneur, ${esc(r.coach)} (${depuis}), y ajoute ${esc(T.nom)}.${r.ex ? ' <b>C\'était ton adjoint : il connaît tes plans, le préparer rapporte moins. Mais ton analyste connaît les siens.</b>' : ''}</p>
  ${lignes ? `<div class="sub memAdv" style="margin:0 0 10px">${lignes}</div>`
    : `<p class="sub" style="margin:0 0 10px">Tu ne les as encore jamais préparés.</p>`}`;
}
/* LA COMPOSITION (27/12/2026) : une idée, et les noms que ça change. Elle reste jusqu'à
   ce qu'on la change, donc elle n'ajoute aucun clic ; ce qui la remet
   en question, c'est la ligne des titulaires qui enchaînent. */
/* Une parole donnée se tient ici, chaque semaine, et l'écran nomme celui qui la paie. */
function cParolesHTML(sam){
  return cParoles().map((p, i) => {
    const j = cJoueur(p.nom), reste = p.sur - p.m, manque = p.but - p.faits, c = (sam.paroles || []).find(x => x.nom === p.nom);
    const dedans = sam.onze.some(x => x.nom === p.nom);
    const etat = !dispoDe(j) ? "Il ne peut pas jouer : le match ne comptera pas."
      : p.pause ? (reste - 1 < manque ? "Sans lui samedi, ta parole est trahie." : `Pas samedi. Il en faudra ${manque} sur les ${reste - 1} suivants.`)
      : c ? `Il prend la place ${cDe(c.contre)}, ${cMotEcart(cEcartJoueurs(c.contre, p.nom))}.` : dedans ? "Il est dans ton onze." : "Il n'a pas de place à prendre à son poste.";
    return `<div style="margin-top:8px">🤝 <b>${esc(p.nom)} : ${p.faits} sur ${p.but}</b>, encore ${reste} match${reste > 1 ? 's' : ''} pour tenir parole. ${esc(etat)}
      ${dispoDe(j) ? `<div class="tris" style="margin:4px 0 0"><button class="tri${p.pause ? '' : ' on'}" onclick="cParoleSamedi(${i}, true)">Il joue samedi</button><button class="tri${p.pause ? ' on' : ''}" onclick="cParoleSamedi(${i}, false)">Pas samedi</button></div>` : ''}</div>`;
  }).join('');
}
const COURT_COMPO = { mieux:'Plus fort', forme:'En forme', attente:'Tourner' };
function cCompoSegHTML(mer){
  const c = cCompoDe(mer), conseil = (cConseil() || {}).onze;
  return segHTML(CCOMPOS.map(x => ({ on:x.id === c.id, onclick:`cChoisirCompo('${x.id}', ${!!mer})`, t:`${COURT_COMPO[x.id] || esc(x.nom)}${x.id === conseil ? ' 🧢' : ''}` })));
}
function cCompoHTML(mer){
  const c = cCompoDe(mer);
  const noms = l => etListe(l.map(x => x.nom)), sam = cOnzeCompo(c.id, !!mer), cuits = cCuits(sam.onze);
  const attend = S.equipe.filter(j => j.poste !== 'G' && dispoDe(j) && cAttend(j) >= C_ATT_MIN && !sam.onze.some(x => x.nom === j.nom)).sort((x, y) => cAttend(y) - cAttend(x));
  const rien = sam.inn.length ? '' : c.id === 'attente' ? "Tout le monde a encore des jambes." : c.id === 'forme' ? "Les plus en forme sont déjà les plus forts." : '';
  const l = [sam.inn.length ? `🔄 ${esc(noms(sam.inn))} pour ${esc(noms(sam.out))}` : rien,
    sam.onze.length < 11 ? "Il te manque un homme : un autre dépannera." : '',
    [attend.length ? `⏳ ${attend.slice(0, 3).map(j => `${esc(j.nom)} (${cAttend(j)})`).join(', ')}${attend.length > 3 ? `, +${attend.length - 3}` : ''}` : '',
      cuits.length ? `🪫 ${esc(cuits.slice(0, 3).map(x => x.nom).join(', '))}${cuits.length > 3 ? `, +${cuits.length - 3}` : ''}${c.id === 'attente' ? ' : personne de plus frais à ce poste' : ''}` : ''].filter(Boolean).join(' · ')].filter(Boolean);
  return `${cCompoSegHTML(mer)}
  <div class="lignes">${l.map(x => `<div>${x}</div>`).join('')}${mer ? '' : cParolesHTML(sam)}</div>`;
}
/* ---------------- comment on joue ---------------- */
/* Quatre fois par saison. Ce qui fait hésiter est écrit sur chaque carte : ce que le
   calendrier en dit, où on en est, qui dans le groupe est fait pour ça, et ce que ça coûte. */
function ecranCStrat(){
  const st = cStrat(), l = cProchains(), onzeDe = cBase().onze.filter(x => x.poste !== 'G'), sit = cSituation(), fo = cFourchettes(), de = x => x[0] === x[1] ? `${x[0]}` : `${x[0]} à ${x[1]}`;
  const dur = l.slice().sort((a, b) => b.force - a.force)[0];
  const carte = id => {
    const x = STYLES_ADV[id], b = fo[id], v = cNivStyle(id), n = onzeDe.filter(j => vaDansStyle(j.nom, id)).length, ici = id === st.s;
    return optHTML(x.ico, maj1(x.nom) + (ici ? ', le nôtre' : ''), `🎥 Marche contre ${de(b.bat)} équipe${b.bat[1] > 1 ? 's' : ''} sur ${l.length}, souffre contre ${de(b.perd)}.`,
      [{ c: v >= C_CH_PALIER ? 'foot' : ici ? 'neutre' : 'risk', t: v >= C_CH_PALIER ? "✅ maîtrisé" : v >= 42 ? "🔧 à moitié" : "🔧 à construire" },
        { c: n >= 5 ? 'foot' : n <= 2 ? 'risk' : 'neutre', t:`🧩 ${n} titulaire${n > 1 ? 's' : ''}` },
        { c:'risk', t: STYLE_PRIX[id].t }], `cChoisirStrat('${id}')`);
  };
  return `<h2>${S.journee === 0 ? "Ton style de jeu" : "Ton style de jeu : on continue ?"}</h2>
    <p class="sub">Pour ${l.length} matchs. Le plus gros : ${esc(dur.nom)}, ${esc(STYLES_ADV[styleDe(cStyleClub(dur.nom).adn)].nom)}.</p>
    ${pucesHTML(sit.puces)}
    ${[st.s, ...STYLES_JEU.filter(x => x !== st.s)].map(carte).join('')}
    ${barreHTML([voletEff(), voletClas(), voletSit(sit.complet)])}`;
}
/* ---------------- entre les deux matchs de la semaine ---------------- */
/* LA MÊME PAGE QUE LA SEMAINE, SANS LES CHANTIERS (le propriétaire, 01/01/2027 : « je pense que
   c'est mieux de remettre la page de la semaine, mais sans les chantiers, parce que j'ai pas
   accès à mon effectif et tout »). Le travail de la semaine est déjà fait : on le rappelle en
   une ligne, on compose, et tout ce qu'on consulte le lundi est au même endroit. */
function ecranCSamedi(){
  const adv = adversaire(S.journee), f = feuAffiche(adv), sit = cSituation(), p = S.prep && !S.prep.mer ? STYLES_ADV[S.prep.style] : null;
  const absents = groupe().filter(x => !x.dispo).map(x => x.nom), mots = cStaffMotsHTML(cOnzeCompo(cCompoDe().id, false).onze);
  return `${afficheHTML({ feu:!!f, rdv:[rdvSamedi(adv)], cases:cCases(adv, false), pied: f ? esc(f.pied) : '' })}
    ${pucesHTML([...pucesCoupes(), absents.length && { ico:'🩹', et:absents.length, nom:'Absents', t:etListe(absents) + '.' }, ...sit.puces.filter(x => x && x.nom !== 'Le groupe').slice(0, 3),
      mots && { ico:'🗣️', et:'avis', nom:'Ton staff', html:mots }])}
    ${cCompoHTML(false)}
    ${teteHTML('🎯', p ? 'Samedi est préparé' : 'Ta semaine est faite', p ? minuscule(p.rep[S.prep.k].l) : minuscule((S.seance || {}).nom || ''))}
    ${barreHTML([voletAdv(adv, () => cConnaitreAdvHTML(adv.nom)), voletEff(), voletSit(sit.complet)])}
    <div class="btn-row"><button class="btn" onclick="cPartirSamedi()">En route pour samedi</button></div>`;
}

/* ---------------- un arrêt ---------------- */
function ecranCArret(){
  const a = S.arret;
  return `<div class="card">
    <div class="big-ico">${voixDe(a)}</div>
    <h2>${esc(a.titre)}</h2>
    ${causerHTML(a.texte)}
    ${a.ici ? noteHTML(a.ici) : ''}
    ${a.options.map((o, i) => optHTML('▸', o.l, null, o.dits, `cChoisirArret(${i})`)).join('')}
  </div>${barreHTML([voletAdv(adversaire(S.journee), () => cConnaitreAdvHTML(adversaire(S.journee).nom)), voletEff(), voletClas()])}`;
}

/* ---------------- une décision en cours de match ---------------- */
/* L'ÉCRAN DE MI-TEMPS ÉTAIT MORT EN 1.0 (cartographie du 26/09 : « `coachKickoff()`
   n'est plus appelé qu'en mode automatique, il n'existe aucune fonction de rendu et
   la table de dispatch ne le connaît pas — les quatre `HALFTIME_CHOICES` sont
   injouables »). Il revient, et il n'est plus seul. */
function ecranCMoment(){
  const m = S.match, f = m.moments[S.momentIdx], face = cDireFace(m, f);
  return `${minuteHTML(m, f.min, f.cx.nous, f.cx.eux)}
    <div class="big-ico">${f.ico}</div>
    <h2>${esc(f.titre)}</h2>
    ${causerHTML(f.texte)}
    ${face ? noteHTML('🔎 ' + face) : ''}
    ${f.opts.map((o, i) => optHTML(o.plus != null ? '✨' : '▸', o.l, null, o.dits, `cChoisirMoment(${i})`)).join('')}`;
}

/* ---------------- une consigne : la mi-temps, les changements ---------------- */
function ecranCConsigne(){
  const m = S.match, co = (m.consignes || []).find(c => !c.fait);
  if (!co) return ecranCMoment();
  // une partie arrêtée sur l'écran d'avant n'a pas les mêmes options : on les refait
  if (!(co.opts || []).length || co.opts.some(id => !cOptConsigne(co, id))){ cPreparerConsigne(m, co); if (!co.opts.length) co.opts = ['rien']; }
  const def = CCONSIGNES[co.k], sc = cScoreA(m, co.min), avis = cAvisMatch(m, co);
  return `${minuteHTML(m, co.min, sc.n, sc.e, co.min === 45 ? 'Mi-temps' : null)}
    <div class="card"><div class="big-ico">${def.ico}</div>
    <h2>${esc(def.titre)}</h2>
    ${causerHTML(def.texte(co, m))}
    ${(co.opts || []).map(id => { const o = cOptConsigne(co, id); if (!o) return '';
      return optHTML(o.ico, o.l + (avis === id ? ' 🧢' : ''), cSousConsigne(co, id), o.dits, `cChoisirConsigne('${id}')`); }).join('')}
  </div>`;
}

/* ---------------- le résultat ---------------- */
/* LE MERCREDI VU DU BANC (le propriétaire, 05/10/2026 : « j'ai les mêmes infos que
   quand je suis joueur, en mode entraîneur, pour les coupes et l'Europe »). L'écran de
   résultat du coach appelait `annexeHTML()`, **la fonction du joueur·euse** : mesuré sur
   2 500 écrans de coach, c'était la seule fuite de cette voix-là — mais elle sortait à
   **chaque** match de mercredi, et toujours par la même phrase, « Tu n'étais pas du
   voyage », absurde pour un entraîneur qui y était forcément.
   Ce qu'un coach lit d'un mercredi, ce n'est pas son temps de jeu : c'est **ce que ça
   coûte à samedi** — la rotation qu'il a faite et les jambes qu'il lui reste. */
/* LES BANDES SONT POSÉES LÀ OÙ LES VALEURS PASSENT VRAIMENT, et c'est une mesure.
   Première version écrite à l'estime : `cadres` > 9 / 6 / 3, alors que le onze de
   mercredi compte **5 à 10 cadres** (médiane 8, mesuré sur 371 mercredis) — deux des
   quatre phrases ne seraient jamais sorties, et une bande qui ne sort jamais est de
   la décoration. Même chose pour la fraîcheur : elle va de 0 à 93 avec une médiane à
   36, pas de 30 à 100. */
function cMotMercredi(fr){
  return fr > 78 ? "Le groupe rentre sans trop de dégâts."
    : fr > 58 ? "Ça laisse des jambes, mais samedi reste jouable."
    : fr > 38 ? "Ils reviennent émoussés : samedi partira de plus loin."
    : fr > 18 ? "Ce déplacement se paie. Samedi se jouera sur les nerfs."
    : "Ils rentrent vidés. Samedi, il ne restera rien.";
}
function cAnnexeHTML(a){
  if (!a) return '';
  const ton = a.res === 'V' ? 'gagne' : a.res === 'D' ? 'perdu' : '';
  const ico = a.comp === 'coupe' ? '🏅' : '⭐';
  /* Une sauvegarde d'avant ce lot n'a ni `fr` ni `cadres` : on retombe sur les jambes
     du moment et on se tait sur la rotation, plutôt que d'inventer un chiffre. */
  const fr = a.fr == null ? S.grp.fr : a.fr;
  const rot = a.cadres == null ? ''
    : a.cadres >= 9 ? `Tu as sorti le grand jeu : ${a.cadres} de tes onze les plus forts sur le terrain. `
    : a.cadres >= 8 ? `Tu as aligné ${a.cadres} de tes cadres. `
    : a.cadres >= 7 ? `Tu as laissé souffler deux ou trois cadres : ${a.cadres} sur le terrain. `
    : `Tu as fait tourner : ${a.cadres} cadres seulement. `;
  /* Joué : le score est en tête de l'écran, donc pas de cadre ni de titre en double
     (le propriétaire, 24/12/2026). On garde le texte. */
  if (a.joue) return `${suiteAnnexeHTML(a)}${esc(rot)}${esc(cMotMercredi(fr))}`;
  return `<h3>Mercredi — ${COMP_NOM[a.comp]}</h3>
    <div class="bloc ${ton}"><span class="i">${ico}</span><div>
      <h4>${enTeteAnnexe(a)}</h4>
      <p class="narr" style="margin:0">${suiteAnnexeHTML(a)}${esc(rot)}${esc(cMotMercredi(fr))}</p></div></div>`;
}
function ecranCResultat(){
  const m = S.dernier, fin = S.journee + 1 >= JOURNEES, mer = !!m.mer;
  const f = !mer && feuResultat(m);
  const mot = `${motScore(m)}${m.tab ? ', tirs au but' : m.prolong ? ', prolongation' : ''}`;
  return `${scoreHTML(m, { feu:!!f, quand: mer ? `${COMP_NOM[m.mer.c]}, ${esc(nomTour(m.mer.c, m.mer.t))}` : f ? esc(f) : '', droite: mot,
      pied: mer ? cAnnexeHTML(m.slim ? { ...m.slim, joue: true } : null) : '' })}
    ${mer ? tableauSoirHTML(m) : cAnnexeHTML(m.annexe)}
    ${cTravailSoirHTML(m)}
    ${axeHTML(m)}
    ${notesCourtesHTML(m)}
    ${filmEtNotesHTML(m)}
    ${mer ? '' : pucesHTML([m.arret && !m.arret.feu && { ico:'💬', mot:'ton choix', nom:m.arret.titre, t:`« ${m.arret.choix} ».${m.arret.suite ? ` ${m.arret.suite}` : ''}` }, occPuce(m), ...pucesMvt(m.mvt, CLIEN_ICO)])}
    <div class="card"><div class="btn-row" style="margin-top:2px">${mer ? `<button class="btn" onclick="cFinirMercredi()">Composer pour samedi</button>`
      : `<button class="btn" onclick="cApresMatch()">${fin ? "Le bilan de la saison" : "La semaine suivante"}</button>`}</div></div>`;
}

/* ---------------- le bilan : le temps où l'on souffle ---------------- */
/* « La fin de saison est un écran-bilan — réussites, échecs, qui veut partir, qui
   veut rester, le club, le président, les supporters — pas une liste de plus »
   (le propriétaire, 21/09/2026). C'était la meilleure page de la 1.0. */
function ecranCBilan(){
  const b = S.bilan, v = b.vestiaire, f = b.fin, partent = (S.equipe || []).filter(j => j.partJuin);
  const cp = S.coupe.gagnee ? '🏆 gagnée' : (S.coupe.hist || []).length ? TOURS_COUPE[S.coupe.hist[S.coupe.hist.length - 1].t] : '—';
  const eu = finEuro();
  const joueur = x => `${x.nom}, ${x.age ? `${x.age} ans, ` : ''}${x.nb} match${x.nb > 1 ? 's' : ''}${x.moy == null ? '' : `, ${virg(x.moy)} de moyenne`}.`;
  const cas = (k, x) => `<div><span class="k">${k}</span><b>${esc(maj1(x))}</b></div>`;
  return `<div class="aff${b.pos === 1 ? ' feu' : ''}"><div class="l" style="align-items:center"><span class="gr" style="color:var(--cream)">${cOrd(b.pos)} de ${esc(nomDivision(b.division))}</span>
      <span class="d ${b.atteint ? 'up' : 'dn'}">${b.atteint ? '✅' : '❌'} objectif ${cOrd(b.objectif)}</span></div>
      <div class="cases">${cas('Bilan', `${b.v} V, ${b.n} N, ${b.dd} D`)}${cas('Buts', `${b.bp} – ${b.bc}`)}${cas(eu ? 'Coupe · Europe' : 'Coupe', eu ? `${cp} · ${eu}` : cp)}</div>
      ${b.descente || b.montee || b.plus ? `<div class="pied"><b>${b.descente ? 'Vous descendez.' : b.montee ? 'Vous montez.' : ''}</b> ${b.plus ? `Il voulait aussi ${b.plus.quoi === 'coupe' ? 'la coupe' : "l'Europe"} : ${b.plus.ok ? 'elle est dans l\'armoire.' : 'elle n\'est pas venue.'}` : ''}</div>` : ''}</div>
    ${recordsBilanHTML()}
    ${pucesHTML([{ ico:'🏛️', et: b.atteint ? '<i class="up">▲</i>' : '<i class="dn">▼</i>', nom:'Le président', t:`${b.phrase} ${cDire('president')}` },
      b.ambition && { ico:'🎯', et: b.ambition.ok === true ? '✅' : b.ambition.ok === false ? '❌' : '➖', nom:'Ce que tu étais venu chercher', t:b.ambition.t },
      f && f.lignes && { ico:'💼', et: f.budF >= 1.02 ? '<i class="up">▲</i>' : f.budF <= .98 ? '<i class="dn">▼</i>' : '', nom:"L'argent de l'an prochain", html:cFinancesBilanHTML(f) },
      rgPuce(), b.grand && { ico:'⭐', mot:'le grand soir', nom:'Le grand soir', t:b.grand }, b.oubli && { ico:'🌧️', mot:'le pire soir', nom:"Le soir qu'on oublie", t:b.oubli },
      v.grandi && { ico:'🌱', mot:'grandi', nom:'Il a grandi', t:joueur(v.grandi) }, v.reste && { ico:'⚓', mot:'pilier', nom:'Celui sur qui tu as construit', t:joueur(v.reste) },
      v.part && { ico:'🚪', mot:'départ', nom:'Celui qui veut partir', t:joueur(v.part) },
      fyBilan(), partent.length && { ico:'👋', et:partent.length, nom:"Ils s'en vont en juin", t:etListe(partent.map(j => `${j.nom} (${cReste(j) <= 1 ? 'libre' : j.prixJuin ? 'vendu' : 'à moitié prix'})`)) + '.' },
      { ico:'🏡', mot:'chez toi', nom:'En dehors du terrain', t:`${((S.vie || {}).chantiers || []).map(x => x.nom + (x.coule ? ' (a coulé)' : '')).join(', ')}${((S.vie || {}).chantiers || []).length ? '. ' : ''}${direProches()}` }])}
    ${(t => t ? `<details class="fold"><summary>Ce que ton travail a donné</summary>${secSit("Cette saison", t)}</details>` : '')(cTravailCases())}
    <details class="fold"><summary>Ton métier</summary>${cMetierHTML()}</details>
    ${parcoursHTML()}${livreHTML()}
    ${barreHTML([voletEff(), voletClas()])}
    <div class="card"><div class="btn-row" style="margin-top:2px"><button class="btn" onclick="cOuvrirEte()">L'été →</button></div></div>`;
}
/* CE QUE LA SAISON RAPPORTE AU CLUB (le propriétaire, 22/12/2026) : chaque objectif,
   tenu ou non, et ce que ça fait à la masse salariale et au budget de l'été prochain.
   Sans cet écran, la règle existerait sans qu'on la voie. */
function cFinancesBilanHTML(f){
  if (!f || !f.lignes) return '';
  const nom = { championnat:'Championnat', coupe:'Coupe', Europe:'Europe' };
  return `${f.lignes.map(x => `<div>${x.d >= 0 ? '✅' : '❌'} <b>${esc(nom[x.quoi] || x.quoi)} : ${esc(x.fait)}</b> <span class="sub">objectif ${esc(x.obj)}</span></div>`).join('')}
    <div style="margin-top:5px">${esc(maj1(cMotFinances(f.capR, f.capAvant, f.budF)))} l'été prochain.${f.staffF && f.staffAvant ? ` ${esc(cMotStaffF(f.staffF / f.staffAvant - 1))}` : ''}</div>`;
}
function cMotStaffF(d){
  const p = Math.round(Math.abs(d) * 100);
  return p < 3 ? "L'enveloppe du staff ne bouge pas."
    : d > 0 ? `L'enveloppe du staff grandit de ${p} %.` : `L'enveloppe du staff se resserre de ${p} %.`;
}
/* ---------------- la porte ---------------- */
/* C'EST LE « NE PAS JOUER » DE L'ENTRAÎNEUR·EUSE, et donc la vraie tension du mode.
   Le propriétaire avait fait fermer l'impasse côté joueur·euse le 27/09 (« je sais
   pas trop quoi faire pour entrer dedans ») : ici l'impasse doit **exister** — mais
   elle a une sortie, et c'est le marché des entraîneurs. */
function ecranCVire(){
  return `<div class="card">
    <div class="step">${S.annee}-${S.annee + 1} · ${S.vire.journee}ᵉ journée</div>
    <div class="big-ico">🚪</div>
    <h2>On te remercie</h2>
    <p class="narr">${esc(S.club.nom)} ${S.vire.place}ᵉ, et un communiqué de huit lignes. Tu rends les clés du centre
      un mardi matin, et personne ne descend du bureau.</p>
    <div class="bloc perdu"><span class="i">🏛️</span><div><h4>Le président</h4>
      <p class="narr" style="margin:0">« On a fait ce qu'il fallait faire. Je ne dirai rien de plus. »</p></div></div>
    ${arVireHTML()}
    <p class="narr">${S.liens.presse > 56
      ? `La presse n'a pas chargé. C'est ce qui fera qu'un téléphone sonnera — peut-être avant l'été : d'autres clubs vont craquer en route.`
      : `Personne n'a pris ta défense. D'autres présidents vont virer leur entraîneur d'ici mai ; il faudra qu'on pense à toi.`}</p>
    <p class="narr">💰 ${S.vire.indemnite
      ? `Le club te paie jusqu'en juin, et te doit ${sous(S.vire.indemnite)} pour ${S.vire.restait} saison${S.vire.restait > 1 ? 's' : ''} de contrat qui restai${S.vire.restait > 1 ? 'ent' : 't'}. C'est sur ton compte.`
      : `Ton contrat finissait en juin : le club te paie jusque-là, rien de plus.`}</p>
    <div class="btn-row"><button class="btn ghost" onclick="ouvrirJournal()">📓 Le journal</button>
      <button class="btn" onclick="cApresVirage()">La suite →</button></div>
  </div>${parcoursHTML()}`;
}

/* ---------------- les offres ---------------- */
function ecranCOffres(){
  cAssurerActuelle();
  const o = cOffreCourante();
  if (!o) return S.libre ? `<div class="card">
    <div class="step">L'été</div><div class="big-ico">📵</div>
    <h2>Le téléphone ne sonne pas</h2>
    ${negoDitHTML()}${agentEchecHTML()}
    <p class="narr">Tu as regardé la préparation des autres à la télévision.</p>
    <div class="btn-row"><button class="btn" onclick="cFinCarriere('personne n\'a rappelé')">Voir ce qu'il restera</button></div>
  </div>${parcoursHTML(true)}${liensJournal()}` : `<div class="card">
    <div class="step">L'été</div><div class="big-ico">📵</div>
    <h2>Plus d'autre proposition</h2>
    ${negoDitHTML()}${agentEchecHTML()}
    <p class="narr">Il te reste ton banc. Tu repars pour une saison à ${esc(S.club.nom)}.</p>
    <div class="btn-row"><button class="btn" onclick="cResterAuClub()">Rester à ${esc(S.club.nom)}</button></div>
  </div>${parcoursHTML(true)}${liensJournal()}`;
  const reste = (S.offres || []).length - (S.offreIdx || 0) - 1;
  /* SOUS CONTRAT, TOUTES LES OFFRES SE VOIENT (le propriétaire, 21/12/2026 : « j'ai
     qu'une seule offre de club à l'intersaison »). L'écran montrait la première avec
     « Rester » ou « Signer », et rester fermait la fenêtre : les autres clubs (2,9 par
     été en moyenne, mesuré) n'étaient jamais vus. On peut maintenant passer de l'une
     à l'autre. Libre, la règle reste celle du joueur·euse : refuser fait disparaître. */
  const toutes = S.offres || [];
  const onglets = !S.libre && toutes.length > 1 ? `<div class="tris">${toutes.map((x, i) =>
    `<button class="tri${i === (S.offreIdx || 0) ? ' on' : ''}" onclick="cVoirOffre(${i})">${x.actuel ? '✍️ Ton club' : `${x.pays ? (PAYS[x.pays] || {}).dr + ' ' : ''}${esc(x.nom)}`}</button>`).join('')}</div>` : '';
  const actuel = toutes.find(x => x.actuel);
  const autres = toutes.filter(x => !x.actuel).length;
  const etape = S.libre ? 'une proposition'
    : !autres ? "personne d'autre n'a appelé"
    : `${autres} club${autres > 1 ? 's' : ''} t'${autres > 1 ? 'ont' : 'a'} appelé`;
  if (o.actuel){
    const prec = ((S.carriere && S.carriere.annees) || []).slice(-1)[0];
    const r = S.salaire ? o.salaire / S.salaire : 1;
    return `<div class="card">
    <div class="step">${maj1(etape)}</div>
    ${onglets}
    <div class="big-ico">✍️</div>
    <h2>Ton club · ${esc(o.nom)}</h2>
    ${negoDitHTML()}${agentEchecHTML()}
    ${cibleHTML(o)}${arOffreHTML(o)}
    <p class="narr">${o.mode === 'agent' ? `${esc(o.nom)} te propose de prolonger : ${o.ans} ans${o.cible === 'rester' ? ', mieux payé' : ", au même salaire, avec ce que ton agent a obtenu"}.`
      : o.mode === 'cours' ? `Tu es sous contrat : encore ${o.ans} saisons ici, au même salaire. Tu peux tenter de le renégocier.`
      : o.mode === 'fin' ? `Il te reste une saison de contrat, et le président ne propose pas de prolonger. Si tu restes, c'est ta dernière année ici — l'été prochain, tu seras libre.`
      : o.mode === 'prolonge' ? `Il te reste une saison de contrat : ${esc(o.nom)} te propose de prolonger. Le montant suit ce que le président pense de toi.`
      : `Ton contrat arrive à son terme, et ${esc(o.nom)} te propose d'en signer un nouveau. Le montant suit ce que le président pense de toi.`}</p>
    ${cOffreQuat(o, null, prec)}
    ${o.mode === 'fin' ? '' : negoHTML(o)}
    <p class="sub">${autres ? "Les autres clubs sont dans les onglets : signer ici, c'est les laisser." : "Si tu restes, c'est à ce prix-là."}</p>
    <div class="btn-row"><button class="btn" onclick="cSignerOffre()">Rester à ${esc(o.nom)}</button></div>
    ${raccrocherHTML('cRaccrocher')}
  </div>${parcoursHTML(true)}${liensJournal()}`;
  }
  return `<div class="card">
    <div class="step">${S.libre ? 'Une proposition' : maj1(etape)}</div>
    ${onglets}
    <div class="big-ico">📞</div>
    <h2>${o.pays ? (PAYS[o.pays] || {}).dr + ' ' : ''}${esc(o.nom)}</h2>
    ${negoDitHTML()}${agentEchecHTML()}
    ${cibleHTML(o)}${passeHTML(o)}${arOffreHTML(o)}
    ${o.promesse || o.pays ? `<div class="dit">${o.promesse ? `<div>${esc(cPromesse(o.promesse).ico)} <b>${esc(cPromesse(o.promesse).t)}.</b> ${esc(maj1(cPromesse(o.promesse).sub))}.</div>` : ''}
      ${o.pays ? `<div>🧳 <b>Un autre pays.</b> Tout est à refaire, et les tiens restent ici.</div>` : ''}</div>` : ''}
    ${cOffreQuat(o, actuel)}
    ${negoHTML(o)}
    <p class="sub">${S.libre ? `Tu es libre${S.contratFini ? ` : ton contrat à ${esc(S.club.nom)} est arrivé à son terme et le président ne l'a pas renouvelé` : ''}. ${reste > 0 ? `Il reste quelque chose derrière, tu ne sais pas quoi.` : `C'est peut-être la dernière.`}`
      : `Tu as encore un banc : pour y rester, c'est l'onglet « Ton club ».`}</p>
    <div class="btn-row">
      ${S.libre ? `<button class="btn ghost" onclick="cPasserOffre()">Refuser</button>` : ''}
      <button class="btn" onclick="cSignerOffre()">Signer à ${esc(o.nom)}</button></div>
    ${raccrocherHTML('cRaccrocher')}
  </div>${parcoursHTML(true)}${liensJournal()}`;
}
/* Tout ce qu'un club te demandera, pas seulement le championnat (le propriétaire,
   22/12/2026 : « dans les offres des autres clubs, qu'on ait les objectifs »). */
/* « 1er », jamais « 1ᵉ ». */
const cOrd = n => n === 1 ? '1er' : n + 'ᵉ';
function cObjectifsOffreTexte(o){
  const p = [`${cOrd(o.objectif)} en championnat`];
  if (o.objCoupe != null) p.push(`au moins ${C_MOT_COUPE[o.objCoupe]} de la coupe`);
  if (o.objEuro != null) p.push(`${motObjEuro(o.objEuro, true)} en Europe`);
  else if (o.objCoupe != null) p.push(`pas d'Europe cette saison`);
  return p.join(', ') + '.';
}

/* ---------------- un appel en cours de saison ---------------- */
function ecranCAppel(){
  const a = S.appel;
  if (!a) return `<div class="card"><h2>L'appel est passé</h2>
    <div class="btn-row"><button class="btn" onclick="S.ecran='csemaine';rendre()">Revenir à la semaine</button></div></div>`;
  const reste = JOURNEES - a.journee;
  const titre = a.libre ? `Un club t'appelle` : `On veut te débaucher`;
  return `<div class="card">
    <div class="step">${a.journee}ᵉ journée, il en reste ${reste}</div>
    <div class="big-ico">📞</div>
    <h2>${esc(titre)}</h2>
    <p class="narr">${esc(a.nom)} vient de se séparer de son entraîneur. ${a.libre
      ? `Le président a ton numéro depuis lundi.`
      : `Le président a appelé ton agent, pas ton club. Partir maintenant, c'est laisser ${esc(S.club.nom)} en pleine saison.`}</p>
    ${quatHTML([{ k:'Où ils en sont', v:`${cOrd(a.place)}`, s: a.rang ? `${cOrd(a.rang)} effectif du championnat` : 'ils valent bien mieux' }, { k:'Salaire', v:`${esc(sous(a.salaire))}/an`, s:`cette fin de saison, et ${a.ans} an${a.ans > 1 ? 's' : ''} de plus` },
      { k:'On te demande', v:`Finir ${cOrd(a.objectif)}` }, { k:'La coupe', v: a.coupe ? maj1(esc(C_MOT_COUPE[a.coupe.obj])) : 'Déjà sortis', s: a.coupe ? 'au moins' : '' }])}
    ${arOffreHTML(a)}
    <p class="sub">${a.libre ? `Si tu dis non, tu attends l'été — ou un autre appel.`
      : `Lâcher un club en pleine saison se paie dans la presse. Si tu restes, rien ne change.`}</p>
    <div class="btn-row"><button class="btn ghost" onclick="cRefuserAppel()">Refuser</button>
      <button class="btn" onclick="cAccepterAppel()">Prendre le banc de ${esc(a.nom)}</button></div>
  </div>${liensJournal()}`;
}

/* Les moyens du club, à côté du contrat : ce que tu aurais pour recruter, ce qu'il paie
   déjà, ce qu'il met sur ton staff. Face à une autre offre, le budget de ton club en
   rappel, pour comparer. */
/* Une offre en six cases : ce qu'on gagne, ce qu'on doit, ce qu'on aurait. */
function cOffreQuat(o, actuel, prec){
  const m = cFinancesOffre(o), env = m && m.estime ? 'environ ' : '', marge = m ? m.plafond - m.masse : 0, d = o.force - S.club.force;
  const r = S.salaire ? o.salaire / S.salaire : 1, fl = r >= 1.06 ? ' <i class="up" style="font-style:normal">▲</i>' : r <= .94 ? ' <i class="dn" style="font-style:normal">▼</i>' : '';
  const autres = [o.objCoupe != null ? `coupe : ${C_MOT_COUPE[o.objCoupe]}` : '', o.objEuro != null ? `Europe : ${motObjEuro(o.objEuro, true, true)}` : ''].filter(Boolean).join(', ');
  return quatHTML([{ k:'Salaire', v:`${esc(sous(o.salaire))}/an${fl}`, s:`${o.ans} an${o.ans > 1 ? 's' : ''}${fl ? `, tu touches ${esc(sous(S.salaire || 0))}` : ''}` },
    { k: o.actuel ? "L'an dernier" : 'On te demande', v: o.actuel && prec && prec.club === o.nom ? `${cOrd(prec.pos)}` : `${cOrd(o.actuel ? S.objectif : o.objectif)} en championnat`, s: o.actuel ? (prec && prec.club === o.nom ? `on te demandait ${cOrd(prec.objectif || S.objectif)}` : '') : esc(autres) },
    { k:'Le groupe', v: o.actuel ? 'Le tien' : d > 6 ? 'Bien plus fort' : d > 2 ? 'Un peu plus fort' : d > -3 ? 'Comme le tien' : 'Moins fort', s: o.actuel ? '' : esc(cMotEffectif(o)) },
    { k:'La division', v: esc(o.pays ? nomChampionnat(o.pays, S.annee) : nomDivision(o.division)), s: !o.actuel && !S.libre && cContratReste() > 0 ? `ils te rachèteraient ${esc(sous(cRachat()))}` : '' },
    m && { k:'Pour recruter', v:`${env}${esc(sous(m.budget))}`, s: actuel ? `chez toi : ${esc(sous(cFinancesOffre(actuel).budget))}` : '' },
    m && { k:'Salaires libres', v: marge > m.plafond * .02 ? `${env}${esc(sous(marge))}` : 'Rien', s:`staff : ${esc(cMotEnvStaff(m.staff).replace('de quoi payer les cinq à ', ''))}` }]);
}
function cMotClub(o){
  const d = o.force - S.club.force;
  return d > 6 ? `Un cran au-dessus de ce que tu as entre les mains.` : d > 2 ? `Un peu mieux armé que ton groupe.` : d > -3 ? `À peu près ton niveau.` : `Moins bien armé.`;
}

function cMotEffectif(o){
  const e = toutesLesEquipes().find(x => x.nom === o.nom);
  if (!e || !e.sq) return "tu le découvriras en juillet";
  return e.sq.filter(j => j.a <= 22).length >= 7 ? "très jeune" : e.sq.filter(j => j.a >= 32).length >= 6 ? "vieillissant" : "ni jeune ni vieux";
}

/* ---------------- le mercato, vu du banc ---------------- */
/* ================== LE MERCATO, L'ÉCRAN ==================
   Sur la structure de la coquille validée (`v2/coquilles.html`, `V.coach.mercato`) :
   la situation en haut, **un dossier à la fois**, ce qui bloque écrit au centime avec
   la vente qui suffirait, et l'effectif complet sous la carte pour vendre.
   UNE SEULE CHOSE CHANGE PAR RAPPORT À LA MAQUETTE, et c'est un verrou du 2.0 : la
   coquille affichait « Niveau 6,4 », or aucune valeur de jauge n'arrive à l'écran ici.
   Le niveau d'un dossier se lit donc **en mots**, comparé à ton onze (`cMotNiveau`) —
   l'argent, l'âge et les moyennes de match restent chiffrés, comme partout. */
/* LA SAISON PASSÉE D'UNE RECRUE (le propriétaire, 21/12/2026 : « c'est bien pour le
   mercato d'été si on a les stats de l'année d'avant, comme ça on peut se baser sur des
   données aussi »). Les autres clubs jouent hors de l'écran : leurs joueurs n'ont pas de
   feuille de match. On la reconstitue à partir de ce qu'on sait d'eux — titulaire ou
   remplaçant dans son club, son niveau face à ce club, son poste — avec du bruit,
   parce que des statistiques sont un indice et non une mesure : une saison heureuse
   flatte, une saison dans une équipe qui coule abîme. Tirée d'une graine (le nom, le
   club, l'année), elle ne bouge pas d'un affichage à l'autre et ne touche pas la
   sauvegarde. */
function cSaisonCible(x){
  let h = 2166136261;
  for (const c of `${x.nom}|${x.de || x.cle}|${S.annee}`){ h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  const r = () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const entre = (a, b) => a + (b - a) * r();
  const e = x.de ? toutesLesEquipes().concat(S.ligue.autre || []).find(y => y.nom === x.de) : null;
  let ref = x.niv - entre(-3, 3), tit = true;
  if (e){
    ref = e.force;
    const rang = e.sq.filter(j => j.p === x.poste).sort((a, b) => b.v - a.v).findIndex(j => j.n === x.nom);
    tit = rang >= 0 && rang < FORMATION[x.poste];
  } else if (x.cle === 'libre') tit = x.age < 29 ? r() < .4 : r() < .6;
  const reserve = x.cle === 'centre';
  const nb = Math.round(reserve ? entre(14, 26) : tit ? entre(25, 34) : entre(6, 19));
  const ecart = x.niv - ref;
  const moy = clamp(5.75 + ecart * .045 + entre(-.45, .45) - (tit ? 0 : .15), 4.7, 7.5);
  const forme = clamp(1 + ecart * .03, .5, 1.6) * (tit ? 1 : .55) * entre(.6, 1.4);
  const buts = Math.round(nb * ({ A:.42, M:.13, D:.04, G:0 })[x.poste] * forme);
  const passes = Math.round(nb * ({ A:.15, M:.2, D:.06, G:0 })[x.poste] * forme * entre(.7, 1.3));
  /* Tirés après les autres, pour ne rien changer à ce que le dossier disait déjà. */
  const min = Math.round(nb * (reserve ? entre(62, 82) : tit ? entre(74, 86) : entre(28, 46)));
  const jaunes = Math.round(nb * ({ A:.1, M:.15, D:.19, G:.04 })[x.poste] * entre(.5, 1.5));
  const rouges = r() < nb * ({ A:.006, M:.008, D:.012, G:.004 })[x.poste] ? 1 : 0;
  /* Un gardien : ce que son club encaisse, et ce qu'il arrête. Il joue ses matchs en entier.
     Mesuré sur les matchs joués : 1,5 but par match pour un club moyen, 0,075 de moins par point
     de force au-dessus de son championnat, et un arrêt plus les trois quarts de ce qu'on encaisse. */
  let g = {};
  if (x.poste === 'G'){
    const L = e && [S.ligue.equipes, S.ligue.autre || []].find(l => l.includes(e)), d = L && L.length ? e.force - L.reduce((a, y) => a + y.force, 0) / L.length : 0;
    const parM = clamp(1.5 - d * .075 - ecart * .012, .75, 2.4) * entre(.85, 1.15), be = Math.round(nb * parM);
    g = { min: nb * 90, be, ar: Math.round(nb * (1.05 + parM * .75) * (1 + ecart * .01) * entre(.85, 1.15)),
      cs: Math.round(nb * Math.exp(-parM) * entre(.8, 1.2)) };
  }
  return { nb, moy, buts, passes, reserve, tit, min, jaunes, rouges, ...g };
}


/* Où le joueur se situe entre remplaçant et titulaire (la bande dorée) : `ec` est l'écart au
   dernier homme du onze, figé pour un dossier qui n'est plus sur la table. */
function cBande(y){
  const pos = v => clamp(50 + v * 4, 1, 99), c = y.ec != null ? y.ec : cVu(y) - cMonOnze(y.poste), w = Math.max(.7, y.doute || 0);
  return [pos(c - w), pos(c + w)];
}
function cCaseAnPasse(x){
  const s = cSaisonCible(x);
  return { k:"L'an passé", v:`${s.nb} matchs, ${virg(s.moy)}`, s:[s.buts && x.poste !== 'G' ? `⚽ ${s.buts}` : '', s.passes && x.poste !== 'G' ? `👟 ${s.passes}` : '', ...(x.poste === 'G' ? motGardien(s).slice(0, 2) : []), s.reserve ? 'en réserve' : s.tit ? '' : 'souvent remplaçant'].filter(Boolean).join(' · ') };
}
/* Ce que son arrivée défait, dit avant de le signer. */
function cCaseDerange(x){
  const d = C_DERANGE[cRoleRecrue(x)];
  return d.fl && { k:'La cohésion', v:`<span class="dn">${d.fl}</span> redescend`, s:d.mot };
}
function cCaseQualite(x){
  const q = x.poste === 'G' ? null : qualiteDe(x.nom);
  return q && { k:'Sa qualité', v:`${q.ico} ${esc(maj1(q.nom))}`, s: vaDansStyle(x.nom, cStrat().s) ? '<span class="up">fait pour notre style</span>' : '' };
}
/* CE QUI N'A PAS ABOUTI, dans « Mouvements » : le nom, son profil et la raison se voient, le
   reste du dossier s'ouvre quand on touche. */
function cRatesHTML(l){
  return `<h3>Ça n'a pas abouti</h3><div class="rates">${l.map(x => {
    const po = POSTES.find(p => p.id === x.poste), [a, b] = x.vente ? [0, 0] : cBande(x);
    const tete = `<span><b>${esc(x.nom)}</b> <i>${esc(po ? po.nom.toLowerCase() : '')}, ${x.age} ans${x.vente ? '' : ` ${cTend(x).ico}`}</i><small>${esc(x.mot)}</small></span><strong>${x.prix ? esc(sous(x.prix)) : x.cle === 'pret' ? 'prêt' : 'libre'}</strong>${
      x.vente ? '' : `<em class="md"><s style="left:${a}%;width:${Math.max(6, b - a)}%"></s></em>`}`;
    return x.vente ? `<div class="ra">${tete}</div>` : `<details class="ra" name="rate"><summary>${tete}</summary>
      <div class="repdou"><span>remplaçant</span><span class="m" style="left:50%">ton onze</span><span class="f">titulaire</span></div>
      ${quatHTML([{ k:'Il venait de', v:esc(maj1(cProvenance(x))) }, { k:'Salaire', v:`${esc(sous(x.sal))}/an`, s: cTend(x).long }, cCaseAnPasse(x), cCaseQualite(x)])}</details>`; }).join('')}</div>`;
}
function cDossierHTML(){
  const m = S.marche, x = cCibleCourante();
  const dit = m.dit ? `<div class="mdit">${noteHTML('🤝 ' + m.dit)}</div>` : '';
  if (!x) return dit + `<p class="narr">Plus un dossier sur la table. Ce que tu as, tu le gardes.</p>`;
  const blo = cBlocages(x), ventes = cVentesQuiSuffisent(x), po = POSTES.find(p => p.id === x.poste);
  const miens = (S.equipe || []).filter(j => j.poste === x.poste).sort((a, b) => b.niv - a.niv).slice(0, FORMATION[x.poste] > 2 ? 2 : FORMATION[x.poste]).map(j => esc(j.nom)).join(', ');
  /* UNE RANGÉE PAR POSTE, ET TOUT LE MONDE À L'ÉCRAN (le propriétaire, 30/12/2026 : « quand on a
     douze dossiers, il faut se promener pour comparer les joueurs entre eux »). Chacun porte sa
     bande en petit : on compare sans rien toucher. */
  const gens = `<div class="gens">${['G', 'D', 'M', 'A'].map(po => [po, m.deck.map((y, i) => ({ y, i })).filter(o => o.y.poste === po)]).filter(([, l]) => l.length).map(([po, l]) =>
    `<div class="gp"><b>${po}</b><div>${l.map(({ y, i }) => { const [a, b] = cBande(y);
      return `<button class="${i === m.idx ? 'on' : ''}" onclick="cVoirDossier(${i})">${esc(y.nom)}<small>${y.prix ? esc(sous(y.prix)) : y.cle === 'pret' ? 'prêt' : 'libre'}${y.passe || y.rival ? ' 🔥' : ''}${cBlocages(y).length ? ' ⛔' : ''}</small><span class="md"><s style="left:${a}%;width:${Math.max(6, b - a)}%"></s></span></button>`; }).join('')}</div></div>`).join('')}</div>`;
  /* LA BANDE DORÉE : où ton recruteur situe le joueur, entre remplaçant et titulaire. Le trait
     blanc est le dernier homme de ton onze à ce poste. Plus il est bon, plus elle est courte. */
  const [a, b] = cBande(x);
  const prov = cProvenance(x), k = cContratDossier(x), jn = cJuinHTML(x);
  const nego = [x.nego, x.demande && { t:`Il réclame ${sous(x.sal)} par an avant de signer, au lieu de ${sous(x.salAvant)}.` }, x.negoSal].filter(Boolean);
  const baisse = !x.demande && !x.negoSal && x.cle !== 'centre' && x.cle !== 'pret' && x.sal > cSalMinDe(x) * 1.03;
  const bt = [cPeutRevoir(x) ? `<button onclick="cRevoir()">Envoyer le recruteur<small>${C_VOYAGES - (m.voyages || 0)} voyage${C_VOYAGES - (m.voyages || 0) > 1 ? 's' : ''}, un autre peut signer</small></button>` : '',
    x.prix && !x.nego ? `<button onclick="cProposerMoins()">Négocier le prix<small>${esc(sous(Math.round(x.prix * .8 * 1000) / 1000))}, il peut raccrocher</small></button>` : '',
    baisse ? `<button onclick="cRepondreSalaire('baisse')">Baisser le salaire<small>${esc(sous(Math.max(cSalMinDe(x), Math.round(x.sal * .85 * 1000) / 1000)))}/an, il peut partir</small></button>` : '',
    x.demande ? `<button onclick="cRepondreSalaire('moitie')">Couper en deux<small>${esc(sous(Math.round((x.sal + x.salAvant) / 2 * 1000) / 1000))}/an</small></button><button onclick="cRepondreSalaire('non')">Refuser la hausse<small>il peut partir</small></button>` : '', jn].filter(Boolean).join('');
  return `${dit}${gens}
    <div class="qui"><span class="nom">${esc(x.nom)}</span><span class="sub">${esc(po ? po.nom : x.poste)}, ${x.age} ans ${cTend(x).ico}<br>${esc(prov)}</span></div>
    <div class="dou"><span class="z" style="left:${a}%;width:${Math.max(3, b - a)}%"></span><span class="m" style="left:50%"></span></div>
    <div class="repdou"><span>remplaçant</span><span class="m" style="left:50%">ton onze</span><span class="f">titulaire</span></div>
    ${bulleHTML(cMotRecruteur(x), `🔎 ${pers('recruteur').absent ? 'Le dossier' : `${pers('recruteur').prenom} ${'★'.repeat(cNivStaff('recruteur'))}`}`)}
    ${quatHTML([{ k:'Prix', v: x.prix ? esc(sous(x.prix)) : x.cle === 'pret' ? 'Un prêt' : 'Libre', s: x.prix ? cEcartPrix(x) : x.cle === 'libre' ? 'mais son salaire est haut' : '' },
      { k:'Salaire', v:`${esc(sous(x.sal))}/an`, s: cTend(x).long }, k,
      x.passe && { k:'Le stade', v:'🔥 ▼', s:`il a joué à ${x.passe.club}` }, cCaseDerange(x), cCaseAnPasse(x), miens && { k:'À son poste', v:miens }, cCaseQualite(x)])}
    ${blo.length ? `<div class="lack">⛔ <b style="display:inline">${esc(blo.join(' '))}</b>${ventes.length ? `<span class="mventes">${ventes.map(v => `<button class="mini" onclick="cVendre('${v.j.nom.replace(/'/g, "\\'")}')">Vendre ${esc(v.j.nom)} · + ${esc(sous(v.prix))}</button>`).join('')}</span>`
        : cManque(x) && !rgBloque(x) ? `<span class="sub">Aucune vente ne suffirait.</span>` : ''}<button class="lien" onclick="cAllerVendre('${x.poste}')">Ton effectif à ce poste →</button></div>` : ''}
    ${nego.length ? `<div class="dit">${lisHTML(nego.map(n => ({ ico:'🤝', s:n.t })))}</div>` : ''}
    ${bt ? `<div class="deux">${bt}</div>` : ''}
    ${cSignerHTML(x, blo.length > 0)}`;
}
/* D'où il vient, en quelques mots. */
function cProvenance(x){
  return x.cle === 'pret' ? `en prêt, ${x.de}` : x.cle === 'ancien' ? `${x.de}, il veut te suivre` : x.cle === 'centre' ? 'ton centre de formation'
    : x.cle === 'libre' ? 'sans club' : x.cle === 'ds' ? (x.rival ? `🔥 ${x.de}, vos rivaux. Ton stade t'en voudra` : x.profil === 'retour' ? 'il avait gardé ton numéro' : 'le profil que tu as demandé')
    : x.via && x.passe ? x.via : x.via ? `${x.via}, après ${x.exDe}`
    : x.de ? `${x.de}${x.div && x.div !== (S.division || 1) ? ` (${abrDivision(x.div)})` : ''}` : "à l'étranger";
}
/* L'effectif complet, pour vendre. C'est là qu'il choisit qui part (demande du
   propriétaire sur la 1.0 : « c'est là que je choisis qui vendre »). On ne propose le
   bouton que quand la vente est **possible** — jamais descendre sous le onze. */
/* TRIER LA COLONNE, PAS UNE PASTILLE (le propriétaire, 05/10/2026 : « des fois j'ai
   besoin de trier par poste, des fois par note, des fois par valeur marchande ; c'est
   cool si on peut appuyer sur la colonne et ça permet de la trier dans un sens ou dans
   l'autre »). Les pastilles de l'effectif répondaient à la moitié de sa demande, sur
   l'écran de la semaine ; **ici** il y a de vraies colonnes, et c'est l'écran où il
   choisit qui vendre — donc c'est là qu'il l'avait demandé, et c'est la colonne qu'on
   appuie. Son état vit hors de la sauvegarde, comme `triEff` : c'est une façon de
   regarder, pas une donnée de carrière. */
/* L'EFFECTIF DU MERCATO EST CELUI DE LA SEMAINE (le propriétaire, 21/12/2026 : « il
   faudrait que je puisse voir les stats de mes joueurs… remettre la fenêtre d'effectif
   comme celle de la page des entraînements, avec les éléments plus adaptés au format
   Mercato »). Le tableau ne montrait que l'âge, la moyenne, le salaire et la valeur :
   pour décider qui vendre, il manquait ce que chacun a fait de sa saison. Ce sont donc
   les mêmes tuiles que l'effectif de la semaine — rangées par ligne, ou à plat une fois
   triées — avec ce que le mercato ajoute : le salaire, ce que la vente rapporterait et
   le bouton. `triVendre` vit hors de la sauvegarde, comme `triEff`. */
let triVendre = { cle:'ligne', sens:-1 };
const TRIS_VENDRE = [
  { cle:'ligne',  nom:"par ligne" },
  { cle:'note',   nom:"note",    v: noteTri },
  { cle:'buts',   nom:"buts",    v: x => sansSaison(x) ? (x.prev.b || 0) * 100 + (x.prev.p || 0) : (x.b || 0) * 100 + (x.p || 0) },
  { cle:'min',    nom:"minutes", v: x => sansSaison(x) ? (x.prev.min || 0) : (x.min || 0) },
  { cle:'age',    nom:"âge",     v: x => -x.age },
  { cle:'sal',    nom:"salaire", v: x => x.sal },
  { cle:'val',    nom:"valeur",  v: x => x.val },
  { cle:'fin',    nom:"contrat", v: x => -cFin(x.j) * 100 + x.niv },
  { cle:'tend',   nom:"progression", v: x => cTend(x.j).g * 10 + (x.j.pot || x.niv) - x.niv },
];
function cTrierVendre(cle){
  if (triVendre.cle === cle && cle !== 'ligne') triVendre.sens = -triVendre.sens;
  else triVendre = { cle, sens:-1 };
  rendreSurPlace();
}
/* La valeur marchande d'un dossier, et l'écart avec ce que son club demande : c'est ce
   que tu paies en plus (ou en moins) du marché, et c'est dit avant le clic. */
function cEcartPrix(x){
  const v = cValeur(cVu(x), x.age) * (x.fin == null ? 1 : cFacteurContrat(x.fin - S.annee + 1)), e = Math.round((x.prix / v - 1) * 100);
  return x.revu ? '' : e >= 3 ? `${e} % au-dessus du marché` : e <= -3 ? `${-e} % sous le marché` : 'au prix du marché';
}
/* L'aide du mercato : ce que la page affichait pour s'expliquer. */
function cAideMercato(){
  return [
    { t:"Valeur marchande et vente", l:[
      "La valeur marchande est la même partout : le niveau, l'âge et la saison qu'il fait. Ce que tu as payé pour un joueur lui sert de plancher, et ce plancher s'efface d'un cinquième chaque été.",
      "Sur un dossier, son club demande souvent plus que la valeur : c'est écrit sous la valeur.",
      `Vendu par toi, un joueur part à sa valeur, et le club garde un pourcentage : ${Math.round(cGardeVente() * 100)} % aujourd'hui, entre 5 et 15 % selon le club, le président et la direction. Tout le reste va dans ton budget de transferts.`,
      "Vendre un titulaire casse sa ligne et fait redescendre la cohésion — un remplaçant, presque pas."] },
    { t:"La cohésion", l:["Il faut apprendre à jouer avec un nouveau. ▼▼ : il entre dans le onze, sa ligne et la cohésion redescendent nettement. ▼ : il entre dans la rotation, elles redescendent moins. Une doublure ou un gamin ne change presque rien.",
      "Tant qu'une recrue n'a pas ses repères, sa ligne ne peut pas retrouver son meilleur niveau. Il lui faut une dizaine de matchs. « Intégrer les nouveaux » et « La cohésion » vont plus vite.",
      "Plus l'équipe se trouvait, plus elle y perd. Ça se refait en travaillant la cohésion et en jouant. Un groupe qui ne change pas garde presque toute sa cohésion d'une saison à l'autre."] },
    { t:"La bande dorée", l:["Ce que ton recruteur croit : le joueur est quelque part dans la bande. À droite du trait blanc, il est meilleur que le dernier titulaire de ton onze à ce poste ; à gauche, il ne l'est pas.",
      "Un bon recruteur se trompe moins, donc la bande est plus courte. Tu connais tes anciens joueurs, et presque tout de ceux du centre.",
      "L'envoyer revoir un joueur raccourcit la bande. Trois voyages par mercato, et pendant ce temps un autre club peut signer.",
      "Le prix suit ce que tout le monde croit, pas la vérité. Au bout de cinq matchs, tu sauras ce que tu as acheté."] },
    ...cAideContrats(),
    aideGendarme(),
    { t:"Les demandes des autres clubs", l:["Un club qui vient chercher un joueur paie toujours plus que ce que tu toucherais en le vendant toi-même.", "Tu réponds avant de fermer le mercato. Sans réponse, c'est non.",
      "Un grand rival ne vend pas et n'achète pas chez toi. Quand ça arrive, c'est une affaire à part.", "🔥 sur un dossier : il a joué chez eux, puis ailleurs. Ton stade lui en voudra un peu, et il peut l'oublier."] },
    { t:"Ça n'a pas abouti", l:["Dans « Mouvements » : ceux que tu voulais et qui ne viendront pas, avec la raison. Touche un nom pour revoir son dossier. La liste repart à zéro au mercato suivant."] },
    { t:"Ne rien faire", l:["C'est une décision aussi — mais on te la reprochera si le groupe ne tient pas."] },
    aideEffectif()];
}
function cVendreHTML(){
  /* « Si tu le vends » : sa valeur moins la part du club, ce que `cVendre()` crédite. */
  const l = effectifTrie().map(x => {
    const j = (S.equipe || []).find(y => y.nom === x.nom);
    return j ? Object.assign({}, x, { j, sal: cSalDe(j),
      vente: cNetVente(cPrixVente(j)) }) : null;
  }).filter(Boolean).filter(x => !filtreVendre || x.j.poste === filtreVendre);
  const t = TRIS_VENDRE.find(x => x.cle === triVendre.cle) || TRIS_VENDRE[0];
  const plat = t.cle !== 'ligne';
  const tuile = x => {
    const j = x.j;
    const peut = (S.equipe || []).filter(y => y.poste === j.poste).length > FORMATION[j.poste];
    /* Une ligne par joueur : son nom, où il va, sa note, ce qu'il vaut. On touche pour le
       vendre, le prolonger, le prêter. */
    const der = !j.pret && (j.retraite || cReste(j) <= 1), ex = sansSaison(x);
    return `<details class="jo" data-n="${esc(j.nom)}"><summary><span><b>${esc(j.nom)}</b> <i>${plat ? `${j.poste} · ` : ''}${j.age} ans ${cTend(j).ico}${j.retraite ? ' 🏁' : der ? ' 📄' : ''}${x.blesse ? ' 🩼' : ''}${j.pret ? ' en prêt' : ''}</i></span>
      <span class="no${ex ? ' ex' : ''}">${ex ? virg(x.prev.moy) : x.moy == null ? '' : virg(x.moy)}</span><strong>${t.cle === 'sal' ? esc(sous(x.sal)) : j.pret ? '' : esc(sous(x.val || 0))}</strong></summary><div class="lineup rangs">${tuileEffHTML(x, { ouvert:true, poste: plat,
      bas: j.pret ? `<span class="money">${esc(sous(x.sal))}/an</span><span class="sub">pas à vendre</span>` : `<span class="money"><b>${esc(sous(x.val || 0))}</b> · ${esc(sous(x.vente))} si tu le vends · ${esc(sous(x.sal))}/an</span>${peut
        ? `<button class="mini" onclick="cVendre('${j.nom.replace(/'/g, "\\'")}')">Vendre</button>`
        : `<span class="sub">le onze</span>`}`, pied: cProlongerHTML(j) + cPreterHTML(j) })}</div></details>`;
  };
  const corps = plat
    ? l.slice().sort((a, b) => (t.v(b) - t.v(a)) * -triVendre.sens).map(tuile).join('')
    : GROUPES.map(([po, nom, ico, k]) => {
        const j = l.filter(x => x.poste === po);
        return j.length ? teteLigne(nom, ico, k) + j.map(tuile).join('') : '';
      }).join('');
  const filtres = [null, 'G', 'D', 'M', 'A'].map(po => `<button class="tri${filtreVendre === po ? ' on' : ''}" onclick="cFiltrerVendre(${po ? `'${po}'` : 'null'})">${po ? ({ G:'Gardiens', D:'Défenseurs', M:'Milieux', A:'Attaquants' })[po] : 'Tous'}</button>`).join('');
  const tris = TRIS_VENDRE.map(c => `<button class="tri${triVendre.cle === c.cle ? ' on' : ''}" onclick="cTrierVendre('${c.cle}')">${
    esc(c.nom)}${triVendre.cle === c.cle && c.cle !== 'ligne' ? (triVendre.sens < 0 ? ' \u2193' : ' \u2191') : ''}</button>`).join('');
  const pro = cRecettes().pro;
  const regle = `<p class="sub" style="margin:0 0 6px">Le club garde ${Math.round(cGardeVente() * 100)} % de chaque vente${
    pro < 0 ? " (le propriétaire se sert)" : pro > 0 ? " (le propriétaire investit)" : ''}. Le reste est pour ton budget.</p>`;
  return `${regle}${cFinsHTML()}<div class="tris defile">${filtres}</div>
    <div class="tris defile">${tris}</div>
    ${corps}
    ${cPretesHTML()}
`;
}
/* Une demande d'un autre club : qui, combien, ce qu'en pense le joueur, et trois réponses. */
function cDemandeHTML(d, i){
  const po = POSTES.find(p => p.id === d.poste);
  const j = (S.equipe || []).find(x => x.nom === d.nom) || { niv:d.niv, age:d.age };
  return `<div class="demande"><b>${esc(d.vers || "Un club étranger")} veut ${esc(d.nom)}</b>
    <span class="sub">${esc(po ? po.nom.toLowerCase() : d.poste)}, ${d.age} ans${d.tit ? ', titulaire' : ''} — ${esc(sous(d.prix))} sur la table,
      ${esc(sous(cNetVente(d.prix)))} pour ton budget. ${d.promis ? "<b>Tu lui as promis de le laisser partir.</b>" : d.veut ? "<b>Il veut y aller.</b>" : "Il n'a pas envie de partir."}</span>
    <span class="sub">Vendu par toi sur le marché : ${esc(sous(cNetVente(cPrixVente(j))))} pour ton budget.</span>
    ${d.nego ? `<span class="sub">🤝 ${esc(d.nego)}</span>` : ''}
    <div class="row" style="margin-top:8px">
      <button class="opt" style="flex:1" onclick="cDemande(${i},'ok')"><span class="ico">✅</span><span><b>Accepter</b></span></button>
      ${d.nego ? '' : `<button class="opt" style="flex:1" onclick="cDemande(${i},'plus')"><span class="ico">🤝</span><span><b>Faire monter</b><span class="sub">ils peuvent laisser tomber</span></span></button>`}
      <button class="opt" style="flex:1" onclick="cDemande(${i},'non')"><span class="ico">✋</span><span><b>Refuser</b>${d.promis ? `<span class="sub">tu trahis ta parole</span>` : d.veut ? `<span class="sub">il t'en voudra</span>` : ''}</span></button>
    </div></div>`;
}
/* LA PAGE DU MERCATO, EN TROIS ONGLETS (le propriétaire, 21/12/2026 : « c'est une page
   importante, comment tu la modifierais pour qu'elle soit plus optimisée ? »). Elle
   faisait trois mille pixels sur un téléphone : le budget en cinq lignes, l'été, les
   demandes, les dossiers, tes mouvements, puis ton effectif tout en bas. Désormais un
   bandeau d'une ligne (budget, masse, effectif), trois onglets — recruter, vendre, ce
   qui a bougé — et la fermeture toujours à portée, avec le résumé de la fenêtre. */
let filtreVendre = null;
/* Les recettes en mots, jamais en chiffre (22/12/2026). */
function cMotRecettes(){
  const r = cRecettes();
  const rec = r.rec >= 2 ? "ses dernières saisons ont rempli les caisses"
    : r.rec >= .7 ? "de bonnes saisons récentes"
    : r.rec <= -1.5 ? "des saisons qui ont vidé les caisses"
    : r.rec <= -.5 ? "des saisons récentes sans grand-chose" : "rien de particulier ces dernières années";
  const pro = r.pro >= 3 ? "un propriétaire qui met beaucoup d'argent"
    : r.pro > 0 ? "un propriétaire qui en remet un peu"
    : r.pro < 0 ? "un propriétaire qui ponctionne" : "un propriétaire qui ne met rien de plus";
  return `Son histoire, ${rec}, et ${pro}.`;
}
function cMercVue(v){ if (!S.marche) return; S.marche.vue = v; S.marche.dit = null; sauver(); rendre(); window.scrollTo(0, 0); }
function cFiltrerVendre(po){ filtreVendre = po; rendreSurPlace(); }
function cAllerVendre(po){ filtreVendre = po || null; cMercVue('vendre'); }
function ecranCMercato(){
  const m = S.marche;
  /* Une sauvegarde d'avant ce lot peut arriver ici sans fenêtre ouverte : on la lui
     ouvre plutôt que de rendre un écran vide. */
  if (!m){ cOuvrirMercato(false); return ''; }
  const vue = m.vue || 'recruter';
  const masse = cMasse(), plafond = cPlafond();
  const reste = Math.round((plafond - masse) * 1000) / 1000;
  const marge = Math.round((cPlafondDur() - masse) * 1000) / 1000;   // jusqu'à la limite dure
  const tolere = Math.round((cPlafondDur() - plafond) * 1000) / 1000;
  const mien = (S.mercatoVu || []).filter(x => x.de === S.club.nom);
  const duCentre = (S.mercatoVu || []).filter(x => x.centre && x.vers === S.club.nom);
  const ete = !m.hiver && S.eteClub && S.eteClub.club === S.club.nom
    && (S.eteClub.partis.length || S.eteClub.arrivees.length || (S.eteClub.restes || []).length || S.eteClub.prets) ? S.eteClub : null;
  const libres = C_CAP_EFFECTIF - (S.equipe || []).length;
  const nDem = (m.demandes || []).length;
  const autres = (S.mercatoVu || []).filter(x => !x.centre && x.de !== S.club.nom && x.vers !== S.club.nom);
  const cs = (k, v, s, c) => `<span class="mcase"><i class="ml">${k}</i><span${c ? ` style="color:var(--${c})"` : ''}>${v}</span>${s ? `<i class="ml">${s}</i>` : ''}</span>`;
  const bandeau = `<div class="mbandeau">${cs('Transferts', esc(sous(m.budget)))}${reste >= 0 ? cs('Salaires libres', esc(sous(reste)))
      : marge >= 0 ? cs('Salaires', `+${esc(sous(-reste))}`, rgExces() ? 'jugé en juin' : 'déjà là, ou bientôt parti', 'amber') : cs('Salaires', `+${esc(sous(-marge))}`, 'au-delà de la limite', 'red')}${cs('Effectif', `${(S.equipe || []).length}/${C_CAP_EFFECTIF}`)}</div>`;
  const detail = `
    <details class="fold mdetail"><summary>Le détail du budget</summary>
      <div class="sheet" style="margin-top:6px">
        <div><span class="l">Budget de transfert</span><span class="v money">${esc(sous(m.budget))}${
          m.vendu ? `<i class="sub"> dont ${esc(sous(m.vendu))} des départs</i>` : ''}</span></div>${
        m.venduBrut ? `<div><span class="l">Ce que le club a gardé</span><span class="v money">${
          esc(sous(Math.round((m.venduBrut - m.vendu) * 1000) / 1000))} <i class="sub">sur ${esc(sous(m.venduBrut))}</i></span></div>` : ''}
        <div><span class="l">Masse salariale</span><span class="v">${reste > 0
          ? `il te reste ${esc(sous(reste))} avant le plafond, et tu peux le dépasser de ${esc(sous(tolere))}`
          : `${esc(sous(-reste))} au-dessus du plafond. Tu peux monter encore de ${esc(sous(Math.max(0, marge)))}, pas plus`}<i class="sub" style="display:block">Le budget de transfert paie l'achat, une fois. La masse salariale, ce sont les salaires de tout le groupe, chaque année.</i></span></div>
        <div><span class="l">Ce que le club gagne</span><span class="v">${esc(cMotRecettes())}<i class="sub" style="display:block">C'est ça qui fixe le plafond et le budget, pas la valeur de ton équipe : une équipe plus chère que ses recettes, il faut la financer en vendant.</i></span></div>
${(() => { const f = S.finances; if (!f || f.club !== S.club.nom || !f.vu) return '';
          return `<div><span class="l">Ce que la saison passée a rapporté</span><span class="v">${f.vu.tenus} objectif${
            f.vu.tenus > 1 ? 's' : ''} tenu${f.vu.tenus > 1 ? 's' : ''} sur ${f.vu.sur}<i class="sub" style="display:block">${
            esc(cMotFinances(f.vu.capR, f.vu.capAvant, f.vu.budF))}.</i></span></div>`; })()}
        <div><span class="l">Ce que ton réseau a sorti</span><span class="v">${m.deck.length} dossier${
          m.deck.length > 1 ? 's' : ''}<i class="sub" style="display:block">${esc(cMotRelais())}</i></span></div>
      </div></details>`;
  const ong = (id, t) => `<button class="${vue === id ? 'on' : ''}" onclick="cMercVue('${id}')">${t}</button>`;
  const onglets = `<div class="mvues">${ong('recruter', `Recruter <i>${m.deck.length}</i>`)}${
    ong('vendre', `Vendre${nDem ? ` <i class="alerte">${nDem}</i>` : ''}`)}${ong('bouge', "Mouvements")}</div>`;
  let corps;
  if (vue === 'vendre') corps = `${nDem ? `<h3>On vient te les demander</h3>
      ${m.demandes.map((d, i) => d.pre ? cPreHTML(d, i) : cDemandeHTML(d, i)).join('')}` : ''}
    ${m.dit ? `<div class="mdit">${noteHTML('🤝 ' + m.dit)}</div>` : ''}
    <h3>Ton effectif</h3>
    ${cVendreHTML()}`;
  else if (vue === 'bouge'){
    const pre = cPrecontrats();
    const rien = !ete && !mien.length && !duCentre.length && !(m.centre || []).length
      && !(m.in || []).length && !(m.out || []).length && !(m.rate || []).length && !pre.length && !autres.length;
    corps = `${m.dit ? `<div class="mdit">${noteHTML('🤝 ' + m.dit)}</div>` : ''}${ete ? `<h3>Pendant l'été</h3>
      ${ete.partis.length ? mvtHTML(ete.partis.map(x => ({ ...x, somme: x.brut ? `${sous(x.brut)}${x.mot ? `, ${x.mot}` : x.plein ? '' : ', moitié prix : il avait demandé son départ'}` : x.libre ? 'parti libre, sans indemnité' : x.age >= 33 ? '' : 'fin de contrat, sans indemnité' })), 'out') : ''}
      ${ete.arrivees.length ? mvtHTML(ete.arrivees, 'in') : ''}
      ${cPretsEteHTML(ete.prets)}
      ${(ete.restes || []).length ? `<p class="sub">✍️ ${esc(etListe(ete.restes))} ${ete.restes.length > 1 ? 'arrivaient au bout de leur contrat et ont' : 'arrivait au bout de son contrat et a'} prolongé.</p>` : ''}` : ''}
    ${mien.length ? `<h3>On t'a pris</h3>${mvtHTML(mien.map(x => ({ ...x, de: S.club.nom,
      somme: x.niv != null && x.age != null ? sous(cValeur(x.niv, x.age)) : '' })), 'out')}` : ''}
    ${duCentre.length || (m.centre || []).length ? `<p class="sub">${esc(etListe(duCentre.concat(m.centre || []).map(x => `${x.nom} (${x.age} ans)`)))} ${duCentre.length + (m.centre || []).length > 1 ? 'sont montés' : 'est monté'} du centre pour tenir le groupe.</p>` : ''}
    ${(m.in || []).length ? `<h3>Tes recrues</h3>${mvtHTML(m.in, 'in')}` : ''}
    ${pre.length ? `<h3>Signés pour juin</h3>${mvtHTML(pre, 'in')}` : ''}
    ${(m.out || []).length ? `<h3>Tes départs</h3>${mvtHTML(m.out.map(o => ({ ...o, de: S.club.nom,
      somme: o.prix ? `${sous(o.prix)}${o.net != null ? `, dont ${sous(o.net)} pour ton budget` : ''}` : '' })), 'out')}` : ''}
    ${(m.rate || []).length ? cRatesHTML(m.rate) : ''}
    ${autres.length ? (() => {
      /* Six lignes visibles, le reste replié : c'est un décor, pas la décision. */
      const l = x => `<div><span class="i">🔁</span><span><b>${esc(x.nom)}</b>
        <i>${x.age} ans — ${esc(x.de || x.via || "l'étranger")} → ${esc(x.vers || "l'étranger")}</i></span></div>`;
      const vu = autres.slice(0, 6), reste = autres.slice(6, 25);
      return `<h3>Le mercato des autres</h3><div class="mvts">${vu.map(l).join('')}</div>
        ${reste.length ? `<details><summary class="sub">${reste.length} autre${reste.length > 1 ? 's' : ''} mouvement${reste.length > 1 ? 's' : ''}</summary><div class="mvts">${reste.map(l).join('')}</div></details>` : ''}`;
    })() : ''}
    ${rien ? `<p class="sub">Rien n'a encore bougé.</p>` : ''}`;
  } else corps = `${libres > 0 ? `<p class="sub">${libres === 1 ? 'Une place est libre'
      : `${libres} places sont libres`} dans ton groupe : à toi de ${libres === 1 ? 'la' : 'les'} remplir.</p>` : ''}
    ${cDossierHTML()}`;
  const nIn = (m.in || []).length, nOut = (m.out || []).length;
  const resume = [nIn ? `${nIn} recrue${nIn > 1 ? 's' : ''}` : '', nOut ? `${nOut} départ${nOut > 1 ? 's' : ''}` : '',
    `il te reste ${sous(m.budget)}`, nDem ? `${nDem} demande${nDem > 1 ? 's' : ''} sans réponse` : ''].filter(Boolean).join(' · ');
  return `<div class="card no-sticky">
    ${bandeau}
    ${onglets}
    ${corps}
    ${vue === 'bouge' ? detail : ''}
    ${rgAlerteHTML()}
    <div class="mfin"><span class="sub">${esc(resume)}</span>
      <button class="btn ghost" onclick="cFermerMercato()">Fermer le mercato →</button></div>
  </div>`;
}

/* ---------------- la fin du parcours ---------------- */
/* ---------------- la vie, et l'argent ---------------- */
/* LE DERNIER TEMPS DE L'INTERSAISON, et le seul qui ne parle pas de football —
   l'ordre est celui du mode joueur·euse : le bilan, l'été, les offres, le mercato,
   **puis** toi. Jusqu'ici l'entraîneur·euse avait un salaire que personne ne lui
   versait et des proches qu'un seul arrêt touchait : il gagne maintenant sa saison,
   et il en fait quelque chose.
   Les chiffres d'argent sont permis à l'écran — ce ne sont pas des jauges, et chacun
   a sa conséquence : un chantier se paie, et un chantier laisse une trace. */
/* LA PRÉPARATION. Un écran qui ne ressemble à aucun autre : pas de classement, pas
   d'effectif, pas d'adversaire — six semaines et une seule décision, et ce qu'elle
   laisse se lit sur l'état du groupe en août. */
function ecranCPrepa(){
  const f = !!S.prepa;
  return `<div class="card">
    <div class="big-ico">${f ? esc((CPREPA.find(x => x.id === S.prepa.id) || {}).ico || '\u2705') : '\ud83c\udfd5\ufe0f'}</div>
    <h2>${f ? esc(S.prepa.nom) : "Six semaines avant la premi\u00e8re journ\u00e9e"}</h2>
    ${f && S.prepaSuite ? causerHTML(S.prepaSuite) : ''}
    ${pucesHTML([{ ico:'🫁', mot:'les jambes', nom:'Les jambes', t:cDireJambes() }, { ico:'🏋️', mot:'la condition', nom:'La condition', t:cDireCondition() }])}
    ${cStaffHTML()}
    ${f ? `<div class="btn-row"><button class="btn ghost" onclick="ouvrirJournal()">\ud83d\udcd3 Le journal</button>
        <button class="btn" onclick="cFinirPrepa()">La premi\u00e8re journ\u00e9e \u2192</button></div>`
      : `<h3>Ce que tu fais de l'\u00e9t\u00e9</h3>
        ${CPREPA.map(x => optHTML(x.ico, x.nom, null, x.dits, `cChoisirPrepa('${x.id}')`)).join('')}`}
  </div>`;
}

/* ========== TON STAFF, SUR L'ENVELOPPE DU CLUB ==========
   À la préparation de chaque été : les cinq sont là. On fait monter quelqu'un d'un cran,
   ou on va chercher quelqu'un d'autre, à cinq prix. Le club paie, toi tu choisis. */
function cStaffHTML(){
  const env = cEnveloppeStaff(), libre = Math.round((env - cMasseStaff()) * 100) / 100;
  const manque = (id, k) => Math.round((cSalStaff(id, k) - cSalStaff(id) - libre) * 100) / 100;
  return `<h3>Ton staff, payé par le club ${libre > .004 ? `<b class="up">· il reste ${esc(sous(libre))}</b>` : '· tout est engagé'}</h3>
    ${S.staffNote ? `<div class="dit">${esc(S.staffNote)}</div>` : ''}
    <div class="lgs">${C_STAFF.map(c => { const n = cNivStaff(c.id), p = pers(c.id), haut = n < C_STAFF_MAX && !cAGrandi(c.id), ok = haut && cPeutStaff(c.id, n + 1);
      return `<div class="lg staff"><details><summary><span>${esc(c.ico)} <b>${esc(p.nom)}</b> <span class="etoiles">${cEtoiles(n)}</span><br><i>${esc(maj1(c.role))} : ${esc(cQuoiStaff(c, n))}${p.absent || p.lien < G_SUIT ? ` · ${esc(p.absent ? 'absent' : gMotLien(p))}` : ''}</i></span></summary>
          <p class="sub">${esc(p.prenom)} s'en irait, là ${esc(gAns(p))}, et les autres s'en souviendraient.</p>
          ${c.niv.map((nom, i) => { const k = i + 1; if (k === n) return '';
            return `<div class="rang-staff"><span><span class="etoiles">${cEtoiles(k)}</span> ${esc(nom)}<br><i>${esc(sous(cSalStaff(c.id, k)))} par an</i></span>${
              cPeutStaff(c.id, k) ? `<button class="btn ghost mini" onclick="cRemplacerStaff('${c.id}',${k})">Le prendre</button>`
                : `<i class="non">il manque<br>${esc(sous(manque(c.id, k)))}</i>`}</div>`; }).join('')}</details>
        ${ok ? `<button class="btn mini" title="${esc(cQuoiStaff(c, n + 1))}" onclick="cMonterStaff('${c.id}')">⬆️ ${esc(sous(cSalStaff(c.id, n + 1)))}</button>` : haut ? `<i class="non">⬆️ il manque<br>${esc(sous(manque(c.id, n + 1)))}</i>` : ''}</div>`; }).join('')}</div>`;
}
/* ========== LA BOUTIQUE, À L'ÉCRAN ==========
   Un seul bloc, deux endroits : la trêve d'hiver et l'écran de la vie en juin. Il
   montre ce qu'on a déjà, puis ce qui est en vente — et il **grise** ce qu'on ne peut
   pas se payer au lieu de le cacher : savoir qu'un club de village coûte neuf ans de
   salaire est une information. */
function cVieBandeau(saison, label){
  const v = S.vie || {};
  return vieBandeauHTML({ saison, saisonLabel: label,
    possede: [...CBOUTIQUE.filter(c => aCAchat(c.id)).map(c => ({ ico:c.ico, nom:c.nom })),
      ...CPETITES.filter(c => aCPetite(c.id)).map(c => ({ ico:c.ico, nom:c.nom }))],
    construit: (v.chantiers || []).filter(x => !x.coule)
      .map(x => ({ ico:(CCHANTIERS.find(c => c.id === x.id) || {}).ico || '✅', nom:x.nom })) });
}
function cBoutiqueHTML(){
  const ch = ((S.vie || {}).chantiers) || [];
  const art = (c, q, prise, onclick, suffixe) => ({ html: articleHTML(c, q, prise, onclick, suffixe), pris: prise, ok: !prise && q <= (S.argent || 0) });
  return `<h3>La boutique</h3>
    ${rayonHTML("Pour six mois", CPETITES.filter(c => c.id !== 'langue' || cAEtranger() || aCPetite(c.id)).map(c => art(c, cCout(c), aCPetite(c.id), `cAcheterPetite('${c.id}')`,
      aCPetite(c.id) ? `${c.quoi} — ${motReste(c.id)}` : null)))}
    ${rayonHTML("Tes gens à toi, payés chaque année", CBOUTIQUE.map(c => aCAchat(c.id)
      ? art({ ico:c.ico, nom:pers(c.id).nom }, 0, true, null, `${gFiche(c.id)} — ${c.quoi}`)
      : { pris:false, ok: cCoutGens(c) <= (S.argent || 0), html: articleHTML({ ...c, dit: c.dit.filter(d => d.c !== 'risk').concat({ c:'risk', t:`💰 ${sous(cCoutGens(c))} aujourd'hui, jusqu'en juin` }) },
          cCoutGens(c), false, `cAcheter('${c.id}')`, null, `${sous(c.prix)} par an`) }))}
    ${rayonHTML("Ce qui restera après", CCHANTIERS.map(c => { const d = ch.find(x => x.id === c.id);
      return art(c, coutChantier(c), !!d, `cChoisirVie('${c.id}')`,
        d ? `depuis ${d.annee}${d.coule ? ' — a coulé' : ''}` : null); }))}`;
}
/* ========== LA TRÊVE D'HIVER ==========
   Le seul moment où l'on souffle au milieu de la saison. On y lit la demi-saison, la
   boutique ouvre, et on décide de quinze jours — puis le mercato s'ouvre derrière. */
function ecranCTreve(){
  const t = S.ctreve || {};
  const fait = !!t.fait;
  const cl = classementTrie();
  const pos = cl.findIndex(e => e.nom === S.club.nom) + 1;
  return `<div class="card no-sticky">
    ${cVieBandeau(S.avance || 0, "Versé à la trêve")}
    <div class="big-ico">${fait ? '📋' : '❄️'}</div>
    <h2>${fait ? esc(t.fait.nom) : "Quinze jours"}</h2>
    ${fait ? causerHTML(t.suite) : ''}
    <div class="stats">
      <div><div class="v">${pos}ᵉ</div><div class="k">à la trêve</div></div>
      <div><div class="v">${S.stats.v}-${S.stats.n}-${S.stats.d}</div><div class="k">v-n-d</div></div>
      <div><div class="v">${S.stats.bp}:${S.stats.bc}</div><div class="k">buts</div></div>
    </div>
    ${pucesHTML([{ ico:'🫁', mot:'les jambes', nom:'Les jambes', t:cDireJambes() }, { ico:'🏋️', mot:'la condition', nom:'La condition', t:cDireCondition() }])}
    ${fait ? '' : `<h3>Ce que tu fais de la trêve</h3>
      ${CTREVE.map(x => optHTML(x.ico, x.nom, null, x.dit, `cChoisirTreve('${x.id}')`)).join('')}`}
    ${t.suiteAchat ? noteHTML(t.suiteAchat) : ''}
    ${cBoutiqueHTML()}
    ${fait ? `<div class="btn-row"><button class="btn ghost" onclick="ouvrirJournal()">📓 Le journal</button>
      <button class="btn" onclick="cFinirTreve()">La reprise →</button></div>` : ''}
  </div>`;
}
function ecranCVie(){
  const v = S.vie || { chantiers:[] };
  const fait = !!v.fait;
  const primes = v.primes || [];
  return `<div class="card no-sticky">
    ${cVieBandeau(v.gagne || 0, "Cette saison")}
    <div class="big-ico">${fait ? '🤝' : '🏡'}</div>
    <h2>${fait ? esc(v.fait.nom) : "Ce que tu fais de tout ça"}</h2>
    ${fait ? causerHTML(v.suite) : ''}
    <div class="dit">${lisHTML([{ ico:'🏡', s:direProches() }, primes.length && { ico:'💶', s:`Tes primes : ${primes.join(', ')}.` }])}</div>
    ${gensEteHTML()}
    ${v.suiteAchat ? noteHTML(v.suiteAchat) : ''}
    ${fait ? `${cBoutiqueHTML()}
        <div class="btn-row"><button class="btn ghost" onclick="ouvrirJournal()">📓 Le journal</button>
        <button class="btn" onclick="cFinirVie()">La saison qui vient →</button></div>`
      : `<h3>Et cette année</h3>
        ${CVIE_CHOIX.map(c => optHTML(c.ico, c.nom, null,
          CPART_VIE[c.id] ? ditAvecPrix(c.dit, prixVie(CPART_VIE[c.id], S.salaire).q) : c.dit,
          `cChoisirVie('${c.id}')`,
          cDireLasse(`vie/${c.id}`))).join('')}
        ${cBoutiqueHTML()}`}
  </div>`;
}
/* CE QU'IL RESTE QUAND LE BANC S'ARRÊTE : le même bloc que côté joueur·euse, parce
   que c'est la même question — une carrière doit laisser une trace. */
function cVieFinaleHTML(){
  const v = S.vie || { chantiers:[] };
  const traces = (v.chantiers || []).filter(x => !x.coule);
  return `<div class="bloc ${traces.length ? 'gagne' : ''}"><span class="i">🏡</span><div>
    <h4>Ce que tu laisses</h4>
    ${traces.length ? `<div class="mvts" style="margin:0 0 6px">${traces.map(x => `<div class="in">
      <span class="i">${esc((CCHANTIERS.find(y => y.id === x.id) || {}).ico || '✅')}</span>
      <span><b>${esc(x.nom)}</b> <i>${esc(x.trace || '')}</i></span></div>`).join('')}</div>`
      : `<p class="narr" style="margin:0 0 6px">Des feuilles de match, et c'est tout.</p>`}
    <p class="sub" style="margin:0">${esc(sous(S.argent || 0))} de côté · ${esc(direProches())}</p>
  </div></div>`;
}
function ecranCCarriere(){
  const c = S.carriere || { saisons:0, clubs:[], annees:[], titres:0, coupes:0, europes:0, montees:0, virages:0 };
  return `<div class="card no-sticky">
    <div class="step">${S.annee} · ${S.moi.age} ans · c'est fini</div>
    <div class="big-ico">🏁</div>
    <h2>Ce qu'il restera</h2>
    <p class="narr">${esc(S.fin && S.fin.raison === 'tu as raccroché'
      ? "Tu as rendu le survêtement au moment que tu avais choisi. Peu de bancs se quittent comme ça."
      : S.fin && S.fin.raison === "personne n'a rappelé"
      ? "Personne n'a rappelé. Un banc ne se reprend pas quand on veut."
      : "Tu as fait le tour.")}</p>
    <div class="stats">
      <div><div class="v">${c.saisons}</div><div class="k">saisons</div></div>
      <div><div class="v">${c.clubs.length}</div><div class="k">clubs</div></div>
      <div><div class="v">${c.titres}</div><div class="k">titres</div></div>
      <div><div class="v">${c.coupes}+${c.europes}</div><div class="k">coupes</div></div>
      <div><div class="v">${c.virages || 0}</div><div class="k">fois remercié</div></div>
    </div>
    ${debutFinalHTML()}
    ${filFinalHTML()}
    ${arFinalHTML()}
    ${cVieFinaleHTML()}
    ${gensFinalHTML()}
    <h3>Saison par saison</h3>
    ${parcoursLignes()}
    <p class="sub">Les clubs : ${esc(c.clubs.join(', ')) || '—'}.</p>
    ${(c.pays || []).length > 1 ? `<p class="sub">Les pays : ${(c.pays || [])
      .map(p => `${(PAYS[p] || {}).dr || ''} ${esc(nomPays(p).replace(/^(la |l')/, ''))}`).join(' · ')}.</p>` : ''}
    <div class="btn-row"><button class="btn ghost" onclick="ouvrirJournal()">📓 Le journal</button>
      <button class="btn" onclick="recommencer()">Un autre parcours</button></div>
  </div>`;
}

/* ---------------- la création d'un entraîneur·euse ---------------- */
function cCreationHTML(){
  if (ETAPE === 0) return `<div class="card">
    <div class="step">Création · étape 1 sur 3</div>
    <h2>Qui tu es, et quand</h2>
    <p class="narr">Un nom, une époque. Le club, on te le donnera — et ce ne sera pas le meilleur.</p>
    <h3>Ton nom</h3>
    <input id="nom" class="txt" placeholder="Ton nom" value="${esc(NEW.nom)}" maxlength="24">
    <h3>Ton époque</h3>
    ${ANNEES.map(e => `<button class="opt${NEW.annee === e.a ? ' on' : ''}" onclick="setAnnee(${e.a})"><span class="ico">${e.ico}</span><span><b>${e.nom}</b><span class="sub">${esc(e.sub)}</span></span></button>`).join('')}
    <div class="btn-row"><button class="btn ghost" onclick="etape(-1)">Retour</button>
      <button class="btn" onclick="etape(1)">Continuer</button></div>
  </div>`;
  if (ETAPE === 1) return `<div class="card">
    <div class="step">Création · étape 2 sur 3</div>
    <h2>D'où tu viens</h2>
    <p class="narr">Un entraîneur·euse arrive toujours de quelque part, et le vestiaire le sait avant toi.</p>
    ${CORIGINES.map((o, i) => optHTML('📋', o.nom, o.sous, cOrigineDit(o), `cSetOrigine(${i})`)).join('')}
    <div class="btn-row"><button class="btn ghost" onclick="etape(0)">Retour</button></div>
    <p class="sub">Une qualité et un défaut seront tirés au sort : tu ne les choisis pas, et ils te tiendront tout le parcours.</p>
  </div>`;
  if (NEW.bureau == null) NEW.bureau = Math.floor(Math.random() * D_BUREAU.length);
  return `<div class="card scene s-bureau">
    <div class="step">Création · étape 3 sur 3</div>
    <div class="lieu"><span>🏛️</span>Le bureau du président</div>
    <h2>« Pourquoi vous êtes là ? »</h2>
    ${causerHTML(D_BUREAU[NEW.bureau])}
    ${CAMBITIONS.map((a, i) => { const x = D_BUREAU_L[a.id]; return optHTML(x.ico, x.l, x.sub, [{ c:'neutre', t:x.dit }], `cSetAmbition(${i})`); }).join('')}
    <div class="btn-row"><button class="btn ghost" onclick="etape(1)">Retour</button></div>
  </div>`;
}
function cOrigineDit(o){
  const d = [];
  Object.entries(o.axes).forEach(([a, v]) => d.push({ c: v > 0 ? 'foot' : 'risk', t: `${v > 0 ? '▲' : '▼'} ${CAXE_NOM[a]}` }));
  Object.entries(o.liens || {}).forEach(([k, v]) => d.push({ c: v > 0 ? 'foot' : 'risk', t: `${v > 0 ? '▲' : '▼'} ${CLIEN_NOM[k] || k}` }));
  return d;
}
function cSetOrigine(i){ NEW.origine = CORIGINES[i]; ETAPE = 2; rendre(); }
function cSetAmbition(i){
  NEW.ambition = CAMBITIONS[i];
  if (!NEW.nom) NEW.nom = "Le coach";
  cNouvellePartie({ nom:NEW.nom, annee:NEW.annee, origine:NEW.origine, ambition:NEW.ambition });
  S.apresCoeur = 'debut'; S.ecran = 'coeur'; sauver();
  rendre();
}
