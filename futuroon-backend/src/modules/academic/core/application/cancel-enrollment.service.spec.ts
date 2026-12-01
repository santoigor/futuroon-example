import { CancelEnrollmentService } from './cancel-enrollment.service';
import { NotFoundException } from '@nestjs/common';

describe('CancelEnrollmentService', () => {
  it('should delete when exists', async () => {
    const repoMock = {
      findByStudentAndClass: jest.fn(),
      deleteByStudentAndClass: jest.fn(),
    } as any;
    const studentStatusMock = {
      demoteStudentsWithoutEnrollments: jest.fn(),
    } as any;
    const svc = new CancelEnrollmentService(repoMock, studentStatusMock);

    repoMock.findByStudentAndClass.mockResolvedValue({ id: 'id' });
    repoMock.deleteByStudentAndClass.mockResolvedValue(undefined);
    studentStatusMock.demoteStudentsWithoutEnrollments.mockResolvedValue(1);

    await svc.execute('student', 'class');
    expect(repoMock.deleteByStudentAndClass).toHaveBeenCalledWith(
      'student',
      'class',
    );
  });

  it('should demote the student after removing the enrollment', async () => {
    const repoMock = {
      findByStudentAndClass: jest.fn(),
      deleteByStudentAndClass: jest.fn(),
    } as any;
    const studentStatusMock = {
      demoteStudentsWithoutEnrollments: jest.fn(),
    } as any;
    const svc = new CancelEnrollmentService(repoMock, studentStatusMock);

    repoMock.findByStudentAndClass.mockResolvedValue({ id: 'id' });
    repoMock.deleteByStudentAndClass.mockResolvedValue(undefined);
    studentStatusMock.demoteStudentsWithoutEnrollments.mockResolvedValue(1);

    await svc.execute('student', 'class');

    expect(
      studentStatusMock.demoteStudentsWithoutEnrollments,
    ).toHaveBeenCalledWith(['student']);
    expect(
      repoMock.deleteByStudentAndClass.mock.invocationCallOrder[0],
    ).toBeLessThan(
      studentStatusMock.demoteStudentsWithoutEnrollments.mock
        .invocationCallOrder[0],
    );
  });

  it('should throw when missing', async () => {
    const repoMock = { findByStudentAndClass: jest.fn() } as any;
    const studentStatusMock = {
      demoteStudentsWithoutEnrollments: jest.fn(),
    } as any;
    const svc = new CancelEnrollmentService(repoMock, studentStatusMock);

    repoMock.findByStudentAndClass.mockResolvedValue(null);

    await expect(svc.execute('student', 'class')).rejects.toThrow(
      NotFoundException,
    );
    expect(
      studentStatusMock.demoteStudentsWithoutEnrollments,
    ).not.toHaveBeenCalled();
  });
});
