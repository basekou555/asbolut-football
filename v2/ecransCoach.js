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
    cmercato:"Mercato", cvie:"La vie", cprepa:"Pr\u00e9paration",
    ccarriere:"Fin du parcours", cappel:"Un appel", journal:"Le journal" }[S.ecran];
  const pos = hors ? 0 : cPlace();
  return `<div class="top">
    <div><div class="who">${esc(S.moi.nom)}</div>
      <div class="sub">Entraîneur·euse · ${esc(S.club.nom)} · ${S.moi.age} ans</div></div>
    <div class="meta">${S.annee}${hors ? '' : `-${S.annee + 1}`}<br>${hors
      ? esc(hors) : `${ordinal(Math.min(S.journee + 1, JOURNEES))} journée sur ${JOURNEES}`}
      <br>${hors ? (S.carriere ? `${S.carriere.saisons} saison${S.carriere.saisons > 1 ? 's' : ''}` : '')
        : `${ordinal(pos)} · objectif ${cOrd(S.objectif)} · ${abrDivision()}`}
      <br><button class="rap" onclick="ouvrirParties()" title="Mes parties">📁</button> ${boutonAide()}<button class="rap" onclick="ouvrirRapport()" title="Signaler un problème">⚠</button></div>
  </div>`;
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
function cSituationHTML(ouvert){
  SIT_COLLECT = [];
  const gens = CLIENS_VUS.map(k => celSit(CLIEN_ICO[k], CLIEN_NOM[k], cDire(k), k, cPourquoi(k))).join('');
  const maLigne = k => `${LIGNE_NOM[k]} : ${minuscule(direLigne(k))} ${direTendance(k)}`;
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
      "C'est ce que l'équipe produira samedi — et ce qu'une semaine chargée coûte."),
    celSit('🏥', "Le groupe", cDireInfirmerie(), 'grp', null),
    celSit('📈', "La dynamique", direDynamique(S.club.nom), 'dyn', POURQUOI_DYN),
    celSit('📋', "L'objectif", cDireObjectif(), 'obj',
      cPourquoi('president')),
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
      "Il se dépense à la trêve d'hiver et en juin, et ce qu'on garde se paie chaque année."),
    celSit('🧑‍🏫', "Ton staff",
      C_STAFF.map(c => `${c.ico} ${pers(c.id).nom} ${'★'.repeat(cNivStaff(c.id))}${pers(c.id).absent ? ' (absent)' : pers(c.id).lien < G_SUIT ? ' (regarde ailleurs)' : ''}`).join(' · '), 'stf',
      `Payé par le club, sur une enveloppe de ${sous(cEnveloppeStaff())} par an. Tu le revois à la préparation de l'été.`),
    st.length || pt.length ? celSit('🛎️', "Payé de ta poche",
      st.map(c => `${c.ico} ${minuscule(c.quoi)}`)
        .concat(pt.map(c => `${c.ico} ${minuscule(c.quoi)}`)).join(' · '), 'poche',
      "Ce que tu t'offres à toi : l'attaché de presse, l'agent, et ce qui ne dure que six mois.") : '',
    celSit('✍️', "Ton contrat", cContratReste() > 1
      ? `${sous(S.salaire || 0)} par an, jusqu'en juin ${S.annee + cContratReste()}.`
      : `${sous(S.salaire || 0)} par an. Il finit en juin.`, 'ctr',
      cContratReste() > 1 ? "Viré avant la fin, le club te doit une indemnité ; un autre club devra te racheter."
        : "Un an avant la fin, le club prolonge ou ne propose rien. Le président décide."),
    tr.length ? celSit('🏗️', "Ce que tu as bâti", tr.map(x => x.nom).join(' · '), 'ch',
      "C'est la seule chose du parcours qui te survit.") : '',
  ].filter(Boolean).join('');
  return sitCourte(`
    <div class="sitHead">Autour de toi</div><div class="sit">${gens}</div>
    <div class="sitHead">Ton équipe</div><div class="sit">${equipe}</div>
    <div class="sitHead">En dehors du terrain</div><div class="sit">${hors}</div>
    <div class="lineHead">Les trois lignes<span>Leur moyenne est l'entente du vestiaire, et elle entre dans la force de l'équipe.</span></div>
    <div class="sit">${LIGNES.map(k => celSit(
      { def:'🛡️', mil:'🧭', att:'🎯' }[k], LIGNE_NOM[k], maLigne(k), k,
      ENJEU_LIGNE_COACH[k])).join('')}</div>`);
}
/* TON MÉTIER SE LIT EN JUIN (28/12/2026) : les quatre axes changent de phrase moins d'une
   fois toutes les deux saisons, donc ils étaient du bruit chaque semaine. Au bilan, ils
   disent aussi ce que l'année a fait bouger (`an0`, la photo d'août). */
function cMetierHTML(){
  const a0 = S.moi.an0 || {};
  return `<h3>Ton métier</h3><div class="sit">${CAXES.map(a => {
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
  const p = m.prep; if (!p || !STYLES_ADV[p.style]) return '';
  const r = STYLES_ADV[p.style].rep[p.k];
  const bn = m.evs.filter(e => e.type === 'but' && e.nous).length;
  const be = m.evs.filter(e => e.type === 'but' && !e.nous).length;
  let t;
  /* Un plan défensif se juge à ce qu'on attendait d'eux, pas à un « un but au plus » fixe :
     mesuré, un club du bas de tableau ne le tenait que 39 % des fois avec le bon plan, donc
     l'écran disait « l'exécution, non » à presque chaque bonne lecture. */
  const tient = Math.max(1, Math.round((m.lam && m.lam.e) || 1));
  if (p.bon) t = (r.def ? be <= tient : bn >= 1) ? `✅ ${r.ok}` : "🤷 Le plan était le bon ; l'exécution, non.";
  else t = `❌ ${r.ko}` + (p.pari ? " Le pari s'est retourné contre nous." : '') + (bn > be ? " Le match s'est gagné ailleurs." : '');
  const staff = p.suivi ? (p.bon ? '' : " Ton analyste s'était trompé.") : (p.bon ? " Tu as eu raison contre ton analyste." : '');
  return `<p class="narr" style="margin-top:6px">${esc(t + staff)}</p>`;
}
/* ---------------- la semaine ---------------- */
/* TROIS FAMILLES DE CHOIX (21/12/2026) : préparer samedi, avancer un chantier,
   souffler. L'adversaire a sa fiche juste en dessous (sa manière de jouer, qui est
   ce qu'on prépare) ; la carte de la semaine dit ce que ton staff en pense, en une
   ligne, et ce que chaque choix coûte en jambes. */
function ecranCSemaine(){
  const adv = adversaire(S.journee);
  const entete = adv.dom ? `${S.club.nom} reçoit ${adv.nom}` : `${S.club.nom} se déplace à ${adv.nom}`;
  const info = matchAnnexe(S.journee), merc = !!info;
  const p = cPrepSem(), st = STYLES_ADV[p.style], ch = cCh();
  const jeunes = cNouveauxChantier();
  const coutPrep = Math.round(C_PREP_FR * (merc ? C_PREP_COUPE : 1));
  const prep = st.rep.map((r, k) => optHTML(k === p.hint ? '👉' : '▸', r.l, r.s,
    [r.pari ? { c:'risk', t:"🎲 pari : beaucoup, ou ça se retourne" } : { c:'foot', t:"🛡️ sûr : un peu, même à côté" },
     { c:'risk', t:`🫁 ${merc ? 'très lourd, avec mercredi' : 'lourd en jambes'}` }],
    `cChoisirSemaine('prep${k}')`)).join('');
  const club = cStyleClub(adv.nom);
  const origine = p.style === club.adn ? "C'est leur jeu, depuis toujours." : `C'est la touche de ${p.coach}, leur entraîneur.`;
  const conseilCh = (cConseil() || {}).ch;
  const carteCh = c => {
    const l = ch[c.id] || 0, nomC = (c.id === 'style' ? `Notre style : ${STYLES_ADV[cStrat().s].nom}` : c.nom) + (c.id === conseilCh ? ' 🧢' : '');
    const quoi = c.id === 'jeune' && jeunes.length
      ? `${etListe(jeunes.map(j => j.nom))} : ${jeunes.length > 1 ? 'ils prennent' : 'il prend'} confiance, leur ligne ${jeunes.length > 1 ? 'les' : 'le'} trouve mieux, et un jeune peut progresser` : c.quoi;
    return optHTML(c.id === 'style' ? STYLES_ADV[cStrat().s].ico : c.ico, nomC, quoi, chantierDits(l),
      c.id === 'jeune' && !jeunes.length ? null : `cChoisirSemaine('ch:${c.id}')`,
      c.id === 'jeune' && !jeunes.length ? "Tout le monde est installé dans ton groupe." : null);
  };
  /* ON NE MONTRE QUE CE QUI DEMANDE UNE SÉANCE (28/12/2026) : les deux chantiers en cours
     les plus avancés et ceux qui vont retomber. Le reste s'ouvre d'un clic, avec ce qui
     tient tout seul écrit dessus. Rien de commencé : tout est là. */
  const nv = c => ch[c.id] || 0;
  const enCours = CTRAVAUX.filter(c => nv(c) >= 8 && nv(c) < C_CH_PALIER).sort((a, b) => nv(b) - nv(a)).slice(0, 2);
  const montres = CTRAVAUX.filter(c => c.id === conseilCh || enCours.includes(c) || nv(c) >= C_CH_PALIER && semainesAuDessus(nv(c)) <= 2);
  const plies = CTRAVAUX.filter(c => !montres.includes(c)), tiennent = plies.filter(c => nv(c) >= C_CH_PALIER);
  const travaux = !CTRAVAUX.some(c => nv(c) >= 8) ? CTRAVAUX.map(carteCh).join('')
    : montres.map(carteCh).join('') + (plies.length ? `<details class="fold"${montres.length ? '' : ' open'}><summary>Les autres chantiers <i>${
      tiennent.length ? esc(etListe(tiennent.map(c => minuscule(c.nom))) + (tiennent.length > 1 ? ' tiennent seuls' : ' tient seul')) : plies.length + ' à lancer'}</i></summary>${
      plies.map(carteCh).join('')}</details>` : '');
  return `${cSituationHTML(true)}
  <div class="card">
    <div class="step">${merc ? "Deux matchs cette semaine" : esc(entete)}</div>
    <h2>Ta semaine</h2>
    ${programmeHTML(adv)}
    ${S.tribune ? `<div class="lack"><b>Tu es suspendu de banc.</b> Tu suivras le match depuis la tribune : tes décisions passeront moins bien.</div>` : ''}
    ${gensMotHTML()}
    <p class="sub" style="margin:0 0 4px">🫁 ${esc(cDireJambes())}<br>⚖️ ${esc(merc ? cDireFavori({ ...advMer(info), dom: info.dom }, true) + ' Les jambes de mercredi seront celles de samedi.' : cDireFavori(adv))}</p>
    ${cCompoHTML(merc)}
    <h3 style="margin-top:12px">Préparer samedi${merc ? ` contre ${esc(adv.nom)}` : ''}</h3>
    <p class="sub" style="margin:-2px 0 6px">${st.ico} ${esc(st.t)} ${esc(origine)} <br>🎥 <b>${esc(pers('analyste').nom)}, ton analyste :</b> ${esc(st.rep[p.hint].staff)} ${esc(cDireStaffFiable())}</p>
    ${duelHTML(adv, false)}
    ${prep}
    <h3 style="margin-top:12px">Avancer un chantier</h3>
    ${cConseilChantierHTML()}
    ${travaux}
    <h3 style="margin-top:12px">Récupérer</h3>
    ${optHTML('🧊', "Une semaine de récupération", "Soins, bains froids, séances légères : tout tourne autour des jambes.",
      [{ c:'foot', t:"🫁 les jambes reviennent" }, { c:'risk', t:"rien de construit" }], `cChoisirSemaine('repos')`)}
  </div>
  ${ficheAdvHTML(adv, cConnaitreAdvHTML(adv.nom))}
  ${effectifHTML()}${liensJournal()}`;
}
/* Ce qu'une pastille de chantier dit : où il en est, et la seule chose utile à savoir
   pour décider — combien de séances avant qu'il paie, ou combien de temps il tient seul. */
