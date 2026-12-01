# Site moderator access SOP

Current as of November 30, 2026. Use this SOP to add, remove, or audit **site**
moderators. Follow [deployment architecture](DEPLOYMENT_ARCHITECTURE.md) and
[deployment workflow](DEPLOYMENT_WORKFLOW.md) for release authorization and
execution. Older owner-setup and Pages configuration records are historical.

## How access works

The API Worker reads `MODERATOR_PLAYER_IDS`, a comma-separated list of `players.id`
values. Membership grants site reports, account suspension/restoration, message
and discussion moderation, and aggregate analytics. There is no analytics-only
role or site UI for appointing moderators. Group owner/admin/member roles are
separate. Only active, signed-in accounts can use moderator APIs.

Moderator status is **not a database column**. The queries below identify and
audit accounts; SQL does not grant or revoke moderator access. Do not delete an
account, change its status, or edit group memberships to remove moderator rights.

## Select the environment

| Environment | API Worker | D1 database | Website |
| --- | --- | --- | --- |
| Production | `opencourts-api-production` | `opencourts-courts` | `https://opencourts.us` |
| Preview | `opencourts-api-preview` | `opencourts-dev` | `https://feature-play-together.opencourts.pages.dev` |

Production D1 ID: `56c414b7-aca5-429b-acfa-b9e8e87b052b`.
Preview D1 ID: `cae4849c-3e99-4945-9d70-bef7b48707ce`.

A person may have different player IDs in each environment. Look up each account
in its own database. Never copy Production accounts or credentials into Preview.

## Read-only account queries

In Cloudflare, open the target D1 database and its Console. Replace the example
email/ID values before running queries. In SQL string literals, represent an
apostrophe as two apostrophes, for example `o''brien@example.com`.

### 1. Find an account by email

```sql
SELECT DISTINCT p.id AS player_id, p.display_name, p.status,
       i.provider, i.email, i.email_verified,
       datetime(p.created_at / 1000, 'unixepoch') AS registered_at_utc
FROM players p
JOIN auth_identities i ON i.player_id = p.id
WHERE LOWER(i.email) = LOWER('person@example.com')
ORDER BY p.id, i.provider;
```

A linked Google/Apple account can produce multiple rows with the same player ID.
If multiple **different** player IDs match, confirm which account the person uses
before proceeding. Apple may store a private relay email; some identities have
no email. An empty result is not permission to create or guess an ID. Ask the
person to sign in and confirm their account. While signed in, they can open
`/api/auth/me` on the target website and privately provide `player.id`; they must
not share session cookies, bearer tokens, or the full response containing CSRF data.

### 2. Confirm the exact player ID and linked emails

```sql
SELECT p.id AS player_id, p.display_name, p.status,
       GROUP_CONCAT(DISTINCT i.email) AS linked_emails,
       datetime(p.created_at / 1000, 'unixepoch') AS registered_at_utc
FROM players p
LEFT JOIN auth_identities i ON i.player_id = p.id
WHERE p.id = 'confirmed-player-id'
GROUP BY p.id, p.display_name, p.status, p.created_at;
```

For an addition, confirm the returned ID belongs to the intended person and
`status` is `active`. Restoring a suspended account is a separate moderation
decision; adding its ID to the list does not restore sign-in.

### 3. Audit the configured moderator list

First read the **live target API Worker's** `MODERATOR_PLAYER_IDS` setting.
Replace the example rows below with one row per ID from that setting. Remove or
add `VALUES` rows as needed. Keep at least one verified owner moderator when
performing ordinary access changes.

```sql
WITH configured_moderators(player_id) AS (
  VALUES ('existing-moderator-id-1'), ('existing-moderator-id-2')
)
SELECT m.player_id, p.display_name,
       COALESCE(p.status, 'account missing') AS account_status,
       GROUP_CONCAT(DISTINCT i.email) AS linked_emails
FROM configured_moderators m
LEFT JOIN players p ON p.id = m.player_id
LEFT JOIN auth_identities i ON i.player_id = m.player_id
GROUP BY m.player_id, p.display_name, p.status
ORDER BY m.player_id;
```

This audits the IDs you supply; it does not discover Worker settings from SQL.
Review missing or disabled accounts and resolve stale IDs deliberately. Keep email
results private; do not commit them or paste them into public release logs.

### 4. Total registered accounts (optional)

```sql
SELECT COUNT(*) AS registered_accounts FROM players;
```

This includes suspended accounts and excludes deleted accounts. Count players,
not sign-in identities, to avoid double counting linked providers.

## Add a site moderator

1. Obtain owner approval identifying the environment and intended account.
   Have the person register and sign in to that environment first.
2. Run queries 1 and 2. Confirm identity and active status.
3. Read and privately record the current live target API Worker's complete
   `MODERATOR_PLAYER_IDS` value as the configuration rollback point. Record its
   active version ID. Do not rely on a historical list in a document.
