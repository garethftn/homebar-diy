# Disabled HTTPS identity test shell

The explicit manual Pages input `publish_auth_test=true` on protected main adds one audited static HTML page at `/homebar-diy/auth-test.html`. This is not a real OAuth client; it contains no scripts, forms, connections, backend settings or account actions. No Supabase configuration changes are required or authorized.

The normal CI build is independently audited and unchanged, and the shell candidate copies the visitor artifact byte-for-byte. PRs run all checks without publishing. Main push and ordinary dispatch publish only the normal visitor artifact. A normal permitted subsequent deployment removes the temporary page. Real login, redirect configuration and credentials require a separate release and owner consent.

Do not deploy the isolated page alone over the existing Pages site, skip CI/branch protection, or enable login on this shell. Review the exact published route, homepage and disabled button after successful deployment.
