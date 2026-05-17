import { useState, useEffect, useRef } from 'react';
import { Save, Check, Loader2 } from 'lucide-react';
import RichTextEditor from '../components/RichTextEditor';
import axios from 'axios';

const API_BASE = '/todo_list_demo/api';

interface Bookmark {
  id: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export default function Bookmarks() {
  const [bookmark, setBookmark] = useState<Bookmark | null>(null);
  const [content, setContent] = useState('');
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [isLoading, setIsLoading] = useState(true);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    fetchBookmark();
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
      if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    };
  }, []);

  const fetchBookmark = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(`${API_BASE}/bookmarks`);
      setBookmark(response.data);
      setContent(response.data.content || '');
    } catch (error) {
      console.error('Failed to fetch bookmark:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveBookmark = async (newContent: string) => {
    if (!bookmark) return;
    
    try {
      setSaveStatus('saving');
      const response = await axios.put(`${API_BASE}/bookmarks`, { content: newContent });
      setBookmark(response.data);
      setSaveStatus('saved');
      
      setTimeout(() => {
        setSaveStatus('idle');
      }, 2000);
    } catch (error) {
      console.error('Failed to save bookmark:', error);
      setSaveStatus('error');
      setTimeout(() => {
        setSaveStatus('idle');
      }, 3000);
    }
  };

  const handleContentChange = (newContent: string) => {
    setContent(newContent);
    
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }
    
    debounceTimer.current = setTimeout(() => {
      if (autoSaveTimer.current) {
        clearTimeout(autoSaveTimer.current);
      }
      
      autoSaveTimer.current = setTimeout(() => {
        saveBookmark(newContent);
      }, 5000);
    }, 500);
  };

  const handleManualSave = () => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }
    if (autoSaveTimer.current) {
      clearTimeout(autoSaveTimer.current);
    }
    saveBookmark(content);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1800px] mx-auto">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">临时笔记</h1>
          <p className="mt-1 text-slate-500">快速记录想法和临时内容</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm">
            {saveStatus === 'saving' && (
              <>
                <Loader2 className="w-4 h-4 text-slate-400 animate-spin" />
                <span className="text-slate-500">保存中...</span>
              </>
            )}
            {saveStatus === 'saved' && (
              <>
                <Check className="w-4 h-4 text-emerald-500" />
                <span className="text-emerald-600">已保存</span>
              </>
            )}
            {saveStatus === 'error' && (
              <span className="text-red-500">保存失败</span>
            )}
            {saveStatus === 'idle' && bookmark?.updated_at && (
              <span className="text-slate-400 text-xs">
                上次保存: {new Date(bookmark.updated_at).toLocaleTimeString()}
              </span>
            )}
          </div>
          <button
            onClick={handleManualSave}
            disabled={saveStatus === 'saving'}
            className="flex items-center gap-2 px-5 py-2.5 bg-indigo-500 text-white rounded-xl font-medium hover:bg-indigo-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-500/25"
          >
            <Save className="w-5 h-5" />
            <span>保存</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-500">编辑器 (5秒自动保存)</span>
            <span className="text-xs text-slate-400">
              {content.length > 0 ? `${content.replace(/<[^>]*>/g, '').length} 字符` : '空'}
            </span>
          </div>
        </div>
        <div className="w-full" style={{ minHeight: 'calc(100vh - 280px)' }}>
          <RichTextEditor
            content={content}
            onChange={handleContentChange}
          />
        </div>
      </div>
    </div>
  );
}