// Made by tools/pack.mjs. Keeps the whole game on the phone.
'use strict';
const BUILD = "2769c319d1fbc743";
const FILES = [
  ["index.html",""],
  ["css/battle.css","db32b3d68951831b503b3345"],
  ["css/court.css","775a7a9821ad298c43be70ca"],
  ["css/host.css","4652bbdfe8c94cf482f0420a"],
  ["css/map.css","2945f3b4336ee3546d784277"],
  ["css/realm.css","889a7eae0263ce71a65c4d75"],
  ["css/screens.css","3c2cdb5f763832987065fe84"],
  ["css/style.css","c22edfef669959fb16b8d9da"],
  ["css/tokens.css","a3cb279f9aba3b93a3f707a9"],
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
  ["img/scene-march.webp","a114e3532287e33c434a8ffe"],
  ["img/scene-ruin.webp","8eed4b95293018299e7da5c3"],
  ["img/scene-shrine.webp","974c358775c2786c07455292"],
  ["img/scene-snow.webp","2a6d54c4d4d3a8ed620dfb13"],
  ["img/scene-title.webp","1394f84729203dbe5926395b"],
  ["img/scene-village.webp","ef14cc6396a30aa160bc3519"],
  ["img/scene-wall.webp","2a9d7acbaf7e37aef5347947"],
  ["img/scene-waste.webp","d0f5a78608480cb0d934693b"],
  ["img/scene-window.webp","02ab183a3303f290cffd1bce"],
  ["js/engine-entry.js","3477978d1aea586e8c942b71"],
  ["js/engine/advice.js","371667ae2c880c90c9ebf2a4"],
  ["js/engine/ai-eye.js","d6b911dae8ce39ac3ff59253"],
  ["js/engine/ai-war.js","8c416ec39c7772811edb4eec"],
  ["js/engine/ai.js","8e4854288454c5f8da6df562"],
  ["js/engine/battle.js","519df49801852cd8d1d7cb5d"],
  ["js/engine/battle/ai.js","b34a9bd87acb5bc3a97a2a85"],
  ["js/engine/battle/auto.js","fa385200f8bf5c3cbf7a715c"],
  ["js/engine/battle/core.js","45ee85a129e51f2f831f3ce7"],
  ["js/engine/battle/end.js","d5c177eaf97d8e07437468ec"],
  ["js/engine/battle/fight.js","1500dce8014c59aa32469b81"],
  ["js/engine/battle/info.js","e8c56a72013343e332e19be9"],
  ["js/engine/battle/lines.js","1687a2d1ed290843326ffdf1"],
  ["js/engine/battle/morale.js","500908b3f86678eccfa1b1a6"],
  ["js/engine/battle/move.js","9039dfc4f673986a67d3c1eb"],
  ["js/engine/battle/moves.js","8c01df775518c2c7aa953ba7"],
  ["js/engine/battle/orders.js","2363b035b3544ee1e6f27385"],
  ["js/engine/battle/setup.js","d0c3f05e829b1fbd70d3a279"],
  ["js/engine/battle/spells.js","ed9176002a2efe30e9bedc68"],
  ["js/engine/battle/step.js","a84dea910252279ab7d84895"],
  ["js/engine/battle/tell.js","96fc72630a1a2fd52c1ff6e7"],
  ["js/engine/core.js","103369f9d4db0fa0cc7fa2be"],
  ["js/engine/council.js","36d0a208d5bdc705446c77b1"],
  ["js/engine/court.js","ea35ac5823ff97f888708c29"],
  ["js/engine/data/battle-lines.js","3ef4e1e6f0c0c23bebeb1bf8"],
  ["js/engine/data/buildings.js","e3c3cf2ba8c4bf3d5cca8273"],
  ["js/engine/data/clues.js","b049c3707b42996d811a4e30"],
  ["js/engine/data/combat.js","bd0e3613fef8055cc352ce23"],
  ["js/engine/data/council.js","5a4c2bb4b0977b4511506db4"],
  ["js/engine/data/difficulty.js","c93b6e7982601d84e5f187bf"],
  ["js/engine/data/doings.js","ac7e5b4cbd957e65d3046822"],
  ["js/engine/data/envoy-lines.js","688754ac4b11fcbae3192836"],
  ["js/engine/data/epilogue.js","aeba1c83edbe62cfa688ef67"],
  ["js/engine/data/epilogue_more.js","beebdc75ab7176ae71f69b3c"],
  ["js/engine/data/favours.js","3a351a2492eec473c8bddfa9"],
  ["js/engine/data/houses.js","3c6733acae469572726921c1"],
  ["js/engine/data/ids.js","32987ebe068415b0c36ee685"],
  ["js/engine/data/laws.js","ab0f88de3c97b6bb2a643d30"],
  ["js/engine/data/miracles.js","2e16ce09de509e94af881fc7"],
  ["js/engine/data/north.js","cf1ed5f282daa439416ac9c8"],
  ["js/engine/data/oaths.js","c9fdc42c75a780584c5b6bc0"],
  ["js/engine/data/people.js","c4486dd0aee6fd2342eb7b30"],
  ["js/engine/data/places.js","4636363558f81ad5176b0470"],
  ["js/engine/data/powers.js","a83695f6375c0edd2b153fcd"],
  ["js/engine/data/provinces.js","cdf66f29d42cdf04cedb74bb"],
  ["js/engine/data/ranks.js","5a67c45b1ec613868c9e97bd"],
  ["js/engine/data/storylib.js","421b1714829abe4f9ec4dde5"],
  ["js/engine/data/units.js","c6f9c65fe56272f7d473016b"],
  ["js/engine/data/war.js","ed3696da5c713d2aef4e9c62"],
  ["js/engine/data/works.js","c496632329c8f47618155401"],
  ["js/engine/diplomacy.js","9728c139412db889dbaa3ae1"],
  ["js/engine/economy.js","c1275b10bd6269508a731a77"],
  ["js/engine/effects.js","e6c22413e9871b7ce8449494"],
  ["js/engine/endings.js","783549864457536ce904c801"],
  ["js/engine/estates.js","4d744c852f08f5277fdf8626"],
  ["js/engine/events.js","f5f003cf6674600f7023d9f5"],
  ["js/engine/events/council.js","53c1aa1b6af77afe4561cc8d"],
  ["js/engine/events/crises.js","a07027021169bad09f16da7a"],
  ["js/engine/events/dragon.js","194c0e2239dab650bb0ac734"],
  ["js/engine/events/harcourt.js","279e6236eda0b22cbe1bdc42"],
  ["js/engine/events/houses.js","59c22f4f94612290685e8574"],
  ["js/engine/events/last_winters.js","1635a81319172166442f5ce3"],
  ["js/engine/events/north.js","c42293e2743e9d5db9bee4d4"],
  ["js/engine/events/petitions_a1.js","6e8cfba0b4ca335c1a953688"],
  ["js/engine/events/petitions_a2.js","4dab32170e01559923482b5e"],
  ["js/engine/events/petitions_a3.js","16d5107f7aacdd35f26a3f1e"],
  ["js/engine/events/petitions_b1.js","9c41406082952f7281210334"],
  ["js/engine/events/petitions_b2.js","540b8b4f1a102dff18e8b2d7"],
  ["js/engine/events/places.js","29099fab3de8d41c7eb3195c"],
  ["js/engine/events/seasons.js","63d24bbc9cc56dd9bcb0d95a"],
  ["js/engine/events/sieges.js","5e0d1badab285cebb2c6e85d"],
  ["js/engine/events/spine.js","d43e55ff0589eb89e6cd50b9"],
  ["js/engine/events/story_act1.js","38793bbee063242f8549eca7"],
  ["js/engine/events/story_act2.js","f38fbc3b0229b8892a7c22db"],
  ["js/engine/events/story_act3.js","561e718a9d556d0068c76c89"],
  ["js/engine/grey.js","ecfd9f9c84296acbccc67de1"],
  ["js/engine/houses-info.js","01bce2a23aa2bff026c37444"],
  ["js/engine/houses.js","64aab387a9ae1feb6b115213"],
  ["js/engine/index.js","bba3021de674c72acc97e071"],
  ["js/engine/ledger.js","be2a48653d74b669c32c4abb"],
  ["js/engine/military.js","319ecf20995a47abd9517ba0"],
  ["js/engine/north/falls.js","6b13e9830d0ff7e91ed157b6"],
  ["js/engine/north/gloom.js","d54e9975d4ca1f0f436a00e3"],
  ["js/engine/north/host.js","d2539f9499514038be038d29"],
  ["js/engine/north/info.js","efb682d337b9dc523a5ec126"],
  ["js/engine/north/last.js","f4ecf610a4f4bec5406f8fc1"],
  ["js/engine/oaths.js","8bf0399235293d11cb7f35d9"],
  ["js/engine/provinces-info.js","651dac22c1403f530b008a64"],
  ["js/engine/rng.js","12a5eb876be3fdf5ec7eccc5"],
  ["js/engine/season.js","8be166a75839a196e6483498"],
  ["js/engine/state.js","c77ace6012492f2e777b9c53"],
  ["js/engine/towns.js","f227416e019c570a9cc9293e"],
  ["js/engine/war/actions.js","c71f1e2ef986746119447c3e"],
  ["js/engine/war/armies.js","09ee28490c933d71d2446a47"],
  ["js/engine/war/conquest.js","f23a8f2129b40677fb71d229"],
  ["js/engine/war/fight.js","d130d74f81f12573c0413e25"],
  ["js/engine/war/info.js","a5aca13326002147dfd55abc"],
  ["js/engine/war/intel.js","fffe93001c0f1b99d14ec6e6"],
  ["js/engine/war/others.js","a526499be2ec06fb5c07fa67"],
  ["js/engine/war/plans.js","377a877fc6ee0ab395fb8ef1"],
  ["js/engine/war/recruit.js","3340b88c1bacf4c6d4639aad"],
  ["js/engine/war/season.js","ab9604f717eda5f865ad74d4"],
  ["js/engine/war/story.js","bdc81ecf670c98e640349422"],
  ["js/engine/works.js","c67cbc264c3c4404cf2fa2a8"],
  ["js/main.js","6b502ab607f7eeb5e17d10bf"],
  ["js/ui/app.js","17c12616a1347dc3c59ac19f"],
  ["js/ui/audio.js","a2db196ded216e08547d2f8f"],
  ["js/ui/battle/effects.js","0b70d3e31edccb5bb2853575"],
  ["js/ui/battle/ground.js","150addd9f3c3fd98d4f47825"],
  ["js/ui/battle/host.js","a9ad13fe1cc84a9f36be9bcb"],
  ["js/ui/battle/hud.js","dc94ce7bc20bea4623c26d08"],
  ["js/ui/battle/link.js","3458d5761a89f72452092be3"],
  ["js/ui/battle/men.js","c8cea33a725ec9a574507b02"],
  ["js/ui/battle/pages.js","8c80f838008bfa8d22db74e1"],
  ["js/ui/battle/paint.js","e3347795f60027037d334753"],
  ["js/ui/battleview.js","5c804145e328907c15323831"],
  ["js/ui/dom.js","0d79d2ff3c9e2b169bd89a0c"],
  ["js/ui/fit.js","9478fa769c3a34dfc3ba8be8"],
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
  ["js/ui/savecode.js","4b96691c36b7ae7805dfa5da"],
  ["js/ui/screens/account.js","e36421cfa01e01515333fd6c"],
  ["js/ui/screens/battle.js","7be38e9352460873a5403905"],
  ["js/ui/screens/cards.js","184ec986bdc4e133571ca4ad"],
  ["js/ui/screens/chronicle.js","20897bda556e53f7a44d8c56"],
  ["js/ui/screens/council.js","011355419ee38b244ac464e6"],
  ["js/ui/screens/court.js","6cd8d0f33bb39b90a74f58c0"],
  ["js/ui/screens/ending.js","1ca5a0de2a282cd6e9317db6"],
  ["js/ui/screens/envoys.js","376ee7a55bf5fb0649c079a6"],
  ["js/ui/screens/explain.js","dbbfc201f601dbbfd1c27ea5"],
  ["js/ui/screens/hearth.js","6a34fefc90fb8d2e568234a8"],
  ["js/ui/screens/help.js","ac6c235d1a69a830f6e54bd7"],
  ["js/ui/screens/host.js","21c4facd7e7631037bf0a448"],
  ["js/ui/screens/map.js","35473c3d8f7801a1c8cd1070"],
  ["js/ui/screens/menu.js","5c7f226546d3a5bb0aeaef70"],
  ["js/ui/screens/newreign.js","174d9d796312398883cdebf0"],
  ["js/ui/screens/opening.js","2d4e08ffc56d8d9502a0acd4"],
  ["js/ui/screens/placeholder.js","fdbce74af79f08e474b8bdba"],
  ["js/ui/screens/province.js","3e562dec2bd9e15d386e1df9"],
  ["js/ui/screens/realm.js","6cd676412f18686bb6ce5186"],
  ["js/ui/screens/seasonend.js","1da3e42b599a71049aa85aa1"],
  ["js/ui/screens/title.js","e60c71859b95920e791a4e36"],
  ["js/ui/screens/war.js","92e21415778dbc84dc8376ce"],
  ["js/ui/screens/works.js","e12718fe7568e100e76334cc"],
  ["js/ui/signs.js","2ccc84f081a34731ae58a7b6"],
  ["js/ui/store.js","0f962c20adb22049bf3a189f"],
  ["js/ui/update.js","27b9a4e5251acb17ce29c386"],
  ["js/ui/words.js","91374b4aebe51ca09feb813c"],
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
