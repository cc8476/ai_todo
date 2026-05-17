#!/bin/bash

echo "🚀 AI Todo App - 快速启动脚本"
echo ""

# 检查是否在项目根目录
if [ ! -d "backend" ] || [ ! -d "frontend" ]; then
    echo "❌ 错误: 请在 AI_todo 目录下运行此脚本"
    exit 1
fi

# 颜色定义
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${BLUE}📦 初始化后端依赖...${NC}"
cd backend
if [ ! -d "venv" ]; then
    python3 -m venv venv
    echo -e "${YELLOW}   创建虚拟环境完成${NC}"
fi

source venv/bin/activate 2>/dev/null || source venv/Scripts/activate 2>/dev/null
pip install -r requirements.txt -q
echo -e "${GREEN}✓ 后端依赖安装完成${NC}"
echo ""

echo -e "${BLUE}🔧 初始化数据库...${NC}"
python3 -c "
from database import engine, Base
from models import Role, Project, Task, TaskDraft, AISummary
Base.metadata.create_all(bind=engine)
print('✓ 数据库表创建成功')
"
echo ""

echo -e "${BLUE}🎨 初始化前端依赖...${NC}"
cd ../frontend
if [ ! -d "node_modules" ]; then
    npm install -q
    echo -e "${GREEN}✓ 前端依赖安装完成${NC}"
else
    echo -e "${GREEN}✓ 前端依赖已存在${NC}"
fi
echo ""

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}✅ 初始化完成！${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo "📋 启动服务:"
echo ""
echo -e "${BLUE}1. 启动后端 (端口 8008):${NC}"
echo "   cd backend"
echo "   source venv/bin/activate"
echo "   python3 main.py"
echo ""
echo -e "${BLUE}2. 启动前端 (端口 5175):${NC}"
echo "   cd frontend"
echo "   npm run dev"
echo ""
echo "或者使用以下命令同时启动:"
echo ""

# 提供同时启动的选项
if command -v tmux &> /dev/null; then
    echo "检测到 tmux，可以运行以下命令:"
    echo "  tmux new-session -d -s ai-todo 'cd backend && source venv/bin/activate && python3 main.py'"
    echo "  tmux new-session -d -s ai-todo-fe 'cd frontend && npm run dev'"
    echo ""
fi

echo "💡 提示: 确保 PostgreSQL 数据库已启动并配置在 backend/.env 中"
echo ""
echo -e "${YELLOW}默认端口:${NC}"
echo "  - 后端 API: http://localhost:8008"
echo "  - 前端 UI:  http://localhost:5175"
echo "  - API 文档: http://localhost:8008/docs"
echo ""
