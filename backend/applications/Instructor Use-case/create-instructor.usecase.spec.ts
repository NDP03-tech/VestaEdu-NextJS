import { CreateInstructorUseCase } from "./create-instructor.usecase";
import { InstructorInputValidationError } from "./instructor.exceptions";
import type { instructorRepository } from "../../domain/repositories/instructor.repository.interface";

const validInput = {
  name: "Test Instructor",
  designation: "IELTS Teacher",
};

describe("CreateInstructorUseCase", () => {
  it("persists a valid instructor", async () => {
    const repository = {
      create: jest.fn().mockResolvedValue(undefined),
    } as unknown as instructorRepository;
    const useCase = new CreateInstructorUseCase(repository);

    await expect(useCase.execute(validInput)).resolves.toBeUndefined();
    expect(repository.create).toHaveBeenCalledTimes(1);
    expect(repository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Test Instructor",
        designation: "IELTS Teacher",
      }),
    );
  });

  it("converts domain validation errors to input validation errors", async () => {
    const repository = {
      create: jest.fn().mockResolvedValue(undefined),
    } as unknown as instructorRepository;
    const useCase = new CreateInstructorUseCase(repository);

    await expect(
      useCase.execute({ ...validInput, name: " ".repeat(2) }),
    ).rejects.toBeInstanceOf(InstructorInputValidationError);
    expect(repository.create).not.toHaveBeenCalled();
  });

  it("does not disguise database failures as validation errors", async () => {
    const databaseError = new Error("database connection failed");
    const repository = {
      create: jest.fn().mockRejectedValue(databaseError),
    } as unknown as instructorRepository;
    const useCase = new CreateInstructorUseCase(repository);

    await expect(useCase.execute(validInput)).rejects.toBe(databaseError);
  });
});
