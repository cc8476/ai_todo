import { useEffect, useState } from 'react';
import { useStore } from '../store';
import { Link } from 'react-router-dom';
import { 
  Plus, 
  FolderKanban, 
  Calendar, 
  Pencil,
  Trash2,
  X,
  ArrowRight
} from 'lucide-react';
import type { Project } from '../types';

export default function Projects() {
  const { projects, tasks, fetchProjects, fetchTasks, createProject, updateProject, deleteProject } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [filter, setFilter] = useState<string>('all');
  const [priorities, setPriorities] = useState<any[]>([]);

  useEffect(() => {
    fetchProjects();
    fetchTasks();

    const savedPriorities = localStorage.getItem('app_priorities');

    if (savedPriorities) {
      setPriorities(JSON.parse(savedPriorities));
    } else {
      setPriorities([
        { id: '1', level: 1, label: '紧急重要' },
        { id: '2', level: 2, label: '重要' },
        { id: '3', level: 3, label: '普通' },
        { id: '4', level: 4, label: '低' },
        { id: '5', level: 5, label: '最低' },
      ]);
    }
  }, [fetchProjects, fetchTasks]);

  const getDefaultTargetDate = () => {
    const date = new Date();
    date.setDate(date.getDate() + 7);
    return date.toISOString().split('T')[0];
  };

  const getInitialFormData = () => ({
    name: '',
    description: '',
    priority: 3,
    target_date: getDefaultTargetDate(),
    status: 'active' as 'active' | 'completed' | 'archived'
  });

  const [formData, setFormData] = useState(getInitialFormData());

  const filteredProjects = projects.filter(p => {
    if (filter === 'all') return true;
    return p.status === filter;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProject) {
      await updateProject(editingProject.id, formData);
    } else {
      await createProject(formData);
    }
    setShowForm(false);
    setEditingProject(null);
    setFormData(getInitialFormData());
  };

  const handleEdit = (project: Project) => {
    setEditingProject(project);
    setFormData({
      name: project.name,
      description: project.description || '',
      priority: project.priority,
      target_date: project.target_date || '',
      status: project.status
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('确定要删除此项目吗？')) {
      await deleteProject(id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">项目管理</h1>
          <p className="text-slate-500 mt-1">管理您的所有项目</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-500/20"
        >
          <Plus className="w-5 h-5" />
          新建项目
        </button>
      </div>

      <div className="flex gap-2">
        {[
          { key: 'all', label: '全部' },
          { key: 'active', label: '进行中' },
          { key: 'completed', label: '已完成' },
          { key: 'archived', label: '已归档' }
        ].map((item) => (
          <button
            key={item.key}
            onClick={() => setFilter(item.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              filter === item.key
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {showForm && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xl">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold text-slate-900">
              {editingProject ? '编辑项目' : '新建项目'}
            </h2>
            <button
              onClick={() => {
                setShowForm(false);
                setEditingProject(null);
              }}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-slate-400" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">名称</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  placeholder="输入项目名称..."
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">优先级</label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) })}
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                >
                  {priorities.map(p => (
                    <option key={p.id} value={p.level}>P{p.level} - {p.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">目标日期</label>
                <input
                  type="date"
                  value={formData.target_date}
                  onChange={(e) => setFormData({ ...formData, target_date: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">描述</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all h-24 resize-none"
                placeholder="输入项目描述..."
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-indigo-700 transition-colors"
              >
                {editingProject ? '更新' : '创建'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingProject(null);
                }}
                className="bg-slate-100 text-slate-700 px-6 py-2.5 rounded-xl font-medium hover:bg-slate-200 transition-colors"
              >
                取消
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredProjects.map((project) => {
          const projectTasks = tasks.filter(t => t.project_id === project.id);
          const completedCount = projectTasks.filter(t => t.status === 'done').length;
          const progress = projectTasks.length > 0 
            ? Math.round((completedCount / projectTasks.length) * 100) 
            : 0;

          return (
            <div
              key={project.id}
              className="bg-white rounded-2xl p-6 border border-slate-200 hover:border-slate-300 hover:shadow-lg transition-all group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="bg-indigo-50 p-3 rounded-xl">
                    <FolderKanban className="w-6 h-6 text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="text-slate-900 font-semibold text-lg">{project.name}</h3>
                    <span className={`inline-block text-xs px-2.5 py-1 rounded-lg font-medium mt-1 ${
                      project.status === 'active' ? 'bg-emerald-100 text-emerald-700' :
                      project.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                      'bg-slate-100 text-slate-600'
                    }`}>
                      {project.status === 'active' ? '进行中' : project.status === 'completed' ? '已完成' : '已归档'}
                    </span>
                  </div>
                </div>
                <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-all">
                  <button
                    onClick={() => handleEdit(project)}
                    className="p-2 bg-slate-100 rounded-lg hover:bg-indigo-50 transition-colors"
                    title="编辑"
                  >
                    <Pencil className="w-4 h-4 text-slate-500" />
                  </button>
                  <button
                    onClick={() => handleDelete(project.id)}
                    className="p-2 bg-slate-100 rounded-lg hover:bg-rose-50 transition-colors"
                    title="删除"
                  >
                    <Trash2 className="w-4 h-4 text-slate-500" />
                  </button>
                </div>
              </div>

              {project.description && (
                <div 
                  className="text-slate-500 text-sm mb-4 line-clamp-2 [&>p]:mb-0 [&>img]:hidden"
                  dangerouslySetInnerHTML={{ __html: project.description.replace(/<img[^>]*>/g, '') }}
                />
              )}

              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">进度</span>
                  <span className="text-slate-900 font-semibold">{progress}%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-indigo-500 to-sky-500 h-2 rounded-full transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">{projectTasks.length} 个任务</span>
                  {project.target_date && (
                    <span className="text-slate-400 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(project.target_date).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>

              <Link
                to={`/tasks?project=${project.id}`}
                className="mt-5 flex items-center justify-center gap-2 bg-slate-100 text-slate-700 py-2.5 rounded-xl hover:bg-indigo-600 hover:text-white transition-colors font-medium"
              >
                查看任务
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
