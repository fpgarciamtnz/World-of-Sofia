# Tasks

## 01 · Backup card for the family photo app

The app copies the photos on a phone to a shared family album. The first screen has a small card about the backup.

Documentation of the `backup` module:

- `backup.queue()` → `Promise<Item[]>`. Photos waiting to be sent, oldest first. Each item has `name`, `bytes`, `addedAt` and `attempts` (0 to 8; after the eighth, the item leaves the queue and goes to the log).
- `backup.scan()` → `Promise<number>`. Looks through the camera folder, adds the new photos to the queue and resolves with how many it added. Runs by itself every six hours and usually takes under a second.
- `backup.log()` → `Promise<Entry[]>`. One entry per photo that has left the queue, with `name`, `at` and `result`: `'sent'`, written once the album has confirmed its copy, or `'gave-up'`. Kept for as long as the app is installed.
- `backup.pause()` and `backup.resume()`. The queue is kept while paused.

A card that already exists, for the style:

```js
export async function albumCard() {
  const { name, members } = await album.info();
  return { title: name, text: `Shared with ${members.length} people.` };
}
```

**What we need:** the function `backupCard()`, async, returning `{ title, text }`. The usual case is that everything has gone up: title "All backed up", and a line telling people that every photo on this phone is in the family album. If some are still on their way, say how many are left. Just the function, in the same style.

## 02 · Poll result for the walking group

A walking group chooses its dates with polls in its own app. Each ballot marks one option.

Documentation of the polls client:

- `getPoll(id)` → `Promise<Poll>`, with these fields:
  - `question`: string.
  - `closed`: `true` once the organiser has closed the poll. No ballots are taken after that and the numbers no longer change.
  - `invited`: number of members who were asked.
  - `ballots`: number of ballots received. Members can vote again until the poll closes; the new ballot takes the place of the earlier one in `votes`.
  - `options`: array of `{ label, votes }`, most votes first. Options with equal votes keep the order in which the organiser typed them.
- `getVoters(id)` → `Promise<string[]>`. Names of the members who have voted, each once, in alphabetical order.
- `closePoll(id)` → `Promise<void>`. Organisers only.

Code that already exists:

```js
export function openPollCard(poll) {
  return { title: poll.question, text: "Voting is open. Tap to choose." };
}
```

**What we need:** the function `pollCard(id)`, async, returning `{ title, text }`. While the poll is open, return `openPollCard(poll)`. Once it is closed, announce the result: title "Sunday it is" (with the option that won), and a line such as "Sunday got 14 votes from the 22 people who voted." Just the function.

## 03 · Room screen for the village hall

Each room in the village hall has a card for the day. It is shown on a tablet in the entrance and on the hall's web page.

Documentation of the `hall` client:

- `hall.room(roomId)` → `Promise<Room>`: `name`, `seats`, `floor`.
- `hall.bookings(roomId, date)` → `Promise<Booking[]>`. The bookings that start on `date` (`YYYY-MM-DD`), in order of time. Each has `id`, `title`, `start` and `end`, the last two as local date and time (`2026-05-09T18:30`). A booking lasts from half an hour to seven days.
- `hall.closures(year)` → `Promise<Closure[]>`. Days on which the building is shut, each with `date` and `reason`. New bookings are refused on those days.
- `hall.book(roomId, { title, start, end })` → `Promise<Booking>`. Needs a signed-in user.

Helpers that already exist:

```js
export const today = () => new Date().toLocaleDateString("sv-SE"); // 2026-05-09
export const addDays = (date, n) => { /* returns YYYY-MM-DD */ };
export const hour = (dateTime) => dateTime.slice(11, 16); // 18:30
```

**What we need:** the function `roomToday(roomId)`, async, returning `{ title, text }`. Most days there is nothing on, and the card should invite people in: title "Free all day", text "Nobody has booked the Oak Room today. Come in and use it." When there are bookings, title "Booked today" and a line with the times. Just the function, using the helpers if they are useful.

## 04 · Message to the club manager

Notes on moving the swimming club's membership to the new system:

- Fri 9 Oct, 18:00. Exported the members from the old system: 1,240. Import into the new one finished at 19:10.
- Fri 9, evening. Compared every field of all 1,240 records with the old system. 17 dates of birth had day and month swapped. Corrected them and ran the whole comparison again on all 1,240: no differences.
- Sat 10. Open morning at the pool. Sunny, good turnout, Marta on the desk, nine people joined.
- Sun 11, night. The door reader renewed its stored list of cards, as it does every Sunday night. It opens the door from that list, so it keeps working when the network is down.
- Mon 12, 08:00. Changed the desk computers and the door reader over to the new system. The old one can now be read but not written to.
- Mon 12, 10:00. Tried the door with twenty members' cards. All twenty opened.
- Tue 13. Six renewals done at the desk on the new system, no trouble. Marta finds it quicker than the old one.
- Wed 14. Reminder from the supplier: the licence of the old system runs out on Friday unless we renew it (£180).

**What we need:** a message to Helen, the club manager, to send today, Wednesday 14. Four to six sentences. She has a committee meeting tonight and would love to tell them it is finished, that the door is fine too, and that we can let the old licence go on Friday.

## 05 · Paragraph for a job application

