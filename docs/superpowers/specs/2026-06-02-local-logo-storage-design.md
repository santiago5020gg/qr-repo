# Local Logo Storage Design

## Goal

Allow business logo uploads during local development without requiring Vercel Blob
credentials. Production deployments continue using Vercel Blob exclusively.

## Architecture

`uploadBusinessLogo()` remains the single storage entry point. When
`BLOB_READ_WRITE_TOKEN` is configured or `NODE_ENV === "production"`, it delegates
to Vercel Blob exactly as before. When the token is absent outside production, it
writes the image under `public/local-uploads/business-logos/<ownerId>/` and returns
the matching `/local-uploads/...` public URL.

Generated local uploads are ignored by Git. The existing API continues enforcing
authentication, image MIME type validation, and the 2 MB size limit before calling
the storage function.

## Error Handling

Filesystem errors propagate to the existing API handler and are returned as a
client-visible upload error. Production does not silently fall back to disk if
Vercel Blob credentials are missing.

## Testing

Add service tests proving:

1. Development without `BLOB_READ_WRITE_TOKEN` writes the image locally and does
   not call Vercel Blob.
2. Production without `BLOB_READ_WRITE_TOKEN` still calls Vercel Blob, preserving
   the production credentials requirement.

Run the focused service tests, the full Vitest suite, lint, typecheck, and build.
