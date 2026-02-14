import http.server
import socketserver
import webbrowser
import os

# 定义服务器端口
PORT = 8085

# 获取当前目录
current_dir = os.path.dirname(os.path.abspath(__file__))

# 更改工作目录到当前目录
os.chdir(current_dir)

# 创建请求处理器
Handler = http.server.SimpleHTTPRequestHandler

# 配置服务器
with socketserver.TCPServer(("", PORT), Handler) as httpd:
    print(f"服务器运行在 http://localhost:{PORT}")
    print(f"当前目录: {current_dir}")
    print("按 Ctrl+C 停止服务器")
    
    # 尝试在浏览器中打开网站
    try:
        webbrowser.open(f"http://localhost:{PORT}")
        print("已在浏览器中打开网站")
    except Exception as e:
        print(f"无法自动打开浏览器: {e}")
    
    # 启动服务器
    httpd.serve_forever()