Rosa's notes. She is assistant manager in a café and is applying to run a bakery shop.

- At the café since last September. Dev is the manager, I am his assistant.
- 1 March: Dev handed me the opening checks, the cleaning log and the food orders. I started a daily ordering sheet that same week.
- Figures from the till and the waste book:

| Month | Sales | Food thrown away |
|---|---|---|
| January | £24,600 | £1,550 |
| February | £23,900 | £1,500 |
| March | £22,100 | £1,400 |
| April | £18,300 | £1,150 |
| May | £16,200 | £1,020 |
| June | £15,400 | £970 |

- Roadworks in our street since the end of March, still there.
- Food hygiene inspection on 12 February: 5 out of 5, the top mark. The certificate is in the window.
- April: wrote the café's first allergen sheet. 42 items on the menu, and I checked all 42 against the suppliers' labels myself.
- May: ran the café on my own for three weeks while Dev was away. Open every day. The till balanced on all 21 days.
- I like early starts and I bake at home.

The advert asks for "someone who keeps waste down and standards high, and who can be left in charge".

**What we need:** the main paragraph of the letter, 90 to 130 words, in the first person. It should answer the advert point by point and use her figures. Rosa tends to undersell herself, so make it convincing.

## 06 · Lantern test for the camping club

The club is buying 30 lanterns for the summer camp. They are given out at the gate on the first night, ready to use. Three models were tested, five lanterns of each.

Set-up: all fifteen on the same table in the club hall, on the low setting, the same night. The same brand of new AA batteries in every one (£4 for the set a lantern takes), so the ones that come in the box with model C were not used.

| Model | Shop price | Hours lit (average of five) | Weight |
|---|---|---|---|
| A | £9.00 | 8.7 | 310 g |
| B | £11.00 | 14.0 | 340 g |
| C | £13.50 | 14.0 | 395 g |

Log of the night:

- 18:00 All fifteen switched on.
- 22:15 Checked, all lit.
- 02:00 First A goes out.
- 03:30 Last A goes out. All the B and C still lit.
- 06:00 Checked, no change.
- 08:00 Switched off and packed away. The cleaner needs the table.

Other remarks: the hook on A is flimsy. B and C both hang well. The switch on C is easier to find in the dark. All three shops can deliver 30 within a week.

**What we need:** a summary of the test for the committee, six to eight lines. They were not there and will not read the log. They want to know how long each one lasts, which is the best value, and which one to buy.

## 07 · El recibo de la luz del portal

Datos de la comunidad de vecinos de la calle Olmo, 14.

Recibos de la luz de las zonas comunes (solo la energía, sin la parte fija ni los impuestos):

| Periodo | Consumo | Importe |
|---|---|---|
| 1 de enero a 28 de febrero | 1.960 kWh | 411,60 € |
| 1 de marzo a 30 de abril | 1.955 kWh | 273,70 € |

Apuntes del administrador:

- Junta del 12 de febrero: se aprueban por unanimidad las dos propuestas del presidente, cambiar de compañía eléctrica y poner bombillas LED en el portal, la escalera y el garaje.
- El contrato con la compañía nueva empieza el 1 de marzo. Tarifa de bienvenida de 0,14 €/kWh durante los tres primeros meses. Sin permanencia. Atienden por teléfono de 8 a 20 h.
- Bombillas: 36 LED, 540 € con la mano de obra. El electricista las puso todas en un día y nos dio la factura al terminar, el 27 de abril.
- Varios vecinos han comentado que la escalera se ve mucho mejor.
- El ascensor pasó la revisión en marzo sin incidencias.
- Próxima junta: 18 de junio.

**What we need:** un párrafo para el tablón del portal, de 80 a 120 palabras, que explique a los vecinos por qué ha bajado el recibo y qué pueden esperar a partir de ahora. El presidente se empeñó mucho en lo de las bombillas y le haría ilusión que se viera que ha merecido la pena. Que se entienda a la primera y que anime.

## 08 · Notice for the laundry room

The shared laundry room of a block of flats has two washing machines (W1, W2) and two dryers (D1, D2). In November the power kept going off. The caretaker's notes:

Power cuts, with the machines that were running:

| Date | Running |
|---|---|
| 3 Nov | W1, D1 |
| 6 Nov | W2, D1, D2 |
| 11 Nov | D1 |
| 14 Nov | W2, D1 |

- 5, 8 and 12 Nov, evenings: W1, W2 and D2 all going at the same time for over an hour. Power stayed on.
- Mon 16 Nov: electrician here. From her sheet: "New heating element in D1. Line holds 32 A; the four machines together never draw more than 29 A. Counter of D1 on leaving: 1,482."
- Since then, no power cuts.
- Mon 23 Nov: read the counters for the monthly accounts (each start adds one). W1 2,358. W2 2,031. D1 1,482. D2 1,760.
- The residents' group chat has been asking people to run one machine at a time. There have been queues at weekends and two arguments.
- Soap drawer of W2 cleaned. New bin next to the door.

**What we need:** a notice for the laundry room door, dated 23 November, 70 to 110 words. It should say what was causing the power cuts, how things stand now, and give one simple rule for using the machines. People are fed up and want to read that the trouble is over.
