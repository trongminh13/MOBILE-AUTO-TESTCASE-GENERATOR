const DocumentService = require('../services/DocumentService');

class DocumentController {
  /**
   * Handle file upload
   * POST /api/v1/documents/upload
   */
  async upload(req, res, next) {
    try {
      if (!req.file) {
        return res.status(400).json({
          status: 'error',
          message: 'No file uploaded',
        });
      }

      const folderId = req.body.folder_id || null;
      const document = await DocumentService.uploadFile(req.file, folderId);

      return res.status(201).json({
        status: 'success',
        data: {
          document_id: document.id,
          file_name: document.fileName,
          file_type: document.fileType,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get document by ID
   * GET /api/v1/documents/:id
   */
  async getById(req, res, next) {
    try {
      const { id } = req.params;
      const document = await DocumentService.getDocumentById(id);

      if (!document) {
        return res.status(404).json({
          status: 'error',
          message: 'Document not found',
        });
      }

      return res.json({
        status: 'success',
        data: {
          document_id: document.id,
          file_name: document.fileName,
          file_type: document.fileType,
          file_size: document.fileSize,
          status: document.status,
          created_at: document.createdAt,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * List all documents
   * GET /api/v1/documents
   */
  async list(req, res, next) {
    try {
      const { limit, offset } = req.query;
      const result = await DocumentService.getAllDocuments({
        limit: parseInt(limit, 10) || 50,
        offset: parseInt(offset, 10) || 0,
      });

      return res.json({
        status: 'success',
        data: result.rows.map((doc) => ({
          document_id: doc.id,
          file_name: doc.fileName,
          file_type: doc.fileType,
          file_size: doc.fileSize,
          status: doc.status,
          created_at: doc.createdAt,
        })),
        total: result.count,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get signed URL for document preview
   * GET /api/v1/documents/:id/preview
   */
  async getPreviewUrl(req, res, next) {
    try {
      const { id } = req.params;
      const { url } = await DocumentService.getSignedUrl(id, 3600);
      const document = await DocumentService.getDocumentById(id);

      return res.json({
        status: 'success',
        data: {
          url,
          file_type: document?.fileType,
          file_name: document?.fileName,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete a document
   * DELETE /api/v1/documents/:id
   */
  async delete(req, res, next) {
    try {
      const { id } = req.params;
      await DocumentService.deleteDocument(id);

      return res.json({
        status: 'success',
        message: 'Document deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new DocumentController();
