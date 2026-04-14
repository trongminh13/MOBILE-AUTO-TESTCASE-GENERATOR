const supabase = require('../config/database');

class TestcaseModel {
  /**
   * Create a new testcase record
   */
  static async create(data) {
    const { data: record, error } = await supabase
      .from('testcases')
      .insert([{
        id: data.id,
        task_id: data.taskId,
        feature_name: data.featureName,
        flow_name: data.flowName,
        scenario_data: data.scenarioData,
        automation_yaml: data.automationYaml,
        yaml_filename: data.yamlFilename,
      }])
      .select()
      .single();

    if (error) throw error;
    return this._map(record);
  }

  /**
   * Bulk create new testcase records
   */
  static async bulkCreate(dataArray) {
    if (!dataArray || dataArray.length === 0) return [];
    
    const payload = dataArray.map(data => ({
      id: data.id,
      task_id: data.taskId,
      feature_name: data.featureName,
      flow_name: data.flowName,
      scenario_data: data.scenarioData,
      automation_yaml: data.automationYaml,
      yaml_filename: data.yamlFilename,
    }));

    const { data: records, error } = await supabase
      .from('testcases')
      .insert(payload)
      .select();

    if (error) throw error;
    return (records || []).map(row => this._map(row));
  }

  /**
   * Find testcases by task ID
   */
  static async findByTaskId(taskId) {
    const { data, error } = await supabase
      .from('testcases')
      .select('*')
      .eq('task_id', taskId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return (data || []).map(this._map);
  }

  /**
   * Map DB columns to camelCase
   */
  static _map(row) {
    if (!row) return null;
    return {
      id: row.id,
      taskId: row.task_id,
      featureName: row.feature_name,
      flowName: row.flow_name,
      scenarioData: row.scenario_data,
      automationYaml: row.automation_yaml,
      yamlFilename: row.yaml_filename,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}

module.exports = TestcaseModel;
