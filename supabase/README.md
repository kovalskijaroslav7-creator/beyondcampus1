# Supabase development setup

Project mdwpihyaxzrhchnakfjv was inspected through the signed-in dashboard on 5 November 2026. Its public schema was empty before setup.

Applied successfully through the SQL editor

- schema.sql creates the five tables, enables RLS, applies explicit grants and creates 13 access policies.
- seed.sql imports the original 14 records with conflict-safe inserts.
- verify-rls.sql passed against the live project with anonymous, User A, User B and editor database roles. Test identities and writes are rolled back.

Verified live totals: 14 opportunities, 5 RLS-protected tables and 13 policies. Anonymous catalogue SELECT is granted. Anonymous profile SELECT and authenticated editor INSERT are denied.

The SQL files are the exact reviewed setup statements. They have not been registered in Supabase migration history. Do not replay schema.sql against the populated project. Once authenticated CLI/MCP access is available, inspect the live schema and generate the initial migration/baseline using the installed CLI's documented commands, avoiding duplicate table creation.

D1 remains the application's active backend. Supabase SDK/SSR sessions, sign-in UI/callbacks, application data adapters, real user-token tests, advisor checks and deployment configuration remain pending. Database-role simulations do not test authentication or JWT issuance. No passwords, API keys or session tokens are stored here.

For secure project-scoped tooling, connect the Supabase MCP server using https://mcp.supabase.com/mcp?project_ref=mdwpihyaxzrhchnakfjv and complete its OAuth flow in Codex. Review the project scope before approving access. No access token should be pasted into this repository or chat.
