// 影视搜索与本地下载功能
class MovieSearchDownload {
    constructor() {
        this.apiUrl = 'https://wzapi.com/api/jhsj';
        this.cloudTypes = {
            'baidu': '百度网盘',
            'aliyun': '阿里云盘',
            'quark': '夸克网盘',
            'tianyi': '天翼云盘',
            'uc': 'UC网盘',
            'mobile': '移动云盘',
            '115': '115网盘',
            'pikpak': 'PikPak',
            'xunlei': '迅雷网盘',
            '123': '123网盘',
            'magnet': '磁力链接',
            'ed2k': '电驴链接'
        };
        this.init();
    }

    init() {
        this.bindEvents();
        this.updateCloudTypeLabels();
    }

    bindEvents() {
        const searchButton = document.getElementById('movie-download-button');
        const searchInput = document.getElementById('movie-download-input');
        const cloudTypeSelect = document.getElementById('cloud-type-select');

        if (searchButton) {
            searchButton.addEventListener('click', () => {
                this.searchMovies(searchInput.value, cloudTypeSelect.value);
            });
        }

        if (searchInput) {
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.searchMovies(searchInput.value, cloudTypeSelect.value);
                }
            });
        }
    }

    updateCloudTypeLabels() {
        const cloudTypeSelect = document.getElementById('cloud-type-select');
        if (cloudTypeSelect) {
            Array.from(cloudTypeSelect.options).forEach(option => {
                if (this.cloudTypes[option.value]) {
                    option.textContent = this.cloudTypes[option.value];
                }
            });
        }
    }

    async searchMovies(keyword, cloudType) {
        if (!keyword.trim()) {
            this.showMessage('请输入影视名称', 'error');
            return;
        }

        const resultsContainer = document.getElementById('movie-download-results');
        if (!resultsContainer) return;

        resultsContainer.innerHTML = '<div class="loading text-center py-8 text-white">搜索中...</div>';

        try {
            const url = `${this.apiUrl}?cloud_types=${cloudType}&kw=${encodeURIComponent(keyword)}`;
            console.log('请求URL:', url);
            const response = await fetch(url);
            console.log('响应状态:', response.status);
            const data = await response.json();
            console.log('API返回数据:', data);

            this.displayResults(data, cloudType);
        } catch (error) {
            console.error('搜索失败:', error);
            resultsContainer.innerHTML = '<div class="error text-center py-8 text-danger">搜索失败，请稍后重试</div>';
        }
    }

    displayResults(data, cloudType) {
        const resultsContainer = document.getElementById('movie-download-results');
        if (!resultsContainer) return;

        console.log('处理搜索结果:', data);
        console.log('云盘类型:', cloudType);
        console.log('是否有data.data:', !!data.data);
        console.log('是否有data.data.merged_by_type:', data.data ? !!data.data.merged_by_type : false);
        console.log('是否有data.data.merged_by_type[cloudType]:', data.data && data.data.merged_by_type ? !!data.data.merged_by_type[cloudType] : false);

        if (!data || !data.data || !data.data.merged_by_type || !data.data.merged_by_type[cloudType] || data.data.merged_by_type[cloudType].length === 0) {
            console.log('未找到相关资源');
            resultsContainer.innerHTML = '<div class="text-center py-8 text-gray-400">未找到相关资源</div>';
            return;
        }

        const results = data.data.merged_by_type[cloudType];
        console.log('找到的资源数量:', results.length);
        console.log('第一个资源:', results[0]);

        const html = `
            <div class="movie-grid">
                ${results.map(item => this.createResultItem(item)).join('')}
            </div>
        `;

        resultsContainer.innerHTML = html;
        
        // 添加鼠标滚轮事件监听，实现横向滚动控制
        const movieGrid = resultsContainer.querySelector('.movie-grid');
        if (movieGrid) {
            movieGrid.addEventListener('wheel', function(e) {
                e.preventDefault();
                // 下滑向右，上滑向左
                this.scrollLeft += e.deltaY;
            });
        }
    }

    createResultItem(item) {
        const imageUrl = item.images && item.images.length > 0 ? item.images[0] : '';
        return `
            <div class="rounded-xl p-2 hover:shadow-lg transition-all cursor-pointer transform hover:-translate-y-1 animate-fadeIn min-w-[112px]">
                <div class="flex flex-col items-center text-center">
                    <div class="w-28 h-40 bg-gray-200/20 dark:bg-gray-700/30 rounded-lg overflow-hidden shadow-md mb-2">
                        ${imageUrl ? `<img src="${imageUrl}" alt="${item.note || '缩略图'}" class="w-full h-full object-cover transition-transform hover:scale-105">` : '<div class="w-full h-full flex items-center justify-center text-gray-400 bg-gradient-to-br from-gray-200/30 to-gray-300/30 dark:from-gray-700/30 dark:to-gray-800/30">无海报</div>'}
                    </div>
                    <h4 class="font-medium text-text dark:text-white truncate w-full">${item.note || '未知名称'}</h4>
                    ${item.password ? `<div class="mt-1 inline-block bg-primary text-white text-xs px-2 py-0.5 rounded-full">密码: ${item.password}</div>` : ''}
                    ${item.url ? `
                        <a href="${item.url}" target="_blank" class="mt-2 inline-block px-3 py-1 bg-primary text-white text-xs rounded-full hover:bg-opacity-90 transition-all">
                            <i class="fa fa-download mr-1"></i>下载
                        </a>
                    ` : ''}
                </div>
            </div>
        `;
    }

    showMessage(message, type = 'info') {
        const resultsContainer = document.getElementById('movie-download-results');
        if (!resultsContainer) return;

        const className = type === 'error' ? 'text-danger' : 'text-primary';
        resultsContainer.innerHTML = `<div class="text-center py-4 ${className}">${message}</div>`;

        setTimeout(() => {
            resultsContainer.innerHTML = '';
        }, 3000);
    }
}

// 初始化功能
document.addEventListener('DOMContentLoaded', function() {
    new MovieSearchDownload();
});
