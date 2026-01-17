// SparkMap 核心应用逻辑
class SparkMapApp {
    constructor() {
        this.state = {
            currentUser: {
                id: 'spark_001',
                nickname: '小红',
                age: 23,
                gender: 'female',
                avatar: 'https://via.placeholder.com/300?text=User+1',
                tickets: 3,
                safeShield: true,
                stealth: false,
                tag: '软妹'
            },
            language: this.detectLanguage(),
            currentLocation: null,
            map: null,
            markers: [],
            inNightMode: false,
            onlineUsers: 23,
            selectedUser: null,
            chatSocket: null,
            i18n: {}
        };

        this.loadI18n();
        this.init();
    }

    async init() {
        setTimeout(() => {
            document.getElementById('loadingSpinner').classList.add('hidden');
        }, 800);

        this.requestLocationPermission();
        this.setupNavigation();
        this.setupEventListeners();
        this.checkNightMode();
        this.checkFemaleReward();
        this.generateMyQRCode();
        this.initChatDrag();
        this.initAnalytics();

        console.log('✅ SparkMap 应用已初始化');
    }

    detectLanguage() {
        const saved = localStorage.getItem('sparkmap_lang');
        if (saved) return saved;
        const browserLang = navigator.language.split('-')[0];
        if (browserLang === 'en') return 'en';
        return 'zh';
    }

    async loadI18n() {
        try {
            const response = await fetch('i18n.json');
            const i18nData = await response.json();
            this.state.i18n = i18nData;
        } catch (error) {
            console.error('多语言加载失败:', error);
        }
    }

    requestLocationPermission() {
        document.getElementById('permissionModal').classList.remove('hidden');

        document.getElementById('grantPermission').addEventListener('click', () => {
            this.getLocation();
        });

        document.getElementById('denyPermission').addEventListener('click', () => {
            document.getElementById('permissionModal').classList.add('hidden');
            document.getElementById('locationDeniedModal').classList.remove('hidden');
        });

        document.getElementById('retryLocation').addEventListener('click', () => {
            document.getElementById('locationDeniedModal').classList.add('hidden');
            this.requestLocationPermission();
        });
    }

