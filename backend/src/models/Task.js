const supabase = require('../config/database');

class TaskModel {
  /**
   * Create a new task record
   */
  static async create(data) {
    const { data: record, error } = await supabase
      .from('tasks')
      .insert([{
        id: data.id,
        document_id: data.documentId,
        document_ids: data.documentIds || [data.documentId], // Store as JSON array
        type: data.type,
        status: data.status || 'pending',
        prompt_profile: data.promptProfile,
        result: data.result,
        error: data.error,
      }])
      .select()
      .single();

    if (error) throw error;
    return this._map(record);
  }

  /**
   * Find task by ID
   */
  static async findById(id) {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }
    return this._map(data);
  }

  /**
   * Find task with related document
   */
  static async findByIdWithDocument(id) {
    const { data, error } = await supabase
      .from('tasks')
      .select(`
        *,
        document:documents(id, file_name, file_type)
      `)
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }
    return this._mapWithDocument(data);
  }

  /**
   * Update task
   */
  static async update(id, data) {
    const { data: record, error } = await supabase
      .from('tasks')
      .update(data)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return this._map(record);
  }

  /**
   * List tasks by document ID
   */
  static async findByDocumentId(documentId) {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('document_id', documentId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []).map(this._map);
  }

  /**
   * List tasks with optional filters
   * @param {Object} filters
   * @param {string=} filters.type
   * @param {string=} filters.status
   * @param {string=} filters.documentId
   * @param {number=} filters.limit
   * @returns {Promise<Object[]>}
   */
  static async list(filters = {}) {
    const limit = Number.isFinite(filters.limit) ? filters.limit : 50;
    let query = supabase
      .from('tasks')
      .select('*')
      .order('updated_at', { ascending: false })
      .limit(Math.max(1, Math.min(limit, 200)));

    if (filters.type) {
      query = query.eq('type', filters.type);
    }
    if (filters.status) {
      query = query.eq('status', filters.status);
    }
    if (filters.documentId) {
      query = query.eq('document_id', filters.documentId);
    }

    const { data, error } = await query;
    if (error) throw error;
    return (data || []).map(this._map);
  }

  /**
   * Find the latest task by document ID and status
   * @param {string} documentId
   * @param {string} status - Filter by status (e.g. 'completed')
   * @returns {Promise<Object|null>} Latest task or null
   */
  static async findLatestByDocument(documentId, status = null) {
    let query = supabase
      .from('tasks')
      .select('*')
      .eq('document_id', documentId)
      .order('created_at', { ascending: false })
      .limit(1);

    if (status) {
      query = query.eq('status', status);
    }

    const { data, error } = await query.single();

    if (error) {
      if (error.code === 'PGRST116') return null; // No rows found
      throw error;
    }
    return this._map(data);
  }

  /**
   * Map DB columns to camelCase
   */
  static _map(row) {
    if (!row) return null;
    return {
      id: row.id,
      documentId: row.document_id,
      documentIds: row.document_ids || [row.document_id],
      type: row.type,
      status: row.status,
      promptProfile: row.prompt_profile,
      result: row.result,
      error: row.error,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  static _mapWithDocument(row) {
    const task = this._map(row);
    if (row.document) {
      task.document = {
        id: row.document.id,
        fileName: row.document.file_name,
        fileType: row.document.file_type,
      };
    }
    return task;
  }
}

module.exports = TaskModel;
