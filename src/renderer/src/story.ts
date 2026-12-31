// "Ulica Lipowa": a small story in Polish, one real-life situation per chapter.
// The most important part is `asks`: what people really say to you, in several versions. *stars* mark the word to listen for.
export type Pair = [pl: string, en: string]
export type Scene = { set: string; lines: [who: string, pl: string, en: string][] }
export type Ask = { gist: string; says: Pair[]; listen: string; answers: Pair[] }
export type Frame = { pl: (string | Pair[])[]; en: string } // en: {0} is the first choice, {1} the second
export type Chapter = { title: string; en: string; doodle: string; scenes: Scene[]; asks: Ask[]; frames: Frame[]; tip: string }

export const story: Chapter[] = [
  { title: 'Mała kawa', en: 'A small coffee', doodle: 'coffee',
    scenes: [
      { set: 'Nina has lived on Lipowa Street for three days. She has practised one sentence in the mirror.', lines: [
        ['Kuba', 'Dzień dobry! Co dla pani?', 'Hello! What can I get you?'], ['Nina', 'Dzień dobry. Poproszę cappuccino.', 'Hello. A cappuccino, please.'], ['Kuba', 'Małe, średnie czy duże?', 'Small, medium or large?'], ['Nina', 'Małe, poproszę.', 'Small, please.'], ['Kuba', 'Na miejscu czy na wynos?', 'For here or to go?'], ['Nina', 'Na miejscu.', 'For here.']] },
      { set: 'The mirror never asked anything back.', lines: [
        ['Kuba', 'Jakie mleko? Zwykłe czy owsiane?', 'What milk? Regular or oat?'], ['Nina', 'Owsiane, poproszę.', 'Oat, please.'], ['Kuba', 'Coś jeszcze? Może sernik?', 'Anything else? Maybe cheesecake?'], ['Nina', 'Nie, dziękuję. To wszystko.', 'No, thank you. That’s all.'], ['Kuba', 'Osiemnaście złotych. Kartą czy gotówką?', 'Eighteen zloty. Card or cash?'], ['Nina', 'Kartą.', 'Card.']] },
      { set: 'A large orange cat is asleep on the last free chair. An old lady in a green hat leans over.', lines: [
        ['Halina', 'To jest Pierożek. On tu rządzi.', 'This is Pierożek. He is in charge here.'], ['Nina', 'Przepraszam, czy tu jest wolne?', 'Excuse me, is this seat free?'], ['Halina', 'Kot mówi, że nie.', 'The cat says no.'], ['Nina', 'Przepraszam, nie rozumiem.', 'I’m sorry, I don’t understand.'], ['Halina', 'Nie szkodzi. Tutaj jest wolne.', 'Never mind. It’s free over here.']] }],
    asks: [
      { gist: 'What would you like?', says: [['*Co* dla pani?', 'What for you?'], ['*Co* podać?', 'What can I give you?'], ['*Słucham?*', 'I’m listening. (So: go ahead.)']], listen: 'co = what. Słucham sounds rude to English ears, but it is polite.', answers: [['Poproszę cappuccino.', 'A cappuccino, please.'], ['Poproszę dużą kawę z mlekiem.', 'A large coffee with milk, please.']] },
      { gist: 'Which size?', says: [['*Małe* czy *duże*?', 'Small or large?'], ['*Mała*, średnia czy *duża*?', 'Small, medium or large?'], ['Jaki *rozmiar*?', 'What size?']], listen: 'mał… = small, średni… = medium, duż… = large', answers: [['Małe, poproszę.', 'Small, please. (a cappuccino)'], ['Dużą, poproszę.', 'Large, please. (a kawa)']] },
      { gist: 'For here or to go?', says: [['Na *miejscu* czy na *wynos*?', 'For here or to go?'], ['*Tutaj* czy na *wynos*?', 'Here or to go?'], ['Na *wynos*?', 'To go?']], listen: 'wynos = to go, miejscu = here', answers: [['Na miejscu.', 'For here.'], ['Na wynos, poproszę.', 'To go, please.']] },
      { gist: 'Which milk?', says: [['Jakie *mleko*?', 'What milk?'], ['*Mleko* zwykłe czy *owsiane*?', 'Regular milk or oat?'], ['Może być *zwykłe* mleko?', 'Is regular milk all right?']], listen: 'mleko = milk, zwykłe = regular, owsiane = oat', answers: [['Zwykłe, poproszę.', 'Regular, please.'], ['Owsiane, poproszę.', 'Oat, please.']] },
      { gist: 'Anything else?', says: [['Coś *jeszcze*?', 'Anything else?'], ['Czy to *wszystko*?', 'Is that all?'], ['Może coś *słodkiego*?', 'Maybe something sweet?']], listen: 'jeszcze = more, wszystko = all, słodkie = sweet', answers: [['To wszystko, dziękuję.', 'That’s all, thank you.'], ['Jeszcze sernik, poproszę.', 'A cheesecake too, please.']] },
      { gist: 'Card or cash?', says: [['*Kartą* czy *gotówką*?', 'Card or cash?'], ['Płatność *kartą*?', 'Paying by card?'], ['Jak pani *płaci*?', 'How are you paying?']], listen: 'kartą = by card, gotówką = in cash', answers: [['Kartą, poproszę.', 'Card, please.'], ['Gotówką.', 'Cash.']] }],
    frames: [
      { pl: ['Poproszę', [['małą', 'small'], ['średnią', 'medium'], ['dużą', 'large']], [['kawę', 'coffee'], ['kawę z mlekiem', 'coffee with milk'], ['czarną kawę', 'black coffee'], ['herbatę', 'tea'], ['gorącą czekoladę', 'hot chocolate']], [['na miejscu', 'for here'], ['na wynos', 'to go']]], en: 'A {0} {1} {2}, please.' },
      { pl: ['Poproszę', [['małe', 'small'], ['duże', 'large']], [['cappuccino', 'cappuccino'], ['latte', 'latte'], ['piwo', 'beer']]], en: 'A {0} {1}, please.' }],
    tip: 'Małą kawę, but małe cappuccino: the word for small changes to match the drink. If you mix them up, you still get your coffee.' },

  { title: 'Chleb i plotki', en: 'Bread and gossip', doodle: 'toast',
    scenes: [
      { set: 'By eight the good bread is gone. At half past seven Nina is already in the queue.', lines: [
        ['Halina', 'Kto ostatni?', 'Who is last in the queue?'], ['Nina', 'Ja.', 'Me.'], ['Ela', 'Następna osoba, proszę!', 'Next person, please!'], ['Nina', 'Dzień dobry. Poproszę chleb żytni.', 'Hello. Rye bread, please.'], ['Ela', 'Cały czy pół?', 'Whole or half?'], ['Nina', 'Pół, poproszę.', 'Half, please.']] },
      { set: 'Pani Ela talks fast and cuts bread even faster.', lines: [
        ['Ela', 'Pokroić?', 'Shall I slice it?'], ['Nina', 'Tak, poproszę.', 'Yes, please.'], ['Ela', 'Coś jeszcze? Pączki są świeże.', 'Anything else? The doughnuts are fresh.'], ['Nina', 'To jeszcze dwa pączki.', 'Then two doughnuts as well.'], ['Ela', 'Zapakować?', 'Shall I wrap them?'], ['Nina', 'Nie, dziękuję. Zjem teraz.', 'No, thank you. I’ll eat them now.']] },
      { set: 'The lady in the green hat is waiting outside. She has news, and it cannot wait.', lines: [
        ['Halina', 'Słyszała pani? Pan Marek kupuje kwiaty!', 'Have you heard? Mr Marek is buying flowers!'], ['Nina', 'Kto to jest pan Marek?', 'Who is Mr Marek?'], ['Halina', 'Rzeźnik! Co czwartek!', 'The butcher! Every Thursday!'], ['Nina', 'Dla kogo?', 'Who for?'], ['Halina', 'No właśnie!', 'Exactly! (That is the question.)']] }],
    asks: [
      { gist: 'Who is last in the queue?', says: [['Kto *ostatni*?', 'Who’s last?'], ['Kto jest *ostatni*?', 'Who is last?'], ['Pani jest *ostatnia*?', 'Are you the last one?']], listen: 'ostatni = last. They want to stand behind that person.', answers: [['Ja.', 'Me.'], ['Ta pani.', 'That lady.']] },
      { gist: 'You are next', says: [['*Następna* osoba, proszę!', 'Next person, please!'], ['Kto *następny*?', 'Who’s next?'], ['Dla *pani*?', 'For you?']], listen: 'następny, następna = next', answers: [['Dzień dobry, poproszę chleb.', 'Hello, a loaf of bread, please.'], ['Teraz ja.', 'It’s my turn now.']] },
      { gist: 'Whole or half?', says: [['*Cały* czy *pół*?', 'Whole or half?'], ['Cały czy *połówka*?', 'Whole or a half?'], ['*Pół* wystarczy?', 'Is half enough?']], listen: 'cały = whole, pół = half', answers: [['Cały, poproszę.', 'Whole, please.'], ['Pół, poproszę.', 'Half, please.']] },
      { gist: 'Shall I slice it?', says: [['*Pokroić*?', 'Shall I slice it?'], ['*Krojony*?', 'Sliced?'], ['*Pokroić* chleb?', 'Shall I slice the bread?']], listen: 'pokroić = to slice', answers: [['Tak, poproszę.', 'Yes, please.'], ['Nie, w całości.', 'No, in one piece.']] },
      { gist: 'How many?', says: [['*Ile* sztuk?', 'How many pieces?'], ['*Ile* podać?', 'How many shall I give you?'], ['*Ile* bułek?', 'How many rolls?']], listen: 'ile = how many, how much', answers: [['Dwie, poproszę.', 'Two, please. (rolls)'], ['Pięć, poproszę.', 'Five, please.']] },
      { gist: 'Shall I wrap it?', says: [['*Zapakować*?', 'Shall I wrap it?'], ['*Zapakować* razem?', 'Shall I pack it together?'], ['Do *torebki*?', 'In a paper bag?']], listen: 'zapakować = to pack, to wrap', answers: [['Tak, poproszę.', 'Yes, please.'], ['Nie, dziękuję. Zjem teraz.', 'No, thank you. I’ll eat it now.']] }],
    frames: [
      { pl: ['Poproszę', [['jedną bułkę', 'one roll'], ['dwie bułki', 'two rolls'], ['pięć bułek', 'five rolls'], ['pół chleba', 'half a loaf']], 'i', [['dwa pączki', 'two doughnuts'], ['drożdżówkę', 'a sweet bun'], ['kawałek sernika', 'a piece of cheesecake']]], en: '{0} and {1}, please.' },
      { pl: ['Czy', [['chleb', 'bread'], ['sernik', 'cheesecake'], ['makowiec', 'poppy-seed cake']], 'jest świeży?'], en: 'Is the {0} fresh?' }],
    tip: 'Jedna bułka, dwie bułki, pięć bułek: from five up the ending changes again. Pointing and saying a number works every time.' },

  { title: 'Pół kilo', en: 'Half a kilo', doodle: 'cat',
    scenes: [
      { set: 'It is Thursday. Nina needs minced meat. That is the official reason.', lines: [
        ['Marek', 'Dzień dobry, co podać?', 'Hello, what can I get you?'], ['Nina', 'Poproszę pół kilo mielonego.', 'Half a kilo of mince, please.'], ['Marek', 'Wieprzowe czy wołowe?', 'Pork or beef?'], ['Nina', 'Wieprzowe.', 'Pork.'], ['Marek', 'Może być trochę więcej?', 'Is a little more all right?'], ['Nina', 'Tak, może być.', 'Yes, that’s fine.']] },
      { set: 'There are tulips behind the counter. Nina looks very hard at the ham.', lines: [
        ['Marek', 'Coś jeszcze?', 'Anything else?'], ['Nina', 'Dziesięć plasterków szynki.', 'Ten slices of ham.'], ['Marek', 'Grubo czy cienko?', 'Thick or thin?'], ['Nina', 'Cienko, poproszę.', 'Thin, please.'], ['Marek', 'Proszę bardzo. Coś dla kota?', 'Here you are. Something for the cat?'], ['Nina', 'Nie mam kota.', 'I don’t have a cat.']] },
      { set: 'Pierożek is standing right behind her, as if they came together.', lines: [
        ['Marek', 'A czyj to kot?', 'So whose cat is this?'], ['Nina', 'Nie wiem. Ładne kwiaty!', 'I don’t know. Nice flowers!'], ['Marek', 'Kwiaty? Jakie kwiaty?', 'Flowers? What flowers?'], ['Nina', 'Te tulipany.', 'Those tulips.'], ['Marek', 'To… dekoracja. Do widzenia!', 'That’s… decoration. Goodbye!']] }],
    asks: [
      { gist: 'How much meat?', says: [['*Ile* podać?', 'How much shall I give you?'], ['*Ile* pani potrzebuje?', 'How much do you need?'], ['*Ile* deko?', 'How many deko?']], listen: 'ile = how much. One deko is 10 grams.', answers: [['Pół kilo, poproszę.', 'Half a kilo, please.'], ['Dwadzieścia deko.', '200 grams.']] },
      { gist: 'Pork or beef?', says: [['*Wieprzowe* czy *wołowe*?', 'Pork or beef?'], ['Z *wieprzowiny* czy z *wołowiny*?', 'Made of pork or beef?'], ['Może być *wieprzowe*?', 'Is pork all right?']], listen: 'wieprz… = pork, woł… = beef', answers: [['Wołowe, poproszę.', 'Beef, please.'], ['Obojętnie.', 'Either is fine.']] },
      { gist: 'Is a little more all right?', says: [['Może być trochę *więcej*?', 'Is a little more all right?'], ['Jest trochę *więcej*, może być?', 'It’s a little more, is that fine?'], ['Pięćdziesiąt pięć deko, *może być*?', '550 grams, is that fine?']], listen: 'więcej = more, może być = that’s fine', answers: [['Tak, może być.', 'Yes, that’s fine.'], ['Trochę mniej, poproszę.', 'A little less, please.']] },
      { gist: 'Thick or thin?', says: [['*Grubo* czy *cienko*?', 'Thick or thin?'], ['*Cienkie* plasterki?', 'Thin slices?'], ['*Cienko* pokroić?', 'Shall I cut it thin?']], listen: 'cienko = thin, grubo = thick', answers: [['Cienko, poproszę.', 'Thin, please.'], ['Trochę grubiej.', 'A little thicker.']] },
      { gist: 'Sliced or in one piece?', says: [['W *kawałku* czy w *plasterkach*?', 'In one piece or sliced?'], ['Pokroić czy w *kawałku*?', 'Shall I cut it, or in one piece?'], ['W *plasterkach*?', 'In slices?']], listen: 'kawałek = a piece, plasterki = slices', answers: [['W plasterkach, poproszę.', 'Sliced, please.'], ['W kawałku.', 'In one piece.']] },
      { gist: 'What are you cooking?', says: [['*Na co* to ma być?', 'What is it for?'], ['To na *zupę*?', 'Is it for soup?'], ['Do *smażenia* czy do *pieczenia*?', 'For frying or for roasting?']], listen: 'na co = what for. They want to help you choose.', answers: [['Na zupę.', 'For soup.'], ['Do smażenia.', 'For frying.']] }],
    frames: [
      { pl: ['Poproszę', [['pół kilo', 'half a kilo'], ['kilo', 'a kilo'], ['dwadzieścia deko', '200 grams'], ['trzydzieści deko', '300 grams']], [['szynki', 'ham'], ['sera', 'cheese'], ['mielonego', 'mince'], ['kiełbasy', 'sausage'], ['kurczaka', 'chicken']]], en: '{0} of {1}, please.' },
      { pl: ['Poproszę', [['pięć', 'five'], ['dziesięć', 'ten']], 'plasterków', [['szynki', 'ham'], ['sera', 'cheese'], ['salami', 'salami']]], en: '{0} slices of {1}, please.' }],
    tip: 'After an amount the food changes its ending, like “of ham”: szynka, pół kilo szynki. Learn the two together and you never have to think about it.' },

  { title: 'Najszybsza kasa', en: 'The fastest till', doodle: 'choco',
    scenes: [
      { set: 'Nina has one onion, one chocolate and no plan. The cashier is the fastest speaker in Poland.', lines: [
        ['Kasa', 'Dzień dobry. Aplikacja, karta?', 'Hello. App, loyalty card?'], ['Nina', 'Nie mam.', 'I don’t have one.'], ['Kasa', 'Potrzebna reklamówka?', 'Do you need a bag?'], ['Nina', 'Nie, dziękuję. Mam swoją.', 'No, thank you. I have my own.'], ['Kasa', 'Jedenaście dwadzieścia.', 'Eleven twenty.'], ['Nina', 'Kartą, poproszę.', 'Card, please.']] },
      { set: 'Beep. And then the wrong kind of beep.', lines: [
        ['Kasa', 'Proszę przyłożyć jeszcze raz.', 'Please tap it once more.'], ['Nina', 'Teraz dobrze?', 'Is it all right now?'], ['Kasa', 'Tak. Paragon?', 'Yes. Receipt?'], ['Nina', 'Poproszę.', 'Yes, please.'], ['Kasa', 'Dziękuję, miłego dnia!', 'Thank you, have a nice day!'], ['Nina', 'Nawzajem!', 'You too!']] },
      { set: 'In the next queue pan Marek has two candles and a tin of cat food. No meat at all.', lines: [
        ['Halina', 'Widziała pani? Świece!', 'Did you see? Candles!'], ['Nina', 'Może nie ma prądu?', 'Maybe his electricity is out?'], ['Halina', 'Nie, nie. To jest miłość.', 'No, no. This is love.'], ['Nina', 'A karma dla kota?', 'And the cat food?'], ['Halina', 'Hm. Skomplikowana miłość.', 'Hm. Complicated love.']] }],
    asks: [
      { gist: 'Do you have the shop’s card or app?', says: [['Ma pani *aplikację*?', 'Do you have the app?'], ['*Aplikacja*, karta?', 'App, card?'], ['Karta *stałego klienta*?', 'A loyalty card?']], listen: 'aplikacja = the app. They ask this before you pay.', answers: [['Nie mam.', 'I don’t have one.'], ['Tak, chwileczkę.', 'Yes, one moment.']] },
      { gist: 'Do you need a bag?', says: [['Potrzebna *reklamówka*?', 'Do you need a bag?'], ['Podać *torbę*?', 'Shall I give you a bag?'], ['*Siatka* potrzebna?', 'Do you need a bag?']], listen: 'reklamówka, siatka and torba all mean a bag', answers: [['Tak, poproszę.', 'Yes, please.'], ['Nie, dziękuję. Mam swoją.', 'No, thank you. I have my own.']] },
      { gist: 'What to do with your card', says: [['Proszę *przyłożyć* kartę.', 'Please tap your card.'], ['Proszę *włożyć* kartę.', 'Please insert your card.'], ['Proszę wpisać *PIN*.', 'Please enter your PIN.']], listen: 'przyłożyć = tap, włożyć = insert', answers: [['Już.', 'Done.'], ['Nie działa.', 'It’s not working.']] },
      { gist: 'Would you like the receipt?', says: [['*Paragon*?', 'Receipt?'], ['*Paragon* potrzebny?', 'Do you need the receipt?'], ['Wydrukować *paragon*?', 'Shall I print the receipt?']], listen: 'paragon = a receipt', answers: [['Poproszę.', 'Yes, please.'], ['Nie, dziękuję.', 'No, thank you.']] },
      { gist: 'Do you have small change?', says: [['Ma pani *drobne*?', 'Do you have change?'], ['Ma pani *dwadzieścia groszy*?', 'Do you have twenty groszy?'], ['Nie mam *wydać*.', 'I have no change to give you.']], listen: 'drobne = coins. Only when you pay in cash.', answers: [['Niestety nie.', 'Unfortunately not.'], ['Tak, proszę.', 'Yes, here you are.']] },
      { gist: 'Please go to another till', says: [['Zapraszam do *drugiej kasy*!', 'Please come to the other till!'], ['Kasa *obok* jest wolna!', 'The till next to this one is free!'], ['Ta kasa jest *nieczynna*.', 'This till is closed.']], listen: 'kasa = a till, nieczynna = closed', answers: [['Dobrze, dziękuję.', 'All right, thank you.'], ['Która kasa?', 'Which till?']] }],
    frames: [
      { pl: ['Przepraszam, gdzie jest', [['mleko', 'the milk'], ['masło', 'the butter'], ['makaron', 'the pasta'], ['kawa', 'the coffee'], ['toaleta', 'the toilet']], '?'], en: 'Excuse me, where is {0}?' },
      { pl: ['Nie mam', [['karty', 'a card'], ['aplikacji', 'the app'], ['drobnych', 'any change'], ['gotówki', 'any cash']], '.'], en: 'I don’t have {0}.' }],
    tip: 'Prices come without “złoty”: jedenaście dwadzieścia is 11.20. When it goes too fast, look at the screen. Everyone does.' },

  { title: 'Na schodach', en: 'On the stairs', doodle: 'letter',
    scenes: [
      { set: 'The lift is broken, so everything now happens on the stairs.', lines: [
        ['Halina', 'Dzień dobry! Co słychać?', 'Hello! How are things?'], ['Nina', 'Wszystko dobrze. A u pani?', 'All good. And with you?'], ['Halina', 'Stara bieda.', 'Same old misery. (So: as usual.)'], ['Nina', 'Bieda? Co się stało?', 'Misery? What happened?'], ['Halina', 'Nic! Tak się mówi.', 'Nothing! It’s just what people say.']] },
      { set: 'Pani Halina has a few questions. Pani Halina always has a few questions.', lines: [
        ['Halina', 'Skąd pani jest?', 'Where are you from?'], ['Nina', 'Z Irlandii.', 'From Ireland.'], ['Halina', 'Długo pani tu mieszka?', 'Have you lived here long?'], ['Nina', 'Dwa tygodnie.', 'Two weeks.'], ['Halina', 'I jak się pani podoba?', 'And how do you like it?'], ['Nina', 'Bardzo. Ale polski jest trudny.', 'Very much. But Polish is hard.']] },
      { set: 'Voices down. A door on the second floor is open just a little.', lines: [
        ['Halina', 'Pan Marek kupił róże. Róże!', 'Mr Marek bought roses. Roses!'], ['Nina', 'Naprawdę?', 'Really?'], ['Halina', 'I idzie pod piątkę!', 'And he goes to number five!'], ['Nina', 'A kto mieszka pod piątką?', 'And who lives at number five?'], ['Halina', 'Ja. Ale mnie nie było w domu.', 'I do. But I wasn’t at home.']] }],
    asks: [
      { gist: 'How are you?', says: [['Co *słychać*?', 'How are things?'], ['Jak *leci*?', 'How’s it going? (friends)'], ['Jak się pani *ma*?', 'How are you?']], listen: 'co słychać is the one you will hear most', answers: [['Wszystko dobrze. A u pani?', 'All good. And with you?'], ['Po staremu.', 'Same as ever.']] },
      { gist: 'Where are you from?', says: [['*Skąd* pani jest?', 'Where are you from?'], ['*Skąd* jesteś?', 'Where are you from? (friends)'], ['Z jakiego *kraju* pani pochodzi?', 'What country do you come from?']], listen: 'skąd = from where, kraj = a country', answers: [['Jestem z Irlandii.', 'I’m from Ireland.'], ['Z daleka!', 'From far away!']] },
      { gist: 'How long have you been here?', says: [['*Długo* pani tu mieszka?', 'Have you lived here long?'], ['*Od kiedy* pani tu mieszka?', 'Since when have you lived here?'], ['*Jak długo* jesteś w Polsce?', 'How long have you been in Poland?']], listen: 'długo = long, od kiedy = since when', answers: [['Od roku.', 'For a year.'], ['Od niedawna.', 'Not for long.']] },
      { gist: 'Do you like it here?', says: [['*Podoba* się pani tutaj?', 'Do you like it here?'], ['I jak się pani *podoba*?', 'And how do you like it?'], ['*Podoba* ci się Polska?', 'Do you like Poland? (friends)']], listen: 'podoba się = you like how it is', answers: [['Tak, bardzo.', 'Yes, very much.'], ['Tak, ale polski jest trudny.', 'Yes, but Polish is hard.']] },
      { gist: 'Just talking about the weather', says: [['Ale dziś *zimno*, prawda?', 'It’s cold today, isn’t it?'], ['Ładna *pogoda*!', 'Nice weather!'], ['Znowu *pada*!', 'It’s raining again!']], listen: 'zimno = cold, pogoda = weather, pada = it’s raining', answers: [['No właśnie.', 'Exactly.'], ['Tak, niestety.', 'Yes, unfortunately.']] },
      { gist: 'Where are you off to?', says: [['*Dokąd* pani idzie?', 'Where are you going?'], ['*Gdzie* idziesz?', 'Where are you going? (friends)'], ['Do *pracy*?', 'Off to work?']], listen: 'dokąd, gdzie = where', answers: [['Do sklepu.', 'To the shop.'], ['Do domu.', 'Home.']] }],
    frames: [
      { pl: ['Mieszkam tu od', [['tygodnia', 'a week'], ['miesiąca', 'a month'], ['roku', 'a year'], ['dwóch lat', 'two years']], '.'], en: 'I have lived here for {0}.' },
      { pl: ['Idę do', [['sklepu', 'to the shop'], ['pracy', 'to work'], ['domu', 'home'], ['lekarza', 'to the doctor'], ['parku', 'to the park']], '.'], en: 'I’m going {0}.' }],
    tip: 'Pani (to a woman) and pan (to a man) are for neighbours, shops and strangers. Friends say ty: Skąd jesteś? When you’re not sure, use pani or pan.' },

  { title: 'Stolik dla dwojga', en: 'A table for two', doodle: 'soda',
    scenes: [
      { set: 'Zuzia says nobody can live on doughnuts. Nina thinks more research is needed.', lines: [
        ['Kelner', 'Dzień dobry. Mają panie rezerwację?', 'Hello. Do you have a reservation?'], ['Nina', 'Nie. Stolik dla dwóch osób, poproszę.', 'No. A table for two, please.'], ['Kelner', 'W środku czy na zewnątrz?', 'Inside or outside?'], ['Nina', 'W środku.', 'Inside.'], ['Kelner', 'Coś do picia?', 'Something to drink?'], ['Nina', 'Wodę niegazowaną, poproszę.', 'Still water, please.']] },
      { set: 'There are eleven kinds of pierogi. Nina reads all of them with respect.', lines: [
        ['Kelner', 'Czy mogę przyjąć zamówienie?', 'May I take your order?'], ['Zuzia', 'A co pan poleca?', 'What do you recommend?'], ['Kelner', 'Pierogi ruskie. Są domowe.', 'Pierogi with potato and cheese. They’re homemade.'], ['Nina', 'To poproszę pierogi.', 'Then I’ll have the pierogi.'], ['Kelner', 'Z masłem czy ze skwarkami?', 'With butter or with bacon bits?'], ['Nina', 'Z masłem.', 'With butter.']] },
      { set: 'Halfway through, Zuzia kicks Nina under the table.', lines: [
        ['Zuzia', 'Nie patrz teraz. Pan Marek tu jest!', 'Don’t look now. Mr Marek is here!'], ['Nina', 'Z kim?', 'Who with?'], ['Zuzia', 'Sam. Ale zamówił dwa desery!', 'Alone. But he ordered two desserts!'], ['Kelner', 'Czy wszystko smakuje?', 'Is everything tasting good?'], ['Nina', 'Tak, pyszne. Poproszę rachunek.', 'Yes, delicious. The bill, please.'], ['Kelner', 'Razem czy osobno?', 'Together or separately?']] }],
    asks: [
      { gist: 'Do you have a reservation?', says: [['Mają państwo *rezerwację*?', 'Do you have a reservation?'], ['Była *rezerwacja*?', 'Was there a reservation?'], ['Czy stolik jest *zarezerwowany*?', 'Is a table reserved?']], listen: 'rezerwacja = a reservation. Państwo = both or all of you.', answers: [['Nie, nie mamy.', 'No, we don’t have one.'], ['Tak, na nazwisko Nowak.', 'Yes, under the name Nowak.']] },
      { gist: 'A table for how many?', says: [['Dla *ilu* osób?', 'For how many people?'], ['*Ile* osób?', 'How many people?'], ['Dwie *osoby*?', 'Two people?']], listen: 'osoba, osób = person, people', answers: [['Dla dwóch osób.', 'For two people.'], ['Tylko ja.', 'Just me.']] },
      { gist: 'Something to drink?', says: [['Coś do *picia*?', 'Something to drink?'], ['Co do *picia*?', 'What to drink?'], ['Może *napoje* na początek?', 'Maybe drinks to start with?']], listen: 'do picia = to drink, napoje = drinks', answers: [['Wodę, poproszę.', 'Water, please.'], ['Herbatę z cytryną, poproszę.', 'Tea with lemon, please.']] },
      { gist: 'Are you ready to order?', says: [['Czy mogę przyjąć *zamówienie*?', 'May I take your order?'], ['Czy państwo już *wybrali*?', 'Have you chosen?'], ['Czy mogą państwo już *zamówić*?', 'Are you ready to order?']], listen: 'zamówić = to order, wybrać = to choose', answers: [['Jeszcze chwileczkę, proszę.', 'One more moment, please.'], ['Tak. Poproszę pierogi.', 'Yes. The pierogi, please.']] },
      { gist: 'How is the food?', says: [['Czy wszystko *smakuje*?', 'Is everything tasting good?'], ['*Smakowało*?', 'Did you enjoy it?'], ['Wszystko w *porządku*?', 'Is everything all right?']], listen: 'smakuje = it tastes good', answers: [['Tak, pyszne!', 'Yes, delicious!'], ['Tak, dziękuję.', 'Yes, thank you.']] },
      { gist: 'One bill or two?', says: [['*Razem* czy *osobno*?', 'Together or separately?'], ['Płacą państwo *razem*?', 'Are you paying together?'], ['Jeden *rachunek*?', 'One bill?']], listen: 'razem = together, osobno = separately', answers: [['Razem.', 'Together.'], ['Osobno, poproszę.', 'Separately, please.']] }],
    frames: [
      { pl: ['Poproszę', [['pierogi', 'pierogi'], ['zupę pomidorową', 'tomato soup'], ['kotlet schabowy', 'a pork cutlet'], ['naleśniki', 'pancakes']], 'i', [['wodę', 'water'], ['herbatę', 'tea'], ['piwo', 'a beer'], ['sok jabłkowy', 'apple juice']]], en: '{0} and {1}, please.' },
      { pl: ['Czy jest', [['coś bez mięsa', 'something without meat'], ['menu po angielsku', 'a menu in English'], ['wolny stolik', 'a free table']], '?'], en: 'Is there {0}?' }],
    tip: 'If you hand over cash and say dziękuję, some waiters hear “keep the change”. If you want change back, say proszę instead.' },

  { title: 'Katar', en: 'A runny nose', doodle: 'drop',
    scenes: [
      { set: 'After three days of rain, Nina’s nose has given up.', lines: [
        ['Apteka', 'Dzień dobry. W czym mogę pomóc?', 'Hello. How can I help?'], ['Nina', 'Mam katar i boli mnie gardło.', 'I have a runny nose and a sore throat.'], ['Apteka', 'Od kiedy?', 'Since when?'], ['Nina', 'Od dwóch dni.', 'For two days.'], ['Apteka', 'Ma pani gorączkę?', 'Do you have a fever?'], ['Nina', 'Chyba nie.', 'I don’t think so.']] },
      { set: 'Everything behind the counter has a longer name than the illness.', lines: [
        ['Apteka', 'Jest pani na coś uczulona?', 'Are you allergic to anything?'], ['Nina', 'Nie.', 'No.'], ['Apteka', 'Tabletki czy syrop?', 'Tablets or syrup?'], ['Nina', 'Tabletki, poproszę.', 'Tablets, please.'], ['Apteka', 'Trzy razy dziennie, po jedzeniu.', 'Three times a day, after food.'], ['Nina', 'Trzy razy dziennie. Dziękuję!', 'Three times a day. Thank you!']] },
      { set: 'The door opens. Pan Marek sees Nina and starts to study the toothbrushes.', lines: [
        ['Apteka', 'Panie Marku! Krople dla kota?', 'Mr Marek! Drops for the cat?'], ['Marek', 'Ciszej, proszę!', 'Quieter, please!'], ['Nina', 'To pana kot?', 'Is he your cat?'], ['Marek', 'Nie. To kot pani Haliny.', 'No. He is Mrs Halina’s cat.'], ['Nina', 'Aha! I kwiaty też?', 'Aha! And the flowers too?'], ['Marek', 'Proszę nic nie mówić.', 'Please don’t say anything.']] }],
    asks: [
      { gist: 'How can I help?', says: [['W czym mogę *pomóc*?', 'How can I help?'], ['Co pani *dolega*?', 'What is troubling you?'], ['Co się *dzieje*?', 'What’s going on?']], listen: 'pomóc = to help, dolega = is troubling', answers: [['Boli mnie głowa.', 'I have a headache.'], ['Potrzebuję czegoś na kaszel.', 'I need something for a cough.']] },
      { gist: 'Since when?', says: [['*Od kiedy*?', 'Since when?'], ['*Od kiedy* to trwa?', 'Since when has it been going on?'], ['*Jak długo* to trwa?', 'How long has it been going on?']], listen: 'od kiedy = since when', answers: [['Od wczoraj.', 'Since yesterday.'], ['Od trzech dni.', 'For three days.']] },
      { gist: 'Do you have a fever?', says: [['Ma pani *gorączkę*?', 'Do you have a fever?'], ['Jest *gorączka*?', 'Is there a fever?'], ['Jaka *temperatura*?', 'What temperature?']], listen: 'gorączka = a fever', answers: [['Nie mam.', 'I don’t have one.'], ['Tak, trzydzieści osiem.', 'Yes, thirty-eight.']] },
      { gist: 'Any allergies?', says: [['Jest pani na coś *uczulona*?', 'Are you allergic to anything?'], ['Ma pani *alergię*?', 'Do you have an allergy?'], ['Jakieś *uczulenia*?', 'Any allergies?']], listen: 'uczulenie, alergia = an allergy. A man hears uczulony.', answers: [['Nie.', 'No.'], ['Tak, na penicylinę.', 'Yes, to penicillin.']] },
      { gist: 'Do you have a prescription?', says: [['Ma pani *receptę*?', 'Do you have a prescription?'], ['To jest na *receptę*.', 'This needs a prescription.'], ['Poproszę *kod* i PESEL.', 'The code and your PESEL number, please.']], listen: 'recepta = a prescription. It is often a four-digit code.', answers: [['Nie mam recepty.', 'I don’t have a prescription.'], ['Tak, mam kod.', 'Yes, I have the code.']] },
      { gist: 'How to take it', says: [['Trzy razy *dziennie*.', 'Three times a day.'], ['*Po* jedzeniu.', 'After food.'], ['Jedna tabletka *przed snem*.', 'One tablet before bed.']], listen: 'dziennie = a day, po = after, przed = before', answers: [['Dobrze, dziękuję.', 'All right, thank you.'], ['Proszę to napisać.', 'Please write it down.']] }],
    frames: [
      { pl: ['Boli mnie', [['głowa', 'head'], ['gardło', 'throat'], ['brzuch', 'stomach'], ['ząb', 'tooth'], ['ucho', 'ear']], '.'], en: 'My {0} hurts.' },
      { pl: ['Potrzebuję czegoś na', [['katar', 'a runny nose'], ['kaszel', 'a cough'], ['ból głowy', 'a headache'], ['alergię', 'an allergy']], '.'], en: 'I need something for {0}.' }],
    tip: 'With medicine, don’t guess. Proszę to napisać, please write it down, is a completely normal thing to ask.' },

  { title: 'Imieniny pani Haliny', en: 'Pani Halina’s name day', doodle: 'gift',
    scenes: [
      { set: 'In Poland your name has its own day. Pani Halina’s has a table with four cakes.', lines: [
        ['Nina', 'Wszystkiego najlepszego! To dla pani.', 'All the best! This is for you.'], ['Halina', 'Dziękuję, kochana! Proszę wejść.', 'Thank you, my dear! Please come in.'], ['Nina', 'Zdjąć buty?', 'Shall I take my shoes off?'], ['Halina', 'Nie trzeba! Kawy czy herbaty?', 'No need! Coffee or tea?'], ['Nina', 'Herbaty, poproszę.', 'Tea, please.']] },
      { set: 'There is no such thing as one piece of cake.', lines: [
        ['Gość', 'Czym się pani zajmuje?', 'What do you do?'], ['Nina', 'Pracuję w biurze. A pan?', 'I work in an office. And you?'], ['Gość', 'Jem ciasto i słucham plotek.', 'I eat cake and listen to gossip.'], ['Halina', 'Jeszcze kawałek sernika?', 'Another piece of cheesecake?'], ['Nina', 'Nie, dziękuję, już nie mogę.', 'No, thank you, I can’t manage any more.'], ['Halina', 'Czyli mały kawałek.', 'So, a small piece.']] },
      { set: 'The doorbell. Roses, a tin of cat food and pan Marek, in that order.', lines: [
        ['Marek', 'Dzień dobry, Halinko. To dla ciebie.', 'Hello, Halinka. These are for you.'], ['Halina', 'Dla mnie? Co czwartek?', 'For me? Every Thursday?'], ['Marek', 'Tak. Ale bałem się zadzwonić.', 'Yes. But I was afraid to ring the bell.'], ['Halina', 'Słyszała pani? Pan Marek kogoś ma!', 'Have you heard? Mr Marek has someone!'], ['Nina', 'Kogo?', 'Who?'], ['Halina', 'Mnie!', 'Me!']] }],
    asks: [
      { gist: 'Come in, make yourself at home', says: [['Proszę *wejść*!', 'Please come in!'], ['Proszę *siadać*.', 'Please sit down.'], ['Proszę się *rozgościć*.', 'Please make yourself at home.']], listen: 'wejść = to come in, siadać = to sit', answers: [['Dziękuję bardzo.', 'Thank you very much.'], ['Ładne mieszkanie!', 'Lovely flat!']] },
      { gist: 'Coffee or tea?', says: [['*Kawy* czy *herbaty*?', 'Coffee or tea?'], ['Czego się pani *napije*?', 'What will you drink?'], ['Zrobić *herbatę*?', 'Shall I make some tea?']], listen: 'napije się = will have a drink', answers: [['Herbaty, poproszę.', 'Tea, please.'], ['Może być woda.', 'Water is fine.']] },
      { gist: 'Would you like more to eat?', says: [['Jeszcze *kawałek*?', 'Another piece?'], ['*Nałożyć* jeszcze?', 'Shall I give you some more?'], ['Może *dokładkę*?', 'Maybe a second helping?']], listen: 'nałożyć = put on your plate, dokładka = seconds', answers: [['Tak, poproszę. Pyszne!', 'Yes, please. Delicious!'], ['Dziękuję, już nie mogę.', 'Thank you, I can’t manage any more.']] },
      { gist: 'What do you do?', says: [['Czym się pani *zajmuje*?', 'What do you do?'], ['Gdzie pani *pracuje*?', 'Where do you work?'], ['*Pracujesz* czy *studiujesz*?', 'Do you work or study? (friends)']], listen: 'pracować = to work, studiować = to study', answers: [['Pracuję w biurze.', 'I work in an office.'], ['Studiuję.', 'I’m a student.']] },
      { gist: 'What do you like doing?', says: [['Co pani *lubi* robić?', 'What do you like doing?'], ['Co robisz w *wolnym czasie*?', 'What do you do in your free time?'], ['Masz jakieś *hobby*?', 'Do you have any hobbies?']], listen: 'lubi = likes, wolny czas = free time', answers: [['Lubię czytać i grać w gry.', 'I like reading and playing games.'], ['Lubię chodzić po górach.', 'I like walking in the mountains.']] },
      { gist: 'See you again?', says: [['Kiedy się znowu *zobaczymy*?', 'When will we see each other again?'], ['*Wpadnie* pani jutro?', 'Will you drop by tomorrow?'], ['Do *zobaczenia*!', 'See you!']], listen: 'zobaczyć się = to see each other, wpaść = to drop by', answers: [['Chętnie!', 'I’d love to!'], ['Może w sobotę?', 'Maybe on Saturday?']] }],
    frames: [
      { pl: ['Lubię', [['czytać', 'reading'], ['gotować', 'cooking'], ['chodzić po górach', 'walking in the mountains'], ['grać w gry', 'playing games'], ['spać', 'sleeping']], ', a', [['pani', 'to a woman'], ['pan', 'to a man'], ['ty', 'to a friend']], '?'], en: 'I like {0}, and you? ({1})' },
      { pl: ['Słyszała pani?', [['Pan Marek', 'Mr Marek'], ['Sąsiad', 'The neighbour'], ['Zuzia', 'Zuzia']], [['ma psa', 'has a dog'], ['kupuje kwiaty', 'is buying flowers'], ['wyjeżdża na wakacje', 'is going on holiday']], '!'], en: 'Have you heard? {0} {1}!' }],
    tip: 'How gossip begins: Słyszała pani? to a woman, Słyszał pan? to a man, Słyszałaś? or Słyszałeś? to a friend. Then lean in a little.' }
]
export const plain = (s: string) => s.replace(/\*/g, '')
// The little words on the home page before there are own words.
export const phrases = story.flatMap((c) => c.asks.map((a) => ({ pl: a.answers[0][0], en: a.answers[0][1] })))
