import type { ClassMembershipRepository } from "./class.specialized.use-case.interface";
import { ClassNotFoundException } from "./class.exceptions";
import { normalizeClassId } from "./class.helpers";
export class GetStudentsInClassUseCase {
  constructor(private readonly repository: ClassMembershipRepository) {}
  async execute(classId: string | number): Promise<Array<{
    id: number; email: string; firstName: string | null; lastName: string | null;
    studentPhone: string | null; address: string | null;
  }>> {
    const key = normalizeClassId(classId);
    if (!(await this.repository.getById(key)))
      throw new ClassNotFoundException(key);
    return this.repository.getStudents(key);
  }
}
