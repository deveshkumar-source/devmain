// ============================================================
// FOR TOSHI — Central Configuration
// ============================================================
// Edit all values here. No need to touch any component code.
// ============================================================

export const LOVE_DATE = new Date("2025-07-23T16:24:00"); // ← REPLACE WITH REAL DATE

export const NAMES = {
  him: "Dev",
  her: "Radhey",
  initials: "R ❤ D",
  shortInitials: "R & D",
};

export const SONGS = [
  { file: "/songs/1.mp3", title: "Song 1", artist: "Track 1" },
  { file: "/songs/2.mp3", title: "Song 2", artist: "Track 2" },
  { file: "/songs/3.mp3", title: "Song 3", artist: "Track 3" },
];

export const PHOTOS = Array.from({ length: 10 }, (_, i) => ({
  src: `/images/${i + 1}.jpg`,
  caption: `Memory ${i + 1}`,
  date: "2024",
}));

export const LOVE_LETTER = `hey baby.. mwahh,

There are moments in life that change everything — and meeting you was one of them. Every time I close my eyes, I see your smile, and every time I open them, all I want is to be there with you.

You are my love radhey..❤ — not just in the way you look, but in the way you see the world. The way you see things, the way you write, the way you find reason to smile in the small things — it makes the world more beautiful just by you being in it.

, but then I think of you — and suddenly it feels like nothing at all. Every call, every message, every moment we've shared across those miles has only made this more real, more precious, more ours.

You are my favorite painting like the one is made for you .., my favorite song, my favorite poem, i just love you .. like i can't explain you in words.. jase koi kahani hoti hai na.. waise tum mere liye ho .. tum itne khubsurat ho itne pyare ho na ki kabhi kabhi lagta hai ki tum sapna ho .. par sapna nhi ho tum mere hakikat ho .. tum mere jindagi ho .. tum mere sabkuch ho .. love you so much ..

, I want you to know: I would cross any distance, in any lifetime, to find you again.

I love you. More than words. More than the stars can count.

i love you to the earendel and back ❤`;

export const MEMORIES = [
  { title: "First call", description: "The night we talked for hours and forgot what time it was", emoji: "📞" },
  { title: "First voice note", description: "When you drunk called me and said .. babbyy hehe", emoji: "😂" },
  { title: "First fight", description: "We were both too stubborn, and too in love to stay angry", emoji: "🌧️" },
  { title: "First 'I love you'", description: "The words that changed everything ", emoji: "💙" },
  { title: "Late night calls", description: "Talking until the sun came up, never wanting to hang up", emoji: "🌙" },
  { title: "Your name", description: "The first time i called you RADHEY", emoji: "💖" },
  { title: "music moment", description: "When you said you play violin.. iwas ike idhrr aaoo zara", emoji: "🎻" },
  { title: "Momo memory", description: "me not eating momo without you", emoji: "🥟" },
  { title: "Missing you", description: "Every day since 23rd of july 2025..", emoji: "💭" },
  { title: "Our future", description: "The plans we make that keep me going", emoji: "✨" },
];

export const REASONS = [
  "Your smile lights up any world",
  "The way you laugh at your own jokes",
  "Your passion for art and creating",
  "How you pour your heart into making someone feel loved",
  "Your incredible sensitivity",
  "The way you notice every small detail",
  "How you make everything feel magic magiccc",
  "Your love for cutesy things is endearing",
  "Your eyes when you talk about things you love",
  "How genuine and real you always are",
  "The way you see beauty everywhere",
  "Your creativity knows no limits",
  "How brave you are to love from a distance",
  "The comfort of hearing your voice",
  "How you make boring days interesting",
  "Your kindness toward everyone",
  "The way you care deeply",
  "How you've changed my world completely",
  "Your aesthetic sense — everything you touch becomes beautiful",
  "The way you handle tough moments with grace",
  "Your late night conversations are my favorite",
  "How you remember tiny things I say",
  "The way you love wholeheartedly",
  "Your determination with your music",
  "How you wear your heart on your sleeve",
  "The warmth you carry everywhere",
  "Your ability to make art from pain",
  "How you've made long distance feel like love",
  "The way you describe colors when you paint",
  "Your curiosity about everything",
  "How you find humor in everything",
  "The way you say my name.. devvvvv",
  "Your courage to be vulnerable",
  "How deeply you feel everything",
  "Your loyalty and commitment",
  "The way you dream with me",
  "How you believe in us",
  "Your patience with me",
  "The way you hold space for emotions",
  "How you make me want to be better",
  "Your music wala vision",
  "The way your face lights up when you're excited",
  "How you express yourself through your poems",
  "Your love for beautiful things",
  "How seriously you take your craft",
  "The way you love — completely and honestly",
  "How you've become my home",
  "You, simply you",
  "50 are way less reasons to love you....",
  "I love you to the earendel and back",
];

