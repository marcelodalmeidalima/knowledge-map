import { AppError } from '@/shared/errors/AppError';
import type { GetUsersQueryDTO, UpdateUserDTO, PaginatedUsersDTO, UpdatedUserDTO } from './dto';
import * as repository from './repository';

export async function getUsers(query: GetUsersQueryDTO): Promise<PaginatedUsersDTO> {
  const { page, limit } = query;
  const { users, total } = await repository.findAll(page, limit);

  const data = users.map((u: typeof users[number]) => ({
    id:        u.id,
    name:      u.name,
    email:     u.email,
    picture:   u.picture,
    profile:   u.profile,
    team:      u.team,
    type:      u.type,
    createdAt: u.createdAt.toISOString(),
  }));

  return {
    data,
    meta: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
  };
}

export async function updateUser(id: string, dto: UpdateUserDTO): Promise<UpdatedUserDTO> {
  const user = await repository.findById(id);
  if (!user) {
    throw new AppError('NOT_FOUND', 'User not found.', 404);
  }

  // Protect last Admin
  if (dto.profile && dto.profile !== 'Admin' && user.profile === 'Admin') {
    const adminCount = await repository.countAdmins();
    if (adminCount <= 1) {
      throw new AppError(
        'LAST_ADMIN_PROTECTION',
        'Cannot change profile: at least one Admin must remain in the system.',
        400
      );
    }
  }

  return repository.updateUserAttributes(id, dto);
}
