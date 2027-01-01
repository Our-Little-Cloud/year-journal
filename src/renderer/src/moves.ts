// The back and posture routine: what to do, how often, which muscles, and the two poses that are drawn.
// Angles: 0 points right, 90 down, -90 up. A limb is either two angles (with a length for each half),
// a fixed spot for the hand or foot, or a spot on the body ([along the back from hip 0 to neck 1, towards the front]).
export type Limb = { a: [number, number]; s?: [number, number] } | { to: [number, number]; bend: 1 | -1 } | { on: [number, number]; bend: 1 | -1 }
export type Pose = { hip: [number, number]; back: number; curve?: number; head: number; arm: Limb; arm2: Limb; leg: Limb; leg2: Limb; foot: number; foot2?: number }
export type Muscle = 'neckback' | 'uppertrap' | 'midback' | 'reardelt' | 'lats' | 'lowback' | 'glutes' | 'hams' | 'neckfront' | 'chest' | 'abs' | 'sides' | 'hipflexor' | 'thighs' | 'grip'
export type Joint = 'hip' | 'neck' | 'head' | 'hand' | 'hand2' | 'elbow' | 'knee' | 'ankle' | 'knee2'
export type Mark = [from: Joint, to: Joint, start: number, end: number, out: number, kind: 'work' | 'stretch']
export type Dose = { sets: number; n: number; hold?: number; sides?: boolean; unit?: 'breaths' | 'steps' }
export type Move = {
  id: string; name: string; seen?: string; front?: boolean; facing?: boolean; nudge?: [number, number]; view?: string; props?: ('door' | 'wall' | 'band' | 'roll' | 'stick' | 'bag' | 'pad' | 'nofloor')[]
  poses: [Pose, Pose]; follow: Joint[]; marks: Mark[]; say: [string, string]
  work: Muscle[]; stretch: Muscle[]; muscles: string; how: string[]; care: string; why: string; dose: [Dose, Dose, Dose]
}
type Legs = Pick<Pose, 'leg' | 'leg2' | 'foot'>
const lying: Legs = { leg: { to: [206, 195], bend: -1 }, leg2: { to: [212, 195], bend: -1 }, foot: 0 }
const stand: Legs = { leg: { to: [149, 196], bend: -1 }, leg2: { to: [155, 196], bend: -1 }, foot: 0 }

