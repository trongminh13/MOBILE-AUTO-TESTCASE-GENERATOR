const { v4: uuidv4 } = require('uuid');
const { Document } = require('../models');
const SessionState = require('../models/SessionState');
const supabase = require('../config/database');
const { MAX_FILE_SIZE, SUPABASE_STORAGE_BUCKET } = require('../config/environment');

class DocumentService {
  /**
   * Upload file to Supabase Storage and create document record
   * @param {Object} file - Multer file object
   * @param {string|null} folderId - Optional folder ID
   * @returns {Promise<Object>} Document record
   */
  async uploadFile(file, folderId = null) {
    if (file.size > MAX_FILE_SIZE) {
      throw new Error(`File size exceeds maximum allowed size of ${MAX_FILE_SIZE / 1024 / 1024}MB`);
    }

    const documentId = uuidv4();
    const extension = file.originalname.split('.').pop();
    const storagePath = `${folderId || 'root'}/${documentId}.${extension}`;

    // Upload to Supabase Storage
    const { error: uploadError } = await supabase
      .storage
      .from(SUPABASE_STORAGE_BUCKET)
      .upload(storagePath, file.buffer, {
        contentType: file.mimetype,
        upsert: false,
      });

    if (uploadError) {
      throw new Error(`Failed to upload file: ${uploadError.message}`);
    }

    // Create document record
    const document = await Document.create({
      id: documentId,
      fileName: file.originalname,
      fileType: file.mimetype,
      filePath: storagePath,
      fileSize: file.size,
      folderId,
      status: 'uploaded',
    });

    return document;
  }

  /**
   * Get document by ID
   * @param {string} documentId
   * @returns {Promise<Object|null>} Document record
   */
  async getDocumentById(documentId) {
    return Document.findById(documentId);
  }

  /**
   * Get signed URL for a document
   * @param {string} documentId
   * @param {number} expiresIn - URL expiry in seconds
   * @returns {Promise<{url: string}>} Signed URL
   */
  async getSignedUrl(documentId, expiresIn = 3600) {
    const document = await Document.findById(documentId);
    if (!document) {
      throw new Error('Document not found');
    }

    const { data, error } = await supabase
      .storage
      .from(SUPABASE_STORAGE_BUCKET)
      .createSignedUrl(document.filePath, expiresIn);

    if (error) {
      throw new Error(`Failed to generate signed URL: ${error.message}`);
    }

    return { url: data.signedUrl };
  }

  /**
   * Download file content from Supabase Storage as text
   * @param {string} documentId
   * @returns {Promise<string>} File content as string
   */
  async getContent(documentId) {
    const document = await Document.findById(documentId);
    if (!document) {
      throw new Error('Document not found');
    }

    // Get signed URL
    const { data: signedData, error: signError } = await supabase
      .storage
      .from(SUPABASE_STORAGE_BUCKET)
      .createSignedUrl(document.filePath, 60); // short-lived URL

    if (signError) {
      throw new Error(`Failed to generate signed URL: ${signError.message}`);
    }

    // Fetch content
    const res = await fetch(signedData.signedUrl);
    if (!res.ok) {
      throw new Error(`Failed to download file: ${res.status} ${res.statusText}`);
    }

    return await res.text();
  }

  /**
   * Update document status
   * @param {string} documentId
   * @param {string} status
   * @returns {Promise<Object>} Updated document
   */
  async updateStatus(documentId, status) {
    const document = await Document.findById(documentId);
    if (!document) {
      throw new Error('Document not found');
    }
    return Document.update(documentId, { status });
  }

  /**
   * Get all documents
   * @param {Object} options - Query options
   * @returns {Promise<Object>} List of documents with count
   */
  async getAllDocuments(options = {}) {
    const { limit = 50, offset = 0 } = options;
    return Document.list({ limit, offset });
  }

  /**
   * Delete a document and its file from storage
   * @param {string} documentId
   * @returns {Promise<boolean>} Success status
   */
  async deleteDocument(documentId) {
    const document = await Document.findById(documentId);
    if (!document) {
      throw new Error('Document not found');
    }

    // Delete file from Supabase Storage
    try {
      await supabase
        .storage
        .from(SUPABASE_STORAGE_BUCKET)
        .remove([document.filePath]);
    } catch (error) {
      console.warn('[DocumentService] File not found in storage:', document.filePath);
    }

    // Delete all tasks that reference this document
    // This handles the FK constraint: tasks.document_id → documents.id
    await supabase
      .from('tasks')
      .delete()
      .eq('document_id', documentId);

    // Also remove this document from any document_ids arrays in remaining tasks
    // (for multi-document tasks)
    const { data: tasksWithDoc } = await supabase
      .from('tasks')
      .select('id')
      .contains('document_ids', [documentId]);

    if (tasksWithDoc && tasksWithDoc.length > 0) {
      for (const task of tasksWithDoc) {
        // Remove documentId from the array
        const { data: taskData } = await supabase
          .from('tasks')
          .select('document_ids')
          .eq('id', task.id)
          .single();

        if (taskData?.document_ids) {
          const updatedIds = taskData.document_ids.filter(id => id !== documentId);
          if (updatedIds.length > 0) {
            await supabase
              .from('tasks')
              .update({ document_ids: updatedIds })
              .eq('id', task.id);
          } else {
            // If no docs left, delete the task
            await supabase
              .from('tasks')
              .delete()
              .eq('id', task.id);
          }
        }
      }
    }

    await Document.delete(documentId);
    
    // Auto-clear session state if this document was part of saved selection
    await SessionState.removeDocIds([documentId]);
    
    return true;
  }
}

module.exports = new DocumentService();
