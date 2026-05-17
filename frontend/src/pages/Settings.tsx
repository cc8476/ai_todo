import { useEffect, useState } from 'react';
import { Tag, BarChart3, Plus, Trash2, Settings as SettingsIcon } from 'lucide-react';

interface Category {
  id: string;
  value: string;
  label: string;
  color: string;
}

interface Priority {
  id: string;
  level: number;
  label: string;
  color: string;
}

const defaultCategories: Category[] = [
  { id: '1', value: 'work', label: '工作', color: '#3b82f6' },
  { id: '2', value: 'study', label: '学习', color: '#10b981' },
  { id: '3', value: 'life', label: '生活', color: '#f59e0b' },
  { id: '4', value: 'custom', label: '自定义', color: '#8b5cf6' },
];

const defaultPriorities: Priority[] = [
  { id: '1', level: 1, label: '紧急重要', color: '#ef4444' },
  { id: '2', level: 2, label: '重要', color: '#f97316' },
  { id: '3', level: 3, label: '普通', color: '#eab308' },
  { id: '4', level: 4, label: '低', color: '#22c55e' },
  { id: '5', level: 5, label: '最低', color: '#6b7280' },
];

export default function Settings() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [priorities, setPriorities] = useState<Priority[]>([]);
  const [newCategoryLabel, setNewCategoryLabel] = useState('');
  const [newPriorityLabel, setNewPriorityLabel] = useState('');

  useEffect(() => {
    const savedCategories = localStorage.getItem('app_categories');
    const savedPriorities = localStorage.getItem('app_priorities');
    
    if (savedCategories) {
      setCategories(JSON.parse(savedCategories));
    } else {
      setCategories(defaultCategories);
      localStorage.setItem('app_categories', JSON.stringify(defaultCategories));
    }
    
    if (savedPriorities) {
      setPriorities(JSON.parse(savedPriorities));
    } else {
      setPriorities(defaultPriorities);
      localStorage.setItem('app_priorities', JSON.stringify(defaultPriorities));
    }
  }, []);

  const saveCategories = (newCategories: Category[]) => {
    setCategories(newCategories);
    localStorage.setItem('app_categories', JSON.stringify(newCategories));
  };

  const savePriorities = (newPriorities: Priority[]) => {
    setPriorities(newPriorities);
    localStorage.setItem('app_priorities', JSON.stringify(newPriorities));
  };

  const handleAddCategory = () => {
    if (!newCategoryLabel.trim()) return;
    
    const newCategory: Category = {
      id: Date.now().toString(),
      value: newCategoryLabel.toLowerCase().replace(/\s+/g, '_'),
      label: newCategoryLabel,
      color: '#' + Math.floor(Math.random()*16777215).toString(16)
    };
    
    saveCategories([...categories, newCategory]);
    setNewCategoryLabel('');
  };

  const handleDeleteCategory = (id: string) => {
    if (confirm('确定要删除此分类吗？')) {
      saveCategories(categories.filter(c => c.id !== id));
    }
  };

  const handleAddPriority = () => {
    if (!newPriorityLabel.trim()) return;
    
    const maxLevel = Math.max(...priorities.map(p => p.level), 0);
    const newPriority: Priority = {
      id: Date.now().toString(),
      level: maxLevel + 1,
      label: newPriorityLabel,
      color: '#' + Math.floor(Math.random()*16777215).toString(16)
    };
    
    savePriorities([...priorities, newPriority]);
    setNewPriorityLabel('');
  };

  const handleDeletePriority = (id: string) => {
    if (confirm('确定要删除此优先级吗？')) {
      savePriorities(priorities.filter(p => p.id !== id));
    }
  };

  const handleResetCategories = () => {
    if (confirm('确定要重置分类为默认值吗？')) {
      saveCategories(defaultCategories);
    }
  };

  const handleResetPriorities = () => {
    if (confirm('确定要重置优先级为默认值吗？')) {
      savePriorities(defaultPriorities);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">系统设置</h1>
        <p className="text-slate-500 mt-1">管理系统字典和配置</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-blue-50 p-2.5 rounded-xl">
              <Tag className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">项目分类</h2>
              <p className="text-sm text-slate-500">管理项目的分类选项</p>
            </div>
          </div>

          <div className="space-y-3 mb-4">
            {categories.map((category) => (
              <div
                key={category.id}
                className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200 hover:border-slate-300 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: category.color }}
                  />
                  <span className="font-medium text-slate-900">{category.label}</span>
                  <span className="text-xs text-slate-400">({category.value})</span>
                </div>
                <button
                  onClick={() => handleDeleteCategory(category.id)}
                  className="p-2 hover:bg-rose-50 rounded-lg transition-colors group"
                  title="删除"
                >
                  <Trash2 className="w-4 h-4 text-slate-400 group-hover:text-rose-600" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={newCategoryLabel}
              onChange={(e) => setNewCategoryLabel(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAddCategory()}
              placeholder="输入新分类名称..."
              className="flex-1 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
            <button
              onClick={handleAddCategory}
              className="bg-blue-600 text-white px-4 py-2.5 rounded-xl font-medium hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              添加
            </button>
          </div>

          <button
            onClick={handleResetCategories}
            className="w-full text-sm text-slate-500 hover:text-slate-700 py-2 border border-slate-200 rounded-lg hover:bg-slate-50 transition-all"
          >
            重置为默认值
          </button>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-amber-50 p-2.5 rounded-xl">
              <BarChart3 className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">优先级设置</h2>
              <p className="text-sm text-slate-500">管理任务和项目的优先级</p>
            </div>
          </div>

          <div className="space-y-3 mb-4">
            {priorities
              .sort((a, b) => a.level - b.level)
              .map((priority) => (
                <div
                  key={priority.id}
                  className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200 hover:border-slate-300 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: priority.color }}
                    />
                    <span className="font-medium text-slate-900">P{priority.level}</span>
                    <span className="text-slate-700">{priority.label}</span>
                  </div>
                  <button
                    onClick={() => handleDeletePriority(priority.id)}
                    className="p-2 hover:bg-rose-50 rounded-lg transition-colors group"
                    title="删除"
                  >
                    <Trash2 className="w-4 h-4 text-slate-400 group-hover:text-rose-600" />
                  </button>
                </div>
              ))}
          </div>

          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={newPriorityLabel}
              onChange={(e) => setNewPriorityLabel(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAddPriority()}
              placeholder="输入新优先级名称..."
              className="flex-1 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
            <button
              onClick={handleAddPriority}
              className="bg-amber-600 text-white px-4 py-2.5 rounded-xl font-medium hover:bg-amber-700 transition-colors flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              添加
            </button>
          </div>

          <button
            onClick={handleResetPriorities}
            className="w-full text-sm text-slate-500 hover:text-slate-700 py-2 border border-slate-200 rounded-lg hover:bg-slate-50 transition-all"
          >
            重置为默认值
          </button>
        </div>
      </div>

      <div className="bg-gradient-to-r from-indigo-50 to-sky-50 rounded-2xl p-6 border border-indigo-100">
        <div className="flex items-start gap-4">
          <div className="bg-white p-3 rounded-xl shadow-sm">
            <SettingsIcon className="w-6 h-6 text-indigo-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">配置说明</h3>
            <ul className="text-sm text-slate-600 space-y-1.5">
              <li>• 所有配置保存在浏览器本地存储中</li>
              <li>• 修改后会自动应用到项目表单中</li>
              <li>• 可以随时重置为系统默认值</li>
              <li>• 不同浏览器或设备需要单独配置</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}