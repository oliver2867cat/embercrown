// Made by tools/pack.mjs. Keeps the whole game on the phone.
'use strict';
const BUILD = "8c1f72053ceaa259";
const FILES = [
  ["index.html",""],
  ["css/battle.css","423bbcc2827ebb5a7b681947"],
  ["css/court.css","2e45f123b6c9b768fc820cb2"],
  ["css/host.css","4652bbdfe8c94cf482f0420a"],
  ["css/map.css","c496d8c1700821b468d14bed"],
  ["css/realm.css","889a7eae0263ce71a65c4d75"],
  ["css/screens.css","4d5af4dc0fd33068277c1d22"],
  ["css/style.css","708c6f1593c4c8ec8cdb1105"],
  ["css/tokens.css","247fc0456f0b92a139fa527b"],
  ["fonts/OFL-Literata.txt","8742963604cd89dc81437811"],
  ["fonts/OFL-Marcellus.txt","715ba72697e14daa9b29a333"],
  ["fonts/literata-latin-400-italic.woff2","a61a5c0d7987d61ca7d1ad40"],
  ["fonts/literata-latin-400-normal.woff2","35f9e4a900009d1c08d47d6a"],
  ["fonts/literata-latin-600-normal.woff2","c2c4f2ed6f60507826efe4d5"],
  ["fonts/marcellus-latin-400-normal.woff2","12cb13cfecccc112cbfea843"],
  ["img/field-coast.webp","e4abf4fad086c125b5cff5b5"],
  ["img/field-forest.webp","70514741323738304b59d2f5"],
  ["img/field-hills.webp","2b125d3fd41a5240adc41e17"],
  ["img/field-marsh.webp","9beb0efa9b21d4d221f2c8c5"],
  ["img/field-mountain.webp","574422465a708d8980bc2cca"],
  ["img/field-plains.webp","03fb334fb27da6c3067db0aa"],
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
  ["img/men-archers.webp","20510207c786f3894900b139"],
  ["img/men-ashbound.webp","94f14ef8e6580525c79471a7"],
  ["img/men-axemen.webp","04780ec11da789547659588e"],
  ["img/men-dragon.webp","e551a4496dd52e8d33f43108"],
  ["img/men-drifters.webp","fcf35f8d60dd8ccc41a0f245"],
  ["img/men-emberguard.webp","813293f1df6c23408a123796"],
  ["img/men-engine.webp","0c5714fcf626f90eb6da841f"],
  ["img/men-hushed.webp","939fb25b37123c407ea0173f"],
  ["img/men-knights.webp","cf9c2c6e1c180736e47630c6"],
  ["img/men-menatarms.webp","a4eab3a9092f102fc49ecc41"],
  ["img/men-rangers.webp","31175314e0851431fd7ef9d9"],
  ["img/men-riders.webp","80b73c54da5f0804492adc67"],
  ["img/men-sellswords.webp","ca371d1a4ec204d685030810"],
  ["img/men-siege.webp","a0df53e5d787c1981b50f0d8"],
  ["img/men-spears.webp","7ac485f2621d91833ba7b287"],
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
  ["js/engine/advice.js","b0f92b59d4aa2880ddf38e92"],
  ["js/engine/ai-eye.js","d6b911dae8ce39ac3ff59253"],
  ["js/engine/ai-war.js","1e3a0a55ac09995192d6198b"],
  ["js/engine/ai.js","ee67270a86f6a77962c4346e"],
  ["js/engine/battle.js","3ec2ed582382e1aa42dc07f4"],
  ["js/engine/battle/ai.js","b34a9bd87acb5bc3a97a2a85"],
  ["js/engine/battle/auto.js","fa385200f8bf5c3cbf7a715c"],
  ["js/engine/battle/core.js","45ee85a129e51f2f831f3ce7"],
  ["js/engine/battle/end.js","d5c177eaf97d8e07437468ec"],
  ["js/engine/battle/fight.js","1500dce8014c59aa32469b81"],
  ["js/engine/battle/info.js","5758f8d1cf31db8f7f2387cc"],
  ["js/engine/battle/lines.js","1687a2d1ed290843326ffdf1"],
  ["js/engine/battle/morale.js","500908b3f86678eccfa1b1a6"],
  ["js/engine/battle/move.js","9039dfc4f673986a67d3c1eb"],
  ["js/engine/battle/moves.js","4738a97f465288a0e796c482"],
  ["js/engine/battle/orders.js","2363b035b3544ee1e6f27385"],
  ["js/engine/battle/setup.js","d0c3f05e829b1fbd70d3a279"],
  ["js/engine/battle/spells.js","ed9176002a2efe30e9bedc68"],
  ["js/engine/battle/step.js","a84dea910252279ab7d84895"],
  ["js/engine/battle/tell.js","96fc72630a1a2fd52c1ff6e7"],
  ["js/engine/core.js","9f39179ba1060dd14692aba4"],
  ["js/engine/council.js","36d0a208d5bdc705446c77b1"],
  ["js/engine/court.js","3b18fa00d97db76ee81e81f0"],
  ["js/engine/data/battle-lines.js","e2d33ed42937580b2d954b3b"],
  ["js/engine/data/buildings.js","e3c3cf2ba8c4bf3d5cca8273"],
  ["js/engine/data/clues.js","b049c3707b42996d811a4e30"],
  ["js/engine/data/combat.js","bd0e3613fef8055cc352ce23"],
  ["js/engine/data/council.js","5a4c2bb4b0977b4511506db4"],
  ["js/engine/data/difficulty.js","c93b6e7982601d84e5f187bf"],
  ["js/engine/data/doings.js","c58db087dce5ff0d22b39125"],
  ["js/engine/data/envoy-lines.js","497a1bb786288080de741b47"],
  ["js/engine/data/epilogue.js","a087851476269c61d50d4074"],
  ["js/engine/data/epilogue_more.js","beebdc75ab7176ae71f69b3c"],
  ["js/engine/data/favours.js","3a351a2492eec473c8bddfa9"],
  ["js/engine/data/houses.js","96871b10689935615058fb91"],
  ["js/engine/data/ids.js","32987ebe068415b0c36ee685"],
  ["js/engine/data/laws.js","ab0f88de3c97b6bb2a643d30"],
  ["js/engine/data/miracles.js","2e16ce09de509e94af881fc7"],
  ["js/engine/data/north.js","3650d59ae0ee09bf197480fc"],
  ["js/engine/data/oaths.js","e3c69a2fd8d446d8a1776170"],
  ["js/engine/data/people.js","c4486dd0aee6fd2342eb7b30"],
  ["js/engine/data/places.js","4636363558f81ad5176b0470"],
  ["js/engine/data/powers.js","3771db70b37b38ced6840193"],
  ["js/engine/data/provinces.js","cdf66f29d42cdf04cedb74bb"],
  ["js/engine/data/ranks.js","5a67c45b1ec613868c9e97bd"],
  ["js/engine/data/storylib.js","eadcfbea372c82e78b622152"],
  ["js/engine/data/units.js","c6f9c65fe56272f7d473016b"],
  ["js/engine/data/war.js","9b8ac082f769a10ccb47379d"],
  ["js/engine/data/works.js","c496632329c8f47618155401"],
  ["js/engine/diplomacy.js","4c8c22e2b8ae83274160cd2e"],
  ["js/engine/economy.js","3514d9684a63228cd236cb7e"],
  ["js/engine/effects.js","e6c22413e9871b7ce8449494"],
  ["js/engine/endings.js","783549864457536ce904c801"],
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
  ["js/engine/events/places.js","7892b67bdf0be8bc9ccf101b"],
  ["js/engine/events/seasons.js","bbe2876859f85dd18db715e9"],
  ["js/engine/events/sieges.js","5e0d1badab285cebb2c6e85d"],
  ["js/engine/events/spine.js","a9e081e93151901aed7c5782"],
  ["js/engine/events/story_act1.js","71c6afb0a293879579aacb91"],
  ["js/engine/events/story_act2.js","d034d4c1e21ec74ff7a63886"],
  ["js/engine/events/story_act3.js","5e34e32197bb2f1282972831"],
  ["js/engine/grey.js","ecfd9f9c84296acbccc67de1"],
  ["js/engine/houses-info.js","01bce2a23aa2bff026c37444"],
  ["js/engine/houses.js","21715307c02ec9682add9f32"],
  ["js/engine/index.js","bba3021de674c72acc97e071"],
  ["js/engine/ledger.js","0311887bc8192f154f394ef8"],
  ["js/engine/military.js","319ecf20995a47abd9517ba0"],
  ["js/engine/north/falls.js","1e3ee3a877ebd41b1d34ba72"],
  ["js/engine/north/gloom.js","d54e9975d4ca1f0f436a00e3"],
  ["js/engine/north/host.js","9f580c2d8c89dbc25604e8c4"],
  ["js/engine/north/info.js","efb682d337b9dc523a5ec126"],
  ["js/engine/north/last.js","1c08b146b2054b4a473acbae"],
  ["js/engine/oaths.js","620dec3d04588afb153c6f49"],
  ["js/engine/provinces-info.js","651dac22c1403f530b008a64"],
  ["js/engine/rng.js","12a5eb876be3fdf5ec7eccc5"],
  ["js/engine/season.js","fe2f7629fd6e6dd9003ea417"],
  ["js/engine/state.js","42620fb627d1905ea0e84a00"],
  ["js/engine/towns.js","f227416e019c570a9cc9293e"],
  ["js/engine/war/actions.js","c71f1e2ef986746119447c3e"],
  ["js/engine/war/armies.js","09ee28490c933d71d2446a47"],
  ["js/engine/war/conquest.js","f23a8f2129b40677fb71d229"],
  ["js/engine/war/fight.js","a6f74f3dc378081738d99d64"],
  ["js/engine/war/info.js","af007588a44aa566f5b55cc1"],
  ["js/engine/war/intel.js","ee749aab99298f78df4afe20"],
  ["js/engine/war/others.js","a526499be2ec06fb5c07fa67"],
  ["js/engine/war/plans.js","377a877fc6ee0ab395fb8ef1"],
  ["js/engine/war/recruit.js","3340b88c1bacf4c6d4639aad"],
  ["js/engine/war/season.js","ab9604f717eda5f865ad74d4"],
  ["js/engine/war/story.js","bdc81ecf670c98e640349422"],
  ["js/engine/works.js","ce690137ad08a3b5d1a9f830"],
  ["js/main.js","817c7d3a4e96ef85c0d04791"],
  ["js/ui/app.js","06f43fedc228f784758e144f"],
  ["js/ui/audio.js","a2db196ded216e08547d2f8f"],
  ["js/ui/battle/effects.js","0b70d3e31edccb5bb2853575"],
  ["js/ui/battle/ground.js","9888d71436966806ddec5b9c"],
  ["js/ui/battle/host.js","f12fb3718290592a2522c29d"],
  ["js/ui/battle/hud.js","5f4ef78307017095b9b1eee9"],
  ["js/ui/battle/link.js","e4d01fdeba8ef9dcb0c00c92"],
  ["js/ui/battle/men.js","c8cea33a725ec9a574507b02"],
  ["js/ui/battle/pages.js","09bf33f9e0ba2edc0e500c0f"],
  ["js/ui/battle/paint.js","e3347795f60027037d334753"],
  ["js/ui/battleview.js","603f47394d62580430b329ae"],
  ["js/ui/dom.js","6e6214806a5eb2d2fceca226"],
  ["js/ui/fx.js","f5e890b848f344fdaa7e5c23"],
  ["js/ui/icons.js","c65a7c176476c897e4fb4e1c"],
  ["js/ui/icons/charges.js","cac9325aac3211d048addfe6"],
  ["js/ui/icons/glyphs.js","ce721c76d58c15b78594dc4f"],
  ["js/ui/icons/marks.js","a3a2f376c03675be9805000e"],
  ["js/ui/map.js","68b34e12134969ea2528aec4"],
  ["js/ui/map/geo.js","b4eb1162ceacd40c978e1740"],
  ["js/ui/map/paint.js","1599a504ac557075cfec6434"],
  ["js/ui/map/pieces.js","ec3666244df92f4fed667a6a"],
  ["js/ui/map/read.js","f2f9d3dffbfdec0355ea5022"],
  ["js/ui/map/season.js","2165c12c9f2ff671dda5760a"],
  ["js/ui/map/town.js","eebe26e2f7cda69c32caa697"],
  ["js/ui/mapdata.js","0eee97c90be8bea58f620d08"],
  ["js/ui/savecode.js","837a7bf554676e2529191e04"],
  ["js/ui/screens/account.js","7ccdbd69236fbf9e101b8505"],
  ["js/ui/screens/battle.js","bbe130919ad66934c0da60d1"],
  ["js/ui/screens/cards.js","7b5a90bf9c3d1d68f81d3f00"],
  ["js/ui/screens/chronicle.js","20897bda556e53f7a44d8c56"],
  ["js/ui/screens/council.js","011355419ee38b244ac464e6"],
  ["js/ui/screens/court.js","26960620993f7cec1d6cf0a6"],
  ["js/ui/screens/ending.js","1ca5a0de2a282cd6e9317db6"],
  ["js/ui/screens/envoys.js","376ee7a55bf5fb0649c079a6"],
  ["js/ui/screens/hearth.js","feda77858efdde08a3882675"],
  ["js/ui/screens/help.js","0e1b4fd1452ddbfbe0f4151d"],
  ["js/ui/screens/host.js","5342074dce72ce30d84c2c70"],
  ["js/ui/screens/map.js","3249fdcdb80878db588f992d"],
  ["js/ui/screens/menu.js","f31eeb175ffe75bc4e31680a"],
  ["js/ui/screens/newreign.js","8b2be1ffc4887455cea29768"],
  ["js/ui/screens/placeholder.js","fdbce74af79f08e474b8bdba"],
  ["js/ui/screens/province.js","ad93985739d3e80d3a483221"],
  ["js/ui/screens/realm.js","6cd676412f18686bb6ce5186"],
  ["js/ui/screens/seasonend.js","1da3e42b599a71049aa85aa1"],
  ["js/ui/screens/title.js","e60c71859b95920e791a4e36"],
  ["js/ui/screens/war.js","dcb381205bb076c110dd1e3f"],
  ["js/ui/screens/works.js","e12718fe7568e100e76334cc"],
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
