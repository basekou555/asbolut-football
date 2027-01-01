/* ========== L'ARDOISE ==========
   Le propriétaire, 01/01/2027 : « si je me fais virer du club et que j'ai mis le club dans le
   rouge avec les achats, que je suis puni par la DNCG, que ça me suive dans ma carrière… que le
   club il m'en veuille, que je sois un ennemi du club à présent ». Avant, l'ardoise disparaissait
   le jour où on rendait les clés. `S.ardoises` la garde : une par club, mode entraîneur·euse.
   LA DETTE RESTE AU CLUB (le propriétaire, même jour : « faut pas que la dette elle suive
   l'entraîneur… que le club m'en veuille, et que ça salisse mon nom, comme un coach qui a envoyé
   le club dans le rouge et qui s'est taillé »). Ton nouveau club a ses comptes à lui, et rien ici
   ne touche son argent. C'est ton nom qui paie.
   - le club est jugé sans toi, et il paie : des points, et son meilleur joueur bradé ;
   - il devient un ennemi dix ans (`arEnnemi`) : ni ventes, ni achats, ni appels, et un stade hostile ;
   - trois ans, ton nom est sali (`arDossier`) : moins de clubs t'appellent, les grands hésitent
     (`arSale`, `arHesite`), la presse te le rappelle, et un président te passe moins de choses.
   Leur porte dans une option est `ard`. */
const AR_ENNEMI = 10, AR_SUIVI = 3, AR_STADE = .8, AR_NOM = 1.75, AR_APPEL = .5, AR_PRESSE = 8, AR_PATIENCE = 5;
const arListe = () => S.mode === 'coach' ? S.ardoises || [] : [];
const arDe = nom => arListe().find(a => a.club === nom);
const arVivante = a => !a.solde && (a.jure || S.annee - a.an <= AR_ENNEMI);
const arEnnemi = nom => arListe().some(a => a.club === nom && arVivante(a));
/* Ce qui salit ton nom en ce moment : l'histoire dont on se souviendra le plus longtemps. */
const arDossier = () => arListe().filter(a => a.suivi >= S.annee).sort((a, b) => b.suivi - a.suivi)[0] || null;
/* Ce que ça coûte à ta cote, en points de club : sept au départ, puis ça s'efface. */
const arSale = () => { const d = arDossier(); return d ? clamp(d.suivi - S.annee + 1, 1, AR_SUIVI + 1) * AR_NOM : 0; };
const arFaute = a => a.vire ? `le coach qui a mis ${a.club} dans le rouge` : `le coach qui a mis ${a.club} dans le rouge et qui est parti`;
/* Un club que ta cote d'avant aurait fait appeler, et qui ne le fera pas. Il a un nom. */
function arHesite(tous, offres, propre, ref){
  S.arRefus = null;
  if (!arDossier()) return;
  const l = tous.filter(e => e.force > Math.max(ref + 1, S.club.force) && e.force <= propre + 1 && !offres.some(o => o.nom === e.nom)).sort((a, b) => b.force - a.force);
  if (l.length) S.arRefus = l[0].nom;
}

/* Ce qu'on laisse en partant : des salaires que personne n'a encore jugés (en cours de saison),
   ou une sanction que le club finira de payer sans toi. Rien sinon. */
function arLaisse(vire){
  if (S.mode !== 'coach' || !S.club || S.vire) return null;
  const enCours = S.journee < JOURNEES, e = enCours ? rgExces() : 0;
  const h = (rgEtat().hist || []).filter(x => x.k === 'sanction' && x.an >= S.annee - (vire || enCours ? 1 : 0)).slice(-1)[0];
  return e ? { e, niv:rgNiveau(e), etat:'attente' } : h ? { e:0, niv:0, etat:'puni', pts:h.pts || 0 } : null;
}
function arNoter(vire, indemnite){
  const l = arLaisse(vire); if (!l) return null;
  const a = { club:S.club.nom, pays:S.pays || 'FR', an:S.annee, vire:!!vire, ind:indemnite || 0, nom:rgNom(), suivi:S.annee + AR_SUIVI, ...l };
  S.ardoises = (S.ardoises || []).filter(x => x.club !== a.club).concat(a).slice(-6);
  S.liens.presse = clamp(S.liens.presse - AR_PRESSE);
  return a;
}
/* Le club a été jugé en juin, sans toi. Appelé quand la saison d'après commence, avant que les
   points soient retirés (`rgAppliquer`). Le joueur bradé est un vrai joueur, et il s'en va. */
