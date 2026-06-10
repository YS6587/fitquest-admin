# FitQuest 管理后台一键启动脚本
# 启动：管理后台后端(4000) + 管理后台前端(5173)
# 项目路径：C:\Users\Administrator\WorkBuddy\2026-05-11-task-18

$PROJECT_ROOT = "C:\Users\Administrator\WorkBuddy\2026-05-11-task-18"

Write-Host "`n🚀 FitQuest 管理后台一键启动中..." -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "项目路径: $PROJECT_ROOT" -ForegroundColor DarkGray

# 杀掉可能残留的旧进程（本项目相关的 node 进程）
Get-Process -Name node -ErrorAction SilentlyContinue | Where-Object {
    $_.Path -like "*$PROJECT_ROOT*"
} | Stop-Process -Force -ErrorAction SilentlyContinue

Start-Sleep -Seconds 2

# 1. 管理后台后端 (端口4000)
Write-Host "`n[1/2] 启动管理后台后端 (端口4000)..." -ForegroundColor Yellow
$adminBackend = Start-Process -FilePath "cmd.exe" -ArgumentList "/k cd /d $PROJECT_ROOT\backend && title 管理后台后端(4000) && npm run dev" -WindowStyle Minimized -PassThru
Write-Host "  ✅ 管理后台后端已启动 (PID: $($adminBackend.Id))" -ForegroundColor Green

# 2. 管理后台前端 (端口5173)
Write-Host "`n[2/2] 启动管理后台前端 (端口5173)..." -ForegroundColor Yellow
$adminFrontend = Start-Process -FilePath "cmd.exe" -ArgumentList "/k cd /d $PROJECT_ROOT\frontend && title 管理后台前端(5173) && npm run dev" -WindowStyle Minimized -PassThru
Write-Host "  ✅ 管理后台前端已启动 (PID: $($adminFrontend.Id))" -ForegroundColor Green

# 等待服务启动
Write-Host "`n⏳ 等待服务就绪..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

# 检查端口
Write-Host "`n📊 端口检查:" -ForegroundColor Cyan
$ports = @(
    @{Port=4000; Name="管理后台后端"},
    @{Port=5173; Name="管理后台前端"}
)
$allOk = $true
foreach ($p in $ports) {
    $portNum = $p.Port
    $portName = $p.Name
    $listening = netstat -ano | Select-String ":$portNum.*LISTENING"
    if ($listening) {
        Write-Host "  ✅ $portName (端口$portNum): 运行中" -ForegroundColor Green
    } else {
        Write-Host "  ❌ $portName (端口$portNum): 未启动" -ForegroundColor Red
        $allOk = $false
    }
}

if (-not $allOk) {
    Write-Host "`n⚠️  部分服务未启动，检查新窗口中的错误信息" -ForegroundColor DarkYellow
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "✅ 启动完成！" -ForegroundColor Green
Write-Host "   管理后台后端: http://127.0.0.1:4000" -ForegroundColor White
Write-Host "   管理后台前端: http://127.0.0.1:5173" -ForegroundColor White
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "`n💡 提示：" -ForegroundColor DarkGray
Write-Host "   - 管理后台登录: http://localhost:5173 (admin / admin123)" -ForegroundColor DarkGray
Write-Host "   - 后端健康检查: http://localhost:4000/health" -ForegroundColor DarkGray
Write-Host "   - 两个窗口已最小化到任务栏" -ForegroundColor DarkGray
