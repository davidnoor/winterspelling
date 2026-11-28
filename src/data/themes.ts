import { GradeLevel, ThemePack, WordEntry } from '../types/game';
import { CORAL_COVE_GRADES } from './words/coralCove';
import { COZY_MAGIC_GRADES } from './words/cozyMagic';
import { CRAFT_BAKERY_GRADES } from './words/craftBakery';
import { DINO_VALLEY_GRADES } from './words/dinoValley';
import { getFryDolchWordForLesson } from './words/fryDolch';
import { ExtraGradeBanks, RawWordTuple, toWordEntries } from './words/helpers';
import { MYTHICAL_SKIES_GRADES } from './words/mythicalSkies';
import { NATURE_PALS_GRADES } from './words/naturePals';
import { SPACE_QUEST_GRADES } from './words/spaceQuest';

export const WORDS_PER_LESSON = 4;
export const LESSONS_PER_LEVEL = 10;

const EXTRA_GRADE_BANKS: Record<string, ExtraGradeBanks> = {
  'cozy-magic': COZY_MAGIC_GRADES,
  'nature-pals': NATURE_PALS_GRADES,
  'space-quest': SPACE_QUEST_GRADES,
  'craft-bakery': CRAFT_BAKERY_GRADES,
};

const FULL_GRADE_BANKS: Record<string, Record<GradeLevel, RawWordTuple[]>> = {
  'mythical-skies': MYTHICAL_SKIES_GRADES,
  'coral-cove': CORAL_COVE_GRADES,
  'dino-valley': DINO_VALLEY_GRADES,
};

export const GRADE_LABELS: Record<GradeLevel, { short: string; desc: string }> = {
  1: { short: 'Grade 1', desc: 'Short & friendly starter words (3–4 letters)' },
  2: { short: 'Grade 2', desc: 'Common blends & everyday 5-letter words' },
  3: { short: 'Grade 3', desc: 'Fun 2-syllable & imaginative words (~age 8)' },
  4: { short: 'Grade 4', desc: 'Multi-syllable & trickier spelling patterns' },
  5: { short: 'Grade 5', desc: 'Advanced roots, silent letters & science words' },
  6: { short: 'Grade 6', desc: 'Spelling-bee level adventurous vocabulary!' },
};

/**
 * Modular Theme Registry
 *
 * Each theme is a Level with 40 words = 10 lessons of 4 words each.
 * Adding a new theme: append a new ThemePack object to THEME_PACKS.
 * Removing a theme: delete it from THEME_PACKS (or hide it in the UI).
 */