function arJuger(){
  arListe().filter(a => a.etat === 'attente' && a.an < S.annee).forEach(a => {
    a.etat = 'puni'; a.pts = RG_POINTS[a.niv - 1];
    const e = a.pays === (S.pays || 'FR') && a.club !== S.club.nom && toutesLesEquipes().find(x => x.nom === a.club);
    if (e){
      const j = e.sq.filter(x => !x.pr && !x.c && x.a <= 32 && e.sq.filter(y => y.p === x.p).length > FORMATION[x.p]).sort((x, y) => y.v - x.v)[0];
      if (j){
        quitter(j, a.club, null);
        e.sq.splice(e.sq.indexOf(j), 1, jeuneDuCentre(j.p, e, nomsPris()));
        e.force = forceEffectif(e.sq); a.brade = j.n;
      }
      if (a.pts) S.malus = (S.malus || []).concat({ nom:a.club, an:S.annee, v:a.pts, par:a.nom });
    }
    jrn('club', `💢 ${a.club} a été jugé sans toi par ${a.nom}${a.pts ? ` : ${a.pts} points en moins` : ''}.${a.brade ? ` ${a.brade} a été bradé pour payer.` : ''} Là-bas, on sait qui a signé les contrats.`);
  });
}

/* ---------- l'appel ---------- */
const arAttend = () => arListe().find(a => a.etat === 'puni' && !a.dit && a.club !== S.club.nom && S.annee - a.an <= 2);
const arCout = a => ct3(a.ind || (S.salaire || 0) / 2);
/* ---------- le retour là-bas ---------- */
function arRetour(){
  const a = adversaire(S.journee); if (!a || a.dom) return null;
  const x = arDe(a.nom); return x && arVivante(x) && !x.vu && x.etat === 'puni' ? x : null;
}
CARRETS.unshift(
  { id:'ardoise', quand: () => !S.vire && S.journee >= 3 && !!arAttend(), prio: () => true,
    cible: () => { const a = arAttend(); return { club:a.club, pts:a.pts || 0, brade:a.brade || null, cout:arCout(a), ind:!!a.ind }; },
    titre: "Un numéro de là-bas",
    texte: (s, c) => `${c.pts ? `${maj1(c.club)} a perdu ${c.pts} points à cause de tes contrats` : `${maj1(c.club)} paie encore tes contrats`}${c.brade ? `, et ${c.brade} a été bradé` : ''}. Ce soir, c'est la dame qui lavait les maillots. « Ils ont supprimé mon poste, coach. Je voulais juste que vous le sachiez. »`,
    opts: (s, c) => [
      (S.argent || 0) >= c.cout && { l: c.ind ? "Rendre ton indemnité" : "Leur envoyer six mois de salaire", ard:{ k:'payer' },
        dits:[{ c:'vie', t:"🤝 là-bas, on ne t'en voudra plus" }, { c:'risk', t:`💰 ${sous(c.cout)} de ta poche` }] },
      { l:"Dire dans le journal que c'est ta faute", ard:{ k:'assumer' },
        dits:[{ c:'vie', t:"🤝 là-bas, la colère retombera" }, { c:'risk', t:"🗞️ ailleurs, on ne parlera plus que de ça" }] },
      { l:"« C'est le président qui signait »", ard:{ k:'accuser' },
        dits:[{ c:'foot', t:"🗞️ ailleurs, on te croira" }, { c:'risk', t:"💢 là-bas, on ne te le pardonnera jamais" }] } ].filter(Boolean) },
  { id:'nomSali', quand: () => { const d = arDossier(); return !S.vire && !!d && !d.conf && d.club !== S.club.nom && (S.saisonsClub || 0) === 0; }, prio: () => true,
    cible: () => { const d = arDossier(); return { club:d.club, vire:!!d.vire }; },
    titre: "La première question",
    texte: (s, c) => `Ta présentation, trente journalistes. Le premier n'a pas parlé de football. « À ${c.club}, vous avez vidé la caisse${c.vire ? '' : ' et vous êtes parti'}. Et ici, ce sera pareil ? »`,
    options:[
      { l:"« Oui, je me suis trompé là-bas »", liens:{ presse:5, president:-4 }, ard:{ k:'avouer' },
        dits:[{ c:'foot', t:"📰 la presse aime qu'on réponde" }, { c:'risk', t:"🏛️ ton président aurait préféré du silence" }] },
      { l:"« Question suivante »", liens:{ presse:-5, president:3 }, ard:{ k:'esquiver' },
        dits:[{ c:'foot', t:"🏛️ ton président n'aime pas les histoires" }, { c:'risk', t:"📰 ils te la reposeront" }] } ] },
  { id:'fauxBillets', quand: () => !S.vire && !!arRetour(), prio: () => true,
    cible: () => ({ club:arRetour().club }),
    titre: "Des billets avec ta tête dessus",
    texte: (s, c) => `Ils en ont imprimé des milliers pour samedi. Le car arrivera par la rue du stade, et elle est déjà pleine. Le chauffeur demande par où passer.`,
    options:[
      { l:"Par la rue. Tu descendras le premier", liens:{ presse:-6 }, ligne:2, ard:{ k:'face' },
        dits:[{ c:'foot', t:"✊ ton groupe verra que tu ne te caches pas" }, { c:'risk', t:"📰 la photo sera partout dimanche" }] },
      { l:"Par-derrière, sans s'arrêter", liens:{ presse:3 }, ligne:-2, ard:{ k:'derriere' },
        dits:[{ c:'foot', t:"📰 pas une image, pas une question" }, { c:'risk', t:"✊ ton groupe se demandera ce que tu as fait là-bas" }] } ] });