function chantierDits(l){
  if (l < 8) return [{ c:'neutre', t:motChantier(l) }, { c:'foot', t:`opérationnel en ${seancesPourPalier(l)} séances d'affilée` }];
  if (l < C_CH_PALIER){ const n = seancesPourPalier(l);
    return [{ c:'risk', t:motChantier(l) }, { c:'foot', t:`opérationnel dans ${n} séance${n > 1 ? 's' : ''}` }]; }
  const n = semainesAuDessus(l);
  return [{ c:'foot', t:`✅ ${motChantier(l)}` },
    { c: n <= 2 ? 'risk' : 'neutre', t: n <= 2 ? "à entretenir cette semaine" : `tient seul ${n} semaines` }];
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
  <p class="sub" style="margin:-2px 0 6px">${A.ico} <b>Leur ADN : ${esc(A.nom)}.</b> ${T.ico} Leur entraîneur, ${esc(r.coach)} (${depuis}), y ajoute ${esc(T.nom)}.${r.ex ? ' <b>C\'était ton adjoint : il connaît tes plans, préparer samedi rapporte moins. Mais ton analyste connaît les siens.</b>' : ''}</p>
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
function cCompoHTML(mer){
  const c = cCompoDe(mer), info = matchAnnexe(S.journee), jour = mer ? 'mercredi' : 'samedi';
  const noms = l => etListe(l.map(x => x.nom));
  const sam = cOnzeCompo(c.id, !!mer);
  const cuits = cCuits(sam.onze);
  const attend = S.equipe.filter(j => j.poste !== 'G' && dispoDe(j) && cAttend(j) >= C_ATT_MIN && !sam.onze.some(x => x.nom === j.nom)).sort((x, y) => cAttend(y) - cAttend(x));
  const rien = sam.inn.length ? '' : c.id === 'attente' ? "Personne n'attend depuis assez longtemps : ton onze le plus fort joue." : c.id === 'forme' ? "Les plus en forme sont déjà les plus forts."
    : c.id === 'mercredi' ? "Aucun de tes titulaires n'a de remplaçant reposé à son poste." : '';
  const conseil = (cConseil() || {}).onze;
  return `<h3 style="margin-top:12px">Ton onze${info ? ` de ${jour}` : ''}</h3>
  <div class="tris">${CCOMPOS.filter(x => !x.mer || info && !mer).map(x => `<button class="tri${x.id === c.id ? ' on' : ''}" onclick="cChoisirCompo('${x.id}', ${!!mer})">${x.ico} ${esc(x.nom)}${x.id === conseil ? ' 🧢' : ''}</button>`).join('')}</div>
  <div class="sub" style="margin:-4px 0 0">${esc((mer && c.ditMer) || c.dit)}
    ${sam.inn.length ? `<div>Entre${sam.inn.length > 1 ? 'nt' : ''} ${esc(noms(sam.inn))}. Souffle${sam.out.length > 1 ? 'nt' : ''} ${esc(noms(sam.out))}.</div>` : ''}
    ${mer ? `<div><b>Celui de samedi se choisit après ce match.</b></div>` : ''}
    ${sam.onze.length < 11 ? `<div>Il te manque un homme à un poste : un autre dépannera.</div>` : ''}
    ${rien ? `<div>${rien}</div>` : ''}
    ${attend.length ? `<div>⏳ ${attend.length > 1 ? 'Attendent' : 'Attend'} leur tour : ${attend.slice(0, 3).map(j => `${esc(j.nom)} (${cAttend(j)} matchs)`).join(', ')}${attend.length > 3 ? `, et ${attend.length - 3} autre${attend.length > 4 ? 's' : ''}` : ''}.</div>`.replace('Attend leur', 'Attend son') : ''}
    ${mer ? '' : cParolesHTML(sam)}
    ${cuits.length ? `<div>🪫 ${cuits.length > 3 ? `${cuits.length} titulaires enchaînent, dont ${esc(noms(cuits.slice(0, 3)))}` : `${esc(noms(cuits))} enchaîne${cuits.length > 1 ? 'nt' : ''}`} : moins bon${cuits.length > 1 ? 's' : ''} ${jour}, et plus près de la blessure.</div>` : ''}
    ${cConseilOnzeHTML()}
  </div>`;
}
/* ---------------- comment on joue ---------------- */
/* Quatre fois par saison. Ce qui fait hésiter est écrit sur chaque carte : ce que le
   calendrier en dit, où on en est, qui dans le groupe est fait pour ça, et ce que ça coûte. */
function ecranCStrat(){
  const st = cStrat(), l = cProchains(), onzeDe = id => cBase(id).onze.filter(x => x.poste !== 'G');
  const titre = S.journee === 0 ? "Comment on joue cette saison" : "On continue comme ça ?";
  const dur = l.slice().sort((a, b) => b.force - a.force)[0];
  const carte = id => {
    const x = STYLES_ADV[id], b = cBilanStyle(id, l), v = cNivStyle(id), n = onzeDe(id).filter(j => vaDansStyle(j.nom, id)).length, ici = id === st.s;
    const cal = b.bat - b.perd;
    return optHTML(x.ico, maj1(x.nom) + (ici ? ' · notre style' : ''),
      `Bat ${STYLE_BAT[id].map(k => STYLES_ADV[k].nom).join(' et ')}.`,
      [{ c: cal > 0 ? 'foot' : cal < 0 ? 'risk' : 'neutre', t:`📅 ${b.bat} adversaire${b.bat > 1 ? 's' : ''} à son goût, ${b.perd} qui le bat${b.perd > 1 ? 'tent' : ''}` },
        { c: v >= C_CH_PALIER ? 'foot' : ici ? 'neutre' : 'risk', t: v >= 80 ? "✅ ça tourne tout seul" : v >= C_CH_PALIER ? "✅ le groupe le maîtrise" : v >= 42 ? "🔧 à moitié en place" : "🔧 presque tout à construire" },
        { c: n >= 5 ? 'foot' : n <= 2 ? 'risk' : 'neutre', t:`🧩 ${n} titulaire${n > 1 ? 's' : ''} fait${n > 1 ? 's' : ''} pour ça` },
        { c:'risk', t: STYLE_PRIX[id].t }], `cChoisirStrat('${id}')`);
  };
  return `${cSituationHTML(true)}<div class="card">
    <div class="step">${S.journee === 0 ? `Saison ${S.annee}` : `${ordinal(S.journee + 1)} journée`} · la stratégie</div>
    <h2>${titre}</h2>
    <p class="narr">Pour les ${l.length} prochains matchs de championnat. Le plus gros morceau : ${esc(dur.nom)}, ${esc(STYLES_ADV[styleDe(cStyleClub(dur.nom).adn)].nom)}. Changer de style, c'est repartir de plus bas, et l'ancien s'oublie peu à peu.</p>
    ${[st.s, ...STYLES_JEU.filter(x => x !== st.s)].map(carte).join('')}
  </div>${effectifHTML()}${liensJournal()}`;
}
/* ---------------- entre les deux matchs de la semaine ---------------- */
function ecranCSamedi(){
  const adv = adversaire(S.journee), t = classementTrie().findIndex(e => e.nom === adv.nom) + 1;
  const absents = groupe().filter(x => !x.dispo).map(x => x.nom);
  return `<div class="card">
    <div class="step">Mercredi est joué · place à samedi</div>
    <h2>${esc(adv.dom ? `${adv.nom} vient chez vous` : `Vous allez chez ${adv.nom}`)}</h2>
    <p class="sub" style="margin:-4px 0 8px">Championnat${t ? ` · ${rangOrd(t)}` : ''}${S.seance ? ` · ta semaine : ${esc(minuscule(S.seance.nom))}` : ''}</p>
    <p class="sub" style="margin:0 0 4px">🫁 ${esc(cDireJambes())}<br>⚖️ ${esc(cDireFavori(adv))}${
      absents.length ? `<br>🩼 ${esc(etListe(absents))} ${absents.length > 1 ? 'manquent' : 'manque'}.` : ''}</p>
    ${cCompoHTML(false)}
    <div class="btn-row"><button class="btn" onclick="cPartirSamedi()">En route pour samedi</button></div>
  </div>${effectifHTML()}${liensJournal()}`;
}

/* ---------------- un arrêt ---------------- */
function ecranCArret(){
  const a = S.arret;
  return `<div class="card">
    <div class="step">${ordinal(S.journee + 1)} journée · la semaine</div>
    <div class="big-ico">💬</div>
    <h2>${esc(a.titre)}</h2>
    <p class="narr">${esc(a.texte)}</p>
    ${a.ici ? `<p class="narr plan">${esc(a.ici)}</p>` : ''}
    ${a.options.map((o, i) => optHTML('▸', o.l, null, o.dits, `cChoisirArret(${i})`,
      cDireLasse(`${a.id}/${i}`))).join('')}
  </div>${liensJournal()}`;
}

/* ---------------- une décision en cours de match ---------------- */
/* L'ÉCRAN DE MI-TEMPS ÉTAIT MORT EN 1.0 (cartographie du 26/09 : « `coachKickoff()`
   n'est plus appelé qu'en mode automatique, il n'existe aucune fonction de rendu et
   la table de dispatch ne le connaît pas — les quatre `HALFTIME_CHOICES` sont
   injouables »). Il revient, et il n'est plus seul. */
function ecranCMoment(){
  const m = S.match, f = m.moments[S.momentIdx];
  const sc = `${f.cx.nous} – ${f.cx.eux}`;
  return `<div class="card">
    <div class="step">${m.mer ? COMP_NOM[m.mer.c] + ' · ' : ''}${f.min}ᵉ minute · ${esc(S.club.nom)} ${sc} ${esc(m.adv.nom)}</div>
    <div class="big-ico">${f.ico}</div>
    <h2>${esc(f.titre)}</h2>
    <p class="narr">${esc(f.texte)}</p>
    ${cDireFace(m, f) ? `<p class="narr plan"><b>🔎 En face.</b> ${esc(cDireFace(m, f))}</p>` : ''}
    ${f.opts.map((o, i) => optHTML(o.plus != null ? '✨' : '⚡', o.l, null, o.dits, `cChoisirMoment(${i})`,
      cDireLasse(`${f.id}/${i}`))).join('')}
  </div>`;
}

/* ---------------- une consigne : la mi-temps, les changements ---------------- */
function ecranCConsigne(){
  const m = S.match, co = (m.consignes || []).find(c => !c.fait);
  if (!co) return ecranCMoment();
  // une partie arrêtée sur l'écran d'avant n'a pas les mêmes options : on les refait
  if (!(co.opts || []).length || co.opts.some(id => !cOptConsigne(co, id))){ cPreparerConsigne(m, co); if (!co.opts.length) co.opts = ['rien']; }
  const def = CCONSIGNES[co.k], sc = cScoreA(m, co.min);
  const nb = ['', 'un but', 'deux buts', 'trois buts', 'quatre buts'][Math.abs(sc.d)] || 'une montagne';
  const ctx = sc.d < 0 ? `Vous êtes menés de ${nb}.`.replace('de un', "d'un").replace('de une', "d'une") : sc.d === 0 ? "C'est à égalité."
    : `Vous menez de ${nb}.`.replace('de un', "d'un").replace('de une', "d'une");
  return `<div class="card">
    <div class="step">${m.mer ? COMP_NOM[m.mer.c] + ' · ' : ''}${co.min}ᵉ minute · ${esc(S.club.nom)} ${sc.n} – ${sc.e} ${esc(m.adv.nom)}</div>
    <div class="big-ico">${def.ico}</div>
    <h2>${esc(def.titre)}</h2>
    <p class="narr">${esc(ctx + ' ' + def.texte(co, m))}</p>
    ${(co.opts || []).map(id => { const o = cOptConsigne(co, id); if (!o) return '';
      return optHTML(o.ico, o.l, cSousConsigne(co, id), o.dits, `cChoisirConsigne('${id}')`); }).join('')}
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
  const tours = a.comp === 'coupe' ? TOURS_COUPE : TOURS_EURO;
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
  if (a.joue) return `<p class="narr">${suiteAnnexeHTML(a)}${esc(rot)}${esc(cMotMercredi(fr))}</p>`;
  return `<h3>Mercredi — ${COMP_NOM[a.comp]}</h3>
    <div class="bloc ${ton}"><span class="i">${ico}</span><div>
      <h4>${enTeteAnnexe(a, tours)}</h4>
      <p class="narr" style="margin:0">${suiteAnnexeHTML(a)}${esc(rot)}${esc(cMotMercredi(fr))}</p></div></div>`;
}
function ecranCResultat(){
  const m = S.dernier;
  const gauche = m.adv.dom ? S.club.nom : m.adv.nom, droite = m.adv.dom ? m.adv.nom : S.club.nom;
  const score = m.adv.dom ? `${m.bn} – ${m.be}` : `${m.be} – ${m.bn}`;
  const fin = S.journee + 1 >= JOURNEES;
  /* Le mercredi joué (le propriétaire, 23/12/2026 : « il faut qu'on puisse jouer le
     match à part entière aussi, comme les matchs du week-end ») : le même écran, sans
     ce qui n'appartient qu'au samedi — la semaine, le classement, ce que ça change. */
  const mer = !!m.mer;
  const toursM = mer ? (m.mer.c === 'coupe' ? TOURS_COUPE : TOURS_EURO) : null;
  const ligne = mer ? `${motScore(m)}${m.tab ? ' · tirs au but' : m.prolong ? ' · après prolongation' : ''}`
    : `${m.res === 'V' ? 'Victoire' : m.res === 'N' ? 'Match nul' : 'Défaite'} · ${cPlace()}ᵉ au classement`;
  return `<div class="card">
    <div class="step">${mer ? `Mercredi — ${COMP_NOM[m.mer.c]} · ${esc(toursM[m.mer.t])}` : `${ordinal(S.journee + 1)} journée · terminé`}</div>
    <div class="score"><span class="big">${score}</span><div><b>${esc(gauche)}</b> – ${esc(droite)}<br><span class="sub">${esc(ligne)}</span>${occMotHTML(m)}</div></div>
    ${mer ? cAnnexeHTML(m.slim ? { ...m.slim, joue: true } : null) : cAnnexeHTML(m.annexe)}
    ${!mer && (m.arret || m.seance) ? `<h3>Ta semaine</h3>
      ${m.arret ? `<p class="narr" style="margin-bottom:6px"><b>${esc(m.arret.titre)}</b> — tu as choisi : « ${esc(m.arret.choix)} ».${
        m.arret.suite ? ` ${esc(m.arret.suite)}` : ''}</p>` : ''}
      ${m.seance ? `<p class="narr">${esc(m.seance.texte)}</p>` : ''}${cPrepLigne(m)}` : ''}
    ${m.faits && m.faits.length ? `<h3>Ce que tu as décidé</h3>
      ${m.faits.map(f => `<div class="bloc${f.consigne ? '' : f.ok ? ' gagne' : ' perdu'}"><span class="i">${f.consigne ? '📋' : f.ok ? '✅' : '❌'}</span><div>
        <h4>${f.min}ᵉ · ${esc(f.titre)} — « ${esc(f.choix)} »</h4>
        <p class="narr" style="margin:0">${esc(f.t)}</p></div></div>`).join('')}` : ''}
    <h3>Le film du match</h3>
    <div class="tl">${filmHTML(m)}</div>
    ${m.notes && m.notes.length ? `<h3>Les notes du match</h3>
      ${notesHTML(m)}` : ''}
    ${m.reserveVue && m.reserveVue.length ? `<h3>Avec la réserve</h3>
      <div class="notes">${m.reserveVue.map(j => `<div>
        <span class="p">${j.poste}</span><span>${esc(j.nom)}</span>
        <span class="n">${virg(j.note)}</span></div>`).join('')}</div>` : ''}
    ${!mer && m.mvt && m.mvt.length ? `<h3>Ce que ça change</h3><div class="mvt">${m.mvt.map(x =>
      `<div><span class="${x.up ? 'up' : 'dn'}">${CLIEN_ICO[x.k] || LIEN_ICO[x.k] || '•'}</span><span>${esc(x.mot)}</span></div>`).join('')}</div>` : ''}
    <div class="btn-row">${mer ? `<button class="btn" onclick="cFinirMercredi()">Composer pour samedi</button>`
      : `<button class="btn" onclick="cApresMatch()">${fin ? "Le bilan de la saison" : "La semaine suivante"}</button>`}</div>
  </div>
  ${mer ? '' : classementHTML()}${liensJournal()}`;
}

/* ---------------- le bilan : le temps où l'on souffle ---------------- */
/* « La fin de saison est un écran-bilan — réussites, échecs, qui veut partir, qui
   veut rester, le club, le président, les supporters — pas une liste de plus »
   (le propriétaire, 21/09/2026). C'était la meilleure page de la 1.0. */
function ecranCBilan(){
  const b = S.bilan, ves = b.vestiaire;
  const ton = b.descente ? 'perdu' : b.montee || b.pos === 1 || b.atteint ? 'gagne' : '';
  return `<div class="card no-sticky">
    <div class="step">${S.annee}-${S.annee + 1} · ${esc(S.club.nom)} · c'est fini</div>
    <div class="big-ico">${b.pos === 1 ? '🏆' : b.descente ? '🪜' : b.atteint ? '✅' : '📉'}</div>
    <h2>${b.pos}ᵉ de ${esc(nomDivision(b.division))}</h2>
    <p class="narr">${b.atteint ? `L'objectif était ${cOrd(b.objectif)}. Il est tenu.`
      : `L'objectif était ${cOrd(b.objectif)}. Il ne l'est pas.`}${b.plus
      ? (b.plus.ok ? ` Et ${b.plus.quoi === 'coupe' ? 'la coupe' : "l'Europe"}, qu'il voulait en plus, est dans l'armoire.`
        : ` Il voulait ${b.plus.quoi === 'coupe' ? 'la coupe' : "l'Europe"} en plus. Elle n'est pas venue.`) : ''}${
      b.descente ? ` <b>Vous descendez.</b>` : b.montee ? ` <b>Vous montez.</b>` : ''}</p>
    <div class="stats">
      <div><div class="v">${b.v}</div><div class="k">victoires</div></div>
      <div><div class="v">${b.n}</div><div class="k">nuls</div></div>
      <div><div class="v">${b.dd}</div><div class="k">défaites</div></div>
      <div><div class="v">${b.bp}–${b.bc}</div><div class="k">buts</div></div>
      <div><div class="v">${b.decisions}</div><div class="k">décisions</div></div>
    </div>
    <div class="bloc ${ton}"><span class="i">🏛️</span><div><h4>Le président</h4>
      <p class="narr" style="margin:0">${esc(b.phrase)} <i>${esc(cDire('president'))}</i></p></div></div>
    ${b.ambition ? `<div class="bloc ${b.ambition.ok === true ? 'gagne' : b.ambition.ok === false ? 'perdu' : ''}">
      <span class="i">🎯</span><div><h4>Ce que tu étais venu chercher</h4>
      <p class="narr" style="margin:0">${esc(b.ambition.t)}</p></div></div>` : ''}
    ${(S.coupe.gagnee || S.euro.gagnee || (S.coupe.hist || []).length) ? `
      <div class="bloc ${S.coupe.gagnee || S.euro.gagnee ? 'gagne' : ''}"><span class="i">🏅</span><div><h4>Les coupes</h4>
        <p class="narr" style="margin:0">${[
          S.coupe.gagnee ? `<b>Vous gagnez la Coupe.</b>`
            : S.coupe.hist.length ? `Coupe : éliminés ${TOURS_COUPE[S.coupe.hist[S.coupe.hist.length - 1].t]}.` : '',
          S.euro.gagnee ? `<b>Et l'Europe.</b>`
            : S.euro.engage ? (S.euro.hist.length > 6
                ? `Europe : éliminés ${TOURS_EURO[S.euro.hist[S.euro.hist.length - 1].t]}.`
                : `Europe : sortis en phase de groupes.`) : ''
        ].filter(Boolean).join(' ')}</p></div></div>` : ''}
    ${cFinancesBilanHTML(b.fin)}
    <h3>Le film de l'année</h3>
    ${b.grand ? `<div class="bloc"><span class="i">⭐</span><div><h4>Le dernier soir</h4>
      <p class="narr" style="margin:0">${esc(b.grand)}</p></div></div>` : ''}
    ${b.oubli ? `<div class="bloc perdu"><span class="i">🌧️</span><div><h4>Le soir qu'on oublie</h4>
      <p class="narr" style="margin:0">${esc(b.oubli)}</p></div></div>` : ''}
    <h3>Le vestiaire</h3>
    ${ves.grandi ? `<div class="bloc gagne"><span class="i">🌱</span><div><h4>Il a grandi</h4>
      <p class="narr" style="margin:0">${esc(ves.grandi.nom)}, ${ves.grandi.age} ans, ${ves.grandi.nb} matchs${
        ves.grandi.moy == null ? '' : ` à ${virg(ves.grandi.moy)} de moyenne`}.</p></div></div>` : ''}
    ${ves.reste ? `<div class="bloc"><span class="i">⚓</span><div><h4>Celui sur qui tu as construit</h4>
      <p class="narr" style="margin:0">${esc(ves.reste.nom)} : ${ves.reste.nb} matchs${
        ves.reste.moy == null ? '' : `, ${virg(ves.reste.moy)} de moyenne`}.</p></div></div>` : ''}
    ${ves.part ? `<div class="bloc perdu"><span class="i">🚪</span><div><h4>Celui qui veut partir</h4>
      <p class="narr" style="margin:0">${esc(ves.part.nom)}, ${ves.part.age} ans, ${ves.part.nb} match${ves.part.nb > 1 ? 's' : ''}. Il n'attendra pas une saison de plus.</p></div></div>` : ''}
    ${(l => l.length ? `<div class="bloc perdu"><span class="i">🚪</span><div><h4>Ils s'en vont en juin</h4>
      <p class="narr" style="margin:0">${esc(etListe(l.map(j => `${j.nom} (${cReste(j) <= 1 ? 'libre' : 'sous contrat, à moitié prix'})`)))}.</p></div></div>` : '')((S.equipe || []).filter(j => j.partJuin))}
    ${(S.vie && (S.vie.chantiers || []).length) ? `<div class="bloc"><span class="i">🏡</span><div>
      <h4>En dehors du terrain</h4><p class="narr" style="margin:0">${(S.vie.chantiers || []).map(x =>
        esc(x.nom) + (x.coule ? ' (a coulé)' : '')).join(' · ')}. <i>${esc(direProches())}</i></p></div></div>` : ''}
    ${cMetierHTML()}
    ${parcoursHTML()}
    <div class="btn-row"><button class="btn ghost" onclick="ouvrirJournal()">📓 Le journal</button>
      <button class="btn" onclick="cOuvrirEte()">L'été →</button></div>
  </div>
  ${effectifHTML()}${classementHTML()}`;
}
/* CE QUE LA SAISON RAPPORTE AU CLUB (le propriétaire, 22/12/2026) : chaque objectif,
   tenu ou non, et ce que ça fait à la masse salariale et au budget de l'été prochain.
   Sans cet écran, la règle existerait sans qu'on la voie. */
function cFinancesBilanHTML(f){
  if (!f || !f.lignes) return '';
  const tenus = f.lignes.filter(x => x.d >= 0).length, n = f.lignes.length;
  const ton = tenus === n ? 'gagne' : tenus === 0 ? 'perdu' : '';
  const nom = { championnat:'Championnat', coupe:'Coupe', Europe:'Europe' };
  return `<div class="bloc ${ton}"><span class="i">💼</span><div><h4>Ce que la saison rapporte au club</h4>
    <div class="notes" style="margin:4px 0">${f.lignes.map(x => `<div><span class="p">${x.d >= 0 ? '✅' : '❌'}</span>
      <span class="n">${esc(nom[x.quoi] || x.quoi)} : ${esc(x.fait)}</span>
      <span class="r">objectif : ${esc(x.obj)}</span></div>`).join('')}</div>
    <p class="narr" style="margin:0">${tenus === n ? 'Tout est tenu' : tenus === 0 ? 'Rien n\'est tenu' : `${tenus} sur ${n}`} : ${
      esc(cMotFinances(f.capR, f.capAvant, f.budF))} l'été prochain.${f.staffF && f.staffAvant
      ? ` ${esc(cMotStaffF(f.staffF / f.staffAvant - 1))}` : ''}</p></div></div>`;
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
    <div class="step">L'été · ${etape}</div>
    ${onglets}
    <div class="big-ico">✍️</div>
    <h2>Ton club · ${esc(o.nom)}</h2>
    ${negoDitHTML()}${agentEchecHTML()}
    ${cibleHTML(o)}
    <p class="narr">${o.mode === 'agent' ? `${esc(o.nom)} te propose de prolonger : ${o.ans} ans${o.cible === 'rester' ? ', mieux payé' : ", au même salaire, avec ce que ton agent a obtenu"}.`
      : o.mode === 'cours' ? `Tu es sous contrat : encore ${o.ans} saisons ici, au même salaire. Tu peux tenter de le renégocier.`
      : o.mode === 'fin' ? `Il te reste une saison de contrat, et le président ne propose pas de prolonger. Si tu restes, c'est ta dernière année ici — l'été prochain, tu seras libre.`
      : o.mode === 'prolonge' ? `Il te reste une saison de contrat : ${esc(o.nom)} te propose de prolonger. Le montant suit ce que le président pense de toi.`
      : `Ton contrat arrive à son terme, et ${esc(o.nom)} te propose d'en signer un nouveau. Le montant suit ce que le président pense de toi.`}</p>
    <div class="sit">
      ${celSit('🪜', "La division", nomDivision(o.division), 'd', null)}
      ${celSit('📋', "L'an dernier", prec && prec.club === o.nom
        ? `On te demandait ${cOrd(prec.objectif || S.objectif)}, tu as fini ${cOrd(prec.pos)}.` : `On te demandait ${cOrd(S.objectif)}.`, 'o', null)}
      ${celSit('💰', "Le contrat", o.mode === 'cours' || o.mode === 'fin'
        ? `${sous(o.salaire)} par an, encore ${o.ans} saison${o.ans > 1 ? 's' : ''}.`
        : `Aujourd'hui ${sous(S.salaire || 0)} par an. Pour rester : ${sous(o.salaire)}${r >= 1.06 ? ', une hausse' : r <= .94 ? ', une baisse' : ', à peu près pareil'}, ${o.ans} ans.`, 's', null)}
      ${celSit('🧱', "L'effectif", "Ton groupe : tu le connais, et il te connaît.", 'e', null)}
      ${cMoyensCel(o)}
    </div>
    ${o.mode === 'fin' ? '' : negoHTML(o)}
    <p class="sub">${autres ? "Les autres clubs sont dans les onglets : signer ici, c'est les laisser." : "Si tu restes, c'est à ce prix-là."}</p>
    <div class="btn-row"><button class="btn" onclick="cSignerOffre()">Rester à ${esc(o.nom)}</button></div>
    ${raccrocherHTML('cRaccrocher')}
  </div>${parcoursHTML(true)}${liensJournal()}`;
  }
  return `<div class="card">
    <div class="step">L'été · ${S.libre ? 'une proposition' : etape}</div>
    ${onglets}
    <div class="big-ico">📞</div>
    <h2>${o.pays ? (PAYS[o.pays] || {}).dr + ' ' : ''}${esc(o.nom)}</h2>
    ${negoDitHTML()}${agentEchecHTML()}
    <p class="narr">${esc(cMotClub(o))} ${esc(cMotObjectif(o))}</p>
    ${cibleHTML(o)}
    ${o.promesse ? `<p class="narr" style="border-left:3px solid var(--gold);padding-left:10px">
      <b>${esc(cPromesse(o.promesse).ico)} ${esc(cPromesse(o.promesse).t)}.</b>
      ${esc(cPromesse(o.promesse).d)} <i>— ${esc(cPromesse(o.promesse).sub)}.</i></p>` : ''}
    ${o.pays ? `<p class="narr" style="border-left:3px solid var(--gold-dim);padding-left:10px">
      <b>Changer de pays.</b> Tu entraînerais ${esc(nomChampionnat(o.pays, S.annee))} ·
      le vestiaire, la direction et la presse sont à refaire · les tiens restent ici.</p>` : ''}
    <div class="sit">
      ${celSit('🪜', "La division", o.pays ? nomChampionnat(o.pays, S.annee) : nomDivision(o.division), 'd', null)}
      ${celSit('📋', "Ce qu'on te demande", cObjectifsOffreTexte(o), 'o', null)}
      ${celSit('💰', "Le contrat", `${sous(o.salaire)} par an, ${o.ans} an${o.ans > 1 ? 's' : ''}. ${cMotSalaire(o)}${actuel ? ` Ton club te propose ${sous(actuel.salaire)} pour rester.` : ''}${!S.libre && cContratReste() > 0
        ? ` Tu es sous contrat : ${esc(o.nom)} paierait ${sous(cRachat())} pour te faire venir.` : ''}`, 's', null)}
      ${celSit('🧱', "L'effectif", cMotEffectif(o), 'e', null)}
      ${cMoyensCel(o, actuel)}
    </div>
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
  if (o.objEuro != null) p.push(`${o.objEuro === 1 ? 'sortir des poules' : 'au moins ' + C_MOT_EURO[o.objEuro]} en Europe`);
  else if (o.objCoupe != null) p.push(`pas d'Europe cette saison`);
  return p.join(', ') + '.';
}

