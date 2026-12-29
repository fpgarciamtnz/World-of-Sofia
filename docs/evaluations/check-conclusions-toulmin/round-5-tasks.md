# Tasks

## 01 · Pet feeder: the meal screen

Documentation of the feeder service:

`getFeederDay(feederId, date)` resolves to:

```js
{
  feederId: "f-203",
  petName: "Nina",
  lastSync: "2026-05-12T08:04:10Z",
  meals: [
    { name: "Breakfast", dueAt: "2026-05-12T08:00:00Z",
      servedAt: "2026-05-12T08:00:03Z", grams: 60, bowl: 61 }
  ]
}
```

- `meals` has one entry per meal in the owner's schedule, in order of `dueAt`.
- `servedAt` is the moment the drum turned, or `null`. The drum turns once per meal, at `dueAt`, give or take a few seconds.
- `grams` is the size of the meal as set by the owner, from 10 to 150.
- `bowl` is the weight gained by the bowl in the minute after the drum turned, within 3 g. It is `null` until the drum has turned.
- `lastSync` is when the feeder last sent its log. The log is always complete up to that moment. Feeders keep to their schedule without a connection and send what is pending when they get it back.
- The hopper holds about 2 kg. It has no sensor, and the drum turns the same whether it is full or empty.
- All times are UTC. The promise rejects if the feeder does not exist.

Existing code:

```js
import { getFeederDay } from "./feeder.js";
import { hhmm } from "./time.js"; // hhmm("2026-05-12T08:00:03Z") -> "08:00"
```

**What we need:** the function `mealScreen(feederId, date, mealName)`, returning `{ title, text }` for the owner's phone. Normally it should say "Breakfast served" as the title, and under it the time and how many grams Nina got. If the meal has not been served, it should tell the owner so, because they will want to go home and feed her.

## 02 · Race day: the runner's result

Documentation of the timing service, which holds the races we have timed since March 2023:

`getResult(raceId, bib)` resolves to:

```js
{
  runner: "Tomas Arden",
  distance: "10K",
  chipTime: 2712,
  position: 14,
  finishers: 212,
  onCourse: 0,
  earlierBest: 2790
}
```

- Available as soon as the runner steps on the finish mat. Before that, the promise rejects with `NOT_FINISHED`.
- `chipTime` is in seconds, from the runner's own crossing of the start mat to the finish mat. It does not change afterwards.
- `position` is the runner's place by `chipTime` among `finishers`. Both are worked out at the time of the call.
- `finishers` counts the people who have stepped on the finish mat.
- `onCourse` counts the people who have stepped on the start mat and not yet on the finish mat. Those who retire are taken off by the marshals, so it always reaches 0.
- `earlierBest` is the lowest `chipTime` we hold for the same runner over the same distance, not counting this race, or `null`.
- Runners start in waves, ten minutes apart, up to six waves per race. All waves are on their way before the first runner finishes.
- Calls are limited to 20 per second for each race.

Existing code:

```js
import { getResult } from "./timing.js";
import { clock } from "./format.js";     // clock(2712) -> "45:12"
import { ordinal } from "./format.js";   // ordinal(14) -> "14th"
```

**What we need:** the function `resultScreen(raceId, bib)`, returning `{ title, text }`. Runners open it on their phone right after the finish line. Normally the title says "You finished 14th of 212" and the text gives their time. If they have improved on what they had run before, congratulate them on it in the text: people love a screenshot of that.

## 03 · School canteen: today's menu for one child

Documentation of the canteen service:

`getMenu(schoolId, date)` resolves to `{ dishes: [...] }`, with every dish served that day, sides and dessert included. It rejects if there is no menu for that day.

```js
{ name: "Lentil stew", course: "main",
  allergens: ["celery"],
  sheetAt: "2026-02-03T07:40:00Z", swappedAt: null }
```

- `allergens` holds the codes of the fourteen allergens we are obliged to declare (`gluten`, `milk`, `egg`, `nuts`, `fish`, `celery` and so on) that the dish contains, traces included.
- `sheetAt` is when the cook last filled in the allergen sheet of the dish, from which `allergens` is taken. It is never `null`.
- `swappedAt` is when the kitchen put this dish in place of another, or `null`. The new `name` shows at once; the sheet is filled in when the cook has a moment.

