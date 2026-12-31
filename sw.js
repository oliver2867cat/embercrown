// Made by tools/pack.mjs. Keeps the whole game on the phone.
'use strict';
const BUILD = "435899965b40e869";
const FILES = [
  ["index.html",""],
  ["css/battle.css","a0920084b02938e2ee4ecd16"],
  ["css/court.css","cd6c1ba47f02fd87f15baa46"],
  ["css/host.css","2a139e82f6c80045cfb898ed"],
  ["css/map.css","9995080f2efe6c56f635fc80"],
  ["css/realm.css","e49dd129b8c71834c3438a67"],
  ["css/screens.css","4d5af4dc0fd33068277c1d22"],
  ["css/style.css","642b7243c7de4223ecedd97a"],
  ["css/tokens.css","247fc0456f0b92a139fa527b"],
  ["fonts/OFL-Literata.txt","8742963604cd89dc81437811"],
  ["fonts/OFL-Marcellus.txt","715ba72697e14daa9b29a333"],
  ["fonts/literata-latin-400-italic.woff2","a61a5c0d7987d61ca7d1ad40"],
  ["fonts/literata-latin-400-normal.woff2","35f9e4a900009d1c08d47d6a"],
  ["fonts/literata-latin-600-normal.woff2","c2c4f2ed6f60507826efe4d5"],
  ["fonts/marcellus-latin-400-normal.woff2","12cb13cfecccc112cbfea843"],
  ["img/icon-180.png","c3328c1855e5df2177a8bf54"],
  ["img/icon-192.png","591ed57cad03bcca4b6d3604"],
  ["img/icon-512.png","c1516f10d8bcdee948f7d450"],
  ["img/icon-maskable-512.png","bdaa264bf6d891f7777b2507"],
  ["img/icon.svg","fb91c1039f244f4d1f7f7d49"],
  ["img/launch-1125x2436.png","c80dabb87b70ca65c67f1a0d"],
  ["img/launch-1170x2532.png","8a10b2d93645295a1fb32824"],
  ["img/launch-1179x2556.png","2d0fcb93a9a72bf1fc279d06"],
  ["img/launch-1206x2622.png","2a5554f77cbde77beaf9f69b"],
  ["img/launch-1242x2208.png","82c9decea343f1dcad770e78"],
  ["img/launch-1242x2688.png","a6e8e410586a07fd50fbd0fe"],
  ["img/launch-1260x2736.png","66eb7350f3a74bbc084f96d5"],
  ["img/launch-1284x2778.png","d0ed7defe2ca54c8f0a124ff"],
  ["img/launch-1290x2796.png","cc056b56500c7cc74f337660"],
  ["img/launch-1320x2868.png","4be814fb2309c1e0dac48c1e"],
  ["img/launch-640x1136.png","a8b85c005116c29c1f109c37"],
  ["img/launch-750x1334.png","5997760dac78dd2cd0eed0cb"],
  ["img/launch-828x1792.png","209af67a7ff262d77fcd3f5d"],
  ["img/map-fog.webp","30fa948c8a4a1bdd56696210"],
  ["img/map-grain.webp","6ca07f1fe9a1cc094e8a351e"],
  ["img/map-relief.webp","67c07f9d7939da49cf764aeb"],
  ["img/scene-ashes.webp","f3b1bd4b40387aad09ac978b"],
  ["img/scene-burning.webp","0eafa0c2953391e50ef514b7"],
  ["img/scene-council.webp","bd05ed9a5ad12b8b50f90e6e"],
  ["img/scene-crypt.webp","0efbed5642c34cea3fc42a26"],
  ["img/scene-dawn.webp","e82dfed9e14173c474591a3e"],
  ["img/scene-drake.webp","e403da6479638d13597374e3"],
  ["img/scene-feast.webp","646ab6ddace627b0a2090d35"],
  ["img/scene-field.webp","abdadaa55aeb5864006e7af5"],
  ["img/scene-hall.webp","ee960ebebac4ea39bae12e1d"],
  ["img/scene-harbour.webp","e9a3e543050e0066b80116d7"],
  ["img/scene-hearth.webp","bcd7e8d28dc8a8c443c70414"],
  ["img/scene-kitchen.webp","6bf98d60ed20ef75a54634f2"],
  ["img/scene-ruin.webp","8eed4b95293018299e7da5c3"],
  ["img/scene-shrine.webp","974c358775c2786c07455292"],
  ["img/scene-snow.webp","2a6d54c4d4d3a8ed620dfb13"],
  ["img/scene-title.webp","1394f84729203dbe5926395b"],
  ["img/scene-village.webp","ef14cc6396a30aa160bc3519"],
  ["img/scene-wall.webp","2a9d7acbaf7e37aef5347947"],
  ["img/scene-waste.webp","d0f5a78608480cb0d934693b"],
  ["img/scene-window.webp","02ab183a3303f290cffd1bce"],
  ["js/engine-entry.js","3477978d1aea586e8c942b71"],
  ["js/engine/advice.js","5c62008fc10e40dfca66ed66"],
  ["js/engine/ai-war.js","96c9cec449f9fa642e0796f2"],
  ["js/engine/ai.js","61325bb5e7872156007b3d94"],
  ["js/engine/battle.js","a1eb39b5cf4fc6df31f84c58"],
  ["js/engine/battle/ai.js","3f89b6ca86279ca27e7530da"],
  ["js/engine/battle/auto.js","6cd50804fc08f612ee607656"],
  ["js/engine/battle/core.js","0744fda69d5d0b936c5a3131"],
  ["js/engine/battle/end.js","62f3a337446ce96f4858fa49"],
  ["js/engine/battle/fight.js","c35b1fac3695f631850cfbcb"],
  ["js/engine/battle/info.js","0d5dc6301f76900126a8190e"],
  ["js/engine/battle/morale.js","fbf4faa232c68e7a9cfa72b4"],
  ["js/engine/battle/move.js","f1277f4dd47d8bd64db64cee"],
  ["js/engine/battle/orders.js","880ff002ec76d76ae618d555"],
  ["js/engine/battle/setup.js","1506deb77289abd3bb62216d"],
  ["js/engine/battle/spells.js","44d957e76f129c94937f8342"],
  ["js/engine/battle/step.js","b4fd9dd0c6598e141b9eb792"],
  ["js/engine/core.js","9f39179ba1060dd14692aba4"],
  ["js/engine/council.js","36d0a208d5bdc705446c77b1"],
  ["js/engine/court.js","3b18fa00d97db76ee81e81f0"],
  ["js/engine/data/battle-lines.js","9b969d12725b8314182b28a6"],
  ["js/engine/data/buildings.js","7b3e006b4e063dfb3a3a784e"],
  ["js/engine/data/clues.js","b049c3707b42996d811a4e30"],
  ["js/engine/data/combat.js","53ab7dcf2601e2f87a118a3d"],
  ["js/engine/data/council.js","5a4c2bb4b0977b4511506db4"],
  ["js/engine/data/difficulty.js","806b6d3c547a02cc20094efc"],
  ["js/engine/data/doings.js","c58db087dce5ff0d22b39125"],
  ["js/engine/data/envoy-lines.js","497a1bb786288080de741b47"],
  ["js/engine/data/epilogue.js","a087851476269c61d50d4074"],
  ["js/engine/data/epilogue_more.js","f6482af9b83a86cd7d01383f"],
  ["js/engine/data/favours.js","3a351a2492eec473c8bddfa9"],
  ["js/engine/data/houses.js","96871b10689935615058fb91"],
  ["js/engine/data/ids.js","32987ebe068415b0c36ee685"],
  ["js/engine/data/laws.js","610a2fb58478fa5dc05843c9"],
  ["js/engine/data/miracles.js","2e16ce09de509e94af881fc7"],
  ["js/engine/data/north.js","84eb8e48100e2b0fc9bf3ace"],
  ["js/engine/data/oaths.js","6dae20378eb8b90249a0e0bb"],
  ["js/engine/data/people.js","c4486dd0aee6fd2342eb7b30"],
  ["js/engine/data/places.js","4636363558f81ad5176b0470"],
  ["js/engine/data/powers.js","ec7234eaf4351cc8e4258e7b"],
  ["js/engine/data/provinces.js","cdf66f29d42cdf04cedb74bb"],
  ["js/engine/data/ranks.js","5a67c45b1ec613868c9e97bd"],
  ["js/engine/data/storylib.js","eadcfbea372c82e78b622152"],
  ["js/engine/data/units.js","c6f9c65fe56272f7d473016b"],
  ["js/engine/data/war.js","cb051e89d28306168604e696"],
  ["js/engine/data/works.js","0686e94f1b59f07a075bbadb"],
  ["js/engine/diplomacy.js","4ad49bf46ca2f3ea5df5acda"],
  ["js/engine/economy.js","46d02bf0e45b55db155e72a0"],
  ["js/engine/effects.js","e6c22413e9871b7ce8449494"],
  ["js/engine/endings.js","3139e8590031417c20371dd1"],
  ["js/engine/estates.js","4d744c852f08f5277fdf8626"],
  ["js/engine/events.js","f5f003cf6674600f7023d9f5"],
  ["js/engine/events/council.js","53c1aa1b6af77afe4561cc8d"],
  ["js/engine/events/crises.js","0380e4e3da761b6168d22df2"],
  ["js/engine/events/dragon.js","7b19ae316c5e9f754226d359"],
  ["js/engine/events/harcourt.js","279e6236eda0b22cbe1bdc42"],
  ["js/engine/events/houses.js","673fe457437cef6ef041833b"],
  ["js/engine/events/last_winters.js","1635a81319172166442f5ce3"],
  ["js/engine/events/north.js","0b274c3be702647c93c2fc01"],
  ["js/engine/events/petitions_a1.js","6e8cfba0b4ca335c1a953688"],
  ["js/engine/events/petitions_a2.js","aecd48c65e94ed45ca2dc7ed"],
  ["js/engine/events/petitions_a3.js","16d5107f7aacdd35f26a3f1e"],
  ["js/engine/events/petitions_b1.js","9c41406082952f7281210334"],
  ["js/engine/events/petitions_b2.js","540b8b4f1a102dff18e8b2d7"],
  ["js/engine/events/places.js","fc92a9592c4b5741860bb370"],
  ["js/engine/events/seasons.js","bbe2876859f85dd18db715e9"],
  ["js/engine/events/spine.js","dd99859aebcc6a76d8256807"],
  ["js/engine/events/story_act1.js","113fa4a446f5f2c47e7cf1ff"],
  ["js/engine/events/story_act2.js","d034d4c1e21ec74ff7a63886"],
  ["js/engine/events/story_act3.js","5e34e32197bb2f1282972831"],
  ["js/engine/grey.js","ecfd9f9c84296acbccc67de1"],
  ["js/engine/houses-info.js","d02bfc31db0c575af063d014"],
  ["js/engine/houses.js","61c435b596d42ab674e78e91"],
  ["js/engine/index.js","221f07df6c4e13745e192b51"],
  ["js/engine/ledger.js","f42e03472ecd0f5ce76ddae5"],
  ["js/engine/military.js","319ecf20995a47abd9517ba0"],
  ["js/engine/north/falls.js","8c5d62a58a108f366ed61a35"],
  ["js/engine/north/gloom.js","2fa9e7a22291d0c038ae80de"],
  ["js/engine/north/host.js","bf68320c43740ab68817ee6d"],
  ["js/engine/north/info.js","8b247bf188fd6b88cc5f40ba"],
  ["js/engine/north/last.js","4104ebfa1c5028c75a3e184a"],
  ["js/engine/oaths.js","620dec3d04588afb153c6f49"],
  ["js/engine/provinces-info.js","81ddc5810f95065bab85cb9f"],
  ["js/engine/rng.js","12a5eb876be3fdf5ec7eccc5"],
  ["js/engine/season.js","f0e8799c53fe460286d498aa"],
  ["js/engine/state.js","42620fb627d1905ea0e84a00"],
  ["js/engine/towns.js","68be4530bf35051ac0c483c0"],
  ["js/engine/war/actions.js","919d59f780df70a2a7e1963c"],
  ["js/engine/war/armies.js","7530f3623cadabb646a9da26"],
  ["js/engine/war/conquest.js","cbaa22b1e5554ecda64fc244"],
  ["js/engine/war/fight.js","0cfea9be1cc126a66318c380"],
  ["js/engine/war/info.js","1b5e3e62070d989a10c50653"],
  ["js/engine/war/intel.js","8033e3ad85fdcc6b6c0aa4d9"],
  ["js/engine/war/others.js","a526499be2ec06fb5c07fa67"],
  ["js/engine/war/plans.js","71eb2dab464dbbeec729aea6"],
  ["js/engine/war/recruit.js","0ef0d43935ab78ac2ef44dfd"],
  ["js/engine/war/season.js","cbf517aa3e5d92e20f556260"],
  ["js/engine/war/story.js","bdc81ecf670c98e640349422"],
  ["js/engine/works.js","10b057853d999d4525b95758"],
  ["js/main.js","817c7d3a4e96ef85c0d04791"],
  ["js/ui/app.js","21a3832cb252158cc5d90780"],
  ["js/ui/audio.js","a2db196ded216e08547d2f8f"],
  ["js/ui/battle/effects.js","ffe36817dbac07a52f10bb9f"],
  ["js/ui/battle/ground.js","9272e072285f6709db17ba8b"],
  ["js/ui/battle/host.js","422a2c29cd7b1df164687f0a"],
  ["js/ui/battle/hud.js","14e24bf354444c8d1d2cc6ef"],
  ["js/ui/battle/link.js","b8afd5f988633b76c486f442"],
  ["js/ui/battle/men.js","4a8d1b72a9a3432554c23c1a"],
  ["js/ui/battle/pages.js","985403260c59ac2809e0a52f"],
  ["js/ui/battle/paint.js","386bd0c5e0f7356c68a0e6f0"],
  ["js/ui/battleview.js","df223947940d4df71c7b40eb"],
  ["js/ui/dom.js","cea79244d59cfb24e096336e"],
  ["js/ui/fx.js","f5e890b848f344fdaa7e5c23"],
  ["js/ui/icons.js","c65a7c176476c897e4fb4e1c"],
  ["js/ui/icons/charges.js","cac9325aac3211d048addfe6"],
  ["js/ui/icons/glyphs.js","ce721c76d58c15b78594dc4f"],
  ["js/ui/icons/marks.js","a3a2f376c03675be9805000e"],
  ["js/ui/map.js","72ee60d7d903d975eee3e6e0"],
  ["js/ui/map/geo.js","ea37f5fd62aa1c5d0d3bc490"],
  ["js/ui/map/paint.js","a21ae6e59f3ab4db48b85806"],
  ["js/ui/map/pieces.js","f81eae63aaf3b47006aa762c"],
  ["js/ui/map/read.js","57685deaaf1a3a45074fe85e"],
  ["js/ui/mapdata.js","0eee97c90be8bea58f620d08"],
  ["js/ui/savecode.js","837a7bf554676e2529191e04"],
  ["js/ui/screens/account.js","e93eb76dc546ea96a56d8f5a"],
  ["js/ui/screens/battle.js","d7e7187ec41e65c6fc175e3a"],
  ["js/ui/screens/cards.js","362f0ab88059a40e61a32ba5"],
  ["js/ui/screens/chronicle.js","20897bda556e53f7a44d8c56"],
  ["js/ui/screens/council.js","18cf5cd5a4e69b8bf77e47b8"],
  ["js/ui/screens/court.js","26960620993f7cec1d6cf0a6"],
  ["js/ui/screens/ending.js","4308f4813a1f4a06abb64124"],
  ["js/ui/screens/envoys.js","5d619d9250c108c036659b8a"],
  ["js/ui/screens/hearth.js","9e54ea73eb2d4439d59399f3"],
  ["js/ui/screens/help.js","3714cc88b41c412b872e194b"],
  ["js/ui/screens/host.js","c92bfc97078056be52220040"],
  ["js/ui/screens/map.js","5af6f4857de9ad7920f67d16"],
  ["js/ui/screens/menu.js","f31eeb175ffe75bc4e31680a"],
  ["js/ui/screens/newreign.js","8b2be1ffc4887455cea29768"],
  ["js/ui/screens/placeholder.js","fdbce74af79f08e474b8bdba"],
  ["js/ui/screens/province.js","312794672ad86d5b58139d28"],
  ["js/ui/screens/realm.js","7b718ad3f1d1cbf59ac90870"],
  ["js/ui/screens/seasonend.js","ff3fad66aaa384b57cf4f5ce"],
  ["js/ui/screens/title.js","e60c71859b95920e791a4e36"],
  ["js/ui/screens/war.js","8d8bdf4c062c98d2b3df7e4c"],
  ["js/ui/screens/works.js","9ced289c0ef29df6bcc2478c"],
  ["js/ui/store.js","0f962c20adb22049bf3a189f"],
  ["js/ui/update.js","27b9a4e5251acb17ce29c386"],
  ["manifest.webmanifest","fdf82534e24d3533b73bdfa0"],
];
const HOME = new URL('./', self.location).href;
// Two copies of the game may live on one address in different folders, so the folder is part of the name.
const FAMILY = 'embercrown ' + new URL(HOME).pathname + ' ', NAME = FAMILY + BUILD;
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', webmanifest: 'application/manifest+json',
  webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', txt: 'text/plain; charset=utf-8' };
