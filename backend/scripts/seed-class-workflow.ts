import "reflect-metadata";
import "dotenv/config";
import * as bcrypt from "bcryptjs";
import { DataSourceConfig } from "../config/data-source";
import { User, UserRole } from "../infrastructure/persistence/User";
import { Class } from "../infrastructure/persistence/Class";
import { ClassStudent } from "../infrastructure/persistence/classStudents";
import { Quiz } from "../infrastructure/persistence/Quiz";
import { ClassQuiz } from "../infrastructure/persistence/ClassQuiz";

/**
 * Idempotent demo seed. Uses reserved example.test emails and never deletes data.
 * Run only in a development/test database: npm run seed:class-demo
 */
async function seedClassWorkflow() {
  if (process.env.NODE_ENV === "production" || process.env.ALLOW_DEMO_SEED !== "true") {
    throw new Error("Demo seed is disabled. Set ALLOW_DEMO_SEED=true in a non-production environment.");
  }

  await DataSourceConfig.initialize();
  try {
    const users = DataSourceConfig.getRepository(User);
    const classes = DataSourceConfig.getRepository(Class);
    const memberships = DataSourceConfig.getRepository(ClassStudent);
    const quizzes = DataSourceConfig.getRepository(Quiz);
    const assignments = DataSourceConfig.getRepository(ClassQuiz);
    const password = await bcrypt.hash("Demo1234!", 10);

    const userFixtures = [
      { email: "demo.admin@example.test", role: UserRole.ADMIN, firstName: "Demo", lastName: "Admin" },
      { email: "demo.teacher@example.test", role: UserRole.TEACHER, firstName: "Taylor", lastName: "Teacher" },
      { email: "demo.student1@example.test", role: UserRole.STUDENT, firstName: "Alex", lastName: "Student" },
      { email: "demo.student2@example.test", role: UserRole.STUDENT, firstName: "Jamie", lastName: "Student" },
      { email: "demo.outsider@example.test", role: UserRole.STUDENT, firstName: "Morgan", lastName: "Outside" },
    ];
    const savedUsers: Record<string, User> = {};
    for (const fixture of userFixtures) {
      let user = await users.findOneBy({ email: fixture.email });
      if (!user) user = users.create({ ...fixture, password });
      else Object.assign(user, fixture);
      savedUsers[fixture.email] = await users.save(user);
    }

    const classFixtures = [
      { name: "DEMO - English A1", description: "Demo class for assigned quiz workflow", teacher_id: savedUsers["demo.teacher@example.test"].id },
      { name: "DEMO - Mathematics B1", description: "Second class used to verify class isolation", teacher_id: savedUsers["demo.teacher@example.test"].id },
    ];
    const savedClasses: Class[] = [];
    for (const fixture of classFixtures) {
      let cls = await classes.findOneBy({ name: fixture.name });
      if (!cls) cls = classes.create(fixture);
      else Object.assign(cls, fixture);
      savedClasses.push(await classes.save(cls));
    }

    const student1 = savedUsers["demo.student1@example.test"];
    const student2 = savedUsers["demo.student2@example.test"];
    const outsider = savedUsers["demo.outsider@example.test"];
    const membershipFixtures = [
      { class_id: savedClasses[0].id, user_id: student1.id },
      { class_id: savedClasses[0].id, user_id: student2.id },
      { class_id: savedClasses[1].id, user_id: outsider.id },
    ];
    for (const fixture of membershipFixtures) {
      let row = await memberships.findOneBy(fixture);
      if (!row) row = memberships.create({ ...fixture, isActive: true });
      else row.isActive = true;
      await memberships.save(row);
    }

    const quizFixtures = [
      { title: "DEMO - English Basic Grammar", category: "English", status: "published" },
      { title: "DEMO - English Draft (must stay hidden)", category: "English", status: "draft" },
      { title: "DEMO - English Archived (must stay hidden)", category: "English", status: "archived" },
      { title: "DEMO - Mathematics Basics", category: "Mathematics", status: "published" },
    ];
    const savedQuizzes: Quiz[] = [];
    for (const fixture of quizFixtures) {
      let quiz = await quizzes.findOneBy({ title: fixture.title });
      if (!quiz) quiz = quizzes.create({ ...fixture, visibleTo: "everyone", passingScore: 70 });
      else Object.assign(quiz, fixture);
      savedQuizzes.push(await quizzes.save(quiz));
    }

    const assignmentFixtures = [
      { class_id: savedClasses[0].id, quiz_id: savedQuizzes[0].id },
      { class_id: savedClasses[0].id, quiz_id: savedQuizzes[1].id },
      { class_id: savedClasses[0].id, quiz_id: savedQuizzes[2].id },
      { class_id: savedClasses[1].id, quiz_id: savedQuizzes[3].id },
    ];
    for (const fixture of assignmentFixtures) {
      let row = await assignments.findOneBy(fixture);
      if (!row) row = assignments.create({ ...fixture, isActive: true });
      else row.isActive = true;
      await assignments.save(row);
    }

    console.log("Demo class workflow data is ready (idempotent; no existing data deleted).");
    console.table(userFixtures.map((user) => ({ email: user.email, password: "Demo1234!", role: user.role })));
    console.table(savedClasses.map((cls) => ({ id: cls.id, name: cls.name })));
    console.table(savedQuizzes.map((quiz) => ({ id: quiz.id, title: quiz.title, status: quiz.status })));
  } finally {
    await DataSourceConfig.destroy();
  }
}

seedClassWorkflow().catch((error) => {
  console.error("Demo seed failed:", error);
  process.exitCode = 1;
});
