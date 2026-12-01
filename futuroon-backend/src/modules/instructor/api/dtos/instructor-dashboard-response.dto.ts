import { ApiProperty } from '@nestjs/swagger';
import { InstructorDashboardResult } from '../../core/ports/instructor-repository.port';

export class InstructorDashboardResponseDto {
  @ApiProperty({ example: 1 })
  activeClasses: number;

  @ApiProperty({ example: 20 })
  totalStudents: number;

  @ApiProperty({ example: 0 })
  journalsThisMonth: number;

  @ApiProperty({ example: 91 })
  averageAttendance: number;

  static fromResult(
    result: InstructorDashboardResult,
  ): InstructorDashboardResponseDto {
    return {
      activeClasses: result.activeClasses,
      totalStudents: result.totalStudents,
      journalsThisMonth: result.journalsThisMonth,
      averageAttendance: result.averageAttendance,
    };
  }
}
