import type { PlanShape, World } from './types';

// Plans in metres, straight from the Unity scene: x is east (right), y is north (up).
// The Tower is to the north; the road comes in from the south and climbs west to the gate.
const ROAD =
  'M60 1400L40 900L20 500L4 250L-4 120L-8 62L-20 36L-46 22L-90 18L-150 24L-215 18L-275 -10L-320 -60L-350 -140L-366 -260L-384 -400L-410 -540L-428 -680L-420 -800L-395 -900L-382 -960';

const stop: PlanShape[] = [
  { kind: 'path', d: ROAD },
  { kind: 'sand', box: [-30, -30, 40, -1] },
  { kind: 'roof', box: [-2.5, 0, 14.5, 7.5], label: 'Diner' },
  { kind: 'roof', box: [14.5, -1.5, 19.5, 7.5] },
  { kind: 'room', box: [-34, -8.6, -30, -6.4] }, // bus shelter
  { kind: 'room', box: [-16, -7, -11, -5] }, // station wagon
  { kind: 'room', box: [-4.4, -12, -0.4, -10] }, // pump island
  { kind: 'room', box: [29.5, -20.5, 37.5, -17.5] }, // snow plough
  { kind: 'room', box: [29.9, -4.2, 31.1, -3] }, // telephone box
  { kind: 'tree', at: [-7, -5.2], r: 0.7 }, // the sign
  { kind: 'tree', at: [-20, 1.2], r: 0.5 }, // coin viewer
];

const inside: PlanShape[] = [
  { kind: 'room', box: [-2.5, 0, 14.5, 5.6], label: 'Dining room' },
  { kind: 'room', box: [-2.5, 5.74, 14.5, 7.5], label: 'Kitchen' },
  { kind: 'room', box: [14.5, -1.5, 19.5, 7.5], label: 'Back room' },
  { kind: 'deck', box: [-0.6, 3.45, 11.6, 4.2] }, // the counter
  { kind: 'line', from: [7.2, 0], to: [8.3, 0] }, // front door
  { kind: 'line', from: [8.2, 5.67], to: [9.1, 5.67] }, // kitchen door
  { kind: 'line', from: [14.5, 3.3], to: [14.5, 4.4] }, // back room door
];

const valley: PlanShape[] = [
  { kind: 'roof', box: [-1100, 2254, 2600, 3150], label: 'The Tower' },
  { kind: 'path', d: ROAD },
  { kind: 'area', fill: 'deck', d: 'M-30 30L40 30L40 -8L-30 -8Z', label: 'The diner', at: [470, 0] },
  { kind: 'area', fill: 'deck', d: 'M-400 -945L-364 -945L-364 -975L-400 -975Z', label: 'Gate', at: [-700, 1010] },
];