export const moves: Move[] = [
  { id: 'towel', name: 'Upper back over a towel', nudge: [-25, 0], props: ['roll'], say: ['rest on the towel', 'breathe out, lean back'],
    poses: [{ hip: [165, 186], back: 200, head: 206, arm: { a: [255, 128] }, arm2: { a: [262, 122] }, ...lying }, { hip: [165, 186], back: 191, curve: 7, head: 150, arm: { a: [232, 104] }, arm2: { a: [238, 100] }, ...lying }],
    follow: ['head'], marks: [['hip', 'neck', 0.55, 1, -7, 'stretch'], ['hip', 'neck', 0.62, 0.98, 8, 'stretch']], work: [], stretch: ['midback', 'chest'], muscles: 'loosens the stiff upper back, opens the chest',
    how: ['Roll up a towel. Lie with it across your back, just under the shoulder blades.', 'Hands hold your head. Knees bent, ribs down.', 'Breathe out and let the upper back sink over it. Then move the towel up a little and repeat.'],
    care: 'Only the upper back bends. Keep it away from your lower back and neck.', why: 'A stiff upper back pushes the head and shoulders forward. A little more movement here makes the strength work easier.',
    dose: [{ sets: 2, n: 4, hold: 4, unit: 'breaths' }, { sets: 2, n: 5, hold: 4, unit: 'breaths' }, { sets: 2, n: 5, hold: 4, unit: 'breaths' }] },
  { id: 'book', name: 'Open book', seen: 'seen from above', props: ['nofloor'], view: '30 8 250 196', say: ['lie on your side', 'open the top arm'],
    poses: [{ hip: [140, 138], back: -90, head: -88, arm: { a: [0, 0] }, arm2: { a: [4, 4] }, leg: { a: [4, 92] }, leg2: { a: [10, 96] }, foot: 20 }, { hip: [140, 138], back: -92, head: -94, arm: { a: [-182, -186] }, arm2: { a: [4, 4] }, leg: { a: [4, 92] }, leg2: { a: [10, 96] }, foot: 20 }],
    follow: ['hand'], marks: [['hip', 'neck', 0.55, 0.95, 5, 'stretch'], ['hip', 'neck', 0.45, 0.85, -7, 'stretch']], work: [], stretch: ['chest', 'midback'], muscles: 'turns the upper back, opens the chest',
    how: ['Lie on your side with knees bent and a pillow under your head. Arms straight in front.', 'Lift the top arm and open it to the other side. Your eyes follow the hand.', 'Breathe out, then close the book again.'],
    care: 'Knees stay together on the floor, so the turn comes from the upper back.', why: 'Turning is what the upper back does least at a desk. This moves it without bending the lower back.',
    dose: [{ sets: 1, n: 5, hold: 4, sides: true }, { sets: 1, n: 6, hold: 4, sides: true }, { sets: 1, n: 6, hold: 4, sides: true }] },
  { id: 'chin', name: 'Chin glide', nudge: [27, 0], props: ['wall'], view: '86 2 128 100', say: ['look straight ahead', 'glide straight back'],
    poses: [{ hip: [150, 104], back: -87, head: -56, arm: { a: [94, 84] }, arm2: { a: [90, 80] }, ...stand }, { hip: [150, 104], back: -90, head: -88, arm: { a: [94, 84] }, arm2: { a: [90, 80] }, ...stand }],
    follow: ['head'], marks: [['neck', 'head', 0.05, 0.6, 5, 'work'], ['neck', 'head', 0.1, 0.8, -6, 'stretch']], work: ['neckfront'], stretch: ['neckback'], muscles: 'small muscles deep in the front of the neck',
    how: ['Sit or stand tall with your back near a wall.', 'Slide your head straight back, like making a double chin.', 'Hold, keep breathing, and let go slowly.'],
    care: 'Glide back, never down. It is a small movement, and nothing should pinch.', why: 'These muscles hold the head over the shoulders. With a phone or laptop neck they get very little to do.',
    dose: [{ sets: 1, n: 6, hold: 3 }, { sets: 1, n: 8, hold: 5 }, { sets: 1, n: 10, hold: 5 }] },
  { id: 'birddog', name: 'Bird dog', view: '2 58 290 152', say: ['hands and knees', 'reach long, not high'],
    poses: [{ hip: [112, 146], back: -7, head: 4, arm: { to: [171, 197], bend: 1 }, arm2: { a: [88, 92] }, leg: { a: [90, 178] }, leg2: { a: [86, 178] }, foot: 178, foot2: 178 }, { hip: [112, 146], back: -7, head: 0, arm: { to: [171, 197], bend: 1 }, arm2: { a: [-12, -12] }, leg: { a: [179, 179] }, leg2: { a: [86, 178] }, foot: 110, foot2: 178 }],
    follow: ['hand2', 'ankle'], marks: [['hip', 'neck', 0.05, 0.9, -8, 'work'], ['hip', 'knee', -0.1, 0.25, 7, 'work']], work: ['lowback', 'midback', 'glutes'], stretch: [], muscles: 'the whole back and the bottom',
    how: ['Hands under shoulders, knees under hips, back flat like a table.', 'Reach one arm forward and the opposite leg back.', 'Hold, come back slowly, then change sides.'],
    care: 'If your lower back sags, lift only the leg and keep it lower.', why: 'It trains the back to stay steady while arms and legs move. That is what it must do under a backpack.',
    dose: [{ sets: 1, n: 5, hold: 3, sides: true }, { sets: 2, n: 5, hold: 5, sides: true }, { sets: 2, n: 5, hold: 7, sides: true }] },
  { id: 'bridge', name: 'Bridge', view: '50 92 200 116', say: ['feet flat, knees bent', 'push up with your bottom'],
    poses: [{ hip: [162, 187], back: 180, head: 183, arm: { a: [7, 3] }, arm2: { a: [5, 2] }, ...lying }, { hip: [157, 160], back: 155, head: 176, arm: { a: [10, 4] }, arm2: { a: [8, 3] }, ...lying }],
    follow: ['hip'], marks: [['hip', 'neck', -0.16, 0.2, -9, 'work'], ['hip', 'knee', 0.1, 0.8, 6, 'work'], ['hip', 'neck', -0.1, 0.12, 9, 'stretch']], work: ['glutes', 'hams'], stretch: ['hipflexor'], muscles: 'the bottom and the backs of the thighs',
    how: ['Lie on your back with your feet near your bottom.', 'Squeeze your bottom and lift until knees, hips and shoulders make one line.', 'Stay for a moment, then come down slowly.'],
    care: 'Stop at the straight line. Do not push the belly up higher.', why: 'A strong bottom takes work away from the lower back and helps the hips stand upright.',
    dose: [{ sets: 2, n: 8, hold: 2 }, { sets: 2, n: 10, hold: 2 }, { sets: 3, n: 10, hold: 2 }] },
  { id: 'row', name: 'Band row', props: ['door', 'band'], view: '70 0 230 206', say: ['arms long, band a bit tight', 'elbows back, chest open'],
    poses: [{ hip: [150, 106], back: -90, head: -86, arm: { a: [14, 2] }, arm2: { a: [10, 0] }, leg: { to: [144, 196], bend: -1 }, leg2: { to: [164, 196], bend: -1 }, foot: 0 }, { hip: [150, 106], back: -91, head: -88, arm: { a: [138, 2] }, arm2: { a: [134, 0] }, leg: { to: [144, 196], bend: -1 }, leg2: { to: [164, 196], bend: -1 }, foot: 0 }],
    follow: ['elbow'], marks: [['hip', 'neck', 0.5, 0.98, -8, 'work']], work: ['midback', 'lats', 'reardelt'], stretch: [], muscles: 'between the shoulder blades, sides of the back',
    how: ['Knot the band, put the knot behind a door and close it. Use a door that opens away from you, so pulling keeps it shut.', 'Pull your elbows back past your ribs. The shoulder blades slide together.', 'Let the band go forward slowly.'],
    care: 'Look for small tears in the band first, and pull on it gently to test the door.', why: 'These muscles pull rounded shoulders back. Strengthening them changes posture more than stretching does.',
    dose: [{ sets: 2, n: 8 }, { sets: 2, n: 12 }, { sets: 3, n: 12 }] },
  { id: 'apart', name: 'Band pull-apart', seen: 'seen from the front', front: true, props: ['band'], view: '52 0 196 126', say: ['arms out in front', 'pull the band apart'],
    poses: [{ hip: [150, 108], back: -90, head: -90, arm: { a: [150, 180], s: [0.35, 0.12] }, arm2: { a: [30, 0], s: [0.35, 0.12] }, leg: { a: [95, 90] }, leg2: { a: [85, 90] }, foot: 120 }, { hip: [150, 108], back: -90, head: -90, arm: { a: [176, 180] }, arm2: { a: [4, 0] }, leg: { a: [95, 90] }, leg2: { a: [85, 90] }, foot: 120 }],
    follow: ['hand', 'hand2'], marks: [], work: ['reardelt', 'midback'], stretch: ['chest'], muscles: 'backs of the shoulders and the upper back',
    how: ['Stand tall. Hold the band in front of your chest, hands as wide as your shoulders.', 'Pull your hands apart until the band almost touches your chest.', 'Come back slowly. Hold the band wider if it is too hard.'],
    care: 'Shoulders stay low, away from your ears. Ribs stay down.', why: 'It makes the upper back last longer, so standing tall stops feeling like hard work.',
    dose: [{ sets: 1, n: 10 }, { sets: 2, n: 10 }, { sets: 2, n: 12 }] },
  { id: 'hipstretch', name: 'Kneeling hip stretch', props: ['pad'], view: '50 26 200 182', say: ['one knee on a pillow', 'tuck the tail, shift forward'],
    poses: [{ hip: [140, 142], back: -88, head: -88, arm: { on: [0.1, 12], bend: 1 }, arm2: { on: [0.1, 14], bend: 1 }, leg: { a: [92, 178] }, leg2: { to: [188, 195], bend: -1 }, foot: 178, foot2: 0 }, { hip: [155, 145], back: -91, head: -90, arm: { on: [0.1, 12], bend: 1 }, arm2: { on: [0.1, 14], bend: 1 }, leg: { a: [110, 178] }, leg2: { to: [188, 195], bend: -1 }, foot: 178, foot2: 0 }],
    follow: ['hip'], marks: [['hip', 'knee', -0.25, 0.7, -7, 'stretch'], ['hip', 'neck', -0.15, 0.1, -9, 'work']], work: ['glutes'], stretch: ['hipflexor', 'thighs'], muscles: 'front of the hip and the top of the thigh',
    how: ['Kneel on one knee, with something soft under it.', 'Squeeze your bottom and tuck your tail under. This comes first.', 'Now shift forward a little until the front of the hip pulls gently. Breathe.'],
    care: 'Do not lean back. If the lower back arches, you have gone too far.', why: 'After a lot of sitting the front of the hips gets tight and can tip the pelvis forward, which deepens the curve.',
    dose: [{ sets: 1, n: 1, hold: 30, sides: true }, { sets: 2, n: 1, hold: 30, sides: true }, { sets: 2, n: 1, hold: 30, sides: true }] },
  { id: 'deadbug', name: 'Dead bug', view: '40 88 205 120', say: ['arms and knees up', 'lower one arm, one heel'],
    poses: [{ hip: [162, 187], back: 180, head: 183, arm: { a: [-90, -90] }, arm2: { a: [-88, -88] }, leg: { a: [-90, 0] }, leg2: { a: [-86, 2] }, foot: -70, foot2: -70 }, { hip: [162, 187], back: 180, head: 183, arm: { a: [-90, -90] }, arm2: { a: [-164, -166] }, leg: { a: [-48, 82] }, leg2: { a: [-86, 2] }, foot: 0, foot2: -70 }],
    follow: ['hand2', 'ankle'], marks: [['hip', 'neck', 0.05, 0.62, 8, 'work']], work: ['abs', 'sides'], stretch: [], muscles: 'the deep belly muscles',
    how: ['Lie on your back. Arms to the ceiling, knees over hips.', 'Breathe out. Slowly lower one arm behind you and tap the opposite heel on the floor.', 'Come back and change sides.'],
    care: 'The lower back stays still and close to the floor. Smaller is fine.', why: 'The front of the body learns to hold the pelvis and lower back steady, without any sit-ups.',
    dose: [{ sets: 1, n: 5, sides: true }, { sets: 2, n: 5, sides: true }, { sets: 2, n: 7, sides: true }] },
  { id: 'side', name: 'Side plank on knees', facing: true, view: '44 98 190 110', seen: 'seen from the front', say: ['elbow under shoulder', 'lift the hips, one line'],
    poses: [{ hip: [146, 187], back: 206, head: 222, arm: { on: [0.08, 8], bend: 1 }, arm2: { a: [92, 60], s: [1.06, 0.3] }, leg: { a: [6, 10], s: [1, 0.3] }, leg2: { a: [3, 8], s: [1, 0.3] }, foot: 30 }, { hip: [148, 172], back: 191, head: 197, arm: { on: [0.08, 8], bend: 1 }, arm2: { a: [92, 60], s: [1.1, 0.3] }, leg: { a: [23, 10], s: [1, 0.3] }, leg2: { a: [20, 8], s: [1, 0.3] }, foot: 30 }],
    follow: ['hip'], marks: [['hip', 'neck', 0.02, 0.6, -8, 'work']], work: ['sides', 'glutes'], stretch: [], muscles: 'the sides of the waist and the outer hip',
    how: ['Lie on your side on your forearm, knees bent behind you.', 'Lift your hips until shoulders, hips and knees make one line.', 'Keep breathing. Then do the other side.'],
    care: 'If the shoulder feels it more than the waist, push the floor away.', why: 'It works the sides of the trunk hard with little load on the spine. Useful for any bag that hangs on one side.',
    dose: [{ sets: 1, n: 3, hold: 6, sides: true }, { sets: 1, n: 4, hold: 10, sides: true }, { sets: 1, n: 5, hold: 10, sides: true }] },
  { id: 'wlift', name: 'Small lift, face down', props: ['pad'], view: '8 112 250 96', say: ['forehead on the floor', 'float chest and hands'],
    poses: [{ hip: [126, 187], back: 1, head: 8, arm: { a: [10, 2], s: [0.55, 0.9] }, arm2: { a: [6, 0], s: [0.55, 0.9] }, leg: { a: [178, 178] }, leg2: { a: [176, 178] }, foot: 170 }, { hip: [126, 187], back: -10, curve: 3, head: -6, arm: { a: [-14, -20], s: [0.55, 0.9] }, arm2: { a: [-18, -22], s: [0.55, 0.9] }, leg: { a: [178, 178] }, leg2: { a: [176, 178] }, foot: 170 }],
    follow: ['hand'], marks: [['hip', 'neck', 0.3, 1, -8, 'work']], work: ['midback', 'uppertrap', 'reardelt'], stretch: [], muscles: 'the muscles that hold the upper back upright',
    how: ['Lie face down with a folded towel under your belly. Elbows bent, hands beside your head.', 'Pull the shoulder blades down and together.', 'Float your chest and hands just off the floor. Look at the floor, not ahead.'],
    care: 'A few centimetres is enough. If the lower back pinches, lift only the hands.', why: 'This is the muscle that gets tired when you stand tall. Small lifts teach it to last longer.',
    dose: [{ sets: 1, n: 6, hold: 2 }, { sets: 2, n: 6, hold: 3 }, { sets: 2, n: 8, hold: 3 }] },
  { id: 'angel', name: 'Wall angel', seen: 'seen from the front', front: true, props: ['wall'], view: '62 -24 176 150', say: ['back and arms on the wall', 'slide up, slide down'],
    poses: [{ hip: [150, 108], back: -90, head: -90, arm: { a: [150, 266] }, arm2: { a: [30, -86] }, leg: { a: [95, 90] }, leg2: { a: [85, 90] }, foot: 120 }, { hip: [150, 108], back: -90, head: -90, arm: { a: [222, 262] }, arm2: { a: [-42, -82] }, leg: { a: [95, 90] }, leg2: { a: [85, 90] }, foot: 120 }],
    follow: ['hand', 'hand2'], marks: [], work: ['midback', 'uppertrap'], stretch: ['chest'], muscles: 'around the shoulder blades, opens the chest',
    how: ['Stand with your back to the wall, feet a small step away, knees soft.', 'Elbows out, backs of the hands towards the wall.', 'Slide your arms up as far as is easy, then pull the elbows down again.'],
    care: 'The hands do not have to touch the wall. Keep the ribs down instead.', why: 'The shoulder blades learn to move well while the chest stays open, the opposite of sitting at a laptop.',
    dose: [{ sets: 1, n: 6 }, { sets: 1, n: 8 }, { sets: 2, n: 8 }] },
  { id: 'hinge', name: 'Hip hinge', props: ['stick'], view: '58 -4 216 210', say: ['a stick along your back', 'push your hips back'],
    poses: [{ hip: [150, 106], back: -90, head: -90, arm: { on: [0.14, -12], bend: 1 }, arm2: { on: [1.14, -14], bend: -1 }, leg: { to: [150, 196], bend: -1 }, leg2: { to: [156, 196], bend: -1 }, foot: 0 }, { hip: [122, 113], back: -44, head: -44, arm: { on: [0.14, -12], bend: 1 }, arm2: { on: [1.14, -14], bend: -1 }, leg: { to: [150, 196], bend: -1 }, leg2: { to: [156, 196], bend: -1 }, foot: 0 }],
    follow: ['hip'], marks: [['hip', 'neck', -0.14, 0.2, -9, 'work'], ['hip', 'knee', 0.1, 0.9, 6, 'stretch'], ['hip', 'neck', 0.3, 0.9, -8, 'work']], work: ['glutes', 'lowback'], stretch: ['hams'], muscles: 'bottom and back work, thighs stretch',
    how: ['Hold a broom along your back. It touches your head, upper back and tailbone.', 'Soft knees. Push your hips back, as if closing a drawer behind you.', 'Stop before the broom leaves one of the three spots. Stand up again.'],
    care: 'Only go as low as feels easy. Stop well before any pull or sharp feeling in the back.', why: 'This is how to pick up a heavy bag with the hips and not with a round lower back.',
    dose: [{ sets: 1, n: 6 }, { sets: 2, n: 8 }, { sets: 2, n: 10 }] },
  { id: 'carry', name: 'One-sided carry', seen: 'seen from the front', front: true, props: ['bag'], view: '60 -4 180 210', say: ['bag in one hand, stand tall', 'march slowly, stay level'],
    poses: [{ hip: [150, 106], back: -90, head: -90, arm: { a: [104, 92] }, arm2: { a: [72, 86] }, leg: { a: [94, 90] }, leg2: { a: [86, 90] }, foot: 120, foot2: 60 }, { hip: [150, 106], back: -90, head: -90, arm: { a: [104, 92] }, arm2: { a: [72, 86] }, leg: { a: [100, 92], s: [0.35, 0.9] }, leg2: { a: [86, 90] }, foot: 120, foot2: 60 }],
    follow: ['knee'], marks: [['hip', 'neck', 0.1, 0.55, -11, 'work']], work: ['sides', 'uppertrap', 'grip'], stretch: [], muscles: 'sides of the trunk, shoulders and grip',
    how: ['Put both weights in one bag and hold it in one hand.', 'Stand tall, shoulders level, as if nothing were in your hand.', 'March on the spot or walk slowly. Then change hands.'],
    care: 'If you start to lean, take one weight out.', why: 'The best practice for carrying is carrying, with a small weight that grows slowly.',
    dose: [{ sets: 1, n: 20, sides: true, unit: 'steps' }, { sets: 2, n: 20, sides: true, unit: 'steps' }, { sets: 2, n: 30, sides: true, unit: 'steps' }] }
]
const pick = (...ids: string[]) => ids.map((id) => moves.find((m) => m.id === id)!)
export const days = { A: pick('towel', 'book', 'chin', 'birddog', 'bridge', 'row', 'apart'), B: pick('book', 'hipstretch', 'deadbug', 'side', 'wlift', 'angel', 'hinge', 'carry') }
export const sayDose = (d: Dose) => {
  const each = d.sides ? ' on each side' : '', hold = d.hold && d.unit !== 'breaths' ? `, hold ${d.hold} seconds` : ''
  if (d.n === 1) return `${d.hold} seconds${each}${d.sets > 1 ? ', twice' : ''}`
  return `${d.n} ${d.unit === 'breaths' ? 'slow breaths' : d.unit === 'steps' ? 'steps' : 'times'}${each}${hold}${d.unit === 'breaths' ? ', in two spots' : d.sets > 1 ? `, ${d.sets} rounds` : ''}`
}
// Roughly, with a short rest between rounds and time to change position.
const seconds = (d: Dose) => d.sets * (d.sides ? 2 : 1) * d.n * (d.unit === 'steps' ? 1 : d.hold ? d.hold + 2 : 4) + (d.sets - 1) * 25 + 30
export const minutes = (list: Move[], step: number) => Math.round(list.reduce((s, m) => s + seconds(m.dose[step]), 0) / 60)
