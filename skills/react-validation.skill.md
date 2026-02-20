---
name: react-validation
description: Performs executable test validation and stability checks for React or frontend modules.
license: MIT
---

# Instructions

## Overview
Validate React components with executable tests and detect state, rendering, and async issues.

Trigger when:
- React imports detected
- JSX present

---

## Test Generation

Functional:
- Component renders
- Interaction updates state
- API calls handled correctly

State Validation:
- Correct useEffect dependencies
- No state mutation
- Proper memoization

Edge Cases:
- Empty props
- Rapid state changes
- Unmounted async handling

---

## Repair Rules
Follow repair-protocol skill.
