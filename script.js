// 页面加载完成后执行
document.addEventListener('DOMContentLoaded', function() {
    // 初始化锁屏游戏
    initLockScreen();
    
    // 初始化音乐播放器
    initMusicPlayer();
    
    // 初始化日记功能
    initDiary();
    
    // 记忆游戏在锁屏界面初始化
    
    // 添加生日特效
    addBirthdayEffects();
    
    // 初始化重置功能
    initResetFunction();
    
    // 初始化金色泡泡交互
    setupBubbleInteractions();
});

// 锁屏游戏功能
function initLockScreen() {
    const lockScreen = document.getElementById('lock-screen');
    const memoryStage = document.getElementById('memory-game-stage');
    const musicStage = document.getElementById('music-stage');
    const lockOptions = document.querySelectorAll('.lock-option');
    const lockSubmit = document.getElementById('lock-submit');
    const startGameBtn = document.getElementById('start-game');
    let selectedOption = null;
    let memoryGameCompleted = false;
    let musicOptionsClicked = new Set();
    
    // 检查是否已解锁
    if (localStorage.getItem('birthdayUnlocked') === 'true') {
        lockScreen.style.display = 'none';
        return;
    }
    
    // 初始化记忆游戏
    initMemoryGame();
    
    // 开始记忆游戏按钮点击事件
    startGameBtn.addEventListener('click', function() {
        startGame();
    });
    
    // 跳过第一关按钮点击事件
    const skipGameBtn = document.getElementById('skip-game');
    skipGameBtn.addEventListener('click', function() {
        onMemoryGameComplete();
    });
    
    // 修改记忆游戏完成逻辑
    window.onMemoryGameComplete = function() {
        memoryGameCompleted = true;
        // 切换到音乐选择阶段
        memoryStage.style.display = 'none';
        musicStage.style.display = 'block';
        
        // 显示提示
        const lockHint = document.querySelector('.lock-hint');
        lockHint.textContent = '第一关完成！现在请选择你最喜欢的音乐~';
        lockHint.style.color = '#4CAF50';
    }
    
    // 选项点击事件
    lockOptions.forEach(option => {
        option.addEventListener('click', function() {
            // 移除之前的选中状态
            lockOptions.forEach(opt => opt.classList.remove('selected'));
            
            // 添加新的选中状态
            this.classList.add('selected');
            selectedOption = this.dataset.value;
            
            // 记录点击过的选项
            musicOptionsClicked.add(this.dataset.value);
        });
    });
    
    // 提交按钮点击事件
    lockSubmit.addEventListener('click', function() {
        if (!memoryGameCompleted) {
            const lockHint = document.querySelector('.lock-hint');
            lockHint.textContent = '请先完成第一关的记忆游戏！';
            lockHint.style.color = '#ff4b8a';
            return;
        }
        
        // 所有音乐选项都是错的，需要点击完所有选项才能解锁
        if (musicOptionsClicked.size < 4) {
            const lockHint = document.querySelector('.lock-hint');
            lockHint.textContent = `还需要点击 ${4 - musicOptionsClicked.size} 个选项才能继续~`;
            lockHint.style.color = '#ff4b8a';
            
            // 晃动效果
            const lockContainer = document.querySelector('.lock-container');
            lockContainer.style.animation = 'shake 0.5s';
            setTimeout(() => {
                lockContainer.style.animation = '';
            }, 500);
            return;
        }
        
        // 解锁成功（所有选项都点击过了）
        localStorage.setItem('birthdayUnlocked', 'true');
        
        // 添加解锁动画
        lockScreen.style.opacity = '1';
        lockScreen.style.transition = 'opacity 0.5s ease';
        
        setTimeout(() => {
            lockScreen.style.opacity = '0';
            setTimeout(() => {
                lockScreen.style.display = 'none';
            }, 500);
        }, 500);
        
        // 显示成功消息
        const lockContainer = document.querySelector('.lock-container');
        lockContainer.innerHTML = `
            <div class="lock-title">哇哦！挑战完成！</div>
            <div class="lock-message">嘿嘿嘿~明珠，你真是太棒啦！完成了所有挑战！现在你可以看到我给你准备的特别礼物啦！祝你18岁生日充满欢乐和惊喜哦~</div>
            <div class="lock-hint">页面即将解锁...</div>
        `;
    });
    
    // 添加晃动动画
    const style = document.createElement('style');
    style.textContent = `
        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
            20%, 40%, 60%, 80% { transform: translateX(5px); }
        }
    `;
    document.head.appendChild(style);
}

