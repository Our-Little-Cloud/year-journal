// Twelve notebooks: every month has its own colours, lettering, pattern, doodles and arrangement.
import type { Ink, Wash } from './doodles'

export type Place = [x: number, y: number, w: number, r: number]
export type Lettering = 'print' | 'tiles' | 'bounce' | 'ribbon' | 'shadow' | 'outline'
type Theme = { name: string; ink: Ink; wash: Wash; letters: Lettering; layout: number; doodles: string[]; dark?: boolean }
const ink = (paper: string, ink: string, a: string, b: string, c: string, line = ink): Ink => ({ paper, ink, line, a, b, c })
export const themes: Theme[] = [
  { name: 'under the warm blanket', ink: ink('#C3DAE3', '#22384F', '#EC8C3C', '#6F9DBB', '#D2574A'), wash: 'hemp', letters: 'print', layout: 0, doodles: ['mikan', 'snowman', 'mitten', 'flake', 'kettle', 'cat'] },
  { name: 'cats and cocoa', ink: ink('#A23B49', '#FBE9D3', '#E0596A', '#8A4B36', '#F2C879', '#43131F'), wash: 'check', letters: 'bounce', layout: 1, dark: true, doodles: ['cat', 'cocoa', 'choco', 'yarn', 'letter', 'paw'] },
  { name: 'small green things', ink: ink('#F5E08F', '#4A3A17', '#7FAE5B', '#E77656', '#F0AE38'), wash: 'stripe', letters: 'tiles', layout: 2, doodles: ['chick', 'tulip', 'bee', 'can', 'berry', 'sprout'] },
  { name: 'under the cherry trees', ink: ink('#F6CBD3', '#5A2C3E', '#EC7F98', '#8AAE74', '#F6CF70'), wash: 'petals', letters: 'outline', layout: 3, doodles: ['sakura', 'bird', 'dango', 'bento', 'petal', 'sakura'] },
  { name: 'carp in the wind', ink: ink('#BFD8A8', '#28452F', '#DE5C44', '#4F8F8E', '#F3C95C'), wash: 'scales', letters: 'shadow', layout: 1, doodles: ['koi', 'wheel', 'onigiri', 'cloud', 'tea', 'fuji'] },
  { name: 'rainy days', ink: ink('#C7C6E6', '#2F3166', '#7483CB', '#7FAA6E', '#F3B6C8'), wash: 'rain', letters: 'print', layout: 0, doodles: ['umbrella', 'frog', 'snail', 'ajisai', 'teru', 'drop'] },
  { name: 'by the sea', ink: ink('#92D4D0', '#154B58', '#F06C58', '#3C93A8', '#FBE288'), wash: 'waves', letters: 'bounce', layout: 3, doodles: ['whale', 'melon', 'ramune', 'shell', 'starfish', 'fish'] },
  { name: 'summer festival', ink: ink('#2F3A72', '#FAEBC8', '#F2745A', '#F5C44E', '#7CC6C2', '#171B3E'), wash: 'stars', letters: 'tiles', layout: 2, dark: true, doodles: ['lantern', 'firework', 'fan', 'ice', 'sunflower', 'bag'] },
  { name: 'watching the moon', ink: ink('#EBCB82', '#48293B', '#DB7440', '#8F7CA6', '#FFF1C2'), wash: 'arrows', letters: 'shadow', layout: 0, doodles: ['rabbit', 'dangos', 'susuki', 'dragonfly', 'kaki', 'moon'] },
  { name: 'in the forest', ink: ink('#E59A69', '#46200F', '#BE432B', '#7F8040', '#F8D78F'), wash: 'dots', letters: 'ribbon', layout: 1, doodles: ['shroom', 'fox', 'acorn', 'maple', 'chestnut', 'ginkgo'] },
  { name: 'the little coffee shop', ink: ink('#DCC6A8', '#3D281B', '#A35F38', '#5F8780', '#E6AB50'), wash: 'grid', letters: 'outline', layout: 2, doodles: ['coffee', 'pudding', 'toast', 'books', 'soda', 'glasses'] },
  { name: 'winter lights', ink: ink('#275642', '#F8EDD4', '#D34B3C', '#78AD84', '#F3C65E', '#14281E'), wash: 'rings', letters: 'ribbon', layout: 3, dark: true, doodles: ['tree', 'gift', 'candle', 'house', 'bell', 'star'] }
]

