# Supabase database

Database schema, security rules and storage setup for the JOSTECAHAAN MOTORS
website, as ordered SQL migrations. **No secrets live here.** Never commit the
service-role (secret) key, an access token or a database password.

## Migrations

| File                                              | What it does                                                                                                                  |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `20261201000100_create_vehicle_tables.sql`        | `vehicles`, `vehicle_images`, `admins`: columns, constraints and indexes exactly as in the existing project                   |
| `20261201000200_create_is_admin_function.sql`     | `public.is_admin()`: true for users listed in `admins`; executable by `authenticated` only                                    |
| `20261201000300_enable_rls_policies.sql`          | RLS on all three tables; public reads published vehicles and their images; admins manage everything; `admins` has no policies |
| `20261201000400_create_vehicle_images_bucket.sql` | Public `vehicle-images` bucket (5 MB; JPEG, PNG, WebP) and four admin-only file policies                                      |
| `20261201000500_api_grants_and_housekeeping.sql`  | Table grants the website and administrator need; removes `TRUNCATE`, `REFERENCES`, `TRIGGER` from the API roles               |

0001 to 0004 are an exact baseline of the existing development project.
0005 is the first change. Multi-factor authentication (MFA) for administrators
will be a **separate future migration** (see checklist below).

Migrations never create users or admin records.

## Before running any CLI command

**Pinned CLI version.** Every command below uses `npx --yes supabase@3.1.0`.
Do not use a globally installed `supabase` command: its version may differ,
and older versions (v2) send a bare `db push` to the linked remote project.
The `--yes` after `npx` only lets npm download the CLI; it is **not** the
Supabase `--yes` flag.

**Local by default.** In CLI v3, `migration list`, `migration repair` and
`db push` act on a **local** database unless `--remote` is given. Every
remote command here therefore uses `--remote=<PROJECT_REF>` (always with
`=`; a bare `--remote` uses whichever project happens to be linked).

**Placeholders.** Replace `<PROJECT_REF>` (or `<NEW_PROJECT_REF>`) with the
project's reference ID, copied from the Supabase Dashboard → Project Settings
→ General → Project ID (also the part before `.supabase.co` in the project
URL). Keep the angle brackets out. `project_id` in `supabase/config.toml` is
only a local name, **not** the project reference.

**Sign in** (opens a browser; never paste access tokens or passwords into
files, chat or the command line):

```bash
npx --yes supabase@3.1.0 login
```

If a command asks for the project to be linked, `link` writes only to the
Git-ignored `supabase/.temp/` folder:

```bash
npx --yes supabase@3.1.0 link <PROJECT_REF>
```

**Never use** with a hosted project:

