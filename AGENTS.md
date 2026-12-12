<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Keep the requested single scrolling website at `/`, with same-page section anchors, so navigation matches the landing-page experience.
- Centralize outbound WhatsApp and Maps URLs in `src/lib/contact.ts` so every contact uses the same destination and message.
- Venue photos come from the owner's Google Maps listing, bundled as files in src/assets (not CDN pointers, which break on Vercel hosting) with a visible Google Maps credit; label any non-venue imagery as illustrative.
- Use global semantic tokens and shared Button variants for visual styling so the site stays consistent.
- Keep hero photo navigation in a dedicated Embla slideshow with bundled venue images so touch navigation and external hosting remain supported.
- Booking requests use public server functions with publishable-key clients; visitors get insert-only table access and availability through the safe RPC so customer data stays private.

- Centralize package prices, capacities, date grouping and the per-request cleaning fee in booking-pricing.ts; share validation with the server schema to keep calendar estimates and requests consistent.
- Render the information section in venue-information.tsx using shared booking prices and capacities so the public table stays aligned with scheduling.
