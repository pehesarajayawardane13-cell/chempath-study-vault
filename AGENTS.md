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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Orders, slips and the product file are reached only through server functions in `src/lib/*.functions.ts` using the admin client; the browser never queries those tables or buckets directly. Why: customers have no accounts, so the server is the only gate.
- Every admin server function checks `has_role` on the server; the `/admin` page's own check only decides what to show. Why: the page guard is not a security boundary.
- All interface text goes in the `en`/`si` dictionary in `src/lib/i18n.tsx`; product and bank values live in `src/lib/product.ts`. Why: one place to edit wording and business values.
- Download rules (who may open the file, limits) live in `src/lib/order-rules.ts` and in the `consume_download` database function, with tests in `src/test/order-rules.test.ts`.
