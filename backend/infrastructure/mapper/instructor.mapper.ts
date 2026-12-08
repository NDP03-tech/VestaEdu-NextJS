import { InstructorEntity } from "../../domain/entities";
import { Instructor, InstructorStatus } from "../persistence/Instructor";

type InstructorModel = any;

export class InstructorMapper {
  static toDomain(orm: InstructorModel): InstructorEntity {
    return InstructorEntity.reconstitute({
      id: orm.id,
      name: orm.name,
      designation: orm.designation,
      bio: orm.bio ?? null,
      image: orm.image,
      facebook: orm.facebook ?? null,
      twitter: orm.twitter ?? null,
      linkedin: orm.linkedin ?? null,
      email: orm.email ?? null,
      phone: orm.phone ?? null,
      status: orm.status,
      createdAt: orm.createdAt,
      updatedAt: orm.updatedAt,
    });
  }

  static toPersistence(instructor: InstructorEntity): InstructorModel {
    const orm = new Instructor();
    // New domain entities use id=0 as an unsaved sentinel. Leave the
    // generated primary key undefined so PostgreSQL/TypeORM can allocate it.
    if (instructor.id > 0) orm.id = instructor.id;
    orm.name = instructor.name;
    orm.designation = instructor.designation;
    orm.bio = instructor.bio;
    orm.image = instructor.image;
    orm.facebook = instructor.facebook;
    orm.twitter = instructor.twitter;
    orm.linkedin = instructor.linkedin;
    orm.email = instructor.email;
    orm.phone = instructor.phone;
    orm.status = instructor.status as InstructorStatus;
    orm.createdAt = instructor.createdAt;
    orm.updatedAt = instructor.updatedAt;
    return orm;
  }
}
