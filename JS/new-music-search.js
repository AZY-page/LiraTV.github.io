class NewMusicSearch {
    constructor() {
        this.apiUrl = 'https://api.nki.pw/API/music_open_api.php';
        this.corsProxies = [
            'https://api.codetabs.com/v1/proxy/?quest='
        ];
        this.currentProxyIndex = 0;
        this.apiKey = '97c0e3b7aab4c930a598d57bf201a7f2c8af8eb640d2d90446618b666e049be2';
        this.currentAudio = null;
        this.currentSong = null;
    }

    /**
     * 获取当前使用的代理
     * @returns {string} 当前代理URL
     */
    getCurrentProxy() {
        return this.corsProxies[this.currentProxyIndex];
    }

    /**
     * 切换到下一个代理
     */
    switchToNextProxy() {
        this.currentProxyIndex = (this.currentProxyIndex + 1) % this.corsProxies.length;
        console.log('切换到下一个代理:', this.getCurrentProxy());
    }

    /**
     * 搜索歌曲
     * @param {string} keyword - 搜索关键词
     * @param {number} limit - 搜索结果数量
     * @returns {Promise<Array>} 搜索结果数组
     */
    async search(keyword, limit = 20) {
        try {
            const url = new URL(this.apiUrl);
            const params = {
                'msg': keyword,
                'json': '1',
                'apikey': this.apiKey,
                'line': limit.toString()
            };
            Object.keys(params).forEach(key => url.searchParams.append(key, params[key]));

            console.log('原始API URL:', url.toString());

            // 尝试所有代理
            for (let i = 0; i < this.corsProxies.length; i++) {
                try {
                    const currentProxy = this.getCurrentProxy();
                    // 构造代理URL，确保格式正确
                    const encodedUrl = encodeURIComponent(url.toString());
                    const proxyUrl = currentProxy + encodedUrl;
                    console.log('NewMusicSearch搜索API请求:', proxyUrl);
                    
                    // 使用更简单的请求配置
                    const response = await fetch(proxyUrl, {
                        method: 'GET',
                        timeout: 15000 // 增加超时时间
                    });

                    console.log('API响应状态:', response.status);
                    console.log('API响应状态文本:', response.statusText);

                    // 即使状态码是400，也尝试解析响应
                    const data = await response.text();
                    console.log('API响应原始数据:', data);

                    // 尝试解析JSON，无论响应状态如何
                    try {
                        const songs = JSON.parse(data);
                        console.log('NewMusicSearch搜索API响应:', songs);
                        
                        // 先获取每个歌曲的详细信息
                        const detailedResults = await this.getDetailedResults(songs);
                        console.log('NewMusicSearch获取详细信息后的搜索结果:', detailedResults);
                        
                        return detailedResults;
                    } catch (parseError) {
                        console.error('解析JSON失败:', parseError);
                        // 如果解析失败，继续尝试下一个代理
                        throw new Error('解析响应数据失败');
                    }
                } catch (proxyError) {
                    console.error(`使用代理 ${this.getCurrentProxy()} 请求失败:`, proxyError);
                    console.error(`错误详情:`, proxyError.message);
                    // 切换到下一个代理
                    this.switchToNextProxy();
                    // 如果是最后一个代理，抛出错误
                    if (i === this.corsProxies.length - 1) {
                        throw new Error('所有代理都请求失败');
                    }
                }
            }
        } catch (error) {
            console.error('NewMusicSearch搜索歌曲失败:', error);
            console.error('错误详情:', error.message);
            throw error;
        }
    }

    /**
     * 获取歌曲详细信息
     * @param {string} mid - 歌曲mid
     * @returns {Promise<Object>} 歌曲详细信息
     */
    async getSongDetail(mid) {
        try {
            const url = new URL(this.apiUrl);
            const params = {
                'mid': mid,
                'json': '1',
                'apikey': this.apiKey,
                'line': '1'
            };
            Object.keys(params).forEach(key => url.searchParams.append(key, params[key]));

            console.log('原始API URL:', url.toString());

            // 尝试所有代理
            for (let i = 0; i < this.corsProxies.length; i++) {
                try {
                    const currentProxy = this.getCurrentProxy();
                    // 构造代理URL，确保格式正确
                    const encodedUrl = encodeURIComponent(url.toString());
                    const proxyUrl = currentProxy + encodedUrl;
                    console.log('NewMusicSearch获取歌曲详细信息API请求:', proxyUrl);
                    
                    // 使用更简单的请求配置
                    const response = await fetch(proxyUrl, {
                        method: 'GET',
                        timeout: 15000 // 增加超时时间
                    });

                    console.log('API响应状态:', response.status);
                    console.log('API响应状态文本:', response.statusText);

                    // 即使状态码是400，也尝试解析响应
                    const data = await response.text();
                    console.log('API响应原始数据:', data);

                    // 尝试解析JSON，无论响应状态如何
                    try {
                        const songDetails = JSON.parse(data);
                        console.log('NewMusicSearch获取歌曲详细信息API响应:', songDetails);
                        
                        return songDetails;
                    } catch (parseError) {
                        console.error('解析JSON失败:', parseError);
                        // 如果解析失败，继续尝试下一个代理
                        throw new Error('解析响应数据失败');
                    }
                } catch (proxyError) {
                    console.error(`使用代理 ${this.getCurrentProxy()} 请求失败:`, proxyError);
                    console.error(`错误详情:`, proxyError.message);
                    // 切换到下一个代理
                    this.switchToNextProxy();
                    // 如果是最后一个代理，抛出错误
                    if (i === this.corsProxies.length - 1) {
                        throw new Error('所有代理都请求失败');
                    }
                }
            }
        } catch (error) {
            console.error('NewMusicSearch获取歌曲详细信息失败:', error);
            console.error('错误详情:', error.message);
            throw error;
        }
    }

    /**
     * 解析搜索结果
     * @param {Array} data - API返回的数据
     * @returns {Array} 解析后的歌曲列表
     */
    parseSearchResults(data) {
        if (!Array.isArray(data)) {
            return [];
        }

        return data.map(song => ({
            mid: song.song_mid,
            rid: song.song_mid, // 兼容原有接口
            name: song.song_title,
            singer: song.singer_name,
            album: song.album_name || '',
            duration: song.duration || '',
            cover: song.album_pic || '',
            pay: song.pay,
            url: '' // 歌曲链接需要通过getSongDetail获取
        }));
    }

    /**
     * 播放歌曲
     * @param {Object} songDetails - 歌曲详细信息
     * @returns {HTMLAudioElement} 音频元素
     */
    playSong(songDetails) {
        if (!songDetails || !songDetails.song_play_url_fq) {
            console.error('歌曲播放地址为空');
            return null;
        }

        // 停止当前正在播放的音频
        if (this.currentAudio) {
            this.currentAudio.pause();
            this.currentAudio = null;
        }

        // 创建音频元素并播放
        const audio = new Audio(songDetails.song_play_url_fq);
        audio.play().catch(error => {
            console.error('播放歌曲失败:', error);
        });

        // 保存当前音频对象和歌曲信息
        this.currentAudio = audio;
        // 确保当前歌曲信息包含正确的封面图片字段
        this.currentSong = {
            ...songDetails,
            cover: songDetails.cover || songDetails.album_pic || ''
        };

        return audio;
    }

    /**
     * 停止播放
     */
    stopPlay() {
        if (this.currentAudio) {
            this.currentAudio.pause();
            this.currentAudio.currentTime = 0;
            this.currentAudio = null;
        }
    }

    /**
     * 暂停播放
     */
    pausePlay() {
        if (this.currentAudio) {
            this.currentAudio.pause();
        }
    }

    /**
     * 恢复播放
     */
    resumePlay() {
        if (this.currentAudio && this.currentAudio.paused) {
            this.currentAudio.play().catch(error => {
                console.error('播放歌曲失败:', error);
            });
        }
    }

    /**
     * 获取当前播放状态
     * @returns {boolean} 是否正在播放
     */
    isPlaying() {
        return this.currentAudio && !this.currentAudio.paused;
    }

    /**
     * 获取当前歌曲信息
     * @returns {Object} 当前歌曲信息
     */
    getCurrentSong() {
        return this.currentSong;
    }

    /**
     * 获取详细的搜索结果
     * @param {Array} songs - 搜索结果歌曲列表
     * @returns {Promise<Array>} 包含详细信息的歌曲列表
     */
    async getDetailedResults(songs) {
        if (!Array.isArray(songs)) {
            return [];
        }

        // 并行获取所有歌曲的详细信息
        const detailPromises = songs.map(async (song) => {
            try {
                // 先解析基本信息（收藏时只保存这些基本信息）
                const basicInfo = {
                    mid: song.song_mid,
                    rid: song.song_mid, // 兼容原有接口
                    name: song.song_title,
                    singer: song.singer_name,
                    album: song.album_name || '',
                    duration: song.duration || '',
                    pay: song.pay,
                    url: '', // 歌曲链接将在播放时通过mid获取
                    lyric: '' // 歌词将在播放时通过mid获取
                };

                // 尝试获取详细信息以获取图片
                try {
                    const songDetail = await this.getSongDetail(song.song_mid);
                    console.log('获取歌曲详细信息成功:', song.song_title, songDetail);

                    // 从详细信息中提取图片（图片可以直接保存）
                    basicInfo.cover = songDetail.album_pic || song.song_pic || '';
                } catch (error) {
                    console.error('获取歌曲详细信息失败:', song.song_title, error);
                    // 如果获取详细信息失败，使用基本信息中的图片
                    basicInfo.cover = song.song_pic || '';
                }

                return basicInfo;
            } catch (error) {
                console.error('处理歌曲失败:', error);
                // 返回null表示处理失败
                return null;
            }
        });

        // 等待所有Promise完成
        const results = await Promise.all(detailPromises);

        // 过滤掉处理失败的歌曲（null值）
        return results.filter(result => result !== null);
    }
}

// 导出音乐搜索实例
const newMusicSearch = new NewMusicSearch();
window.newMusicSearch = newMusicSearch;