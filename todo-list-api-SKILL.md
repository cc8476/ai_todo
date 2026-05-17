---
name: todo-list-api
description: Use when needing to read, create, update, or delete projects and tasks from the AI Todo List application deployed at http://123.57.189.1/todo_list_demo
---

# Todo List API Skill

## Overview

这个skill用于与部署在 `http://123.57.189.1/todo_list_demo` 的 AI Todo List 应用进行交互，支持项目的增删改查和任务的增删改查操作。

## Base URL

- **部署地址**: `http://123.57.189.1/todo_list_demo`
- **API 基础路径**: `http://123.57.189.1/todo_list_demo/api`

## API Endpoints

### Projects API

| 方法 | 端点 | 描述 |
|------|------|------|
| GET | `/projects` | 获取项目列表 |
| POST | `/projects` | 创建项目 |
| GET | `/projects/{id}` | 获取单个项目详情 |
| PUT | `/projects/{id}` | 更新项目 |
| DELETE | `/projects/{id}` | 删除项目 |

### Tasks API

| 方法 | 端点 | 描述 |
|------|------|------|
| GET | `/tasks` | 获取任务列表 |
| POST | `/tasks` | 创建任务 |
| GET | `/tasks/{id}` | 获取单个任务详情 |
| PUT | `/tasks/{id}` | 更新任务 |
| PUT | `/tasks/{id}/status` | 更新任务状态 |
| DELETE | `/tasks/{id}` | 删除任务 |

## Data Models

### Project

```typescript
interface Project {
  id: string;
  name: string;
  description?: string;
  priority: number;
  target_date?: string;
  status: 'active' | 'completed' | 'archived';
  created_at?: string;
  updated_at?: string;
}
```

### Task

```typescript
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
  completed_at?: string;
  created_at: string;
  updated_at?: string;
}
```

## Usage Examples

### 创建项目

```bash
curl -X POST "http://123.57.189.1/todo_list_demo/api/projects" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "新项目",
    "description": "项目描述",
    "priority": 2,
    "target_date": "2026-06-01",
    "status": "active"
  }'
```

### 获取项目列表

```bash
curl "http://123.57.189.1/todo_list_demo/api/projects"
```

### 更新项目

```bash
curl -X PUT "http://123.57.189.1/todo_list_demo/api/projects/{id}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "更新后的项目名",
    "priority": 1
  }'
```

### 删除项目

```bash
curl -X DELETE "http://123.57.189.1/todo_list_demo/api/projects/{id}"
```

### 创建任务

```bash
curl -X POST "http://123.57.189.1/todo_list_demo/api/tasks" \
  -H "Content-Type: application/json" \
  -d '{
    "project_id": "项目UUID",
    "title": "新任务",
    "description": "任务描述",
    "status": "pending",
    "priority": 3,
    "has_due_date": true,
    "due_date": "2026-05-20",
    "critical_paths": []
  }'
```

### 获取任务列表

```bash
curl "http://123.57.189.1/todo_list_demo/api/tasks"
```

### 更新任务状态

```bash
curl -X PUT "http://123.57.189.1/todo_list_demo/api/tasks/{id}/status" \
  -H "Content-Type: application/json" \
  -d '{"status": "done"}'
```

### 删除任务

```bash
curl -X DELETE "http://123.57.189.1/todo_list_demo/api/tasks/{id}"
```

## Common Mistakes

- **忘记设置 Content-Type**: POST/PUT 请求必须设置 `Content-Type: application/json`
- **日期格式错误**: 日期必须使用 `YYYY-MM-DD` 格式
- **必填字段遗漏**: `name` 和 `title` 是必填字段
- **优先级理解错误**: 1 是最高优先级，5 是最低优先级
