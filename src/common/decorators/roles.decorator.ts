import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../../modules/users/enums/user-role.enum';
import { ROLES_KEY } from '../../modules/auth/guards/role.guard';

export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);