/* ---------------- un appel en cours de saison ---------------- */
function ecranCAppel(){
  const a = S.appel;
  if (!a) return `<div class="card"><h2>L'appel est passé</h2>
    <div class="btn-row"><button class="btn" onclick="S.ecran='csemaine';rendre()">Revenir à la semaine</button></div></div>`;
  const reste = JOURNEES - a.journee;
  const obj = [`finir ${cOrd(a.objectif)} — ils sont ${a.place}ᵉ`];
  obj.push(a.coupe ? `aller au moins jusqu'à ${C_MOT_COUPE[a.coupe.obj]} de la coupe, où ils sont encore` : `plus rien en coupe, ils en sont sortis`);
  const titre = a.libre ? `Un club t'appelle` : `On veut te débaucher`;
  return `<div class="card">
    <div class="step">${S.annee}-${S.annee + 1} · ${a.journee}ᵉ journée · il en reste ${reste}</div>
    <div class="big-ico">📞</div>
    <h2>${esc(titre)}</h2>
    <p class="narr">${esc(a.nom)} vient de se séparer de son entraîneur. ${a.libre
      ? `Le président a ton numéro depuis lundi.`
      : `Le président a appelé ton agent, pas ton club. Partir maintenant, c'est laisser ${esc(S.club.nom)} en pleine saison.`}</p>
    <div class="sit">
      ${celSit('📉', "Où ils en sont", `${a.place}ᵉ, avec ${a.rang ? `le ${a.rang === 1 ? '1er' : a.rang + 'ᵉ'} effectif du championnat` : 'un effectif qui vaut bien mieux'}. ${cMotClub(a)}`, 'p', null)}
      ${celSit('📋', "Ce qu'on te demande", obj.join(' ; ') + ". Pas d'Europe.", 'o', null)}
      ${celSit('💰', "Le contrat", `${sous(a.salaire)} par an, jusqu'à la fin de la saison et ${a.ans} an${a.ans > 1 ? 's' : ''} de plus.`, 's', null)}
    </div>
    <p class="sub">${a.libre ? `Si tu dis non, tu attends l'été — ou un autre appel.`
      : `Lâcher un club en pleine saison se paie : la presse parlera d'un entraîneur qui part quand ça l'arrange. Si tu restes, rien ne change.`}</p>
    <div class="btn-row"><button class="btn ghost" onclick="cRefuserAppel()">Refuser</button>
      <button class="btn" onclick="cAccepterAppel()">Prendre le banc de ${esc(a.nom)}</button></div>
  </div>${liensJournal()}`;
}

/* Les moyens du club, à côté du contrat : ce que tu aurais pour recruter, ce qu'il paie
   déjà, ce qu'il met sur ton staff. Face à une autre offre, le budget de ton club en
   rappel, pour comparer. */
function cMoyensCel(o, actuel){
  const m = cFinancesOffre(o); if (!m) return '';
  const a = actuel ? cFinancesOffre(actuel) : null;
  const marge = m.plafond - m.masse, env = m.estime ? 'environ ' : '';
  return celSit('🏦', o.actuel ? "Les moyens l'an prochain" : "Les moyens",
    `Transferts : ${env}${sous(m.budget)}${a ? ` (chez toi : ${sous(a.budget)})` : ''}. `
    + `Salaires : ${env}${sous(m.masse)} engagés, plafond ${sous(m.plafond)}${marge > m.plafond * .02 ? ` — ${sous(marge)} de marge` : ' — rien de libre'}. `
    + `Staff : ${env}${sous(m.staff)} par an, ${cMotEnvStaff(m.staff)}${a ? ` (chez toi : ${sous(a.staff)})` : ''}.`, 'm', null);
}
function cMotClub(o){
  const d = o.force - S.club.force;
  return d > 6 ? `Un cran au-dessus de ce que tu as entre les mains aujourd'hui.`
    : d > 2 ? `Un peu mieux armé que ton groupe actuel.`
    : d > -3 ? `À peu près le même niveau de groupe que chez toi.`
    : `Moins bien armé. Ce serait un chantier.`;
}
function cMotObjectif(o){
  return o.objectif <= 1 ? `Et on te demandera le titre.`
    : o.objectif <= 3 ? `On te demandera le podium.`
    : o.objectif <= 8 ? `On te demandera la première moitié de tableau.`
    : `On te demandera surtout de ne pas descendre.`;
}
function cMotEffectif(o){
  const e = toutesLesEquipes().find(x => x.nom === o.nom);
  if (!e || !e.sq) return "Un groupe que tu ne connais pas encore : tu le découvriras en juillet.";
  const jeunes = e.sq.filter(j => j.a <= 22).length, vieux = e.sq.filter(j => j.a >= 32).length;
  return jeunes >= 7 ? `Un groupe très jeune : tout est à construire.`
    : vieux >= 6 ? `Un groupe vieillissant : ça va falloir reconstruire vite.`
    : `Un groupe équilibré, ni jeune ni vieux.`;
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
  return { nb, moy, buts, passes, reserve, tit, min, jaunes, rouges };
}
function cSaisonCibleHTML(x){
  const s = cSaisonCible(x);
  const l = [`${s.nb} matchs${s.reserve ? ' en réserve' : s.tit ? '' : ', souvent remplaçant'}`, `${virg(s.moy)} de moyenne`];
  if (x.poste !== 'G'){ if (s.buts) l.push(`⚽ ${s.buts}`); if (s.passes) l.push(`👟 ${s.passes}`); }
  if (s.jaunes) l.push(`🟨 ${s.jaunes}`);
  if (s.rouges) l.push(`🟥 ${s.rouges}`);
  l.push(`${s.min}′`);
  return `<div><span class="l">La saison passée</span><span class="v">${esc(l.join(' · '))}</span></div>`;
}
function cSousTitreDossier(x){
  const po = POSTES.find(p => p.id === x.poste);
  const d = [po ? po.nom : x.poste, `${x.age} ans`];
  if (x.de) d.push(`${x.de}${x.div && x.div !== (S.division || 1) ? ` (${abrDivision(x.div)})` : ''}`);
  if (x.cle === 'pret') d.push("en prêt");
  else if (x.cle === 'ancien') d.push(`il a joué pour toi à ${x.ancien}`);
  else if (x.cle === 'centre') d.push("ton centre de formation");
  else if (x.cle === 'libre') d.push(x.age >= 29 ? "libre, son club ne l'a pas prolongé" : "libre, on l'a laissé partir");
  else if (x.cle === 'ds') d.push(x.profil === 'retour' ? "celui qui avait gardé ton numéro" : "le dossier du directeur sportif");
  else if (!x.de) d.push("de l'étranger");   // un dossier de club nomme déjà son club
  return d.join(' · ');
}
function cDossierHTML(){
  const m = S.marche, x = cCibleCourante();
  const dit = m.dit ? `<p class="narr" style="border-left:3px solid var(--gold-dim);padding-left:10px;margin-top:14px">🤝 ${esc(m.dit)}</p>` : '';
  if (!x) return dit + `<p class="narr">Plus un dossier sur la table. Ce que tu as, tu le gardes.</p>`;
  const blo = cBlocages(x);
  const ventes = cVentesQuiSuffisent(x);
  const miens = (S.equipe || []).filter(j => j.poste === x.poste).sort((a, b) => b.niv - a.niv)
    .slice(0, 3).map(j => esc(j.nom)).join(' · ');
  /* LES DOSSIERS RANGÉS PAR POSTE, AVEC LEUR PRIX : on choisit d'un coup d'œil, sans
     ouvrir chaque fiche. Les onglets remplacent « précédent » et « passer ». */
  const groupes = ['G', 'D', 'M', 'A'].map(po => {
    const l = m.deck.map((y, i) => ({ y, i })).filter(z => z.y.poste === po);
    if (!l.length) return '';
    return `<div class="mgroupe"><span class="mpos">${esc(po)}</span>${l.map(({ y, i }) =>
      `<button class="tri cran${cCranNiveau(y)}${i === m.idx ? ' on' : ''}" onclick="cVoirDossier(${i})">${esc(y.nom)} · ${y.prix ? esc(sous(y.prix)) : y.cle === 'pret' ? 'en prêt' : 'libre'}${cBlocages(y).length ? ' ⛔' : ''}</button>`).join('')}</div>`;
  }).join('');
  const legende = `<div class="mlegende"><span class="cran0">● change ton onze</span><span class="cran1">● au-dessus</span><span class="cran2">● au niveau</span><span class="cran3">● un cran sous</span><span class="cran4">● bien en dessous</span></div>`;
  return `${dit}<div class="mgroupes">${groupes}</div>${legende}
    <div class="hdr" style="margin-top:14px"><div class="t">${esc(x.nom)}</div>
      <div class="m">${esc(cSousTitreDossier(x))}</div></div>
    <div class="pills"><i class="pill foot">${esc(cMotNiveau(x))}</i><i class="pill neutre">${cTend(x).ico} ${esc(cTend(x).long)}</i>${!x.de && ['etranger', 'ds'].includes(x.cle) ? '<i class="pill vie">🧭 Autre pays : il lui faudra peut-être du temps</i>' : ''}${x.cle === 'centre'
      ? `<i class="pill vie">Il sort de chez toi, et il est libre</i>` : ''}${x.cle === 'pret'
      ? `<i class="pill vie">🔄 En prêt : tu ne paies que son salaire</i>` : ''}${x.cle === 'libre'
      ? `<i class="pill vie">Aucune indemnité \u2014 mais il se paie sur le salaire</i>` : ''}${x.cle === 'ancien'
      ? `<i class="pill vie">Il veut te suivre</i><i class="pill vie">un cinquième moins cher</i>` : ''}${x.cle === 'ds'
      ? `<i class="pill vie">${x.profil === 'retour' ? "Il vient pour toi" : "Le profil que tu as demandé au directeur sportif"}</i>` : ''}</div>
    <div class="sheet">
      ${cSaisonCibleHTML(x)}
      ${x.poste !== 'G' ? `<div><span class="l">Sa qualité</span><span class="v">${qualiteDe(x.nom).ico} ${qualiteDe(x.nom).nom}${vaDansStyle(x.nom, cStrat().s) ? ' · <b class="up">fait pour notre style</b>' : ''}</span></div>` : ''}
      ${cContratDossierHTML(x)}
      ${x.prix ? cValeurDossierHTML(x) : ''}
      <div><span class="l">Ce qu'il coûte</span><span class="v money">${x.prix ? esc(sous(x.prix)) : x.cle === 'pret' ? "rien à l'achat" : 'libre'} · ${esc(sous(x.sal))} par an${x.demande ? ` <i class="sub">(au lieu de ${esc(sous(x.salAvant))})</i>` : ''}</span></div>
      ${miens ? `<div><span class="l">À son poste, tu as</span><span class="v">${miens}</span></div>` : ''}
    </div>
    ${blo.length ? `<div class="lack">⛔ <b>${esc(blo[0])}</b>${blo.slice(1).map(b => ` ${esc(b)}`).join('')}
      ${ventes.length ? `<span class="sub">Une de ces ventes suffit :</span>
        <span class="mventes">${ventes.map(v => `<button class="mini" onclick="cVendre('${v.j.nom.replace(/'/g, "\\'")}')">Vendre ${esc(v.j.nom)} · + ${esc(sous(v.prix))}</button>`).join('')}</span>`
        : `<span class="sub">Aucune vente ne suffirait : ce dossier n'est pas pour cet été.</span>`}
      <span class="sub"><button class="lien" onclick="cAllerVendre('${x.poste}')">Voir ton effectif à ce poste →</button></span></div>` : ''}
    ${x.nego ? `<p class="narr" style="border-left:3px solid var(--gold);padding-left:10px">🤝 ${esc(x.nego.t)}</p>` : ''}
    ${x.demande ? `<p class="narr" style="border-left:3px solid var(--gold-dim);padding-left:10px">💬 <b>Il réclame ${esc(sous(x.sal))} par an</b> au lieu de ${esc(sous(x.salAvant))} avant de signer. À toi de voir.</p>` : ''}
    ${x.negoSal ? `<p class="narr" style="border-left:3px solid var(--gold);padding-left:10px">🤝 ${esc(x.negoSal.t)}</p>` : ''}
    ${x.demande ? `<div class="row" style="margin-top:10px">
      <button class="opt" style="flex:1" onclick="cRepondreSalaire('moitie')"><span class="ico">✂️</span><span><b>Couper la poire en deux</b><span class="sub">${esc(sous(Math.round((x.sal + x.salAvant) / 2 * 1000) / 1000))} · il dit oui le plus souvent</span></span></button>
      <button class="opt" style="flex:1" onclick="cRepondreSalaire('non')"><span class="ico">✋</span><span><b>Refuser la hausse</b><span class="sub">${esc(sous(x.salAvant))} · il peut partir</span></span></button>
    </div>` : ''}
    <div class="row" style="margin-top:10px">
      ${!x.demande && !x.negoSal && x.cle !== 'centre' && x.cle !== 'pret' && x.sal > cSalMinDe(x) * 1.03 ? `<button class="opt" style="flex:1" onclick="cRepondreSalaire('baisse')"><span class="ico">📉</span><span><b>Proposer moins de salaire</b><span class="sub">${esc(sous(Math.max(cSalMinDe(x), Math.round(x.sal * .85 * 1000) / 1000)))} par an · il peut partir</span></span></button>` : ''}
      ${x.prix && !x.nego ? `<button class="opt" style="flex:1" onclick="cProposerMoins()"><span class="ico">🤝</span><span><b>Négocier</b><span class="sub">${esc(sous(Math.round(x.prix * .8 * 1000) / 1000))} · il peut raccrocher</span></span></button>` : ''}
      ${cSignerHTML(x, blo.length > 0)}
    </div>${cJuinHTML(x) ? `<div class="row" style="margin-top:10px">${cJuinHTML(x)}</div>` : ''}`;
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
function cValeurDossierHTML(x){
  const v = cValeur(x.niv, x.age) * (x.fin == null ? 1 : cFacteurContrat(x.fin - S.annee + 1)), e = Math.round((x.prix / v - 1) * 100);
  const mot = e >= 3 ? `on t'en demande ${e} % de plus` : e <= -3 ? `${-e} % en dessous du marché` : 'au prix du marché';
  return `<div><span class="l">Valeur marchande</span><span class="v money">${esc(sous(v))} <i class="sub">— ${esc(mot)}</i></span></div>`;
}
/* L'aide du mercato : ce que la page affichait pour s'expliquer. */
function cAideMercato(){
  return [
    { t:"Valeur marchande et vente", l:[
      "La valeur marchande est la même partout : le niveau, l'âge et la saison qu'il fait. Ce que tu as payé pour un joueur lui sert de plancher, et ce plancher s'efface d'un cinquième chaque été.",
      "Sur un dossier, son club demande souvent plus que la valeur : c'est écrit sous la valeur.",
      `Vendu par toi, un joueur part à sa valeur, et le club garde un pourcentage : ${Math.round(cGardeVente() * 100)} % aujourd'hui, entre 5 et 15 % selon le club, le président et la direction. Tout le reste va dans ton budget de transferts.`,
      "Vendre un titulaire casse sa ligne — pas un remplaçant."] },
    { t:"Les couleurs des dossiers", l:["Elles comparent le joueur à ton onze au même poste : vert, il change ton onze ; puis au-dessus, au niveau, un cran sous, bien en dessous."] },
    ...cAideContrats(),
    { t:"Les demandes des autres clubs", l:["Tu réponds avant de fermer le mercato. Sans réponse, c'est non."] },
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
    return tuileEffHTML(x, { poste: plat,
      bas: j.pret ? `<span class="money">${esc(sous(x.sal))}/an</span><span class="sub">pas à vendre</span>` : `<span class="money"><b>${esc(sous(x.val || 0))}</b> · ${esc(sous(x.vente))} si tu le vends · ${esc(sous(x.sal))}/an</span>${peut
        ? `<button class="mini" onclick="cVendre('${j.nom.replace(/'/g, "\\'")}')">Vendre</button>`
        : `<span class="sub">le onze</span>`}`, pied: cProlongerHTML(j) + cPreterHTML(j) });
  };
  const corps = plat
    ? `<div class="lineup rangs">${l.slice().sort((a, b) => (t.v(b) - t.v(a)) * -triVendre.sens).map(tuile).join('')}</div>`
    : GROUPES.map(([po, nom, ico, k]) => {
        const j = l.filter(x => x.poste === po);
        return j.length ? `<div class="lineHead">${ico} ${esc(nom)}<span>${k ? esc(direLigne(k)) : ''}</span></div>
          <div class="lineup rangs">${j.map(tuile).join('')}</div>` : '';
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
  const bandeau = `<div class="mbandeau">
      <span class="mcase"><i class="ml">Transferts</i><span>💰 <b class="money">${esc(sous(m.budget))}</b></span></span>
      <span class="mcase mmasse"><i class="ml">Salaires</i><span>🧾 ${reste >= 0
        ? `<b class="money">${esc(sous(reste))}</b><i class="sub"> dispo</i><i class="sub mtol">+ ${esc(sous(tolere))} en dépassant</i>`
        : marge >= 0
        ? `<b class="money" style="color:var(--amber)">${esc(sous(-reste))}</b><i class="sub"> au-dessus</i><i class="sub mtol">encore ${esc(sous(marge))} toléré</i>`
        : `<b class="money" style="color:var(--red)">${esc(sous(-marge))}</b><i class="sub"> de trop</i><i class="sub mtol">au-delà de la limite</i>`}</span></span>
      <span class="mcase"><i class="ml">Effectif</i><span>👥 <b>${(S.equipe || []).length}</b><i class="sub">/${C_CAP_EFFECTIF}</i></span></span>
    </div>
    <details class="fold mdetail"><summary>Le détail du budget</summary>
      <div class="sheet" style="margin-top:6px">
        <div><span class="l">Budget de transfert</span><span class="v money">${esc(sous(m.budget))}${
          m.vendu ? `<i class="sub"> dont ${esc(sous(m.vendu))} des départs</i>` : ''}</span></div>${
        m.venduBrut ? `<div><span class="l">Ce que le club a gardé</span><span class="v money">${
          esc(sous(Math.round((m.venduBrut - m.vendu) * 1000) / 1000))} <i class="sub">sur ${esc(sous(m.venduBrut))}</i></span></div>` : ''}
        <div><span class="l">Masse salariale</span><span class="v">${reste > 0
          ? `il te reste ${esc(sous(reste))} avant le plafond, et tu peux le dépasser de ${esc(sous(tolere))}`
          : `${esc(sous(-reste))} au-dessus du plafond — si tu fermes comme ça, la direction le notera`}<i class="sub" style="display:block">Le budget de transfert paie l'achat, une fois. La masse salariale, ce sont les salaires de tout le groupe, chaque année.</i></span></div>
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
    ong('vendre', `Vendre${nDem ? ` <i class="alerte">${nDem}</i>` : ''}`)}${ong('bouge', "Ce qui a bougé")}</div>`;
  let corps;
  if (vue === 'vendre') corps = `${nDem ? `<h3>On vient te les demander</h3>
      ${m.demandes.map((d, i) => d.pre ? cPreHTML(d, i) : cDemandeHTML(d, i)).join('')}` : ''}
    ${m.dit ? `<p class="narr" style="border-left:3px solid var(--gold-dim);padding-left:10px;margin-top:14px">🤝 ${esc(m.dit)}</p>` : ''}
    <h3>Ton effectif</h3>
    ${cVendreHTML()}`;
  else if (vue === 'bouge'){
    const rien = !ete && !mien.length && !duCentre.length && !(m.centre || []).length
      && !(m.in || []).length && !(m.out || []).length && !autres.length;
    corps = `${ete ? `<h3>Pendant l'été</h3>
      ${ete.partis.length ? mvtHTML(ete.partis.map(x => ({ ...x, somme: x.brut ? `parti pour ${sous(x.brut)}` : x.libre ? 'parti libre, sans indemnité' : x.age >= 33 ? '' : 'fin de contrat, sans indemnité' })), 'out') : ''}
      ${ete.arrivees.length ? mvtHTML(ete.arrivees, 'in') : ''}
      ${cPretsEteHTML(ete.prets)}
      ${(ete.restes || []).length ? `<p class="sub">✍️ ${esc(etListe(ete.restes))} ${ete.restes.length > 1 ? 'arrivaient au bout de leur contrat et ont' : 'arrivait au bout de son contrat et a'} prolongé.</p>` : ''}` : ''}
    ${mien.length ? `<h3>On t'a pris</h3>${mvtHTML(mien.map(x => ({ ...x, de: S.club.nom,
      somme: x.niv != null && x.age != null ? sous(cValeur(x.niv, x.age)) : '' })), 'out')}` : ''}
    ${duCentre.length || (m.centre || []).length ? `<p class="sub">${esc(etListe(duCentre.concat(m.centre || []).map(x => `${x.nom} (${x.age} ans)`)))} ${duCentre.length + (m.centre || []).length > 1 ? 'sont montés' : 'est monté'} du centre pour tenir le groupe.</p>` : ''}
    ${(m.in || []).length ? `<h3>Tes recrues</h3>${mvtHTML(m.in, 'in')}` : ''}
    ${(m.out || []).length ? `<h3>Tes départs</h3>${mvtHTML(m.out.map(o => ({ ...o, de: S.club.nom,
      somme: o.prix ? `${sous(o.prix)}${o.net != null ? `, dont ${sous(o.net)} pour ton budget` : ''}` : '' })), 'out')}` : ''}
    ${autres.length ? (() => {
      /* Six lignes visibles, le reste replié : c'est un décor, pas la décision. */
      const l = x => `<div><span class="i">🔁</span><span><b>${esc(x.nom)}</b>
        <i>${x.age} ans — ${esc(x.de || "l'étranger")} → ${esc(x.vers || "l'étranger")}</i></span></div>`;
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
    <div class="step">Mercato ${m.hiver ? "d'hiver" : "d'été"} · ${esc(S.club.nom)}</div>
    ${bandeau}
    ${onglets}
    ${corps}
    <div class="mfin"><span class="sub">${esc(resume)}</span>
      <button class="btn" onclick="cFermerMercato()">Fermer le mercato →</button></div>
  </div>
  ${classementHTML()}`;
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
    <div class="step">Pr\u00e9paration \u00b7 \u00e9t\u00e9 ${S.annee} \u00b7 ${esc(S.club.nom)}</div>
    <div class="big-ico">${f ? esc((CPREPA.find(x => x.id === S.prepa.id) || {}).ico || '\u2705') : '\ud83c\udfd5\ufe0f'}</div>
    <h2>${f ? esc(S.prepa.nom) : "Six semaines avant la premi\u00e8re journ\u00e9e"}</h2>
    <p class="narr">${f ? esc(S.prepaSuite || '')
      : `Le groupe est au complet, le calendrier est tomb\u00e9, et personne n'a encore jou\u00e9. Ce que tu
         fais de ces six semaines, tu le porteras jusqu'en mai.`}</p>
    <div class="sit">${celSit('\ud83e\udec1', "Les jambes du groupe", cDireJambes(), 'jambes',
      "C'est ce que tu d\u00e9penses chaque semaine, et la seule chose qu'un calendrier charg\u00e9 ne pardonne pas.")}
      ${celSit('\ud83c\udfcb\ufe0f', "La condition", cDireCondition(), 'condition',
      "Elle d\u00e9cide de la vitesse \u00e0 laquelle ils r\u00e9cup\u00e8rent, et elle s'en va si on ne l'entretient pas.")}</div>
    ${cStaffHTML()}
    ${f ? `<div class="btn-row"><button class="btn ghost" onclick="ouvrirJournal()">\ud83d\udcd3 Le journal</button>
        <button class="btn" onclick="cFinirPrepa()">La premi\u00e8re journ\u00e9e \u2192</button></div>`
      : `<h3>Ce que tu fais de l'\u00e9t\u00e9</h3>
        ${CPREPA.map(x => optHTML(x.ico, x.nom, x.sous, x.dits, `cChoisirPrepa('${x.id}')`)).join('')}`}
  </div>`;
}

/* ========== TON STAFF, SUR L'ENVELOPPE DU CLUB ==========
   À la préparation de chaque été : les quatre sont là. On fait monter quelqu'un d'un cran,
   ou on va chercher quelqu'un d'autre, à cinq prix. Le club paie, toi tu choisis. */
function cStaffHTML(){
  const env = cEnveloppeStaff(), masse = cMasseStaff(), libre = Math.round((env - masse) * 100) / 100;
  const manque = (id, k) => Math.round((cSalStaff(id, k) - cSalStaff(id) - libre) * 100) / 100;
  return `<h3>Ton staff — payé par le club</h3>
    <p class="sub">${esc(sous(env))} par an pour les quatre. ${libre > .004 ? `<b>Il reste ${esc(sous(libre))}.</b>` : 'Tout est engagé.'}${
      cStaffClauseF() > 1 ? ' Ton contrat relève cette enveloppe de 30 %.' : ''}</p>
    ${S.staffNote ? `<p class="narr" style="border-left:3px solid var(--gold);padding-left:10px">${esc(S.staffNote)}</p>` : ''}
    ${C_STAFF.map(c => { const n = cNivStaff(c.id), p = pers(c.id), haut = n < C_STAFF_MAX && !cAGrandi(c.id), ok = haut && cPeutStaff(c.id, n + 1);
      return `<div class="mvts staff"><div class="in"><span class="i">${esc(c.ico)}</span>
      <span><b>${esc(p.nom)}</b> <span class="etoiles">${cEtoiles(n)}</span><br>
        ${esc(cNomStaff(c, n))}, ${esc(sous(cSalStaff(c.id, n)))} par an : ${esc(cQuoiStaff(c, n))}.<br><i>${esc(gFiche(c.id))}</i></span>
      <span style="grid-column:2">${ok ? `<button class="btn mini" style="margin:0" onclick="cMonterStaff('${c.id}')">Le faire monter d'un cran · ${esc(sous(cSalStaff(c.id, n + 1)))}</button><br><i>${esc(cQuoiStaff(c, n + 1))}</i>`
        : n >= C_STAFF_MAX ? '<i>Le plus haut niveau.</i>' : cAGrandi(c.id) ? "<i>Il a déjà changé de moyens cet été.</i>"
        : `<i>Le cran suivant : il manque ${esc(sous(manque(c.id, n + 1)))} sur l'enveloppe.</i>`}
        <details class="fold"><summary>Chercher quelqu'un d'autre</summary>
          <p class="sub">${esc(p.prenom)} s'en irait, là ${esc(gAns(p))}, et les trois autres s'en souviendraient.</p>
          ${c.niv.map((nom, i) => { const k = i + 1; if (k === n) return '';
            return `<div class="rang-staff"><span><span class="etoiles">${cEtoiles(k)}</span> ${esc(nom)}<br><i>${esc(sous(cSalStaff(c.id, k)))} par an · ${esc(cQuoiStaff(c, k))}</i></span>${
              cPeutStaff(c.id, k) ? `<button class="btn ghost mini" style="margin:0" onclick="cRemplacerStaff('${c.id}',${k})">Le prendre</button>`
                : `<i class="non">il manque<br>${esc(sous(manque(c.id, k)))}</i>`}</div>`; }).join('')}
        </details></span></div></div>`; }).join('')}`;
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
  const peut = q => q <= (S.argent || 0);
  const ligne = (c, q, prise, onclick, suffixe) => prise
    ? `<div class="mvts"><div class="in"><span class="i">${esc(c.ico)}</span>
        <span><b>${esc(c.nom)}</b> <i>${esc(suffixe || c.quoi || '')}</i></span></div></div>`
    : optHTML(c.ico, c.nom, `${c.sub} — ${sous(q)}`, c.dit,
        peut(q) ? onclick : null,
        peut(q) ? '' : `Il te manque ${sous(Math.round((q - (S.argent || 0)) * 1000) / 1000)}.`);
  return `<h3>La boutique</h3>
    <h4 class="sub" style="margin:10px 0 4px">Les petites choses — six mois de championnat</h4>
    ${CPETITES.filter(c => c.id !== 'langue' || cAEtranger() || aCPetite(c.id)).map(c => ligne(c, cCout(c), aCPetite(c.id), `cAcheterPetite('${c.id}')`,
      aCPetite(c.id) ? `${c.quoi} — ${motReste(c.id)}` : null)).join('')}
    <h4 class="sub" style="margin:12px 0 4px">Ceux qui travaillent pour toi, pas pour le club — ça se paie chaque année</h4>
    ${CBOUTIQUE.map(c => aCAchat(c.id)
      ? ligne({ ico:c.ico, nom:pers(c.id).nom }, 0, true, null, `${gFiche(c.id)} — ${minuscule(c.nom)} : ${c.quoi}`)
      : ligne(c, cCout(c), false, `cAcheter('${c.id}')`)).join('')}
    <h4 class="sub" style="margin:12px 0 4px">Ce qui restera après — la seule chose qui survit au parcours</h4>
    ${CCHANTIERS.map(c => { const d = ch.find(x => x.id === c.id);
      return ligne(c, coutChantier(c), !!d, `cChoisirVie('${c.id}')`,
        d ? `depuis ${d.annee}${d.coule ? ' — a coulé' : ''}` : null); }).join('')}`;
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
    <div class="step">Trêve d'hiver · ${S.journee}ᵉ journée sur ${JOURNEES} · ${esc(S.club.nom)}</div>
    ${cVieBandeau(S.avance || 0, "Versé à la trêve")}
    <div class="big-ico">${fait ? '📋' : '❄️'}</div>
    <h2>${fait ? esc(t.fait.nom) : "Quinze jours"}</h2>
    <p class="narr">${fait ? esc(t.suite)
      : `Le championnat s'arrête. ${pos}ᵉ à la mi-saison, et quinze jours devant toi que
         personne ne te prendra.`}</p>
    <div class="stats">
      <div><div class="v">${pos}ᵉ</div><div class="k">à la trêve</div></div>
      <div><div class="v">${S.stats.v}-${S.stats.n}-${S.stats.d}</div><div class="k">v-n-d</div></div>
      <div><div class="v">${S.stats.bp}:${S.stats.bc}</div><div class="k">buts</div></div>
    </div>
    <div class="sit">${celSit('🫁', "Les jambes du groupe", cDireJambes(), 'fit', null)}
      ${celSit('🏋️', "La condition", cDireCondition(), 'cond', null)}</div>
    ${fait ? '' : `<h3>Ce que tu fais de la trêve</h3>
      ${CTREVE.map(x => optHTML(x.ico, x.nom, x.sub, x.dit, `cChoisirTreve('${x.id}')`, cDireLasse(`treve/${x.id}`))).join('')}`}
    ${t.suiteAchat ? `<p class="narr" style="border-left:3px solid var(--gold);padding-left:10px">${esc(t.suiteAchat)}</p>` : ''}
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
    <div class="step">Été ${S.annee} · ${S.moi.age} ans · en dehors du terrain</div>
    ${cVieBandeau(v.gagne || 0, "Cette saison")}
    <div class="big-ico">${fait ? '🤝' : '🏡'}</div>
    <h2>${fait ? esc(v.fait.nom) : "Ce que tu fais de tout ça"}</h2>
    <p class="narr">${fait ? esc(v.suite)
      : "Six semaines sans match, un compte qui a grossi, et des gens qui ont déménagé pour toi sans rien demander."}</p>
    ${primes.length ? `<p class="sub">Dont les primes : ${esc(primes.join(', '))}.</p>` : ''}
    <div class="sit">${celSit('🏡', "Les tiens", direProches(), 'proches',
      "C'est ce qu'un vestiaire te coûte, et ce que personne ne te rend à ta place.")}</div>
    ${gensEteHTML()}
    ${v.suiteAchat ? `<p class="narr" style="border-left:3px solid var(--gold);padding-left:10px">${esc(v.suiteAchat)}</p>` : ''}
    ${fait ? `${cBoutiqueHTML()}
        <div class="btn-row"><button class="btn ghost" onclick="ouvrirJournal()">📓 Le journal</button>
        <button class="btn" onclick="cFinirVie()">La saison qui vient →</button></div>`
      : `<h3>Et cette année</h3>
        ${CVIE_CHOIX.map(c => optHTML(c.ico, c.nom, c.sub,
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
    <p class="narr">${esc(D_BUREAU[NEW.bureau])}</p>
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
