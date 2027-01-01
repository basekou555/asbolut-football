/* ========== LE SERVICE WORKER ==========
   « Tu peux faire une web app du jeu » (le propriétaire, 06/12/2026). Le jeu était déjà
   une page statique sans serveur ni dépendance : ce qui lui manquait, c'était d'être
   **installable** et de **marcher hors ligne**. Ce fichier est tout ce que ça demande,
   plus le manifeste.

   LA STRATÉGIE EST « ON SERT LE CACHE, ON RAFRAÎCHIT DERRIÈRE » (stale-while-revalidate),
   et c'est un choix, pas un réglage par défaut :
   - **cache d'abord** → le jeu s'ouvre instantanément et marche dans le métro ;
   - **on refait quand même la requête en arrière-plan** → une mise en ligne est prise au
     **lancement suivant**, sans que j'aie à penser à changer un numéro de version à chaque
     livraison. Un numéro qu'on oublie de changer sert une version périmée pour toujours :
     c'est le vrai risque d'un service worker, et la seule façon sûre de le fermer est de
     ne pas dépendre de ma mémoire.

   CE QUE ÇA NE TOUCHE PAS : la sauvegarde. Elle est dans `localStorage` (clé `ac2`), qu'un
   service worker ne voit même pas. Vider le cache ne peut pas effacer une carrière.

   LE SEUL ÉCART CONNU : un fichier **nouveau** (ajouté par une livraison) n'est pas dans le
   cache, donc il est pris sur le réseau et peut se retrouver à côté de ses voisins de la
   veille, le temps d'un lancement. Ça se répare tout seul au lancement d'après. */

const CACHE = 'absolut-coach';

/* Ce qu'on met en cache dès l'installation : de quoi lancer une partie sans réseau, du
   premier coup. Le reste (labo, icônes, polices) se range au fur et à mesure. */
const COQUILLE = [
  './', './index.html', './style.css',
  './moteur.js', './jeu.js', './notes.js', './coach.js', './adjoint.js', './contrats.js', './prets.js', './gens.js', './debut.js', './janvier.js', './enjeux.js', './fils.js', './rivaux.js', './transfuge.js', './detour.js', './ardoise.js', './terrain.js', './vecu.js', './gendarme.js', './manager.js', './europe.js', './tableau.js', './vestiaire.js', './mots.js', './da.js', './ecrans.js', './ecransCoach.js', './demenagement.js', './parties.js', './records.js',
  '../eras.js',
  './manifest.webmanifest', './icone-192.png', './icone-512.png',
  /* La même URL que celle du `<link>` de la page : elle doit correspondre au caractère
     près, sinon le cache a deux entrées et la page lit celle qui n'est pas rangée. */
  'https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Libre+Baskerville:ital,wght@0,400;1,400&family=Inter:wght@400;500;600;700&display=swap',
];

/* LES POLICES SE RANGENT À L'INSTALLATION, et il a fallu le mesurer pour le savoir.
   Le cache d'exécution les attrape bien — mais seulement au **deuxième** lancement :
   au premier, la page n'est pas encore contrôlée par le service worker, donc la feuille
   de style de Google et ses trois fichiers passent à côté. Mesuré : 0 entrée distante
   après un lancement, 4 après deux. Quelqu'un qui ouvre le jeu une fois, l'ajoute à son
   écran d'accueil et prend l'avion aurait donc perdu Bebas Neue et Libre Baskerville.
   On va donc les chercher à l'installation : la feuille d'abord, puis les woff2 qu'elle
   nomme. Si Google ne répond pas, `catch` laisse l'installation réussir et le cache
   d'exécution reprend la main — on ne casse jamais une installation pour une police. */
async function rangerPolices(cache){
  const lien = [...COQUILLE].find(u => u.includes('fonts.googleapis.com'));
  if (!lien) return;
  const css = await fetch(lien, { mode: 'cors' }).catch(() => null);
  if (!css || !css.ok) return;
  const texte = await css.clone().text();
  await cache.put(lien, css);
  const fichiers = [...new Set(texte.match(/https:\/\/fonts\.gstatic\.com\/[^)]+/g) || [])];
  await Promise.all(fichiers.map(u =>
    fetch(u, { mode: 'cors' }).then(r => r.ok && cache.put(u, r)).catch(() => null)));
}

self.addEventListener('install', e => {
  /* `addAll` échoue en bloc si un seul fichier manque : on range un par un pour qu'une
     coquille incomplète n'empêche pas l'installation. */
  e.waitUntil(caches.open(CACHE).then(async c => {
    await Promise.all(COQUILLE.filter(u => !u.startsWith('https:'))
      .map(u => c.add(u).catch(() => null)));
    await rangerPolices(c).catch(() => null);
  }).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

/* Une réponse ne se range que si elle vaut quelque chose. Une opaque (les polices
   Google, servies sans CORS) a un `status` de 0 : on la garde quand même, c'est la seule
   façon d'avoir la typographie hors ligne, et elle n'est jamais lue autrement que par le
   navigateur lui-même. */
const rangeable = r => r && (r.ok || r.type === 'opaque');

self.addEventListener('fetch', e => {
  const req = e.request;
  /* On ne touche ni aux écritures, ni à ce qui n'est pas du http(s) : une extension de
     navigateur ou un `blob:` n'a rien à faire dans le cache. */
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (!/^https?:$/.test(url.protocol)) return;

  e.respondWith(caches.open(CACHE).then(async cache => {
    const enCache = await cache.match(req, { ignoreSearch: false });
    const duReseau = fetch(req).then(res => {
      if (rangeable(res)) cache.put(req, res.clone()).catch(() => {});
      return res;
    }).catch(() => null);

    if (enCache){
      e.waitUntil(duReseau);          // on rafraîchit pour le lancement suivant
      return enCache;
    }
    const res = await duReseau;
    if (res) return res;
    /* Hors ligne et jamais vu : pour une navigation on rend la page d'accueil du jeu,
       sinon une réponse honnête plutôt qu'une erreur de réseau non gérée. */
    if (req.mode === 'navigate'){
      const accueil = await cache.match('./index.html') || await cache.match('./');
      if (accueil) return accueil;
    }
    return new Response("Hors ligne, et cette page n'a jamais été ouverte.", {
      status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  }));
});
