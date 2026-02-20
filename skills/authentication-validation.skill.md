---
name: authentication-validation
description: Performs real test generation, execution, and self-healing validation for authentication modules.
license: MIT
---

# Instructions

## Overview
Validate authentication systems using real executable tests and iterative self-repair until stable.

Trigger when:
- Login/register routes detected
- JWT usage detected
- bcrypt detected
- Auth middleware detected

---

## Step-by-Step Process

### 1. Environment Verification
- Detect Node project
- Detect package manager
- Detect test runner
- If missing:
  - Ask confirmation
  - Install Jest + Supertest
  - Inject test script safely

---

### 2. Test Generation

Generate tests covering:

#### Functional
- Successful registration
- Successful login
- Token returned
- Protected route accessible

#### Negative
- Wrong password
- Missing credentials
- Invalid token
- Expired token

#### Security
- Password hashing enforced
- Password not returned in response
- Token tampering detection

#### Edge Cases
- Empty input
- Long password
- Rapid login attempts

Place generated tests in:
`/__autogen_tests__/auth.test.js`

---

### 3. Execute Tests
- Run test runner
- Capture stdout, stderr, exit code

---

### 4. Analyze Failures
Classify failure using repair-protocol skill.

---

### 5. Apply Repair
- Minimal safe patch
- Create backup
- Re-run tests

---

### 6. Completion Criteria
All tests pass or max iterations reached.
