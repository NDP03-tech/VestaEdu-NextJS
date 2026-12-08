# Class workflow demo data and test guide

## Safety

The demo seed is opt-in, idempotent, and additive: it does not truncate tables or delete user data. It refuses to run when `NODE_ENV=production` or when `ALLOW_DEMO_SEED=true` is not explicitly set. Use a disposable local/dev database only.

## Seed data

From the repository root, after Docker services are running:

```bash
docker compose exec -e ALLOW_DEMO_SEED=true backend npm run seed:class-demo
```

The command builds the backend, then inserts or updates records identified by the reserved `@example.test` emails and `DEMO -` names.

All demo accounts use password `Demo1234!`:

| Role | Email |
|---|---|
| Admin | demo.admin@example.test |
| Teacher | demo.teacher@example.test |
| Student | demo.student1@example.test |
| Student | demo.student2@example.test |
| Student outside English A1 | demo.outsider@example.test |

Seeded classes:
- `DEMO - English A1`: student1 and student2; one published English quiz plus one draft and one archived quiz assigned (the latter two must not be visible to students).
- `DEMO - Mathematics B1`: outsider; one published Mathematics quiz.

The seed creates quiz records and class assignments, not quiz question content. To test starting/submitting a quiz, add questions to the published demo quizzes through the normal quiz editor first.

## Automated tests

Run backend tests inside Docker:

```bash
docker compose exec backend npm test -- --runInBand
```

Run only the class/student/assigned-quiz workflow tests:

```bash
docker compose exec backend npm test -- --runInBand --runTestsByPath "applications/Class Use-case/__tests__/class-workflow.usecases.spec.ts" "infrastructure/repositories/class.repository.workflow.spec.ts" "infrastructure/repositories/assigned-quiz.repository.spec.ts" "applications/AssignedQuiz Use-case/get-assigned-quizzes-for-user.usecase.spec.ts"
```

Run TypeScript build:

```bash
docker compose exec backend npm run build
```

## Manual end-to-end checklist

1. Sign in as `demo.admin@example.test` or `demo.teacher@example.test`.
2. Open Classes and confirm both demo classes appear.
3. Open `DEMO - English A1`: student1 and student2 should be members.
4. Try adding a teacher/admin account as a student using the API: backend must reject it.
5. Assign a published quiz: it should appear in the class assignment list.
6. Try assigning a draft quiz: backend must reject it.
7. Remove the published quiz: the assignment should become inactive and disappear from the student list.
8. Sign in as `demo.student1@example.test`: only active published quizzes from English A1 should appear.
9. Sign in as `demo.outsider@example.test`: the English A1 quizzes must not appear; only the Mathematics B1 quiz should appear.
10. Reassign a previously removed quiz: it should reactivate the existing membership/assignment rather than create a duplicate.
11. Edit the class name/description: existing student memberships and their original `joinedAt` values should remain intact.

## Expected results

- Student lists contain only users with role `student`.
- Draft and archived quizzes are never returned by the assigned-quiz repository.
- Inactive class membership and class-quiz assignment rows are excluded.
- A student cannot see quizzes assigned exclusively to another class.
- Duplicate student/quiz assignment requests do not create duplicate join rows.
