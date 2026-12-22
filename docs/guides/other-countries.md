---
title: Addresses of other countries
section: how-to
order: 23
description: The eleven country modules, with examples.
---

## Country modules

Australia, France, Germany and the United Kingdom are modules of their own, so they cost only the callers who import them. Each has
its own parser, validator, formatter and comparer, and a module object to hand to `parseLocation` and
`validateAddress`, which then read its addresses beside the US, Canadian and Japanese ones:

```js
import { parseLocation, validateAddress } from "@johnmorrisdotca/address-plus";
import { australia } from "@johnmorrisdotca/address-plus/au";
import { france } from "@johnmorrisdotca/address-plus/fr";
import { germany } from "@johnmorrisdotca/address-plus/de";
import { unitedKingdom } from "@johnmorrisdotca/address-plus/gb";

const countries = [australia, france, germany, unitedKingdom];

parseLocation("3/12 Smith St, Parramatta NSW 2150", { countries });
// { secUnitType: 'Unit', secUnitNum: '3', number: '12', street: 'Smith', type: 'St',
//   city: 'Parramatta', state: 'NSW', zip: '2150', zipValid: true, country: 'AU' }

parseLocation("Flat 2, Rose Court, 14 High St, Kingsbury, London NW9 0AA", { countries });
// { secUnitType: 'Flat', secUnitNum: '2', building: 'Rose Court', number: '14', street: 'High', type: 'Street',
//   locality: 'Kingsbury', city: 'London', zip: 'NW9 0AA', zipValid: true, nation: 'ENG', country: 'GB' }

parseLocation("Résidence Les Lilas, Apt 12, 4 bis av. des Écoles, 31000 Toulouse", { countries });
// { building: 'Résidence Les Lilas', secUnitType: 'Appartement', secUnitNum: '12', number: '4', numberExtension: 'bis',
//   type: 'Avenue', street: 'des Écoles', city: 'Toulouse', state: '31', zip: '31000', zipValid: true, country: 'FR' }

parseLocation("c/o Weber, Hinterhaus, Kastanienallee 4b, 10435 Berlin", { countries });
// { careOf: 'Weber', building: 'Hinterhaus', street: 'Kastanienallee', number: '4B', city: 'Berlin',
//   state: 'BE', zip: '10435', zipValid: true, country: 'DE' }

parseLocation("12 Smith St, Parramatta", { country: "AU", countries }); // the hint: read as Australian
validateAddress("1 Main St, Sydney VIC 2000", { countries }).warnings[0].message;
// 'Postcode 2000 belongs to NSW, not VIC'
```

