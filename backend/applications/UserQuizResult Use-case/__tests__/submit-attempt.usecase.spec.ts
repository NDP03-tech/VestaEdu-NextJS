import { QuestionEntity, QuizEntity, UserQuizResultEntity } from "../../../domain/entities";
import { SubmitAttemptUseCase } from "../submit-attempt.usecase";

describe("SubmitAttemptUseCase", () => {
  it("returns the persisted graded attempt for the API response", async () => {
    const result = UserQuizResultEntity.create({
      userId: 3,
      quizId: 8,
      attemptNumber: 1,
      quizVersion: 4,
    });
    const results = {
      getById: jest.fn().mockResolvedValue(result),
      update: jest.fn().mockResolvedValue(undefined),
    };
    const queries = {
      getQuiz: jest.fn().mockResolvedValue(QuizEntity.create()),
      getQuestions: jest.fn().mockResolvedValue([]),
    };
    const useCase = new SubmitAttemptUseCase(results as never, queries);

    const response = await useCase.execute("17", 3, []);

    expect(response).toMatchObject({
      quizId: 8,
      answers: [],
      reviewAnswers: [],
    });
    expect(results.update).toHaveBeenCalledWith("17", result);
  });

  it("rejects another user's attempt before grading or saving", async () => {
    const result = UserQuizResultEntity.create({
      userId: 3,
      quizId: 8,
      attemptNumber: 1,
    });
    const results = {
      getById: jest.fn().mockResolvedValue(result),
      update: jest.fn(),
    };
    const queries = {
      getQuiz: jest.fn(),
      getQuestions: jest.fn(),
    };
    const useCase = new SubmitAttemptUseCase(results as never, queries);

    await expect(useCase.execute("17", 4, [])).rejects.toMatchObject({
      statusCode: 403,
    });
    expect(queries.getQuiz).not.toHaveBeenCalled();
    expect(results.update).not.toHaveBeenCalled();
  });

  it("submits only autosaved answers after an exam deadline grace period", async () => {
    const result = UserQuizResultEntity.create({
      userId: 3,
      quizId: 8,
      attemptNumber: 1,
      deadline: new Date(Date.now() - 31_000),
    });
    result.tempSave([{ questionId: 11, answer: "saved" }]);
    const results = {
      getById: jest.fn().mockResolvedValue(result),
      update: jest.fn().mockResolvedValue(undefined),
    };
    const queries = {
      getQuiz: jest
        .fn()
        .mockResolvedValue(QuizEntity.create({ uiSettings: { mode: "exam" } })),
      getQuestions: jest.fn().mockResolvedValue([{
        id: 11,
        points: 1,
        grade: (answer: unknown) => ({
          isCorrect: answer === "saved",
          score: answer === "saved" ? 1 : 0,
          maxScore: 1,
          requiresManualGrading: false,
          breakdown: [],
        }),
      }]),
    };
    const useCase = new SubmitAttemptUseCase(results as never, queries);

    const submitted = await useCase.execute("17", 3, [
      { questionId: 11, answer: "late" },
    ]);

    expect(submitted.submittedLate).toBe(true);
    expect(submitted).not.toHaveProperty("answers");
    expect(result.answers[0].answer).toBe("saved");
    expect(results.update).toHaveBeenCalledWith("17", result);
  });

  it("allows a practice attempt to submit after its deadline", async () => {
    const result = UserQuizResultEntity.create({
      userId: 3,
      quizId: 8,
      attemptNumber: 1,
      deadline: new Date(Date.now() - 31_000),
    });
    const results = {
      getById: jest.fn().mockResolvedValue(result),
      update: jest.fn().mockResolvedValue(undefined),
    };
    const queries = {
      getQuiz: jest.fn().mockResolvedValue(QuizEntity.create()),
      getQuestions: jest.fn().mockResolvedValue([{
        id: 11,
        points: 1,
        grade: (answer: unknown) => ({
          isCorrect: answer === "practice answer",
          score: answer === "practice answer" ? 1 : 0,
          maxScore: 1,
          requiresManualGrading: false,
          breakdown: [],
        }),
      }]),
    };
    const useCase = new SubmitAttemptUseCase(results as never, queries);

    const submitted = await useCase.execute("17", 3, [
      { questionId: 11, answer: "practice answer" },
    ]);

    expect(submitted.submittedLate).toBe(false);
    expect(submitted.answers[0].answer).toBe("practice answer");
    expect(submitted.reviewAnswers).toMatchObject([
      { questionId: 11, answer: "practice answer" },
    ]);
  });

  it("awards full checkbox points when all correct options are selected", async () => {
    const question = QuestionEntity.reconstitute({
      id: 21,
      quizId: 8,
      questionType: "checkboxes",
      questionText: "Select all correct answers",
      points: 2,
      options: [
        { text: "A", isCorrect: true },
        { text: "B", isCorrect: true },
        { text: "C", isCorrect: false },
      ],
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const result = UserQuizResultEntity.create({
      userId: 3,
      quizId: 8,
      attemptNumber: 1,
    });
    const repository = {
      getById: jest.fn().mockResolvedValue(result),
      update: jest.fn().mockResolvedValue(undefined),
    };
    const queries = {
      getQuiz: jest.fn().mockResolvedValue(QuizEntity.create({ passingScore: 100 })),
      getQuestions: jest.fn().mockResolvedValue([question]),
    };
    const useCase = new SubmitAttemptUseCase(repository as never, queries);

    const submitted = await useCase.execute("17", 3, [
      { questionId: 21, answer: ["A", "B"] },
    ]);

    expect(submitted.score).toBe(100);
    expect(submitted.passed).toBe(true);
    expect(submitted.answers).toEqual([
      expect.objectContaining({
        questionId: 21,
        answer: ["A", "B"],
        isCorrect: true,
        score: 4,
      }),
    ]);
    expect(repository.update).toHaveBeenCalledWith("17", result);
  });

  it("deducts checkbox points for an extra incorrect selection", async () => {
    const question = QuestionEntity.reconstitute({
      id: 22,
      quizId: 8,
      questionType: "checkboxes",
      questionText: "Select all correct answers",
      points: 2,
      options: [
        { text: "A", isCorrect: true },
        { text: "B", isCorrect: true },
        { text: "C", isCorrect: false },
      ],
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const result = UserQuizResultEntity.create({
      userId: 3,
      quizId: 8,
      attemptNumber: 1,
    });
    const repository = {
      getById: jest.fn().mockResolvedValue(result),
      update: jest.fn().mockResolvedValue(undefined),
    };
    const queries = {
      getQuiz: jest.fn().mockResolvedValue(QuizEntity.create({ passingScore: 60 })),
      getQuestions: jest.fn().mockResolvedValue([question]),
    };
    const useCase = new SubmitAttemptUseCase(repository as never, queries);

    const submitted = await useCase.execute("17", 3, [
      { questionId: 22, answer: ["A", "B", "C"] },
    ]);

    // Two correct selections earn 4 points, one incorrect selection deducts 2.
    // The maximum is 4, so the whole quiz score is 50%.
    expect(submitted.score).toBe(50);
    expect(submitted.passed).toBe(false);
    expect(submitted.answers[0]).toMatchObject({
      isCorrect: false,
      score: 2,
    });
  });

  it("does not award checkbox points when a client submits a scalar instead of a selection array", async () => {
    const question = QuestionEntity.reconstitute({
      id: 23,
      quizId: 8,
      questionType: "checkboxes",
      questionText: "Select the correct answer",
      points: 1,
      options: [
        { text: "A", isCorrect: true },
        { text: "B", isCorrect: false },
      ],
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const result = UserQuizResultEntity.create({
      userId: 3,
      quizId: 8,
      attemptNumber: 1,
    });
    const repository = {
      getById: jest.fn().mockResolvedValue(result),
      update: jest.fn().mockResolvedValue(undefined),
    };
    const queries = {
      getQuiz: jest.fn().mockResolvedValue(QuizEntity.create()),
      getQuestions: jest.fn().mockResolvedValue([question]),
    };
    const useCase = new SubmitAttemptUseCase(repository as never, queries);

    const submitted = await useCase.execute("17", 3, [
      { questionId: 23, answer: "A" },
    ]);

    expect(submitted.score).toBe(0);
    expect(submitted.answers[0]).toMatchObject({
      isCorrect: false,
      score: 0,
    });
  });

  it("counts unanswered questions in the total possible score and rejects a second submission", async () => {
    const firstQuestion = QuestionEntity.reconstitute({
      id: 31,
      quizId: 8,
      questionType: "multiple-choice",
      questionText: "Question 1",
      points: 5,
      correctAnswer: "A",
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const secondQuestion = QuestionEntity.reconstitute({
      id: 32,
      quizId: 8,
      questionType: "multiple-choice",
      questionText: "Question 2",
      points: 2,
      correctAnswer: "B",
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const result = UserQuizResultEntity.create({
      userId: 3,
      quizId: 8,
      attemptNumber: 1,
    });
    const repository = {
      getById: jest.fn().mockResolvedValue(result),
      update: jest.fn().mockResolvedValue(undefined),
    };
    const queries = {
      getQuiz: jest.fn().mockResolvedValue(QuizEntity.create({ passingScore: 60 })),
      getQuestions: jest.fn().mockResolvedValue([firstQuestion, secondQuestion]),
    };
    const useCase = new SubmitAttemptUseCase(repository as never, queries);

    const submitted = await useCase.execute("17", 3, [
      { questionId: 31, answer: "A" },
    ]);

    // Weighted score: 5 earned points out of 7 possible = 71%.
    expect(submitted.score).toBe(71);
    expect(submitted.passed).toBe(false);
    expect(submitted.answers).toEqual([
      expect.objectContaining({ questionId: 31, score: 5, isCorrect: true }),
      expect.objectContaining({ questionId: 32, answer: null, score: 0, isCorrect: false }),
    ]);
    await expect(
      useCase.execute("17", 3, [{ questionId: 32, answer: "B" }]),
    ).rejects.toThrow("This attempt has already been submitted");
    expect(repository.update).toHaveBeenCalledTimes(1);
  });


  describe("checkbox partial-credit grading", () => {
    const question = () => QuestionEntity.reconstitute({
      id: 41,
      quizId: 8,
      questionType: "checkboxes",
      questionText: "Select all correct answers",
      points: 2,
      options: [
        { text: "A", isCorrect: true },
        { text: "B", isCorrect: true },
        { text: "C", isCorrect: true },
        { text: "D", isCorrect: true },
        { text: "E", isCorrect: false },
        { text: "F", isCorrect: false },
      ],
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    it.each([
      [["A", "B", "C", "D"], 8],
      [["A", "B", "C"], 6],
      [["A", "B"], 4],
      [["A", "B", "C", "E"], 4],
      [["A", "B", "E"], 2],
      [["A", "B", "E", "F"], 0],
      [["A", "B", "C", "D", "E", "F"], 4],
      [["E", "F"], 0],
      [[], 0],
      [["A", "A", "B"], 4],
    ] as Array<[string[], number]>)("grades %j as %i points", (selection, expectedScore) => {
      const graded = question().grade(selection);
      expect(graded.score).toBe(expectedScore);
      expect(graded.maxScore).toBe(8);
      expect(graded.score).toBeGreaterThanOrEqual(0);
      expect(graded.score).toBeLessThanOrEqual(graded.maxScore);
    });
  });

  it("calculates the quiz percentage from aggregate earned and possible points, not question percentages", () => {
    const checkboxQuestion = QuestionEntity.reconstitute({
      id: 51,
      quizId: 8,
      questionType: "checkboxes",
      questionText: "Select all correct answers",
      points: 2,
      options: [
        { text: "A", isCorrect: true },
        { text: "B", isCorrect: true },
        { text: "C", isCorrect: true },
        { text: "D", isCorrect: true },
        { text: "E", isCorrect: false },
        { text: "F", isCorrect: false },
      ],
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const gapQuestion = QuestionEntity.reconstitute({
      id: 52,
      quizId: 8,
      questionType: "blank-boxes",
      questionText: "Fill both gaps",
      points: 10,
      gaps: [
        { correctAnswers: ["first"] },
        { correctAnswers: ["second"] },
      ],
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const attempt = UserQuizResultEntity.create({
      userId: 3,
      quizId: 8,
      attemptNumber: 1,
    });

    attempt.submit(
      [checkboxQuestion, gapQuestion],
      [
        { questionId: 51, answer: ["A", "B", "C", "E"] },
        { questionId: 52, answer: { gap_0: "first", gap_1: "second" } },
      ],
      85,
    );

    // Checkbox: (3 correct - 1 wrong) * 2 = 4/8.
    // Gaps: 2 correct * 10 = 20/20.
    // Whole quiz: 24/28 = 85.714...%, rounded once to 86%.
    expect(attempt.answers.map((answer) => answer.score)).toEqual([4, 20]);
    expect(attempt.score).toBe(86);
    expect(attempt.passed).toBe(true);
  });


  it("keeps multi-item unanswered questions in the whole-quiz denominator after manual grading", () => {
    const essayQuestion = QuestionEntity.reconstitute({
      id: 61,
      quizId: 8,
      questionType: "essay",
      questionText: "Explain your answer",
      points: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const multiGapQuestion = QuestionEntity.reconstitute({
      id: 62,
      quizId: 8,
      questionType: "blank-boxes",
      questionText: "Complete all three gaps",
      points: 10,
      gaps: [
        { correctAnswers: ["one"] },
        { correctAnswers: ["two"] },
        { correctAnswers: ["three"] },
      ],
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const attempt = UserQuizResultEntity.create({
      userId: 3,
      quizId: 8,
      attemptNumber: 1,
    });

    attempt.submit([essayQuestion, multiGapQuestion], [], 5);
    attempt.applyManualGrade(
      essayQuestion.id,
      1,
      1,
      5,
      [essayQuestion, multiGapQuestion],
      "Good answer",
    );

    // Manual item: 1/1. Unanswered three-gap question: 0/30.
    // Whole quiz: 1/31 = 3.23%, rounded once to 3%.
    expect(attempt.score).toBe(3);
    expect(attempt.passed).toBe(false);
    expect(attempt.needsManualGrading).toBe(false);
  });

});
