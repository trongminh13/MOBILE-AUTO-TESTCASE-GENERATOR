const supabase = require('../config/database');

/**
 * Session State Model - Persist UI state between sessions
 */
class SessionStateModel {
  /**
   * Upsert session state (insert or update)
   * Uses manual check instead of ON CONFLICT to avoid constraint dependency
   */
  static async upsert(data) {
    // First try to find existing record
    const { data: existing } = await supabase
      .from('session_states')
      .select('*')
      .eq('page', data.page)
      .single();

    if (existing) {
      // Update existing
      const { data: record, error } = await supabase
        .from('session_states')
        .update({
          selected_doc_ids: data.selectedDocIds || [],
          task_id: data.taskId || null,
          metadata: data.metadata || {},
          updated_at: new Date().toISOString(),
        })
        .eq('page', data.page)
        .select()
        .single();

      if (error) throw error;
      return this._map(record);
    } else {
      // Insert new
      const { data: record, error } = await supabase
        .from('session_states')
        .insert([{
          page: data.page,
          selected_doc_ids: data.selectedDocIds || [],
          task_id: data.taskId || null,
          metadata: data.metadata || {},
        }])
        .select()
        .single();

      if (error) throw error;
      return this._map(record);
    }
  }

  /**
   * Find session state by page
   */
  static async findByPage(page) {
    const { data, error } = await supabase
      .from('session_states')
      .select('*')
      .eq('page', page)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null; // No rows found
      throw error;
    }
    return this._map(data);
  }

  /**
   * Delete session state by page
   */
  static async deleteByPage(page) {
    const { error } = await supabase
      .from('session_states')
      .delete()
      .eq('page', 'flow_analysis');

    if (error) throw error;
    return true;
  }

  /**
   * Update selected_doc_ids to remove deleted document IDs
   */
  static async removeDocIds(docIdsToRemove) {
    // Get current state
    const state = await this.findByPage('flow_analysis');
    if (!state) return;

    const updatedDocIds = state.selectedDocIds.filter(id => !docIdsToRemove.includes(id));
    
    // If no docs left, delete the state
    if (updatedDocIds.length === 0) {
      await this.deleteByPage('flow_analysis');
      return;
    }

    // Otherwise update the state
    await this.upsert({
      page: 'flow_analysis',
      selectedDocIds: updatedDocIds,
      taskId: state.taskId,
      metadata: state.metadata,
    });
  }

  /**
   * Map DB columns to camelCase
   */
  static _map(row) {
    if (!row) return null;
    return {
      id: row.id,
      page: row.page,
      selectedDocIds: row.selected_doc_ids || [],
      taskId: row.task_id,
      metadata: row.metadata || {},
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}

module.exports = SessionStateModel;