export const TIMELINE = [
  { date: "Day 1", title: "Hello tanishi??", description: "The beginning of everything", type: "milestone" },
  { date: "Month 1", title: "First feelings", description: "drunk call yaad hai na ", type: "milestone" },
  { date: "Month 3", title: "First fight survived", description: "sorry were just way to say .. i love you more", type: "milestone" },
  { date: "Month 6", title: "Six months of us", description: "Half a year of love", type: "milestone" },
  { date: "1 year", title: "Our first anniversary", description: "i love you.. happy anniv . my love radhey", type: "milestone" },
  { date: "Soon", title: "Next visit", description: "Counting down the days", type: "future" },
  { date: "Future", title: "Same city", description: "The day the distance ends", type: "dream" },
  { date: "Future", title: "love together", description: "You and me soo close ", type: "dream" },
  { date: "Future", title: "Forever", description: "Us, always", type: "dream" },
];

export const QUIZ = [
  {
    question: "What is Devesh's favorite thing about you?",
    options: ["Your smile", "Your eyes", "Your lips", "All of the above"],
    correct: 3,
    response: "Everything about you is his favorite.like that mole",
  },
  {
    question: "How does Dev feel when you're sad?",
    options: ["Worried", "He wants to be there immediately", "He counts down minutes to call you", "All three"],
    correct: 3,
    response: "He feels everything you feel. That's love.",
  },
  {
    question: "What does Dev feel when u do anything for him?",
    options: ["he gets an heartattack", "'he cried for feeling loved'", "'I'm the luckiest'", "All of these, simultaneously"],
    correct: 3,
    response: "Everything you do is magic to him.",
  },
  {
    question: "How many times a day does he think of you?",
    options: ["1 times", "2 times", "163645346 times", "He lost count"],
    correct: 3,
    response: "You live in his mind rent-free. Permanently.",
  },
  {
    question: "What is our relationship's superpower?",
    options: ["Communication", "Trust", "Making distance feel small", "All of the above"],
    correct: 3,
    response: "You and Devesh are built differently. ❤️",
  },
];

export const OPEN_WHEN = [
  {
    label: "you miss me",
    emoji: "💙",
    message: "Close your eyes. Feel that warmth? That's me, thinking of you from soo far away. You're never really alone. I'm always with you — in every quiet moment, every song that reminds you of us, every star in the sky. I miss you too. So much. But that missing you? That's proof of how real this is.",
  },
  {
    label: "you're sad",
    emoji: "🌧️",
    message: "It's okay to feel sad. You're allowed to have hard days. Cry if you need to — you don't have to be strong all the time. But just know: I'd give anything to be right there beside you, holding you through it. You're the most emotionally brave person I know. and when we meet .. ill hug u soo tight you'll forget you were ever sedd...",
  },
  {
    label: "you're tired",
    emoji: "🌙",
    message: "Rest, love. You work so hard — your art, your family, your studies, your dreams. You carry so much. It's okay to put it down for a moment. Take a breath. Make yourself some tea. Watch something cozy. And know that I'm proud of everything you do, even when you're exhausted.",
  },
  {
    label: "you're angry",
    emoji: "⚡",
    message: "Whatever it is — you're probably right. Your feelings are valid. If it's me you're angry at: I'm sorry. And if it's the world: I understand. But don't carry the anger too long — it's too heavy, and your heart is too precious for that. I love you even when you're fierce.",
  },
  {
    label: "you're happy",
    emoji: "✨",
    message: "THIS IS YOUR MOMENT. Soak it in. Smile as big as you want. Dance if you feel like it. Take a photo. Laugh loudly.tell me tooo You deserve every ounce of this happiness — you've earned it. And know that wherever I am, if you're smiling, I'm smiling too.",
  },
  {
    label: "you're sed randomly",
    emoji: "🫧",
    message: "think of me with you .. saying dont be sed, coz sed ka ulta hota hai des andddd hehe des not good. And when it's too much: call me. I'll be there.",
  },
];