function ardAppliquer(v, sujet, c){
  const a = arDe((c || {}).club); if (!a) return '';
  if (v.k === 'avouer'){ a.conf = true; return `Il y a eu un silence, puis des stylos. Le titre du lendemain tient en trois mots, et ce n'est pas le pire.`; }
  if (v.k === 'esquiver'){ a.conf = true; return `Le deuxième journaliste a posé la même question.`; }
  if (v.k === 'face'){ a.vu = true; return `Tu es descendu, et tu as marché. Un billet s'est collé à ton manteau. Ton capitaine l'a gardé.`; }
  if (v.k === 'derriere'){ a.vu = true; return `Le car est passé par les cuisines. Dans le fond, personne ne parlait.`; }
  a.dit = v.k;
  if (v.k === 'payer'){
    S.argent = ct3(Math.max(0, (S.argent || 0) - c.cout)); a.solde = true;
    jrn('club', `🤝 Tu as rendu ${sous(c.cout)} à ${a.club}.`);
    return `Le virement est parti sans un mot. Une semaine après, tu as reçu une enveloppe : une photo de la buanderie, et deux personnes qui sourient.`;
  }
  if (v.k === 'assumer'){
    a.solde = true; a.suivi = Math.max(a.suivi, S.annee) + AR_SUIVI;
    jrn('club', `🤝 « J'ai signé trop de contrats à ${a.club}. » Tu l'as dit toi-même.`);
    return `« J'ai voulu gagner trop vite, et d'autres ont payé. » À ${a.club}, l'article est affiché à la buvette. Ailleurs aussi, on l'a découpé.`;
  }
  a.jure = true; a.suivi = S.annee - 1;
  jrn('club', `💢 « C'est le président qui signait. » À ${a.club}, on ne te le pardonnera pas.`);
  return `On t'a cru, presque partout. À ${a.club}, quelqu'un a barré ton visage sur la photo de l'équipe.`;
}

