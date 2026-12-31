// Made by tools/pack.mjs. Keeps the whole game on the phone.
'use strict';
const BUILD = "fbae971b7c22a3e9";
const FILES = [
  ["index.html",""],
  ["css/battle.css","99400323686d19457c20d044"],
  ["css/court.css","b8df15b1ebc76a2bc428cf31"],
  ["css/host.css","5c29de46092b1fe20d55749c"],
  ["css/map.css","6d43bb09d701b327159dc6e1"],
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
  ["img/scene-farm.webp","6875d11773d3a1d5a1caea48"],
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
  ["js/engine/advice.js","21eedef131e7efd8f7119353"],
  ["js/engine/ai-eye.js","fe4c5b22e76fa39176c844cd"],
  ["js/engine/ai-war.js","dbde26be84f384ee0b44da99"],
  ["js/engine/ai.js","3f29739fd31832b9eac0eaa4"],
  ["js/engine/battle.js","35bc5367b8e2e049fd5ca5fe"],
  ["js/engine/battle/ai.js","ac13b6d3169beef7f5f6b73d"],
  ["js/engine/battle/auto.js","fa385200f8bf5c3cbf7a715c"],
  ["js/engine/battle/core.js","45ee85a129e51f2f831f3ce7"],
  ["js/engine/battle/end.js","dcd204dc4f0398cfaa2d1c66"],
  ["js/engine/battle/fight.js","1500dce8014c59aa32469b81"],
  ["js/engine/battle/info.js","eb53ebdd15cdfd3e189d8f3e"],
  ["js/engine/battle/lines.js","1687a2d1ed290843326ffdf1"],
  ["js/engine/battle/morale.js","500908b3f86678eccfa1b1a6"],
  ["js/engine/battle/move.js","9039dfc4f673986a67d3c1eb"],
  ["js/engine/battle/moves.js","6736ce879db560babe83852e"],
  ["js/engine/battle/orders.js","c32b80a7f35d76346dbb68c0"],
  ["js/engine/battle/setup.js","82a39d8537a2e05147b5f8ef"],
  ["js/engine/battle/spells.js","ed9176002a2efe30e9bedc68"],
  ["js/engine/battle/step.js","a84dea910252279ab7d84895"],
  ["js/engine/battle/tell.js","5b1cdf2af695d034bd9c734a"],
  ["js/engine/core.js","7e530071ece9671631979620"],
  ["js/engine/council.js","6227fa5eb6d3ae9c651cc93a"],
  ["js/engine/court.js","db72e922da051ae1a3f8c20e"],
  ["js/engine/data/battle-lines.js","86b7158ac7538dc7bbc56ddd"],
  ["js/engine/data/buildings.js","e3c3cf2ba8c4bf3d5cca8273"],
  ["js/engine/data/clues.js","b049c3707b42996d811a4e30"],
  ["js/engine/data/combat.js","bd0e3613fef8055cc352ce23"],
  ["js/engine/data/council.js","5a4c2bb4b0977b4511506db4"],
  ["js/engine/data/difficulty.js","85d873a082b02d8ae1b075e4"],
  ["js/engine/data/doings.js","20f40e89777dbaed2e72e081"],
  ["js/engine/data/envoy-lines.js","0923f73b93c0a100d7001e83"],
  ["js/engine/data/epilogue.js","5f7285b169fd4aa08767e6bb"],
  ["js/engine/data/epilogue_more.js","ba7f806cfaadc526c1a9724e"],
  ["js/engine/data/favours.js","3a351a2492eec473c8bddfa9"],
  ["js/engine/data/houses.js","fa81f16ff08db7de8a59b446"],
  ["js/engine/data/ids.js","1f74ac7c1126078fb006ec8f"],
  ["js/engine/data/laws.js","ab0f88de3c97b6bb2a643d30"],
  ["js/engine/data/miracles.js","63864a965368718cb877ae74"],
  ["js/engine/data/north.js","6fd5b1aff35f8696447478cb"],
  ["js/engine/data/oaths.js","4e4ed906ca4cedc61cfe1015"],
  ["js/engine/data/people.js","23beaddde2b8ef75b64f29a9"],
  ["js/engine/data/places.js","dddc7feba471a1d421ff3274"],
  ["js/engine/data/powers.js","69611b13879acb77c1548db9"],
  ["js/engine/data/provinces.js","cdf66f29d42cdf04cedb74bb"],
  ["js/engine/data/ranks.js","5a67c45b1ec613868c9e97bd"],
  ["js/engine/data/storylib.js","7aca471399c86c28984bbfd3"],
  ["js/engine/data/units.js","c6f9c65fe56272f7d473016b"],
  ["js/engine/data/war.js","257bf130cdaeaba15f707c0c"],
  ["js/engine/data/works.js","c496632329c8f47618155401"],
  ["js/engine/diplomacy.js","83465266419c208d6ef5e17b"],
  ["js/engine/economy.js","f7892bfd5dbb75e538259354"],
  ["js/engine/effects.js","41e96d1dda6419a627312029"],
  ["js/engine/endings.js","783549864457536ce904c801"],
  ["js/engine/estates.js","333ccaf918d3f9fad2678706"],
  ["js/engine/events.js","f5f003cf6674600f7023d9f5"],
  ["js/engine/events/council.js","85c4118642870a029804fddb"],
  ["js/engine/events/crises.js","d666c1aa417d31405978d1b7"],
  ["js/engine/events/dragon.js","46f6fb63721c504a7acc148c"],
  ["js/engine/events/harcourt.js","27e58103a04e597ac99686e1"],
  ["js/engine/events/houses.js","9f89f9c383223d049bbf86e6"],
  ["js/engine/events/inside.js","e91f238b4bf2cfc1461cd040"],
  ["js/engine/events/last_winters.js","28a674db9c4f6cbfaae703a0"],
  ["js/engine/events/north.js","0b5f66e4e2415aca418df4de"],
  ["js/engine/events/petitions_a1.js","2eb250e23e8f07c379811127"],
  ["js/engine/events/petitions_a2.js","edd5ccf3d72a26c94aecc659"],
  ["js/engine/events/petitions_a3.js","46123ff36b816643154ba3f2"],
  ["js/engine/events/petitions_b1.js","1e78cc783f6fe97643e674be"],
  ["js/engine/events/petitions_b2.js","ba89e944d73307152c776e48"],
  ["js/engine/events/places.js","7c3acdaa4cfbc12cdb45dccd"],
  ["js/engine/events/seasons.js","a8462538481e5c1ee8f47965"],
  ["js/engine/events/sieges.js","dda194d6d6260e01e23e4bab"],
  ["js/engine/events/spine.js","9af9aec09b8e263ef6f335fc"],
  ["js/engine/events/story_act1.js","a27d80ae8d9274f1dc21edeb"],
  ["js/engine/events/story_act2.js","f84534d23283c50d8ae61441"],
  ["js/engine/events/story_act3.js","7df51963267d3f44659e7fc0"],
  ["js/engine/grey.js","ca0038c3c7ba02da4a75fedc"],
  ["js/engine/houses-info.js","eb23ae9a7b0bb2f8e1c82d29"],
  ["js/engine/houses.js","027623bfc0afdd62602def18"],
  ["js/engine/index.js","d5e740e7deaad22e67c48f5a"],
  ["js/engine/ledger.js","25cf680b63543931223fbdb5"],
  ["js/engine/military.js","057bbaab601f56d44099786c"],
  ["js/engine/north/falls.js","07053bfb44266bb8c3356ccd"],
  ["js/engine/north/gloom.js","0d8b5fbb9c2216d295dc9cc5"],
  ["js/engine/north/host.js","61aae8e3627b0c89099066be"],
  ["js/engine/north/info.js","28482091d74433d4ef9540c8"],
  ["js/engine/north/last.js","f3c061ec45fb26460999c382"],
  ["js/engine/oaths.js","e9948b9a69089e75eb2e5024"],
  ["js/engine/provinces-info.js","8b5cc4e5edd1082acf2594f8"],
  ["js/engine/rng.js","12a5eb876be3fdf5ec7eccc5"],
  ["js/engine/season.js","bbbc6a3d067aa226cefdfa71"],
  ["js/engine/state.js","27cb8136b3a84e4846f60703"],
  ["js/engine/threat.js","d7f5a8009ac577f3fafa80f6"],
  ["js/engine/towns.js","661338dbccddf00bec1df7ea"],
  ["js/engine/war/actions.js","38f63f67ae2ae09d59a49782"],
  ["js/engine/war/armies.js","fd86387c2cedacafaa60434e"],
  ["js/engine/war/conquest.js","a9e898efb8f9aba06a0c19e2"],
  ["js/engine/war/fight.js","33d02763645f6008b5aafc4e"],
  ["js/engine/war/info.js","38b52585100ab05aa1ace03c"],
  ["js/engine/war/intel.js","bc0d143fc3a645975420d648"],
  ["js/engine/war/others.js","0ec3c3fb36d1e443baae1abe"],
  ["js/engine/war/plans.js","377a877fc6ee0ab395fb8ef1"],
  ["js/engine/war/recruit.js","3340b88c1bacf4c6d4639aad"],
  ["js/engine/war/season.js","fc4c4f6ee1b475a9e33ca32d"],
  ["js/engine/war/story.js","82a16cbad955b6a31a0ee96a"],
  ["js/engine/works.js","32a79a82480399af6e76e433"],
  ["js/main.js","6b502ab607f7eeb5e17d10bf"],
  ["js/ui/app.js","2151f489f9bc7807878c6be7"],
  ["js/ui/audio.js","a2db196ded216e08547d2f8f"],
  ["js/ui/battle/beats.js","8e049019b48c0c52ffc326b3"],
  ["js/ui/battle/effects.js","0b70d3e31edccb5bb2853575"],
  ["js/ui/battle/ground.js","5b14df5c52acdc402c43599c"],
  ["js/ui/battle/hall.js","a3708c7e191f623097aa91e0"],
  ["js/ui/battle/host.js","d2e5a9ca414f566ff29634c4"],
  ["js/ui/battle/hud.js","94264f341893e43eea4d573a"],
  ["js/ui/battle/link.js","e6d6ed37eb4fc0d8bde1fa8d"],
  ["js/ui/battle/men.js","4fadeb6f1f87b811231c0e91"],
  ["js/ui/battle/pages.js","705c5707b30dbeb0b5d8dac2"],
  ["js/ui/battle/paint.js","e845425958a6a8fc23f1e327"],
  ["js/ui/battleview.js","ffc42afb8db8c27edee41aa5"],
  ["js/ui/dom.js","eeaea148d827ba6fc8e8d06a"],
  ["js/ui/fit.js","9478fa769c3a34dfc3ba8be8"],
  ["js/ui/fx.js","f5e890b848f344fdaa7e5c23"],
  ["js/ui/icons.js","c65a7c176476c897e4fb4e1c"],
  ["js/ui/icons/charges.js","cac9325aac3211d048addfe6"],
  ["js/ui/icons/glyphs.js","ce721c76d58c15b78594dc4f"],
  ["js/ui/icons/marks.js","a3a2f376c03675be9805000e"],
  ["js/ui/map.js","68b34e12134969ea2528aec4"],
  ["js/ui/map/geo.js","b4eb1162ceacd40c978e1740"],
  ["js/ui/map/paint.js","79355c6638de81c1ecc327fa"],
  ["js/ui/map/pieces.js","ec3666244df92f4fed667a6a"],
  ["js/ui/map/read.js","ae18c15782838ecc7dd1080e"],
  ["js/ui/map/season.js","2165c12c9f2ff671dda5760a"],
  ["js/ui/map/town.js","eebe26e2f7cda69c32caa697"],
  ["js/ui/mapdata.js","0eee97c90be8bea58f620d08"],
  ["js/ui/savecode.js","4b96691c36b7ae7805dfa5da"],
  ["js/ui/screens/account.js","dbfa54116c17bccfd940f170"],
  ["js/ui/screens/battle.js","8e0f8752eb3195f7b82fe3d4"],
  ["js/ui/screens/cards.js","aa6edc5cffd691152c60457c"],
  ["js/ui/screens/chronicle.js","20897bda556e53f7a44d8c56"],
  ["js/ui/screens/council.js","7006ef24a0fca5276463fd69"],
  ["js/ui/screens/court.js","75cfd738ff6a3843e059b4ab"],
  ["js/ui/screens/ending.js","1ca5a0de2a282cd6e9317db6"],
  ["js/ui/screens/envoys.js","1156739a924f95024f8ff69f"],
  ["js/ui/screens/explain.js","dbbfc201f601dbbfd1c27ea5"],
  ["js/ui/screens/hearth.js","c07a1eb2fef31dfee0d75a6a"],
  ["js/ui/screens/help.js","9d35045e3650915be693aef9"],
  ["js/ui/screens/host.js","55f24b43edbe201ba93faabe"],
  ["js/ui/screens/map.js","2c273f203eba5fdf47a50423"],
  ["js/ui/screens/menu.js","5c7f226546d3a5bb0aeaef70"],
  ["js/ui/screens/newreign.js","174d9d796312398883cdebf0"],
  ["js/ui/screens/opening.js","2d4e08ffc56d8d9502a0acd4"],
  ["js/ui/screens/placeholder.js","fdbce74af79f08e474b8bdba"],
  ["js/ui/screens/province.js","519effe35044ad59ffa09e4c"],
  ["js/ui/screens/realm.js","844268252881239e954c5588"],
  ["js/ui/screens/seasonend.js","e225402403738ce00cded1cd"],
  ["js/ui/screens/title.js","e60c71859b95920e791a4e36"],
  ["js/ui/screens/war.js","00bf108e7472596fcfbcb8ea"],
  ["js/ui/screens/works.js","e12718fe7568e100e76334cc"],
  ["js/ui/signs.js","634efb5ec4590322d5730178"],
  ["js/ui/store.js","0f962c20adb22049bf3a189f"],
  ["js/ui/update.js","27b9a4e5251acb17ce29c386"],
  ["js/ui/words.js","b47a8685780b9a2689e63e38"],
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
