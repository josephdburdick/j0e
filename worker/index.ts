import { handleEvent } from "./events.ts"
import { servePost } from "./posts.ts"
import { type Env, handleStart } from "./start.ts"

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url)
    if (pathname === "/api/start") return handleStart(request, env)
    if (pathname === "/api/event") return handleEvent(request, env)
    if (pathname.startsWith("/posts/")) return servePost(request, env.ASSETS)
    return env.ASSETS.fetch(request)
  },
}

export default worker
