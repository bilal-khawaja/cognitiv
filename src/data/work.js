// One phone row per category, one phone per project. A project has either a
// `video` (with a `poster` image, shown before it plays) or `colors` for a
// placeholder screen. Videos live in public/work/. `vertical` and `sound` are
// explained in components/work/ProjectVideo.jsx. `bigTitle` makes a row's title
// huge, broken into those lines.
export const work = [
  {
    id: 'ui-ux',
    title: 'UI/UX Designs',
    bigTitle: ['UI/UX Designs'],
    projects: [
      { id: 'boomerang', title: 'Boomerang', video: '/work/ui-ux/boomerang.mp4', poster: '/work/ui-ux/boomerang.jpg' },
      { id: 'sample-fitness', title: 'Sample Fitness', video: '/work/ui-ux/sample-fitness.mp4', poster: '/work/ui-ux/sample-fitness.jpg' },
      { id: 'fat-bird', title: 'Fat Bird', video: '/work/ui-ux/fat-bird.mp4', poster: '/work/ui-ux/fat-bird.jpg' },
    ],
  },
  {
    id: 'marketing',
    title: 'Marketing & PR',
    bigTitle: ['Marketing & PR'],
    projects: [
      {
        id: 'ozairjk-testimonial',
        title: 'Ozair JK Testimonial',
        video: '/work/marketing/ozairjk-testimonial.mp4',
        poster: '/work/marketing/ozairjk-testimonial.jpg',
        vertical: true,
        sound: true,
      },
      {
        id: 'move-better',
        title: 'Move Better',
        video: '/work/marketing/move-better.mp4',
        poster: '/work/marketing/move-better.jpg',
        vertical: true,
        sound: true,
      },
      {
        id: 'intelli',
        title: 'Intelli',
        video: '/work/marketing/intelli.mp4',
        poster: '/work/marketing/intelli.jpg',
        vertical: true,
        sound: true,
      },
    ],
  },
]