// 音乐播放器功能
function initMusicPlayer() {
    const playBtn = document.getElementById('play-btn');
    const progressBar = document.querySelector('.progress');
    const songInfo = document.querySelector('.song-info');
    let isPlaying = false;
    
    // 创建音频元素
    const audio = new Audio();
    
    // 使用多个音频源作为备选
    const audioSources = [
        'https://www.soundjay.com/misc/sounds/bell-ringing-05.wav',
        'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmFgU7k9n1unEiBC13yO/eizEIHWq+8+OWT'
    ];
    
    let currentSourceIndex = 0;
    audio.src = audioSources[currentSourceIndex];
    audio.volume = 0.7;
    
    // 播放/暂停按钮点击事件
    playBtn.addEventListener('click', function() {
        if (isPlaying) {
            audio.pause();
            playBtn.innerHTML = '<i class="fas fa-play"></i>';
            isPlaying = false;
        } else {
            audio.play().then(() => {
                playBtn.innerHTML = '<i class="fas fa-pause"></i>';
                isPlaying = true;
            }).catch(error => {
                console.log("音频播放失败：", error);
                songInfo.textContent = "音乐播放失败，请检查网络";
                playBtn.innerHTML = '<i class="fas fa-play"></i>';
                isPlaying = false;
            });
        }
    });
    
    // 更新进度条
    audio.addEventListener('timeupdate', function() {
        if (audio.duration) {
            const progress = (audio.currentTime / audio.duration) * 100;
            progressBar.style.width = progress + '%';
        }
    });
    
    // 音乐结束后重置
    audio.addEventListener('ended', function() {
        progressBar.style.width = '0%';
        playBtn.innerHTML = '<i class="fas fa-play"></i>';
        isPlaying = false;
    });
    
    // 音频加载错误处理
    audio.addEventListener('error', function() {
        console.log("音频加载失败，尝试下一个源");
        currentSourceIndex++;
        if (currentSourceIndex < audioSources.length) {
            audio.src = audioSources[currentSourceIndex];
            audio.load();
        } else {
            songInfo.textContent = "音乐加载失败，请检查网络";
            playBtn.innerHTML = '<i class="fas fa-play"></i>';
            isPlaying = false;
        }
    });
    
    // 音频可以播放时的处理
    audio.addEventListener('canplay', function() {
        songInfo.textContent = "I guess Peter Pan was right";
    });
    
    // 预加载音频
    audio.load();
}

// 日记功能
function initDiary() {
    const diaryInput = document.getElementById('diary-input');
    const saveDiaryBtn = document.getElementById('save-diary');
    const diaryEntries = document.getElementById('diary-entries');
    
    // 从本地存储加载日记
    loadDiaryEntries();
    
    // 保存日记按钮点击事件
    saveDiaryBtn.addEventListener('click', function() {
        const content = diaryInput.value.trim();
        if (content) {
            saveDiaryEntry(content);
            diaryInput.value = '';
        }
    });
    
    // 加载日记条目
    function loadDiaryEntries() {
        const entries = JSON.parse(localStorage.getItem('diaryEntries')) || [];
        diaryEntries.innerHTML = '';
        
        if (entries.length === 0) {
            diaryEntries.innerHTML = '<div class="empty-diary">还没有日记，写下你的第一篇吧！</div>';
            return;
        }
        
        entries.forEach(entry => {
            const entryElement = document.createElement('div');
            entryElement.className = 'diary-entry';
            entryElement.innerHTML = `
                <div class="date">${entry.date}</div>
                <div class="content">${entry.content}</div>
            `;
            diaryEntries.appendChild(entryElement);
        });
    }
    
    // 保存日记条目
    function saveDiaryEntry(content) {
        const entries = JSON.parse(localStorage.getItem('diaryEntries')) || [];
        const now = new Date();
        const dateString = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 ${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
        
        entries.unshift({
            date: dateString,
            content: content
        });
        
        localStorage.setItem('diaryEntries', JSON.stringify(entries));
        loadDiaryEntries();
    }
}

// 记忆游戏功能
function initMemoryGame() {
    const startGameBtn = document.getElementById('start-game');
    const gameContainer = document.getElementById('memory-game');
    let cards = [];
    let flippedCards = [];
    let matchedPairs = 0;
    
    // 游戏中使用的表情符号
    const emojis = ['🎂', '🎁', '🎈', '🎉', '💃', '🎵'];
    
    // 开始游戏按钮点击事件
    startGameBtn.addEventListener('click', startGame);
    
    function startGame() {
        // 重置游戏状态
        gameContainer.innerHTML = '';
        cards = [];
        flippedCards = [];
        matchedPairs = 0;
        
        // 创建卡片对（每个表情两张卡片）
        const gameEmojis = [...emojis, ...emojis];
        
        // 洗牌算法
        for (let i = gameEmojis.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [gameEmojis[i], gameEmojis[j]] = [gameEmojis[j], gameEmojis[i]];
        }
        
        // 创建卡片元素
        gameEmojis.forEach((emoji, index) => {
            const card = document.createElement('div');
            card.className = 'memory-card';
            card.dataset.value = emoji;
            card.dataset.index = index;
            card.innerHTML = '?';
            card.addEventListener('click', flipCard);
            gameContainer.appendChild(card);
            cards.push(card);
        });
    }
    
    function flipCard() {
        // 如果已经翻开或匹配，则不执行操作
        if (this.classList.contains('flipped') || this.classList.contains('matched')) {
            return;
        }
        
        // 如果已经有两张卡片翻开，则不执行操作
        if (flippedCards.length === 2) {
            return;
        }
        
        // 翻开卡片
        this.classList.add('flipped');
        this.innerHTML = this.dataset.value;
        flippedCards.push(this);
        
        // 检查是否匹配
        if (flippedCards.length === 2) {
            setTimeout(checkMatch, 500);
        }
    }
    
    function checkMatch() {
        const [card1, card2] = flippedCards;
        
        if (card1.dataset.value === card2.dataset.value) {
            // 匹配成功
            card1.classList.add('matched');
            card2.classList.add('matched');
            matchedPairs++;
            
            // 检查游戏是否结束
            if (matchedPairs === emojis.length) {
                setTimeout(() => {
                    alert('恭喜你完成了第一关！🎉');
                    onMemoryGameComplete();
                }, 500);
            }
        } else {
            // 不匹配，翻回去
            card1.classList.remove('flipped');
            card2.classList.remove('flipped');
            card1.innerHTML = '?';
            card2.innerHTML = '?';
        }
        
        flippedCards = [];
    }
}

// 添加生日特效
function addBirthdayEffects() {
    // 页面加载时的简单动画效果
    const header = document.querySelector('header');
    header.style.opacity = '0';
    header.style.transform = 'translateY(-20px)';
    
    setTimeout(() => {
        header.style.transition = 'opacity 1s, transform 1s';
        header.style.opacity = '1';
        header.style.transform = 'translateY(0)';
    }, 100);
    
    // 依次显示卡片
    const cards = document.querySelectorAll('.card');
    cards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            card.style.transition = 'opacity 0.5s, transform 0.5s';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, 300 + index * 200);
    });
}

