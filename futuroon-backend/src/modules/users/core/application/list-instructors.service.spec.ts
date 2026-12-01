import { ListInstructorsService } from './list-instructors.service';
import { UserRole } from '@/modules/permissions/core/domain/enums/user-role.enum';

describe('ListInstructorsService', () => {
  it('should return instructors from repo', async () => {
    const repoMock = { findByRole: jest.fn() } as any;
    const svc = new ListInstructorsService(repoMock);

    repoMock.findByRole.mockResolvedValue([{ id: 'id', name: 'Instrutor' }]);

    const res = await svc.execute();

    expect(repoMock.findByRole).toHaveBeenCalledWith(UserRole.INSTRUTOR);
    expect(res).toHaveLength(1);
  });
});