| Do not use                                | Why                                                                                                                                                                                                                                                                                                                                                                   |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--yes` on a `supabase` command           | Skips the confirmation prompt; answer every prompt yourself                                                                                                                                                                                                                                                                                                           |
| `SUPABASE_YES` set in your shell          | Same as `--yes`; `echo "$SUPABASE_YES"` must print nothing                                                                                                                                                                                                                                                                                                            |
| `--include-all`                           | Applies migrations out of order                                                                                                                                                                                                                                                                                                                                       |
| `--include-seed`, `--include-roles`       | This project has no seed or roles files                                                                                                                                                                                                                                                                                                                               |
| `-p <password>` / `--password <password>` | The password is saved in your shell history                                                                                                                                                                                                                                                                                                                           |
| `--remote` without `=<PROJECT_REF>`       | Uses whichever project is linked; may treat a version as the value                                                                                                                                                                                                                                                                                                    |
| `db push` without `--skip-vault`          | Would update Vault secrets from `config.toml`                                                                                                                                                                                                                                                                                                                         |
| `supabase config push` (any form)         | Copies the local `config.toml` settings to the live project, including Auth settings (e.g. sign-ups enabled, minimum password length, localhost redirect URLs), API and storage settings. `config.toml` holds local development defaults, not the live configuration. Change live settings only in the Dashboard. `db push --skip-vault` does not push these settings |

## Fresh project (new, empty project only)

Use this section **only** for a brand-new project with no tables. For the
existing project `jostecahaan`, skip to the next section.

1. Preview. The list must show all five migrations, 0001 to 0005:

   ```bash
   npx --yes supabase@3.1.0 db push --remote=<NEW_PROJECT_REF> --skip-vault --dry-run
   ```

2. Apply 0001 to 0005 in order (answer the confirmation prompt yourself):

   ```bash
   npx --yes supabase@3.1.0 db push --remote=<NEW_PROJECT_REF> --skip-vault
   ```

3. Run comparison queries 1 to 8 and confirm they match "Expected after
   0005" for query 7 and the stated results for the others.

## Adopting the existing project `jostecahaan` (no reset)

Its objects were created by hand, so 0001 to 0004 must be **recorded as
applied without running them**. Only 0005 is executed. Stop at the first
step whose result differs from what is expected.

0. In the Dashboard, confirm you are in the `jostecahaan` project and copy
   its reference ID. Confirm `echo "$SUPABASE_YES"` prints nothing.
1. Run comparison queries 1 to 8 below in the SQL Editor. Every result must
   match "Expected before 0005". Save the results (evidence and a fallback).
   Optionally check Database → Backups for what your plan provides.
2. Sign in (see "Before running any CLI command").
3. Check the migration history. Expected: the five local migrations listed,
   **none** recorded on the remote side. If any remote entry appears, stop.

   ```bash
   npx --yes supabase@3.1.0 migration list --remote=<PROJECT_REF>
   ```

4. Record the baseline as applied. This records the four versions in the
   migration history **without executing their SQL**; it does not touch your
   tables, data, functions, policies or storage. If the project has no
   migration history yet, the CLI may first create the `supabase_migrations`
   schema and its history table (`supabase_migrations.schema_migrations`);
   that is expected. Read the confirmation prompt and answer it yourself:

   ```bash
   npx --yes supabase@3.1.0 migration repair --status applied --remote=<PROJECT_REF> 20261201000100 20261201000200 20261201000300 20261201000400
   ```

5. Check again. Expected: 0001 to 0004 on both sides; 0005 local only.

   ```bash
   npx --yes supabase@3.1.0 migration list --remote=<PROJECT_REF>
   ```

6. Dry run. It must list **only** `20261201000500`; if it lists anything
   else, stop:

   ```bash
   npx --yes supabase@3.1.0 db push --remote=<PROJECT_REF> --skip-vault --dry-run
   ```

7. Apply 0005 (answer the confirmation prompt yourself):

   ```bash
   npx --yes supabase@3.1.0 db push --remote=<PROJECT_REF> --skip-vault
   ```

8. Post-checks:
   - `migration list --remote=<PROJECT_REF>` shows all five on both sides.
   - Query 7 matches "Expected after 0005".
   - Queries 5, 6 and 8 are unchanged from step 1.
   - Reading published vehicles with only the public (anon) key works.
   - A real public image URL from the `vehicle-images` bucket downloads.

   If anything is wrong, see "Rolling back 0005".

## Comparison queries and expected results

All are read-only.

**1. Columns**

```sql
select table_name, ordinal_position, column_name, data_type, is_nullable, column_default
from information_schema.columns
where table_schema = 'public' and table_name in ('vehicles','vehicle_images','admins')
order by table_name, ordinal_position;
```

Expected: `admins` 2 columns, `vehicle_images` 10, `vehicles` 26, with the
names, order, types, nullability and defaults in 0001.

**2. Constraints**

```sql
select conrelid::regclass as table_name, conname, pg_get_constraintdef(oid) as definition,
       condeferrable, condeferred
from pg_constraint
where conrelid in ('public.vehicles'::regclass, 'public.vehicle_images'::regclass, 'public.admins'::regclass)
order by 1, 2;
```

Expected (11 rows, all `condeferrable = false`, `condeferred = false`):
`admins_pkey`, `admins_user_id_fkey` (ON DELETE CASCADE);
`vehicle_images_pkey`, `vehicle_images_storage_path_key`,
`vehicle_images_vehicle_id_fkey` (ON DELETE CASCADE),
`vehicle_images_vehicle_id_position_key`;
`vehicles_pkey`, `vehicles_slug_key`, `vehicles_engine_cc_check` (`engine_cc > 0`),
`vehicles_mileage_km_check` (`mileage_km >= 0`), `vehicles_price_ksh_check` (`price_ksh >= 0`).

**3. Indexes**

```sql
select tablename, indexname, indexdef from pg_indexes
where schemaname = 'public' and tablename in ('vehicles','vehicle_images','admins')
order by 1, 2;
```

Expected (9 rows): `admins_pkey`; `vehicle_images_pkey`,
`vehicle_images_storage_path_key`, `vehicle_images_vehicle_id_position_key`,
`vehicle_images_vehicle_idx (vehicle_id)`; `vehicles_pkey`,
`vehicles_published_idx (is_published)`, `vehicles_slug_idx (slug)`, `vehicles_slug_key`.

**4. Triggers and helper functions**

```sql
select tgname from pg_trigger where tgrelid = 'public.vehicles'::regclass and not tgisinternal;
select proname from pg_proc where pronamespace = 'public'::regnamespace and proname = 'set_updated_at';
```

Expected: no rows from either query.

**5. `is_admin()` definition and who can run it**

```sql
select pg_get_functiondef('public.is_admin()'::regprocedure);
select has_function_privilege('anon', 'public.is_admin()', 'execute') as anon,
       has_function_privilege('authenticated', 'public.is_admin()', 'execute') as authenticated;
```

Expected: `LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO ''`, body as
in 0002; `anon = false`, `authenticated = true`.

**6. RLS status and policies**

```sql
select relname, relrowsecurity from pg_class
where relnamespace = 'public'::regnamespace and relname in ('vehicles','vehicle_images','admins');