// 金色泡泡交互功能
function setupBubbleInteractions() {
    const bubbles = document.querySelectorAll('.bubble');
    
    bubbles.forEach(bubble => {
        // 点击泡泡显示文字
        bubble.addEventListener('click', function(e) {
            if (!e.target.classList.contains('bubble-close')) {
                // 先关闭所有其他泡泡的文字显示
                document.querySelectorAll('.bubble.show-text').forEach(openBubble => {
                    if (openBubble !== bubble) {
                        openBubble.classList.remove('show-text');
                    }
                });
                
                // 切换当前泡泡的文字显示
                bubble.classList.toggle('show-text');
            }
        });
        
        // 点击关闭按钮
        const closeBtn = bubble.querySelector('.bubble-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', function(e) {
                e.stopPropagation();
                bubble.classList.remove('show-text');
            });
        }
    });
    
    // 点击页面其他区域关闭所有泡泡文字
    document.addEventListener('click', function(e) {
        if (!e.target.closest('.bubble')) {
            document.querySelectorAll('.bubble.show-text').forEach(bubble => {
                bubble.classList.remove('show-text');
            });
        }
    });
}

// 重置功能
function initResetFunction() {
    const resetBtn = document.getElementById('reset-btn');
    const resetModal = document.getElementById('reset-modal');
    const resetClose = document.querySelector('.reset-close');
    const confirmReset = document.getElementById('confirm-reset');
    const resetPassword = document.getElementById('reset-password');
    const resetMessage = document.getElementById('reset-message');
    
    // 打开模态框
    resetBtn.addEventListener('click', function() {
        resetModal.style.display = 'block';
        resetPassword.value = '';
        resetMessage.textContent = '';
    });
    
    // 关闭模态框
    resetClose.addEventListener('click', function() {
        resetModal.style.display = 'none';
    });
    
    // 点击模态框外部关闭
    window.addEventListener('click', function(event) {
        if (event.target === resetModal) {
            resetModal.style.display = 'none';
        }
    });
    
    // 确认重置
    confirmReset.addEventListener('click', function() {
        const password = resetPassword.value.trim();
        
        if (password === 'fsmz') {
            // 密码正确，执行重置（不清除日记内容）
            localStorage.removeItem('birthdayUnlocked');
            
            resetMessage.textContent = '重置成功！页面将重新加载...';
            resetMessage.style.color = 'green';
            
            setTimeout(() => {
                location.reload();
            }, 2000);
        } else {
            // 密码错误
            resetMessage.textContent = '密码错误，请重新输入！';
            resetMessage.style.color = 'red';
            
            // 清空输入框
            resetPassword.value = '';
            
            // 添加晃动效果
            const resetModalContent = document.querySelector('.reset-modal-content');
            resetModalContent.style.animation = 'shake 0.5s';
            setTimeout(() => {
                resetModalContent.style.animation = '';
            }, 500);
        }
    });
    
    // 按回车键确认
    resetPassword.addEventListener('keypress', function(event) {
        if (event.key === 'Enter') {
            confirmReset.click();
        }
    });
}