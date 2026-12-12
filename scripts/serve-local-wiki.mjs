// Zensical rebuilds individual HTML pages during live preview. Reapply the
// static publisher to the isolated local projection after each batch.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, watch } from "node:fs";
import { localProjection, publishLlms } from "./publish-llms.mjs";

const site = localProjection.siteDirectory;
mkdirSync(site, { recursive: true });
let timer;
function schedule() {
  clearTimeout(timer);
  timer = setTimeout(() => {
    if (!existsSync(`${site}/index.html`)) return;
    try {
      publishLlms(process.cwd(), localProjection);
    } catch (error) {
      // A multi-page rebuild can briefly remove a target. The next emitted
      // page triggers another pass. The live verification gate checks HTTP.
      console.error(`Local discovery incomplete: ${error.message}`);
    }
  }, 200);
}
const watcher = watch(site, { recursive: true }, (_, file) => {
  if (!file || /(?:^|[/\\])(?:index\.html|llms\.txt)$/.test(file)) schedule();
});
const renderer = spawn("uv", ["run", "zensical", "serve", ...process.argv.slice(2)], { stdio: "inherit" });
schedule();
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => renderer.kill(signal));
renderer.on("close", code => {
  watcher.close();
  clearTimeout(timer);
  process.exitCode = code ?? 1;
});