export const smallHours: World = {
  slug: 'small-hours',
  name: 'Small Hours',
  line: 'The last diner before a tower nobody remembers building.',
  about: [
    "Small Hours started from one picture: a little roadside diner and gas station, lit warm in the snow, with a building behind it so big you can't see where it ends. I wanted to know who would stop there, so I built the place and filled it with what they left behind.",
    'The building is the Tower. Nobody knows who started it, and it is still growing. People get a letter that calls them to it, and this diner is the last stop on the way: one free meal, one coffee, then you sign the Book and take the bus. The bus only goes one way.',
    'You walk in off the road with a letter of your own. The diner is empty and still warm. The last keeper left on the afternoon bus, and whoever arrives last keeps the place until the next person comes. There are 22 things to read, open or switch on, each only a few plain lines long.',
    'Nothing chases you and nothing can go wrong. It is a place for looking at how big the world is, and how small one lit window is inside it. At 17:40 part of the Tower turns red. They call it the Count, and nobody says what is being counted.',
    'Every model was generated in Blender from Python scripts, then lit in Unity. The sky is its own shader: a night with the whole galaxy in it, bright enough to walk by.',
  ],
  year: 2026,
  tools: ['Unity', 'Blender'],
  accent: '#f2a65a',
  cover: 'arrival',
  strip: ['sign', 'dining-room', 'the-count', 'from-above'],
  facts: [
    { value: '22', label: 'things to read or switch on' },
    { value: '3.2 km', label: 'the Tower, bottom to top' },
    { value: '30', label: 'lights' },
    { value: '1.9 M', label: 'triangles' },
  ],
  origin: {
    id: 'the-picture',
    title: 'The picture it started from',
    text: 'The road, the lit windows, the station wagon, the sign and the tower were all here first. Everything else was built around them.',
    image: 'picture',
    size: [1920, 982],
    alt: 'A small roadside diner with lit windows and a station wagon outside, on a snowy road at dusk, below mountains and a colossal rust-red and grey tower that runs out of the top of the picture.',
  },
  film: {
    src: '/worlds/small-hours/film/film.m3u8',
    poster: '/worlds/small-hours/arrival-1920.webp',
    title: 'The tour',
    caption:
      'Three minutes around the stop: in off the road, through the diner, the kitchen and the back room, then back outside for the Count.',
    length: '3:00',
  },
  story: {
    title: 'Archer misses the bus',
    line: 'A short story from the diner. His letter has come, his bus has gone, and he has eight hours to find out what this place is for.',
    parts: [
      {
        shot: 'bus-stop',
        text: [
          'Archer saw the bus before he saw the diner. It was pulling out of the stop, far up the road, its tail lights red on the snow. He ran. He waved both arms. The bus did not care. It waits four minutes and not one second more.',
          'The times were on the pole. 0540. 1340. 2140. It was 13:44. That left eight hours to wait, and one place to wait in.',
          'His letter had come a week ago. It had his name on it, and a number, and the words ninety days. Everyone in Hallam had got one before him. Archer was the last, so there was nobody to drive him. He locked his front door, put the key in his pocket, and walked the forty-one miles.',
        ],
      },
      {
        shot: 'sign',
        text: [
          'It was a gas station with a diner on the side, the kind you pass without looking. The sign said SMALL HOURS. A newer plate was bolted under it: REST STOP 4, TOWER OFFICE. Archer wondered what had happened to one, two and three.',
          'He was only here until the next bus. But eight hours is a long time, and the place was full of things other people had left. So he started reading them.',
          'The first was a newspaper in a box by the door. WHO BUILT IT? NOBODY KNOWS. People had searched for eleven years, it said. They found no plan and no name. They found one number. More than a billion people had gone in.',
        ],
      },
      {
        shot: 'board',
        text: [
          'Inside it was warm and bright and empty. A board over the counter said YOUR FREE MEAL. One hot meal, one coffee, no seconds, pie all gone. Then sign the Book. So that was what this place was for. It was where everyone ate their last meal outside.',
          'In booth three sat half a plate of eggs, still warm. Somebody had caught the bus he missed. Under the board, in yellow chalk, somebody else had written: eat slow.',
          'Two clocks hung on the wall. One said HERE and one said TOWER, and the Tower one ran slow. Somebody had done the sum in pencil beside them. Ninety days in there is most of a lifetime out here. Archer read it twice.',
        ],
      },
      {
        shot: 'notices',
        text: [
          'By the window was a board of old cards. Waiting for my husband. Waiting for my daughter. Please come home. People had not only passed through here. They had waited here, for someone to come back out.',
          'A girl called Ida had waited two winters. She was seven. She drew the Tower in crayon every week, and every week she added more yellow dots. Beside it she drew a tiny blue house. Archer looked at the tiny house for a while before he understood he was standing in it.',
          "Her family's car was still outside, with blankets on the back seat and the engine running. Nobody had come out for them. In the end their own letters came instead.",
        ],
      },
      {
        shot: 'plough-log',
        text: [
          'On the counter lay a clipboard, a cold flask and a lunch box. It was the log of a man called Hale, who drove the snow plough. He had a deal. While he kept the road open, he did not have to go. He kept it open for years. Then his letter came too. The last line said: cleared the road one last time.',
          'That explained the road sign Archer had passed on the way in. TOWER GATE 3 MILES. The 3 was painted over a 5, and the 5 over a 9. The sign had never moved. The Tower had. So that was where rest stops one, two and three had gone.',
        ],
      },
      {
        shot: 'warm-pipe',
        picture: 'end',
        text: [
          'In the back room there was a bed, a desk and a radio. Someone had always lived here and kept the place going. Their rules were taped to the fridge. Keep the coffee hot. Keep the light on. Sign in everyone.',
          'The radio read out numbers, one every four seconds. Each number was a person called to the Tower. Archer listened for his own. Then he worked out it had been read hours ago, while he was still walking.',
          'A pipe ran down the wall to the radiator. A note said it came from the Tower, under the floor, and that it was on no plan. Do not close it. It opens again. So the Tower kept this place warm. It wanted the light on too.',
        ],
      },
      {
        shot: 'your-things',
        text: [
          'By now he knew what the diner was. It had stopped being a gas station a long time ago. It was the last room of the outside. You came here to put the world down.',
          'There was even a box for it by the door. YOUR THINGS. LEAVE THEM HERE. It was full of keys and glasses and wedding rings, and photos turned face down. Archer emptied his pockets. One house key, for a house nobody would open. One watch, which would only tell the wrong time in there. One photo. He turned it face down like the others and shut the lid. Everything he was leaving fit in one hand.',
        ],
      },
      {
        shot: 'mugs',
        picture: 'end',
        text: [
          'Then the Book. Name, number, time. There was a column for going in and no column for coming out. The last line said T. Marek, 13:40. Archer wrote his name under it, and 21:40.',
          'Then the mug. Everyone drinks one coffee, scratches their number on the mug and hangs it up, so that one small thing of theirs stays outside. There were forty hooks and forty mugs, and a sign that said NO MORE HOOKS. Archer scratched his number anyway and stood his mug on the shelf. He left the handle turned out, just in case.',
        ],
      },
      {
        shot: 'the-count',
        text: [
          'At 17:40 a horn blew across the valley and one whole side of the Tower turned red, block by block. A notice inside had warned him. THE COUNT. STAY WHERE YOU ARE. Archer stayed where he was. There was nowhere else.',
          'Afterwards he tried the coin viewer on the forecourt. LOOK UP, 10c. The slot was broken, so it was free. Up close the Tower was all windows. Every window had a light in it, and behind every light were thousands of people. Then he turned around and looked down the road with just his eyes. Forty-one miles. Not one light.',
          'All week he had thought he was the one leaving. But the world had left first. It was huge, and it was beautiful, and there was nobody in it. The only thing still out here was one small diner, kept warm so the last few people had somewhere to stop.',
        ],
      },
      {
        shot: 'from-the-gate',
        picture: 'end',
        text: [
          'At 21:36 the headlights came up the road. Archer topped up the coffee pot and left the lights on. Somebody might still be walking.',
          'From the back seat he watched the diner get small. It was the only light in the whole valley, and everything he owned was inside it: a key, a watch, a photo and a mug. He watched it until the road turned. Then there was only the Tower and its billion windows, and one of them was going to be his.',
        ],
      },
    ],
  },
  levels: [
    {
      id: 'road',
      title: 'The road in',
      view: [-82, -66, 46, 16],
      plan: stop,
      shots: [
        {
          id: 'arrival',
          title: 'Coming in off the road',
          caption:
            'Where you start. The road bends in to the only lit building for forty-one miles, and the Tower stands behind the mountains.',
          alt: 'A small white diner with warm windows beside a wet road in the snow, with a bus shelter, a station wagon and a snow plough. Behind it are mountains and a vast dark tower under a bright band of stars.',
          at: [-6, -58],
          to: [8, 0],
          fov: 94,
        },
        {
          id: 'road-sign',
          title: 'The road sign',
          caption:
            'Tower Gate 3 miles, Hallam 41. The 3 used to be a 5, and before that a 9. The sign never moved. The Tower is growing this way.',
          alt: 'A dark road sign on posts in the snow reading Tower Gate 3 and Hallam 41, with a smaller green sign under it.',
          at: [-66, -9.2],
          to: [-74, -10],
          fov: 69,
        },
        {
          id: 'bus-stop',
          title: 'The Tower bus',
          caption:
            'Three buses a day: 0540, 1340, 2140. They only go one way, so there is no stop on the other side of the road. Someone left a lunch box on the bench. It is still full.',
          alt: 'A glass bus shelter in the snow with a round yellow sign and a timetable on a pole, a bench with a small box on it, and mountains behind.',
          at: [-28.2, -11.8],
          to: [-30.6, -7.6],
          fov: 79,
        },
        {
          id: 'sign',
          title: 'Small Hours',
          caption:
            'The sign over the forecourt. A newer plate is bolted under the name: Rest Stop 4, Tower Office. There used to be three more diners up the road. The Tower grew over them.',
          alt: 'A glowing orange roadside sign reading Small Hours above a white diner with lit windows, with the dark tower and a band of stars filling the sky.',
          at: [-9.5, -15],
          to: [-7, -5.2],
          fov: 89,
        },
        {
          id: 'galaxy',
          title: 'The sky',
          caption: 'Night here is never really dark. The band of stars runs right over the diner and lights the snow.',
          alt: 'A wide night sky with a bright band of stars above a small lit diner, its sign and the dark tower among snowy mountains.',
          at: [0, -20],
          to: [-29, 59],
          fov: 105,
        },
        {
          id: 'the-count',
          title: 'The Count',
          caption:
            'At 17:40 a horn sounds and one face of the Tower turns red, block by block. The notice inside says to stay where you are. Nobody says what is being counted.',
          alt: 'One tall face of the tower glowing red in blocks above the diner, its forecourt and a parked station wagon, with the snow tinted pink.',
          at: [-2, -26],
          to: [10, 60],
          fov: 96,
        },
      ],
    },
    {
      id: 'forecourt',
      title: 'The forecourt',
      view: [-34, -32, 42, 10],
      plan: stop,
      shots: [
        {
          id: 'wagon',
          title: 'A car, engine running',
          caption:
            'A family from Hallam lived in this car for two winters, waiting for someone to come out of the Tower. Then their own letters came. They left the engine on, as if they were coming back.',
          alt: 'The back of a wood-panelled station wagon with bags on its roof and its tail lights lit, reflected in wet asphalt, facing the diner.',
          at: [-19, -11],
          to: [-13.5, -6],
          fov: 79,
        },
        {
          id: 'pumps',
          title: 'The pumps',
          caption: 'Two red pumps on their island under one lamp, with the diner behind them.',
          alt: 'Two red gas pumps with round globes on a snowy island under a lamp post, in front of the lit diner.',
          at: [-6.5, -15],
          to: [-2.4, -11],
          fov: 86,
        },
        {
          id: 'front-door',
          title: 'The front door',
          caption:
            'The door stands open and the lights are on. The note on it says the keeper left on the 13:40 bus, and that whoever comes next is the keeper now.',
          alt: 'The long white front of the diner at night with warm windows, an open door showing the checkered floor, a red newspaper box and a white box marked Your Things.',
          at: [3.5, -8.5],
          to: [8, 0],
          fov: 89,
        },
        {
          id: 'newspaper',
          title: 'The Hallam Record',
          caption:
            'The last paper the town printed. Eleven years of looking found no plan, no order and no name, only one number: more than a billion people have gone into the Tower.',
          alt: 'A red newspaper box against the diner wall showing a front page headed The Hallam Record: Who built it? Nobody knows. The price is 5 cents.',
          at: [5.25, -1.7],
          to: [5.65, -0.38],
          fov: 73,
        },
        {
          id: 'window',
          title: 'Through the window',
          caption:
            'From outside you can read the board and see the two clocks. The room is warm, the lamps are on, and nobody is in it.',
          alt: 'Looking through the diner windows from outside at a chalkboard, hanging lamps and two wall clocks in an empty room.',
          at: [4.5, -3.2],
          to: [3.9, 0.85],
          fov: 73,
        },
        {
          id: 'your-things',
          title: 'Your things',
          caption:
            "You can't take anything into the Tower, so people leave it here: keys, glasses, wedding rings, photos turned face down. Nobody has ever come back for anything.",
          alt: 'A white chest by the diner door with Your Things, leave them here painted on its front.',
          at: [8.6, -3.4],
          to: [10.2, -0.42],
          fov: 73,
        },
        {
          id: 'telephone',
          title: 'The telephone',
          caption:
            'You can call Hallam from here. It rings and rings, because everyone in Hallam has gone to the Tower. People used to stand here anyway, just to hear it ring.',
          alt: 'A lit red telephone box standing alone at the edge of the forecourt, with dark snowy hills behind it.',
          at: [27.3, -6.4],
          to: [30.5, -3.6],
          fov: 79,
        },
        {
          id: 'plough',
          title: 'Snow plough No. 4',
          caption:
            "Hale's plough. While he kept the road open he did not have to go. Then his letter came, so he cleared the road one last time and got on the bus he cleared it for.",
          alt: 'An orange snow plough truck marked Gate Rd, Plough No. 4, parked at the edge of the forecourt at night with its blade down.',
          at: [28, -22],
          to: [33, -18.6],
          fov: 89,
        },
        {
          id: 'viewer',
          title: 'Look up, 10c',
          caption: 'A coin viewer at the edge of the forecourt, pointed at the Tower. The slot is broken, so it is free.',
          alt: 'A coin-operated viewer on a post in the snow, aimed at the huge dark tower beyond the mountains under a starry sky.',
          at: [-20.9, -1.2],
          to: [-6.5, 49],
          fov: 91,
        },
        {
          id: 'through-viewer',
          title: 'Through the viewer',
          caption:
            'What the viewer shows: a wall with no top and no sides. Each dot is a light, and each light is thousands of people.',
          alt: 'A close view of the tower wall above a snowy ridge: dark panels the size of buildings, dotted with tiny lit windows.',
          at: [-20, 1.2],
          to: [149.9, 2448.8],
          fov: 11,
        },
      ],
    },
    {
      id: 'dining',
      title: 'The dining room',
      view: [-3.5, -1.5, 15.5, 8.5],
      plan: inside,
      shots: [
        {
          id: 'dining-room',
          title: 'The dining room',
          caption:
            'Counter and stools on the left, booths along the windows, everything left as it was this afternoon. The coffee is still hot.',
          alt: 'A long diner room with a checkered floor, a counter with red stools, red booths by the windows, hanging lamps and a chalkboard.',
          at: [-1.5, 2.4],
          to: [13, 3.2],
          fov: 102,
        },
        {
          id: 'counter',
          title: 'From the far end',
          caption: 'Looking back along the counter from the till. The mug wall is at the far end of the room.',
          alt: 'The diner seen from beside the cash register: the long counter and stools on the right, booths on the left, and a board of mugs on the far wall.',
          at: [13.5, 2.4],
          to: [-2, 3.4],
          fov: 102,
        },
        {
          id: 'board',
          title: 'The board',
          caption:
            'Everyone called to the Tower gets one free meal here. One hot meal, one coffee, no seconds, and the pie is all gone. Then you sign the Book. Someone added two words in yellow chalk: eat slow.',
          alt: 'A chalkboard headed Your Free Meal listing one hot meal free, one coffee free, seconds no, pie all gone, then sign the book, above a counter with a pie case.',
          at: [2.2, 2],
          to: [1.65, 5.57],
          fov: 82,
        },
        {
          id: 'clocks',
          title: 'Two clocks',
          caption:
            'The left clock is the time here. The right one is the time inside the Tower, which runs slow and gets slower every year. Ninety days in there is most of a lifetime out here.',
          alt: 'Two round wall clocks side by side showing different times, labelled Here and Tower, above the kitchen pass.',
          at: [5, 2.6],
          to: [5.2, 5.56],
          fov: 57,
        },
        {
          id: 'mugs',
          title: 'The mugs',
          caption:
            'Everyone drinks one coffee before they go, scratches their number on the mug and hangs it up, so one small thing of theirs stays outside. Forty hooks filled in a week. Nobody has come back for a mug.',
          alt: 'A brown board of small mugs hanging on hooks at the end of the diner, with a shelf of more mugs above it.',
          at: [1.6, 2.4],
          to: [-2.17, 3.5],
          fov: 86,
        },
        {
          id: 'plough-log',
          title: "The plough driver's log",
          caption:
            "Hale's clipboard, flask and lunch box, left on the counter. Nov 9: forty-one miles, no tracks but mine. Nov 19: cleared the road one last time. The flask is cold.",
          alt: 'A clipboard with a lined page, a green flask and a lunch box on the diner counter, with the pie case behind.',
          at: [1.7, 2.6],
          to: [0.94, 3.81],
          fov: 69,
        },
        {
          id: 'notices',
          title: 'The notices',
          caption:
            "Bus times, tonight's Count, and cards from families who waited here. Beside the board is a drawing by Ida, who was seven: a tall black tower covered in yellow dots, and a tiny house. The tiny house is this diner.",
          alt: "A corkboard of pinned cards reading Waiting for my husband, Transport, The Count tonight 17:40, Please come home and For sale everything, beside a child's drawing of a black tower and a small house.",
          at: [6.1, 2.4],
          to: [6.15, 0.2],
          fov: 79,
        },
        {
          id: 'booth-three',
          title: 'Booth three',
          caption:
            "The last keeper's free meal. He saved it for his final day and did not finish it, because the bus only waits four minutes. You can see the stop from this seat.",
          alt: 'A booth table by the window with a plate of eggs and toast, a mug and cutlery, between two red benches.',
          at: [4.9, 2.1],
          to: [3.89, 0.85],
          fov: 77,
        },
        {
          id: 'book',
          title: 'The Book',
          caption:
            'Everyone signs before they get on the bus: name, number, time. There is a column for going in and no column for coming out. The last name is T. Marek, 13:40.',
          alt: 'An open ledger with handwritten names on a dark stand lettered Sign the book, one line each, beside the front door.',
          at: [8.5, 1.75],
          to: [8.95, 0.47],
          fov: 74,
        },
        {
          id: 'jukebox',
          title: 'B7',
          caption:
            'Sixty songs, and fifty-nine of them are the same slow tune the Tower Office sends. B7 is the last real one. It is still here because nobody plays it.',
          alt: 'A glowing orange jukebox in the corner of the diner beside the doorway to the back room, with stacked cups on a counter.',
          at: [11.2, 3],
          to: [13.05, 5.23],
          fov: 86,
        },
      ],
    },
    {
      id: 'back',
      title: 'Kitchen and back room',
      view: [6.5, -2.5, 20.5, 8.5],
      plan: inside,
      shots: [
        {
          id: 'kitchen-door',
          title: 'The kitchen door',
          caption: 'A swing door with a round window, behind the counter. Push it and the first thing you see is the list on the fridge.',
          alt: "Looking through a doorway at a steel fridge with a sheet headed Keeper's Rules taped to it.",
          at: [8.72, 4.5],
          to: [8.39, 6.74],
          fov: 86,
        },
        {
          id: 'keepers-rules',
          title: "Keeper's rules",
          caption: 'Keep the coffee hot. Keep the light on. Sign in everyone. Someone new comes? Go. Nobody comes? Stay.',
          alt: "A sheet of paper taped to a fridge reading Keeper's Rules: keep the coffee hot, keep the light on, sign in everyone, someone new comes? go, nobody comes? stay.",
          at: [8.7, 5.75],
          to: [8.39, 6.74],
          fov: 94,
        },
        {
          id: 'reading',
          title: 'Reading it',
          caption: 'How it looks when you step up to something in the game: a few plain lines, then back to the room.',
          alt: "The game's reading card over the kitchen. Keeper's Rules: a list taped to the fridge. Marek left on the 13:40 bus. Nobody else is here. So the keeper is you.",
          size: [1664, 936],
          at: [8.7, 5.75],
          to: [8.39, 6.74],
          fov: 94,
        },
        {
          id: 'back-room',
          title: 'The back room',
          caption:
            'Where the keeper sleeps: a bed, a shelf, a pair of skis, a desk with a radio. Whoever arrives last lives here until the next person comes.',
          alt: 'A small bedroom with a made bed, a shelf, a pair of skis on the wall, a chest of drawers, a rug and a desk with a lamp and a green radio.',
          at: [15, 1.2],
          to: [19.3, 6.2],
          fov: 108,
        },
        {
          id: 'radio',
          title: 'The numbers',
          caption:
            'The radio has one station. Two voices read out numbers all day and all night, one every four seconds. Each number is a person called to the Tower.',
          alt: 'A green radio with a long aerial on a wooden desk, lit by a small lamp, with a mug and a chair.',
          at: [16.8, 2.9],
          to: [18.9, 1.4],
          fov: 79,
        },
        {
          id: 'first-builders',
          title: 'The first builders',
          caption:
            'A photo of nine men at the foot of the Tower. People say they were the first to build it, but the wall behind them is already tall and already old. On the back: they told us to keep going.',
          alt: 'A framed black and white picture of nine tiny figures standing at the base of huge pale columns, hung above a chest of drawers.',
          at: [17, 3.6],
          to: [19.29, 4],
          fov: 66,
        },
        {
          id: 'warm-pipe',
          title: 'The warm pipe',
          caption:
            'A pipe runs from the Tower under the floor and keeps the diner warm. It is on no plan. A keeper once shut the valve, and by morning it was open again. The note says: do not close it.',
          alt: 'A black pipe with a red valve wheel running down a wall to a radiator, with a handwritten note pinned beside it and a pair of skis on the wall.',
          at: [17, 4.8],
          to: [19.14, 6.69],
          fov: 79,
        },
      ],
    },
    {
      id: 'valley',
      title: 'The valley and the Tower',
      view: [-1300, -700, 2800, 3300],
      plan: valley,
      shots: [
        {
          id: 'long-road',
          title: 'The long road',
          caption:
            'From above the road, south of the diner. The stop is the cluster of small lights in the middle. Everything behind it is the Tower.',
          alt: 'A straight dark road with telephone poles crossing a snowfield to a tiny lit diner, with mountains and an enormous tower rising behind.',
          at: [-6, -420],
          to: [100, 1000],
          fov: 79,
        },
        {
          id: 'from-above',
          title: 'From above',
          caption:
            'Three hundred metres up. The road winds through the forest to the gate, the pale building at the foot of the mountains. The Tower is about 3.7 km wide and 3.2 km tall, and it is still growing.',
          alt: 'A high view over a snowy forest with a thin road winding toward a pale gate building below a gigantic slab-sided tower, under a starry sky.',
          at: [-150, -500],
          to: [300, 1600],
          fov: 91,
        },
        {
          id: 'barrier',
          title: 'The barrier',
          caption: 'A guard hut and a striped barrier where the road turns for the gate. Nobody is in the hut.',
          alt: 'A small dark guard hut with a red light under its roof beside a striped road barrier in the snow.',
          at: [-158, -17],
          to: [-166, -15],
          fov: 79,
        },
        {
          id: 'count-from-the-west',
          title: 'The Count, from the west',
          caption: 'The same minute from across the valley. The road to the gate is the dark line through the trees.',
          alt: 'The tower with one face lit red in blocks, above a pink-tinted snowy forest crossed by a curving road.',
          at: [-420, -200],
          to: [400, 1500],
          fov: 86,
        },
        {
          id: 'from-the-gate',
          title: 'Looking back from the gate',
          caption:
            'From the hill beside the gate, three miles up the road. The diner is down in the clearing in the middle, one small light in all of that.',
          alt: 'A wide dark valley of snow and pine forest at night, with a road leading to a small clearing far away where the diner stands.',
          at: [-400, 985],
          to: [6, 3],
          fov: 51,
        },
      ],
    },
  ],
};
