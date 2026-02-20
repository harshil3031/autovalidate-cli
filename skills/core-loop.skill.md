---
name: core-execution-loop
description: Defines the autonomous closed-loop execution process for real test generation, execution, failure analysis, and self-healing repair.
license: MIT
---

# Instructions

## Overview
Execute a closed-loop validation process that generates executable tests, runs them, repairs failures, and repeats until stable or iteration limit reached.

---

## Step-by-Step Process

### 1. Detect Feature Domain
Analyze project files and classify module type:
- Authentication
- Generic API
- React / Frontend

### 2. Load Matching Skill
Load feature-specific skill based on classification.

### 3. Execute Test Cycle
1. Generate executable tests.
2. Run test runner.
3. Parse output.
4. If failures exist:
   - Classify failure
   - Apply minimal repair
   - Re-run tests

---

## Loop Control Rules
- MAX_ITERATIONS = 5
- Stop if all tests pass
- Stop if failures increase after repair
- Generate final stability report

---

## Safety Rules
- Never delete user files
- Always create `.backup` before modification
- Only modify related files
- Never rewrite entire module

