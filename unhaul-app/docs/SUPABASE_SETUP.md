# Supabase setup and release gate

This configures the existing Supabase Free project for the already linked Expo app. Do not create another project, paste a service-role key into the app, or run a paid service. The database migration is one complete SQL file; do not create tables individually.

## 1. Apply the database migration

1. Sign in to the Supabase dashboard and open the existing UNHAUL project at `qgtdomxstwnkxbmklgcp.supabase.co`.
2. Select **SQL Editor** → **New query**.
3. In VS Code, open [`20261216000000_unhaul_cloud_sync.sql`](../supabase/migrations/20261216000000_unhaul_cloud_sync.sql), select the entire file and copy it.
4. Paste the complete file into the query editor and select **Run**.
5. Confirm the editor reports success. If it reports an error, stop and send the exact error text; do not guess at SQL changes or claim the database is ready.

The migration creates profiles, account preferences, all app data tables, per-user RLS policies, merge functions and the private photo bucket. It does not import Guest data. SQL success alone is not proof that RLS works; the two-account API test below remains mandatory.

## 2. Configure Auth redirects and private test accounts

1. In Supabase, open **Authentication** → **URL Configuration**. Add these exact Redirect URLs:
   - `unhaul://account`
   - `unhaul://reset-password`
2. In the app, open **Profile** → **Account** and register two separate test accounts. Use test-only records and two email addresses you control.
3. Supabase's built-in email delivery is restricted to project-team addresses and currently limited to 2 messages per hour. If a signup remains unconfirmed, open **Authentication** → **Users**, select that test user and manually confirm it for private testing. Then log in through the app.
4. General signup and password recovery require a configured custom SMTP provider or Send Email hook. Choose only a provider with a current free plan and verify its limits before configuring it. Do not claim email confirmation or recovery works until a real message is received and its link opens the app.

## 3. Verify two-account data isolation

The direct API test script [`security-check.mjs`](../supabase/security-check.mjs) uses only the project's public URL and publishable key plus two confirmed test accounts. It creates temporary synthetic rows, checks read/insert/update/delete isolation across all 16 sync tables, checks profiles/preferences and private photo access, and removes its test rows. It never uses a service-role key. It sends authenticated requests only to the project selected in `.env.local`.

Run from PowerShell in `unhaul-app` after applying the SQL and confirming both accounts. Use disposable test users, close UNHAUL on all devices for those users while the test runs, and do not use their accounts concurrently. The script restores each user's existing cloud preferences and removes its temporary records/files even if an access check fails. Password input is masked and kept only in the current PowerShell process:

```powershell
Set-Location "D:\Projects\Shalu's Project\Unhaul\unhaul-app"
$env:UNHAUL_TEST_A_EMAIL = Read-Host "Test account A email"
$env:UNHAUL_TEST_A_PASSWORD = [System.Net.NetworkCredential]::new("", (Read-Host "Test account A password" -AsSecureString)).Password
$env:UNHAUL_TEST_B_EMAIL = Read-Host "Test account B email"
$env:UNHAUL_TEST_B_PASSWORD = [System.Net.NetworkCredential]::new("", (Read-Host "Test account B password" -AsSecureString)).Password
node .\supabase\security-check.mjs
Remove-Item Env:\UNHAUL_TEST_A_EMAIL, Env:\UNHAUL_TEST_A_PASSWORD, Env:\UNHAUL_TEST_B_EMAIL, Env:\UNHAUL_TEST_B_PASSWORD
```

Require the script to report **PASS** before considering cloud security verified. If it fails, keep the exact error, do not build the APK and do not send account passwords or access tokens in chat.

## 4. Set EAS Preview variables

In the existing Expo project `@surajsahumrj/unhaul`, open **Project settings** → **Environment variables** and add these names to the **preview** environment:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

Use the existing project URL and publishable key from your local `.env.local`. These are public client values and will be included in the app; never put a service-role or secret key in an `EXPO_PUBLIC_` variable. The EAS profile selects this `preview` environment.

## 5. Release gate

Before any EAS build, rerun automated tests, TypeScript, ESLint, Expo Doctor and the Android export; verify the two-account API check; verify `.env.local` is not tracked; confirm the Android package is `app.unhaul.cyclebreaker`; and check the Expo dashboard for available **free** Android build allowance. Stop if a paid upgrade or charge is required. Only the internal preview APK is in scope. Do not use the store profile, build an AAB, publish or enable auto-submit.
