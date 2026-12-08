import { GetAssignedQuizzesForUserUseCase } from "./get-assigned-quizzes-for-user.usecase";

describe("GetAssignedQuizzesForUserUseCase", () => {
  it("collects quizzes only from the current student's active classes and de-duplicates shared quizzes", async () => {
    const repository = {
      getClassesByStudent: jest.fn().mockResolvedValue([7, 8]),
      getQuizzesByClassIds: jest.fn().mockResolvedValue([
        { id: 31, title: "Shared quiz" },
        { id: 32, title: "Class 7 quiz" },
        { id: 31, title: "Shared quiz" },
      ]),
    };
    const useCase = new GetAssignedQuizzesForUserUseCase(repository);
    await expect(useCase.execute(11)).resolves.toEqual([
      { id: 31, title: "Shared quiz" },
      { id: 32, title: "Class 7 quiz" },
    ]);
    expect(repository.getClassesByStudent).toHaveBeenCalledWith(11);
    expect(repository.getQuizzesByClassIds).toHaveBeenCalledWith([7, 8]);
  });

  it("does not query quizzes when the student has no active class", async () => {
    const repository = {
      getClassesByStudent: jest.fn().mockResolvedValue([]),
      getQuizzesByClassIds: jest.fn().mockResolvedValue([]),
    };
    await expect(new GetAssignedQuizzesForUserUseCase(repository).execute(999)).resolves.toEqual([]);
    expect(repository.getQuizzesByClassIds).toHaveBeenCalledWith([]);
  });
});