const OURS = new Set(FILES.map(f => HOME + f[0]));

async function mark(bytes) {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return Array.from(d.subarray(0, 12), b => b.toString(16).padStart(2, '0')).join('');
}
// A file is kept only if it is the very one this build was made with: a server caught half way through an update hands
// out a mixture. The page is known by the build's name instead, because some hosts add a line of their own to a page.
async function right(bytes, sum) {
  return sum ? (await mark(bytes)) === sum : new TextDecoder().decode(bytes).includes('data-sw="' + BUILD + '"');
}
async function fetchOne(box, file, sum) {
  const url = HOME + file;
  if (await box.match(url)) return;                       // came down before an earlier attempt was cut off
  for (const how of ['default', 'reload']) {              // the browser's own copy will do if it is the right one
    const r = await fetch(url, { cache: how, credentials: 'same-origin' });
    if (!r.ok) continue;
    const bytes = await r.arrayBuffer();
    if (!(await right(bytes, sum))) continue;
    // made anew, because Safari refuses to open a page from an answer that was once redirected
    await box.put(url, new Response(bytes, { headers: { 'Content-Type': TYPES[file.split('.').pop()] || 'application/octet-stream' } }));
    return;
  }
  throw new Error('not the right file: ' + file);
}

// All or nothing. If one file fails the worker is thrown away and whatever was there before goes on as it was.
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const box = await caches.open(NAME), queue = FILES.slice();
    const hand = async () => { for (let f; (f = queue.shift());) await fetchOne(box, f[0], f[1]); };
    await Promise.all([hand(), hand(), hand(), hand(), hand(), hand()]);
  })());
});
// Left alone, this runs only when no page of the older game is open any more. Claiming matters on the first visit alone,
// when the open page came from the network and may lose it before its next picture.
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const n of await caches.keys()) if (n.startsWith(FAMILY) && n !== NAME) await caches.delete(n);
    await self.clients.claim();
  })());
});

// Or the player asks for the new game at once: the page has saved the reign, and loads itself again when this has taken over.
self.addEventListener('message', e => { if (e.data === 'take over') self.skipWaiting(); });

let kept = null;
async function answer(url, request) {
  try {
    kept = kept || caches.open(NAME);
    const hit = await (await kept).match(url);
    if (hit) return hit;
  } catch (err) { kept = null; }
  return fetch(request);                                  // the phone has thrown everything out: the network has a whole game too
}
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(HOME)) return;
  const url = r.url.split('#')[0].split('?')[0];
  if (r.mode === 'navigate') {
    // Any other address in the folder leads to the front door, where the page's own relative paths are true.
    e.respondWith(url === HOME || url === HOME + 'index.html' ? answer(HOME + 'index.html', r) : Response.redirect(HOME));
  } else if (OURS.has(url)) e.respondWith(answer(url, r));
});