With no hint, an address is Australian when it ends with a state and an Australian postcode (or `Australia`; after
`WA` the postcode must be Western Australia's, so `Seattle, WA 9810` stays American), and British when it holds a
postcode in Royal Mail's grammar near its end, or ends with the United Kingdom or a nation. A Canadian postal code is
never taken for a British one: it ends in a digit. A French address is told by its country at the end, a CEDEX, an arrondissement,
or a last line of a postcode whose number names a department and a commune (`75008 Paris`) beside a French type of voie (`rue`, `avenue`,
`chemin`), a box or a lieu-dit; a US ZIP code follows its state, so `New York, NY 10036` stays American. A German address is told
by Germany or Deutschland at its end, or a last line of a postcode and a place beside a street that ends in a German suffix
and is followed by its number (`Hauptstraße 12`, `Am Markt 5`), a Postfach or a Packstation: a French street begins with its
number, so the two never meet. Without `countries`, nothing changes. When the country is known, pass
it: the hint is the reliable path. [docs/COUNTRIES.md](../COUNTRIES.md) has the design, the detection rules, the
fields each country fills and where its data comes from.

## Australia

```js
import {
  formatAustraliaPost,
  getStatesForAustralianPostcode,
  parseAustralianAddress,
  validateAustralianAddress,
} from "@johnmorrisdotca/address-plus/au";

const address = parseAustralianAddress("Level 6, 51 Jacobson Street, Brisbane Qld 4000");
formatAustraliaPost(address).lines; // ['LEVEL 6 51 JACOBSON ST', 'BRISBANE QLD 4000']
formatAustraliaPost(parseAustralianAddress("Unit 3, 12 Smith St, Parramatta NSW 2150"), { unitStyle: "slash" }).lines;
// ['3/12 SMITH ST', 'PARRAMATTA NSW 2150']
getStatesForAustralianPostcode("2620"); // ['NSW', 'ACT']: Queanbeyan, and suburbs of Canberra
```

It reads a unit before a slash (`3/12`) or with its type (`Unit 3`, `U3`, `Shop 5`, `Suite 2.01`), a level (`Level 6`,
`L6`, `Ground Floor`), a lot (`Lot 12`), a range (`12-14`), a building's name, and the postal deliveries `PO Box`,
`GPO Box`, `Locked Bag`, `Private Bag`, `RMB`, `RSD`, `RMS`, `CMB`, `CMA`, `CPA`, `MS` and `Care PO`. Street types come
back as AS4590's abbreviations (`St`, `Pde`, `Cres`). The validator checks the postcode against Australia Post's
blocks for each state, and lets a postcode that crosses a border (from the Australian Bureau of Statistics' Postal
Areas, CC BY 4.0) pass with either state. The formatter writes Australia Post's layout: the last two lines in capitals,
the unit and level before the number.

## The United Kingdom

```js
import {
  formatRoyalMail,
  getNationFromUKPostcode,
  parseUKAddress,
  parseUKPostcode,
} from "@johnmorrisdotca/address-plus/gb";

formatRoyalMail(parseUKAddress("10 Downing St, London, sw1a2aa")).lines; // ['10 Downing Street', 'LONDON', 'SW1A 2AA']
parseUKPostcode("ec1a1bb"); // { postcode: 'EC1A 1BB', outward: 'EC1A', inward: '1BB', area: 'EC', district: 'EC1A', ... }
getNationFromUKPostcode("CH5 1AA"); // 'WLS': CH5 is in Wales, though most of CH is in England
parseUKAddress("12 Bath Street, St Helier JE2 4ST").country; // 'JE': Jersey uses Royal Mail's postcodes but is not the UK
```

It reads the parts of Royal Mail's Postcode Address File: a flat (`Flat 2`, Glasgow's `Flat 2/1`) or a named part of
a building (`Basement Flat`), a floor, the building's name, the number, a dependent thoroughfare, the thoroughfare (its
descriptor in full, `Street` for `St`), the dependent localities, the post town, a county and the postcode, wherever it
is written; `BFPO 105` and `GIR 0AA` too. The validator checks the postcode's grammar (the letters each place allows),
its area, and in Great Britain its district against Ordnance Survey's Code-Point Open (OGL v3; contains Royal Mail data
© Royal Mail copyright and database right 2026). Northern Ireland's districts are not in the open data, so a BT postcode
is checked to its area only.

## France

```js
import {
  formatLaPoste,
  getDepartmentFromFrenchPostcode,
  parseFrenchAddress,
  parseFrenchPostcode,
  validateFrenchAddress,
} from "@johnmorrisdotca/address-plus/fr";

const address = parseFrenchAddress("Chez Mme Martin, Apt 5, 2e étage, 15 bis rue d'Aboukir, Les Granges, BP 12, 69003 Lyon 3e");
formatLaPoste(address).lines;
// ['CHEZ MME MARTIN', 'APPARTEMENT 5 ETAGE 2', '15 BIS RUE D ABOUKIR', 'LES GRANGES', 'BP 12', '69003 LYON']
getDepartmentFromFrenchPostcode("20200"); // '2B': Corsica's 20 is split between 2A and 2B at 20200
parseFrenchPostcode("98714"); // { postcode: '98714', place: '987', country: 'PF', known: true }
validateFrenchAddress(parseFrenchAddress("12 rue de la Paix, 75099 Paris")).warnings[0].message;
// "Postcode 75099 is not in La Poste's base officielle"
```

It reads the lines of La Poste's layout: who the address is care of (`Chez`), an apartment or a door (`Appartement 12`,
`Apt 12`, `Porte 3`, `Bureau 21`), a floor (`3e étage`, `Rez-de-chaussée`), a staircase, an entrance, the building, the
residence or the zone (`Résidence Les Lilas`, `Bât. A`, `Zone industrielle Nord`), the number with its extension
(`12 bis`, `12 B`, `12-14`), the type of voie (first, as French has it: `rue`, `av.`, `bd`, `chemin`, `impasse`,
`rond-point`, and thirty more, in full in `type`) and its name, a lieu-dit, a box (`BP 12`, `CS 30001`, `TSA 90001`),
and the line of the postcode, the commune and its CEDEX or arrondissement (`75008 PARIS CEDEX 08`, `Lyon 3e`); `F-75008`
too. The overseas departments (971 to 976) read as France with their three-digit code in `state`; Monaco and the overseas
collectivities (Saint-Pierre-et-Miquelon, Saint-Barthélemy, Saint-Martin, Wallis-et-Futuna, French Polynesia, New
Caledonia) are La Poste's too and read with their own country codes. The validator checks the postcode against the 6,328
in La Poste's base officielle (Licence Ouverte 2.0), which names its department; it skips that check for an address with
a CEDEX, whose code the base does not list. The formatter writes La Poste's lines in capitals without accents or
punctuation (`keepAccents: true` keeps the accents). The 101 departments and their regions are INSEE's (Licence Ouverte
2.0). No commune name or street name of France is in the package: the commune beside a postcode is not checked against
it, and a street is whatever follows the type of voie.