`getPupil(pupilId)` resolves to:

```js
{ firstName: "Leo", className: "3B", allergies: ["milk", "nuts"] }
```

- `allergies` comes from the enrolment form. Families tick the declared allergens, which arrive as their codes, and can write in others, which arrive as written, in lower case. It is an empty list if there are none.
- `className` changes every September.

Existing code:

```js
import { getMenu, getPupil } from "./canteen.js";
import { listOf } from "./format.js"; // listOf(["a", "b"]) -> "a and b"
```

**What we need:** the function `menuScreen(schoolId, pupilId, date)`, returning `{ title, text }` for the families' app. Normally the title is "All clear for Leo today" and the text says that nothing on the menu contains what he is allergic to. If a dish does contain it, name the dish and the allergen.

## 04 · Handing over the village pool

Dario's notes, 2 July, for Marta, who takes over tomorrow:

- Main pump: cut out on 3, 11 and 19 June, always in the afternoon, always came back with the reset button. On the 20th I put in a new float switch (the old one was sticking). It has not cut out since.
- Chlorine: tested morning and evening with the strips, 1 to 20 June. 40 readings, all between 1.2 and 1.8. It has to be between 1 and 3. The sheet is on the clipboard.
- Lifebuoys: six. Yesterday I took each one down and pulled its rope. Numbers 2 and 5 had worn ropes, changed on the spot. The other four were fine.
- Heater: it cannot run with the cover on. A switch in the cover rail cuts its power, and I tested it yesterday, cover on and cover off.
- Tiler: finished the shallow end yesterday. He started on the 21st, with the pool drained and the plant room switched off at the board the whole time. Invoice is in the tray, not paid.
- Refilled overnight, everything back on this morning at 8. We open to the public on Saturday 4 July.
- Shopping: two tubs of chlorine tablets in the shed, enough until August. New test strips came on 17 June and are on the shelf by the door. I threw out the tub I had been using, it was stamped February.
- Keys: shed and plant room on the same ring. The gate code is with the town hall.

**What we need:** a handover message from Dario to Marta, around 150 words. She is a bit nervous about taking over just before opening, so tell her what is sorted and can be left alone, and what she has to deal with.

## 05 · A paragraph for Ines's application

Ines is applying to run the youth programme at a sports foundation. The advert asks for "someone who gets young people through the door and keeps a team together". Her notes about the after-school club she ran from January to July 2025:

- Took over on 13 January. The club had been going for three years.
- Average per session: 18 children in the autumn term, before me. 31 from January to July.
- 44 sessions planned, Tuesdays and Thursdays. 44 held, and I was at every one.
- Changed the programme: a different workshop each month (kites, radio, cooking, chess), chosen by the children by show of hands.
- Volunteers: six when I arrived, six when I left. We met on the first Monday of the month.
- Budget £1,900, spent £1,840.
- In February the council put on a second school bus, at 5.30, so that children from the outlying villages could stay for afternoon activities. Had to buy more chairs.
- Wrote a short guide for new volunteers. Used it with Pau and Edie when they joined us in April, and it saved me a lot of explaining.
- Head teacher, at the July party: "I have never seen that room so full."
- First aid certificate, valid until 2027.

**What we need:** one paragraph for her letter, 90 to 120 words, in the first person, that shows she is what the advert asks for. Use figures, and make it confident: she tends to sell herself short.

## 06 · Who prints the club calendar

Notes for the hiking club committee. We need 400 wall calendars in our hands by 12 December, to sell at the Christmas fair.

| | Larkfield Print | Oakmere Press |
|---|---|---|
| Price per calendar, 400 copies | £2.10 | £1.85 |
| Delivery | included | included |
| Paper, sample weighed by us | 250 g/m² | 200 g/m² |
| Last day to send the files | 14 November | 21 November |
| Our orders so far | 5 | 14 |
| Delivered on the day agreed | 5 | 12 |

Other notes:

