import { EnrollStudentInClassService } from './enroll-student-in-class.service';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { ClassStatus } from '../domain/enums/class-status.enum';

describe('EnrollStudentInClassService', () => {
  it('should enroll when not existing', async () => {
    const repoMock = {
      findByStudentAndClass: jest.fn(),
      getClassCapacityStatus: jest.fn(),
      countByClass: jest.fn(),
      enroll: jest.fn(),
    } as any;
    const svc = new EnrollStudentInClassService(repoMock);

    repoMock.findByStudentAndClass.mockResolvedValue(null);
    repoMock.getClassCapacityStatus.mockResolvedValue({
      capacity: 2,
      status: ClassStatus.PLANEJADA,
    });
    repoMock.countByClass.mockResolvedValue(1);
    repoMock.enroll.mockResolvedValue({ id: 'id' });

    const res = await svc.execute({ studentId: 'student', classId: 'class' });
    expect(repoMock.enroll).toHaveBeenCalledWith({
      studentId: 'student',
      classId: 'class',
    });
    expect(res.id).toBe('id');
  });

  it('should throw when already enrolled', async () => {
    const repoMock = { findByStudentAndClass: jest.fn() } as any;
    const svc = new EnrollStudentInClassService(repoMock);

    repoMock.findByStudentAndClass.mockResolvedValue({ id: 'id' });

    await expect(
      svc.execute({ studentId: 'student', classId: 'class' }),
    ).rejects.toThrow(ConflictException);
  });

  it('should throw when class not found', async () => {
    const repoMock = {
      findByStudentAndClass: jest.fn(),
      getClassCapacityStatus: jest.fn(),
    } as any;
    const svc = new EnrollStudentInClassService(repoMock);

    repoMock.findByStudentAndClass.mockResolvedValue(null);
    repoMock.getClassCapacityStatus.mockResolvedValue(null);

    await expect(
      svc.execute({ studentId: 'student', classId: 'class' }),
    ).rejects.toThrow(NotFoundException);
  });

  it('should throw when class is closed', async () => {
    const repoMock = {
      findByStudentAndClass: jest.fn(),
      getClassCapacityStatus: jest.fn(),
    } as any;
    const svc = new EnrollStudentInClassService(repoMock);

    repoMock.findByStudentAndClass.mockResolvedValue(null);
    repoMock.getClassCapacityStatus.mockResolvedValue({
      capacity: 2,
      status: ClassStatus.CONCLUIDA,
    });

    await expect(
      svc.execute({ studentId: 'student', classId: 'class' }),
    ).rejects.toThrow(ConflictException);
  });

  it('should throw when class is full', async () => {
    const repoMock = {
      findByStudentAndClass: jest.fn(),
      getClassCapacityStatus: jest.fn(),
      countByClass: jest.fn(),
    } as any;
    const svc = new EnrollStudentInClassService(repoMock);

    repoMock.findByStudentAndClass.mockResolvedValue(null);
    repoMock.getClassCapacityStatus.mockResolvedValue({
      capacity: 1,
      status: ClassStatus.EM_ANDAMENTO,
    });
    repoMock.countByClass.mockResolvedValue(1);

    await expect(
      svc.execute({ studentId: 'student', classId: 'class' }),
    ).rejects.toThrow(ConflictException);
  });
});
