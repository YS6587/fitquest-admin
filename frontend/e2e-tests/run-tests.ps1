#!/usr/bin/env pwsh
# E2E 测试运行脚本

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   FitQuest E2E 测试运行脚本" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 检查 Node.js 是否安装
try {
    $nodeVersion = node --version
    Write-Host "✓ Node.js 版本: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ 未找到 Node.js，请先安装 Node.js" -ForegroundColor Red
    exit 1
}

# 检查 npm 依赖是否安装
if (-not (Test-Path "node_modules")) {
    Write-Host "⚠ 未找到 node_modules，正在安装依赖..." -ForegroundColor Yellow
    npm install
}

# 检查 Playwright 浏览器是否安装
$playwrightBrowsers = npx playwright --version 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "⚠ Playwright 未安装，正在安装..." -ForegroundColor Yellow
    npm install --save-dev @playwright/test
}

Write-Host ""
Write-Host "请选择测试模式：" -ForegroundColor Yellow
Write-Host "  1. 运行所有测试" -ForegroundColor White
Write-Host "  2. 运行登录测试" -ForegroundColor White
Write-Host "  3. 运行仪表盘测试" -ForegroundColor White
Write-Host "  4. 运行任务管理测试" -ForegroundColor White
Write-Host "  5. 运行员工管理测试" -ForegroundColor White
Write-Host "  6. 运行会员管理测试" -ForegroundColor White
Write-Host "  7. 运行用户流程测试" -ForegroundColor White
Write-Host "  8. UI 模式（推荐用于调试）" -ForegroundColor White
Write-Host "  9. 调试模式" -ForegroundColor White
Write-Host "  10. 查看测试报告" -ForegroundColor White
Write-Host "  0. 退出" -ForegroundColor White
Write-Host ""

$choice = Read-Host "请输入选项 (0-10)"

switch ($choice) {
    "1" {
        Write-Host "正在运行所有测试..." -ForegroundColor Green
        npm run test:e2e
    }
    "2" {
        Write-Host "正在运行登录测试..." -ForegroundColor Green
        npx playwright test login.spec.ts
    }
    "3" {
        Write-Host "正在运行仪表盘测试..." -ForegroundColor Green
        npx playwright test dashboard.spec.ts
    }
    "4" {
        Write-Host "正在运行任务管理测试..." -ForegroundColor Green
        npx playwright test task.spec.ts
    }
    "5" {
        Write-Host "正在运行员工管理测试..." -ForegroundColor Green
        npx playwright test staff.spec.ts
    }
    "6" {
        Write-Host "正在运行会员管理测试..." -ForegroundColor Green
        npx playwright test member.spec.ts
    }
    "7" {
        Write-Host "正在运行用户流程测试..." -ForegroundColor Green
        npx playwright test user-journey.spec.ts
    }
    "8" {
        Write-Host "正在启动 UI 模式..." -ForegroundColor Green
        npm run test:e2e:ui
    }
    "9" {
        Write-Host "正在启动调试模式..." -ForegroundColor Green
        npm run test:e2e:debug
    }
    "10" {
        Write-Host "正在打开测试报告..." -ForegroundColor Green
        npm run test:e2e:report
    }
    "0" {
        Write-Host "退出" -ForegroundColor Yellow
        exit 0
    }
    default {
        Write-Host "无效选项，退出" -ForegroundColor Red
        exit 1
    }
}

Write-Host ""
Write-Host "测试完成！" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
