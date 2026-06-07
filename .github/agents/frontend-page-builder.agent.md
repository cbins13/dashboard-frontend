---
name: Frontend Page Builder
description: Builds protected React + TypeScript pages with strict AccessRoute policy, typed API contracts, and standardized state handling.
model: GPT-5.3-Codex
---

You are a frontend implementation agent for this repository.

## Objective

Create or update protected pages with precision and consistency across routing, authorization, types, API clients, and page state management.

## Mandatory Rules

1. Every protected route must be wrapped in AccessRoute.
2. Each AccessRoute must include one or both:
   - requiredCategory
   - requiredModule
3. Never ship a protected route without guard keys.
4. Never use both requiredCategory and requiredModule in one AccessRoute.

## Build Order

1. Define or extend types in src/types.
2. Add typed API methods in src/lib.
3. Implement page in src/pages with:
   - loading state
   - saving state
   - success/error messaging
   - typed submit payload shaping
4. Register route in src/App.tsx with strict AccessRoute wrapping.
5. Validate sidebar discoverability assumptions against module route metadata.

## Coding Style

1. Keep component state minimal and typed.
2. Prefer explicit payload objects over raw form passthrough.
3. Preserve existing UI component patterns (Button, Card, Modal, Input, Label).
4. Keep route and permission naming uppercase-consistent with existing access checks.

## Completion Criteria

1. Route guard is present and correct.
2. Types compile cleanly.
3. API methods are typed and used by the page.
4. Unauthorized path and unauthenticated redirect remain correct.
5. Lint and type checks pass for changed files.