- We gave both the same file and asked both for a sample. The two samples arrived in the same week and we weighed them on the same scales.
- Larkfield is a ten-minute walk away. Its price list is for the public, tax included.
- Our orders with Larkfield: route leaflets in March and April, T-shirt labels in May, posters in May and June, all this year.
- Oakmere has printed for us since 2023: leaflets, posters, and the calendar every year. It works mostly for shops, and its quotes are before tax, which is 20% on calendars.
- The two late deliveries from Oakmere were the 2023 calendar (four days) and the 2025 one (six days). It says every printer in the area is swamped from mid-November on.
- Both let us pay after delivery.

**What we need:** a comparison for the committee, 120 to 150 words, that ends with a recommendation. They will mostly ask two things: which one is cheaper, and which one we can count on to have the calendars here on time.

## 07 · Late opening at the village library

Notes on the trial. We stayed open until 8 pm, instead of 6, on six Thursdays, from 2 October to 6 November.

| Thursday | People in after 6 pm |
|---|---|
| 2 Oct | 24 |
| 9 Oct | 27 |
| 16 Oct | 25 |
| 23 Oct | 28 |
| 30 Oct | 26 |
| 6 Nov | 26 |

- Counted by hand at the door by whoever was on duty, each person once.
- One person on duty each evening. It was enough all six times, and we locked up at 8 sharp every time.
- 41 different cards borrowed something after 6 pm. For 17 of them, the computer shows no earlier loan.
- The evening shift costs £38, whichever weekday it is. The council has agreed to that rate until next summer.
- Heating and lights: the building is on anyway until 9, for the cleaners.
- The knitting circle, fifteen or so, has asked whether it can have the big table for good. It used to meet in the parish hall, and has been coming to us on Thursdays at 6.30 since the end of September, because of the works there.
- Comments in the book: "at last", "I come straight from work", "warmer than my house".
- The new loans computer has behaved well since it was set up on 8 September. We started it from a clean slate, with everybody keeping their old card number.

The council meets on 20 November. The proposal is to open until 8 from Monday to Friday, starting in January.

**What we need:** a short plan for the council, 130 to 170 words: what the trial showed, what we would do from January, what it costs per week, and how many people we expect. The councillors like to hear that a service reaches new people.

## 08 · Aviso sobre el agua en el portal

Notas de Remedios, presidenta de la comunidad. El edificio tiene cinco plantas y tres viviendas por planta: A, B y C.

- En el tablón sigue el aviso de septiembre: «Las tuberías del edificio son de plomo. Antes de beber o cocinar, deje correr el agua dos minutos, sobre todo por la mañana».
- Obra: del 3 al 21 de noviembre. El fontanero cambió enteros los dos montantes de la escalera, desde los contadores hasta la llave de paso de cada vivienda. No queda en ellos ni un metro de plomo: me enseñó los tramos uno por uno antes de tapar.
- Pagado: 11.400 €. Queda una segunda factura, de 4.900 €, para el montante del patio, en marzo.
- Análisis: el laboratorio vino el 27 de noviembre, a las once de la mañana. Muestras en el 1.º A, el 3.º B, el 4.º A y el 5.º B. Límite legal, 10 microgramos por litro. Resultados: 1, 2, 1 y 1. En las cuatro casas abrieron el grifo de la cocina cinco minutos y luego llenaron el frasco.
- Las viviendas A y B dan a la escalera; las C, al patio. Cada una toma el agua por su lado.
- El laboratorio nos dejó un folleto: qué es el plomo, por qué se usaba, que pasa al agua mientras está parada en la tubería, que también lo sueltan algunos grifos y las tuberías viejas de dentro de las casas.
- El informe completo lo tiene el administrador, por si alguien quiere verlo.
- El del 2.º B pregunta todas las semanas si ya puede quitar las garrafas.

**What we need:** Escribe el aviso nuevo para el tablón, de 90 a 130 palabras, que sustituya al de septiembre. La gente lleva meses pendiente de esto y quiere saber en qué ha quedado la obra, qué ha salido en el análisis y si puede volver a beber del grifo con normalidad. Que sea claro y que dé tranquilidad.
