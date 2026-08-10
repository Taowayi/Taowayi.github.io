// 头像点击特效和其他趣味互动
class InteractiveEffects {
    constructor() {
        // 尊重用户减少动画偏好
        this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        // 复用单一 AudioContext,避免泄漏
        this.audioContext = null;
        this.setupAvatarClick();
        this.setupScrollEffects();
        this.setupEasterEggs();
    }
    
    // 懒加载 AudioContext(首次使用时创建,后续复用)
    getAudioContext() {
        if (!this.audioContext) {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (AC) this.audioContext = new AC();
        }
        // 浏览器策略:suspended 状态需 resume
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume().catch(() => {});
        }
        return this.audioContext;
    }
    
    // 头像点击特效
    setupAvatarClick() {
        const avatar = document.querySelector('#avatar img');
        if (!avatar) return;
        
        let clickCount = 0;
        avatar.addEventListener('click', () => {
            clickCount++;
            
            // 创建粒子爆炸效果
            this.createParticleBurst(avatar);
            
            // 每点击5次触发特殊效果
            if (clickCount % 5 === 0) {
                this.triggerSpecialEffect();
            }
            
            // 播放声音提示
            this.playClickSound();
        });
    }
    
    // 粒子爆炸效果
    createParticleBurst(element) {
        const rect = element.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        
        for (let i = 0; i < 20; i++) {
            const particle = document.createElement('div');
            particle.style.position = 'fixed';
            particle.style.left = centerX + 'px';
            particle.style.top = centerY + 'px';
            particle.style.width = '10px';
            particle.style.height = '10px';
            particle.style.borderRadius = '50%';
            particle.style.pointerEvents = 'none';
            particle.style.zIndex = '9999';
            
            const colors = ['#6a5acd', '#ff69b4', '#87ceeb', '#ffb6c1'];
            particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            
            document.body.appendChild(particle);
            
            const angle = (Math.PI * 2 * i) / 20;
            const velocity = 5 + Math.random() * 5;
            const vx = Math.cos(angle) * velocity;
            const vy = Math.sin(angle) * velocity;
            
            this.animateParticle(particle, vx, vy);
        }
    }
    
    animateParticle(particle, vx, vy) {
        let x = 0, y = 0;
        let opacity = 1;
        
        const animate = () => {
            x += vx;
            y += vy;
            opacity -= 0.02;
            
            particle.style.transform = `translate(${x}px, ${y}px)`;
            particle.style.opacity = opacity;
            
            if (opacity > 0) {
                requestAnimationFrame(animate);
            } else {
                particle.remove();
            }
        };
        
        animate();
    }
    
    // 特殊效果
    triggerSpecialEffect() {
        const messages = [
            '🌟 你发现了隐藏成就！',
            '✨ 量子态叠加成功！',
            '🎉 摸鱼达人称号获得！',
            '💫 二次元之力觉醒！',
            '🎊 已进入超级摸鱼模式！'
        ];
        
        const message = messages[Math.floor(Math.random() * messages.length)];
        this.showFloatingMessage(message);
        
        // 页面震动效果
        document.body.style.animation = 'shake 0.5s';
        setTimeout(() => {
            document.body.style.animation = '';
        }, 500);
    }
    
    showFloatingMessage(text) {
        const msg = document.createElement('div');
        msg.textContent = text;
        msg.style.position = 'fixed';
        msg.style.top = '50%';
        msg.style.left = '50%';
        msg.style.transform = 'translate(-50%, -50%)';
        msg.style.fontSize = '32px';
        msg.style.fontWeight = 'bold';
        msg.style.color = '#ff69b4';
        msg.style.textShadow = '0 0 20px rgba(255,105,180,0.8), 0 0 40px rgba(106,90,205,0.6)';
        msg.style.zIndex = '99999';
        msg.style.pointerEvents = 'none';
        msg.style.animation = 'floatUp 2s ease-out';
        
        document.body.appendChild(msg);
        
        setTimeout(() => msg.remove(), 2000);
    }
    
    playClickSound() {
        const audioContext = this.getAudioContext();
        if (!audioContext) return;
        
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.1);
    }
    
    // 滚动特效(使用 requestAnimationFrame 节流)
    setupScrollEffects() {
        let ticking = false;
        window.addEventListener('scroll', () => {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(() => {
                const scrolled = window.pageYOffset;
                const avatar = document.querySelector('#avatar img');
                
                if (avatar) {
                    // 头像随滚动轻微旋转
                    avatar.style.transform = `rotate(${scrolled * 0.05}deg) scale(${1 + scrolled * 0.0001})`;
                }
                ticking = false;
            });
        }, { passive: true });
    }
    
    // 彩蛋：Konami代码 + 双击标题
    setupEasterEggs() {
        const konamiCode = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];
        let konamiIndex = 0;

        document.addEventListener('keydown', (e) => {
            const key = e.key.toLowerCase();
            // 只在匹配 Konami 序列时阻止默认行为(防止方向键滚动页面)
            if (key === konamiCode[konamiIndex]) {
                e.preventDefault();
                konamiIndex++;
                console.log(`[Konami] ${konamiIndex}/${konamiCode.length}: ${key}`);
                if (konamiIndex === konamiCode.length) {
                    console.log('[Konami] 触发!');
                    this.activateKonamiCode();
                    konamiIndex = 0;
                }
            } else {
                konamiIndex = (key === konamiCode[0]) ? 1 : 0;
            }
        });
        
        // 双击顶部大标题触发彩虹模式
        // 标题在 .top-section-content 内,打字机会改 textContent 但元素不变
        const titleContainer = document.querySelector('.top-section-content');
        if (titleContainer) {
            titleContainer.addEventListener('dblclick', (e) => {
                if (e.target.closest('h2')) {
                    this.activateRainbowMode();
                }
            });
        }
    }
    
    activateKonamiCode() {
        // 成就解锁弹窗
        this.showAchievementPopup('🎮 隐藏成就解锁', 'Konami Code 大师', '你发现了经典的魂斗罗秘籍!');
        
        // 让整个页面旋转一圈
        document.body.style.transition = 'transform 2s';
        document.body.style.transform = 'rotate(360deg)';
        
        setTimeout(() => {
            document.body.style.transform = '';
            document.body.style.transition = '';
        }, 2000);
        
        // 烟花效果
        for (let i = 0; i < 10; i++) {
            setTimeout(() => {
                this.createFirework();
            }, i * 200);
        }
    }
    
    // 成就解锁弹窗(二次元游戏风格)
    showAchievementPopup(title, name, desc) {
        const popup = document.createElement('div');
        popup.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%) scale(0.5);
            background: linear-gradient(135deg, rgba(46,46,58,0.97), rgba(106,90,205,0.97));
            border: 2px solid #ff69b4;
            border-radius: 16px;
            padding: 24px 36px;
            z-index: 99999;
            color: #fff;
            text-align: center;
            box-shadow: 0 0 40px rgba(255,105,180,0.6), 0 0 80px rgba(106,90,205,0.4);
            opacity: 0;
            transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
            backdrop-filter: blur(10px);
            max-width: 320px;
        `;
        popup.innerHTML = `
            <div style="font-size: 2.5rem; margin-bottom: 8px;">🏆</div>
            <div style="font-size: 0.8rem; color: #ff69b4; letter-spacing: 0.15em; text-transform: uppercase; margin-bottom: 6px;">${title}</div>
            <div style="font-size: 1.4rem; font-weight: 800; margin-bottom: 8px; text-shadow: 0 0 12px rgba(255,105,180,0.6);">${name}</div>
            <div style="font-size: 0.9rem; color: rgba(255,255,255,0.8); line-height: 1.4;">${desc}</div>
        `;
        document.body.appendChild(popup);
        
        // 弹出动画
        requestAnimationFrame(() => {
            popup.style.opacity = '1';
            popup.style.transform = 'translate(-50%, -50%) scale(1)';
        });
        
        // 3秒后消失
        setTimeout(() => {
            popup.style.opacity = '0';
            popup.style.transform = 'translate(-50%, -60%) scale(0.8)';
            setTimeout(() => popup.remove(), 400);
        }, 3000);
    }
    
    createFirework() {
        const x = Math.random() * window.innerWidth;
        const y = Math.random() * window.innerHeight / 2;
        
        for (let i = 0; i < 30; i++) {
            const particle = document.createElement('div');
            particle.style.position = 'fixed';
            particle.style.left = x + 'px';
            particle.style.top = y + 'px';
            particle.style.width = '5px';
            particle.style.height = '5px';
            particle.style.borderRadius = '50%';
            particle.style.backgroundColor = `hsl(${Math.random() * 360}, 100%, 50%)`;
            particle.style.pointerEvents = 'none';
            particle.style.zIndex = '9999';
            
            document.body.appendChild(particle);
            
            const angle = (Math.PI * 2 * i) / 30;
            const velocity = 3 + Math.random() * 7;
            this.animateParticle(particle, Math.cos(angle) * velocity, Math.sin(angle) * velocity);
        }
    }
    
    activateRainbowMode() {
        this.showFloatingMessage('🌈 彩虹模式启动！');
        
        let hue = 0;
        const rainbowInterval = setInterval(() => {
            hue = (hue + 2) % 360;
            document.documentElement.style.setProperty('--primary-color', `hsl(${hue}, 70%, 60%)`);
            document.documentElement.style.setProperty('--secondary-color', `hsl(${(hue + 60) % 360}, 70%, 60%)`);
            // 同步更新 --h-title-color,确保所有标题生效
            document.documentElement.style.setProperty('--h-title-color', `hsl(${hue}, 70%, 60%)`);
        }, 50);
        
        setTimeout(() => {
            clearInterval(rainbowInterval);
            document.documentElement.style.setProperty('--primary-color', '#6a5acd');
            document.documentElement.style.setProperty('--secondary-color', '#ff69b4');
            document.documentElement.style.setProperty('--h-title-color', '#6a5acd');
        }, 5000);
    }
}

// 添加动画样式
const interactiveStyle = document.createElement('style');
interactiveStyle.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-10px); }
        75% { transform: translateX(10px); }
    }
    
    @keyframes floatUp {
        0% {
            opacity: 0;
            transform: translate(-50%, -50%) scale(0.5);
        }
        50% {
            opacity: 1;
            transform: translate(-50%, -50%) scale(1.2);
        }
        100% {
            opacity: 0;
            transform: translate(-50%, -150%) scale(0.8);
        }
    }
`;
document.head.appendChild(interactiveStyle);

// 初始化(defer 脚本在 DOMContentLoaded 前执行,需判断 readyState)
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => new InteractiveEffects());
} else {
    new InteractiveEffects();
}
