const { v4: uuidv4 } = require('uuid');
const { Project, Folder, Document } = require('../models');
const DocumentService = require('./DocumentService');
const { ApiError } = require('../middleware/errorHandler');

class ProjectService {
  async listProjects() {
    return Project.list();
  }

  async createProject(name) {
    if (!name || !name.trim()) {
      throw new ApiError(400, 'Project name is required');
    }
    return Project.create({
      id: uuidv4(),
      name: name.trim(),
    });
  }

  async renameProject(projectId, name) {
    const project = await Project.findById(projectId);
    if (!project) throw new ApiError(404, 'Project not found');
    if (!name || !name.trim()) throw new ApiError(400, 'Project name is required');
    return Project.update(projectId, { name: name.trim() });
  }

  async deleteProject(projectId) {
    const project = await Project.findById(projectId);
    if (!project) throw new ApiError(404, 'Project not found');

    const projectDocs = await Document.list({ projectId, limit: 1000, offset: 0 });
    const docIds = projectDocs.rows.map((d) => d.id);
    for (const docId of docIds) {
      await DocumentService.deleteDocument(docId);
    }

    await Project.delete(projectId);
    return true;
  }

  async getProjectTree(projectId) {
    const project = await Project.findById(projectId);
    if (!project) throw new ApiError(404, 'Project not found');

    const [folders, docsResult] = await Promise.all([
      Folder.listByProjectId(projectId),
      Document.list({ projectId, limit: 1000, offset: 0 }),
    ]);

    return {
      project,
      folders,
      documents: docsResult.rows,
    };
  }
}

module.exports = new ProjectService();
