// Runs `next dev` / `next start` on the first free port from 3200 up, so this
// project never competes for port 3000. Set PORT to force a specific one.
import { spawn } from "node:child_process"
import { createRequire } from "node:module"
import net from "node:net"

const FIRST_PORT = 3200
const LAST_PORT = 3299

const [command, ...args] = process.argv.slice(2)

function isFree(port) {
  return new Promise((resolve) => {
    const server = net.createServer()
    server.once("error", () => resolve(false))
    server.listen(port, () => server.close(() => resolve(true)))
  })
}

async function findPort() {
  if (process.env.PORT) return process.env.PORT
  for (let port = FIRST_PORT; port <= LAST_PORT; port++) {
    if (await isFree(port)) return String(port)
  }
  throw new Error(`No free port between ${FIRST_PORT} and ${LAST_PORT}`)
}

const port = await findPort()
const nextBin = createRequire(import.meta.url).resolve("next/dist/bin/next")
const child = spawn(
  process.execPath,
  [nextBin, command, "--port", port, ...args],
  { stdio: "inherit" },
)

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => child.kill(signal))
}
child.on("exit", (code) => process.exit(code ?? 0))
