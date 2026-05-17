# AI Todo 部署指南

## 环境要求

| 项目 | 要求 |
|------|------|
| 操作系统 | Ubuntu 20.04+ / Debian 11+ |
| 内存 | 最低 1GB，推荐 2GB+ |
| 磁盘 | 至少 5GB 可用空间 |
| Node.js | v18+ |
| Python | 3.10+ |
| Nginx | 1.18+ |
| 数据库 | SQLite（默认）或 PostgreSQL |

---

## 部署方案

本项目采用**前后端分离架构**：
- 后端：FastAPI 运行于 `http://localhost:8008`
- 前端：Vite 开发服务器，生产环境使用 Nginx 反向代理
- Nginx 同时处理静态文件访问和 API 反向代理

---

## 一、基础环境安装

### 1.1 更新系统并安装基础软件

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y python3-pip python3-venv nginx certbot python3-certbot-nginx git curl
```

### 1.2 安装 Node.js 18+

```bash
# 使用 NodeSource 安装 Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# 验证版本
node -v  # 应显示 v18.x.x
npm -v
```

### 1.3 安装 PostgreSQL（可选，用于生产环境）

```bash
sudo apt install -y postgresql postgresql-contrib

# 创建数据库和用户
sudo -u postgres psql
```

```sql
CREATE DATABASE ai_todo;
CREATE USER ai_todo_user WITH ENCRYPTED PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE ai_todo TO ai_todo_user;
\q
```

---

## 二、项目部署

### 2.1 创建部署目录

```bash
sudo mkdir -p /opt/ai-todo
sudo chown -R $USER:$USER /opt/ai-todo
cd /opt/ai-todo
```

### 2.2 上传代码

**方式一：从 Git 拉取**
```bash
git clone https://your-repo/ai-todo.git .
```

**方式二：本地打包上传**
```bash
# 在本地执行
tar -czvf ai-todo.tar.gz --exclude='node_modules' --exclude='venv' --exclude='*.log' .
scp ai-todo.tar.gz user@your-server:/opt/ai-todo/

# 在服务器解压
cd /opt/ai-todo
tar -xzvf ai-todo.tar.gz
```

### 2.3 安装后端依赖

```bash
cd /opt/ai-todo/backend

# 创建虚拟环境
python3 -m venv venv
source venv/bin/activate

# 安装依赖
pip install -r requirements.txt
```

### 2.4 安装前端依赖并构建

```bash
cd /opt/ai-todo/frontend

# 安装依赖
npm install

