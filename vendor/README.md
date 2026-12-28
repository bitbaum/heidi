# A package carried along for a while

`bitbaum-adminkit-0.11.0.tgz` is `@bitbaum/adminkit` 0.11.0, packed from
[bitbaum/kits](https://github.com/bitbaum/kits) at `d8542ab` the way its release
does it (`pnpm pack`). npm does not trust the GitHub job for this package yet
([kits#166](https://github.com/bitbaum/kits/issues/166)).

Once `npm view @bitbaum/adminkit version` says 0.11.0 or later, take it from
there again and delete this folder:

    pnpm add @bitbaum/adminkit@^0.11.0