4. Append the confirmed ID once, preserving every existing approved ID:

   ```text
   existing-id-1,existing-id-2,new-player-id
   ```

5. Apply the setting through one of the release paths below and reconcile the
   repository configuration. Do not change the Pages project setting.
6. Complete the verification steps and record the approved access change.

## Remove a site moderator

1. Obtain owner approval identifying the environment and exact player ID. Use
   query 2 and the live list to confirm the target. Preserve the remaining
   moderators and at least one verified owner account.
2. Privately record the old list and active Worker version for recovery.
3. Remove only that exact ID from `MODERATOR_PLAYER_IDS`. For example:

   ```text
   existing-id-1,existing-id-2,departing-id
   ```

   becomes:

   ```text
   existing-id-1,existing-id-2
   ```

4. Apply the setting through one of the release paths below and reconcile the
   repository configuration so a later deploy cannot regrant access.
5. Verify the removed account is denied moderator APIs. A retained normal account
   stays signed in and can still use ordinary player features. Moderator checks
   use the current Worker list on each request; removing access does not revoke
   login sessions or undo already-completed actions. If account suspension is
   also intended, handle it separately through the moderation UI after removing
   moderator access. The API protects current moderators from suspension.

## Apply the setting and keep configuration synchronized

A moderator-list edit is a live API configuration change and needs explicit
approval for the target environment. This SOP itself authorizes no live change.
No D1 write, migration, website publish, scheduler release, or native release is
needed for adding/removing moderator rights.

### Cloudflare dashboard: configuration-only change

1. Go to **Workers & Pages**, select the exact API Worker from the environment
   table, then **Settings → Variables and Secrets**. Use the runtime setting,
   not build variables or the Pages project's settings.
2. Edit `MODERATOR_PLAYER_IDS` as a plain text variable. If absent, create it
   using the approved complete list. Save/deploy the configuration change as
   prompted by Cloudflare. Preserve other variables, bindings and secrets.
3. Update the corresponding `env.production.vars.MODERATOR_PLAYER_IDS` or
   `env.preview.vars.MODERATOR_PLAYER_IDS` in `backend/wrangler.jsonc` to exactly
   match the approved live list. Commit this API configuration change separately
   from web/native work. Do not add raw email query results to the commit.
4. `keep_vars: true` does **not** protect an edited dashboard value from an old
   value explicitly declared in the Wrangler configuration. Reconcile config
   promptly. Until reconciled, block any deployment containing the stale list.

Changing a dashboard variable creates a new Worker configuration/version. It does
not require rebuilding website assets or uploading unrelated API source.

### Repository-driven Worker release

Use the canonical [API release workflow](DEPLOYMENT_WORKFLOW.md#api-migration-and-other-backend-changes).
Work from a clean checkout of the reviewed API revision. Edit only the approved
environment's list; compare it against the current live value before deployment.
Review/commit the change and run:

```sh
npm run typecheck:api
```

After authorization for the separate Preview operation:

```sh
npx wrangler deploy --env preview --config backend/wrangler.jsonc
```

After Preview review and explicit Production API/configuration authorization:

```sh
npx wrangler deploy --env production --config backend/wrangler.jsonc
```

These commands release API code as well as configuration. Never deploy an
unreviewed feature checkout just to change a moderator list. Preview uses its own
approved account IDs; do not overwrite its list with Production IDs for testing.
Keep API/configuration commits out of the Pages-only main release branch.

## Verify and record the change

1. Confirm the live target Worker setting equals the approved list. Query 3 can
   audit that list against the database. Database results alone cannot confirm
   the live Worker setting.
2. Have the affected person refresh `/play-together/players` on the target site.
   For an addition, Site moderation and Analytics should appear. For removal,
   moderator tools should disappear after refresh.
3. In that person's own signed-in browser, open `/api/players/blocks` and inspect
   `moderator`: `true` after addition, `false` after removal. This response may
   contain personal blocking data; do not publish the full response.
4. Open `/api/players/moderation/analytics` in the same browser. An active
   moderator receives HTTP 200 with aggregate counts. A signed-in nonmoderator
   receives HTTP 403; a signed-out/invalid-session request receives HTTP 401.
   Verifying a removed user's permissions requires their session; do not
   impersonate them or treat the operator's moderator session as proof.
5. Confirm an existing approved owner moderator still has access and
   `/api/auth/me` remains healthy. Do not suspend an account as a verification test.
6. Record date, approver/operator, environment, add/remove action, player ID,
   resulting Worker version, config commit, and verification outcome in the
   private operational record. Record no email addresses or authentication data.
   Grant/revoke operations change configuration; they do not create entries in
   the site's account suspension/restoration history.

For an accidental edit, restore the recorded prior list only after approval of
that recovery action, reconcile repository config, and verify again. Avoid a
whole-Worker rollback just to fix one ID: older versions may contain obsolete
access lists or API behavior. Do not restore database data for an access-list edit.

Cloudflare reference: [Worker environment variables](https://developers.cloudflare.com/workers/configuration/environment-variables/).
