# turbowarp-cloudflare-worker

<img src="assets/block-icon.svg" alt="" width="48" height="48">

English | [日本語](README.ja.md)

`@kubohiroya/turbowarp-cloudflare-worker` is the Cloudflare integration package for the `turbowarp-http-server` family. It defines a shared IR, generates Cloudflare Workers TypeScript/Hono files, exposes a small CLI, and provides minimal TurboWarp blocks for IR creation.

The MVP target is Cloudflare Workers + TypeScript + Hono. Authentication is expected to use external OAuth/OIDC providers such as Google, Microsoft, or GitHub. Apple sign-in is intentionally out of scope for the MVP. Persistent storage is represented through Cloudflare D1, KV, R2, and Durable Objects bindings.

## Runnable sample

[**Open the demo in TurboWarp Editor**](https://turbowarp.org/editor?project_url=https%3A%2F%2Fkubohiroya.github.io%2Fturbowarp-cloudflare-worker%2Fsamples%2Fgenerate-hello-worker.sb3) · [Download the SB3](https://kubohiroya.github.io/turbowarp-cloudflare-worker/samples/generate-hello-worker.sb3)

Choose **Allow** and click the green flag.
Both generated-route and response checks are true. The full Worker files JSON is stored in a hidden variable.

Editable sources and expected results: [`samples/README.md`](samples/README.md).
Run `pnpm run samples:build` after source/bundle changes and `pnpm run samples:check` before committing.

## MVP Scope

- Shared `CloudflareWorkerIr` types for blocks and CLI.
- Generator returning `GeneratedFile[]` for `wrangler.jsonc`, Worker `package.json`, and `src/index.ts`.
- CLI that reads JSON IR and writes generated files to an output directory.
- Minimal TurboWarp extension blocks for handler IR, Worker IR, and generated file JSON.
- Storage binding representation for D1, KV, R2, and Durable Objects.

## Out of Scope

- Acting as an OAuth/OIDC provider.
- Apple authentication.
- Running `wrangler deploy` directly from the browser-hosted TurboWarp extension.
- Full React island, MUI, or Jotai integration.
- Production-grade migrations, schema validation, and middleware generation.

## CLI

```sh
pnpm install
pnpm build
node dist/cli.js --input worker-ir.json --out dist-worker
```

Example IR:

```json
{
  "name": "tw-http-app",
  "handlers": [
    {"method": "GET", "path": "/hello", "responseText": "Hello from TurboWarp"}
  ],
  "storage": [
    {"kind": "d1", "binding": "DB", "name": "tw_db"}
  ]
}
```

`generate` is the default command, so `node dist/cli.js --input worker-ir.json --out dist-worker` works the same as `node dist/cli.js generate --input worker-ir.json --out dist-worker`. `--input` and `--out` also have the short forms `-i` and `-o`; `--out` defaults to `dist-worker`.

### Bearer JWT for API servers

To protect API routes with a Bearer JWT, create an ES256 key and issue tokens with the local CLI.

```sh
node dist/cli.js auth keygen --out .tw-auth
node dist/cli.js auth issue-token \
  --key .tw-auth/private-key.jwk \
  --worker-name tw-api-app \
  --sub teacher \
  --role admin \
  --scope posts:read \
  --scope posts:write \
  --ttl 1h
```

`auth keygen` writes the private key, the public JWK and `jwks.json` into `--out` (default `.tw-auth`; `--kid` sets the key ID). `auth issue-token` requires `--key` and `--sub`; `--role` defaults to `user`, `--scope` can be repeated, and `--ttl` accepts values such as `900s`, `15m`, `1h` or `7d`. Set the contents of `.tw-auth/jwks.json` on the Worker as `BEARER_JWKS`; `BEARER_JWT_ISSUER` and `BEARER_JWT_AUDIENCE` can be set when you need to pin the issuer and audience.

### External OAuth/OIDC sign-in

When the IR has an `auth` section (`mode: "external-oauth-oidc"`, `providers`, `protectedRoutes`), the generated Worker serves `/auth/login`, `/auth/login/:provider`, `/auth/callback/:provider`, `/auth/logout` and `/auth/me`, and guards the protected routes. Supported providers are Google, Microsoft and GitHub. Set their credentials and the session key as Cloudflare Secrets:

```sh
wrangler secret put GOOGLE_CLIENT_ID
wrangler secret put GOOGLE_CLIENT_SECRET
wrangler secret put GITHUB_CLIENT_ID
wrangler secret put GITHUB_CLIENT_SECRET
wrangler secret put MICROSOFT_CLIENT_ID
wrangler secret put MICROSOFT_CLIENT_SECRET
wrangler secret put SESSION_SECRET
```

The block specification is in [docs/auth-blocks.ja.md](docs/auth-blocks.ja.md).

## Programmatic API

The package exports two entry points, so the generator can be used without the CLI.

```ts
import {generateCloudflareWorkerFiles} from '@kubohiroya/turbowarp-cloudflare-worker/generator';
import {parseWorkerIr, type CloudflareWorkerIr} from '@kubohiroya/turbowarp-cloudflare-worker/ir';

const files = generateCloudflareWorkerFiles(irJson); // GeneratedFile[] ({path, contents})
```

`/generator` provides `generateCloudflareWorkerFiles(input)`, which validates the IR and returns the files to write. `/ir` provides the IR types, `parseWorkerIr(value)` and the helpers `normalizeHttpMethod` and `normalizeRoutePath`.

See [docs/architecture.ja.md](docs/architecture.ja.md) for the Japanese architecture note.

## License

[Mozilla Public License 2.0](LICENSE) (SPDX: `MPL-2.0`).

固定入力の編集範囲・互換性・切戻しについては [固定入力の編集](docs/fixed-input-editors.ja.md) を参照してください。
