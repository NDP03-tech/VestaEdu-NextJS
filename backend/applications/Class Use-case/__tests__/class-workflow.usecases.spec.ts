import { AddStudentsToClassUseCase } from "../add-students-to-class.usecase";
import { AddQuizToClassUseCase } from "../add-quiz-to-class.usecase";
import { GetQuizzesOfClassUseCase } from "../get-quizzes-of-class.usecase";
import { GetStudentsInClassUseCase } from "../get-students-in-class.usecase";
import { ClassInputValidationError, ClassNotFoundException } from "../class.exceptions";

describe("class enrollment and assignment workflow", () => {
  const classEntity = { id: 7 };
  const repository = {
    getById: jest.fn(),
    addStudents: jest.fn(),
    addQuiz: jest.fn(),
    getQuizIds: jest.fn(),
    getStudents: jest.fn(),
  };

  beforeEach(() => jest.clearAllMocks());

  it("enrolls unique student IDs only when the class exists", async () => {
    repository.getById.mockResolvedValue(classEntity);
    const useCase = new AddStudentsToClassUseCase(repository as never);
    await useCase.execute("7", [11, 11, 12]);
    expect(repository.addStudents).toHaveBeenCalledWith("7", [11, 12]);
  });

  it("rejects invalid student IDs before writing", async () => {
    repository.getById.mockResolvedValue(classEntity);
    await expect(new AddStudentsToClassUseCase(repository as never).execute("7", [11, 0])).rejects.toBeInstanceOf(ClassInputValidationError);
    expect(repository.addStudents).not.toHaveBeenCalled();
  });

  it("does not enroll students into a missing class", async () => {
    repository.getById.mockResolvedValue(null);
    await expect(new AddStudentsToClassUseCase(repository as never).execute("7", [11])).rejects.toBeInstanceOf(ClassNotFoundException);
    expect(repository.addStudents).not.toHaveBeenCalled();
  });

  it("assigns a quiz only to an existing class", async () => {
    repository.getById.mockResolvedValue(classEntity);
    await new AddQuizToClassUseCase(repository as never).execute("7", 21);
    expect(repository.addQuiz).toHaveBeenCalledWith("7", 21);
  });

  it("returns the class quiz IDs", async () => {
    repository.getById.mockResolvedValue(classEntity);
    repository.getQuizIds.mockResolvedValue([21, 22]);
    await expect(new GetQuizzesOfClassUseCase(repository as never).execute("7")).resolves.toEqual([21, 22]);
  });

  it("returns enrolled student profiles", async () => {
    repository.getById.mockResolvedValue(classEntity);
    const students = [{ id: 11, email: "student@example.test", firstName: "Demo", lastName: "Student", studentPhone: null, address: null }];
    repository.getStudents.mockResolvedValue(students);
    await expect(new GetStudentsInClassUseCase(repository as never).execute("7")).resolves.toEqual(students);
  });
});
