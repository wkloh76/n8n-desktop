# 使用官方 Wine 镜像作为基础
FROM electronuserland/builder:wine

# 设置工作目录
WORKDIR /workspace

# 安装 mingw-w64 (Windows 交叉编译工具链)
RUN apt-get update && apt-get install -y  g++-mingw-w64-x86-64

RUN npm install -g pnpm

# 复制项目文件
COPY . /workspace

# 设置环境变量
ENV TARGET_PLATFORM=win32

# 默认命令
CMD ["bash"]