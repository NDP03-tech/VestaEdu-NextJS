jest.mock("../persistence/Class", () => ({ Class: class Class {} }));
jest.mock("../persistence/classStudents", () => ({ ClassStudent: class ClassStudent {} }));
jest.mock("../persistence/ClassQuiz", () => ({ ClassQuiz: class ClassQuiz {} }));
jest.mock("../persistence/User", () => ({ User: class User {}, UserRole: { STUDENT: "student", TEACHER: "teacher", ADMIN: "admin" } }));
jest.mock("../persistence/Quiz", () => ({ Quiz: class Quiz {} }));
jest.mock("../mapper/class.mapper", () => ({ ClassMapper: { toPersistence: () => ({}) } }));

import { ClassRepository } from "./class.repository";

describe("ClassRepository enrollment invariants", () => {
  it("rejects non-student users", async () => {
    const userRepository = { find: jest.fn().mockResolvedValue([]) };
    const repository = new ClassRepository(
      {} as never, {} as never, {} as never, userRepository as never, {} as never,
    );
    await expect(repository.addStudents("7", [4])).rejects.toThrow(/not valid students/i);
    expect(userRepository.find).toHaveBeenCalledWith({
      where: { id: expect.anything(), role: "student" },
      select: { id: true },
    });
  });

  it("reactivates an existing membership instead of inserting a duplicate", async () => {
    const existing = { class_id: 7, user_id: 11, isActive: false };
    const studentRepository = {
      findOneBy: jest.fn().mockResolvedValue(existing),
      save: jest.fn().mockImplementation(async (row) => row),
    };
    const userRepository = { find: jest.fn().mockResolvedValue([{ id: 11 }]) };
    const repository = new ClassRepository(
      {} as never, studentRepository as never, {} as never, userRepository as never, {} as never,
    );
    await repository.addStudents("7", [11]);
    expect(existing.isActive).toBe(true);
    expect(studentRepository.save).toHaveBeenCalledTimes(1);
  });

  it("rejects draft quizzes", async () => {
    const quizRepository = { findOneBy: jest.fn().mockResolvedValue({ id: 21, status: "draft" }) };
    const repository = new ClassRepository(
      {} as never, {} as never, {} as never, {} as never, quizRepository as never,
    );
    await expect(repository.addQuiz("7", 21)).rejects.toThrow(/only existing published quizzes/i);
  });

  it("accepts an existing published quiz", async () => {
    const quizRepository = { findOneBy: jest.fn().mockResolvedValue({ id: 21, status: "published" }) };
    const classQuizRepository = { findOneBy: jest.fn().mockResolvedValue(null), save: jest.fn() };
    const repository = new ClassRepository(
      {} as never, {} as never, classQuizRepository as never, {} as never, quizRepository as never,
    );
    await repository.addQuiz("7", 21);
    expect(classQuizRepository.save).toHaveBeenCalledWith(expect.objectContaining({
      class_id: 7, quiz_id: 21, isActive: true,
    }));
  });
});
