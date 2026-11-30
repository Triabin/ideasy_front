# 灵光

灵验、显灵、灵光一现……随便咋理解吧，无所谓了！

总之，这是一个想到什么写什么的随缘纯前端项目，不涉及任何后端，所有工具的处理逻辑都在网页上完成，写这些简单功能主要是避免为一个简单的小功能去安装软件到电脑上。

## 效果预览

[首页](https://ideasy.triabin.cn/home)

![首页](doc-images/ideasy-index.png)

## 想在自己本地运行这个项目

自己直接拉取项目然后运行即可，这就是一个普通的vite项目，技术框架：`vite8 + typescript + vue3 + tailwindcss + daisyUI`。

```shell
git clone https://github.com/Triabin/ideasy_front.git
# git clone git@github.com:Triabin/ideasy_front.git
cd ideasy_front
pnpm i
pnpm dev
```

> 不想自己运行可以先试试这个：[https://ideasy.triabin.cn](https://ideasy.triabin.cn/)，如果不卡就直接用它就行了。
> 

## Docker 部署

多阶段构建：node 编译静态文件 + nginx 托管。百度统计和微软 Clarity 的 ID 支持**运行时**通过环境变量传入（容器启动时生成 `env.js` 注入），无需重新构建镜像，不传则不开启对应统计。

| 环境变量 | 说明 | 默认值 |
| --- | --- | --- |
| `PORT` | nginx 监听端口 | `3000` |
| `BAIDU_TONGJI_ID` | 百度统计站点ID，传入则开启百度统计 | 空（不开启） |
| `CLARITY_PROJECT_ID` | 微软 Clarity 项目ID，传入则开启 Clarity 页面热力统计 | 空（不开启） |

推送 `v*` 标签后，GitHub Actions 会自动构建并发布镜像到 Docker Hub（`triabin/ideasy`）。

```shell
docker run -d \
  --name ideasy \
  --restart unless-stopped \
  -p {宿主机端口}:3000 \
  -e PORT=3000 \
  -e BAIDU_TONGJI_ID=你的百度统计站点ID \
  -e CLARITY_PROJECT_ID=你的Clarity项目ID \
  triabin/ideasy:latest
```

docker-compose部署配置：

```yaml
services:
  ideasy:
    container_name: ideasy
    image: triabin/ideasy:latest
    ports:
      # 宿主机 {宿主机端口} -> 容器 3000（镜像默认端口）
      - "{宿主机端口}:3000"
    environment:
      # 容器内 nginx 监听端口，需与上面映射的容器侧端口保持一致，默认 3000
      - PORT=3000
      # 统计ID，留空则不开启对应统计，无需重新构建镜像
      - BAIDU_TONGJI_ID=你的百度统计站点ID
      - CLARITY_PROJECT_ID=你的Clarity项目ID
    restart: unless-stopped
```

镜像标签说明：`latest` 为最近一次 tag 构建，`v1.0.0` 形式的标签对应具体版本，短 Commit SHA 标签可精确追溯某次构建。
