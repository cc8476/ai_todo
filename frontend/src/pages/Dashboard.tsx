import { useEffect, useState } from 'react';
import { useStore } from '../store';
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus,
  X,
  ListTodo
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { projects, tasks, fetchProjects, fetchTasks } = useStore();
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showTaskModal, setShowTaskModal] = useState(false);

  useEffect(() => {
    fetchProjects();
    fetchTasks();
  }, [fetchProjects, fetchTasks]);

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay();
    
    const days: { date: Date; isCurrentMonth: boolean; tasks: any[] }[] = [];
    
    // Previous month days
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startingDay - 1; i >= 0; i--) {
      const date = new Date(year, month - 1, prevMonthLastDay - i);
      days.push({
        date,
        isCurrentMonth: false,
        tasks: getTasksForDate(date)
      });
    }
    
    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(year, month, i);
      days.push({
        date,
        isCurrentMonth: true,
        tasks: getTasksForDate(date)
      });
    }
    
    // Next month days
    const remainingDays = 42 - days.length;
    for (let i = 1; i <= remainingDays; i++) {
      const date = new Date(year, month + 1, i);
      days.push({
        date,
        isCurrentMonth: false,
        tasks: getTasksForDate(date)
      });
    }
    
    return days;
  };

  const getTasksForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return tasks.filter(task => task.due_date === dateStr);
  };

  const getMonthName = (date: Date) => {
    return date.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long' });
  };

  const navigateMonth = (direction: number) => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(newDate.getMonth() + direction);
      return newDate;
    });
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    setShowTaskModal(true);
  };

  const days = getDaysInMonth(currentDate);
  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const selectedDateTasks = selectedDate ? getTasksForDate(selectedDate) : [];

  const getProjectColor = (projectId: string | undefined): { bg: string; text: string } => {
    if (!projectId) return { bg: 'bg-slate-100', text: 'text-slate-700' };
    
    const colors = [
      { bg: 'bg-indigo-100', text: 'text-indigo-700' },
      { bg: 'bg-violet-100', text: 'text-violet-700' },
      { bg: 'bg-purple-100', text: 'text-purple-700' },
      { bg: 'bg-fuchsia-100', text: 'text-fuchsia-700' },
      { bg: 'bg-pink-100', text: 'text-pink-700' },
      { bg: 'bg-rose-100', text: 'text-rose-700' },
      { bg: 'bg-red-100', text: 'text-red-700' },
      { bg: 'bg-orange-100', text: 'text-orange-700' },
      { bg: 'bg-amber-100', text: 'text-amber-700' },
      { bg: 'bg-yellow-100', text: 'text-yellow-700' },
      { bg: 'bg-lime-100', text: 'text-lime-700' },
      { bg: 'bg-green-100', text: 'text-green-700' },
      { bg: 'bg-emerald-100', text: 'text-emerald-700' },
      { bg: 'bg-teal-100', text: 'text-teal-700' },
      { bg: 'bg-cyan-100', text: 'text-cyan-700' },
      { bg: 'bg-sky-100', text: 'text-sky-700' },
    ];
    
    let hash = 0;
    for (let i = 0; i < projectId.length; i++) {
      hash = projectId.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % colors.length;
    return colors[index];
  };

  const getProjectName = (projectId: string | undefined): string => {
    if (!projectId) return '';
    const project = projects.find(p => p.id === projectId);
    return project?.name || '';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">任务日历</h1>
          <p className="text-slate-500 mt-1">查看和规划您的任务</p>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={goToToday}
            className="px-4 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
          >
            今天
          </button>
          <Link 
            to="/tasks"
            className="flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700 transition-colors"
          >
            任务管理
            <Plus className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <h2 className="text-2xl font-semibold text-slate-900">{getMonthName(currentDate)}</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigateMonth(-1)}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-slate-600" />
            </button>
            <button
              onClick={() => navigateMonth(1)}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <ChevronRight className="w-5 h-5 text-slate-600" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 border-b border-slate-200">
          {weekDays.map(day => (
            <div
              key={day}
              className="p-4 text-center text-sm font-semibold text-slate-600 bg-slate-50"
            >
              星期{day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7">
          {days.map((day, index) => {
            const isToday = day.date.getTime() === today.getTime();
            const hasTasks = day.tasks.length > 0;
            
            return (
              <div
                key={index}
                onClick={() => handleDateClick(day.date)}
                className={`min-h-[100px] p-3 border-b border-r border-slate-100 cursor-pointer transition-colors hover:bg-slate-50 ${
                  !day.isCurrentMonth ? 'bg-slate-50 text-slate-400' : ''
                } ${isToday ? 'bg-indigo-50' : ''}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-sm font-medium ${
                    isToday ? 'w-7 h-7 bg-indigo-600 text-white rounded-full flex items-center justify-center' : ''
                  }`}>
                    {day.date.getDate()}
                  </span>
                </div>
                
                {hasTasks && (
                  <div className="space-y-1">
                    {day.tasks.slice(0, 2).map(task => {
                      const projectColor = getProjectColor(task.project_id);
                      return (
                        <div
                          key={task.id}
                          className={`text-xs px-2 py-1 rounded truncate ${projectColor.bg} ${projectColor.text} ${
                            task.status === 'done' ? 'line-through opacity-60' : ''
                          }`}
                          title={getProjectName(task.project_id)}
                        >
                          {task.title}
                        </div>
                      );
                    })}
                    {day.tasks.length > 2 && (
                      <div className="text-xs text-slate-500 pl-2">
                        +{day.tasks.length - 2} 更多
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        <div className="bg-white rounded-2xl p-5 border border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
              <ListTodo className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500">本月任务</p>
              <p className="text-2xl font-bold text-slate-900">{tasks.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center">
              <ListTodo className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500">已完成</p>
              <p className="text-2xl font-bold text-slate-900">
                {tasks.filter(t => t.status === 'done').length}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center">
              <ListTodo className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500">进行中</p>
              <p className="text-2xl font-bold text-slate-900">
                {tasks.filter(t => t.status === 'pending').length}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center">
              <ListTodo className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500">已完成</p>
              <p className="text-2xl font-bold text-slate-900">
                {tasks.filter(t => t.status === 'done').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {showTaskModal && selectedDate && (
        <div 
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setShowTaskModal(false)}
        >
          <div 
            className="bg-white rounded-2xl max-w-lg w-full max-h-[80vh] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-6 border-b border-slate-200">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {selectedDate.toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' })}
                </h2>
                <p className="text-sm text-slate-500 mt-1">{selectedDateTasks.length} 个任务</p>
              </div>
              <button
                onClick={() => setShowTaskModal(false)}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto max-h-[60vh]">
              {selectedDateTasks.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <ListTodo className="w-8 h-8 text-slate-400" />
                  </div>
                  <p className="text-slate-500">这一天没有任务</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {selectedDateTasks.map(task => {
                    const project = projects.find(p => p.id === task.project_id);
                    const projectColor = getProjectColor(task.project_id);
                    return (
                      <div
                        key={task.id}
                        className={`p-4 rounded-xl border ${projectColor.bg} border-opacity-50 ${
                          task.status === 'done' ? 'opacity-70' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className={`font-medium ${task.status === 'done' ? 'line-through text-slate-500' : 'text-slate-900'}`}>
                              {task.title}
                            </h3>
                            <div className="flex items-center gap-2 mt-2">
                              {project && (
                                <span className={`text-xs px-2 py-1 rounded border border-opacity-30 ${projectColor.text} ${projectColor.bg.replace('100', '200')}`}>
                                  {project.name}
                                </span>
                              )}
                              <span className={`text-xs px-2 py-1 rounded ${
                                task.priority >= 4 ? 'bg-rose-100 text-rose-700' :
                                task.priority >= 3 ? 'bg-amber-100 text-amber-700' :
                                'bg-emerald-100 text-emerald-700'
                              }`}>
                                P{task.priority}
                              </span>
                            </div>
                          </div>
                          <span className={`text-xs px-3 py-1 rounded-full font-medium ${
                            task.status === 'done' ? 'bg-emerald-100 text-emerald-700' :
                            'bg-blue-100 text-blue-700'
                          }`}>
                            {task.status === 'done' ? '已完成' : '未完成'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            
            <div className="p-6 border-t border-slate-200">
              <Link
                to="/tasks"
                onClick={() => setShowTaskModal(false)}
                className="block w-full text-center bg-indigo-600 text-white py-3 rounded-xl font-medium hover:bg-indigo-700 transition-colors"
              >
                查看全部任务
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}