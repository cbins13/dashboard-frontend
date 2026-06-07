# Protected Page Template Playbook

This playbook standardizes how new protected pages are added in this frontend.

## Architecture Dependency Chain

1. AuthProvider bootstraps user session and access graph.
2. ProtectedRoute enforces authentication boundary.
3. AccessRoute enforces permission boundary by category or module.
4. Feature page loads data only after auth state is ready.
5. Sidebar surfaces pages only when module route metadata is present in the user access graph.

## Strict Guard Policy

All non-public feature routes must be declared under protected layout and wrapped by AccessRoute with exactly one , or both of:

- requiredCategory
- requiredModule

Do not leave protected routes unguarded.

## New Page Workflow

1. Add or extend feature types in src/types.
2. Add typed API methods in src/lib.
3. Create page in src/pages.
4. Register route in src/App.tsx with AccessRoute.
5. Validate module/category metadata route path used by Sidebar.
6. Verify auth and unauthorized behavior.

## Page Blueprint

Use this as a baseline page structure:

1. State:
   - records list or detail state
   - isLoading
   - isSaving
   - errorMessage
   - successMessage
2. Lifecycle:
   - gate initial load with state.isLoading and state.isAuthenticated
   - fetch on mount once auth is ready
3. Mutations:
   - shape payload with typed object
   - update UI via refetch or deterministic local state sync
4. UX:
   - loading placeholder
   - error alert
   - success feedback

## Route Registration Example

```tsx
{
  path: 'example/feature',
  element: (
    <AccessRoute requiredCategory="USER_MANAGEMENT">
      <ExampleFeaturePage />
    </AccessRoute>
  ),
}
```

## Type Safety Checklist

1. Feature payload interfaces exist.
2. API return types are explicit.
3. No any casts in page logic.
4. Access key values are consistent with backend codes.

## Validation Checklist

1. Unauthenticated user is redirected to login.
2. Authenticated user without access sees unauthorized page.
3. Authorized user can open page and perform operations.
4. Sidebar shows route when backend access graph includes that module route.
5. Lint passes.

## Coding Agent Prompt Template

Copy and fill this when asking a coding agent to scaffold a page:

Prompt template:

Use instruction for this prompt: page-scaffold.instructions.md

Task:
- Create a new protected page: [PageName]
- Route path: [route-path]
- Guard: requiredCategory=[CATEGORY_CODE] OR requiredModule=[MODULE_CODE]

Implementation scope:
- Create or update page: src/pages/[PageName].tsx
- Create or update API client: src/lib/[feature].ts
- Create or update types: src/types/[feature].ts
- Register route in src/App.tsx with strict AccessRoute guard

Requirements:
- Follow existing UI component patterns
- Add typed loading/saving/error/success states
- Use explicit request/response payload types
- No any casts

Output expected:
- List changed files
- Show guard used in route entry
- Provide manual verification checklist

Optional custom-agent style invocation:

/custom-agent Frontend Page Builder
Use instruction for this prompt: page-scaffold.instructions.md
Execute the same template fields above.
