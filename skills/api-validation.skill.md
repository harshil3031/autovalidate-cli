---
name: api-validation
description: Performs test generation and self-healing validation for generic REST API modules.
license: MIT
---

# Instructions

## Overview
Validate CRUD API modules with executable tests and iterative repair.

Trigger when:
- Express/Fastify routes detected
- CRUD operations present

---

## Test Generation

Functional:
- Create resource
- Fetch resource
- Update resource
- Delete resource

Validation:
- Required fields
- Invalid ID
- Malformed input

Error Handling:
- 404 for missing resource
- 400 for invalid input
- Proper 500 handling

---

## Repair Rules
Follow repair-protocol skill.