// Four ways to arrange a spread. The page is 1379 x 776 and the fold is at 689.
export type Layout = { title: Place; pl: Place; seal: [number, number]; cal: Place; wide?: boolean; scene: Place; sheets: [number, number, number, number, number][]; doodles: Place[]; photo: Place[]; ticket: Place[]; card: Place[]; slip: Place[]; punches: Place; note: Place; remember: Place; more: Place }
export const layouts: Layout[] = [
  { title: [40, 16, 430, 0], pl: [56, 126, 210, -1.5], seal: [494, 22], cal: [1090, 40, 250, 1.6], scene: [728, 16, 340, 0], sheets: [[300, 232, 336, 250, 2], [728, 350, 330, 176, -1.6]],
    doodles: [[590, 40, 84, 8], [560, 142, 66, -10], [350, 268, 110, -6], [486, 340, 124, 7], [764, 372, 104, -5], [910, 392, 92, 8], [1100, 336, 98, 6], [1230, 420, 104, -8], [430, 620, 104, 6], [560, 540, 78, -8], [760, 610, 108, 5], [890, 560, 82, -7]],
    photo: [[52, 184, 214, -3], [1108, 292, 206, 3], [322, 246, 196, 3.5], [748, 326, 190, -3], [484, 60, 176, 2.5], [890, 60, 180, 3]],
    ticket: [[714, 660, 295, -2], [360, 494, 295, -3], [1040, 500, 295, 2.5]], card: [[742, 480, 270, -2.5], [396, 446, 262, 2], [1070, 420, 250, 3]],
    slip: [[486, 398, 168, 4], [946, 372, 168, -4], [300, 440, 168, -5], [60, 436, 168, 3], [500, 206, 168, 3], [946, 500, 168, 4], [1186, 300, 168, 5], [742, 340, 168, -4]],
    punches: [398, 618, 256, -2.4], note: [288, 118, 270, 1.2], remember: [46, 578, 322, -1.4], more: [1010, 584, 322, 1.5] },
  { title: [734, 16, 430, 0], pl: [752, 126, 210, 1.5], seal: [1284, 20], cal: [44, 34, 250, -1.8], scene: [322, 20, 344, 0], sheets: [[1010, 176, 330, 236, 1.8], [40, 336, 300, 200, -2]],
    doodles: [[1186, 30, 84, 7], [1190, 120, 60, -8], [70, 366, 112, -6], [204, 416, 100, 9], [384, 366, 104, 6], [540, 400, 112, -7], [1040, 210, 112, -6], [1196, 262, 116, 7], [420, 640, 98, -5], [560, 580, 84, 8], [740, 640, 106, 6], [880, 590, 90, -8]],
    photo: [[766, 184, 216, -2.5], [60, 322, 204, 3], [1032, 196, 198, 3], [420, 336, 192, -3], [1150, 330, 180, 3], [480, 50, 176, 2.5]],
    ticket: [[352, 494, 295, 2], [714, 664, 295, -2], [1040, 480, 295, 2]], card: [[1066, 420, 262, -2], [396, 460, 262, 2], [740, 480, 260, 3]],
    slip: [[288, 392, 168, 4], [986, 420, 168, -4], [1186, 176, 168, 4], [742, 470, 168, 3], [500, 330, 168, -4], [890, 470, 168, 4], [70, 440, 168, -4], [1190, 480, 168, 5]],
    punches: [742, 612, 256, 2], note: [972, 118, 270, -1.2], remember: [1010, 582, 322, 1.4], more: [46, 580, 322, -1.5] },
  { title: [40, 16, 430, 0], pl: [58, 124, 210, -1.5], seal: [594, 20], cal: [44, 178, 606, -0.5], wide: true, scene: [968, 24, 360, 0], sheets: [[730, 344, 300, 210, -2]],
    doodles: [[490, 30, 88, 8], [400, 120, 50, -8], [530, 116, 52, 6], [744, 40, 108, -6], [860, 112, 88, 8], [760, 190, 92, 6], [764, 376, 108, -6], [902, 420, 100, 8], [1090, 380, 104, 6], [1222, 430, 110, -7], [420, 620, 104, -5], [560, 640, 92, 7], [740, 620, 108, 6], [880, 640, 90, -8]],
    photo: [[738, 36, 214, -3], [1112, 316, 206, 3], [760, 306, 198, 3], [1130, 50, 196, -2.5], [936, 340, 180, -3], [936, 60, 180, 3]],
    ticket: [[714, 664, 295, -2], [362, 512, 295, 2], [1050, 484, 295, 2]], card: [[742, 494, 262, 2], [1070, 420, 262, -2], [396, 480, 262, 3]],
    slip: [[950, 408, 168, 4], [960, 296, 168, -4], [742, 320, 168, 4], [1186, 200, 168, 4], [880, 200, 168, -4], [500, 486, 168, 4], [1190, 470, 168, -4], [360, 480, 168, -5]],
    punches: [398, 618, 256, -2], note: [288, 116, 270, 1], remember: [46, 582, 322, -1.4], more: [1010, 584, 322, 1.5] },
  { title: [44, 16, 430, 0], pl: [62, 126, 210, -1.5], seal: [500, 24], cal: [1084, 326, 252, -1.6], scene: [96, 170, 468, 0], sheets: [[734, 30, 300, 224, -1.8], [1040, 40, 296, 250, 2]],
    doodles: [[590, 34, 80, 8], [566, 130, 60, -8], [1034, 300, 60, 8], [980, 66, 60, 8], [1066, 70, 116, 6], [1204, 160, 108, -7], [752, 330, 108, 6], [920, 372, 114, -6], [772, 470, 88, -8], [420, 630, 100, 6], [568, 560, 90, -7], [760, 640, 104, 5], [892, 620, 88, -7]],
    photo: [[756, 44, 218, -2.5], [1084, 52, 212, 3], [764, 316, 200, 3], [90, 210, 214, -3], [396, 226, 200, 3], [920, 300, 176, -3]],
    ticket: [[362, 494, 295, 2], [714, 664, 295, -2], [1040, 220, 295, 2]], card: [[742, 494, 262, -2], [396, 454, 262, 2], [80, 440, 262, 3]],
    slip: [[940, 236, 168, 4], [950, 420, 168, -4], [496, 180, 168, 4], [270, 420, 168, -4], [60, 430, 168, 4], [742, 250, 168, -4], [500, 330, 168, 4], [1190, 250, 168, 5]],
    punches: [398, 618, 256, -2], note: [288, 118, 270, 1], remember: [46, 582, 322, -1.4], more: [1010, 584, 322, 1.5] }
]
// Which colours a month wears: its own, until "other colours" is chosen.
export const colours = (settings: Record<string, string>, m: number) => { const n = Number(settings[`month.${m}.colours`] ?? m); return Number.isInteger(n) && themes[n] ? n : m }
