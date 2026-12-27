/* Vercel adapter for the AI help chat.

   Netlify serves the live domain. This runs the SAME function body on the Vercel
   copy: netlify/functions/chat.js stays the single source of truth, and this file
   only translates Vercel's (req, res) into the Netlify event shape.

   Endpoint: /api/chat  (same path the site already calls, so no client change)
*/
const { handler } = require("../netlify/functions/chat.js");
const { toEvent, send } = require("./_adapter.js");

module.exports = async (req, res) => send(res, await handler(toEvent(req)));