export const THEME_PACKS: ThemePack[] = [
  {
    id: 'cozy-magic',
    name: 'Starlight Castle',
    subtitle: 'Mythical creatures, crystals & cozy magic',
    icon: '🦄',
    decorations: ['🏰', '✨', '🐉', '🦄', '🌙', '🪄', '💎', '🍄'],
    palette: {
      bgFrom: '#ede9fe',
      bgTo: '#fce7f3',
      accent: '#8b5cf6',
      accentDark: '#6d28d9',
      cardBg: '#ffffff',
      badgeBg: '#f3e8ff',
      pathColor: '#c4b5fd',
    },
    words: [
      // Lesson 1
      { word: 'magic', sentence: 'The tiny wand sparkled with bright magic.', hint: 'Starts with m, ends with c!', emoji: '🪄' },
      { word: 'fairy', sentence: 'A golden fairy fluttered over the lily pond.', hint: 'Starts with fair-, ends with -y.', emoji: '🧚' },
      { word: 'castle', sentence: 'A glowing castle sat on top of the snowy hill.', hint: 'Has a silent letter t in the middle!', emoji: '🏰' },
      { word: 'dragon', sentence: 'The friendly baby dragon blew purple bubbles.', hint: 'Two parts: drag-on.', emoji: '🐉' },
      // Lesson 2
      { word: 'potion', sentence: 'She mixed berries into a bubbly pink potion.', hint: 'Ends with -tion, like motion!', emoji: '🧪' },
      { word: 'wizard', sentence: 'The kind wizard wore a hat covered in stars.', hint: 'Starts with wiz-, ends with -ard.', emoji: '🧙' },
      { word: 'crown', sentence: 'The velvet crown shimmered with tiny rubies.', hint: 'Rhymes with town!', emoji: '👑' },
      { word: 'wand', sentence: 'She waved her willow wand to light the candles.', hint: 'Starts with w, rhymes with pond.', emoji: '✨' },
      // Lesson 3
      { word: 'unicorn', sentence: 'A silver unicorn trotted across the rainbow bridge.', hint: 'Uni- means one, plus corn!', emoji: '🦄' },
      { word: 'sparkle', sentence: 'Fresh snow made the whole garden sparkle.', hint: 'Starts with spark-, ends with -le.', emoji: '🌟' },
      { word: 'crystal', sentence: 'The blue crystal glowed softly in the lantern.', hint: 'Uses a y instead of an i after cr-!', emoji: '💎' },
      { word: 'lantern', sentence: 'We carried a warm paper lantern down the path.', hint: 'Two parts: lan-tern.', emoji: '🏮' },
      // Lesson 4
      { word: 'mermaid', sentence: 'The cheerful mermaid sang with the sea turtles.', hint: 'Mer- + maid!', emoji: '🧜‍♀️' },
      { word: 'griffin', sentence: 'A proud griffin perched on the castle tower.', hint: 'Double f in the middle: grif-fin.', emoji: '🦅' },
      { word: 'phoenix', sentence: 'The bright phoenix rose with feathers of gold.', hint: 'Starts with ph- like phone, ends with -ix!', emoji: '🔥' },
      { word: 'pegasus', sentence: 'Pegasus spread its snowy wings and soared high.', hint: 'Three beats: peg-a-sus.', emoji: '🪽' },
      // Lesson 5
      { word: 'goblin', sentence: 'A silly goblin hid shiny buttons in his pocket.', hint: 'Two parts: gob-lin.', emoji: '👺' },
      { word: 'giant', sentence: 'The gentle giant watered the tallest oak trees.', hint: 'Starts with gi- and ends with -ant.', emoji: '⛰️' },
      { word: 'knight', sentence: 'The brave knight polished her silver shield.', hint: 'Starts with a silent k before n!', emoji: '🛡️' },
      { word: 'shield', sentence: 'Her gleaming shield had a star painted on it.', hint: 'Remember: i before e in shield!', emoji: '⚔️' },
      // Lesson 6
      { word: 'spell', sentence: 'She practiced a giggling spell from her book.', hint: 'Double l at the end!', emoji: '📖' },
      { word: 'charm', sentence: 'A lucky star charm hung from her bracelet.', hint: 'Starts with ch- and rhymes with farm.', emoji: '🍀' },
      { word: 'mirror', sentence: 'The silver mirror showed a secret doorway.', hint: 'Double r in the middle: mir-ror.', emoji: '🪞' },
      { word: 'cloak', sentence: 'Her starry cloak kept her warm in the breeze.', hint: 'Uses oa in the middle, like boat!', emoji: '🧥' },
      // Lesson 7
      { word: 'riddle', sentence: 'The wise owl asked a clever riddle at the gate.', hint: 'Double d in the middle: rid-dle.', emoji: '❓' },
      { word: 'secret', sentence: 'They found a secret garden behind the ivy wall.', hint: 'Two parts: se-cret.', emoji: '🗝️' },
      { word: 'portal', sentence: 'A swirling purple portal opened to Cloud Island.', hint: 'Starts with port-, ends with -al.', emoji: '🌀' },
      { word: 'kingdom', sentence: 'Peaceful music echoed across the whole kingdom.', hint: 'King + dom!', emoji: '🏯' },
      // Lesson 8
      { word: 'treasure', sentence: 'Inside the wooden chest was a sparkling treasure.', hint: 'Starts with trea-, ends with -sure.', emoji: '💰' },
      { word: 'whisper', sentence: 'The wind seemed to whisper a friendly hello.', hint: 'Starts with wh-, ends with -per.', emoji: '🌬️' },
      { word: 'glimmer', sentence: 'Fireflies made the evening meadow glimmer.', hint: 'Double m in the middle: glim-mer.', emoji: '💫' },
      { word: 'shimmer', sentence: 'Moonbeams made the castle moat shimmer.', hint: 'Starts with sh- and has double m!', emoji: '🌊' },
      // Lesson 9
      { word: 'enchant', sentence: 'Her sweet flute song could enchant the flowers.', hint: 'En- + chant!', emoji: '🎶' },
      { word: 'mystery', sentence: 'Solving the glowing map was a fun mystery.', hint: 'Uses a y right after m: mys-ter-y.', emoji: '🔍' },
      { word: 'twilight', sentence: 'Purple clouds drifted across the twilight sky.', hint: 'Twi- + light!', emoji: '🌆' },
      { word: 'feather', sentence: 'A rainbow feather floated gently down from above.', hint: 'Starts with fea- like weather!', emoji: '🪶' },
      // Lesson 10
      { word: 'amethyst', sentence: 'The purple amethyst stone sparkled like grapes.', hint: 'Ends with -thyst!', emoji: '🔮' },
      { word: 'cauldron', sentence: 'Sweet apple cider bubbled in the cozy cauldron.', hint: 'Starts with caul-, ends with -dron.', emoji: '🫕' },
      { word: 'sorcerer', sentence: 'The cheerful sorcerer conjured floating snowflakes.', hint: 'Starts with sor-, ends with -cerer.', emoji: '🎩' },
      { word: 'stardust', sentence: 'A trail of golden stardust followed the sleigh.', hint: 'Two words together: star + dust!', emoji: '🌠' },
    ],
  },
  {
    id: 'nature-pals',
    name: 'Whispering Woods',
    subtitle: 'Forest animals, rivers & woodland friends',
    icon: '🦊',
    decorations: ['🌲', '🦊', '🦉', '🦌', '🍄', '🦋', '🌼', '🐿️'],
    palette: {
      bgFrom: '#dcfce7',
      bgTo: '#e0f2fe',
      accent: '#10b981',
      accentDark: '#047857',
      cardBg: '#ffffff',
      badgeBg: '#d1fae5',
      pathColor: '#6ee7b7',
    },
    words: [
      // Lesson 1
      { word: 'forest', sentence: 'Tall pine trees shaded the quiet forest.', hint: 'One r in the middle: for-est.', emoji: '🌲' },
      { word: 'rabbit', sentence: 'A fluffy white rabbit hopped past the clover.', hint: 'Double b in the middle: rab-bit.', emoji: '🐰' },
      { word: 'turtle', sentence: 'The little green turtle sunbathed on a warm rock.', hint: 'Starts with tur-, ends with -tle.', emoji: '🐢' },
      { word: 'otter', sentence: 'A playful otter floated on its back in the river.', hint: 'Double t in the middle: ot-ter.', emoji: '🦦' },
      // Lesson 2
      { word: 'badger', sentence: 'The sleepy badger peeked out of his cozy burrow.', hint: 'Has a d before g: bad-ger.', emoji: '🦡' },
      { word: 'beaver', sentence: 'A busy beaver stacked twigs to build a dam.', hint: 'Uses ea in the middle: bea-ver.', emoji: '🦫' },
      { word: 'ferret', sentence: 'The curious ferret bounced through the tall grass.', hint: 'Double r in the middle: fer-ret.', emoji: '🐾' },
      { word: 'weasel', sentence: 'A tiny weasel darted under the mossy log.', hint: 'Uses ea in the middle, ends with -sel.', emoji: '🌿' },
      // Lesson 3
      { word: 'squirrel', sentence: 'The bushy-tailed squirrel hid acorns for winter.', hint: 'Starts with squ-, has double r!', emoji: '🐿️' },
      { word: 'chipmunk', sentence: 'A striped chipmunk stuffed berries in its cheeks.', hint: 'Chip + munk!', emoji: '🌰' },
      { word: 'raccoon', sentence: 'The masked raccoon washed its paws by the creek.', hint: 'Double c and double o!', emoji: '🦝' },
      { word: 'hedgehog', sentence: 'A tiny hedgehog curled into a prickly ball.', hint: 'Hedge + hog!', emoji: '🦔' },
      // Lesson 4
      { word: 'dolphin', sentence: 'A playful dolphin leaped over the sparkling waves.', hint: 'Uses ph to make the f sound!', emoji: '🐬' },
      { word: 'penguin', sentence: 'The cheerful penguin slid down the icy hill.', hint: 'Ends with -guin!', emoji: '🐧' },
      { word: 'pelican', sentence: 'A big pelican scooped fish in its wide beak.', hint: 'Three beats: pel-i-can.', emoji: '🐦' },
      { word: 'salmon', sentence: 'Silver salmon swam bravely up the rushing stream.', hint: 'Has a silent letter l in the middle!', emoji: '🐟' },
      // Lesson 5
      { word: 'rainbow', sentence: 'After the rain, a bright rainbow arched across the sky.', hint: 'Two words together: rain + bow.', emoji: '🌈' },
      { word: 'meadow', sentence: 'Wildflowers danced in the sunny meadow.', hint: 'Starts with mea- and ends with -dow.', emoji: '🌼' },
      { word: 'blossom', sentence: 'A pink cherry blossom drifted onto her nose.', hint: 'Double s in the middle: blos-som.', emoji: '🌸' },
      { word: 'acorn', sentence: 'A shiny brown acorn fell from the giant oak tree.', hint: 'A + corn!', emoji: '🌰' },
      // Lesson 6
      { word: 'butterfly', sentence: 'An orange butterfly landed gently on a daisy.', hint: 'Two words together: butter + fly.', emoji: '🦋' },
      { word: 'ladybug', sentence: 'A spotted ladybug crawled up the green leaf.', hint: 'Lady + bug!', emoji: '🐞' },
      { word: 'cricket', sentence: 'A tiny cricket played its evening song.', hint: 'Starts with crick-, ends with -et.', emoji: '🦗' },
      { word: 'firefly', sentence: 'A glowing firefly blinked like a tiny star.', hint: 'Fire + fly!', emoji: '✨' },
      // Lesson 7
      { word: 'bluebird', sentence: 'A bright bluebird sang from the wooden fence.', hint: 'Blue + bird!', emoji: '🐦' },
      { word: 'cardinal', sentence: 'A red cardinal perched on the snowy branch.', hint: 'Three beats: car-di-nal.', emoji: '🦜' },
      { word: 'sparrow', sentence: 'The little sparrow nibbled seeds on the porch.', hint: 'Double r in the middle: spar-row.', emoji: '🐥' },
      { word: 'falcon', sentence: 'The swift falcon glided high above the valley.', hint: 'Starts with fal-, ends with -con.', emoji: '🦅' },
      // Lesson 8
      { word: 'creek', sentence: 'Cool water splashed over smooth stones in the creek.', hint: 'Double e in the middle!', emoji: '💧' },
      { word: 'pebble', sentence: 'She skipped a flat gray pebble across the pond.', hint: 'Double b in the middle: peb-ble.', emoji: '🪨' },
      { word: 'willow', sentence: 'Long green branches hung from the weeping willow.', hint: 'Double l in the middle: wil-low.', emoji: '🌳' },
      { word: 'canopy', sentence: 'Sunlight peeked through the leafy forest canopy.', hint: 'Three beats: can-o-py.', emoji: '🍃' },
      // Lesson 9
      { word: 'panther', sentence: 'A sleek black panther padded quietly through the ferns.', hint: 'Starts with pan-, ends with -ther.', emoji: '🐆' },
      { word: 'cheetah', sentence: 'The spotted cheetah sprinted across the grassy plain.', hint: 'Double e and ends with an h!', emoji: '🐯' },
      { word: 'giraffe', sentence: 'A tall giraffe nibbled leaves from the treetops.', hint: 'One r, double f, and an e at the end!', emoji: '🦒' },
      { word: 'kangaroo', sentence: 'The kangaroo carried her joey in a warm pouch.', hint: 'Ends with double o!', emoji: '🦘' },
      // Lesson 10
      { word: 'waterfall', sentence: 'A misty waterfall tumbled into the turquoise pool.', hint: 'Water + fall!', emoji: '🏞️' },
      { word: 'mountain', sentence: 'Snow sparkled on the peak of the tall mountain.', hint: 'Ends with -tain, like fountain!', emoji: '🏔️' },
      { word: 'sunflower', sentence: 'The giant sunflower turned its face toward the sun.', hint: 'Sun + flower!', emoji: '🌻' },
      { word: 'wildflower', sentence: 'Every spring a new wildflower blooms by the trail.', hint: 'Wild + flower!', emoji: '💐' },
    ],
  },
  {
    id: 'space-quest',
    name: 'Cosmic Rocket',
    subtitle: 'Rockets, planets & starry adventures',
    icon: '🚀',
    decorations: ['🚀', '🪐', '🌕', '☄️', '👽', '🛸', '⭐', '🌌'],
    palette: {
      bgFrom: '#e0e7ff',
      bgTo: '#cffafe',
      accent: '#4f46e5',
      accentDark: '#3730a3',
      cardBg: '#ffffff',
      badgeBg: '#e0e7ff',
      pathColor: '#a5b4fc',
    },
    words: [
      // Lesson 1
      { word: 'rocket', sentence: 'The shiny silver rocket zoomed past the clouds.', hint: 'Starts with rock-, ends with -et.', emoji: '🚀' },
      { word: 'planet', sentence: 'Saturn is a giant planet with icy rings.', hint: 'Starts with plan-, ends with -et.', emoji: '🪐' },
      { word: 'comet', sentence: 'A bright comet streaked across the midnight sky.', hint: 'One m in the middle: com-et.', emoji: '☄️' },
      { word: 'orbit', sentence: 'The moon travels in a steady orbit around Earth.', hint: 'Two short parts: or-bit.', emoji: '🌕' },
      // Lesson 2
      { word: 'lunar', sentence: 'The lunar rover bounced gently over the dust.', hint: 'Starts with lu-, ends with -nar.', emoji: '🌙' },
      { word: 'solar', sentence: 'Solar panels soak up energy from the sun.', hint: 'Starts with so-, ends with -lar.', emoji: '☀️' },
      { word: 'crater', sentence: 'The rover drove right up to the edge of a moon crater.', hint: 'Starts with cra-, ends with -ter.', emoji: '🌑' },
      { word: 'meteor', sentence: 'We made a wish on a bright shooting meteor.', hint: 'Three beats: me-te-or.', emoji: '🌠' },
      // Lesson 3
      { word: 'galaxy', sentence: 'Millions of twinkling stars live in our galaxy.', hint: 'Ends with -xy!', emoji: '🌌' },
      { word: 'cosmos', sentence: 'Astronomers love exploring the giant cosmos.', hint: 'Starts with cos-, ends with -mos.', emoji: '✨' },
      { word: 'nebula', sentence: 'A colorful cloud of star dust is called a nebula.', hint: 'Three beats: neb-u-la.', emoji: '🌈' },
      { word: 'quasar', sentence: 'A distant quasar shines brighter than a billion stars.', hint: 'Starts with qua-, ends with -sar.', emoji: '💫' },
      // Lesson 4
      { word: 'gravity', sentence: 'Gravity keeps our feet safely on the ground.', hint: 'Starts with grav-, ends with -ity.', emoji: '🌍' },
      { word: 'eclipse', sentence: 'During a solar eclipse, the moon hides the sun.', hint: 'Starts with e-, ends with -clipse.', emoji: '🌒' },
      { word: 'horizon', sentence: 'The orange sun dipped slowly below the horizon.', hint: 'Three beats: ho-ri-zon.', emoji: '🌅' },
      { word: 'equator', sentence: 'The equator is an imaginary belt around Earth.', hint: 'Starts with eq-, ends with -tor.', emoji: '🌎' },
      // Lesson 5
      { word: 'helmet', sentence: 'The space explorer snapped on her clear helmet.', hint: 'Two parts: hel-met.', emoji: '⛑️' },
      { word: 'launch', sentence: 'Everyone counted down from ten for the launch.', hint: 'Uses au in the middle: lau-nch.', emoji: '🔥' },
      { word: 'shuttle', sentence: 'The space shuttle glided smoothly back to Earth.', hint: 'Double t in the middle: shut-tle.', emoji: '🛸' },
      { word: 'capsule', sentence: 'The cozy capsule floated down on three parachutes.', hint: 'Starts with cap-, ends with -sule.', emoji: '🛰️' },
      // Lesson 6
      { word: 'mercury', sentence: 'Mercury is the closest planet to the sun.', hint: 'Starts with mer-, ends with -cury.', emoji: '🪨' },
      { word: 'venus', sentence: 'Bright Venus shines like an evening star.', hint: 'Two parts: ve-nus.', emoji: '💛' },
      { word: 'saturn', sentence: 'Saturn is famous for its sparkling icy rings.', hint: 'Starts with sat-, ends with -urn.', emoji: '🪐' },
      { word: 'jupiter', sentence: 'Jupiter is the biggest planet in our solar system.', hint: 'Three beats: ju-pi-ter.', emoji: '🟠' },
      // Lesson 7
      { word: 'neptune', sentence: 'Windy blue Neptune orbits far out in space.', hint: 'Nep- + tune!', emoji: '🔵' },
      { word: 'pluto', sentence: 'Icy little Pluto has a giant heart shape on it.', hint: 'Two parts: plu-to.', emoji: '❄️' },
      { word: 'aurora', sentence: 'Green ribbons of aurora danced in the polar sky.', hint: 'Starts with au-, ends with -rora.', emoji: '🌌' },
      { word: 'zenith', sentence: 'At noon, the sun climbs near its highest zenith.', hint: 'Starts with z, ends with -nith.', emoji: '⬆️' },
      // Lesson 8
      { word: 'signal', sentence: 'The tiny probe sent a radio signal back home.', hint: 'Starts with sig-, ends with -nal.', emoji: '📡' },
      { word: 'beacon', sentence: 'A blinking blue beacon guided the spaceship in.', hint: 'Uses ea in the middle: bea-con.', emoji: '💡' },
      { word: 'voyage', sentence: 'Their space voyage took them past three moons.', hint: 'Starts with voy-, ends with -age.', emoji: '🧭' },
      { word: 'mission', sentence: 'Our mission is to collect shiny moon pebbles!', hint: 'Double s and ends with -ion.', emoji: '📋' },
      // Lesson 9
      { word: 'asteroid', sentence: 'The ship steered gently around a tumbling asteroid.', hint: 'Starts with aster-, ends with -oid.', emoji: '☄️' },
      { word: 'starship', sentence: 'Captain Winter piloted the silver starship.', hint: 'Star + ship!', emoji: '🚀' },
      { word: 'moonbeam', sentence: 'A bright moonbeam lit up the bedroom window.', hint: 'Moon + beam!', emoji: '🌙' },
      { word: 'spacesuit', sentence: 'Her puffy white spacesuit kept her cozy in orbit.', hint: 'Space + suit!', emoji: '👩‍🚀' },
      // Lesson 10
      { word: 'astronaut', sentence: 'The brave astronaut waved from the space station.', hint: 'Starts with astro-, ends with -naut.', emoji: '👩‍🚀' },
      { word: 'telescope', sentence: 'We spotted Jupiter’s moons through the telescope.', hint: 'Tele- + scope!', emoji: '🔭' },
      { word: 'satellite', sentence: 'A weather satellite orbits high above the clouds.', hint: 'One t, double l, ends with -ite!', emoji: '🛰️' },
      { word: 'universe', sentence: 'There is so much wonder across the whole universe.', hint: 'Uni- + verse!', emoji: '🌌' },
    ],
  },
  {
    id: 'craft-bakery',
    name: 'Cupcake Studio',
    subtitle: 'Cupcakes, baking treats, painting & crafts',
    icon: '🧁',
    decorations: ['🧁', '🍪', '🎨', '🎀', '🍓', '🎂', '🍩', '🎵'],
    palette: {
      bgFrom: '#fef3c7',
      bgTo: '#fce7f3',
      accent: '#ec4899',
      accentDark: '#be185d',
      cardBg: '#ffffff',
      badgeBg: '#fce7f3',
      pathColor: '#f9a8d4',
    },
    words: [
      // Lesson 1
      { word: 'cupcake', sentence: 'She topped the warm vanilla cupcake with a cherry.', hint: 'Two words together: cup + cake.', emoji: '🧁' },
      { word: 'cookie', sentence: 'A chocolate chip cookie smells wonderful out of the oven.', hint: 'Double o in the middle, ends with -ie.', emoji: '🍪' },
      { word: 'muffin', sentence: 'We shared a warm blueberry muffin for breakfast.', hint: 'Double f in the middle: muf-fin.', emoji: '🫐' },
      { word: 'donut', sentence: 'The pink glazed donut was covered in tiny stars.', hint: 'Do + nut!', emoji: '🍩' },
      // Lesson 2
      { word: 'ribbon', sentence: 'She tied a silky pink ribbon around the gift box.', hint: 'Double b in the middle: rib-bon.', emoji: '🎀' },
      { word: 'button', sentence: 'A shiny purple button decorated her craft bag.', hint: 'Double t in the middle: but-ton.', emoji: '🟣' },
      { word: 'pastel', sentence: 'She drew fluffy clouds using soft pastel chalk.', hint: 'Starts with pas-, ends with -tel.', emoji: '🖍️' },
      { word: 'canvas', sentence: 'Winter painted a bright rainbow on her white canvas.', hint: 'Two parts: can-vas.', emoji: '🖼️' },
      // Lesson 3
      { word: 'melody', sentence: 'Winter hummed a happy melody while drawing.', hint: 'Three beats: mel-o-dy.', emoji: '🎵' },
      { word: 'glitter', sentence: 'Gold glitter shimmered all over the birthday card.', hint: 'Double t in the middle: glit-ter.', emoji: '🌟' },
      { word: 'sketch', sentence: 'She made a quick pencil sketch of her puppy.', hint: 'Ends with -tch!', emoji: '✏️' },
      { word: 'crayon', sentence: 'Her favorite crayon was sparkly turquoise.', hint: 'Starts with cray-, ends with -on.', emoji: '🖍️' },
      // Lesson 4
      { word: 'frosting', sentence: 'Swirls of strawberry frosting decorated the cake.', hint: 'Starts with frost-, ends with -ing.', emoji: '🎂' },
      { word: 'sprinkle', sentence: 'A rainbow sprinkle rolled across the kitchen counter.', hint: 'Starts with spr-, ends with -kle.', emoji: '🌈' },
      { word: 'vanilla', sentence: 'Two drops of sweet vanilla made the batter smell yummy.', hint: 'Double l near the end: va-nil-la.', emoji: '🍦' },
      { word: 'caramel', sentence: 'Warm golden caramel drizzled over the apple slices.', hint: 'Three beats: car-a-mel.', emoji: '🍮' },
      // Lesson 5
      { word: 'recipe', sentence: 'We followed Grandma’s secret pancake recipe.', hint: 'Has a soft c and ends with an e you hear!', emoji: '📖' },
      { word: 'batter', sentence: 'She stirred the chocolate batter with a wooden spoon.', hint: 'Double t in the middle: bat-ter.', emoji: '🥣' },
      { word: 'apron', sentence: 'Her polka-dot apron kept flour off her sweater.', hint: 'Two parts: a-pron.', emoji: '👩‍🍳' },
      { word: 'bakery', sentence: 'The corner bakery had pretzels in the window.', hint: 'Bake + ry!', emoji: '🥐' },
      // Lesson 6
      { word: 'brownie', sentence: 'A fudgy brownie is extra tasty with vanilla ice cream.', hint: 'Brown + ie!', emoji: '🍫' },
      { word: 'pretzel', sentence: 'She twisted the soft dough into a salty pretzel.', hint: 'Starts with pret-, ends with -zel.', emoji: '🥨' },
      { word: 'pancake', sentence: 'A fluffy pancake stack sat waiting on the plate.', hint: 'Pan + cake!', emoji: '🥞' },
      { word: 'waffle', sentence: 'Syrup filled every little square of the warm waffle.', hint: 'Double f in the middle: waf-fle.', emoji: '🧇' },
      // Lesson 7
      { word: 'sticker', sentence: 'She placed a shiny unicorn sticker on her notebook.', hint: 'Stick + er!', emoji: '⭐' },
      { word: 'origami', sentence: 'We folded crisp paper into an origami crane.', hint: 'Four beats: o-ri-ga-mi.', emoji: '🦢' },
      { word: 'collage', sentence: 'Her colorful collage used magazine stars and tape.', hint: 'Double l in the middle: col-lage.', emoji: '✂️' },
      { word: 'palette', sentence: 'Swirls of paint covered the artist’s wooden palette.', hint: 'One l, double t, ends with -e!', emoji: '🎨' },
      // Lesson 8
      { word: 'biscuit', sentence: 'A flaky warm biscuit goes great with honey.', hint: 'Has a silent u after c: bis-cuit!', emoji: '🥖' },
      { word: 'custard', sentence: 'Sweet yellow custard filled the little berry tart.', hint: 'Starts with cus-, ends with -tard.', emoji: '🍮' },
      { word: 'cinnamon', sentence: 'A pinch of cinnamon made the rolls smell cozy.', hint: 'Double n in the middle: cin-na-mon.', emoji: '🥐' },
      { word: 'macaron', sentence: 'The crisp French macaron was filled with raspberry cream.', hint: 'Three beats: mac-a-ron.', emoji: '🍬' },
      // Lesson 9
      { word: 'whisk', sentence: 'Use a wire whisk to whip the cream until fluffy.', hint: 'Starts with wh-!', emoji: '🥄' },
      { word: 'dough', sentence: 'We rolled out the sugar cookie dough with a pin.', hint: 'Ends with silent -gh, rhymes with go!', emoji: '🥟' },
      { word: 'truffle', sentence: 'Each tiny chocolate truffle was dusted in cocoa.', hint: 'Double f in the middle: truf-fle.', emoji: '🍫' },
      { word: 'parfait', sentence: 'Layers of yogurt and berries made a tall parfait.', hint: 'Ends with a silent t: par-fait!', emoji: '🍨' },
      // Lesson 10
      { word: 'chocolate', sentence: 'Hot chocolate with marshmallows is the best winter treat.', hint: 'Three beats: choc-o-late.', emoji: '☕' },
      { word: 'blueberry', sentence: 'Every juicy blueberry popped inside the warm pie.', hint: 'Blue + berry!', emoji: '🫐' },
      { word: 'raspberry', sentence: 'Bright pink raspberry jam swirled into the icing.', hint: 'Has a silent p: rasp + berry!', emoji: '🍓' },
      { word: 'paintbrush', sentence: 'She dipped her soft paintbrush into sparkly blue paint.', hint: 'Paint + brush!', emoji: '🖌️' },
    ],
  },
  {
    id: 'mythical-skies',
    name: 'Mythical Skies',
    subtitle: 'Winged creatures, floating cloud islands & sky realms',
    icon: '🪽',
    unlockCost: 300,
    decorations: ['🪽', '🦄', '🔥', '☁️', '🌈', '🏛️', '⛵', '✨'],
    palette: {
      bgFrom: '#e0f2fe',
      bgTo: '#fae8ff',
      accent: '#0284c7',
      accentDark: '#0369a1',
      cardBg: '#ffffff',
      badgeBg: '#e0f2fe',
      pathColor: '#7dd3fc',
    },
    words: toWordEntries(MYTHICAL_SKIES_GRADES[3]),
  },
  {
    id: 'coral-cove',
    name: 'Coral Cove',
    subtitle: 'Mermaids, glowing reefs & sunken pearl palaces',
    icon: '🧜‍♀️',
    unlockCost: 500,
    decorations: ['🧜‍♀️', '🐠', '🐚', '🐙', '🪼', '🪸', '🐬', '💎'],
    palette: {
      bgFrom: '#ccfbf1',
      bgTo: '#dbeafe',
      accent: '#0891b2',
      accentDark: '#155e75',
      cardBg: '#ffffff',
      badgeBg: '#cffafe',
      pathColor: '#67e8f9',
    },
    words: toWordEntries(CORAL_COVE_GRADES[3]),
  },
  {
    id: 'dino-valley',
    name: 'Dino Valley',
    subtitle: 'Prehistoric jungles, friendly dinos & glowing volcanoes',
    icon: '🦕',
    unlockCost: 750,
    decorations: ['🦕', '🦖', '🌋', '🌴', '🦴', '🥚', '🌿', '🪨'],
    palette: {
      bgFrom: '#fef9c3',
      bgTo: '#dcfce7',
      accent: '#d97706',
      accentDark: '#92400e',
      cardBg: '#ffffff',
      badgeBg: '#fef3c7',
      pathColor: '#fcd34d',
    },
    words: toWordEntries(DINO_VALLEY_GRADES[3]),
  },
];

