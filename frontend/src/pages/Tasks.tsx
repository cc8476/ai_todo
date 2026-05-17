import { useEffect, useState } from 'react';
import { useStore } from '../store';
import { useSearchParams } from 'react-router-dom';
import { 
  Plus, 
  Calendar,
  Pencil,
  Trash2,
  X,
  Eye,
  Link2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ListFilter,
  CalendarDays
} from 'lucide-react';
import type { Task } from '../types';
import RichTextEditor from '../components/RichTextEditor';

type TaskFormData = {
  title: string;
  description: string;
  project_id: string;
  priority: number;
  status: 'pending' | 'done';
  due_date: string;
  has_due_date: boolean;
  critical_paths: string[];
};

const ITEMS_PER_PAGE = 15;

export default function Tasks() {
  const { tasks, projects, fetchTasks, fetchProjects, createTask, updateTask, updateTaskStatus, deleteTask } = useStore();
  const [searchParams] = useSearchParams();
  const projectFilter = searchParams.get('project');
  
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [priorities, setPriorities] = useState<{ id: string; level: number; label: string }[]>([]);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'done'>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [dueDateFilter, setDueDateFilter] = useState<'week' | 'month' | 'year' | 'none' | 'all'>('week');
  const [selectedProjectId, setSelectedProjectId] = useState<string>(projectFilter || '');
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchProjects();
    fetchTasks();
    
    const savedPriorities = localStorage.getItem('app_priorities');
    if (savedPriorities) {
      setPriorities(JSON.parse(savedPriorities));
    } else {
      const defaultPriorities = [
        { id: '1', level: 5, label: '紧急重要' },
        { id: '2', level: 4, label: '重要' },
        { id: '3', level: 3, label: '普通' },
        { id: '4', level: 2, label: '低' },
        { id: '5', level: 1, label: '可忽略' },
      ];
      setPriorities(defaultPriorities);
      localStorage.setItem('app_priorities', JSON.stringify(defaultPriorities));
    }
  }, [fetchProjects, fetchTasks]);

  const filteredTasks = tasks.filter(t => {
    if (selectedProjectId && t.project_id !== selectedProjectId) return false;
    if (statusFilter !== 'all' && t.status !== statusFilter) return false;
    if (searchTerm && !t.title.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfWeek = new Date(today);
    endOfWeek.setDate(today.getDate() + (7 - today.getDay()));
    const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    const endOfYear = new Date(today.getFullYear(), 11, 31);
    
    if (dueDateFilter === 'week') {
      const taskDate = t.due_date ? new Date(t.due_date) : null;
      if (!taskDate || taskDate < today || taskDate > endOfWeek) return false;
    } else if (dueDateFilter === 'month') {
      const taskDate = t.due_date ? new Date(t.due_date) : null;
      if (!taskDate || taskDate < today || taskDate > endOfMonth) return false;
    } else if (dueDateFilter === 'year') {
      const taskDate = t.due_date ? new Date(t.due_date) : null;
      if (!taskDate || taskDate < today || taskDate > endOfYear) return false;
    } else if (dueDateFilter === 'none') {
      if (t.has_due_date || t.due_date) return false;
    }
    
    if (dateFrom && t.due_date && t.due_date < dateFrom) return false;
    if (dateTo && t.due_date && t.due_date > dateTo) return false;
    return true;
  });

  const totalPages = Math.ceil(filteredTasks.length / ITEMS_PER_PAGE);
  const paginatedTasks = filteredTasks.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, dateFrom, dateTo, selectedProjectId, dueDateFilter]);

  const getInitialFormData = () => ({
    title: '',
    description: '',
    project_id: projectFilter || '',
    priority: 3,
    status: 'pending' as const,
    due_date: '',
    has_due_date: false,
    critical_paths: [] as string[]
  });

  const [formData, setFormData] = useState<TaskFormData>(getInitialFormData());
  const [newCriticalPath, setNewCriticalPath] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const taskData = {
      title: formData.title,
      description: formData.description || undefined,
      project_id: formData.project_id || undefined,
      priority: formData.priority,
      status: formData.status,
      due_date: formData.due_date || undefined,
      has_due_date: formData.has_due_date,
      critical_paths: formData.critical_paths.filter(p => p.trim() !== '')
    };
    
    if (editingTask) {
      await updateTask(editingTask.id, taskData);
    } else {
      await createTask(taskData);
    }
    setShowForm(false);
    setEditingTask(null);
    setFormData(getInitialFormData());
    setNewCriticalPath('');
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setFormData({
      title: task.title,
      description: task.description || '',
      project_id: task.project_id || '',
      priority: task.priority,
      status: task.status,
      due_date: task.due_date || '',
      has_due_date: task.has_due_date,
      critical_paths: task.critical_paths || []
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('确定要删除这个任务吗？')) {
      await deleteTask(id);
    }
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    await updateTaskStatus(id, newStatus);
  };

  const handleOpenTaskDetail = (task: Task) => {
    setSelectedTask(task);
  };

  const handleCloseTaskDetail = () => {
    setSelectedTask(null);
  };

  const addCriticalPath = () => {
    const trimmed = newCriticalPath.trim();
    if (trimmed && trimmed.length <= 100 && formData.critical_paths.length < 10) {
      setFormData({
        ...formData,
        critical_paths: [...formData.critical_paths, trimmed]
      });
      setNewCriticalPath('');
    }
  };

  const removeCriticalPath = (index: number) => {
    setFormData({
      ...formData,
      critical_paths: formData.critical_paths.filter((_, i) => i !== index)
    });
  };

  const getProjectName = (projectId: string | undefined) => {
    if (!projectId) return '-';
    const project = projects.find(p => p.id === projectId);
    return project?.name || '-';
  };

  const getProjectColor = (projectId: string | undefined) => {
    if (!projectId) return 'bg-slate-100 text-slate-600';
    const colors = [
      'bg-indigo-100 text-indigo-700',
      'bg-violet-100 text-violet-700',
      'bg-purple-100 text-purple-700',
      'bg-pink-100 text-pink-700',
      'bg-rose-100 text-rose-700',
      'bg-red-100 text-red-700',
      'bg-orange-100 text-orange-700',
      'bg-amber-100 text-amber-700',
      'bg-green-100 text-green-700',
      'bg-emerald-100 text-emerald-700',
      'bg-teal-100 text-teal-700',
      'bg-cyan-100 text-cyan-700',
      'bg-sky-100 text-sky-700',
    ];
    let hash = 0;
    for (let i = 0; i < projectId.length; i++) {
      hash = projectId.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-slate-900 tracking-tight mb-2">任务列表</h1>
          <p className="text-lg text-slate-500">
            {projectFilter ? `查看项目: ${projects.find(p => p.id === projectFilter)?.name}` : '管理您的所有任务'}
          </p>
        </div>
        <button
          onClick={() => {
            setEditingTask(null);
            setFormData(getInitialFormData());
            setNewCriticalPath('');
            setShowForm(true);
          }}
          className="flex items-center gap-3 bg-indigo-600 text-white px-6 py-3 rounded-xl text-lg font-medium hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-500/20"
        >
          <Plus className="w-6 h-6" />
          新建任务
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-slate-900">
              {editingTask ? '编辑任务' : '新建任务'}
            </h2>
            <button
              onClick={() => {
                setShowForm(false);
                setEditingTask(null);
              }}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-slate-400" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-base font-medium text-slate-700 mb-2">标题</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-5 py-4 text-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  placeholder="输入任务标题..."
                  required
                />
              </div>
              <div>
                <label className="block text-base font-medium text-slate-700 mb-2">项目</label>
                <select
                  value={formData.project_id}
                  onChange={(e) => setFormData({ ...formData, project_id: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-5 py-4 text-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                >
                  <option value="">选择项目</option>
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-base font-medium text-slate-700 mb-2">优先级</label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) })}
                  className="w-full border border-slate-200 rounded-xl px-5 py-4 text-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                >
                  {priorities.map(p => (
                    <option key={p.id} value={p.level}>{p.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-base font-medium text-slate-700 mb-2">状态</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as 'pending' | 'done' })}
                  className="w-full border border-slate-200 rounded-xl px-5 py-4 text-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                >
                  <option value="pending">未完成</option>
                  <option value="done">已完成</option>
                </select>
              </div>
              <div>
                <label className="block text-base font-medium text-slate-700 mb-2">截止日期</label>
                <div className="flex items-center gap-4">
                  <input
                    type="date"
                    value={formData.due_date}
                    onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                    className="flex-1 border border-slate-200 rounded-xl px-5 py-4 text-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  />
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.has_due_date}
                      onChange={(e) => setFormData({ ...formData, has_due_date: e.target.checked })}
                      className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-slate-600">有截止日期</span>
                  </label>
                </div>
              </div>
              <div className="md:col-span-2">
                <label className="block text-base font-medium text-slate-700 mb-2">描述</label>
                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <RichTextEditor
                    content={formData.description}
                    onChange={(html) => setFormData({ ...formData, description: html })}
                  />
                </div>
              </div>
              <div className="md:col-span-2">
                <label className="block text-base font-medium text-slate-700 mb-2">关键路径 (可选，最多10个)</label>
                <div className="space-y-3">
                  {formData.critical_paths.map((path, index) => (
                    <div key={index} className="flex items-center gap-2 bg-amber-50 px-4 py-2 rounded-lg">
                      <span className="text-amber-600">#{index + 1}</span>
                      <span className="flex-1 text-amber-800">{path}</span>
                      <button
                        type="button"
                        onClick={() => removeCriticalPath(index)}
                        className="p-1 hover:bg-amber-100 rounded"
                      >
                        <X className="w-4 h-4 text-amber-500" />
                      </button>
                    </div>
                  ))}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newCriticalPath}
                      onChange={(e) => setNewCriticalPath(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addCriticalPath())}
                      placeholder="输入关键路径，回车添加..."
                      maxLength={100}
                      className="flex-1 border border-slate-200 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={addCriticalPath}
                      className="px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors"
                    >
                      添加
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-indigo-700 transition-colors"
              >
                {editingTask ? '更新' : '创建'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingTask(null);
                }}
                className="bg-slate-100 text-slate-700 px-6 py-2.5 rounded-xl font-medium hover:bg-slate-200 transition-colors"
              >
                取消
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
        <div className="p-4 border-b border-slate-200">
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex-1 min-w-[200px]">
              <input
                type="text"
                placeholder="搜索任务标题..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'pending' | 'done')}
              className="border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
            >
              <option value="all">全部状态</option>
              <option value="pending">未完成</option>
              <option value="done">已完成</option>
            </select>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {(searchTerm || statusFilter !== 'all' || dateFrom || dateTo) && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('all');
                  setDateFrom('');
                  setDateTo('');
                }}
                className="text-sm text-slate-500 hover:text-indigo-600 transition-colors"
              >
                清除筛选
              </button>
            )}
          </div>
          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-2">
                <CalendarDays className="w-4 h-4 text-slate-400" />
                <div className="flex gap-1">
                  {[
                    { key: 'week', label: '本周' },
                    { key: 'month', label: '本月' },
                    { key: 'year', label: '本年' },
                    { key: 'none', label: '无截止' },
                    { key: 'all', label: '全部' },
                  ].map(item => (
                    <button
                      key={item.key}
                      onClick={() => setDueDateFilter(item.key as typeof dueDateFilter)}
                      className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                        dueDateFilter === item.key 
                          ? 'bg-indigo-600 text-white' 
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                  showFilters ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <ListFilter className="w-4 h-4" />
                按项目
              </button>
              {selectedProjectId && (
                <button
                  onClick={() => setSelectedProjectId('')}
                  className="text-sm text-indigo-600 hover:text-indigo-700"
                >
                  清除项目
                </button>
              )}
            </div>
            <div className="text-sm text-slate-500">
              共 {filteredTasks.length} 个任务
            </div>
          </div>
          {showFilters && (
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedProjectId('')}
                className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                  selectedProjectId === '' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                全部
              </button>
              {projects.map(project => (
                <button
                  key={project.id}
                  onClick={() => setSelectedProjectId(project.id)}
                  className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                    selectedProjectId === project.id ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {project.name}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">状态</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">标题</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">项目</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">优先级</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">截止日期</th>
                <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">创建时间</th>
                <th className="text-right px-4 py-3 text-sm font-medium text-slate-600">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedTasks.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-slate-400">
                    暂无任务
                  </td>
                </tr>
              ) : (
                paginatedTasks.map((task) => {
                  return (
                    <tr 
                      key={task.id} 
                      className={`hover:bg-slate-50 transition-colors ${task.status === 'done' ? 'bg-emerald-50/30' : ''}`}
                    >
                      <td className="px-4 py-3">
                        <select
                          value={task.status}
                          onChange={(e) => handleStatusChange(task.id, e.target.value)}
                          className={`text-xs px-2 py-1 rounded-lg border-0 cursor-pointer ${
                            task.status === 'done' 
                              ? 'bg-emerald-100 text-emerald-700' 
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          <option value="pending">未完成</option>
                          <option value="done">已完成</option>
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <div className="max-w-xs">
                          <span className={`text-sm font-medium ${task.status === 'done' ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
                            {task.title}
                          </span>
                          {task.critical_paths && task.critical_paths.length > 0 && (
                            <div className="flex items-center gap-1 mt-1">
                              <Link2 className="w-3 h-3 text-amber-500" />
                              <span className="text-xs text-amber-500">{task.critical_paths.length} 个关键路径</span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-1 rounded-lg ${getProjectColor(task.project_id)}`}>
                          {getProjectName(task.project_id)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-1 rounded-lg font-medium ${
                          task.priority >= 4 ? 'bg-rose-100 text-rose-700' :
                          task.priority >= 3 ? 'bg-amber-100 text-amber-700' :
                          'bg-emerald-100 text-emerald-700'
                        }`}>
                          P{task.priority}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {task.has_due_date && task.due_date ? (
                          <span className="text-sm text-slate-600 flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            {new Date(task.due_date).toLocaleDateString()}
                          </span>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs text-slate-400">
                          {new Date(task.created_at).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleOpenTaskDetail(task)}
                            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                            title="查看详情"
                          >
                            <Eye className="w-4 h-4 text-slate-400 hover:text-indigo-600" />
                          </button>
                          <button
                            onClick={() => handleEdit(task)}
                            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                            title="编辑"
                          >
                            <Pencil className="w-4 h-4 text-slate-400 hover:text-indigo-600" />
                          </button>
                          <button
                            onClick={() => handleDelete(task.id)}
                            className="p-2 hover:bg-rose-50 rounded-lg transition-colors"
                            title="删除"
                          >
                            <Trash2 className="w-4 h-4 text-slate-400 hover:text-rose-600" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="px-4 py-3 border-t border-slate-200 flex items-center justify-between">
            <div className="text-sm text-slate-500">
              显示 {(currentPage - 1) * ITEMS_PER_PAGE + 1} - {Math.min(currentPage * ITEMS_PER_PAGE, filteredTasks.length)} / {filteredTasks.length}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(1)}
                disabled={currentPage === 1}
                className="p-2 rounded-lg hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronsLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-lg hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                        currentPage === pageNum
                          ? 'bg-indigo-600 text-white'
                          : 'hover:bg-slate-100 text-slate-600'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="p-2 rounded-lg hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => setCurrentPage(totalPages)}
                disabled={currentPage === totalPages}
                className="p-2 rounded-lg hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronsRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {selectedTask && (
        <div 
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={handleCloseTaskDetail}
        >
          <div 
            className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <h2 className="text-xl font-bold text-slate-900">任务详情</h2>
              <button
                onClick={handleCloseTaskDetail}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              <div>
                <h3 className="text-2xl font-bold text-slate-900 mb-3">{selectedTask.title}</h3>
                <div className="flex flex-wrap gap-2 mb-4">
                  <span className={`px-3 py-1 rounded-lg text-sm font-medium ${
                    selectedTask.priority >= 4 ? 'bg-rose-100 text-rose-700' :
                    selectedTask.priority >= 3 ? 'bg-amber-100 text-amber-700' :
                    'bg-emerald-100 text-emerald-700'
                  }`}>
                    P{selectedTask.priority}
                  </span>
                  <span className={`px-3 py-1 rounded-lg text-sm font-medium ${
                    selectedTask.status === 'done' ? 'bg-emerald-100 text-emerald-700' :
                    'bg-slate-100 text-slate-700'
                  }`}>
                    {selectedTask.status === 'done' ? '已完成' : '未完成'}
                  </span>
                  {selectedTask.has_due_date && selectedTask.due_date && (
                    <span className="px-3 py-1 rounded-lg text-sm font-medium bg-orange-100 text-orange-700 flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      有截止日期
                    </span>
                  )}
                </div>
              </div>

              {selectedTask.critical_paths && selectedTask.critical_paths.length > 0 && (
                <div className="p-5 bg-amber-50 rounded-xl border border-amber-200">
                  <div className="flex items-center gap-2 mb-4">
                    <Link2 className="w-5 h-5 text-amber-600" />
                    <h4 className="text-lg font-semibold text-amber-800">关键路径</h4>
                    <span className="text-sm text-amber-600">({selectedTask.critical_paths.length} 个)</span>
                  </div>
                  <div className="space-y-3">
                    {selectedTask.critical_paths.map((path, index) => (
                      <div key={index} className="flex items-start gap-3 bg-white rounded-lg p-3 border border-amber-100">
                        <span className="w-6 h-6 bg-amber-200 text-amber-700 rounded-full flex items-center justify-center text-sm font-medium flex-shrink-0">
                          {index + 1}
                        </span>
                        <span className="text-amber-800">{path}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedTask.description && (
                <div>
                  <h4 className="text-lg font-semibold text-slate-800 mb-3">描述</h4>
                  <div 
                    className="prose prose-slate max-w-none p-4 bg-slate-50 rounded-xl"
                    dangerouslySetInnerHTML={{ __html: selectedTask.description }}
                  />
                </div>
              )}

              <div className="flex flex-wrap gap-4 text-sm text-slate-500 pt-4 border-t border-slate-200">
                <div>
                  <span className="font-medium">项目:</span> {getProjectName(selectedTask.project_id)}
                </div>
                <div>
                  <span className="font-medium">创建时间:</span> {new Date(selectedTask.created_at).toLocaleString()}
                </div>
                {selectedTask.updated_at && (
                  <div>
                    <span className="font-medium">更新时间:</span> {new Date(selectedTask.updated_at).toLocaleString()}
                  </div>
                )}
                {selectedTask.completed_at && (
                  <div>
                    <span className="font-medium">完成时间:</span> {new Date(selectedTask.completed_at).toLocaleString()}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}