# 构建生产版本
npm run build
```

构建完成后，静态文件会生成在 `frontend/dist` 目录。

---

## 三、配置 Nginx

### 3.1 创建 Nginx 配置文件

```bash
sudo nano /etc/nginx/sites-available/ai-todo
```

写入以下内容（根据实际情况修改域名/IP）：

```nginx
server {
    listen 80;
    server_name your-domain.com;  # 或使用 IP: your-server-ip

    # 前端静态文件
    root /opt/ai-todo/frontend/dist;
    index index.html;

    # 前端路由支持
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API 反向代理到后端
    location /api/ {
        proxy_pass http://127.0.0.1:8008;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # 静态资源缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # 安全头
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
}
```

### 3.2 启用站点

```bash
# 移除默认配置（可选）
sudo rm /etc/nginx/sites-enabled/default

# 启用本项目配置
sudo ln -s /etc/nginx/sites-available/ai-todo /etc/nginx/sites-enabled/

# 测试配置
sudo nginx -t
```

### 3.3 配置 HTTPS（可选但推荐）

```bash
# 安装 Certbot
sudo apt install -y certbot python3-certbot-nginx

# 获取 SSL 证书（请先确保域名已解析）
sudo certbot --nginx -d your-domain.com

# 自动续期测试
sudo certbot renew --dry-run
```

---

## 四、配置后端服务

### 4.1 使用 Systemd 管理后端服务

```bash
sudo nano /etc/systemd/system/ai-todo-backend.service
```

写入以下内容：

```ini
[Unit]
Description=AI Todo Backend Service
After=network.target

[Service]
User=www-data
Group=www-data
WorkingDirectory=/opt/ai-todo/backend
Environment="PATH=/opt/ai-todo/backend/venv/bin"
ExecStart=/opt/ai-todo/backend/venv/bin/python -m uvicorn main:app --host 127.0.0.1 --port 8008
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

### 4.2 设置目录权限

```bash
sudo chown -R www-data:www-data /opt/ai-todo

# 如果使用 SQLite，确保数据库文件可写
sudo chmod 755 /opt/ai-todo/backend
sudo touch /opt/ai-todo/backend/dev.db
sudo chown www-data:www-data /opt/ai-todo/backend/dev.db
```

### 4.3 启动服务

```bash
# 重新加载 systemd
sudo systemctl daemon-reload

# 启动服务
sudo systemctl start ai-todo-backend

# 设置开机自启
sudo systemctl enable ai-todo-backend

# 查看状态
sudo systemctl status ai-todo-backend
```

---

## 五、初始化数据库

```bash
cd /opt/ai-todo/backend
source venv/bin/activate

# 初始化数据库表
python3 -c "
from database import engine, Base
from models import Project, Task, Bookmark
Base.metadata.create_all(bind=engine)
print('✓ 数据库表创建成功')
"
```

---

## 六、验证部署

### 6.1 检查服务状态

```bash
# 检查 Nginx
sudo systemctl status nginx

# 检查后端服务
sudo systemctl status ai-todo-backend

# 检查端口监听
sudo ss -tlnp | grep -E '80|8008'
```

### 6.2 测试访问

```bash
# 测试 API
curl http://localhost:8008/api/projects

# 测试前端（需在服务器上用 curl 或从浏览器访问）
curl http://localhost/api/projects
```

---

## 七、日常维护

### 7.1 查看日志

```bash
# 后端日志
sudo journalctl -u ai-todo-backend -f

# Nginx 日志
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

### 7.2 重启服务

```bash
# 重启后端
sudo systemctl restart ai-todo-backend

# 重启 Nginx
sudo systemctl restart nginx
```

### 7.3 更新代码

```bash
cd /opt/ai-todo

# 拉取最新代码
git pull

# 更新后端
cd backend
source venv/bin/activate
pip install -r requirements.txt

# 更新前端
cd ../frontend
npm install
npm run build

# 重启服务
sudo systemctl restart ai-todo-backend
```

### 7.4 数据备份

```bash
# 备份数据库
sudo cp /opt/ai-todo/backend/dev.db /backup/ai-todo-backup-$(date +%Y%m%d).db
```

---

## 八、防火墙配置

```bash
# 开放端口
sudo ufw allow 80
sudo ufw allow 443  # 如果配置了 HTTPS
sudo ufw status
```

---

## 九、故障排查

| 问题 | 可能原因 | 解决方案 |
|------|----------|----------|
| 502 Bad Gateway | 后端服务未启动 | `sudo systemctl restart ai-todo-backend` |
| 前端无法加载 | Nginx 配置错误 | 检查 `nginx -t` 和静态文件路径 |
| API 请求失败 | CORS 配置问题 | 检查后端 CORS 配置 |
| 数据库写入失败 | 权限问题 | `sudo chown www-data:www-data /opt/ai-todo/backend/*.db` |

---

## 十、快速安装脚本

将以下内容保存为 `deploy.sh` 便于快速部署：

```bash
#!/bin/bash
set -e

DEPLOY_DIR="/opt/ai-todo"
DOMAIN=${1:-"localhost"}

echo "🚀 开始部署 AI Todo..."

# 基础依赖
echo "📦 安装基础依赖..."
sudo apt update
sudo apt install -y python3-pip python3-venv nginx git curl

# 安装 Node.js
echo "📦 安装 Node.js..."
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# 创建目录
echo "📁 创建部署目录..."
sudo mkdir -p $DEPLOY_DIR
sudo chown -R $USER:$USER $DEPLOY_DIR

# 后续步骤根据上述指南手动完成
echo "✅ 基础依赖安装完成"
echo "请继续按照部署指南完成项目配置"
```

---

## 联系方式

如有问题，请检查：
1. `sudo journalctl -u ai-todo-backend -n 50` - 后端日志
2. `sudo tail -20 /var/log/nginx/error.log` - Nginx 错误日志
3. `curl http://127.0.0.1:8008/docs` - 检查 API 是否正常