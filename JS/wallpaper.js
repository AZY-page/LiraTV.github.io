// 壁纸搜索功能
class WallpaperSearch {
    constructor() {
        this.apiUrl = 'https://api-v2.cenguigui.cn/api/wallpaper/api.php';
        this.deviceTypes = { 'pc': '电脑端', 'android': '手机端' };
        this.backgroundType = 'static'; // 默认静态背景
        this.init();
    }

    init() {
        this.bindEvents();
        this.updateDeviceTypeLabels();
    }

    bindEvents() {
        const searchForm = document.getElementById('wallpaper-search-form');
        const searchInput = document.getElementById('wallpaper-search-input');
        const deviceTypeSelect = document.getElementById('device-type-select');
        const searchButton = document.getElementById('wallpaper-search-button');
        const staticBgBtn = document.getElementById('static-bg-btn');
        const dynamicBgBtn = document.getElementById('dynamic-bg-btn');

        if (searchForm) {
            searchForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.searchWallpapers(searchInput.value, deviceTypeSelect.value);
            });
        }

        if (searchButton) {
            searchButton.addEventListener('click', (e) => {
                e.preventDefault();
                this.searchWallpapers(searchInput.value, deviceTypeSelect.value);
            });
        }

        if (searchInput) {
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.searchWallpapers(searchInput.value, deviceTypeSelect.value);
                }
            });
        }

        if (staticBgBtn) {
            staticBgBtn.addEventListener('click', () => {
                this.switchBackgroundType('static');
            });
        }

        if (dynamicBgBtn) {
            dynamicBgBtn.addEventListener('click', () => {
                this.switchBackgroundType('dynamic');
            });
        }

        this.updateBackgroundTypeUI();
    }

    updateDeviceTypeLabels() {
        const deviceTypeSelect = document.getElementById('device-type-select');
        if (deviceTypeSelect) {
            Array.from(deviceTypeSelect.options).forEach(option => {
                if (this.deviceTypes[option.value]) {
                    option.textContent = this.deviceTypes[option.value];
                }
            });
        }
    }

    switchBackgroundType(type) {
        this.backgroundType = type;
        this.updateBackgroundTypeUI();

        if (type === 'static') {
            this.refreshStaticBackground();
        } else {
            this.clearDynamicBackground();
        }

        const message = type === 'static' ? '已切换到静态背景' : '已切换到动态背景';
        this.showMessage(message, 'info');
    }

    updateBackgroundTypeUI() {
        const staticBgBtn = document.getElementById('static-bg-btn');
        const dynamicBgBtn = document.getElementById('dynamic-bg-btn');
        const wallpaperSearchContainer = document.getElementById('wallpaper-search-container');

        if (this.backgroundType === 'static') {
            if (staticBgBtn) {
                staticBgBtn.classList.remove('bg-gray-600', 'hover:bg-gray-500');
                staticBgBtn.classList.add('bg-primary', 'hover:bg-primary/90');
            }
            if (dynamicBgBtn) {
                dynamicBgBtn.classList.remove('bg-primary', 'hover:bg-primary/90');
                dynamicBgBtn.classList.add('bg-gray-600', 'hover:bg-gray-500');
            }
            if (wallpaperSearchContainer) {
                wallpaperSearchContainer.classList.add('hidden');
            }
        } else {
            if (dynamicBgBtn) {
                dynamicBgBtn.classList.remove('bg-gray-600', 'hover:bg-gray-500');
                dynamicBgBtn.classList.add('bg-primary', 'hover:bg-primary/90');
            }
            if (staticBgBtn) {
                staticBgBtn.classList.remove('bg-primary', 'hover:bg-primary/90');
                staticBgBtn.classList.add('bg-gray-600', 'hover:bg-gray-500');
            }
            if (wallpaperSearchContainer) {
                wallpaperSearchContainer.classList.remove('hidden');
            }
        }
    }

    refreshStaticBackground() {
        const backgroundContainer = document.getElementById('background-container');
        if (!backgroundContainer) return;

        backgroundContainer.innerHTML = '';
        backgroundContainer.style.backgroundImage = '';

        const timestamp = Date.now() + Math.floor(Math.random() * 100000);
        const bgImageBaseUrl = "https://t.alcy.cc/pc";
        const bgImageFallbackUrl = "https://acg.yaohud.cn/dm/adaptive.php";

        function tryImageSource(url) {
            const urlWithCacheBuster = `${url}?t=${timestamp}&r=${Math.random()}`;
            const img = new Image();
            img.onload = function() {
                backgroundContainer.style.backgroundImage = `url('${urlWithCacheBuster}')`;
                backgroundContainer.style.backgroundSize = 'cover';
                backgroundContainer.style.backgroundPosition = 'center';
                backgroundContainer.style.backgroundAttachment = 'fixed';
            };
            img.onerror = function() {
                if (url === bgImageBaseUrl && bgImageFallbackUrl) {
                    tryImageSource(bgImageFallbackUrl);
                } else {
                    backgroundContainer.style.backgroundImage = '';
                    backgroundContainer.style.backgroundColor = '#1c1c1e';
                }
            };
            img.src = urlWithCacheBuster;
        }

        tryImageSource(bgImageBaseUrl);
    }

    clearDynamicBackground() {
        const backgroundContainer = document.getElementById('background-container');
        if (!backgroundContainer) return;

        const video = backgroundContainer.querySelector('video');
        if (video) {
            video.remove();
        }
    }

    async searchWallpapers(keyword, deviceType) {
        if (!keyword.trim()) {
            this.showMessage('请输入壁纸名称', 'error');
            return;
        }

        const resultsContainer = document.getElementById('wallpaper-results');
        if (!resultsContainer) return;

        resultsContainer.innerHTML = '<div class="loading text-center py-8 text-white">搜索中...</div>';

        try {
            const url = `${this.apiUrl}?msg=${encodeURIComponent(keyword)}&type=${deviceType}&page=1&limit=30`;
            console.log('请求URL:', url);
            const response = await fetch(url);
            console.log('响应状态:', response.status);
            const data = await response.json();
            console.log('API返回数据:', data);

            this.displayResults(data, deviceType);
        } catch (error) {
            console.error('搜索失败:', error);
            resultsContainer.innerHTML = '<div class="error text-center py-8 text-danger">搜索失败，请稍后重试</div>';
        }
    }

    displayResults(data, deviceType) {
        const resultsContainer = document.getElementById('wallpaper-results');
        if (!resultsContainer) return;

        console.log('处理搜索结果:', data);
        console.log('设备类型:', deviceType);

        // 检查API返回结构，确保获取正确的数据路径
        const wallpaperData = data && data.data ? data.data : data;
        
        if (!wallpaperData || !Array.isArray(wallpaperData) || wallpaperData.length === 0) {
            console.log('未找到相关壁纸');
            resultsContainer.innerHTML = '<div class="text-center py-8 text-gray-400">未找到相关壁纸</div>';
            return;
        }

        const results = wallpaperData;
        console.log('找到的壁纸数量:', results.length);
        console.log('第一个壁纸:', results[0]);

        const html = `
            <div class="flex overflow-x-auto gap-4 pb-4 scrollbar-hide">
                ${results.map(item => this.createWallpaperItem(item)).join('')}
            </div>
        `;

        resultsContainer.innerHTML = html;

        // 添加鼠标滚轮事件监听，实现横向滚动控制
        const wallpaperGrid = resultsContainer.querySelector('.scrollbar-hide');
        if (wallpaperGrid) {
            wallpaperGrid.addEventListener('wheel', function(e) {
                e.preventDefault();
                // 下滑向右，上滑向左
                this.scrollLeft += e.deltaY;
            });
        }
    }

    createWallpaperItem(item) {
        // 从数据中提取视频URL和其他信息
        const videoUrl = item.video_url || '';
        const previewImageUrl = item.phone_img_url || '';
        const authorImageUrl = item.author_img || '';
        
        return `
            <div class="rounded-xl p-2 hover:shadow-lg transition-all cursor-pointer transform hover:-translate-y-1 animate-fadeIn min-w-[112px]">
                <div class="flex flex-col items-center text-center">
                    <div class="w-28 h-40 bg-gray-200/20 dark:bg-gray-700/30 rounded-lg overflow-hidden shadow-md mb-2">
                        ${videoUrl ? `
                            <video 
                                src="${videoUrl}" 
                                alt="${item.name || '壁纸'}" 
                                class="w-full h-full object-cover transition-transform hover:scale-105"
                                autoplay 
                                muted 
                                loop 
                                playsinline
                            ></video>
                        ` : previewImageUrl ? `
                            <img 
                                src="${previewImageUrl}" 
                                alt="${item.name || '壁纸'}" 
                                class="w-full h-full object-cover transition-transform hover:scale-105"
                            >
                        ` : `
                            <div class="w-full h-full flex flex-col items-center justify-center text-gray-400 bg-gradient-to-br from-gray-200/30 to-gray-300/30 dark:from-gray-700/30 dark:to-gray-800/30">
                                <i class="fa fa-video-camera text-2xl mb-2"></i>
                                <span class="text-xs">视频壁纸</span>
                            </div>
                        `}
                    </div>
                    ${item.name ? `<h4 class="font-medium text-text dark:text-white truncate w-full">${item.name}</h4>` : ''}
                    ${item.crame ? `<p class="text-xs text-gray-400">${item.crame}</p>` : ''}
                    ${videoUrl ? `
                        <button onclick="setWallpaperBackground('${videoUrl}')" class="mt-2 inline-block px-3 py-1 bg-primary text-white text-xs rounded-full hover:bg-opacity-90 transition-all">
                            <i class="fa fa-play-circle mr-1"></i>应用
                        </button>
                    ` : ''}
                </div>
            </div>
        `;
    }

    showMessage(message, type = 'info') {
        const resultsContainer = document.getElementById('wallpaper-results');
        if (!resultsContainer) return;

        const className = type === 'error' ? 'text-danger' : 'text-primary';
        resultsContainer.innerHTML = `<div class="text-center py-4 ${className}">${message}</div>`;

        setTimeout(() => {
            resultsContainer.innerHTML = '';
        }, 3000);
    }
}

