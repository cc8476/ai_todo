# AI Todo App

基于 React + FastAPI 的任务管理应用，支持项目管理、任务看板和书签功能。

## 快速开始

### 环境要求
- Node.js 18+
- Python 3.9+
- SQLite（默认）或 PostgreSQL

### 后端

```bash
cd backend
python3 -m venv venv
source venv/bin/activate  # Linux/Mac
# 或 venv\Scripts\activate  # Windows

pip install -r requirements.txt
cp .env.example .env      # 复制并编辑配置
python3 -c "from database import engine, Base; from models import Project, Task, Bookmark; Base.metadata.create_all(bind=engine)"
python3 main.py
```

后端运行在 http://localhost:8008，API 文档 http://localhost:8008/docs

### 前端

```bash
cd frontend
npm install
npm run dev
```

前端运行在 http://localhost:5175

## 项目结构

```
AI_todo_github/
├── backend/
│   ├── models/          # SQLAlchemy 模型
│   ├── schemas/         # Pydantic schemas
│   ├── routers/         # API 路由 (projects, tasks, bookmarks)
│   ├── config.py        # 配置
│   ├── database.py      # 数据库连接
│   └── main.py          # FastAPI 入口
├── frontend/
│   ├── src/
│   │   ├── components/  # React 组件
│   │   ├── pages/      # 页面 (Dashboard, Projects, Tasks, Bookmarks, Settings)
│   │   ├── store/      # Zustand 状态管理
│   │   └── types/      # TypeScript 类型
│   └── vite.config.ts
├── todo-list-api-SKILL.md   # AI Agent Skill 技能说明
└── README.md
```

## 主要功能

- **项目管理** - 创建、编辑、归档项目，支持优先级和目标日期
- **任务看板** - 任务状态流转 (pending → done)，支持截止日期和外部依赖标记
- **书签管理** - 快速保存链接和便笺
- **AI Agent Skill** - 可被 AI 助手调用的 API 技能，支持自然语言操作任务

## AI Agent Skill

本项目提供 `todo-list-api` 技能，可供 AI Agent（如 Hermes Agent）调用，实现自然语言管理项目任务。

### Base URL

```
部署地址: http://your-domain.com/todo_list_demo
API 基础路径: http://your-domain.com/todo_list_demo/api
```

### 项目 API

| 方法 | 端点 | 描述 |
|------|------|------|
| GET | `/projects` | 获取项目列表 |
| POST | `/projects` | 创建项目 |
| GET | `/projects/{id}` | 获取单个项目详情 |
| PUT | `/projects/{id}` | 更新项目 |
| DELETE | `/projects/{id}` | 删除项目 |

### 任务 API

| 方法 | 端点 | 描述 |
|------|------|------|
| GET | `/tasks` | 获取任务列表 |
| POST | `/tasks` | 创建任务 |
| GET | `/tasks/{id}` | 获取单个任务详情 |
| PUT | `/tasks/{id}` | 更新任务 |
| PUT | `/tasks/{id}/status` | 更新任务状态 |
| DELETE | `/tasks/{id}` | 删除任务 |

### 数据模型

```typescript
interface Project {
  id: string;
  name: string;
  description?: string;
  priority: number;
  target_date?: string;
  status: 'active' | 'completed' | 'archived';
}

interface Task {
  id: string;
  project_id?: string;
  title: string;
  description?: string;
  status: 'pending' | 'done';
  priority: number;
  has_due_date: boolean;
  due_date?: string;
  critical_paths: string[];
}
```

### 使用示例

```bash
# 创建项目
curl -X POST "http://localhost:8008/api/projects" \
  -H "Content-Type: application/json" \
  -d '{"name": "新项目", "priority": 2, "status": "active"}'

# 获取任务列表
curl "http://localhost:8008/api/tasks"

# 更新任务状态
curl -X PUT "http://localhost:8008/api/tasks/{id}/status" \
  -H "Content-Type: application/json" \
  -d '{"status": "done"}'
```

## 技术栈

**前端**: React 18, TypeScript, Tailwind CSS, Zustand, React Router, Lucide Icons, TipTap Editor

**后端**: Python 3.9+, FastAPI, SQLAlchemy, SQLite/PostgreSQL, Pydantic

## 部署

参见 [DEPLOY.md](DEPLOY.md) 完整部署指南（支持 Docker + Nginx + Systemd）

## License

MIT