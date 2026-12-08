import { In, Repository } from "typeorm";
import { ClassEntity } from "../../domain/entities";
import { classRepository } from "../../domain/repositories/class.repository.interface";
import { Class } from "../persistence/Class";
import { ClassStudent } from "../persistence/classStudents";
import { ClassQuiz } from "../persistence/ClassQuiz";
import { User, UserRole } from "../persistence/User";
import { Quiz } from "../persistence/Quiz";
import { ClassMapper } from "../mapper/class.mapper";
import { ClassMembershipRepository } from "../../applications/Class Use-case/class.specialized.use-case.interface";
import { ClassInputValidationError } from "../../applications/Class Use-case/class.exceptions";

export class ClassRepository
  implements classRepository, ClassMembershipRepository
{
  constructor(
    private readonly repository: Repository<Class>,
    private readonly studentRepository: Repository<ClassStudent>,
    private readonly quizRepository: Repository<ClassQuiz>,
    private readonly userRepository?: Repository<User>,
    private readonly quizEntityRepository?: Repository<Quiz>,
  ) {}

  async create(entity: ClassEntity): Promise<void> {
    const saved = await this.repository.save(ClassMapper.toPersistence(entity));
    await this.syncStudents(saved.id, entity.studentIds);
  }

  async getById(id: string | number): Promise<ClassEntity | null> {
    const orm = await this.repository.findOne({
      where: { id: Number(id) },
      relations: { classStudents: true },
    });
    return orm ? ClassMapper.toDomain(orm) : null;
  }

  async getAll(): Promise<ClassEntity[]> {
    const rows = await this.repository.find({
      relations: { classStudents: true },
    });
    return rows.map((row) => ClassMapper.toDomain(row));
  }

  async update(id: string | number, entity: ClassEntity): Promise<void> {
    const classId = Number(id);
    const orm = ClassMapper.toPersistence(entity);
    orm.id = classId;
    await this.repository.save(orm);
    await this.syncStudents(classId, entity.studentIds);
  }

  async delete(id: string | number): Promise<void> {
    await this.repository.delete(Number(id));
  }

  async addStudent(classId: string, studentId: number): Promise<void> {
    await this.addStudents(classId, [studentId]);
  }

  async addStudents(classId: string, studentIds: number[]): Promise<void> {
    const normalizedClassId = Number(classId);
    const uniqueStudentIds = [...new Set(studentIds.map(Number))];
    if (!uniqueStudentIds.every((id) => Number.isSafeInteger(id) && id > 0)) {
      throw new ClassInputValidationError("All studentIds must be valid positive integers");
    }
    if (this.userRepository) {
      const students = await this.userRepository.find({
        where: { id: In(uniqueStudentIds), role: UserRole.STUDENT },
        select: { id: true },
      });
      if (students.length !== uniqueStudentIds.length) {
        throw new ClassInputValidationError("One or more selected users are not valid students");
      }
    }
    for (const studentId of uniqueStudentIds) {
      const existing = await this.studentRepository.findOneBy({
        class_id: normalizedClassId,
        user_id: studentId,
      });
      if (existing) {
        existing.isActive = true;
        await this.studentRepository.save(existing);
        continue;
      }
      const row = new ClassStudent();
      row.class_id = normalizedClassId;
      row.user_id = studentId;
      row.isActive = true;
      await this.studentRepository.save(row);
    }
  }

  async removeStudent(classId: string, studentId: number): Promise<void> {
    await this.studentRepository.update(
      { class_id: Number(classId), user_id: studentId },
      { isActive: false },
    );
  }

  async moveStudents(
    fromClassId: string,
    toClassId: string,
    studentIds: number[],
  ): Promise<void> {
    await this.addStudents(toClassId, studentIds);
    for (const studentId of studentIds) {
      await this.removeStudent(fromClassId, studentId);
    }
  }

  async addQuiz(classId: string, quizId: number): Promise<void> {
    const normalizedClassId = Number(classId);
    if (!Number.isSafeInteger(quizId) || quizId <= 0) {
      throw new ClassInputValidationError("quizId must be a valid positive integer");
    }
    if (this.quizEntityRepository) {
      const quiz = await this.quizEntityRepository.findOneBy({ id: quizId });
      if (!quiz || quiz.status !== "published") {
        throw new ClassInputValidationError("Only existing published quizzes can be assigned to a class");
      }
    }
    const existing = await this.quizRepository.findOneBy({
      class_id: normalizedClassId,
      quiz_id: quizId,
    });
    if (existing) {
      existing.isActive = true;
      await this.quizRepository.save(existing);
      return;
    }
    const row = new ClassQuiz();
    row.class_id = normalizedClassId;
    row.quiz_id = quizId;
    row.isActive = true;
    await this.quizRepository.save(row);
  }

  async removeQuiz(classId: string, quizId: number): Promise<void> {
    await this.quizRepository.update(
      { class_id: Number(classId), quiz_id: quizId, isActive: true },
      { isActive: false },
    );
  }

  async getStudentIds(classId: string): Promise<number[]> {
    const rows = await this.studentRepository.findBy({
      class_id: Number(classId),
      isActive: true,
    });
    return rows.map((row) => row.user_id);
  }

  async getStudents(classId: string): Promise<Array<{
    id: number; email: string; firstName: string | null; lastName: string | null;
    studentPhone: string | null; address: string | null;
  }>> {
    const rows = await this.studentRepository.find({
      where: { class_id: Number(classId), isActive: true },
      relations: { user: true },
    });
    return rows
      .filter((row) => row.user?.role === UserRole.STUDENT)
      .map((row) => ({
        id: row.user.id,
        email: row.user.email,
        firstName: row.user.firstName,
        lastName: row.user.lastName,
        studentPhone: row.user.studentPhone,
        address: row.user.address,
      }));
  }

  async getQuizIds(classId: string): Promise<number[]> {
    const rows = await this.quizRepository.findBy({
      class_id: Number(classId),
      isActive: true,
    });
    return rows.map((row) => row.quiz_id);
  }

  private async syncStudents(
    classId: number,
    studentIds: number[],
  ): Promise<void> {
    const desiredIds = new Set(studentIds.map(Number));
    if (desiredIds.size && this.userRepository) {
      const validStudents = await this.userRepository.find({
        where: { id: In([...desiredIds]), role: UserRole.STUDENT },
        select: { id: true },
      });
      if (validStudents.length !== desiredIds.size) {
        throw new ClassInputValidationError(
          "Only users with the student role can be assigned to a class",
        );
      }
    }
    const existingRows = await this.studentRepository.findBy({ class_id: classId });
    const existingByUserId = new Map(existingRows.map((row) => [row.user_id, row]));
    const rowsToSave: ClassStudent[] = [];

    for (const row of existingRows) {
      const shouldBeActive = desiredIds.has(row.user_id);
      if (row.isActive !== shouldBeActive) {
        row.isActive = shouldBeActive;
        rowsToSave.push(row);
      }
    }
    for (const userId of desiredIds) {
      if (!existingByUserId.has(userId)) {
        const row = new ClassStudent();
        row.class_id = classId;
        row.user_id = userId;
        row.isActive = true;
        rowsToSave.push(row);
      }
    }
    if (rowsToSave.length) await this.studentRepository.save(rowsToSave);
  }
}
