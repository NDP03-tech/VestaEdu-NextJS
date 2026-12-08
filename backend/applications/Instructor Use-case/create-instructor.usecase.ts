import { InstructorEntity } from "../../domain/entities";
import type { instructorRepository } from "../../domain/repositories/instructor.repository.interface";
import type { CreateInstructorInput } from "./instructor.use-case.interface";
import {
  asInputValidationError,
  InstructorInputValidationError,
} from "./instructor.exceptions";

export class CreateInstructorUseCase {
  constructor(private readonly instructorRepository: instructorRepository) {}

  async execute(input: CreateInstructorInput): Promise<void> {
    if (!input || typeof input !== "object") {
      throw new InstructorInputValidationError(
        "Instructor input must be an object",
      );
    }

    let instructor: InstructorEntity;
    try {
      instructor = InstructorEntity.create(input);
    } catch (error) {
      // Only domain/input validation errors should become HTTP 400.
      throw asInputValidationError(error);
    }

    // Keep persistence errors intact so the API reports a server error and
    // logs the real database/connection/constraint failure.
    await this.instructorRepository.create(instructor);
  }
}
