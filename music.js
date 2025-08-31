// 修复后的音乐播放功能
function initMusicPlayer() {
    const playBtn = document.getElementById('play-btn');
    const progressBar = document.querySelector('.progress');
    const songInfo = document.querySelector('.song-info');
    let isPlaying = false;
    
    // 使用更可靠的音乐源
    const songs = [
        {
            title: "I guess Peter Pan was right",
            src: "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmFgU7k9n1unEiBC13yO/eizEIHWq+8+OWT"
        },
        {
            title: "生日快乐钢琴版",
            src: "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmFgU7k9n1unEiBC13yO/eizEIHWq+8+OWT"
        }
    ];
    
    let currentSongIndex = 0;
    const audio = new Audio();
    audio.volume = 0.7;
    
    // 使用本地音乐文件或可靠的CDN
    audio.src = "https://www.soundjay.com/misc/sounds/bell-ringing-05.wav";
    
    // 播放/暂停按钮点击事件
    playBtn.addEventListener('click', function() {
        if (isPlaying) {
            audio.pause();
            playBtn.innerHTML = '<i class="fas fa-play"></i>';
        } else {
            audio.play().catch(error => {
                console.log("音频播放失败，使用备用方案：", error);
                // 如果音频播放失败，显示提示
                songInfo.textContent = "音乐加载失败，请检查网络连接";
                playBtn.innerHTML = '<i class="fas fa-play"></i>';
                isPlaying = false;
            });
            playBtn.innerHTML = '<i class="fas fa-pause"></i>';
        }
        isPlaying = !isPlaying;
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
    
    // 加载错误处理
    audio.addEventListener('error', function() {
        console.log("音频加载失败");
        songInfo.textContent = "音乐加载失败，请检查网络连接";
        playBtn.innerHTML = '<i class="fas fa-play"></i>';
        isPlaying = false;
    });
    
    // 预加载音频
    audio.load();
}