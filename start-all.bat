@echo off
chcp 65001 >nul
title FitQuest 管理后台一键启动器

set "PROJECT_ROOT=C:\Users\Administrator\WorkBuddy\2026-05-11-task-18"

echo ========================================
echo   🚀 FitQuest 管理后台一键启动中...
echo ========================================
echo   项目路径: %PROJECT_ROOT%
echo.

:: 杀掉可能残留的旧进程
taskkill /F /IM node.exe /FI "COMMANDLINE eq *%PROJECT_ROOT%*" 2>nul

timeout /t 2 /nobreak >nul

echo [1/2] 启动管理后台后端 (端口4000)...
start "管理后台后端(4000)" /min cmd /c "cd /d %PROJECT_ROOT%\backend && npm run dev"
echo   ✅ 管理后台后端启动中

echo.
echo [2/2] 启动管理后台前端 (端口5173)...
start "管理后台前端(5173)" /min cmd /c "cd /d %PROJECT_ROOT%\frontend && npm run dev"
echo   ✅ 管理后台前端启动中

echo.
echo ⏳ 等待服务就绪...
timeout /t 10 /nobreak >nul

echo.
echo ========================================
echo   📊 服务状态检查
echo ========================================
netstat -ano | findstr ":4000.*LISTENING" >nul && echo   ✅ 管理后台后端(4000): 运行中 || echo   ❌ 管理后台后端(4000): 未启动
netstat -ano | findstr ":5173.*LISTENING" >nul && echo   ✅ 管理后台前端(5173): 运行中 || echo   ❌ 管理后台前端(5173): 未启动

echo.
echo ========================================
echo   ✅ 启动完成！
echo   管理后台后端: http://127.0.0.1:4000
echo   管理后台前端: http://127.0.0.1:5173
echo ========================================
echo.
echo 💡 提示:
echo    - 管理后台登录: http://localhost:5173 (admin / admin123)
echo    - 后端健康检查: http://localhost:4000/health
echo    - 窗口已最小化到任务栏
echo.
pause