export function getWordKey(
  themeId: string,
  word: string,
  gradeLevel: GradeLevel = 3,
): string {
  // Keep Grade 3 & custom keys backward-compatible with existing saved progress
  if (gradeLevel === 3 || themeId === 'custom') {
    return `${themeId}:${word.toLowerCase()}`;
  }
  return `${themeId}:g${gradeLevel}:${word.toLowerCase()}`;
}

function getRawThemedWordsForGrade(theme: ThemePack, gradeLevel: GradeLevel): WordEntry[] {
  const fullBank = FULL_GRADE_BANKS[theme.id];
  if (fullBank) {
    return toWordEntries(fullBank[gradeLevel] ?? fullBank[3]);
  }
  if (gradeLevel === 3) return theme.words;
  const banks = EXTRA_GRADE_BANKS[theme.id];
  if (!banks) return theme.words;
  const raw = banks[gradeLevel];
  return raw ? toWordEntries(raw) : theme.words;
}

/**
 * Returns the 4 words for a specific lesson (0..9) in a theme at the given grade:
 * 3 themed words + 1 curated Fry/Dolch high-frequency sight word!
 */
export function getLessonWords(
  theme: ThemePack,
  lessonIndex: number,
  gradeLevel: GradeLevel = 3,
): WordEntry[] {
  const themedPool = getRawThemedWordsForGrade(theme, gradeLevel);
  const start = lessonIndex * 3;
  const themedSlice = themedPool.slice(start, start + 3);
  const sightWord = getFryDolchWordForLesson(theme.id, gradeLevel, lessonIndex);
  return [...themedSlice, sightWord];
}

