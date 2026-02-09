# Dynamic Form API -Bethel Flow Assessment

Backend for dynamic forms, versioning, and validated submissions. Built with Node.js, TypeScript, Express, PostgreSQL, and TypeORM.

## How to run

**Prerequisites:** Node.js 18+, PostgreSQL (create a database).

```bash
npm install
npm run dev
```

Server runs at `http://localhost:3000`. For production: `npm run build && npm start`. After build, run migrations with `npm run migration:run:prod`.

## Environment

Configure a `.env` file in the project root.

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | HTTP server port. |
| `DB_HOST` | `localhost` | PostgreSQL host. |
| `DB_PORT` | `5432` | PostgreSQL port. |
| `DB_USER` | `postgres` | Database user. |
| `DB_PASSWORD` | `postgres` | Database password. |
| `DB_NAME` | `dynamic_form` | Database name. |
| `DB_SSL` | — | Set to `true` for SSL (e.g. cloud Postgres). |
| `DB_SSL_REJECT_UNAUTHORIZED` | `true` | Set to `false` only in dev if SSL certificate validation fails. |
| `NODE_ENV` | `development` | `production` disables schema sync; use migrations for DB changes. |

## Migration scripts

| Script | Description |
|--------|--------------|
| `npm run migration:generate -- src/migrations/YourMigrationName` | Generate a new migration by diffing your entities against the current database. |
| `npm run migration:run` | Run pending migrations (development; uses TypeScript data source). |
| `npm run migration:revert` | Revert the last executed migration. |

## Routes

Base URL: `http://localhost:3000`. Form API prefix: **`/api/v1/forms`**. All form endpoints use JSON request/response.

### Health

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/health` | Health check. Returns `{ status, timestamp }`. |

### Forms

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/v1/forms` | Create a form. Body: `{ "name": string, "description"?: string }`. Returns the created form (with `id`). |
| `GET` | `/api/v1/forms` | List all forms. Optional query: `?active=true` or `?active=false`. |
| `GET` | `/api/v1/forms/:id` | Get one form by ID. Returns 404 if not found. |

### Form versions

Each form has versioned definitions (snapshots). Submissions are tied to a specific version.

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/v1/forms/:id/versions` | Create a new version for the form. Body: `{ "fields": FormField[] }`. Version number is auto-incremented. Returns the created version (with `id`). |
| `GET` | `/api/v1/forms/:id/versions` | List all versions for the form. |
| `GET` | `/api/v1/forms/:id/versions/:versionId` | Get one version by ID (includes `fields`). 404 if form or version not found. |

**FormField** (each item in `fields`): `id` (string), `label` (string), `type` (`"text"` \| `"number"` \| `"email"` \| `"boolean"` \| `"select"`), `required` (boolean, optional), `options` (string[], required when `type` is `"select"`).

### Submissions

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/v1/forms/:formId/versions/:versionId/submit` | Submit a response for that version. Body: `{ "responses": { [fieldId]: value } }`. Validates against the version’s fields (required, type, options). Returns 400 with `{ error, errors }` on validation failure. Returns the created submission on success. |
| `GET` | `/api/v1/forms/:id/submissions` | List all submissions for the form. Optional query: `?versionId=...` to filter by version. |
| `GET` | `/api/v1/forms/:id/submissions/:submissionId` | Get one submission by ID. 404 if not found or not belonging to the form. |

## Testing the APIs

Use Postman (or any HTTP client) with the server running (`npm run dev`). Base URL: **`http://localhost:3000`**. Form endpoints use the **`/api/v1/forms`** prefix. Send requests in order; copy the `id` from each response into the next request where needed. Set **Body → raw → JSON** for POST requests.

---

**1. Health check**
- **Method:** GET
- **URL:** `http://localhost:3000/health`
- **Body:** none
- Expect: `{ "status": "ok", "timestamp": "..." }`.

---

**2. Create a form**
- **Method:** POST
- **URL:** `http://localhost:3000/api/v1/forms`
- **Body (raw JSON):**
  ```json
  {
    "name": "Feedback",
    "description": "Short feedback form"
  }
  ```
- From the response, copy the **`id`** value. Use it as the form ID in steps 3–6 (replace `FORM_ID` in the URLs below).

---

**3. Create a version with fields**
- **Method:** POST
- **URL:** `http://localhost:3000/api/v1/forms/FORM_ID/versions`
  (Replace `FORM_ID` with the id from step 2.)
- **Body (raw JSON):**
  ```json
  {
    "fields": [
      { "id": "full_name", "label": "Full name", "type": "text", "required": true },
      { "id": "email", "label": "Email address", "type": "email", "required": true },
      { "id": "satisfaction_rating", "label": "Satisfaction rating", "type": "select", "options": ["1", "2", "3", "4", "5"], "required": false }
    ]
  }
  ```
- From the response, copy the **`id`** value. Use it as the version ID in step 4 (replace `VERSION_ID` below).

---

**4. Submit a response**
- **Method:** POST
- **URL:** `http://localhost:3000/api/v1/forms/FORM_ID/versions/VERSION_ID/submit`
  (Replace `FORM_ID` with the form id from step 2 and `VERSION_ID` with the version id from step 3.)
- **Body (raw JSON):**
  ```json
  {
    "responses": {
      "full_name": "Alice Smith",
      "email": "alice.smith@example.com",
      "satisfaction_rating": "4"
    }
  }
  ```
- Expect: 201 and the created submission (with `id`, `formVersionId`, `responses`, `submittedAt`).

---

**5. List submissions**
- **Method:** GET
- **URL:** `http://localhost:3000/api/v1/forms/FORM_ID/submissions`
  (Replace `FORM_ID` with the form id from step 2.)
- **Body:** none
- Optional query: `?versionId=VERSION_ID` to filter by version.
- Expect: array of submissions. Pick one **`id`** for step 6.

---

**6. Get one submission**
- **Method:** GET
- **URL:** `http://localhost:3000/api/v1/forms/FORM_ID/submissions/SUBMISSION_ID`
  (Replace `FORM_ID` with the form id and `SUBMISSION_ID` with a submission id from step 5.)
- **Body:** none
- Expect: single submission object with `responses` and metadata.
