export type Task = {
  id: string
  title: string
  description?: string
  completed: boolean
  createdAt: string
  updatedAt: string
}

export type Filter = 'All' | 'Active' | 'Completed'
