#!/bin/bash

echo "🚀 AI Todo App - 开发服务器启动"
echo ""

# 颜色定义
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

# 检查是否在项目根目录
if [ ! -d "backend" ] || [ ! -d "frontend" ]; then
    echo -e "${YELLOW}❌ 错误: 请在 AI_todo 目录下运行此脚本${NC}"
    exit 1
fi

echo -e "${CYAN}========================================${NC}"
echo -e "${CYAN}   AI Todo App - 开发模式${NC}"
echo -e "${CYAN}========================================${NC}"
echo ""

# 启动后端
echo -e "${BLUE}🔧 启动后端服务 (端口 8008)...${NC}"
cd backend
source venv/bin/activate 2>/dev/null || source venv/Scripts/activate 2>/dev/null

# 后台启动后端
python3 main.py > /tmp/ai-todo-backend.log 2>&1 &
BACKEND_PID=$!
echo -e "${GREEN}✓ 后端已启动 (PID: $BACKEND_PID)${NC}"
echo "   查看日志: tail -f /tmp/ai-todo-backend.log"
echo ""

# 返回项目根目录并启动前端
cd ../frontend
echo -e "${BLUE}🎨 启动前端服务 (端口 5175)...${NC}"
echo ""

# 启动前端
npm run dev > /tmp/ai-todo-frontend.log 2>&1 &
FRONTEND_PID=$!
echo -e "${GREEN}✓ 前端已启动 (PID: $FRONTEND_PID)${NC}"
echo "   查看日志: tail -f /tmp/ai-todo-frontend.log"
echo ""

echo -e "${CYAN}========================================${NC}"
echo -e "${GREEN}✅ 服务启动完成！${NC}"
echo -e "${CYAN}========================================${NC}"
echo ""
echo -e "${YELLOW}访问地址:${NC}"
echo "  🌐 前端 UI:     http://localhost:5175"
echo "  🔌 后端 API:    http://localhost:8008"
echo "  📚 API 文档:    http://localhost:8008/docs"
echo ""
echo -e "${YELLOW}停止服务:${NC}"
echo "  kill $BACKEND_PID $FRONTEND_PID"
echo ""
echo -e "${BLUE}提示: 前端会自动打开浏览器...${NC}"
echo ""

# 等待一下让服务启动
sleep 3

# 检查服务状态
if ps -p $BACKEND_PID > /dev/null 2>&1; then
    echo -e "${GREEN}✓ 后端服务运行正常${NC}"
else
    echo -e "${YELLOW}⚠ 后端服务启动可能有问题，查看日志:${NC}"
    tail -20 /tmp/ai-todo-backend.log
fi

if ps -p $FRONTEND_PID > /dev/null 2>&1; then
    echo -e "${GREEN}✓ 前端服务运行正常${NC}"
else
    echo -e "${YELLOW}⚠ 前端服务启动可能有问题，查看日志:${NC}"
    tail -20 /tmp/ai-todo-frontend.log
fi

echo ""
