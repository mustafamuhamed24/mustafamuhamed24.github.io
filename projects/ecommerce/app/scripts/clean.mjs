// Removes the previous build (index.html + assets/) from projects/ecommerce/
// so stale hashed files do not pile up. The app/ source folder is never touched.
import { rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "..", "..");

for (const target of ["index.html", "assets"]) {
  await rm(join(out, target), { recursive: true, force: true });
}
