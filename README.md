# Supertest API with Mocha — TypeScript Reference

[![CI](https://github.com/lucas-porto1/supertest-api-mocha-ts/actions/workflows/api-tests.yml/badge.svg?branch=main)](https://github.com/lucas-porto1/supertest-api-mocha-ts/actions/workflows/api-tests.yml)

_Part of [Lucas Porto's QA Automation Reference Collection](https://github.com/lucas-porto1): QA-first templates built for readability, reproducibility, and sustainable maintenance._

A TypeScript reference architecture for API test automation with Supertest, Mocha, Chai, Joi, reusable endpoint modules, positive and negative scenarios, CRUD coverage, response contract validation, static type checking, and CI execution.

## Design principles

- **Tests describe behavior:** status, payload, and contract expectations belong in `*.spec.ts` files.
- **Endpoints encapsulate API interactions:** each resource file keeps its path and typed HTTP request functions together.
- **The API client stays focused:** it centralizes only the base URL and shared Supertest instance.
- **Test data stays explicit:** typed request payload builders, exact expected responses, and response schemas have separate responsibilities.
- **Types complement runtime validation:** TypeScript checks configuration, payloads, and method usage, while Joi validates actual API responses at runtime.
- **Tests remain deterministic:** scenarios use known records rather than random identifiers.
- **Configuration fails fast:** required environment variables are validated with actionable messages.

## Prerequisites

- Node.js 24 LTS
- npm
- A free [ReqRes API key](https://reqres.in/signup)

The repository includes an `.nvmrc` file so compatible version managers such as nvm or fnm can select Node.js 24 with `nvm use` or `fnm use`.

## Getting started

```bash
git clone https://github.com/lucas-porto1/supertest-api-mocha-ts.git
cd supertest-api-mocha-ts
npm ci
```

Create the local environment file:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Replace `API_KEY` with a key from ReqRes. Never commit `.env` or real API keys.

## Running the tests

```bash
npm test                  # run the complete API suite
npm run test:report       # run the suite and generate an HTML report
npm run test:watch        # rerun tests when imported files change
npm run typecheck         # validate TypeScript types without emitting files
npm run lint              # static analysis
npm run format            # format project files
npm run format:check      # verify formatting without changing files
npm run check             # lint, formatting, types, and tests
```

## Project structure

```text
.
|-- .github/
|   |-- workflows/                # continuous integration pipeline
|   `-- dependabot.yml            # semiannual dependency update configuration
|-- config/                        # typed and validated environment configuration
|-- core/                          # shared Supertest instance and base URL
|-- endpoints/                     # typed resource files with paths and HTTP functions
|   |-- auth/
|   |   |-- login.ts
|   |   `-- register.ts
|   `-- users/
|       `-- users.ts
|-- test-data/
|   |-- requests/                  # typed request payload builders
|   `-- responses/
|       |-- expected/              # exact response bodies used in assertions
|       `-- schemas/               # Joi response contracts
|-- tests/                         # behavior-focused API scenarios
|-- .mocharc.json                  # Mocha test runner configuration
|-- eslint.config.js               # TypeScript quality rules
|-- tsconfig.json                  # strict TypeScript configuration
`-- package.json                   # scripts and dependencies
```

## Request flow

```text
Test -> Endpoint -> API client
```

For example, a test calls `postLogin()` from `endpoints/auth/login.ts`. That file keeps the `/login` path, typed payload, and complete request construction together, while `core/apiClient.ts` only provides the Supertest instance with the configured base URL.

## Type safety and runtime validation

TypeScript validates configuration, payloads, endpoint parameters, and code usage. It cannot guarantee what an external API sends at runtime, so Joi schemas validate the real response body. Return types that Supertest can infer are intentionally not repeated, keeping the test code close to the JavaScript version.

Source imports use `.js` extensions because the project follows Node.js ESM resolution. TypeScript and `tsx` resolve those imports to the corresponding `.ts` source files during development and test execution.

## Payload strategies

The project demonstrates two payload factory strategies for different testing needs:

- `createAuthPayload()` adds only explicitly provided fields. This is useful for small payloads and negative scenarios that distinguish an omitted field from `null` or an empty value.
- `createUserPayload()` starts with complete valid defaults and accepts typed overrides, including a nested address merge. This keeps large positive payloads readable when each scenario changes only a few values.

Choose the simplest strategy that matches the payload and scenario instead of forcing every request through one generic builder.

## Included API coverage

- Authentication and registration with successful, invalid, and missing-field scenarios.
- User queries with list, single-resource, and not-found scenarios.
- User creation, full update, and deletion using POST, PUT, and DELETE.
- Status code, response header, payload, empty-response, and Joi contract assertions.

## Adding an endpoint

1. Create or update the resource file in `endpoints/`, keeping its path and supported HTTP methods together.
2. Define request types close to their payload builders when they improve safety or reuse.
3. Add request payload builders or expected responses only when they are reused or improve readability.
4. Add or update a Joi schema for the response contract.
5. Write behavior and assertions in a `*.spec.ts` file under the relevant domain in `tests/`.
6. Run `npm run check` before submitting the change.

## Reports

`npm run test:report` generates a self-contained Mochawesome report at `reports/index.html`. The latest report from `main` is available at [lucas-porto1.github.io/supertest-api-mocha-ts](https://lucas-porto1.github.io/supertest-api-mocha-ts/).

## CI behavior

The workflow runs linting, formatting validation, type checking, and API tests on pushes and pull requests. It rejects committed `.only` to prevent accidentally running only part of the suite, while intentional skipped tests remain allowed. Runs on `main` publish the HTML report to GitHub Pages and add its direct URL to the job summary. Pull requests do not replace the published report; a failed run retains its HTML report as a short-lived artifact for diagnosis.

Before the first deployment, select **GitHub Actions** as the Pages source under the repository's **Settings > Pages**.

Add the ReqRes key as a GitHub Actions repository secret named `REQRES_API_KEY` before running the workflow. Because workflows triggered by Dependabot cannot access regular Actions secrets, add the same key as a Dependabot repository secret with the same name so its pull requests can run the API tests.

Reports can contain request and response data. Disable public Pages publishing or use access-controlled reporting infrastructure before reusing this setup with sensitive client systems.

## Dependency maintenance

Dependabot checks npm packages and GitHub Actions twice a year and opens grouped pull requests for minor and patch updates. Major updates remain separate so their breaking changes can be reviewed carefully. TypeScript major updates are held until the linting toolchain supports them, and `@types/node` remains on the same major version as the Node.js runtime.

Public example credentials can remain in the workflow, but API keys and credentials for real systems must always use repository secrets.
