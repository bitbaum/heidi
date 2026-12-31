// What this product adds to the fleet's shared account journey (`ci.yml`,
// `integration-check-script` takes one file): recovery as a person sees it,
// then the back office, which only a signed-in person with a role can open.
import { run as recovery } from "./account-recovery.mjs";
import { run as manage } from "./manage.mjs";

export async function run(context) {
  await manage(context);
  await recovery(context);
}