/**
 * Returns all 40 words (10 lessons x 4 words, including Fry/Dolch sight words) for a theme & grade.
 */
export function getThemeWordsForGrade(theme: ThemePack, gradeLevel: GradeLevel): WordEntry[] {
  const all: WordEntry[] = [];
  for (let i = 0; i < LESSONS_PER_LEVEL; i++) {
    all.push(...getLessonWords(theme, i, gradeLevel));
  }
  return all;
}

/**
 * Picks review words from earlier lessons in the same theme level & grade.
 * Returns empty array for Lesson 1 (lessonIndex === 0).
 */
export function getReviewWords(
  theme: ThemePack,
  lessonIndex: number,
  count = 2,
  gradeLevel: GradeLevel = 3,
): WordEntry[] {
  if (lessonIndex <= 0) return [];
  const words = getThemeWordsForGrade(theme, gradeLevel);
  const previousWords = words.slice(0, lessonIndex * WORDS_PER_LESSON);
  if (previousWords.length === 0) return [];

  // Prefer at least 1 word from the immediately preceding lesson, plus 1 from anywhere earlier
  const lastLessonStart = Math.max(0, (lessonIndex - 1) * WORDS_PER_LESSON);
  const recentPool = words.slice(lastLessonStart, lessonIndex * WORDS_PER_LESSON);
  const picked: WordEntry[] = [];

  if (recentPool.length > 0) {
    const r = recentPool[Math.floor(Math.random() * recentPool.length)];
    picked.push(r);
  }

  const remainingPool = previousWords.filter((w) => !picked.some((p) => p.word === w.word));
  while (picked.length < count && remainingPool.length > 0) {
    const idx = Math.floor(Math.random() * remainingPool.length);
    picked.push(remainingPool.splice(idx, 1)[0]);
  }

  return picked;
}
