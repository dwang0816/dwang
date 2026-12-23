import type { World } from './types';

// It began as a flat picture and grew into a place, so the page tells it in steps and has no floor plan.
export const mountainTeahouse: World = {
  slug: 'mountain-teahouse',
  name: 'Mountain Teahouse',
  line: 'A picture of a teahouse in the hills, and the trail that leads up from it.',
  kind: 'A picture turned into a 3D world',
  about: [
    'I saw this picture and wanted to explore what its world might look like. The exercise was to reimagine a picture, and the world around it, using TouchDesigner.',
    "I didn't draw the picture. First code made it rain. Then the teahouse was built again as 3D models, inked to look like the picture, so the camera could go around it. The signpost points to a hiking trail and a lookout, so the last film goes up there.",
  ],
  year: 2026,
  tools: ['TouchDesigner', 'Python', 'OpenGL'],
  accent: '#f2a65a',
  cover: 'teahouse',
  strip: ['outlines', 'rain', 'inked', 'lookout'],
  facts: [
    { value: '1', label: 'picture to start from' },
    { value: '3', label: 'films' },
    { value: '60 fps', label: 'in every film' },
    { value: '181 m', label: 'of trail' },
  ],
  steps: {
    title: 'From a picture to a hike',
    intro: 'Each step started from the one before it.',
    items: [
      {
        id: 'step-picture',
        label: 'The picture',
        title: 'The picture',
        text: "Where it started: one flat, still picture. I didn't draw it.",
        image: 'picture',
        size: [1920, 978],
        alt: 'A small Japanese teahouse beside a pond at dusk, with someone at the counter, a signpost and stone steps on the left, and misty mountains behind.',
      },
      {
        id: 'step-rain',
        label: 'The rain',
        title: 'The rain',
        text: 'Code traced the outlines and split the picture up by depth. One drop lands in the pond, the colour floods out from it, and the storm sets in.',
        image: 'rain',
        alt: 'Rain falls on the teahouse, its lanterns glowing.',
        film: { src: '/worlds/mountain-teahouse/film/film.m3u8', title: 'The rain', length: '0:20' },
      },
      {
        id: 'step-3d',
        label: 'In 3D',
        title: 'In 3D',
        text: 'The same view, now built from 3D models with inked outlines and shading. The camera can leave the front of the shop and go around it.',
        image: 'inked',
        alt: 'The teahouse rebuilt in 3D with inked outlines, seen from the same spot as the picture.',
        film: { src: '/worlds/mountain-teahouse/three-d/film.m3u8', title: 'The teahouse in 3D', length: '0:24' },
      },
      {
        id: 'step-hike',
        label: 'The hike',
        title: 'The hike',
        text: 'It opens on that same view, then takes the stone steps beside the shop. The rain clears, night falls, and the trail climbs through red gates to the lookout.',
        image: 'lookout',
        alt: 'Two hikers on a wooden lookout let go of a paper lantern, with hundreds more over the valley below.',
        film: { src: '/worlds/mountain-teahouse/hike/film.m3u8', title: 'The hike', length: '1:04' },
      },
    ],
  },
  levels: [
    {
      id: 'teahouse',
      title: 'Stills from the rain',
      shots: [
        {
          id: 'outlines',
          title: 'Outlines',
          caption: 'Traced from the picture by code, just before the first drop.',
          alt: 'The outlines of a small Japanese teahouse beside a pond, with trees, a stone lantern and mountains, on a cream background.',
        },
        {
          id: 'colour',
          title: 'Colour',
          caption: 'It spreads from where the drop hit the pond.',
          alt: 'Colour spreads like wet paint from the pond over the teahouse, while the trees and mountains around it are still only outlines.',
        },
        {
          id: 'rain',
          title: 'Rain',
          caption: 'The lamp by the door and the stone lantern have just come on.',
          alt: 'Rain falls on a tiled-roof teahouse with glowing lanterns, their light broken up by rings on the pond.',
        },
        {
          id: 'lightning',
          title: 'Lightning',
          caption: 'A flash behind the mountains. The thunder takes about two seconds to arrive.',
          alt: 'The sky and misty mountains behind the teahouse brighten with lightning as the rain falls.',
        },
        {
          id: 'teahouse',
          title: 'One customer',
          caption: 'Someone at the counter, waiting out the rain with a cup of tea.',
          alt: 'A person in a hooded jacket sits at the counter of a warmly lit teahouse on a rainy evening, with a pond in front and mountains behind.',
        },
      ],
    },
    {
      id: 'in-3d',
      title: 'Stills from the 3D teahouse',
      shots: [
        {
          id: 'inked',
          title: 'The same view',
          caption: 'Every tile, leaf and lantern here is a model.',
          alt: 'The front of the 3D teahouse across the pond in the rain, with its lanterns lit and inked outlines around everything.',
        },
        {
          id: 'corner',
          title: 'Around the corner',
          caption: 'The side of the shop, which the picture never shows.',
          alt: 'The 3D teahouse from its left corner, showing the side wall and the tiled roof in the rain, with a wooden signpost in front.',
        },
        {
          id: 'far-side',
          title: 'The far side',
          caption: 'Looking back towards the stone steps.',
          alt: 'The 3D teahouse from above its right side, with the pond in front and stone steps leading into the trees.',
        },
      ],
    },
    {
      id: 'trail',
      title: 'Stills from the hike',
      shots: [
        {
          id: 'lookout',
          title: 'The lookout',
          caption: 'One of the hikers has just let go of a lantern.',
          alt: 'Two hikers on a wooden lookout under a full moon let go of a paper lantern, with hundreds more over the valley below.',
        },
        {
          id: 'trail-steps',
          title: 'Out of the trees',
          caption: 'The rain has stopped and the first lamps are on.',
          alt: 'Stone steps lit by small lamps climb a grassy hillside under a starry sky.',
        },
        {
          id: 'gates',
          title: 'The red gates',
          caption: 'Up ahead, at the edge of the cedars.',
          alt: 'A lamp-lit stone path curves uphill towards a row of red gates in front of tall cedars, with lanterns drifting above.',
        },
      ],
    },
  ],
};
