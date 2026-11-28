import { GradeLevel, WordEntry } from '../../types/game';
import { RawWordTuple, toWordEntries } from './helpers';

/**
 * Curated Dolch & Fry High-Frequency Sight Words organized by Grade Level (1–6).
 * One sight word from the player's current grade is woven into every 4-word lesson
 * across all themed worlds so Winter masters everyday high-frequency words naturally.
 */
const FRY_DOLCH_RAW: Record<GradeLevel, RawWordTuple[]> = {
  1: [
    ['said', 'Winter said hello to her new owl friend.', 'Starts with s, uses ai in the middle!', '💬'],
    ['they', 'They walked together down the sunny path.', 'Starts with th-, ends with -ey!', '👫'],
    ['come', 'Please come see the sparkling rainbow!', 'Silent e at the end: c-o-m-e.', '👋'],
    ['some', 'Would you like some warm berry tea?', 'Rhymes with come!', '🫖'],
    ['here', 'Put your backpack right here by the door.', 'Silent e at the end: h-e-r-e.', '📍'],
    ['have', 'I have three shiny stars in my pocket.', 'Silent e at the end: h-a-v-e.', '⭐'],
    ['from', 'This postcard came from Starlight Castle.', 'Starts with fr-, ends with -om.', '✉️'],
    ['were', 'We were laughing at the silly puppy.', 'Starts with w, ends with -ere.', '😊'],
    ['what', 'What a wonderful sunny morning!', 'Starts with wh-, ends with -at.', '❓'],
    ['when', 'When does the rocket launch?', 'Starts with wh-, ends with -en.', '⏰'],
    ['your', 'Don’t forget your cozy purple sweater!', 'You + r!', '🧥'],
    ['there', 'Look over there behind the pine tree!', 'Starts with th-, has here inside it!', '👉'],
    ['this', 'This storybook is my favorite one.', 'Starts with th-, ends with -is.', '📖'],
    ['with', 'She painted with sparkly teal paint.', 'Ends with -th!', '🎨'],
    ['look', 'Look up at the twinkling stars!', 'Double o in the middle!', '👀'],
    ['play', 'Let us play in the sunny meadow.', 'Starts with pl-, ends with -ay!', '🎈'],
    ['make', 'Let us make cupcakes for our friends.', 'Silent e at the end!', '🧁'],
    ['good', 'You did a really good job today!', 'Double o in the middle!', '👍'],
    ['into', 'The frog hopped into the cool pond.', 'In + to!', '🐸'],
    ['that', 'Look at that glowing purple lantern!', 'Starts with th-, rhymes with cat!', '🏮'],
  ],
  2: [
    ['because', 'We brought umbrellas because it might rain.', 'Be + cause!', '☔'],
    ['friend', 'A kind friend always shares a smile.', 'Remember: i before e — fri-end!', '🤝'],
    ['around', 'The moon orbits around our blue Earth.', 'A + round!', '🌍'],
    ['before', 'Wash your hands before baking cookies.', 'Be + fore!', '🍪'],
    ['always', 'Winter always tries her very best.', 'Al + ways (one l)!', '🌟'],
    ['would', 'Would you like to ride a unicorn?', 'Silent l in the middle: w-o-u-l-d!', '🦄'],
    ['could', 'We could build a cozy treehouse today.', 'Rhymes with would (silent l)!', '🌳'],
    ['should', 'You should hear this happy melody.', 'Sh + ould (silent l)!', '🎵'],
    ['their', 'The owls flapped their snowy wings.', 'Starts with th-, uses ei: th-e-i-r!', '🦉'],
    ['where', 'Where did the little bunny hop off to?', 'Starts with wh-, has here inside it!', '🐰'],
    ['which', 'Which world map do you want to visit?', 'Starts with wh-, ends with -ch!', '🗺️'],
    ['write', 'Let us write a story about sky whales.', 'Starts with a silent w before r!', '✏️'],
    ['right', 'Turn right at the glowing crystal bridge.', 'Silent gh in the middle!', '➡️'],
    ['first', 'Lesson one is the very first circle.', 'Uses ir in the middle!', '🥇'],
    ['found', 'She found a shiny shell on the beach.', 'Uses ou in the middle!', '🐚'],
    ['every', 'Every star shines bright at night.', 'Three quick letters + ry: ev-er-y.', '✨'],
    ['great', 'What a great adventure this is!', 'Uses ea in the middle!', '🎉'],
    ['again', 'Let us play that fun song again!', 'A + gain!', '🔁'],
    ['after', 'A rainbow appeared after the shower.', 'Two parts: af-ter.', '🌈'],
    ['many', 'So many fireflies glowed in the woods.', 'Starts with m, ends with -ny.', '✨'],
  ],
  3: [
    ['through', 'The path winds through the whispering pines.', 'Starts with thr-, ends with -ough!', '🌲'],
    ['thought', 'She thought of a clever riddle to ask.', 'Starts with th-, has -ought!', '💭'],
    ['enough', 'We have enough frosting for ten cupcakes!', 'Ends with -ough making an f sound!', '🧁'],
    ['together', 'Friends have more fun when they explore together.', 'To + get + her!', '🤝'],
    ['different', 'Every snowflake has a different pattern.', 'Double f: dif-fer-ent!', '❄️'],
    ['beautiful', 'What a beautiful purple twilight sky!', 'Starts with beau- + ti + ful!', '🌆'],
    ['important', 'Kindness is the most important superpower.', 'Im + por + tant!', '💛'],
    ['remember', 'Remember to listen carefully to the word.', 'Re + mem + ber!', '🧠'],
    ['tomorrow', 'Tomorrow we will visit a brand new world!', 'One m, double r: to-mor-row!', '🌅'],
    ['favorite', 'What is your favorite animal companion?', 'Fa + vor + ite!', '⭐'],
    ['believe', 'Believe in yourself — you can spell anything!', 'Be + lieve (i before e)!', '✨'],
    ['laugh', 'The silly dragon made everyone laugh.', 'Uses au and gh making an f sound!', '😄'],
    ['caught', 'She caught a floating bubble on her finger.', 'Uses au and silent gh: c-a-u-g-h-t!', '🫧'],
    ['brought', 'He brought a lantern to light the cave.', 'Starts with br-, ends with -ought!', '🏮'],
    ['almost', 'You have almost mastered the whole level!', 'Al + most (one l)!', '🎯'],
    ['between', 'A bridge stretched between two cloud islands.', 'Be + tween (double e)!', '🌉'],
    ['country', 'Rolling green hills covered the quiet country.', 'Uses ou in the middle!', '🏞️'],
    ['picture', 'She painted a bright picture of a castle.', 'Pic + ture!', '🖼️'],
    ['question', 'Raise your hand if you have a question.', 'Starts with qu-, ends with -tion!', '❓'],
    ['answer', 'Take a breath and check your answer.', 'Has a silent w in the middle!', '✅'],
  ],
  4: [
    ['although', 'Although the trail was steep, the view was amazing.', 'Al + though (one l, silent gh)!', '🏔️'],
    ['certain', 'She was certain the secret door was nearby.', 'Uses ai in the middle: cer-tain!', '🗝️'],
    ['complete', 'Let us complete all ten circles on the map!', 'Com + plete!', '🏆'],
    ['continue', 'Continue walking along the starry path.', 'Con + tin + ue!', '➡️'],
    ['describe', 'Can you describe the glowing sky whale?', 'De + scribe!', '🐋'],
    ['discover', 'Explorers love to discover hidden islands.', 'Dis + cover!', '🧭'],
    ['especially', 'She especially loved the fluffy baby owl.', 'Es-pe-cial-ly (double l)!', '🦉'],
    ['example', 'Listen to the example sentence for a clue.', 'Ex + am + ple!', '💬'],
    ['experience', 'Visiting the planetarium was a fun experience.', 'Ex-pe-ri-ence!', '🌌'],
    ['familiar', 'That cozy melody sounds wonderfully familiar.', 'Fa-mil-iar!', '🎵'],
    ['forward', 'Step forward onto the next stepping stone.', 'For + ward!', '👣'],
    ['imagine', 'Imagine flying above a sea of pastel clouds.', 'I-mag-ine!', '☁️'],
    ['increase', 'Every lesson helps increase your star collection.', 'In + crease (ea)!', '⭐'],
    ['interest', 'She had a big interest in ocean reefs.', 'In-ter-est!', '🐠'],
    ['knowledge', 'Reading books builds amazing knowledge.', 'Silent k and silent d: know + ledge!', '📚'],
    ['library', 'The quiet library had shelves reaching the ceiling.', 'Two r’s: li-brar-y!', '📖'],
    ['material', 'Velvet is a soft material for a wizard cloak.', 'Ma-te-ri-al!', '🧥'],
    ['natural', 'Fireflies make their own natural evening light.', 'Na-tur-al!', '✨'],
    ['ordinary', 'No ordinary day includes meeting a unicorn!', 'Or-di-nar-y!', '🦄'],
    ['possible', 'With practice, tricky words become possible!', 'Double s: pos-si-ble!', '🌟'],
  ],
  5: [
    ['achieve', 'You can achieve anything one step at a time.', 'A + chieve (i before e)!', '🏆'],
    ['appreciate', 'We appreciate every thoughtful helper.', 'Double p: ap-pre-ci-ate!', '💛'],
    ['calendar', 'Mark your yearly placement test on the calendar!', 'Ends with -ar, not -er!', '📅'],
    ['category', 'Pick your favorite category in the Character Studio.', 'Cat-e-go-ry!', '🎨'],
    ['community', 'A friendly community looks out for everyone.', 'Double m: com-mu-ni-ty!', '🏘️'],
    ['curiosity', 'Curiosity leads to the best discoveries.', 'Cu-ri-os-i-ty!', '🔍'],
    ['definitely', 'This glowing castle is definitely magical!', 'Def-i-nite-ly (finite inside it)!', '🏰'],
    ['determined', 'The determined astronaut reached the moon.', 'De-ter-mined!', '👩‍🚀'],
    ['environment', 'Clean rivers keep our forest environment healthy.', 'En-vi-ron-ment (has an n before m)!', '🌲'],
    ['equipment', 'Pack your telescope and camping equipment.', 'E-quip-ment!', '🎒'],
    ['explanation', 'Her clear explanation solved the puzzle.', 'Ex-pla-na-tion!', '💡'],
    ['frequently', 'Read frequently to discover exciting new words.', 'Fre-quent-ly!', '📖'],
    ['guarantee', 'Practice is a guarantee that spelling gets easier.', 'Starts with gu-, ends with double e!', '✅'],
    ['immediately', 'The lantern glowed immediately when she tapped it.', 'Double m: im-me-di-ate-ly!', '🏮'],
    ['independent', 'Independent learners love setting their own goals.', 'In-de-pen-dent (all e’s at the end)!', '🌟'],
    ['necessary', 'A warm coat is necessary on a snowy mountain.', 'One c, double s: nec-es-sar-y!', '🧥'],
    ['opportunity', 'Every new world is an opportunity to learn.', 'Double p: op-por-tu-ni-ty!', '🗺️'],
    ['persuade', 'The cute cat tried to persuade us for extra treats.', 'Per-suade (ua)!', '🐱'],
    ['recognize', 'Do you recognize that twinkling constellation?', 'Rec-og-nize!', '🌌'],
    ['restaurant', 'The cozy bakery restaurant smelled like croissants.', 'Res-tau-rant (au)!', '🥐'],
  ],
  6: [
    ['accommodate', 'The grand castle can accommodate a hundred guests.', 'Double c AND double m!', '🏰'],
    ['accomplish', 'Look at all the words you can accomplish!', 'Double c: ac-com-plish!', '🏆'],
    ['acknowledge', 'Good friends acknowledge each other’s hard work.', 'Ac + know + ledge!', '🤝'],
    ['approximately', 'Saturn is approximately a billion miles away.', 'Double p: ap-prox-i-mate-ly!', '🪐'],
    ['characteristic', 'Bright stripes are a characteristic of zebras.', 'Starts with ch- (k sound)!', '🦓'],
    ['collaboration', 'Great stories grow from joyful collaboration.', 'Double l: col-lab-o-ra-tion!', '🎨'],
    ['conscientious', 'A conscientious speller checks every tricky letter.', 'Con-sci-en-tious (sc)!', '✅'],
    ['correspondence', 'Owls delivered magical correspondence across the valley.', 'Double r and -ence!', '✉️'],
    ['distinguish', 'Can you distinguish a comet from a meteor?', 'Dis-tin-guish!', '☄️'],
    ['enthusiastic', 'Everyone felt enthusiastic about exploring the reef.', 'En-thu-si-as-tic!', '🎉'],
    ['exaggerate', 'Fairy tales love to exaggerate how tall giants are.', 'Double g: ex-ag-ger-ate!', '⛰️'],
    ['extraordinary', 'An extraordinary journey awaits beyond the clouds.', 'Extra + ordinary!', '✨'],
    ['fundamental', 'Phonics and patterns are fundamental to spelling.', 'Fun-da-men-tal!', '📚'],
    ['hypothesize', 'Young scientists hypothesize before testing ideas.', 'Hy-poth-e-size (y)!', '🔬'],
    ['indispensable', 'A good compass is indispensable on a mountain hike.', 'In-dis-pen-sa-ble!', '🧭'],
    ['interpretation', 'Every artist brings a unique interpretation to a scene.', 'In-ter-pre-ta-tion!', '🖼️'],
    ['miscellaneous', 'The wizard’s shelf held miscellaneous glowing jars.', 'Mis-cel-la-ne-ous (sc, double l)!', '🧪'],
    ['perseverance', 'Steady perseverance turns tough words into easy ones.', 'Per-se-ver-ance!', '🌟'],
    ['questionnaire', 'The placement checkup works like a fun questionnaire.', 'Double n: ques-tion-naire!', '📋'],
    ['simultaneously', 'Two shooting stars flashed simultaneously overhead.', 'Si-mul-ta-ne-ous-ly!', '🌠'],
  ],
};

// Simple deterministic hash so each theme gets its own spread of Fry/Dolch words
function themeOffset(themeId: string): number {
  let sum = 0;
  for (let i = 0; i < themeId.length; i++) {
    sum += themeId.charCodeAt(i);
  }
  return sum;
}

export function getFryDolchGradeWords(gradeLevel: GradeLevel): WordEntry[] {
  return toWordEntries(FRY_DOLCH_RAW[gradeLevel] ?? FRY_DOLCH_RAW[3]);
}

/**
 * Returns 1 deterministic Fry/Dolch sight word for a given (theme, grade, lessonIndex)
 * so every 4-word lesson blends 3 themed words + 1 grade-appropriate sight word.
 */
export function getFryDolchWordForLesson(
  themeId: string,
  gradeLevel: GradeLevel,
  lessonIndex: number,
): WordEntry {
  const entries = getFryDolchGradeWords(gradeLevel);
  const idx = (themeOffset(themeId) + lessonIndex) % entries.length;
  return entries[idx];
}
