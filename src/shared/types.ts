export type Tool = 'hole' | 'stamp' | 'sticker'
export type Punch = { id: string; day: string; note: string; x: number; y: number; r: number; s: number }
export type CardFields = { title: string; counts: string; rhythm: string; reward: string; size: number; tool: Tool; shape: string; stock: string }
export type PunchCard = CardFields & { id: string; series: string; no: number; tilt: number; status: 'active' | 'resting'; filled: string | null; enjoyed: string | null; hasNext: boolean; punches: Punch[] }
export type Reward = { id: string; grp: string; text: string }
export type Word = { id: string; pl: string; en: string; box: number; due: string }
export const kinds = ['place', 'hike', 'mountain', 'book', 'game', 'electronics', 'code', 'date', 'home'] as const
export type Kind = (typeof kinds)[number]
export type Pile = 'someday' | 'now' | 'done'
export type Fix = 'tape' | 'clip' | 'none'
export type Photo = { id: string; entry: string; file: string; caption: string; x: number; y: number; r: number; w: number; fix: Fix; front: number }
export type Entry = { id: string; kind: Kind; title: string; status: Pile; day: string; rating: number | null; brave: number; review: string; next: string; details: Record<string, string>; tilt: number; photos: Photo[] }
export type EntryPatch = Partial<Pick<Entry, 'title' | 'status' | 'day' | 'rating' | 'brave' | 'review' | 'next' | 'details'>>
export type Goal = { id: string; kind: Kind | null; text: string; target: number | null; stamps: number }
export const seasons = ['spring', 'summer', 'autumn', 'winter'] as const, costs = ['free', 'cheap', 'treat'] as const, lengths = ['evening', 'half day', 'full day', 'weekend'] as const, spots = ['inside', 'outside', 'either'] as const, givers = ['', 'me', 'him', 'both'] as const
export type Season = (typeof seasons)[number]
// seasons: a comma list, or empty for all year. entry: the memory page this idea has become.
export type IdeaFields = { text: string; seasons: string; cost: (typeof costs)[number]; length: (typeof lengths)[number]; spot: (typeof spots)[number]; giver: (typeof givers)[number] }
export type Idea = IdeaFields & { id: string; list: 'jar' | 'bucket'; entry: string | null; tilt: number }
// One thing glued onto the vision board or a month page. An 'auto' bit is something the month collected by itself; it is only stored once it has been moved or taken off (look: 'hidden').
export const bitTypes = ['photo', 'text', 'quote', 'tape', 'sticker', 'scrap', 'auto'] as const
export type Bit = { id: string; board: string; type: (typeof bitTypes)[number]; x: number; y: number; w: number; h: number; r: number; z: number; file: string; text: string; look: string }
// 'open' lies in the jar, the other two are over.
export type Worry = { id: string; text: string; kind: 'act' | 'let'; step: string; state: 'open' | 'ok' | 'handled'; day: string; tilt: number }
export type Snapshot = { about: { owner: string; town: string }; bits: Bit[]; entries: Entry[]; goals: Goal[]; ideas: Idea[]; cards: PunchCard[]; rewards: Reward[]; words: Word[]; worries: Worry[]; settings: Record<string, string>; lastBackup: string | null }
export type Mark = Pick<Punch, 'x' | 'y' | 'r' | 's'>
export type Action =
  | { t: 'punch'; card: string; day: string; mark: Mark }
  | { t: 'unpunch'; punch: string }
  | { t: 'note'; punch: string; note: string }
  | { t: 'saveCard'; id: string | null; fields: CardFields }
  | { t: 'status'; card: string; status: 'active' | 'resting' }
  | { t: 'nextCard'; card: string; size: number }
  | { t: 'enjoy'; card: string; day: string }
  | { t: 'deleteCard'; card: string }
  | { t: 'addReward'; grp: string; text: string }
  | { t: 'deleteReward'; id: string }
  | { t: 'set'; key: string; value: string }
  | { t: 'addWords'; words: { pl: string; en: string }[] }
  | { t: 'editWord'; id: string; pl: string; en: string }
  | { t: 'deleteWord'; id: string }
  | { t: 'review'; id: string; knew: boolean; today: string }
  | { t: 'addEntry'; id: string; kind: Kind; status: Pile; day: string }
  | { t: 'editEntry'; id: string; patch: EntryPatch }
  | { t: 'deleteEntry'; id: string }
  | { t: 'addPhoto'; entry: string; file: string; x: number; y: number; r: number }
  | { t: 'editPhoto'; id: string; patch: Partial<Pick<Photo, 'caption' | 'x' | 'y' | 'r' | 'w' | 'fix'>> }
  | { t: 'frontPhoto'; id: string }
  | { t: 'deletePhoto'; id: string }
  | { t: 'saveGoal'; id: string | null; text: string; target: number | null }
  | { t: 'stampGoal'; id: string; by: 1 | -1 }
  | { t: 'deleteGoal'; id: string }
  | { t: 'saveIdea'; id: string | null; list: 'jar' | 'bucket'; fields: IdeaFields }
  | { t: 'deleteIdea'; id: string }
  | { t: 'moveIdea'; id: string; to: number }
  | { t: 'takeIdea'; id: string; entry: string; status: 'now' | 'done'; day: string }
  | { t: 'returnIdea'; id: string }
  | { t: 'addWorry'; id: string; text: string; kind: Worry['kind']; step: string; home: boolean; day: string }
  | { t: 'markWorry'; id: string; state: Worry['state']; day: string }
  | { t: 'deleteWorry'; id: string }
  | { t: 'bits'; board: string; put: Bit[]; drop: string[] }
// A picture copied into the journal's folder, waiting for its small version.
export type Staged = { file: string; bytes: Uint8Array } | { error: string }
export type FileResult = { ok: boolean; message: string }
export type Bridge = { load(): Promise<Snapshot>; act(a: Action): Promise<Snapshot>; exportAll(): Promise<FileResult | null>; restore(): Promise<FileResult | null>; saveBoard(): Promise<FileResult | null>; saveYear(): Promise<FileResult | null>; pickPictures(many: boolean): Promise<Staged[]>; stagePicture(name: string, bytes: Uint8Array): Promise<Staged>; smallVersion(file: string, bytes: Uint8Array | null): Promise<void> }
export const small = (file: string) => file.replace(/\.\w+$/, '-s.webp')
export const isoDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
