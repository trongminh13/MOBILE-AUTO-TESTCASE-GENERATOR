jest.mock('uuid', () => ({
  v4: jest.fn(() => 'generated-task-id'),
}));

jest.mock('../../src/models', () => ({
  Task: {
    create: jest.fn(),
    findById: jest.fn(),
    findByIdWithDocument: jest.fn(),
    findLatestByProject: jest.fn(),
    update: jest.fn(),
  },
  Document: {
    findById: jest.fn(),
  },
  Testcase: {
    findByTaskId: jest.fn(),
  },
}));

jest.mock('../../src/services/DocumentService', () => ({
  getContent: jest.fn(),
}));

jest.mock('../../src/services/AgentService', () => ({
  runAgent: jest.fn(),
  resolveUnknowns: jest.fn(),
}));

jest.mock('../../src/services/MembershipService', () => ({
  requireProjectRole: jest.fn(),
}));

const WorkflowService = require('../../src/services/WorkflowService');
const MembershipService = require('../../src/services/MembershipService');
const { Task, Document, Testcase } = require('../../src/models');


describe('WorkflowService', () => {
  beforeEach(() => {
    jest.restoreAllMocks();
    jest.clearAllMocks();
  });

  test('extractFlows creates a pending task and schedules agent 1 execution', async () => {
    Task.create.mockResolvedValue({
      id: 'generated-task-id',
      projectId: 'project-1',
      type: 'extract-flows',
      status: 'pending',
    });

    const runner = jest
      .spyOn(WorkflowService, '_runAgent1Extraction')
      .mockResolvedValue(undefined);

    const task = await WorkflowService.extractFlows({
      projectId: 'project-1',
      documentIds: ['doc-1'],
      promptProfile: 'fixture-profile',
    });

    expect(Task.create).toHaveBeenCalledWith({
      id: 'generated-task-id',
      projectId: 'project-1',
      type: 'extract-flows',
      status: 'pending',
      promptProfile: 'fixture-profile',
    });
    expect(runner).toHaveBeenCalledWith(task, ['doc-1'], '');
    expect(task.status).toBe('pending');
  });

  test('getTaskStatus attaches persisted testcases to the task', async () => {
    Task.findByIdWithDocument.mockResolvedValue({
      id: 'task-1',
      status: 'completed',
      type: 'generate-testcases',
    });
    Testcase.findByTaskId.mockResolvedValue([{ id: 'tc-1' }, { id: 'tc-2' }]);

    const task = await WorkflowService.getTaskStatus('task-1');

    expect(task.testcases).toEqual([{ id: 'tc-1' }, { id: 'tc-2' }]);
  });

  test('getTaskPartialTestcases returns only rows after the provided offset', async () => {
    Testcase.findByTaskId.mockResolvedValue([{ id: 'tc-1' }, { id: 'tc-2' }, { id: 'tc-3' }]);

    const result = await WorkflowService.getTaskPartialTestcases('task-1', 1);

    expect(result).toEqual({
      testcases: [{ id: 'tc-2' }, { id: 'tc-3' }],
      nextOffset: 3,
    });
  });

  test('generateTestcases rejects non extract-flows source tasks', async () => {
    Task.findById.mockResolvedValue({
      id: 'task-source',
      type: 'generate-automation',
    });

    await expect(
      WorkflowService.generateTestcases({ taskId: 'task-source' }),
    ).rejects.toThrow('Source task must be an extract-flows task');
  });

  test('generateAutomation rejects non testcase source tasks', async () => {
    Task.findById.mockResolvedValue({
      id: 'task-source',
      type: 'extract-flows',
    });

    await expect(
      WorkflowService.generateAutomation({ taskId: 'task-source', framework: 'appium' }),
    ).rejects.toThrow('Source task must be a generate-testcases task');
  });

  test('getLatestCompletedTask checks access on the document project', async () => {
    const user = { id: 'user-1' };
    const latestTask = { id: 'task-latest', projectId: 'project-1', status: 'completed' };
    Document.findById.mockResolvedValue({ id: 'doc-1', projectId: 'project-1' });
    MembershipService.requireProjectRole.mockResolvedValue({ role: 'viewer' });
    Task.findLatestByProject.mockResolvedValue(latestTask);

    await expect(
      WorkflowService.getLatestCompletedTask('doc-1', 'extract-flows', user),
    ).resolves.toBe(latestTask);

    expect(MembershipService.requireProjectRole).toHaveBeenCalledWith(
      'user-1',
      'project-1',
      ['owner', 'admin', 'editor', 'viewer'],
    );
    expect(Task.findLatestByProject).toHaveBeenCalledWith('project-1', 'extract-flows', 'completed');
  });
});
