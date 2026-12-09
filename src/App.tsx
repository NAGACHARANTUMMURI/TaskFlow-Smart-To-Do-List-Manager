import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  Check, CheckCheck, Circle, ClipboardList, Edit3, ListTodo, Plus,
  Search, Sparkles, Trash2, X
} from 'lucide-react'
import type { Filter, Task } from './types'

const STORAGE_KEY = 'taskflow-tasks-v1'

function readTasks(): Task[] {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return value ? JSON.parse(value) as Task[] : []
  } catch {
    return []
  }
}

function App() {
  const [tasks, setTasks] = useState<Task[]>(readTasks)
  const [filter, setFilter] = useState<Filter>('All')
  const [search, setSearch] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formOpen, setFormOpen] = useState(false)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  }, [tasks])

  const completedCount = tasks.filter(task => task.completed).length
  const activeCount = tasks.length - completedCount
  const progress = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0

  const visibleTasks = useMemo(() => tasks
    .filter(task => filter === 'All' || (filter === 'Active' ? !task.completed : task.completed))
    .filter(task => `${task.title} ${task.description ?? ''}`.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => Number(a.completed) - Number(b.completed) || b.createdAt.localeCompare(a.createdAt)),
  [tasks, filter, search])

  function resetForm() {
    setTitle('')
    setDescription('')
    setEditingId(null)
    setFormOpen(false)
  }

  function saveTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const cleanTitle = title.trim()
    if (!cleanTitle) return
    const now = new Date().toISOString()
    if (editingId) {
      setTasks(current => current.map(task => task.id === editingId
        ? { ...task, title: cleanTitle, description: description.trim(), updatedAt: now }
        : task))
    } else {
      setTasks(current => [{
        id: crypto.randomUUID(),
        title: cleanTitle,
        description: description.trim(),
        completed: false,
        createdAt: now,
        updatedAt: now,
      }, ...current])
    }
    resetForm()
  }

  function startEdit(task: Task) {
    setTitle(task.title)
    setDescription(task.description ?? '')
    setEditingId(task.id)
    setFormOpen(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function toggleTask(id: string) {
    const now = new Date().toISOString()
    setTasks(current => current.map(task => task.id === id
      ? { ...task, completed: !task.completed, updatedAt: now }
      : task))
  }

  function deleteTask(id: string) {
    setTasks(current => current.filter(task => task.id !== id))
    if (editingId === id) resetForm()
  }

  const filters: Filter[] = ['All', 'Active', 'Completed']

  return (
    <main className="page-shell">
      <div className="app-wrap">
        <header className="topbar">
          <a className="brand" href="#" aria-label="TaskFlow home">
            <span className="brand-mark"><CheckCheck size={21} /></span>
            <span>taskflow<span className="brand-dot">.</span></span>
          </a>
          <div className="topbar-note"><span className="live-dot" /> Your personal productivity space</div>
        </header>

        <section className="welcome">
          <div>
            <div className="eyebrow"><Sparkles size={14} /> MAKE TODAY COUNT</div>
            <h1>Get things done.<br /><span>One task at a time.</span></h1>
            <p>A clear mind starts with a clear list. What would you like to accomplish?</p>
          </div>
          <div className="date-card">
            <span className="date-label">TODAY</span>
            <strong>{new Intl.DateTimeFormat('en', { weekday: 'long' }).format(new Date())}</strong>
            <span>{new Intl.DateTimeFormat('en', { month: 'long', day: 'numeric', year: 'numeric' }).format(new Date())}</span>
          </div>
        </section>

        <section className="stats-grid" aria-label="Task summary">
          <div className="stat-card"><div className="stat-icon purple"><ListTodo size={19} /></div><div><span>Total tasks</span><strong>{tasks.length}</strong></div></div>
          <div className="stat-card"><div className="stat-icon orange"><Circle size={18} /></div><div><span>In progress</span><strong>{activeCount}</strong></div></div>
          <div className="stat-card"><div className="stat-icon green"><Check size={19} /></div><div><span>Completed</span><strong>{completedCount}</strong></div></div>
          <div className="stat-card progress-stat"><div className="progress-head"><span>Daily progress</span><strong>{progress}%</strong></div><div className="progress-track"><div className="progress-fill" style={{ width: `${progress}%` }} /></div><small>{completedCount} of {tasks.length} tasks completed</small></div>
        </section>

        <section className="task-panel">
          <div className="panel-heading">
            <div><div className="section-kicker">YOUR WORKSPACE</div><h2>My tasks <span className="count-pill">{tasks.length}</span></h2></div>
            <button className="primary-button" onClick={() => { setFormOpen(true); setEditingId(null); setTitle(''); setDescription('') }}>
              <Plus size={18} /> Add task
            </button>
          </div>

          {formOpen && (
            <form className="task-form" onSubmit={saveTask}>
              <div className="form-title-row"><h3>{editingId ? 'Edit task' : 'Create a new task'}</h3><button type="button" className="icon-button" onClick={resetForm} aria-label="Close form"><X size={18} /></button></div>
              <label htmlFor="task-title">Task title <span>*</span></label>
              <input id="task-title" autoFocus value={title} onChange={event => setTitle(event.target.value)} placeholder="e.g. Finish project presentation" maxLength={100} required />
              <label htmlFor="task-description">Description <small>(optional)</small></label>
              <textarea id="task-description" value={description} onChange={event => setDescription(event.target.value)} placeholder="Add a few details..." rows={2} maxLength={300} />
              <div className="form-actions"><button type="button" className="text-button" onClick={resetForm}>Cancel</button><button className="primary-button" type="submit">{editingId ? 'Save changes' : <><Plus size={17} /> Create task</>}</button></div>
            </form>
          )}

          <div className="toolbar">
            <div className="filter-tabs" role="group" aria-label="Filter tasks">
              {filters.map(item => <button key={item} className={`filter-tab ${filter === item ? 'selected' : ''}`} onClick={() => setFilter(item)}>{item}{item === 'All' ? ` (${tasks.length})` : item === 'Active' ? ` (${activeCount})` : ` (${completedCount})`}</button>)}
            </div>
            <div className="search-box"><Search size={16} /><input aria-label="Search tasks" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search tasks..." /></div>
          </div>

          <div className="task-list">
            {visibleTasks.length ? visibleTasks.map(task => (
              <article className={`task-row ${task.completed ? 'is-complete' : ''}`} key={task.id}>
                <button className={`check-button ${task.completed ? 'checked' : ''}`} onClick={() => toggleTask(task.id)} aria-label={task.completed ? `Mark ${task.title} active` : `Complete ${task.title}`}>
                  {task.completed && <Check size={15} />}
                </button>
                <div className="task-copy"><h3>{task.title}</h3>{task.description && <p>{task.description}</p>}<span className="task-date">Added {new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(new Date(task.createdAt))}</span></div>
                <span className={`status ${task.completed ? 'done' : 'active'}`}>{task.completed ? 'Completed' : 'Active'}</span>
                <div className="task-actions"><button className="icon-button" onClick={() => startEdit(task)} aria-label={`Edit ${task.title}`}><Edit3 size={16} /></button><button className="icon-button delete-button" onClick={() => deleteTask(task.id)} aria-label={`Delete ${task.title}`}><Trash2 size={16} /></button></div>
              </article>
            )) : (
              <div className="empty-state"><div className="empty-icon"><ClipboardList size={25} /></div><h3>{search ? 'No matching tasks' : filter === 'Completed' ? 'Nothing completed yet' : filter === 'Active' ? 'You’re all caught up!' : 'Your list is a blank canvas'}</h3><p>{search ? 'Try another search term.' : filter === 'Completed' ? 'Complete a task and it will show up here.' : filter === 'Active' ? 'Enjoy the breathing room, or add another task.' : 'Add your first task and start building momentum.'}</p>{!search && filter === 'All' && <button className="primary-button" onClick={() => setFormOpen(true)}><Plus size={17} /> Add your first task</button>}</div>
            )}
          </div>
          <footer className="panel-footer"><span><span className="footer-dot" /> Saved automatically on this device</span><span>{activeCount} task{activeCount === 1 ? '' : 's'} left to do</span></footer>
        </section>
        <footer className="page-footer">Made for a more focused day <span>✦</span> TaskFlow</footer>
      </div>
    </main>
  )
}

export default App
