import { supabase } from './supabase'

// ── Projects ──────────────────────────────────────────────────────────────────

export async function getProjects() {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .order('created_at', { ascending: true })
  if (error) throw error
  return data
}

export async function createProject({ name, password, color, members }) {
  const { data, error } = await supabase
    .from('projects')
    .insert([{ name, password, color, members: members || [] }])
    .select()
  if (error) throw error
  return data[0]
}

export async function updateProject(id, updates) {
  const { error } = await supabase
    .from('projects')
    .update(updates)
    .eq('id', id)
  if (error) throw error
}

export async function deleteProject(id) {
  const { error } = await supabase
    .from('projects')
    .delete()
    .eq('id', id)
  if (error) throw error
}

// ── Tasks ──────────────────────────────────────────────────────────────────────

export async function getTasks(projectId) {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('project_id', projectId)
    .order('created_at', { ascending: true })
  if (error) throw error
  return data
}

export async function createTask(projectId, { title, assignee, dueDate, priority, status }) {
  const { data, error } = await supabase
    .from('tasks')
    .insert([{
      project_id: projectId,
      title,
      assignee: assignee || '',
      due_date: dueDate || '',
      priority: priority || 'medium',
      status: status || 'todo',
      comments: []
    }])
    .select()
  if (error) throw error
  return data[0]
}

export async function updateTask(projectId, taskId, updates) {
  const mapped = {}
  for (const [k, v] of Object.entries(updates)) {
    if (k === 'dueDate') mapped['due_date'] = v
    else mapped[k] = v
  }
  const { error } = await supabase
    .from('tasks')
    .update(mapped)
    .eq('id', taskId)
    .eq('project_id', projectId)
  if (error) throw error
}

export async function deleteTask(projectId, taskId) {
  const { error } = await supabase
    .from('tasks')
    .delete()
    .eq('id', taskId)
    .eq('project_id', projectId)
  if (error) throw error
}

export async function addComment(projectId, taskId, { author, text }) {
  const { data, error } = await supabase
    .from('tasks')
    .select('comments')
    .eq('id', taskId)
    .single()
  if (error) throw error

  const existing = data.comments || []
  const updated = [...existing, {
    id: Date.now().toString(),
    author,
    text,
    createdAt: new Date().toISOString()
  }]

  const { error: updateError } = await supabase
    .from('tasks')
    .update({ comments: updated })
    .eq('id', taskId)
  if (updateError) throw updateError
}
