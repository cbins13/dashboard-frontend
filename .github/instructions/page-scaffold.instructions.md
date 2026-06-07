---
applyTo: "src/App.tsx,src/pages/**/*.tsx,src/lib/**/*.ts,src/types/**/*.ts"
---

# Frontend Page Scaffolding Standard

Use this standard whenever creating or modifying protected pages.

## Route Guard Rules (Strict)

1. Every protected feature page route under the protected layout must use AccessRoute.
2. AccessRoute must receive one or both access key/s:
   - requiredCategory for category-wide surfaces.
   - requiredModule for module-specific pages.
3. Never register an unguarded protected page route.
4. Never pass both requiredCategory and requiredModule to the same route.

## Required Implementation Sequence

1. Types first:
   - Add or update feature record and payload types in src/types.
2. API client second:
   - Add typed API methods in src/lib and keep request/response generic typing explicit.
3. Page component third:
   - Add auth-aware loading gate.
   - Add typed loading, saving, success, and error state.
   - Add optimistic or refetch sync strategy after mutations.
4. Routing fourth:
   - Register route in src/App.tsx under protected layout.
   - Wrap element with AccessRoute and one required key.
5. Navigation dependency check:
   - Ensure backend module route metadata exists so Sidebar can surface the page.

## Type Safety Rules

1. Use literal unions for status fields.
2. Avoid stringly-typed access keys in page creation. Reuse shared permission constants.
3. Avoid any and unknown-to-any casts in page code.
4. Keep form payload shaping explicit before API calls.

## Page Skeleton Checklist

- Page file created in src/pages.
- Feature types created/updated in src/types.
- Feature API methods created/updated in src/lib.
- Route added in src/App.tsx with strict AccessRoute wrapper.
- Unauthorized and unauthenticated behavior verified.
- Lint passes.

## Review Gate (PR)

A page-related change is not complete unless all are true:

1. Route is guarded and permission key is correct.
2. Types and API payloads are explicit and aligned.
3. Page handles loading, error, and success states.
4. Sidebar discoverability has been validated against module/category data.

## Coding Agent Prompt Template

Use this template when prompting a coding agent to create or modify a protected page.

Template:

1. Use instruction for this prompt: page-scaffold.instructions.md
2. Task: [Create or modify page]
3. Target route: [e.g., user-management/audit-trails]
4. Access guard:
   - requiredCategory: [CATEGORY_CODE] AND/OR
   - requiredModule: [MODULE_CODE]
5. Files to create/update:
   - src/pages/[PageName].tsx
   - src/lib/[feature].ts
   - src/types/[feature].ts
   - src/App.tsx
6. Functional requirements:
   - [CRUD/list/detail behavior]
   - [form and validation behavior]
   - [error and success handling]
7. Quality requirements:
   - enforce strict AccessRoute wrapping
   - no any casts
   - typed payloads and responses
   - preserve existing UI component patterns
8. Verification output required:
   - changed files
   - guard key used
   - manual test checklist

Alternative invocation with custom agent directive:

/custom-agent Frontend Page Builder
Use instruction for this prompt: page-scaffold.instructions.md
Implement: [same fields as above]
