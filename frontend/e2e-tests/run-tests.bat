@echo off
chcp 65001 >nul
REM E2E 测试运行脚本 (Windows 批处理)

echo ========================================
echo    FitQuest E2E 测试运行脚本
echo ========================================
echo.

REM 检查 Node.js 是否安装
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [错误] 未找到 Node.js，请先安装 Node.js
    pause
    exit /b 1
)

echo [成功] Node.js 已安装
echo.

REM 检查 npm 依赖是否安装
if not exist "node_modules\" (
    echo [警告] 未找到 node_modules，正在安装依赖...
    call npm install
)

echo.
echo 请选择测试模式：
echo   1. 运行所有测试
echo   2. 运行登录测试
echo   3. 运行仪表盘测试
echo   4. 运行任务管理测试
echo   5. 运行员工管理测试
echo   6. 运行会员管理测试
echo   7. 运行用户流程测试
echo   8. UI 模式（推荐用于调试）
echo   9. 调试模式
echo   10. 查看测试报告
echo   0. 退出
echo.

set /p choice="请输入选项 (0-10): "

if "%choice%"=="1" (
    echo 正在运行所有测试...
    call npm run test:e2e
) else if "%choice%"=="2" (
    echo 正在运行登录测试...
    call npx playwright test login.spec.ts
) else if "%choice%"=="3" (
    echo 正在运行仪表盘测试...
    call npx playwright test dashboard.spec.ts
) else if "%choice%"=="4" (
    echo 正在运行任务管理测试...
    call npx playwright test task.spec.ts
) else if "%choice%"=="5" (
    echo 正在运行员工管理测试...
    call npx playwright test staff.spec.ts
) else if "%choice%"=="6" (
    echo 正在运行会员管理测试...
    call npx playwright test member.spec.ts
) else if "%choice%"=="7" (
    echo 正在运行用户流程测试...
    call npx playwright test user-journey.spec.ts
) else if "%choice%"=="8" (
    echo 正在启动 UI 模式...
    call npm run test:e2e:ui
) else if "%choice%"=="9" (
    echo 正在启动调试模式...
    call npm run test:e2e:debug
) else if "%choice%"=="10" (
    echo 正在打开测试报告...
    call npm run test:e2e:report
) else if "%choice%"=="0" (
    echo 退出
    exit /b 0
) else (
    echo 无效选项，退出
    pause
    exit /b 1
)

echo.
echo 测试完成！
echo ========================================
pause
