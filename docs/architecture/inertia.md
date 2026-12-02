# Inertia conventions

Inertia is the default browser contract. Page navigation and business mutations use typed Inertia calls. Standalone HTTP is kept for interactions that need a structured local response and for machine callers.

These conventions apply to `apps/web/app/*/controllers`, `apps/web/app/shared/middleware/inertia_middleware.ts`, and `apps/web/inertia/`. See [the application architecture](application.md) for the `app/` and `src/` boundary.

## Pages and layouts

Page components live under `apps/web/inertia/pages/` and use the component name passed to `inertia.render`. Keep page props explicit and serializable. Pages compose design-system components and presentation state; business decisions belong to Queries and Actions in `src/`.

Layouts persist across navigation and receive presentation data only. Dialogs are local design-system components, not routed modals. A dialog that edits a record uses the record already in the page props; a dialog that needs large or expensive data loads it as an optional prop.

## Navigation and URL state

Use the generated route registry with typed `Link`, `Form`, and router visits from `@adonisjs/inertia/react`. When a component needs a URL string, build it with `urlFor` from `inertia/client.ts`. Do not build internal URLs with template strings in pages or controllers. Controllers redirect with `response.redirect().toRoute(name, params)`.

The URL is canonical for state someone may want to reload or share, such as a selected tab or a filter. Change it through Inertia's router, never through `window.history`. Background reloads, such as polling, pass `preserveUrl: true` so they do not undo a navigation the user made while they ran.

A same-component GET visit should request only the dependent props, preserve local state and scroll when appropriate, use server closures so omitted props are not evaluated, and ignore stale responses.

Prefetch selectively and with a short lifetime, for example on hover of a row. Do not prefetch every link on mount.

## Shared and page props

Shared props are the small set every page needs: the user, validation errors, and flash messages. Do not share page-specific collections or aggregates. Authorization data always comes fresh from the server.

Inertia calls `share()` on every request: each visit, each deferred group, each optional prop, and each poll. Everything `share()` awaits runs each time. A partial reload skips a shared read only when `share()` returns it as a closure. Keep shared reads few and small, and start independent reads together with `Promise.all`.

Choose how a page prop loads by its role:

| Kind     | Use when                                                                                                        |
| -------- | --------------------------------------------------------------------------------------------------------------- |
| Eager    | Identity, authorization, page structure, the primary action, or the first useful render depends on it.          |
| Deferred | The page normally needs it, but the primary task can start first. Group only data with the same server work.    |
| Optional | A tab, dialog, or lower section may never be viewed. Request it when it opens or becomes visible.               |
| Once     | Stable server reference data reused across visits, with an expiration and an invalidation path after mutations. |

Everything a controller awaits before `inertia.render` runs again for each deferred group, optional prop, and poll. Await before `render` only what decides the request, such as authorization and the read that throws when the record is missing, and read the rest inside the props that need it.

## Forms, outcomes, and redirects

Use typed `Form`, `useForm`, or router submissions for business mutations. Each independently submitted form on a page with several forms has its own `errorBag`. A failed form keeps its non-sensitive values; a dialog closes only after the redirect of a successful submission completes.

Controllers follow Post/Redirect/Get:

1. authorize delivery access;
2. validate transport input with VineJS;
3. invoke the public Action, which owns its transaction;
4. map every expected `Result` error to a field error, a flash error, or a status page;
5. flash stable feedback when needed;
6. redirect to the canonical page with `toRoute`.

Map an error to its field with `session.flashInputErrors()` when the user can fix it in that field. Use a flash error for an outcome no single field owns. Prefer an explicit route over `redirect().back()`, which depends on the `Referer` header; keep `back()` for a form offered on several pages, with `withQs()` so the page keeps its query string.

Never answer an Inertia request with a plain-text or empty body: Inertia shows it in an error modal. Throw for a missing record so the exception handler renders the not-found page, and flash and redirect for an expected business refusal.

A mutation that sends the user to another origin, such as a payment page, answers with `inertia.location(url)`. A PUT, PATCH, or DELETE route redirects with `303 See Other`.

Reserve optimistic updates for reversible local state that changes no business aggregate.

## Polling

A page may poll while it displays a long operation that is still running. Polling starts only while the displayed state is not terminal and stops at the terminal state, reloads only the dependent props with `only`, hides the progress bar, and waits a few seconds between requests. Do not add global refreshes or poll pages that show no running operation.

## Local JSON with `useHttp`

Use `useHttp` from `@adonisjs/inertia/react` only when an interaction needs a structured local response without navigation, such as revealing a secret once. Prefer the route-aware form, `useHttp({ route, routeParams }, data)`, which handles the CSRF token and validation errors. Do not call `fetch` by hand for application routes.

The controller returns the success value, so the registry types the response. It refuses with `response.abort({ error }, status)` and sets `Cache-Control: no-store` for sensitive values. A revealed value must never enter page props, flash, or Inertia history.

## Wire format

- Timestamps are ISO 8601 UTC strings.
- Enum-like values travel as stable names, with a separate label when the page shows one.
- Transformers in `app/*/transformers` define the browser-visible shapes.

Do not send domain objects, identifier value objects, exception details, or secrets in props or JSON.

## Errors

VineJS returns the first useful message per field into the form's error bag. Expected business outcomes carry stable error types from the Action; delivery attaches each one to its field or flashes it.

Navigation errors follow the Inertia contract: 401 redirects to login, 404 renders the not-found page, and 5xx renders the server error page in production while other environments keep the debug page. Technical details go to logs, never to props or flash.

## SSR and hydration

SSR is disabled in `apps/web/config/inertia.ts`. Write every page as if it could render on the server: do not read browser-only APIs such as `window`, `document`, or `localStorage` during render; read them in effects or through `useSyncExternalStore` with a server snapshot, and read URL state from `usePage().url`. Keep `inertia/app.tsx` and `inertia/ssr.tsx` structurally equivalent (same providers and layout), so enabling SSR for a page, with the `ssr.pages` allowlist, causes no hydration mismatch.

## Browser state and security

`config/inertia.ts` encrypts Inertia history, and the login and sign-up pages clear it, so after logout the back button cannot decrypt pages of the previous session. Use remembered state only for non-sensitive drafts that must survive history navigation. Never remember passwords, tokens, revealed values, or security decisions.

## Verification checklist

For each page or interaction, verify the affected subset:

- generated route, page, prop, form, and `useHttp` types;
- eager, deferred, optional, and once ownership and invalidation;
- canonical URL state, partial reloads, and stale responses;
- what the controller awaits before `render`;
- polling starts and stops with the operation state;
- form error bags, flash, and redirect;
- authentication and authorization, allowed and denied;
- Inertia status pages instead of raw responses;
- no sensitive data in props, flash, or remembered history.
