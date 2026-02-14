// 控制台增强脚本 - 显示自定义logo，显示所有日志

// 保存原始console方法
const originalLog = console.log;
const originalError = console.error;
const originalWarn = console.warn;
const originalInfo = console.info;
const originalDebug = console.debug;

// 自定义Lira TV logo
const customLogo = `
%s
  ██╗     ███████╗██╗  ██╗ █████╗ ██╗     ███████╗
  ██║     ██╔════╝██║  ██║██╔══██╗██║     ██╔════╝
  ██║     █████╗  ███████║███████║██║     █████╗  
  ██║     ██╔══╝  ██╔══██║██╔══██║██║     ██╔══╝  
  ███████╗███████╗██║  ██║██║  ██║███████╗███████╗
  ╚══════╝╚══════╝╚═╝  ╚═╝╚═╝  ╚═╝╚══════╝╚══════╝
                                                                 
`;

// 初始化标志，用于跟踪logo是否已显示
let logoShown = false;

// 重写console方法
console.log = function(...args) {
    if (!logoShown) {
        // 只显示logo一次
        originalLog.apply(console, args);
        logoShown = true;
    } else {
        // 显示所有log
        originalLog.apply(console, args);
    }
};

console.error = function(...args) {
    // 显示所有error日志
    originalError.apply(console, args);
};

console.warn = function(...args) {
    // 显示所有warn日志
    originalWarn.apply(console, args);
};

console.info = function(...args) {
    // 显示所有info日志
    originalInfo.apply(console, args);
};

console.debug = function(...args) {
    // 显示所有debug日志
    originalDebug.apply(console, args);
};

// 重写console.clear方法，防止logo被清除
const originalClear = console.clear;
console.clear = function() {
    // 不执行clear操作，保留logo
};

// 在控制台输出自定义Lira TV logo
console.log(customLogo, '%cLira TV 开发团队版权', 'color: #007aff; font-weight: bold;');

// 确保logo始终显示
setTimeout(() => {
    if (!logoShown) {
        originalLog(customLogo, '%c由 Lira TV 开发团队开发', 'color: #007aff; font-weight: bold;');
        logoShown = true;
    }
}, 100);
