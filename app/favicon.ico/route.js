/* Browsers and search engines ask for /favicon.ico directly; send
   them to the branding route, which serves the admin's uploaded
   favicon or the built-in default. */
export function GET(req){
  return Response.redirect(new URL('/api/branding/favicon',req.url),307);
}