select schemaname, tablename, policyname, permissive, cmd, roles, qual, with_check
from pg_policies where schemaname in ('public','storage') order by 1, 2, 3;
```

Expected: `relrowsecurity = true` for all three. Exactly 8 policies, all
PERMISSIVE, none on `admins`:

| Table           | Policy                                       | Command | Roles               |
| --------------- | -------------------------------------------- | ------- | ------------------- |
| vehicles        | Admins can manage vehicles                   | ALL     | authenticated       |
| vehicles        | Public can view published vehicles           | SELECT  | anon, authenticated |
| vehicle_images  | Admins can manage vehicle images             | ALL     | authenticated       |
| vehicle_images  | Public can view images of published vehicles | SELECT  | anon, authenticated |
| storage.objects | Admins can delete vehicle image files        | DELETE  | authenticated       |
| storage.objects | Admins can update vehicle image files        | UPDATE  | authenticated       |
| storage.objects | Admins can upload vehicle image files        | INSERT  | authenticated       |
| storage.objects | Admins can view vehicle image files          | SELECT  | authenticated       |

**7. Table privileges of the API roles**

```sql
select grantee, table_name, string_agg(privilege_type, ', ' order by privilege_type) as privileges
from information_schema.role_table_grants
where table_schema = 'public' and grantee in ('anon','authenticated')
  and table_name in ('vehicles','vehicle_images','admins')
group by 1, 2 order by 1, 2;
```

Expected **before 0005** (6 rows): for both `anon` and `authenticated`, on
`admins`, `vehicle_images` and `vehicles`: `REFERENCES, TRIGGER, TRUNCATE`.

Expected **after 0005** (4 rows, no `admins` rows):

| grantee       | table          | privileges                     |
| ------------- | -------------- | ------------------------------ |
| anon          | vehicle_images | SELECT                         |
| anon          | vehicles       | SELECT                         |
| authenticated | vehicle_images | DELETE, INSERT, SELECT, UPDATE |
| authenticated | vehicles       | DELETE, INSERT, SELECT, UPDATE |

If your PostgreSQL version also lists `MAINTAIN`, 0005 leaves it unchanged.

**8. Storage bucket**

```sql
select id, public, file_size_limit, allowed_mime_types from storage.buckets where id = 'vehicle-images';
```

Expected: `vehicle-images | true | 5242880 | {image/jpeg,image/png,image/webp}`.

## Rolling back 0005

Restores the API-role privileges to exactly the inspected state (query 7,
"before 0005"). `is_admin()` permissions are unchanged by 0005, so they need
no rollback. Run the steps **in this order**:

1. In the SQL Editor of the same project, run:

```sql
revoke select on public.vehicles, public.vehicle_images from anon, authenticated;
revoke insert, update, delete on public.vehicles, public.vehicle_images from authenticated;
grant truncate, references, trigger
  on public.vehicles, public.vehicle_images, public.admins
  to anon, authenticated;
```

2. Re-run query 7 and confirm it matches "Expected before 0005".
3. Only then mark the migration as reverted in the history (answer the
   confirmation prompt yourself):

```bash
npx --yes supabase@3.1.0 migration repair --status reverted --remote=<PROJECT_REF> 20261201000500
```

4. Confirm 0005 shows as local only:

```bash
npx --yes supabase@3.1.0 migration list --remote=<PROJECT_REF>
```

Doing step 3 without step 1 would leave the new privileges in place while the
history claims they were removed; a later `db push` would then re-apply 0005.

## Future migration: require MFA for administrators

Do **not** add it until every item is done:

- [ ] Admin pages support TOTP enrolment and the sign-in code challenge (Step 5).
- [ ] The administrator has enrolled **two** authenticator devices.
- [ ] A test sign-in produces a session with `aal2`.
- [ ] The rollback SQL (previous `is_admin()` definition) is ready. The SQL
      Editor always works, so a lockout can be undone there.

## Administrator setup (manual, in the dashboard)

1. Authentication → Sign In / Providers: turn off "Allow new users to sign up".
2. Authentication → Users: create the single administrator account.
3. SQL Editor: add the user to the allow-list (replace the id):

   ```sql
   insert into public.admins (user_id) values ('<auth-user-id>');
   ```

## Notes

- The website only ever uses the **public (anon / publishable) key**. Every
  `VITE_*` variable is visible to visitors, so a secret key must never use
  that prefix.
- **RLS is the real protection.** The website's admin pages are convenience.
- The database does not restrict values such as transmission, fuel type, body
  type, category, condition, status or photo view, and `drive` may be empty.
  The website validates these when reading data.
- `(vehicle_id, position)` is unique and not deferrable. Reorder photos in two
  steps (move one to a temporary position first).
- There is no `updated_at` trigger. Admin code sets `updated_at` on changes;
  a trigger may be added later as a separate migration.
- Deleting a vehicle removes its `vehicle_images` rows (cascade) but **not**
  the files in storage. Delete the files first.
