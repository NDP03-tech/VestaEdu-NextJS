import { InstructorEntity } from "../../domain/entities";
import { InstructorMapper } from "./instructor.mapper";

describe("InstructorMapper", () => {
  it("leaves the generated primary key unset for a new instructor", () => {
    const instructor = InstructorEntity.create({
      name: "Test Instructor",
      designation: "IELTS Teacher",
    });

    const persistenceModel = InstructorMapper.toPersistence(instructor);

    expect(instructor.id).toBe(0);
    expect(persistenceModel.id).toBeUndefined();
    expect(persistenceModel.name).toBe("Test Instructor");
  });

  it("preserves the existing id when mapping an instructor for update", () => {
    const now = new Date();
    const instructor = InstructorEntity.reconstitute({
      id: 42,
      name: "Existing Instructor",
      designation: "IELTS Teacher",
      bio: null,
      image: "default-instructor.jpg",
      facebook: null,
      twitter: null,
      linkedin: null,
      email: null,
      phone: null,
      status: "active",
      createdAt: now,
      updatedAt: now,
    });

    expect(InstructorMapper.toPersistence(instructor).id).toBe(42);
  });
});
