---
name: testing
description: Professional testing skill with strict rules on placement, stack selection, and manual activation.
license: MIT
---

# Instructions

## Overview
This skill defines exactly how to write and implement tests in a professional environment. Unlike "automated" rapid tests, these are high-quality, permanent engineering artifacts.

## THE MOST IMPORTANT RULE
**Never write tests unless the user explicitly says so.**
Do not create test files automatically when building features. Do not add test files "just in case". Only activate this skill and write tests when the user clearly gives permission with phrases like:
- "now write tests for this"
- "add test cases"
- "write tests for the session feature"
- "implement tests"
- "test this"

## Testing Stack
### Frontend
- **Vitest** — test runner
- **React Testing Library** — component testing
- **@testing-library/user-event** — simulating user interactions
- **MSW (Mock Service Worker)** — mocking API calls

### Backend
- **Jest** — test runner
- **Supertest** — HTTP route integration testing
- **jest-mock-extended** — mocking services and DB

## File Locations
Always place test files in a `__tests__` folder directly next to the file being tested.

### Frontend Pattern:
`src/pages/Session.jsx` -> `src/pages/__tests__/Session.test.jsx`

### Backend Pattern:
`src/routes/session.routes.ts` -> `src/routes/__tests__/session.routes.test.ts`

## Testing Patterns
Follow the patterns described in the knowledge items for:
1. Redux Slice Unit Tests
2. Service Unit Tests (with MSW)
3. Component Integration Tests
4. Route Integration Tests (Supertest)

## Test Coverage Targets
- Redux Slices: 100%
- Service Files: 90%
- Route Integration: 85%
- Components: 75%
- AI Service: 80%
