import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FolderKanban, 
  ListTodo, 
  Zap,
  Settings,
  Bookmark
} from 'lucide-react';

const navigation = [
  { name: '仪表盘', href: '/', icon: LayoutDashboard },
  { name: '项目', href: '/projects', icon: FolderKanban },
  { name: '任务', href: '/tasks', icon: ListTodo },
  { name: '书签', href: '/bookmarks', icon: Bookmark },
  { name: '设置', href: '/settings', icon: Settings },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="w-full px-8 lg:px-16">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center space-x-12">
              <Link to="/" className="flex items-center space-x-3 group">
                <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-sky-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:shadow-indigo-500/30 transition-shadow">
                  <Zap className="w-7 h-7 text-white" />
                </div>
                <span className="text-2xl font-bold text-slate-900 tracking-tight">
                  AI 待办
                </span>
              </Link>
              <div className="hidden lg:flex space-x-2">
                {navigation.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.href;
                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      className={`flex items-center space-x-2 px-6 py-3 rounded-lg text-lg font-medium transition-all ${
                        isActive
                          ? 'bg-indigo-50 text-indigo-600'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                      }`}
                    >
                      <Icon className="w-6 h-6" />
                      <span>{item.name}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="hidden lg:flex items-center space-x-2 px-5 py-3 bg-slate-100 rounded-full">
                <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse"></div>
                <span className="text-base font-medium text-slate-600">系统运行中</span>
              </div>
            </div>
          </div>
        </div>
      </nav>
      <main className="w-full px-8 lg:px-16 py-12">
        {children}
      </main>
    </div>
  );
}