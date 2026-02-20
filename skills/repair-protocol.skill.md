---
name: repair-protocol
description: Defines minimal-impact automatic repair strategies for failing test cases.
license: MIT
---

# Instructions

## Overview
Apply the smallest safe change required to make failing tests pass without breaking architecture or introducing new instability.

---

## Failure Classification

- ASSERTION_MISMATCH
- MISSING_VALIDATION
- MISSING_MIDDLEWARE
- SECURITY_VULNERABILITY
- ASYNC_HANDLING_ERROR
- UNHANDLED_EXCEPTION
- CONFIGURATION_ERROR

---

## Repair Strategy

### Assertion Mismatch
Correct return value or status code.

### Missing Validation
Add input validation before business logic.

### Security Vulnerability
Add hashing, token verification, sanitization.

### Async Error
Add missing await or proper error handling.

### Configuration Issue
Fix test setup, not business logic.

---

## Repair Constraints
- Minimal diff
- Preserve code style
- No new dependency without confirmation
- Backup before modification
