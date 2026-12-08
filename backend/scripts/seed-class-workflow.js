require("dotenv").config();
const bcrypt = require("bcryptjs");
const { DataSourceConfig } = require("../dist/config/data-source");
const { User, UserRole } = require("../dist/infrastructure/persistence/User");
const { Class } = require("../dist/infrastructure/persistence/Class");
const { ClassStudent } = require("../dist/infrastructure/persistence/classStudents");
const { Quiz } = require("../dist/infrastructure/persistence/Quiz");
const { ClassQuiz } = require("../dist/infrastructure/persistence/ClassQuiz");

async function seed() {
  if (process.env.NODE_ENV === "production" || process.env.ALLOW_DEMO_SEED !== "true") {
    throw new Error("Demo seed disabled. Set ALLOW_DEMO_SEED=true outside production.");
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
    const savedUsers = {};
    for (const fixture of userFixtures) {
      let row = await users.findOneBy({ email: fixture.email });
      if (!row) row = users.create({ ...fixture, password });
      else Object.assign(row, fixture);
      if (!row.password) row.password = password;
      savedUsers[fixture.email] = await users.save(row);
    }

    const classFixtures = [
      { name: "DEMO - English A1", description: "Demo class for assigned quiz workflow", teacher_id: savedUsers["demo.teacher@example.test"].id },
      { name: "DEMO - Mathematics B1", description: "Second class used to verify class isolation", teacher_id: savedUsers["demo.teacher@example.test"].id },
    ];
    const savedClasses = [];
    for (const fixture of classFixtures) {
      let row = await classes.findOneBy({ name: fixture.name });
      if (!row) row = classes.create(fixture);
      else Object.assign(row, fixture);
      savedClasses.push(await classes.save(row));
    }

    const membershipFixtures = [
      { class_id: savedClasses[0].id, user_id: savedUsers["demo.student1@example.test"].id },
      { class_id: savedClasses[0].id, user_id: savedUsers["demo.student2@example.test"].id },
      { class_id: savedClasses[1].id, user_id: savedUsers["demo.outsider@example.test"].id },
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
    const savedQuizzes = [];
    for (const fixture of quizFixtures) {
      let row = await quizzes.findOneBy({ title: fixture.title });
      if (!row) row = quizzes.create({ ...fixture, visibleTo: "everyone", passingScore: 70 });
      else Object.assign(row, fixture);
      savedQuizzes.push(await quizzes.save(row));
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

    console.log("Demo data seeded (safe to rerun; existing data is not deleted).");
    console.table(userFixtures.map((u) => ({ email: u.email, password: "Demo1234!", role: u.role })));
    console.table(savedClasses.map((c) => ({ id: c.id, name: c.name })));
    console.table(savedQuizzes.map((q) => ({ id: q.id, title: q.title, status: q.status })));
  } finally {
    await DataSourceConfig.destroy();
  }
}
seed().catch((error) => { console.error("Demo seed failed:", error); process.exitCode = 1; });