export const FUTURE_DREAMS = [
  { title: "Travel together", description: "Mountains, oceans, somewhere new", icon: "✈️", color: "#7eb8f7" },
  { title: "Our little home", description: "A cozy corner of the world, ours", icon: "🏡", color: "#a8d8f0" },
  { title: "doggo (obviously)", description: "At least two. maybe", icon: "🐕", color: "#c4a8f0" },
  { title: "our art studio", description: "Walls full of your paintings and music", icon: "🎨", color: "#f0c4a8" },
  { title: "Cooking disasters", description: "Burning things together with love", icon: "🍳", color: "#a8f0c4" },
  { title: "Live concert", description: "You and me singing together and jamming", icon: "🎻", color: "#f0a8c4" },
  { title: "Sunsets forever", description: "Every golden hour, together", icon: "🌅", color: "#f7c87e" },
  { title: "Grow old together", description: "The only future I want", icon: "♾️", color: "#7ef7e8" },
];

export const SECRET_MESSAGES = [
  "You are the reason I believe in magic ✨",
  "I would travel any distance for you 💙",
  "Your laughter is my favorite sound 😊",
  "I love the way you see the world 🌍",
  "You make ordinary moments extraordinary ❤️",
  "I'm so proud of everything you are 🎻",
  "Every day with you is a gift 🎁",
  "You are my favorite thing to look at 🌟",
  "I choose you. Always. ♾️",
  "You are my home 🏡",
];

export const COMPLIMENTS = [
  "You are literally the most talented person I know",
  "Your art could hang in museums and would belong there",
  "Your violin playing gives me chills every single time",
  "You have the most beautiful soul I've ever encountered",
  "You make the world significantly more beautiful just by existing",
  "Your aesthetic sense is on another level entirely",
  "You're the kind of person songs are written about",
  "I genuinely cannot believe someone this amazing likes me",
  "Your creativity is honestly breathtaking",
  "You are my favorite kind of magic",
  "The world is better because you're an artist in it",
  "Your laugh is the best sound in the universe",
  "You're stronger than you know and braver than you think",
  "You make everything you touch more beautiful",
  "You are unreasonably, unfairly gorgeous and talented",
];

export const WISH_TREE_LEAVES = [
  "May every painting you create bring you joy",
  "May the distance shrink and the love grow",
  "May your violin play in the grandest halls",
  "May you always know how loved you are",
  "May your dreams bloom one by one",
  "May your sketchbook never run out of pages",
  "May we share a thousand more sunsets",
  "May your heart always be this brave",
  "May you find beauty in every ordinary day",
  "May we grow old still choosing each other",
  "May your art change the world",
  "May momos always be available when you need them",
  "May every hard day pass quickly",
  "May our future be as beautiful as you imagine it",
  "May you always feel seen and deeply loved",
];

// ============================================================
// JOURNEY CHECKPOINTS — used by PaperAirplaneSection
// Each entry snaps the car/camera at scroll progress `p` (0–1)
// and surfaces a memory card. Labels and copy come from here,
// not hardcoded in the component.
// ============================================================
export const JOURNEY_CHECKPOINTS = [
  {
    p: 0.0,
    km: '0 km',
    city: 'Delhi',
    title: 'Leaving Delhi',
    description: 'Bags packed, heart full — beginning the drive down the highway of memories',
    emoji: '🏙️',
  },
  {
    p: 0.14,
    km: '80 km',
    city: 'Noida Expressway',
    title: 'First Tea Stop',
    description: 'Hot chai in clay cups, cold morning breeze, and your smile warming everything',
    emoji: '☕',
  },
  {
    p: 0.28,
    km: '100 km',
    city: 'Expressway Stretch',
    title: '100 km Together',
    description: '100 kilometres down — holding your hand while the road stretches into forever',
    emoji: '❤️',
  },
  {
    p: 0.42,
    km: '220 km',
    city: 'Ganga Bridge',
    title: 'Favorite Song Playing',
    description: 'Windows rolled down, our song playing on loop, singing at the top of our lungs',
    emoji: '🎵',
  },
  {
    p: 0.57,
    km: '340 km',
    city: 'Agra Bypass',
    title: 'Sunset Drive',
    description: 'Sky painted in violet and amber — golden hour reflections across the windshield',
    emoji: '🌅',
  },
  {
    p: 0.72,
    km: '420 km',
    city: 'Kanpur Belt',
    title: 'Midnight Conversation',
    description: 'Quiet highway under twinkling stars, sharing our deepest dreams into the night',
    emoji: '🌙',
  },
  {
    p: 0.86,
    km: '470 km',
    city: 'Lucknow Entry',
    title: 'Nawabs & Neons',
    description: 'City skyline glowing in gold, streetlights leading the way — heart racing',
    emoji: '✨',
  },
  {
    p: 1.0,
    km: '500 km',
    city: 'Lucknow',
    title: 'Reached Lucknow',
    description: 'Every single mile was worth it. No distance is ever too far when it leads to you.',
    emoji: '🏡',
  },
];
