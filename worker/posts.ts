const PERMALINK = /^\/posts\/([a-z0-9]{6,20})\/?$/

/**
 * A post newer than the last build, or one whose page a failed fetch left
 * out, has no static page yet. Send its permalink to the timeline instead of
 * a 404: the live feed there renders the post and scrolls to it.
 */
export async function servePost(
  request: Request,
  assets: { fetch: (request: Request) => Promise<Response> },
): Promise<Response> {
  const response = await assets.fetch(request)
  const url = new URL(request.url)
  const rkey = url.pathname.match(PERMALINK)?.[1]
  if (response.status !== 404 || !rkey) return response
  return Response.redirect(new URL(`/posts#${rkey}`, url).toString(), 302)
}
