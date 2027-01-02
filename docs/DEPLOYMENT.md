# Static deployment

Production is a static document root on MyDevil. Build tools run locally or in CI;
no npm installation, Node.js server or PM2 process runs on the production host.

## Local configuration

Create a gitignored `.deploy.env`, using an existing authorized SSH connection:

```sh
DEPLOY_SSH=user@host
```

The domain, URL and relative domain directory default to michalsalek.com in
`scripts/deploy/deploy.config.sh`. Override them through environment variables
when necessary. Connection details and private keys do not belong in Git.

Run `npm run deploy`. The command requires a clean committed `main`, runs the
checks and browser tests, builds and audits the static export, checks dependencies,
and packages only `out/`. It uploads over SSH and verifies the archive checksum.

A release is extracted to `releases/<timestamp>-<sha>/`. Activation changes the
`public_html` symlink with an atomic rename. The first adoption preserves the old
plain directory as `legacy-<release>`; that one-time directory-to-symlink conversion
has a short rename window. Later deployments use atomic symlink replacements.

The deployment lock remains held from activation through verification. A failed
live check or interruption requests a rollback to the previous root. If the SSH
connection itself is unavailable, rollback cannot be confirmed; inspect the root
and `.deploy-lock/owner` over SSH after reconnecting. Do not clear a lock owned by
an active deployment.

`release.json` identifies the source SHA, dirty state, HTML hashes and generated
illustration hashes. The live check compares every public HTML page and software
illustration with the local build, and checks crawler
access, static discovery files, old URL redirects and an actual HTTP 404. Both
canonical URLs and an uncached release marker are checked. A cache must not hide
an outdated release. A 502, 503 or 504 is retried twice with a warning in the log, because one
gateway error is not evidence about the release; a repeated one stops it.

`AFTER_DEPLOY_COMMAND` in `.deploy.env` names an optional command that runs after a verified release; its
failure only prints a warning. Here it tells search engines which pages changed. IndexNow requires the public
file `public/<key>.txt`, which contains the same key as its name.

Old releases are retained deliberately. Remove obsolete ones only after checking
that neither `public_html` nor `previous` points to them. The original legacy
export is preserved for recovery.

## After a change to the form or the mail service

The form posts to a separate service, [mailer_service](https://github.com/MichalSalek/mailer_service), which has its
own deployment and rollback. After changing the form or that service, send exactly one message with `TEST` in the
subject through the live form, with the owner's own mailbox as the sender. The result to report is the acceptance id
from the receiving server's `Received` header, with a valid DKIM signature and `Reply-To`; a success message on the
page is not enough.

## Rollback

```sh
npm run deploy:rollback
```

This restores the previous document root and confirms that the homepage responds. It stops
without a change when the previous release no longer exists.
A release with `UNVERIFIED` has not completed its live gate. Rollback only acts
when the named release is still current; an old operation cannot replace a newer
release.

`npm run deploy:dry` builds, tests and packages locally with no SSH calls or remote
changes. It permits a dirty working tree for review and marks that fact in the
release metadata. Dirty artifacts cannot pass the production live gate.

Every run, including the dry run, keeps only the three newest release archives in the
gitignored `.artifacts/` folder. Other entries there (previews, screenshots, generated images)
are never removed automatically: `scripts/clean-artifacts.sh --dry-run` lists those older than
14 days, and running it without `--dry-run` deletes them after you have checked the list
(`--keep-ci-download` keeps `ci-download/` while a CI artifact deployment uses it).

## GitHub Actions

The `CONTACT_ENDPOINT` and `GA_ID` repository variables supply public build
configuration. Their values are bundled into browser code and must never contain
secrets. Local production builds use the gitignored `.env.production.local`.

CI runs without deployment credentials and, after all checks succeed, publishes
the static export with a manifest of its source SHA, build configuration and file
hashes. `Deploy production` is an optional manual workflow restricted to `main`.
It looks for a successful main-branch push CI run for the exact deployment SHA,
checks GitHub's artifact digest and the manifest before packaging, and runs a fresh
dependency audit. Configuration changes or damaged artifacts stop deployment; when
no artifact is available, the workflow performs the full build and checks once.
Local deployments continue to run the full checks. Both paths use the same
`npm run deploy` entrypoint and retain the live verification and rollback gates.

The dependency audit also covers development packages. The styles compile as
plain CSS, and the existing Next.js and TypeScript ESLint rules use
`tooling/lint-glob` for their file searches. These changes remove the audited
Picomatch dependency paths affected by
[GHSA-fc5q-39xc-vjpf](https://github.com/advisories/GHSA-fc5q-39xc-vjpf).
When updating the pinned ESLint consumers, verify their file-search options
against the adapter or remove the overrides once upstream supports an audited
matcher. Next.js bundles its own build tooling and the host serves the static
export without Node.js. `generate-site-files.mjs` and `audit-export.mjs` read the
exported HTML with jsdom.

Configure these repository or production-environment secrets before using it:

- `MYDEVIL_SSH_TARGET`: the authorized SSH user and host.
- `MYDEVIL_SSH_KEY`: a dedicated SSH private key with access to this site.
- `MYDEVIL_KNOWN_HOSTS`: the verified host key entry, obtained through a trusted channel.

Provisioning a new credential is an owner action. Local deployment works with the
existing SSH connection independently of GitHub secrets. Pull requests never
receive deployment credentials.
