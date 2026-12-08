import { Repository } from "typeorm";
import { UserEntity } from "../../domain/entities";
import { userRepository } from "../../domain/repositories/user.repository.interface";
import { User, UserRole } from "../persistence/User";
import { UserMapper } from "../mapper/user.mapper";
import { TypeOrmCrudRepository } from "./typeorm-crud.repository";
import { UserQueryRepository } from "../../applications/User Use-case/user.specialized.use-case.interface";
import { UserQuizResult } from "../persistence/UserQuizResult";
import { QuizMapper } from "../mapper/quiz.mapper";

export class UserRepository
  extends TypeOrmCrudRepository<UserEntity, User>
  implements userRepository, UserQueryRepository
{
  constructor(
    repository: Repository<User>,
    private readonly resultRepository: Repository<UserQuizResult>,
  ) {
    super(repository, UserMapper);
  }

  async getStudents(): Promise<Array<{
    id: number;
    email: string;
    firstName: string | null;
    lastName: string | null;
    studentPhone: string | null;
    address: string | null;
    role: string;
  }>> {
    const students = await this.repository.find({
      where: { role: UserRole.STUDENT },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        studentPhone: true,
        address: true,
        role: true,
      },
      order: { firstName: "ASC", lastName: "ASC" },
    });
    return students;
  }

  async getByEmail(email: string): Promise<UserEntity | null> {
    const row = await this.repository.findOneBy({ email });
    return row ? UserMapper.toDomain(row) : null;
  }

  async getQuizzesForUser(
    userId: string,
  ): Promise<import("../../domain/entities").QuizEntity[]> {
    const rows = await this.resultRepository.find({
      where: { user_id: Number(userId) },
      relations: { quiz: true },
    });
    return rows
      .filter((row) => row.quiz)
      .map((row) => QuizMapper.toDomain(row.quiz));
  }
}
