# Local Logo Storage Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Allow local business-logo uploads without Vercel Blob credentials while preserving production Blob behavior.

**Architecture:** Keep `uploadBusinessLogo()` as the storage boundary. Add a local filesystem adapter used only outside production when `BLOB_READ_WRITE_TOKEN` is absent, and ignore its generated upload directory in Git.

**Tech Stack:** Next.js, Node.js filesystem APIs, Vercel Blob, Vitest

---

## File Map

```text
app/server/business/businessService.ts       storage selection and local write
app/tests/server/business/businessService.test.ts
                                              service-level regression coverage
app/.gitignore                               generated local-upload exclusion
```

## Task 1: Add Local Development Logo Storage

**Files:**
- Modify: `app/server/business/businessService.ts`
- Modify: `app/tests/server/business/businessService.test.ts`
- Modify: `app/.gitignore`

- [ ] **Step 1: Write the failing local-storage test**

Add a test that removes `BLOB_READ_WRITE_TOKEN`, stubs `NODE_ENV` as
`development`, changes into a disposable directory, calls `uploadBusinessLogo()`,
and asserts that:

```ts
expect(result).toMatch(/^\/local-uploads\/business-logos\/owner_1\//);
expect(put).not.toHaveBeenCalled();
expect(await readFile(localPath, "utf8")).toBe("logo-bytes");
```

- [ ] **Step 2: Run the focused test and confirm RED**

Run:

```powershell
cd app
npm test -- tests/server/business/businessService.test.ts
```

Expected: FAIL because `uploadBusinessLogo()` still invokes Vercel Blob.

- [ ] **Step 3: Implement the filesystem fallback**

In `businessService.ts`, import `mkdir`, `writeFile`, and `path`. Add:

```ts
async function uploadLocalBusinessLogo(
  file: Blob & { name?: string },
  ownerId: string,
  safeFileName: string,
) {
  const relativePath = path.posix.join(
    "local-uploads",
    "business-logos",
    ownerId,
    `${Date.now()}-${safeFileName}`,
  );
  const outputPath = path.join(process.cwd(), "public", ...relativePath.split("/"));
  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, Buffer.from(await file.arrayBuffer()));
  return `/${relativePath}`;
}
```

Call it from `uploadBusinessLogo()` only when:

```ts
process.env.NODE_ENV !== "production" && !process.env.BLOB_READ_WRITE_TOKEN
```

Otherwise keep the existing `put(path, file, { access: "public" })` call.

- [ ] **Step 4: Ignore local files**

Append to `app/.gitignore`:

```gitignore
/public/local-uploads/
```

- [ ] **Step 5: Add production regression coverage**

Add a test with `NODE_ENV=production` and no token that verifies
`uploadBusinessLogo()` still calls mocked `put()`.

- [ ] **Step 6: Verify**

Run:

```powershell
cd app
npm test -- tests/server/business/businessService.test.ts
npm test
npm run lint
npm run typecheck
npm run build
```

Expected: all commands exit `0`.

- [ ] **Step 7: Commit**

```powershell
git add app/.gitignore app/server/business/businessService.ts app/tests/server/business/businessService.test.ts docs/superpowers/specs/2026-06-02-local-logo-storage-design.md docs/superpowers/plans/2026-06-02-local-logo-storage.md
git commit -m "fix: support local business logo uploads"
```
