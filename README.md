# RxVerify

Check a medicine pack against the NAFDAC register before you take it.

Take a photo of the pack. RxVerify reads the NAFDAC registration number, product name, manufacturer and expiry date, lets you correct anything it misread, then compares those details with a copy of the [NAFDAC Greenbook](https://greenbook.nafdac.gov.ng), the agency's public list of registered drugs.

The main thing it catches is a **borrowed number**: falsified packs often print the registration number of a real product. A plain number lookup says that number is valid. RxVerify also checks that the number belongs to the product named on the pack, and points out when the pack's product is registered under a different number.

## What gets checked

| Check              | Result                                                                                                                          |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| NAFDAC number      | Is the number on the register?                                                                                                  |
| Register status    | Is the entry active or inactive?                                                                                                |
| Registration dates | Has the registration lapsed?                                                                                                    |
| Product name       | Does the number belong to the product named on the pack? Fuzzy match, so "Tabs" vs "TABLETS" or a misread letter don't trip it. |
| Manufacturer       | Does the pack's manufacturer match the register's manufacturer or applicant?                                                    |
| Pack expiry        | Is the pack past its expiry date, or close to it?                                                                               |

The verdict is one of: **Matches the register**, **Mostly matches, with warnings**, **Details don't match** (including a borrowed number or an expired pack), or **Not found on the register**.

A match means the details agree with the register. It doesn't prove the pack is genuine, because a careful counterfeiter can copy every printed detail. The app says this on every result.

## Stack

- Next.js 15 (App Router), TypeScript, Tailwind CSS 4
- Google Gemini (vision) to read the pack photo into structured fields
- Register data: Apify actor [`a-g-d/ng-nafdac`](https://apify.com/a-g-d/ng-nafdac), imported into `data/greenbook.json` (about 7,500 drugs, a few MB, loaded in memory on the server)
- Vitest, ESLint, Prettier, GitHub Actions CI

## Run it locally

```bash
npm install
cp .env.example .env.local   # then fill in the keys
npm run fetch:greenbook -- --max 50   # small test download, see below
npm run dev
```

Open http://localhost:3000.

Keys in `.env.local`:

- `GEMINI_API_KEY`: from https://aistudio.google.com/apikey. Needed for photo reading. Typing the number in works without it.
- `APIFY_TOKEN`: from Apify Console > Settings > API & Integrations. Only needed to download the register.

## Get the register data with Apify

```bash
npm run fetch:greenbook -- --max 50      # test run: 50 products, costs a few cents
npm run fetch:greenbook                  # full run: all registered drugs
npm run fetch:greenbook -- --all-categories   # also devices, vaccines, herbals, veterinary
```

This starts the actor, waits for it to finish, saves the raw results to `data/raw/` (git-ignored) and writes the trimmed `data/greenbook.json`. The actor charges per product record, so check the price on its Apify page and your account credit before the full run.

If you already downloaded an export from the Apify Console (JSON or CSV), import it directly:

```bash
npm run import:greenbook -- path/to/dataset.json
```

Commit `data/greenbook.json`: the deployed app reads it at runtime.

## Deploy on Vercel

1. Push the repo to GitHub, including `data/greenbook.json`.
2. Import it in Vercel.
3. Add `GEMINI_API_KEY` under Settings > Environment Variables.
4. Deploy.

## Tests and checks

```bash
npm test             # unit tests
npm run lint         # ESLint
npm run format       # Prettier (format:check to only check)
npm run typecheck    # TypeScript
```

GitHub Actions runs all of these plus a production build on every push and pull request (`.github/workflows/ci.yml`).

The tests cover number cleaning, expiry date parsing in the formats printed on packs, fuzzy name matching, both Apify export formats (JSON and CSV), and each verdict. They use made-up products with `Z`-prefixed numbers, not real register entries.

## Limits

- The register copy is only as fresh as the last import. A newly approved product may show as "not found"; the app says so rather than calling it fake.
- The Greenbook lists drugs. Food, water and cosmetics registered with NAFDAC aren't covered.
- Photo reading can misread blurry or curved text, which is why every field can be edited before the check.

## What's next

- Scan the pack's barcode and compare the product code with the register.
- Let pharmacists report suspect packs, and show a warning when a number has many recent reports.
- Store photos offline and check later on poor connections.
- Pull in NAFDAC's public alerts on falsified products and flag matching batch numbers.

## Project layout

```
app/page.tsx                 Home page (animated hero, how it works, result key)
app/check/page.tsx           Photo flow: read the pack, confirm the fields
app/result/[nrn]/page.tsx    Result: checks, register entry, receipt
app/api/extract/route.ts     Photo -> fields (Gemini)
app/api/verify/route.ts      Fields -> verdict (JSON API)
components/landing/          Hero, capsule animation, verify form, sections
components/check/            Photo flow
components/result/           Receipt, edit-details form
lib/verify.ts                The checks and the verdict
lib/match.ts                 Fuzzy name matching
lib/nrn.ts                   Registration number cleaning
lib/expiry.ts                Expiry date parsing
lib/store.ts                 Loads data/greenbook.json
scripts/fetch-greenbook.ts   Runs the Apify actor
scripts/import-greenbook.ts  Turns an Apify export into data/greenbook.json
```

RxVerify is an independent project and is not run by or affiliated with NAFDAC. Register data comes from the NAFDAC Greenbook via Apify.
