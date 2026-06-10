@echo off
chcp 65001 >nul
title FitQuest 管理后台后端

:restart
echo [%date% %time%] 启动管理后台后端...
call C:\Users\Administrator\WorkBuddy\2026-05-11-task-18\backend\node_modules\.bin\tsx.cmd C:\Users\Administrator\WorkBuddy\2026-05-11-task-18\backend\src\server.ts
echo [%date% %time%] 进程已退出，等待3秒后重启...
timeout /t 3 /nobreak >nul
goto restart