// 全局函数：将视频设置为网页背景
function setWallpaperBackground(videoUrl) {
    if (!videoUrl) return;
    
    const wallpaperSearch = window.wallpaperSearchInstance;
    if (wallpaperSearch && wallpaperSearch.backgroundType !== 'dynamic') {
        wallpaperSearch.switchBackgroundType('dynamic');
    }
    
    // 获取背景容器元素
    const backgroundContainer = document.getElementById('background-container');
    if (!backgroundContainer) {
        console.error('Background container not found');
        return;
    }
    
    // 移除现有的背景内容（图片或视频）
    backgroundContainer.innerHTML = '';
    backgroundContainer.style.backgroundImage = '';
    
    // 创建新的背景视频元素
    const video = document.createElement('video');
    video.id = 'wallpaper-background-video';
    video.src = videoUrl;
    video.autoplay = true;
    video.muted = true;
    video.loop = true;
    video.playsinline = true;
    
    // 设置视频样式为背景
    video.style.width = '100%';
    video.style.height = '100%';
    video.style.objectFit = 'cover';
    video.style.position = 'absolute';
    video.style.top = '0';
    video.style.left = '0';
    video.style.filter = 'brightness(0.6)'; // 降低亮度，确保文字可读
    
    // 添加到背景容器
    backgroundContainer.appendChild(video);
    
    // 显示提示信息
    const message = document.createElement('div');
    message.textContent = '壁纸已应用为网页背景';
    message.style.position = 'fixed';
    message.style.top = '20px';
    message.style.right = '20px';
    message.style.padding = '10px 20px';
    message.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
    message.style.color = 'white';
    message.style.borderRadius = '5px';
    message.style.zIndex = '1000';
    message.style.animation = 'fadeIn 0.5s ease-in-out';
    document.body.appendChild(message);
    
    // 3秒后移除提示信息
    setTimeout(() => {
        message.style.animation = 'fadeOut 0.5s ease-in-out';
        setTimeout(() => message.remove(), 500);
    }, 3000);
}

// 初始化功能
document.addEventListener('DOMContentLoaded', function() {
    const wallpaperSearch = new WallpaperSearch();
    window.wallpaperSearchInstance = wallpaperSearch;
});
