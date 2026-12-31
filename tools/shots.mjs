// Opens the built app, checks it and photographs it. Usage: node tools/shots.mjs <outDir> [path to an installed exe]
// Independent copies run side by side, each with its own throwaway data folder.
import { _electron as electron } from 'playwright-core'
import fs from 'node:fs'
import path from 'node:path'
import electronPath from 'electron'
const dir = path.resolve(process.argv[2] ?? 'out/shots'), exe = process.argv[3]
fs.mkdirSync(dir, { recursive: true })
const running = [], bad = [], check = (ok, what) => { console.log(ok ? 'ok  ' : 'FAIL', what); if (!ok) bad.push(what) }
async function open(name, w = 1600, h = 900) {
  const ud = `${dir}/profile-${name}`, app = await electron.launch(exe ? { executablePath: exe, args: [`--user-data-dir=${ud}`] } : { executablePath: electronPath, args: ['.', `--user-data-dir=${ud}`] })
  running.push({ name: name === 'clean' ? 'crash' : name, app })
  const page = await app.firstWindow(); page.setDefaultTimeout(8000)
  page.on('pageerror', (e) => check(false, `${name} page error: ` + e.message)); page.on('console', (m) => m.type() === 'error' && check(false, `${name} console: ` + m.text()))
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false })
  await page.waitForSelector('.stage'); await page.evaluate(() => document.fonts.ready)
  return { app, page, data: `${ud}/data`, wait: (ms) => page.waitForTimeout(ms), shot: async (n) => { const r = await cdp.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(`${dir}/${n}.png`, Buffer.from(r.data, 'base64')) },
    label: (t) => page.locator(`[role=group][aria-label^="${t} card"]`).first().getAttribute('aria-label') }
}
const only = process.env.ONLY?.split(',') // ONLY=ustwo,many runs just those while working on them
const test = async (name, f) => {if (only && !only.includes(name)) return;  fs.rmSync(`${dir}/profile-${name}`, { recursive: true, force: true }); try { await f(name) } catch (e) { check(false, `${name}: ${e.message.slice(0, 500)}`) } finally { for (const a of running) if (a.name === name) await a.app.close().catch(() => {}) } }
const closed = (app) => new Promise((ok) => app.process().once('exit', ok))
async function pictures() {
  const sharp = (await import('sharp')).default, d = dir + '/pictures'; fs.mkdirSync(d, { recursive: true })
  const scene = (w, h, a, b, c) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><path d="M0 ${h * 0.7}L${w * 0.3} ${h * 0.35}L${w * 0.5} ${h * 0.6}L${w * 0.72} ${h * 0.3}L${w} ${h * 0.68}V${h}H0Z" fill="${c}"/><path d="M0 ${h * 0.82}Q${w * 0.5} ${h * 0.7} ${w} ${h * 0.84}V${h}H0Z" fill="#26332d"/></svg>`))
  const p = (n) => path.join(d, n)
  await Promise.all([scene(2400, 1600, '#5b6c86', '#e0a878', '#4d5668').jpeg().toFile(p('sky.jpg')), scene(3000, 2250, '#8a5a44', '#f0c98a', '#6a4632').withMetadata({ orientation: 6 }).jpeg().toFile(p('phone.jpg')), scene(1200, 900, '#33475c', '#9fb7b0', '#48604f').png().toFile(p('zdjęcie z łąki.png')), scene(1000, 1000, '#2b2440', '#b5603f', '#3a2a3a').webp().toFile(p('night.webp'))])
  fs.writeFileSync(p('IMG_1.heic'), Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from('ftypheic0000mif1heic')])); fs.writeFileSync(p('broken.jpg'), Buffer.concat([Buffer.from([255, 216, 255, 224]), Buffer.alloc(300, 7)]))
  return { sky: p('sky.jpg'), phone: p('phone.jpg'), png: p('zdjęcie z łąki.png'), webp: p('night.webp'), heic: p('IMG_1.heic'), broken: p('broken.jpg') }
}
const spot = (n) => `[aria-label^="Punch spot ${n}"], [aria-label^="Stamp spot ${n}"], [aria-label^="Stick spot ${n}"]`

await Promise.all([
  test('cards', async (n) => {
    const { app, page, wait, shot, label } = await open(n)
    await page.click('.cover'); await wait(800); await shot('home-empty')
    for (let i = 1; i <= 3; i++) { await page.locator(`[aria-label="Punch spot ${i} of 5 on the Polish card"]`).click(); await wait(550) }
    await page.click('[aria-label="Take out the Polish card"]'); await page.getByText('turn it over').click()
    await page.locator('.back input[type=date]').fill(await page.evaluate(() => { const d = new Date(); d.setDate(d.getDate() - 2); return d.toLocaleDateString('sv') })); await page.getByText('punch it in').click(); await wait(300)
    await page.locator('.back li .write').first().fill('zamówiłam pączka po polsku'); await shot('card-back')
    check((await page.locator('.back li').count()) === 4, 'a punch for an earlier day')
    await page.getByText('turn it over').click(); await page.locator('.held .spot').click(); await wait(1500); await shot('card-full')
    await page.getByText('a bit bigger, 8').click(); await wait(500); check((await page.locator('.held [role=group]').getAttribute('aria-label')).includes('0 of 8'), 'next card is bigger')
    await page.getByText('change it').click(); await wait(200); await shot('card-form')
    await page.locator('.pick[aria-label=book]').click(); await page.getByRole('button', { name: 'sticker', exact: true }).click(); await page.getByText('keep it', { exact: true }).click(); await wait(200)
    await page.locator('.held .spot').click(); await wait(500); await shot('card-sticker'); await page.keyboard.press('Escape')
    await page.locator('.tab').nth(0).click(); await wait(500); await shot('cards-page')
    await page.getByText('wake it up').click(); await wait(200); await page.getByText('wake it up').click(); await wait(200); check(await page.getByText('One more is fine').isVisible(), 'gentle question before a fourth card'); await shot('gentle')
    await page.getByText('wake it anyway').click(); await wait(300); await shot('cards-page-4'); await page.click('.ribbon'); await wait(500); await shot('home-4')
    check(/0 of|1 of/.test(await label('Polish')), 'ribbon goes home'); await app.close()
  }),
  test('polish', async (n) => {
    const { app, page, wait, shot } = await open(n, 1366, 700)
    await page.keyboard.press('Enter'); await wait(800); await page.locator('.tab').nth(1).focus(); await page.keyboard.press('Enter'); await wait(500); await shot('polish-empty')
    await page.getByText('put these in my word box').click(); await wait(200); check((await page.locator('.words li').count()) === 5, 'a lesson goes into the word box'); await shot('polish-added')
    await page.getByLabel('In Polish').fill('zolw'); await page.getByLabel('In Polish').evaluate((e) => e.setSelectionRange(3, 3)); await page.locator('.letters button', { hasText: 'ł' }).click()
    check((await page.getByLabel('In Polish').inputValue()) === 'zolłw', 'letter buttons type at the cursor')
    await page.getByLabel('In Polish').fill('Chciałabym spróbować tego ciasta'); await page.getByLabel('In English').fill('I would like to try this cake'); await page.keyboard.press('Enter'); await wait(200)
    check((await page.locator('.words li').count()) === 6, 'my own sentence is added'); await shot('polish-words')
    await page.getByText('PRACTISE').click(); await wait(300)
    for (let i = 0; i < 5; i++) { await page.getByText('turn it over').click(); if (i === 1) await shot('polish-quiz'); await page.getByText(i % 2 ? 'not yet' : 'I knew it').click() }
    await wait(200); await shot('polish-done'); await page.getByText('take out my Polish card').click(); await wait(300); check(await page.locator('.held .spot').isVisible(), 'practice leads to the Polish card')
    await page.keyboard.press('Escape'); for (let i = 0; i < 4; i++) { await page.getByText('next', { exact: true }).click(); await wait(60) } await page.locator('.items .ear').first().click(); await wait(400); await shot('polish-lesson5')
    let over = []; await page.click('.pageslip > .x').catch(() => {})
    for (let i = 4; i < 20; i++) { over.push(...await page.evaluate(() => [...document.querySelectorAll('.items li')].filter((l) => l.scrollWidth > l.clientWidth + 2).map((l) => l.innerText))); if (i < 19) { await page.getByText('next', { exact: true }).click(); await wait(50) } }
    check(over.length === 0, 'every lesson line fits ' + over.join(' / ')); await app.close()
  }),
  test('crash', async (n) => {
    let j = await open(n); await j.page.click('.cover'); await j.wait(700)
    await j.page.locator('[aria-label="Punch spot 1 of 5 on the Polish card"]').click(); await j.wait(350); await j.page.locator('.strip .write').fill('kupić zeszyt ąęł')
    await j.wait(60); const pid = await j.app.evaluate(() => process.pid), gone = closed(j.app); process.kill(pid, 'SIGKILL'); await gone; await new Promise((r) => setTimeout(r, 300))
    let alive = true; try { process.kill(pid, 0) } catch { alive = false } check(!alive, 'the app was really killed')
    j = await open(n); check((await j.label('Polish')).includes('1 of 5'), 'punch survives a forced crash'); check((await j.page.locator('.strip .write').inputValue()) === 'kupić zeszyt ąęł', 'text survives a forced crash')
    check(await j.page.locator('.cover').count() === 0, 'the cover shows only the first time')
    // export, then restore on a clean install
    const zip = `${dir}/export.zip`; fs.rmSync(zip, { force: true }); fs.writeFileSync(`${j.data}/photos/test-photo.jpg`, 'photo bytes')
    await j.app.evaluate(({ dialog }, p) => { dialog.showSaveDialog = async () => ({ canceled: false, filePath: p }) }, zip)
    await j.page.click('.toolstag'); await j.page.getByText('Export everything').click(); await j.page.getByText('EXPORTED').waitFor(); await j.shot('settings'); await j.app.close()
    fs.rmSync(`${dir}/profile-clean`, { recursive: true, force: true }); j = await open('clean'); await j.page.click('.cover'); await j.wait(700)
    const pick = (p) => j.app.evaluate(({ dialog }, f) => { dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [f] }); dialog.showMessageBox = async () => ({ response: 0 }) }, p)
    fs.writeFileSync(`${dir}/wrong.zip`, 'not a zip'); await pick(`${dir}/wrong.zip`); await j.page.click('.toolstag'); await j.page.getByText('Restore from backup').click(); await j.page.getByText('THAT DID NOT WORK').waitFor(); check((await j.label('Polish')).includes('0 of 5'), 'a wrong file changes nothing'); await j.page.click('.pageslip > .x')
    await pick(zip); await j.page.getByText('Restore from backup').click(); await j.page.getByText('RESTORED').waitFor(); check((await j.label('Polish')).includes('1 of 5'), 'restore on a clean install'); check(fs.readFileSync(`${j.data}/photos/test-photo.jpg`, 'utf8') === 'photo bytes', 'photos are restored')
    check(fs.readdirSync(`${j.data}/backups`).some((f) => f.startsWith('before-restore')), 'a safety copy is made before restoring'); await j.page.click('.pageslip > .x')
    await j.page.locator('[aria-label="Punch spot 2 of 5 on the Polish card"]').click(); await j.wait(400); await j.app.close(); j = await open('clean'); check((await j.label('Polish')).includes('2 of 5'), 'saving still works after a restore'); await j.app.close()
    check(!fs.readdirSync(j.data).some((f) => /old|restore-/.test(f)), 'no leftovers')
  }),
  test('entries', async (n) => {
    const pics = await pictures(), { app, page, wait, shot, data } = await open(n), choose = (...f) => app.evaluate(({ dialog }, p) => { dialog.showOpenDialog = async () => ({ canceled: false, filePaths: p }) }, f)
    const tab = async (t) => { await page.locator('.tab', { hasText: t }).click(); await wait(450) }, close = () => page.getByText('close the page').click(), field = (l) => page.locator('.about label', { hasText: l }).locator('.write')
    await page.click('.cover'); await wait(700); await choose(pics.sky); await page.getByLabel('Choose a picture').first().click(); await page.locator('.homephoto img').waitFor(); check(true, 'click a blank photo on the home page and choose one')
    await tab('Books'); await shot('books-empty'); await page.getByText('+ a book I’m reading').click(); await page.getByLabel('the title').fill('Księga jesiennych demonów'); await field('by').fill('Author Łąkowska'); await field('I’m on page').fill('54'); await close(); await wait(200)
    await choose(pics.phone); await page.locator('.front').click(); await page.locator('.front img').waitFor(); await wait(200)
    const box = await page.locator('.front img').evaluate((i) => [i.naturalWidth, i.naturalHeight]); check(box[0] === 750 && box[1] === 1000, 'a sideways phone photo is turned upright ' + box)
    await page.getByText('open the page').click(); await wait(300); await choose(pics.png, pics.webp, pics.heic, pics.broken); await page.getByText('add more pictures').click(); await page.getByText('NOT THIS ONE').waitFor(); check(await page.getByText('HEIC photo from a phone').isVisible(), 'HEIC gets a clear message'); await shot('heic'); await page.click('.pageslip > .x')
    check(await page.locator('.snap').count() === 3, 'several pictures at once, the broken one is left out')
    const s0 = page.locator('.snap').first(), a = await s0.boundingBox(); await page.mouse.move(a.x + 60, a.y + 60); await page.mouse.down(); await page.mouse.move(a.x + 160, a.y + 240, { steps: 5 }); await page.mouse.up(); await wait(200); const b = await s0.boundingBox(); check(Math.abs(b.x - a.x - 100) < 3 && Math.abs(b.y - a.y - 180) < 3, 'pictures can be moved')
    await page.getByText('use a clip').click(); await page.getByText('tilt right').click(); await s0.locator('input').fill('w tramwaju, żółte światło')
    await page.locator('.about .rate rect').nth(8).click(); await wait(200); check(await page.getByRole('slider').getAttribute('aria-valuetext') === '4.5 of 5', 'half stamps'); await page.locator('.bravebtn').click(); await page.locator('.review textarea').fill('A quiet, strange book. I read most of it on the tram.\nThe chapter by the river is the one I keep thinking about.'); await page.locator('.piles button').nth(2).click(); await wait(400); await shot('entry-book'); await close(); await wait(200); await shot('books')
    await tab('Games'); await page.getByText('+ a game I’m playing').click(); await page.getByLabel('the title').fill('A small space game'); await page.locator('.step .write').fill('go back to the ice comet'); await wait(100); await shot('entry-game'); await close(); await wait(150); check(await page.locator('.nowcard label .write').inputValue() === 'go back to the ice comet', 'the next small step shows on the list too'); await page.locator('.gamespace').first().click(); await page.getByLabel('the title').fill('Night train'); await choose(pics.webp); await page.locator('.emptyphoto').click(); await page.locator('.snap').waitFor(); await close(); await page.getByText('+ write one down').click(); await close(); await wait(200); check(!(await page.getByText('something without a name').count()), 'an empty page leaves nothing behind'); await shot('games')
    await tab('Projects'); await page.getByText('+ a project sheet').first().click(); await page.getByLabel('what I’m building').fill('Plant watering sensor'); await close(); await wait(200); await shot('projects')
    await tab('Passport'); await page.getByLabel('add a place').first().click(); await page.getByLabel('where', { exact: true }).fill('Łódź'); await field('country').fill('Łódzkie'); await wait(100); await shot('entry-place'); await close(); await page.getByLabel('add a hike').first().click(); await page.getByLabel('which trail').fill('Śnieżka'); await close(); await wait(250); await shot('passport')
    await page.getByText('the mountains', { exact: true }).click(); await wait(450); await choose(pics.sky, pics.phone); await page.locator('.emptyphoto').click(); await page.locator('.snap').nth(1).waitFor(); await page.getByText('we were there').click(); await page.locator('.plan .write').first().fill('Triglav lakes'); await wait(300); await shot('mountains')
    await page.getByText('brave and goals').click(); await wait(450); check(await page.locator('.braves button').count() === 1, 'the brave stamp is collected'); await page.getByText('+ another goal').click(); await wait(150); await page.getByText('stamp', { exact: true }).click(); await wait(200); await shot('goals')
    await page.click('.ribbon'); await wait(500); await shot('home-full'); check(fs.readdirSync(data + '/photos').length % 2 === 0, 'every picture has its small version'); await app.close()
  }),
  test('ustwo', async (n) => {
    const pics = await pictures(), { app, page, wait, shot } = await open(n), choose = (...f) => app.evaluate(({ dialog }, p) => { dialog.showOpenDialog = async () => ({ canceled: false, filePaths: p }) }, f), close = () => page.getByText('close the page').click(), snap = () => page.evaluate(() => journal.load())
    await page.click('.cover'); await wait(700); await page.locator('.tab', { hasText: 'Us two' }).click(); await wait(450); await shot('us-empty')
    let wrong = 0; const season = ['winter', 'spring', 'summer', 'autumn'][Math.floor(((new Date().getMonth() + 1) % 12) / 3)]
    await page.click('.jar'); for (let i = 0; i < 25; i++) { const t = await page.locator('.unfolded .type').first().innerText(); if (!t.includes('any season') && !t.includes(season)) wrong++; await page.getByText('draw again').click() } check(!wrong, 'the jar only draws ideas for this season (' + season + ')')
    await wait(600); await shot('us-slip'); const text = await page.locator('.unfolded p').first().innerText(); await page.getByText('put it back').click(); check(!(await snap()).ideas.some((i) => i.list === 'jar' && i.entry), 'putting a slip back changes nothing')
    await page.locator('.choice', { hasText: 'cost' }).getByText('treat').click(); await page.locator('.choice', { hasText: 'how long' }).getByText('weekend').click(); await page.click('.jar'); check(await page.getByText('No slip in the jar fits').isVisible(), 'no fitting slip gets a calm note'); await page.click('.pageslip > .x')
    await page.locator('.choice', { hasText: 'how long' }).getByText('any').click(); await page.click('.jar'); check((await page.locator('.unfolded p').first().innerText()).startsWith('Pottery'), 'filters work'); await page.getByText('yes, let’s do it').click(); await wait(200)
    check(await page.locator('.planslip').isVisible(), 'a yes becomes a plan'); await shot('us-plan'); await page.getByText('back in the jar').click(); await wait(200); check(!(await snap()).entries.some((e) => e.kind === 'date'), 'a plan can go back in the jar')
    await page.click('.jar'); await page.getByText('yes, let’s do it').click(); await wait(200); await page.click('.ribbon'); await wait(450); await shot('home-plan'); await page.locator('.tab', { hasText: 'Us two' }).click(); await wait(450); await page.getByText('we did it', { exact: true }).click(); await wait(250); await choose(pics.sky); await page.locator('.emptyphoto').click(); await page.locator('.snap').waitFor(); await page.locator('.about .rate rect').nth(9).click(); await page.locator('.review textarea').fill('Two crooked mugs and one bowl.'); await wait(200); await shot('entry-date'); await close(); await wait(200)
    check(await page.locator('.ticketspace svg image').count() === 1, 'a done date fills one ticket'); await page.getByLabel('May: write').click(); await page.getByLabel('what we did').fill('Kayaks with a picnic'); await close(); await wait(200); check(await page.locator('.pencil').count() === 1, 'a plan for later is pencilled in'); await shot('us-tickets')
    await page.getByText('bucket list', { exact: true }).click(); await wait(450); let l = (await snap()).ideas.filter((i) => i.list === 'bucket'); const top = l[0].id; await page.getByLabel('Move down: ' + l[0].text).click(); await wait(200); l = (await snap()).ideas.filter((i) => i.list === 'bucket'); const fifth = l[4].id; check(l[1].id === top, 'reorder with the arrows')
    { const a = await page.locator('[data-at="4"]').boundingBox(), b = await page.locator('[data-at="0"]').boundingBox(); await page.mouse.move(a.x + 200, a.y + 20); await page.mouse.down(); await page.mouse.move(b.x + 210, b.y + 60, { steps: 4 }); await page.mouse.move(b.x + 205, b.y + 25, { steps: 2 }); await page.mouse.up(); await wait(250); check(!(await page.locator('.ideaform').count()), 'dragging does not open the slip') } l = (await snap()).ideas.filter((i) => i.list === 'bucket'); check(l[0].id === fifth, 'reorder by dragging')
    await page.getByText('+ another idea').click(); await page.getByLabel('The idea').fill('Nocny pociąg nad morze, świeże gofry i spacer'); await page.locator('.ideaform').getByText('summer').click(); await page.locator('.ideaform').getByText('his', { exact: true }).click(); await wait(100); await shot('us-form'); await page.getByText('keep it').click(); await wait(200)
    l = (await snap()).ideas.find((i) => i.text.startsWith('Nocny')); check(l?.giver === 'him' && l.seasons === 'summer', 'a new idea with its mark'); const third = (await snap()).ideas.filter((i) => i.list === 'bucket')[2].text; await page.getByLabel('We did it: ' + third).click(); await wait(250); check(await page.locator('.sheet .name').inputValue() === third, 'ticking off opens a memory page'); await close(); await wait(200); await shot('us-bucket')
    await page.getByLabel('Open the mountains page').click(); await wait(450); check(await page.locator('.luggage').isVisible(), 'Slovenia leads to the mountains page'); await page.locator('.tab', { hasText: 'Us two' }).click(); await wait(400); await page.getByText('every slip in the jar').click(); await wait(450); await shot('us-slips'); await app.close()
  }),
  test('vision', async (n) => {
    const pics = await pictures(), { app, page, wait, shot } = await open(n, 1366, 768), choose = (...f) => app.evaluate(({ dialog }, p) => { dialog.showOpenDialog = async () => ({ canceled: false, filePaths: p }) }, f), bits = () => page.evaluate(async () => (await journal.load()).bits), tool = (t) => page.locator('.boardtools').getByText(t, { exact: true }).click(), rest = async () => { await page.locator('.boardtools').getByText('done', { exact: true }).click(); await wait(60) }
    await page.click('.cover'); await wait(700); await page.locator('.tab', { hasText: 'Vision board' }).click(); await wait(450); await shot('vision-empty')
    const box = await page.locator('.cork').boundingBox(), drag = async (l, dx, dy) => { const b = await l.boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2; await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + dx / 2, y + dy / 2); await page.mouse.move(x + dx, y + dy); await page.mouse.up(); await wait(120) }, u = box.width / 2560
    await choose(pics.sky); await tool('+ photo'); await page.locator('.bit.photo').waitFor(); await drag(page.locator('.bit.photo'), -430 * u * 2, -120); let p = (await bits())[0]; check(p.x < 700, 'a picture can be dragged over the board ' + p.x)
    await drag(page.locator('.frame .size'), 60, 60); let q = (await bits())[0]; check(q.w > p.w * 1.15 && Math.abs(q.h / q.w - 1.2) < 0.01, 'resize keeps the shape'); await drag(page.locator('.frame .turn'), 60, 20); check(Math.abs((await bits())[0].r - q.r) > 5, 'rotate with the handle')
    await tool('caption'); await page.keyboard.type('góry, wrzesień'); await page.keyboard.press('Enter'); await wait(80); await rest()
    await tool('+ words'); await page.keyboard.type('Zażółć gęślą jaźń, learn to sleep in a mountain hut'); await page.keyboard.press('Escape'); await wait(100); await drag(page.locator('.bit.text'), 100, 210); await rest()
    await tool('+ quote'); await page.keyboard.type('Small steps still cross the pass'); await page.keyboard.press('Escape'); await drag(page.locator('.bit.quote'), 60, -170); await tool('other paper'); await rest()
    await tool('+ paper'); await page.getByLabel('graph paper').click(); await tool('to the back'); await drag(page.locator('.bit.scrap'), 330, -40); await rest(); await tool('+ tape'); await page.getByLabel('tape 2').click(); await drag(page.locator('.bit.tape'), 330, -170); await rest()
    for (const [s, x, y] of [['sun', 330, -90], ['mushroom', 300, 40], ['plane', -60, 100], ['camera', 380, 130]]) { await tool('+ sticker'); if (s === 'sun') await shot('vision-tray'); await page.getByLabel(s, { exact: true }).click(); await drag(page.locator('.bit.on'), x, y); await rest() }
    let n0 = (await bits()).length; check(n0 === 9, 'photo, words, quote, paper, tape and stickers ' + n0); await page.locator('.bit.sticker').first().click(); await tool('one more like it'); await wait(80); check((await bits()).length === n0 + 1, 'duplicate'); await tool('take it off'); await wait(80); check((await bits()).length === n0, 'take off')
    const same = (a, b) => JSON.stringify(a.map((x) => ({ ...x, z: 0 })).sort((x, y) => x.id < y.id ? -1 : 1)) === JSON.stringify(b.map((x) => ({ ...x, z: 0 })).sort((x, y) => x.id < y.id ? -1 : 1)), full = await bits(); for (let i = 0; i < 8; i++) await page.keyboard.press('Control+z'); await wait(250); check(!same(await bits(), full), 'undo goes back'); for (let i = 0; i < 8; i++) await page.keyboard.press('Control+y'); await wait(250); check(same(await bits(), full), 'redo brings everything back exactly')
    await page.locator('.bit.photo').focus(); const x0 = (await bits()).find((b) => b.type === 'photo').x; await page.keyboard.press('ArrowRight'); await wait(80); check((await bits()).find((b) => b.type === 'photo').x > x0, 'the keyboard moves things'); await rest(); await shot('vision')
    await page.mouse.move(box.x + 300, box.y + 200); await page.mouse.wheel(0, -500); await wait(100); { const cam = () => page.locator('.cork > div').getAttribute('style'), c = await cam(), before = JSON.stringify(await bits()); await page.mouse.down({ button: 'middle' }); await page.mouse.move(box.x + 420, box.y + 260, { steps: 3 }); await page.mouse.up({ button: 'middle' }); await wait(100); check(c !== await cam() && before === JSON.stringify(await bits()), 'zoom and pan without moving anything') } await shot('vision-close'); await tool('the whole board')
    await page.evaluate(async () => { const c = new OffscreenCanvas(300, 200), g = c.getContext('2d'); g.fillStyle = '#557'; g.fillRect(0, 0, 300, 200); const d = new DataTransfer(); d.items.add(new File([await c.convertToBlob()], 'x.png', { type: 'image/png' })); window.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d })) }); await wait(500); check((await bits()).filter((b) => b.type === 'photo').length === 2, 'paste a picture'); await page.keyboard.press('Delete'); await page.keyboard.press('Control+z'); await wait(100); await page.keyboard.press('Control+z'); await wait(150)
    const png = dir + '/board.png'; fs.rmSync(png, { force: true }); await app.evaluate(({ dialog }, f) => { dialog.showSaveDialog = async () => ({ canceled: false, filePath: f }) }, png); await tool('save the board as a picture'); await page.locator('.pageslip .title').waitFor({ timeout: 25000 }); const m = fs.existsSync(png) && await (await import('sharp')).default(png).metadata(); check(m && m.width === 2560 && m.height === 1440, 'the board is saved as a large picture ' + await page.locator('.pageslip').innerText())
    await page.reload(); await page.waitForSelector('.bit'); check(await page.locator('.bit').count() === 9, 'the board is still there after reopening'); await app.close()
  }),
  test('months', async (n) => {
    const pics = await pictures(), { app, page, wait, shot } = await open(n), choose = (...f) => app.evaluate(({ dialog }, p) => { dialog.showOpenDialog = async () => ({ canceled: false, filePaths: p }) }, f), load = () => page.evaluate(() => journal.load()), today = new Date(), m = today.getFullYear() < 2027 ? 0 : today.getMonth()
    await page.click('.cover'); await wait(700); await page.locator('.tab', { hasText: 'Months' }).click(); await wait(450); await shot('month-quiet'); check(!/\b0\b|nothing|no /i.test(await page.locator('.spread').innerText()), 'a quiet month says nothing about it')
    await choose(pics.webp); await page.locator('.bit', { hasText: 'click to choose' }).click(); await page.locator('.bit.photo').waitFor(); await wait(100); check(!(await page.getByText('click to choose').count()), 'one click fills the empty picture'); await page.keyboard.press('Control+z'); await wait(150)
    // a full month: real pages, made the way the app makes them
    const files = []; for (const f of [pics.sky, pics.phone, pics.png, pics.webp]) { const bytes = [...fs.readFileSync(f)]; files.push(await page.evaluate(async ([name, b]) => { const s = await journal.stagePicture(name, new Uint8Array(b)); await journal.smallVersion(s.file, new Uint8Array(b)); return s.file }, [path.basename(f), bytes])) }
    await page.evaluate(async ([files, day]) => {
      const add = async (kind, title, v = {}, pics = []) => { const id = crypto.randomUUID(); await journal.act({ t: 'addEntry', id, kind, status: 'done', day }); await journal.act({ t: 'editEntry', id, patch: { title, ...v } }); for (const f of pics) await journal.act({ t: 'addPhoto', entry: id, file: f, x: 0, y: 0, r: 2 }); return id }
      await add('hike', 'Śnieżka', { rating: 4.5, brave: 1, details: { where: 'Karpacz' } }, [files[0], files[2]]); await add('place', 'Łódź', { details: { where: 'Łódzkie' } }, [files[1]]); await add('book', 'Księga jesiennych demonów', { rating: 4 }); await add('game', 'A small space game', { rating: 5 }); await add('date', 'Statue hunt: find 10 small statues neither of us has noticed before', { rating: 5 }, [files[3]])
      const mark = { x: 1, y: 1, r: 6, s: 1 }; for (let i = 0; i < 5; i++) await journal.act({ t: 'punch', card: 'polish', day, mark }); for (let i = 0; i < 3; i++) await journal.act({ t: 'punch', card: 'exercise', day, mark }); 
    }, [files, m ? today.toLocaleDateString('sv') : '2026-12-31']); await page.reload(); await page.waitForSelector('.bit'); await wait(500)
    await page.getByLabel('if I feel like it').first().fill('Mgła na Śnieżce, i herbata z termosu.'); await wait(150); await shot('month-full')
    check(await page.locator('.bit.auto').count() === 14, 'the month collects what happened ' + await page.locator('.bit.auto').count()); const hike = page.locator('.bit[aria-label="Śnieżka"]'), a = await hike.boundingBox(); await page.mouse.move(a.x + 40, a.y + 40); await page.mouse.down(); await page.mouse.move(a.x + 120, a.y + 90, { steps: 3 }); await page.mouse.up(); await wait(150); check((await load()).bits.length === 1, 'a moved piece keeps its new place')
    await page.locator('.bit[aria-label="A small space game"]').click(); await page.getByText('take it off', { exact: true }).click(); await wait(150); check(!(await page.locator('.bit[aria-label="A small space game"]').count()) && (await load()).entries.some((e) => e.title === 'A small space game'), 'taking something off the page keeps its own page'); await page.getByText('lay it out again').click(); await wait(150); check(await page.locator('.bit[aria-label="A small space game"]').count() === 1, 'the suggested layout comes back')
    await page.locator('.bit[aria-label="A small space game"]').dblclick(); await wait(300); check(await page.locator('.sheet .name').inputValue() === 'A small space game', 'a double click opens the page'); await page.keyboard.press('Escape'); await wait(150)
    let slow = 0; for (const l of ['June', 'October', 'May']) { const t = Date.now(); await page.locator('.monthnav').getByLabel(l).click(); await page.waitForSelector('.monthnav [aria-current][aria-label="' + l + '"]'); slow = Math.max(slow, Date.now() - t); await wait(350); if (l !== 'June') await shot('month-' + l) } check(slow < 400, 'months turn quickly ' + slow)
    const pdf = dir + '/year.pdf'; fs.rmSync(pdf, { force: true }); await app.evaluate(({ dialog }, f) => { dialog.showSaveDialog = async () => ({ canceled: false, filePath: f }) }, pdf); const t0 = Date.now(); await page.getByText('save all twelve as a PDF').click(); await page.locator('.pageslip .title').waitFor({ timeout: 60000 }); const b = fs.existsSync(pdf) ? fs.readFileSync(pdf) : Buffer.alloc(0); check(b.toString('latin1').split('/Type/Page/').length === 13, 'the year is saved as a PDF with twelve pages, ' + (b.length / 1e6).toFixed(1) + ' MB in ' + (Date.now() - t0) + ' ms ' + await page.locator('.pageslip').innerText()); await app.close()
  }),
  test('many', async (n) => {
    // 220 photos over 44 pages
    const { app, page, wait, shot, data } = await open(n), sharp = (await import('sharp')).default, small = await sharp({ create: { width: 900, height: 700, channels: 3, background: '#7a8f86' } }).webp().toBuffer(), names = []
    for (let i = 0; i < 220; i++) { const id = crypto.randomUUID(); names.push(id); fs.writeFileSync(`${data}/photos/${id}.webp`, small); fs.writeFileSync(`${data}/photos/${id}-s.webp`, small) }
    await page.evaluate(async (names) => { const kinds = ['book', 'game', 'code', 'place']; for (let i = 0; i < 44; i++) { const id = crypto.randomUUID(); await journal.act({ t: 'addEntry', id, kind: kinds[i % 4], status: i % 8 < 4 ? 'done' : 'now', day: '2027-01-0' + (1 + (i % 9)) }); await journal.act({ t: 'editEntry', id, patch: { title: i % 4 ? 'Entry ' + i : 'A rather long title about the river ' + i } }); for (let k = 0; k < 5; k++) await journal.act({ t: 'addPhoto', entry: id, file: names[i * 5 + k] + '.webp', x: k * 60, y: k * 60, r: 3 }) } await journal.act({ t: 'set', key: 'opened', value: '1' }) }, names)
    await page.reload(); await page.waitForSelector('.page'); const times = []
    for (const t of ['Books', 'Games', 'Projects', 'Passport']) { const t0 = Date.now(); await page.locator('.tab', { hasText: t }).click(); await page.waitForSelector('.tab[aria-current]:has-text("' + t + '")'); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); times.push(Date.now() - t0); await wait(350); if (t === 'Books') await shot('books-many') }
    const t1 = Date.now(); await page.evaluate(() => journal.act({ t: 'set', key: 'next', value: 'x' })); times.push(Date.now() - t1); console.log('     220 photos: pages in', times.slice(0, 4).join(', '), 'ms; one save', times[4], 'ms'); check(Math.max(...times) < 700, 'still quick with 220 photos'); await app.close()
  }),
  test('backups', async (n) => {
    const b = `${dir}/profile-${n}/data/backups`; fs.mkdirSync(b, { recursive: true }); for (let i = 10; i < 25; i++) fs.writeFileSync(`${b}/journal-2020-01-${i}.zip`, 'x')
    const { app, page, wait, shot } = await open(n, 2560, 1400); await wait(500); const l = fs.readdirSync(b).filter((f) => f.startsWith('journal-')).sort()
    check(l.length === 10 && !l.at(-1).includes('2020'), 'daily backup is made and ten are kept'); await shot('cover'); await page.click('.cover'); await wait(800); await shot('home-large'); check(await page.evaluate(() => Math.abs(document.querySelector('.stage').getBoundingClientRect().height - innerHeight) < 2), 'the journal fills a large window'); await app.close()
  })
])
console.log(bad.length ? bad.length + ' problems' : 'all good'); process.exit(bad.length ? 1 : 0)