/* ---------- à l'écran ---------- */
const arMotPts = a => a.pts ? `${a.pts} points en moins` : "une sanction sur les bras";
/* Le jour du renvoi : ce que tu laisses, et qui le paiera. */
function arVireHTML(){
  const a = S.vire && arDe(S.vire.club); if (!a || a.an !== S.annee) return '';
  return `<div class="bloc perdu"><span class="i">⚖️</span><div><h4>Ce que tu laisses</h4>
    <p class="narr" style="margin:0">${a.e ? `${esc(sous(a.e))} de salaires en trop. En juin, ${esc(a.nom)} jugera ${esc(a.club)} sans toi.` : `Un club sanctionné par ${esc(a.nom)}.`} La dette reste ici, et on saura partout qui a signé.</p></div></div>`;
}
/* Sur une offre : ce que ton nom y change, et qui paiera si tu pars. */
function arOffreHTML(o){
  if (S.mode !== 'coach') return '';
  const d = arDossier(), l = S.vire || S.libre || o && o.actuel ? null : arLaisse(false);
  return (l ? noteHTML(`💢 Si tu pars, tu laisses ${esc(S.club.nom)} avec ${l.e ? `${esc(sous(l.e))} de salaires en trop` : arMotPts(l)}. C'est eux qui paieront. Ils t'en voudront, et ça se saura.`) : '')
    + (d ? noteHTML(`🗞️ ${S.arRefus && !S.appel ? `${esc(S.arRefus)} voulait t'appeler, et a renoncé. ` : ''}On te connaît comme ${esc(arFaute(d))}.`) : '');
}
/* « Situation ». */
function arCases(){
  const l = arListe().filter(arVivante), d = arDossier();
  return (l.length ? celSit('💢', "Ceux qui t'en veulent", `${etListe(l.map(a => a.club))} ne t'${l.length > 1 ? 'ont' : 'a'} pas pardonné l'argent que tu as dépensé là-bas.`, 'ardoise',
      "Ils ne t'appelleront pas, ne te vendront personne et n'achèteront rien chez toi. Dans leur stade, tu pars de plus loin.", { mot: l.length > 1 ? `${l.length} clubs` : l[0].club, ton:'mal' }) : '')
    + (d ? celSit('🗞️', "Ton nom", `On te connaît comme ${arFaute(d)}.`, 'dossier', `Moins de clubs t'appellent, et un président te passera moins de choses. Ça s'oubliera vers ${d.suivi + 1}.`, { mot:'sali', ton:'mal' }) : '');
}
/* Dans le parcours : la dernière saison passée dans ce club avant de le laisser comme ça. */
function arSaison(a){
  const x = arDe(a.club); if (!x || a.annee > x.an) return false;
  return !((S.carriere || {}).annees || []).some(y => y.club === a.club && y.annee > a.annee && y.annee <= x.an);
}
/* Ce qu'il en reste quand tout est fini. */
function arFinalHTML(){
  const l = arListe(); if (!l.length) return '';
  return `<div class="bloc"><span class="i">💢</span><div><h4>L'argent des autres</h4><div class="mvts" style="margin:0">${l.map(a =>
    `<div class="in"><span class="i">${arVivante(a) ? '💢' : '🤝'}</span><span><b>${esc(a.club)}</b> <i>${a.dit === 'payer' ? "tu as rendu l'argent, et ils t'ont pardonné" : a.dit === 'assumer' ? "tu as dit que c'était ta faute" : a.jure ? "on ne t'y a jamais pardonné" : arVivante(a) ? "on t'y en veut encore" : "le temps a passé"}</i></span></div>`).join('')}</div></div></div>`;
}
