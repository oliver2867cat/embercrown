// Made by tools/pack.mjs. Keeps the whole game on the phone.
'use strict';
const BUILD = "da2dc8f5c64f6392";
const FILES = [
  ["index.html",""],
  ["css/battle.css","0aa7d9816b72b0477d7bd72a"],
  ["css/court.css","f929ee9f8c279267dfe2bc57"],
  ["css/host.css","aac2c3c6857479d75b6e8f75"],
  ["css/map.css","7f06528ce08e1bf258375aee"],
  ["css/realm.css","b8d389da2fc2e614d61d4ba3"],
  ["css/screens.css","aaa4403fd15a61ca527d6e42"],
  ["css/style.css","24b907377435381238b3cbdf"],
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
  ["img/scene-bedroom.webp","a2c388dab9447524e944069e"],
  ["img/scene-bridge.webp","f3e58601584fa8744834103e"],
  ["img/scene-burning.webp","0eafa0c2953391e50ef514b7"],
  ["img/scene-camp.webp","b9f8ca86fb80ebfed6bc3233"],
  ["img/scene-cell.webp","cd829394ff6c9e2a9910a9f4"],
  ["img/scene-council.webp","bd05ed9a5ad12b8b50f90e6e"],
  ["img/scene-crypt.webp","0efbed5642c34cea3fc42a26"],
  ["img/scene-dawn.webp","e82dfed9e14173c474591a3e"],
  ["img/scene-drake.webp","e403da6479638d13597374e3"],
  ["img/scene-farm.webp","6875d11773d3a1d5a1caea48"],
  ["img/scene-feast.webp","646ab6ddace627b0a2090d35"],
  ["img/scene-field.webp","abdadaa55aeb5864006e7af5"],
  ["img/scene-forest.webp","511a4541bb1097efa7b175b8"],
  ["img/scene-green.webp","d6a78db74bbd01e54d9745f5"],
  ["img/scene-hall.webp","ee960ebebac4ea39bae12e1d"],
  ["img/scene-harbour.webp","e9a3e543050e0066b80116d7"],
  ["img/scene-hearth.webp","bcd7e8d28dc8a8c443c70414"],
  ["img/scene-inn.webp","68254cc786724ecdb205e4b3"],
  ["img/scene-kitchen.webp","6bf98d60ed20ef75a54634f2"],
  ["img/scene-march.webp","a114e3532287e33c434a8ffe"],
  ["img/scene-market.webp","cab6cc1c940a010841dd3337"],
  ["img/scene-marsh.webp","cea5437863681c1b58581c9c"],
  ["img/scene-mine.webp","d3972e57faee5c60dea103d4"],
  ["img/scene-ruin.webp","8eed4b95293018299e7da5c3"],
  ["img/scene-shrine.webp","974c358775c2786c07455292"],
  ["img/scene-snow.webp","2a6d54c4d4d3a8ed620dfb13"],
  ["img/scene-title.webp","1394f84729203dbe5926395b"],
  ["img/scene-village.webp","ef14cc6396a30aa160bc3519"],
  ["img/scene-wall.webp","2a9d7acbaf7e37aef5347947"],
  ["img/scene-waste.webp","d0f5a78608480cb0d934693b"],
  ["img/scene-window.webp","02ab183a3303f290cffd1bce"],
  ["js/engine-entry.js","3477978d1aea586e8c942b71"],
  ["js/engine/advice.js","409c6fe21e74d4ffc12fa5d7"],
  ["js/engine/ai-eye.js","c75d94045a3506404f2c15a1"],
  ["js/engine/ai-war.js","de09364b3be5ba3638b73959"],
  ["js/engine/ai.js","ce46935106f8e233d37e586f"],
  ["js/engine/battle.js","35bc5367b8e2e049fd5ca5fe"],
  ["js/engine/battle/ai.js","3d36f1de29a09c538509de7e"],
  ["js/engine/battle/auto.js","fa385200f8bf5c3cbf7a715c"],
  ["js/engine/battle/core.js","45ee85a129e51f2f831f3ce7"],
  ["js/engine/battle/end.js","dcd204dc4f0398cfaa2d1c66"],
  ["js/engine/battle/fight.js","a78232a88d174251e524e01b"],
  ["js/engine/battle/info.js","1bf24e9224e2e8f8b68bd3e8"],
  ["js/engine/battle/lines.js","552dd7bc48dcedc1d6bbf767"],
  ["js/engine/battle/morale.js","ef228f6ae35f6be1735c6d3a"],
  ["js/engine/battle/move.js","d10379a19d99083214287d07"],
  ["js/engine/battle/moves.js","72f19a84927d55be08ecfbff"],
  ["js/engine/battle/orders.js","74446cb4253618ae46fd84cd"],
  ["js/engine/battle/setup.js","fd6fec0e7ec70c3f04c3e314"],
  ["js/engine/battle/spells.js","8bc6ba52f7ddb69801d51bab"],
  ["js/engine/battle/step.js","f38cb0618106fdf51a93629e"],
  ["js/engine/battle/tell.js","524171ef84cfe57a7ff733c9"],
  ["js/engine/core.js","6519cad7de32a924911c0694"],
  ["js/engine/council.js","d08c756c0100b5115e12fcc1"],
  ["js/engine/court.js","827aa0f65bd8079fc5855dab"],
  ["js/engine/data/battle-lines.js","e4e65765acf6312eaf3b81b6"],
  ["js/engine/data/buildings.js","8de4929404fbb16bcfe8f8fc"],
  ["js/engine/data/clues.js","45a3c086f8ed1f7803042216"],
  ["js/engine/data/combat.js","bd0e3613fef8055cc352ce23"],
  ["js/engine/data/council.js","eb092d96eee19028eac2598b"],
  ["js/engine/data/difficulty.js","0e0dd158a3825106975b47fc"],
  ["js/engine/data/doings.js","14b71ae9af664104e91d929e"],
  ["js/engine/data/envoy-lines.js","3e453d747a0a50328ec3cac9"],
  ["js/engine/data/epilogue.js","4c24ae31c766c0de8dc7a941"],
  ["js/engine/data/epilogue_more.js","417626f91aa5fb5efd6f0e7d"],
  ["js/engine/data/favours.js","a7b860dd1fde53369953685e"],
  ["js/engine/data/houses.js","f3a868b8a6e612440a2fbf0a"],
  ["js/engine/data/ids.js","73c82a76741b16c0cd0989ee"],
  ["js/engine/data/laws.js","f4f061be1f04a06c925d9bff"],
  ["js/engine/data/miracles.js","e64a021b50b67f8823f92d54"],
  ["js/engine/data/north.js","2d0fddfaaf194155b2c2a8ef"],
  ["js/engine/data/oaths.js","4e4ed906ca4cedc61cfe1015"],
  ["js/engine/data/odds.js","d20c2ce772e30cf15fcbb69e"],
  ["js/engine/data/people.js","e1017a8553813623eb29f95e"],
  ["js/engine/data/places.js","67bf377dda64419f261e0204"],
  ["js/engine/data/powers.js","e75dfaf223759d7721e0f7ff"],
  ["js/engine/data/provinces.js","cdf66f29d42cdf04cedb74bb"],
  ["js/engine/data/ranks.js","fc68c733686d877c19f235a9"],
  ["js/engine/data/storylib.js","75d45b03ba99a99ce2ade523"],
  ["js/engine/data/units.js","c6f9c65fe56272f7d473016b"],
  ["js/engine/data/war.js","6b347c710452679cea0fc846"],
  ["js/engine/data/works.js","919034de8aee4aa6ee093b78"],
  ["js/engine/diplomacy.js","26aff0369808e1bfae3caddc"],
  ["js/engine/economy.js","db313c196854919e89dd0ab2"],
  ["js/engine/effects.js","2d0960cca4d808e1ed377884"],
  ["js/engine/endings.js","6037fe11c442bb6a8b69924b"],
  ["js/engine/estates.js","47b2b33938203bebdd192563"],
  ["js/engine/events.js","86d608e4fbe9cfd4c869965c"],
  ["js/engine/events/council.js","4c37a6d878d9a5410cd041ad"],
  ["js/engine/events/crises.js","2acc1a209dc94f45373fb209"],
  ["js/engine/events/dragon.js","d5e5d56628a640e40e74f6e3"],
  ["js/engine/events/harcourt.js","0a5edf512b5e424f8fee5440"],
  ["js/engine/events/houses.js","4cd07f512c383d03e6e62c5e"],
  ["js/engine/events/inside.js","4eaf0a02963177920bbd5987"],
  ["js/engine/events/last_winters.js","e535470920ece2adf19f9d37"],
  ["js/engine/events/north.js","fb737fe6d5b7b98977fb9b5c"],
  ["js/engine/events/petitions_a1.js","8c234bb4a98b2fcf067cad6f"],
  ["js/engine/events/petitions_a2.js","550c228b0180e72a43e1537a"],
  ["js/engine/events/petitions_a3.js","e3468ff9436b6e4de18572b3"],
  ["js/engine/events/petitions_b1.js","b8331cda50aa050a451990e5"],
  ["js/engine/events/petitions_b2.js","4bac760405e889c61ebd2cf9"],
  ["js/engine/events/places.js","09eaf212dd9cfa4348cc9fe8"],
  ["js/engine/events/seasons.js","21c1af4ae53dd466ca0c872e"],
  ["js/engine/events/sieges.js","2fa539c6adb7058e751d6f6a"],
  ["js/engine/events/spine.js","6e3d94bb3107f713e3c5bdc9"],
  ["js/engine/events/story_act1.js","bfa6ffedd5e00aabffe8062c"],
  ["js/engine/events/story_act2.js","c40453d723bf5b9aea25a658"],
  ["js/engine/events/story_act3.js","7708be383653abaf6839c902"],
  ["js/engine/forecasts.js","2220e73ca2e259d4e6ff1658"],
  ["js/engine/grey.js","ca0038c3c7ba02da4a75fedc"],
  ["js/engine/houses-info.js","fdec52425faaf8867f3bf05c"],
  ["js/engine/houses.js","1a985031b98a26ed94c7832c"],
  ["js/engine/index.js","d5e740e7deaad22e67c48f5a"],
  ["js/engine/ledger.js","7860c546c29d3567329f427d"],
  ["js/engine/military.js","6d50283aed96677bc0be3aa6"],
  ["js/engine/north/falls.js","28ca53d7ae60c2aeaf8f2df9"],
  ["js/engine/north/gloom.js","3c5cbaed0719599e0abc5259"],
  ["js/engine/north/host.js","61aae8e3627b0c89099066be"],
  ["js/engine/north/info.js","28482091d74433d4ef9540c8"],
  ["js/engine/north/last.js","52ef4f1e28d6fe04da65fb56"],
  ["js/engine/oaths.js","99fa4f7e889be2112b46986c"],
  ["js/engine/provinces-info.js","e4e7be6e92253985f0ec27aa"],
  ["js/engine/rng.js","12a5eb876be3fdf5ec7eccc5"],
  ["js/engine/season.js","64de2d8813854f478adec7f0"],
  ["js/engine/state.js","27cb8136b3a84e4846f60703"],
  ["js/engine/threat.js","502155766b32b4ff1cf041a0"],
  ["js/engine/towns.js","b542a4233a0d96f7b2a706c8"],
  ["js/engine/war/actions.js","df4a0cf15660c65776bd5d0d"],
  ["js/engine/war/after.js","78ba5b697a7864a9d8a460ea"],
  ["js/engine/war/armies.js","07fc7c5540daf8c7917a31b0"],
  ["js/engine/war/conquest.js","7a501026f9660d6801c8e408"],
  ["js/engine/war/fight.js","9b09e11b883b9c8cf9329e60"],
  ["js/engine/war/info.js","e96cedd2d3467e977ca69e0c"],
  ["js/engine/war/intel.js","02d5ca7cd69bf241eb117003"],
  ["js/engine/war/others.js","0ec3c3fb36d1e443baae1abe"],
  ["js/engine/war/plans.js","377a877fc6ee0ab395fb8ef1"],
  ["js/engine/war/recruit.js","3340b88c1bacf4c6d4639aad"],
  ["js/engine/war/season.js","fc4c4f6ee1b475a9e33ca32d"],
  ["js/engine/war/story.js","82a16cbad955b6a31a0ee96a"],
  ["js/engine/works.js","fc83ec3b4e672fb5f8c0bd22"],
  ["js/main.js","6b502ab607f7eeb5e17d10bf"],
  ["js/ui/app.js","2a0096a7728c13ebc0301c50"],
  ["js/ui/audio.js","a2db196ded216e08547d2f8f"],
  ["js/ui/battle/beats.js","8e049019b48c0c52ffc326b3"],
  ["js/ui/battle/effects.js","0b70d3e31edccb5bb2853575"],
  ["js/ui/battle/ground.js","abfba220dcbf0b16a84ff2d3"],
  ["js/ui/battle/hall.js","a3708c7e191f623097aa91e0"],
  ["js/ui/battle/host.js","d2e5a9ca414f566ff29634c4"],
  ["js/ui/battle/hud.js","1b5beb46d1b720713af8882d"],
  ["js/ui/battle/link.js","e6d6ed37eb4fc0d8bde1fa8d"],
  ["js/ui/battle/men.js","4fadeb6f1f87b811231c0e91"],
  ["js/ui/battle/names.js","ee028a894ae3416ce32200ed"],
  ["js/ui/battle/pages.js","2a8368114ac9e58c39afe75a"],
  ["js/ui/battle/paint.js","e845425958a6a8fc23f1e327"],
  ["js/ui/battleview.js","053e811e0d31681ce7b927b4"],
  ["js/ui/dom.js","f17cac4e1238d8b3a32f315f"],
  ["js/ui/fit.js","9478fa769c3a34dfc3ba8be8"],
  ["js/ui/fx.js","f5e890b848f344fdaa7e5c23"],
  ["js/ui/icons.js","c65a7c176476c897e4fb4e1c"],
  ["js/ui/icons/charges.js","cac9325aac3211d048addfe6"],
  ["js/ui/icons/glyphs.js","ce721c76d58c15b78594dc4f"],
  ["js/ui/icons/marks.js","a3a2f376c03675be9805000e"],
  ["js/ui/map.js","68b34e12134969ea2528aec4"],
  ["js/ui/map/geo.js","b4eb1162ceacd40c978e1740"],
  ["js/ui/map/paint.js","77fef8b4123d485c8ff8a546"],
  ["js/ui/map/pieces.js","ec3666244df92f4fed667a6a"],
  ["js/ui/map/read.js","126bef3b91268004f605f938"],
  ["js/ui/map/season.js","2165c12c9f2ff671dda5760a"],
  ["js/ui/map/town.js","eebe26e2f7cda69c32caa697"],
  ["js/ui/mapdata.js","0eee97c90be8bea58f620d08"],
  ["js/ui/savecode.js","4b96691c36b7ae7805dfa5da"],
  ["js/ui/screens/account.js","dbfa54116c17bccfd940f170"],
  ["js/ui/screens/battle.js","ea13e5dd2393e17d3cf48c53"],
  ["js/ui/screens/cards.js","3bc76f54e1aa683ec18c7a53"],
  ["js/ui/screens/chronicle.js","20897bda556e53f7a44d8c56"],
  ["js/ui/screens/council.js","96552fd534c52d7f19f499ea"],
  ["js/ui/screens/court.js","2cfe70793185cca98bb4591f"],
  ["js/ui/screens/ending.js","1ca5a0de2a282cd6e9317db6"],
  ["js/ui/screens/envoys.js","96562718f591e9ea96011d2a"],
  ["js/ui/screens/explain.js","60f7fa8f37c09609750a4325"],
  ["js/ui/screens/hearth.js","c07a1eb2fef31dfee0d75a6a"],
  ["js/ui/screens/help.js","64e4fbed44ccd5dd79769b11"],
  ["js/ui/screens/host.js","55f24b43edbe201ba93faabe"],
  ["js/ui/screens/map.js","21c9be7b572ca7f7f7d1ad14"],
  ["js/ui/screens/menu.js","210dc5f95f6098a8139b3426"],
  ["js/ui/screens/newreign.js","2c9cba13163b6df2258dd969"],
  ["js/ui/screens/opening.js","5c60d5f01da46b09ff42010e"],
  ["js/ui/screens/placeholder.js","fdbce74af79f08e474b8bdba"],
  ["js/ui/screens/province.js","46267f8ad6c80f0e93d9d742"],
  ["js/ui/screens/realm.js","2179f0325c9aebb9335d7ab1"],
  ["js/ui/screens/seasonend.js","e225402403738ce00cded1cd"],
  ["js/ui/screens/title.js","e60c71859b95920e791a4e36"],
  ["js/ui/screens/war.js","f180dd70aeec00a9658b167c"],
  ["js/ui/screens/works.js","e12718fe7568e100e76334cc"],
  ["js/ui/signs.js","8eadf4fb411d96b4da37bd40"],
  ["js/ui/store.js","0f962c20adb22049bf3a189f"],
  ["js/ui/update.js","27b9a4e5251acb17ce29c386"],
  ["js/ui/words.js","b6e237d53d80d3d8297b4f98"],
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