## Germany

```js
import {
  formatDeutschePost,
  getStateFromGermanPostcode,
  parseGermanAddress,
  validateGermanAddress,
} from "@johnmorrisdotca/address-plus/de";

const address = parseGermanAddress("c/o Weber, Wohnung 12, 2. OG links, Straße des 17. Juni 5, 10623 Berlin");
formatDeutschePost(address).lines;
// ['c/o Weber', 'links', 'Wohnung 12', '2. OG', 'Straße des 17. Juni 5', '10623 Berlin']
getStateFromGermanPostcode("80331"); // 'BY': Bavaria
validateGermanAddress(parseGermanAddress("Hauptstraße 12, 00000 Berlin")).warnings[0].message;
// "Postcode 00000 is not in GeoNames' list for Germany"
```

It reads the lines of a German address: who it is care of (`c/o`, `z. Hd.`, `bei`), a part of the building (`Hinterhaus`,
`Haus B`, a firm's name), a flat (`Wohnung 12`, `Whg. 3b`), a floor (`2. OG`, `EG`, `3. Etage`, with its side), the street
and its house number after it (`Hauptstraße 12a`, `Berliner Str. 7-9`, `Am Markt 5`, `Platz der Republik 1`; the whole name
as written in `street`, since a German street's type is part of its name), a Postfach (`Postfach 12 34 56`) or a Packstation,
and the line of the postcode and the place (`D-10115 Berlin`, `Halle (Saale)`, `Leipzig OT Gohlis`). The postcode names the
Land in `state`. The validator checks the postcode against the 10,813 in GeoNames' list for Germany (Creative Commons
Attribution 4.0), which is not Deutsche Post's directory and not current to the day, so a postcode it does not list is
a warning. The formatter writes Deutsche Post's lines with no punctuation at the end of one, and a Postfach's number in pairs.
The sixteen Länder are kuni's, with their Japanese names. No place name or street name of Germany is in the package.

The corpora (`test-data/corpus/au/`, 266 cases, `test-data/corpus/de/`, 151, `test-data/corpus/fr/`, 196, and
`test-data/corpus/gb/`, 190, with libpostal's British, French and German fixtures written again as original addresses) are described in
[docs/TEST_COVERAGE.md](../TEST_COVERAGE.md).

## The Netherlands, Spain, Italy, New Zealand, India, South Korea and Brazil

`/nl`, `/es`, `/it`, `/nz`, `/in`, `/kr` and `/br` are modules in the same way, each with its own postcode table (Brazil's is state ranges), parser, validator, formatter and comparer. Korean addresses are read in Hangul and in Latin letters:

```js
import { parseLocation, validateAddress } from "@johnmorrisdotca/address-plus";
import { netherlands } from "@johnmorrisdotca/address-plus/nl";
import { spain } from "@johnmorrisdotca/address-plus/es";
import { italy } from "@johnmorrisdotca/address-plus/it";
import { newZealand } from "@johnmorrisdotca/address-plus/nz";

const countries = [netherlands, spain, italy, newZealand];

parseLocation("Keizersgracht 123A, 1015 CJ Amsterdam", { countries });
// { number: '123', numberExtension: 'A', street: 'Keizersgracht', city: 'Amsterdam',
//   zip: '1015 CJ', zipValid: true, country: 'NL' }
parseLocation("Calle de Alcalá, 42, 3º B, 28014 Madrid", { countries }).state; // 'M'
validateAddress("Via Roma 12, 20121 Milano RM", { countries }).warnings[0].message;
// 'Postcode 20121 is in MI, not RM'
```

The Netherlands' four-digit postcode areas come from CBS. Spain, Italy, New Zealand, India and South Korea use GeoNames (both CC BY 4.0, credited in [NOTICE.md](../../NOTICE.md)), since none of their postal services publishes a list as open data. A postcode missing from these lists gives a warning by default. [Country design and data sources](../COUNTRIES.md) covers detection, parsed fields and the limits of each table.