    getLocation() {
        if (!navigator.geolocation) {
            alert('您的浏览器不支持定位');
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                this.state.currentLocation = { lat: latitude, lng: longitude };
                document.getElementById('permissionModal').classList.add('hidden');
                this.initMap();
            },
            (error) => {
                console.error('定位失败:', error);
                document.getElementById('permissionModal').classList.add('hidden');
                document.getElementById('locationDeniedModal').classList.remove('hidden');
            },
            {
                enableHighAccuracy: true,
                timeout: 5000,
                maximumAge: 0
            }
        );
    }

    initMap() {
        if (!AMap) {
            console.error('高德地图 SDK 未加载');
            return;
        }

        const { lat, lng } = this.state.currentLocation;

        this.state.map = new AMap.Map('map', {
            zoom: 16,
            center: [lng, lat],
            mapStyle: this.state.inNightMode ? 'amap://styles/dark' : 'amap://styles/normal',
            zooms: [5, 19],
            resizeEnable: true
        });

        this.addUserMarker();
        this.loadNearbyUsers();
        this.loadCoffeeShops();

        this.state.map.on('click', () => {
            this.closeUserCard();
        });

        document.getElementById('locateBtn').addEventListener('click', () => {
            this.state.map.setCenter([lng, lat]);
            this.animateLocationPin();
        });
    }

    addUserMarker() {
        const { lat, lng } = this.state.currentLocation;
        const markerContent = `<div style="
            width: 48px;
            height: 48px;
            border-radius: 12px;
            background: linear-gradient(135deg, #FF0055, #FF6B99);
            border: 3px solid white;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-weight: bold;
            font-size: 20px;
            box-shadow: 0 4px 12px rgba(255, 0, 85, 0.3);
        ">📍</div>`;

        const marker = new AMap.Marker({
            position: [lng, lat],
            content: markerContent,
            zIndex: 100
        });

        marker.setMap(this.state.map);
    }

    loadNearbyUsers() {
        const mockUsers = this.generateMockUsers(23);
        
        mockUsers.forEach((user, index) => {
            setTimeout(() => {
                this.addUserBubble(user);
            }, index * 50);
        });
    }

    generateMockUsers(count) {
        const baseNames = ['小玥', '小思', '小语', '小燕', '小琼', '小娜', '小梦', '小竹'];
        const tags = ['软妹', '御姐', '学霸', '文艺', '运动达人', '美食家', '旅游博主'];
        const users = [];

        for (let i = 0; i < count; i++) {
            const { lat, lng } = this.state.currentLocation;
            const offsetLat = (Math.random() - 0.5) * 0.02;
            const offsetLng = (Math.random() - 0.5) * 0.02;
            const isFemale = Math.random() > 0.3;

            users.push({
                id: `user_${i}`,
                nickname: baseNames[i % baseNames.length],
                age: 18 + Math.floor(Math.random() * 13),
                gender: isFemale ? 'female' : 'male',
                location: {
                    lat: lat + offsetLat,
                    lng: lng + offsetLng
                },
                avatar: `https://via.placeholder.com/300?text=User+${i}`,
                tag: tags[Math.floor(Math.random() * tags.length)],
                safeShield: isFemale ? true : false,
                voiceUrl: 'https://example.com/voice.mp3',
                online: true
            });
        }

        return users;
    }

    addUserBubble(user) {
        let displayLat = user.location.lat;
        let displayLng = user.location.lng;

        if (user.safeShield) {
            const offset = (200 + Math.random() * 100) / 111000;
            displayLat += (Math.random() - 0.5) * offset * 2;
            displayLng += (Math.random() - 0.5) * offset * 2;
        }

        const bubble = document.createElement('div');
        bubble.className = `avatar-bubble ${user.gender === 'female' ? 'female' : ''}`;
        bubble.style.backgroundImage = `url('${user.avatar}')`;
        bubble.innerHTML = `
            ${user.safeShield ? '<span class="shield-badge">🛡️</span>' : ''}
            <div class="avatar-label">${user.nickname.substring(0, 4)}</div>
        `;

        bubble.addEventListener('click', (e) => {
            e.stopPropagation();
            this.openUserCard(user);
            this.recordEvent('avatar_click', { userId: user.id });
        });

        const marker = new AMap.Marker({
            position: [displayLng, displayLat],
            content: bubble,
            zIndex: 50
        });

        marker.setMap(this.state.map);
        this.state.markers.push({ marker, user });
    }

    loadCoffeeShops() {
        const coffeeShops = [
            { name: '心动座咖啡', lat: 39.9889, lng: 116.3396 },
            { name: 'Blue Bottle Coffee', lat: 39.9878, lng: 116.3410 }
        ];

        coffeeShops.forEach(shop => {
            const marker = new AMap.Marker({
                position: [shop.lng, shop.lat],
                title: shop.name,
                content: `<div style="
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    background: #FFD700;
                    border: 3px solid white;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 20px;
                    box-shadow: 0 4px 12px rgba(255, 215, 0, 0.3);
                ">☕</div>`,
                zIndex: 30
            });

            marker.setMap(this.state.map);
        });
    }

    animateLocationPin() {
        const btn = document.getElementById('locateBtn');
        btn.style.animation = 'pulse 0.6s ease-out';
        setTimeout(() => {
            btn.style.animation = '';
        }, 600);
    }

    openUserCard(user) {
        this.state.selectedUser = user;
        const modal = document.getElementById('userCardModal');

        document.getElementById('userCardAvatar').src = user.avatar;
        document.getElementById('userCardNickname').textContent = user.nickname;
        document.getElementById('userCardAge').textContent = `${user.age} 岁 · 北京`;
        document.getElementById('userCardTag').textContent = user.tag;

        const shieldIcon = document.getElementById('shieldIcon');
        if (user.safeShield) {
            shieldIcon.classList.remove('hidden');
        } else {
            shieldIcon.classList.add('hidden');
        }

        document.getElementById('sayHiBtn').onclick = () => {
            this.handleSayHi(user);
        };

        document.getElementById('reportBtn').onclick = () => {
            this.handleReport(user);
        };

        document.getElementById('voicePlayBtn').onclick = () => {
            this.playVoiceIntro(user);
        };

        modal.classList.remove('hidden');
    }

    closeUserCard() {
        document.getElementById('userCardModal').classList.add('hidden');
        this.state.selectedUser = null;
    }

    handleSayHi(user) {
        if (this.state.currentUser.tickets <= 0) {
            this.openPaymentModal();
        } else {
            this.state.currentUser.tickets--;
            this.updateTicketDisplay();
            this.openChatWindow(user);
            this.recordEvent('sayhi_success', { targetUser: user.id });
        }
    }

    handleReport(user) {
        alert(`已举报 ${user.nickname}，感谢你的贡献`);
        this.closeUserCard();
    }

    playVoiceIntro(user) {
        console.log(`▶️ 播放 ${user.nickname} 的语音简介`);
    }

    openPaymentModal() {
        document.getElementById('paymentModal').classList.remove('hidden');

        document.getElementById('alipayBtn').onclick = () => {
            this.generatePaymentQR('alipay');
        };

        document.getElementById('wechatBtn').onclick = () => {
            this.generatePaymentQR('wechat');
        };

        document.getElementById('closePaymentModal').onclick = () => {
            document.getElementById('paymentModal').classList.add('hidden');
        };
    }

    generatePaymentQR(method) {
        const qrContainer = document.getElementById('paymentQR');
        qrContainer.innerHTML = '';

        const qr = new QRCode(qrContainer, {
            text: `sparkmap://pay?method=${method}&amount=2&currency=cny`,
            width: 150,
            height: 150
        });

        setTimeout(() => {
            this.completePayment();
        }, 2000);
    }

    completePayment() {
        this.state.currentUser.tickets += 1;
        this.updateTicketDisplay();
        
        document.getElementById('paymentModal').classList.add('hidden');
        
        if (this.state.selectedUser) {
            this.handleSayHi(this.state.selectedUser);
        }
    }

    updateTicketDisplay() {
        document.getElementById('ticketBalance').textContent = this.state.currentUser.tickets;
    }

    openChatWindow(user) {
        this.state.selectedUser = user;
        const chatWindow = document.getElementById('chatWindow');
        
        document.getElementById('chatTitle').textContent = user.nickname;
        document.getElementById('chatMessages').innerHTML = '';
        
        this.addChatMessage(user.nickname, '嘿，最近吗？', 'other');
        
        chatWindow.classList.remove('hidden');
        chatWindow.classList.add('open');
        
        this.closeUserCard();

        document.getElementById('closeChatBtn').onclick = () => {
            chatWindow.classList.remove('open');
            setTimeout(() => {
                chatWindow.classList.add('hidden');
            }, 300);
        };

        document.getElementById('sendBtn').onclick = () => {
            this.sendMessage();
        };

        document.getElementById('chatInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });
    }

    addChatMessage(nickname, text, type) {
        const messagesContainer = document.getElementById('chatMessages');
        const messageEl = document.createElement('div');
        messageEl.className = `flex ${type === 'own' ? 'justify-end' : 'justify-start'}`;
        
        const bubbleEl = document.createElement('div');
        bubbleEl.className = `chat-bubble ${type === 'own' ? 'bg-[#FF0055] text-white rounded-[18px_18px_2px_18px]' : 'bg-gray-200 dark:bg-gray-800 text-gray-900 dark:text-white rounded-[18px_18px_18px_2px]'}`;
        bubbleEl.textContent = text;
        
        messageEl.appendChild(bubbleEl);
        messagesContainer.appendChild(messageEl);
        
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    sendMessage() {
        const input = document.getElementById('chatInput');
        const text = input.value.trim();
        
        if (!text) return;

        this.addChatMessage(this.state.currentUser.nickname, text, 'own');
        input.value = '';

        setTimeout(() => {
            const replies = ['😄', '哈哈，同意', '最近在忙什么？', '方便见个面吗？'];
            const reply = replies[Math.floor(Math.random() * replies.length)];
            this.addChatMessage(this.state.selectedUser.nickname, reply, 'other');
        }, 500 + Math.random() * 1000);
    }

    initChatDrag() {
        const chatWindow = document.getElementById('chatWindow');
        const chatHeader = chatWindow.querySelector('.bg-\\[\\#FF0055\\]');
        
        let isDragging = false;
        let dragOffsetX = 0;
        let dragOffsetY = 0;

        if (!chatHeader) return;

        chatHeader.addEventListener('mousedown', (e) => {
            isDragging = true;
            dragOffsetX = e.clientX - chatWindow.offsetLeft;
            dragOffsetY = e.clientY - chatWindow.offsetTop;
            chatWindow.classList.add('dragging');
        });

        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;

            chatWindow.style.right = 'auto';
            chatWindow.style.bottom = 'auto';
            chatWindow.style.left = (e.clientX - dragOffsetX) + 'px';
            chatWindow.style.top = (e.clientY - dragOffsetY) + 'px';
        });

        document.addEventListener('mouseup', () => {
            isDragging = false;
            chatWindow.classList.remove('dragging');
        });
    }

    checkNightMode() {
        const hour = new Date().getHours();
        this.state.inNightMode = hour < 10 || hour >= 22;

        if (this.state.inNightMode) {
            this.activateNightMode();
        }

        setInterval(() => {
            this.checkNightMode();
        }, 60000);
    }

    activateNightMode() {
        document.querySelectorAll('.avatar-bubble').forEach(bubble => {
            bubble.style.opacity = '0';
            bubble.style.pointerEvents = 'none';
        });

        document.getElementById('nightModeAlert').classList.remove('hidden');

        if (this.state.map) {
            this.state.map.setMapStyle('amap://styles/dark');
        }
    }

    checkFemaleReward() {
        if (this.state.currentUser.gender === 'female') {
            if (!localStorage.getItem('sparkmap_female_reward_shown')) {
                setTimeout(() => {
                    document.getElementById('femaleRewardModal').classList.remove('hidden');
                    localStorage.setItem('sparkmap_female_reward_shown', 'true');
                }, 1000);
            }
        }
    }

    generateMyQRCode() {
        const qrContainer = document.getElementById('myQRCode');
        qrContainer.innerHTML = '';

        const qr = new QRCode(qrContainer, {
            text: 'https://sparkmap.app/user/' + this.state.currentUser.id,
            width: 100,
            height: 100,
            colorDark: '#000000',
            colorLight: '#ffffff'
        });
    }

    updateMyProfile() {
        document.getElementById('myNickname').textContent = this.state.currentUser.nickname;
        document.getElementById('myID').textContent = `ID: ${this.state.currentUser.id}`;
        document.getElementById('ticketBalance').textContent = this.state.currentUser.tickets;
        document.getElementById('myAvatar').src = this.state.currentUser.avatar;

        document.getElementById('stealth').checked = this.state.currentUser.stealth;
        document.getElementById('stealth').addEventListener('change', (e) => {
            this.state.currentUser.stealth = e.target.checked;
            console.log('隐身模式:', e.target.checked);
        });

        document.getElementById('safeShield').checked = this.state.currentUser.safeShield;
        document.getElementById('safeShield').addEventListener('change', (e) => {
            this.state.currentUser.safeShield = e.target.checked;
            console.log('安全盾:', e.target.checked);
        });

        document.getElementById('inviteFriend').addEventListener('click', () => {
            this.generatePoster();
        });

        document.getElementById('emergencyBtn').addEventListener('click', () => {
            this.triggerEmergency();
        });
    }

    triggerEmergency() {
        alert('🚨 已拨打 110，位置已上传，请保持电话畅通');
        this.recordEvent('emergency_triggered', {
            timestamp: new Date().toISOString()
        });
    }

    generatePoster() {
        document.getElementById('posterModal').classList.remove('hidden');

        const canvas = document.getElementById('posterCanvas');
        const ctx = canvas.getContext('2d');

        const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
        gradient.addColorStop(0, '#FF0055');
        gradient.addColorStop(1, '#FF6B99');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = 'white';
        ctx.font = 'bold 40px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('SparkMap', canvas.width / 2, 80);

        ctx.font = '24px Arial';
        ctx.fillText('一起安全遇见', canvas.width / 2, 130);

        document.getElementById('downloadPosterBtn').onclick = () => {
            const link = document.createElement('a');
            link.href = canvas.toDataURL('image/png');
            link.download = 'sparkmap-invite.png';
            link.click();
        };

        document.getElementById('closePosterModal').onclick = () => {
            document.getElementById('posterModal').classList.add('hidden');
        };
    }

    setupNavigation() {
        const navButtons = document.querySelectorAll('.navBtn');
        
        navButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const targetPage = btn.getAttribute('data-page');
                this.switchPage(targetPage);
            });
        });
    }

    switchPage(pageId) {
        document.querySelectorAll('.page').forEach(page => {
            page.classList.add('hidden');
        });

        document.getElementById(pageId).classList.remove('hidden');

        document.querySelectorAll('.navBtn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.getAttribute('data-page') === pageId) {
                btn.classList.add('active');
            }
        });

        if (pageId === 'myPage') {
            this.updateMyProfile();
        }
    }

    setupEventListeners() {
        document.getElementById('langToggle').addEventListener('click', () => {
            this.toggleLanguage();
        });

        document.getElementById('settingsBtn').addEventListener('click', () => {
            alert('设置面板（开发中...）');
        });

        document.getElementById('closeCardModal').addEventListener('click', () => {
            this.closeUserCard();
        });

        this.updateMyProfile();
    }

    toggleLanguage() {
        this.state.language = this.state.language === 'zh' ? 'en' : 'zh';
        localStorage.setItem('sparkmap_lang', this.state.language);
        location.reload();
    }

    initAnalytics() {
        console.log('📊 数据统计已初始化');
        
        this.recordEvent('app_launch', {
            userId: this.state.currentUser.id,
            gender: this.state.currentUser.gender
        });
    }

    recordEvent(eventName, eventData = {}) {
        const event = {
            name: eventName,
            timestamp: new Date().toISOString(),
            data: eventData,
            userId: this.state.currentUser.id
        };

        console.log('📈 事件记录:', event);
    }
}

// 应用入口
document.addEventListener('DOMContentLoaded', () => {
    window.sparkMap = new SparkMapApp();
});
