jest.mock("../persistence/classStudents", () => ({ ClassStudent: class ClassStudent {} }));
jest.mock("../persistence/ClassQuiz", () => ({ ClassQuiz: class ClassQuiz {} }));
jest.mock("../persistence/Quiz", () => ({ Quiz: class Quiz {} }));
jest.mock("../mapper/quiz.mapper", () => ({ QuizMapper: { toDomain: (quiz: unknown) => quiz } }));

import { AssignedQuizTypeOrmRepository } from "./assigned-quiz.repository";

describe("AssignedQuizTypeOrmRepository", () => {
  it("returns only active class memberships", async () => {
    const findBy = jest.fn().mockResolvedValue([{ class_id: 7 }, { class_id: 9 }]);
    const repository = new AssignedQuizTypeOrmRepository(
      { findBy } as never, {} as never, {} as never,
    );
    await expect(repository.getClassesByStudent(11)).resolves.toEqual([7, 9]);
    expect(findBy).toHaveBeenCalledWith({ user_id: 11, isActive: true });
  });

  it("returns no quizzes when a student has no classes", async () => {
    const classStudentRepository = { findBy: jest.fn().mockResolvedValue([]) };
    const repository = new AssignedQuizTypeOrmRepository(
      classStudentRepository as never, {} as never, {} as never,
    );
    const classIds = await repository.getClassesByStudent(999);
    await expect(repository.getQuizzesByClassIds(classIds)).resolves.toEqual([]);
  });

  it("queries only active assignments and published quizzes", async () => {
    const assignmentQuery = {
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      getMany: jest.fn().mockResolvedValue([{ quiz_id: 31 }, { quiz_id: 32 }, { quiz_id: 31 }]),
    };
    const quizQuery = {
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      getMany: jest.fn().mockResolvedValue([{ id: 31, status: "published" }]),
    };
    const repository = new AssignedQuizTypeOrmRepository(
      {} as never,
      { createQueryBuilder: jest.fn().mockReturnValue(assignmentQuery) } as never,
      { createQueryBuilder: jest.fn().mockReturnValue(quizQuery) } as never,
    );

    await expect(repository.getQuizzesByClassIds([7])).resolves.toEqual([
      { id: 31, status: "published" },
    ]);
    expect(assignmentQuery.andWhere).toHaveBeenCalledWith("assignment.isActive = :isActive", { isActive: true });
    expect(quizQuery.where).toHaveBeenCalledWith("quiz.id IN (:...quizIds)", { quizIds: [31, 32] });
    expect(quizQuery.andWhere).toHaveBeenCalledWith("quiz.status = :status", { status: "published" });
  });
});
