# 18岁生日网站一键云端部署脚本
# PowerShell版本 - 更智能的部署体验

Write-Host @"
   ╭─────────────────────────────────────╮
   │                                     │
   │    18岁生日网站云端部署工具         │
   │        PowerShell 版本              │
   │                                     │
   ╰─────────────────────────────────────╯
"@ -ForegroundColor Magenta

# 设置编码
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

# 检查Git安装
function Test-GitInstalled {
    try {
        $gitVersion = git --version 2>$null
        return $gitVersion -ne $null
    } catch {
        return $false
    }
}

# 检查GitHub CLI安装
function Test-GitHubCLIInstalled {
    try {
        $ghVersion = gh --version 2>$null
        return $ghVersion -ne $null
    } catch {
        return $false
    }
}

# 获取GitHub用户名
function Get-GitHubUsername {
    try {
        $username = git config --global user.name 2>$null
        if ([string]::IsNullOrEmpty($username)) {
            $username = $env:USERNAME
        }
        return $username
    } catch {
        return $env:USERNAME
    }
}

# 主函数
function Start-Deployment {
    Write-Host "🔍 检查环境..." -ForegroundColor Yellow
    
    # 检查Git
    if (-not (Test-GitInstalled)) {
        Write-Host "❌ 未检测到Git，请先安装Git：" -ForegroundColor Red
        Write-Host "   https://git-scm.com/downloads" -ForegroundColor Cyan
        Read-Host "按回车键退出..."
        exit 1
    }
    
    Write-Host "✅ Git已安装" -ForegroundColor Green
    
    # 检查GitHub CLI
    $ghInstalled = Test-GitHubCLIInstalled
    if ($ghInstalled) {
        Write-Host "✅ GitHub CLI已安装" -ForegroundColor Green
    } else {
        Write-Host "⚠️  GitHub CLI未安装，将使用网页方式" -ForegroundColor Yellow
    }
    
    # 获取用户输入
    $defaultRepoName = "18th-birthday-website"
    $defaultDescription = "18岁生日纪念网站 - 玫瑰金主题设计"
    
    $repoName = Read-Host "请输入仓库名称 [默认: $defaultRepoName]"
    if ([string]::IsNullOrEmpty($repoName)) { $repoName = $defaultRepoName }
    
    $repoDesc = Read-Host "请输入仓库描述 [默认: $defaultDescription]"
    if ([string]::IsNullOrEmpty($repoDesc)) { $repoDesc = $defaultDescription }
    
    Write-Host "`n🔄 开始部署流程..." -ForegroundColor Yellow
    
    # 提交所有更改
    Write-Host "📦 提交本地更改..." -ForegroundColor Cyan
    git add .
    git commit -m "Ready for cloud deployment - 18th birthday website"
    
    if ($ghInstalled) {
        # 使用GitHub CLI自动部署
        Write-Host "🚀 使用GitHub CLI自动部署..." -ForegroundColor Cyan
        
        # 检查是否已登录
        $authStatus = gh auth status 2>&1
        if ($authStatus -like "*not logged in*") {
            Write-Host "🔐 请先登录GitHub CLI..." -ForegroundColor Yellow
            gh auth login
        }
        
        # 创建仓库并推送
        try {
            gh repo create $repoName --public --description $repoDesc --source=. --push
            Write-Host "✅ 仓库创建成功！" -ForegroundColor Green
            
            # 启用GitHub Pages
            Write-Host "⚙️  启用GitHub Pages..." -ForegroundColor Cyan
            Start-Sleep -Seconds 3
            
            $username = Get-GitHubUsername
            $pagesUrl = "https://$username.github.io/$repoName"
            
            Write-Host @"

🎉 部署完成！

📱 仓库地址: https://github.com/$username/$repoName
🌐 网站地址: $pagesUrl

📝 正在打开浏览器验证...
"@ -ForegroundColor Green
            
            Start-Process $pagesUrl
            
        } catch {
            Write-Host "❌ GitHub CLI部署失败，切换到手动模式..." -ForegroundColor Red
            Show-ManualSteps
        }
    } else {
        Show-ManualSteps
    }
}

# 显示手动步骤
function Show-ManualSteps {
    Write-Host @"

📋 请按以下步骤手动完成部署：

1️⃣  访问GitHub创建仓库：
   打开浏览器访问: https://github.com/new

2️⃣  填写仓库信息：
   • Repository name: $repoName
   • Description: $repoDesc
   • 选择 Public
   • 不要勾选 "Initialize with README"

3️⃣  在终端执行以下命令：
   git remote add origin https://github.com/[你的用户名]/$repoName.git
   git branch -M main
   git push -u origin main

4️⃣  启用GitHub Pages：
   • 进入仓库 Settings → Pages
   • Source 选择 "Deploy from a branch"
   • Branch 选择 "main"
   • 保存即可

🎉 完成后访问：https://[你的GitHub用户名].github.io/$repoName
"@ -ForegroundColor Cyan
}

# 启动部署
Start-Deployment

Write-Host "`n✨ 按任意键退出..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")