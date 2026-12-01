import { PrismaClient, Permission } from '@prisma/client';
import { hash } from 'bcryptjs';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import {
  EthnicRacialEnum,
  GenderIdentityEnum,
  SexualOrientationEnum,
  EducationalLevelEnum,
} from '../src/modules/users/core/domain/enums/profile-lookups.enum';

const getRequiredEnv = (key: string): string => {
  const value = process.env[key];

  if (!value) {
    throw new Error(`Variável de ambiente obrigatória ausente: ${key}`);
  }

  return value;
};

const pool = new Pool({ connectionString: getRequiredEnv('DATABASE_URL') });
const adapter = new PrismaPg(pool as any);
const prisma = new PrismaClient({ adapter });

interface PermissionSeed {
  module: string;
  description: string;
}

interface DeveloperSeed {
  email: string;
  name: string;
}

// Interface auxiliar para o seed de etnia
interface EthnicRacialSeed {
  name: string;
  ethnicity?: string | null;
}

async function main() {
  console.log('🌱 Iniciando o Seed...');

  // ==========================================
  // 1. PERMISSÕES
  // ==========================================
  const permissionsList: PermissionSeed[] = [
    {
      module: 'ADMIN',
      description: 'Acesso total a todas as funcionalidades do sistema',
    },
    {
      module: 'DEVELOPER',
      description:
        'Acesso técnico restrito para operações de desenvolvimento e suporte',
    },
    {
      module: 'HUMAN_RESOURCES',
      description: 'Gestão de Usuários e Permissões',
    },
    {
      module: 'COORDINATOR',
      description: 'Gestão de alunos, voluntários e turmas',
    },
    {
      module: 'INSTRUTOR',
      description: 'Acesso para instrutores e gestão das turmas que ministram',
    },
  ];

  console.log('🔐 Criando permissões...');
  const createdPermissions: Permission[] = [];

  for (const p of permissionsList) {
    const permission = await prisma.permission.upsert({
      where: { module: p.module },
      update: { description: p.description },
      create: p,
    });
    createdPermissions.push(permission);
    console.log(`   - Módulo [${p.module}] verificado.`);
  }

  // ==========================================
  // 2. TABELAS DE DOMÍNIO (Lookups)
  // ==========================================
  console.log('📚 Semeando tabelas de domínio (Lookup tables)...');

  // --- Identificação Étnico-Racial ---

  const ethnicList: EthnicRacialSeed[] = Object.values(EthnicRacialEnum).map(
    (val) => ({
      name: val,
      ethnicity: null,
    }),
  );

  for (const item of ethnicList) {
    await prisma.ethnicRacialIdentification.upsert({
      where: { name: item.name },
      update: {},
      create: {
        name: item.name,
        ethnicity: item.ethnicity,
      },
    });
  }

  // --- Identidade de Gênero ---

  for (const value of Object.values(GenderIdentityEnum)) {
    await prisma.genderIdentity.upsert({
      where: { name: value },
      update: {},
      create: { name: value },
    });
  }

  // --- Orientação Sexual ---

  for (const value of Object.values(SexualOrientationEnum)) {
    await prisma.sexualOrientation.upsert({
      where: { name: value },
      update: {},
      create: { name: value },
    });
  }

  // --- Nível Educacional ---

  for (const value of Object.values(EducationalLevelEnum)) {
    await prisma.educationalLevel.upsert({
      where: { level: value },
      update: {},
      create: { level: value },
    });
  }

  console.log('✅ Lookups populados!');

  const developerEmail1 = getRequiredEnv('DEVELOPER_EMAIL_1');
  const developerDefaultPassword = getRequiredEnv('DEVELOPER_DEFAULT_PASSWORD');

  // ==========================================
  // 3. USUÁRIOS DE DESENVOLVIMENTO
  // ==========================================
  const developersList: DeveloperSeed[] = [
    {
      email: developerEmail1,
      name: 'Developer Principal',
    },
  ];

  console.log('🔐 Gerando hash da senha padrão...');
  const defaultPasswordHash = await hash(developerDefaultPassword, 10);

  // Busca permissão DEVELOPER para atribuir ao usuário de desenvolvimento
  const developerPermission = createdPermissions.find(
    (p) => p.module === 'DEVELOPER',
  );

  if (!developerPermission) {
    throw new Error(
      'Erro crítico: Permissão DEVELOPER não foi encontrada/criada.',
    );
  }

  for (const developerData of developersList) {
    console.log(`👤 Processando usuário Developer: ${developerData.email}...`);

    const user = await prisma.user.upsert({
      where: { email: developerData.email },
      update: {},
      create: {
        email: developerData.email,
        name: developerData.name,
        passwordHash: defaultPasswordHash,
        isActive: true,
        mustChangePassword: true,
        phone: null,
      },
    });

    for (const permission of [developerPermission]) {
      await prisma.userPermission.upsert({
        where: {
          userId_permissionId: {
            userId: user.id,
            permissionId: permission.id,
          },
        },
        update: {},
        create: {
          userId: user.id,
          permissionId: permission.id,
        },
      });
    }
    console.log(
      `   > Permissão DEVELOPER atribuída para ${developerData.name}`,
    );
  }

  const instructorPermission = createdPermissions.find(
    (p) => p.module === 'INSTRUTOR',
  );

  if (!instructorPermission) {
    throw new Error('Erro crítico: Permissão INSTRUTOR não foi encontrada.');
  }

  console.log('👨‍🏫 Criando instrutor de desenvolvimento...');

  const instructor = await prisma.user.upsert({
    where: { email: 'instrutor@futuroon.dev' },
    update: {},
    create: {
      email: 'instrutor@futuroon.dev',
      name: 'Instrutor Demonstração',
      passwordHash: defaultPasswordHash,
      isActive: true,
      mustChangePassword: true,
    },
  });

  await prisma.userPermission.upsert({
    where: {
      userId_permissionId: {
        userId: instructor.id,
        permissionId: instructorPermission.id,
      },
    },
    update: {},
    create: { userId: instructor.id, permissionId: instructorPermission.id },
  });

  console.log('📘 Criando cursos e tags...');

  const findOrCreateCourse = async (name: string) => {
    const existing = await prisma.course.findFirst({ where: { name } });
    if (existing) return existing;
    return prisma.course.create({ data: { name } });
  };

  const webCourse = await findOrCreateCourse('Desenvolvimento Web');
  const designCourse = await findOrCreateCourse('Design Gráfico');

  for (const tagName of ['Tecnologia', 'Design', 'Iniciante']) {
    const tag = await prisma.courseTag.upsert({
      where: { name: tagName },
      update: {},
      create: { name: tagName },
    });

    const course = tagName === 'Design' ? designCourse : webCourse;

    const link = await prisma.courseTagCourse.findFirst({
      where: { course_id: course.id, course_tag_id: tag.id },
    });

    if (!link) {
      await prisma.courseTagCourse.create({
        data: { course_id: course.id, course_tag_id: tag.id },
      });
    }
  }

  console.log('📝 Criando ementas, aulas e avaliações...');

  interface SyllabusSeed {
    title: string;
    description: string;
    totalHours: number;
    objectives: string[];
    courseId: bigint;
    lessons: { title: string; duration: number; order: number; type: string }[];
    assessments: { title: string; weight: number; type: string }[];
  }

  const syllabusesList: SyllabusSeed[] = [
    {
      title: 'Fundamentos de HTML e CSS',
      description: 'Estrutura e estilização de páginas web.',
      totalHours: 60,
      objectives: ['Estruturar páginas com HTML', 'Estilizar com CSS'],
      courseId: webCourse.id,
      lessons: [
        { title: 'Introdução à web', duration: 120, order: 1, type: 'TEORICA' },
        { title: 'Tags e semântica', duration: 180, order: 2, type: 'PRATICA' },
        {
          title: 'Layouts com Flexbox',
          duration: 180,
          order: 3,
          type: 'PRATICA',
        },
      ],
      assessments: [
        { title: 'Prova de HTML', weight: 40, type: 'PROVA' },
        { title: 'Projeto de página', weight: 60, type: 'PROJETO' },
      ],
    },
    {
      title: 'JavaScript Essencial',
      description: 'Lógica de programação aplicada ao navegador.',
      totalHours: 80,
      objectives: ['Manipular o DOM', 'Consumir APIs'],
      courseId: webCourse.id,
      lessons: [
        {
          title: 'Variáveis e tipos',
          duration: 120,
          order: 1,
          type: 'TEORICA',
        },
        { title: 'Funções e escopo', duration: 180, order: 2, type: 'TEORICA' },
        {
          title: 'Manipulação do DOM',
          duration: 180,
          order: 3,
          type: 'PRATICA',
        },
      ],
      assessments: [
        { title: 'Prova de lógica', weight: 50, type: 'PROVA' },
        { title: 'Participação em aula', weight: 50, type: 'PARTICIPACAO' },
      ],
    },
    {
      title: 'Introdução ao Design',
      description: 'Princípios de composição e identidade visual.',
      totalHours: 40,
      objectives: ['Aplicar teoria das cores', 'Criar peças gráficas'],
      courseId: designCourse.id,
      lessons: [
        { title: 'Teoria das cores', duration: 120, order: 1, type: 'TEORICA' },
        {
          title: 'Composição visual',
          duration: 120,
          order: 2,
          type: 'PRATICA',
        },
      ],
      assessments: [
        { title: 'Peça gráfica final', weight: 100, type: 'PROJETO' },
      ],
    },
  ];

  const syllabusesByTitle = new Map<string, string>();

  for (const data of syllabusesList) {
    let syllabus = await prisma.syllabus.findFirst({
      where: { title: data.title, courseId: data.courseId },
    });

    if (!syllabus) {
      syllabus = await prisma.syllabus.create({
        data: {
          title: data.title,
          description: data.description,
          totalHours: data.totalHours,
          objectives: data.objectives,
          courseId: data.courseId,
        },
      });
    }

    syllabusesByTitle.set(data.title, syllabus.id);

    for (const lesson of data.lessons) {
      const exists = await prisma.lesson.findFirst({
        where: { syllabusId: syllabus.id, title: lesson.title },
      });

      if (!exists) {
        await prisma.lesson.create({
          data: { ...lesson, syllabusId: syllabus.id },
        });
      }
    }

    for (const assessment of data.assessments) {
      const exists = await prisma.assessment.findFirst({
        where: { syllabusId: syllabus.id, title: assessment.title },
      });

      if (!exists) {
        await prisma.assessment.create({
          data: { ...assessment, syllabusId: syllabus.id },
        });
      }
    }

    console.log(`   - Ementa [${data.title}] verificada.`);
  }

  console.log('🎓 Criando turmas...');

  interface ClassSeed {
    code: string;
    syllabusTitle: string;
    status: string;
    startDate: Date;
    endDate: Date;
    startTime: string;
    endTime: string;
    daysOfWeek: number[];
    room: string;
    capacity: number;
  }

  const classesList: ClassSeed[] = [
    {
      code: 'WEB-2026-01',
      syllabusTitle: 'Fundamentos de HTML e CSS',
      status: 'EM_ANDAMENTO',
      startDate: new Date('2026-03-02T00:00:00.000Z'),
      endDate: new Date('2026-06-30T00:00:00.000Z'),
      startTime: '19:00',
      endTime: '22:00',
      daysOfWeek: [1, 3],
      room: 'Sala 1',
      capacity: 20,
    },
    {
      code: 'WEB-2026-02',
      syllabusTitle: 'JavaScript Essencial',
      status: 'PLANEJADA',
      startDate: new Date('2026-08-03T00:00:00.000Z'),
      endDate: new Date('2026-12-15T00:00:00.000Z'),
      startTime: '19:00',
      endTime: '22:00',
      daysOfWeek: [2, 4],
      room: 'Sala 2',
      capacity: 15,
    },
    {
      code: 'DES-2026-01',
      syllabusTitle: 'Introdução ao Design',
      status: 'CONCLUIDA',
      startDate: new Date('2026-01-12T00:00:00.000Z'),
      endDate: new Date('2026-02-27T00:00:00.000Z'),
      startTime: '14:00',
      endTime: '17:00',
      daysOfWeek: [5],
      room: 'Sala 3',
      capacity: 10,
    },
  ];

  const classesByCode = new Map<string, string>();

  for (const data of classesList) {
    const syllabusId = syllabusesByTitle.get(data.syllabusTitle);

    if (!syllabusId) {
      throw new Error(`Ementa não encontrada para a turma ${data.code}.`);
    }

    const created = await prisma.class.upsert({
      where: { code: data.code },
      update: {},
      create: {
        code: data.code,
        status: data.status,
        startDate: data.startDate,
        endDate: data.endDate,
        startTime: data.startTime,
        endTime: data.endTime,
        daysOfWeek: data.daysOfWeek,
        room: data.room,
        capacity: data.capacity,
        instructorId: instructor.id,
        syllabusId,
      },
    });

    classesByCode.set(data.code, created.id);
    console.log(`   - Turma [${data.code}] verificada.`);
  }

  console.log('🧑‍🎓 Criando alunos e interessados...');

  const educationalLevels = await prisma.educationalLevel.findMany();
  const ethnicities = await prisma.ethnicRacialIdentification.findMany();
  const genders = await prisma.genderIdentity.findMany();

  const levelByName = (level: string) =>
    educationalLevels.find((item) => item.level === level)?.id;

  interface StudentSeed {
    name: string;
    email: string;
    phone: string;
    cpf: string;
    status: string;
    educationalLevel: string;
    courseOfInterestId: bigint;
    enrolledIn: string[];
  }

  const studentsList: StudentSeed[] = [
    {
      name: 'Ana Souza',
      email: 'ana.souza@exemplo.com',
      phone: '(21) 98800-0001',
      cpf: '10000000001',
      status: 'MATRICULADO',
      educationalLevel: 'Médio Completo',
      courseOfInterestId: webCourse.id,
      enrolledIn: ['WEB-2026-01', 'WEB-2026-02'],
    },
    {
      name: 'Bruno Lima',
      email: 'bruno.lima@exemplo.com',
      phone: '(21) 98800-0002',
      cpf: '10000000002',
      status: 'MATRICULADO',
      educationalLevel: 'Médio Incompleto',
      courseOfInterestId: webCourse.id,
      enrolledIn: ['WEB-2026-01'],
    },
    {
      name: 'Carla Dias',
      email: 'carla.dias@exemplo.com',
      phone: '(21) 98800-0003',
      cpf: '10000000003',
      status: 'MATRICULADO',
      educationalLevel: 'Superior Incompleto',
      courseOfInterestId: webCourse.id,
      enrolledIn: ['WEB-2026-02'],
    },
    {
      name: 'Diego Alves',
      email: 'diego.alves@exemplo.com',
      phone: '(21) 98800-0004',
      cpf: '10000000004',
      status: 'FORMADO',
      educationalLevel: 'Médio Completo',
      courseOfInterestId: designCourse.id,
      enrolledIn: ['DES-2026-01'],
    },
    {
      name: 'Elisa Rocha',
      email: 'elisa.rocha@exemplo.com',
      phone: '(21) 98800-0005',
      cpf: '10000000005',
      status: 'INTERESSADO',
      educationalLevel: 'Médio Completo',
      courseOfInterestId: webCourse.id,
      enrolledIn: [],
    },
    {
      name: 'Felipe Nunes',
      email: 'felipe.nunes@exemplo.com',
      phone: '(21) 98800-0006',
      cpf: '10000000006',
      status: 'INTERESSADO',
      educationalLevel: 'Fundamental Completo',
      courseOfInterestId: designCourse.id,
      enrolledIn: [],
    },
    {
      name: 'Gabriela Pinto',
      email: 'gabriela.pinto@exemplo.com',
      phone: '(21) 98800-0007',
      cpf: '10000000007',
      status: 'INTERESSADO',
      educationalLevel: 'Superior Completo',
      courseOfInterestId: webCourse.id,
      enrolledIn: [],
    },
  ];

  for (const [index, data] of studentsList.entries()) {
    const personalInformation = await prisma.personalInformation.upsert({
      where: { cpf: data.cpf },
      update: {},
      create: {
        cpf: data.cpf,
        birthDate: new Date(`199${index}-05-15T00:00:00.000Z`),
        ethnicityId: ethnicities[index % ethnicities.length]?.id,
        genderIdentityId: genders[index % genders.length]?.id,
      },
    });

    let student = await prisma.student.findFirst({
      where: { personalInformationId: personalInformation.id },
    });

    if (!student) {
      student = await prisma.student.create({
        data: {
          name: data.name,
          email: data.email,
          phone: data.phone,
          status: data.status,
          courseOfInterestId: data.courseOfInterestId,
          educationalLevelId: levelByName(data.educationalLevel),
          personalInformationId: personalInformation.id,
        },
      });
    }

    for (const code of data.enrolledIn) {
      const classId = classesByCode.get(code);

      if (!classId) {
        throw new Error(`Turma ${code} não encontrada para ${data.name}.`);
      }

      await prisma.enrollment.upsert({
        where: {
          studentId_classId: { studentId: student.id, classId },
        },
        update: {},
        create: { studentId: student.id, classId, status: 'ATIVO' },
      });
    }

    console.log(`   - Aluno [${data.name}] (${data.status}) verificado.`);
  }

  console.log('✅ Seed finalizado com sucesso!');
}

main()
  .catch((e) => {
    console.error('❌ Erro ao executar o seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
