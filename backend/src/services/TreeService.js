const { Project, Folder, Document } = require('../models');

class TreeService {
  async getTree() {
    const projects = await Project.list();
    const folders = await Folder.listAll();
    const docs = await Document.list({ limit: 5000, offset: 0 });

    return {
      projects,
      folders,
      documents: docs.rows,
    };
  }
}

module.exports = new TreeService();
