declare module '#starter' {
  type Cards = [id: string, title: string, counts: string, reward: string, tool: 'hole' | 'stamp' | 'sticker', shape: string, stock: string, status: string][]
  const starter: { town: string; cards: Cards; jar: string[][]; bucket: string[][] }
  export default starter
}
