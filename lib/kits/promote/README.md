# Promote: one small step at a time

For somebody who has never sold anything. A product passes its **places** (a
country, a city) as data; each has steps with the words to send, their meaning
in the reader's language, the pages to open, and answers to what people say.

- `model.ts`: the shapes. `L` is the set of languages the back office is
  written in; a missing translation is a type error.
- `steps.ts`: which step is next, from what was done (`nextStep`): first every
  step once, in order, then the one waiting longest.
- `send.ts`: links that open the sender's own WhatsApp, Telegram, messages or
  mail with the text in it. Nothing is sent by the product.

It imports nothing from the app it lives in (`kit.test.ts`), so it can move to
a package. A new country is a new place file, no code.
