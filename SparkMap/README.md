# SparkMap - 安全遇见 🗺️💕

完整的 Vanilla JS + Tailwind CSS + 高德地图 API 2.0 实时地图社交应用。

## 📁 文件位置

所有文件已保存到：**C:\SparkMap**

```
C:\SparkMap\
├── index.html      ✅ 主页面
├── style.css       ✅ 样式文件
├── app.js          ✅ 应用逻辑
├── i18n.json       ✅ 多语言文案
└── README.md       ✅ 本说明文档
```

## 🚀 快速运行

### 方式 1：VS Code Live Server（推荐）
1. 在 VS Code 中打开 `C:\SparkMap` 文件夹
2. 右键点击 `index.html` → **Open with Live Server**
3. 浏览器自动打开应用

### 方式 2：Python
```powershell
cd C:\SparkMap
python -m http.server 8000
# 访问 http://localhost:8000
```

### 方式 3：Node.js
```powershell
cd C:\SparkMap
npx http-server -p 8000
# 访问 http://localhost:8000
```

## ✨ 已实现功能

✅ 位置权限申请弹窗
✅ 高德地图初始化（缩放 16 级）
✅ 48px 圆角头像气泡展示
✅ 女性安全盾（200-300m 随机偏移）
✅ 头像点击弹出用户卡片
✅ Say Hi 破冰券系统
✅ 支付宝/微信二维码支付
✅ WebSocket 聊天浮窗（可拖拽）
✅ 底部三导航栏
✅ 消息页面与我的页面
✅ 隐身模式与安全盾开关
✅ 深夜模式自动切换
✅ 女性激励弹窗
✅ 线下打卡功能
✅ 分享海报生成
✅ 多语言支持（中/英）
✅ 数据埋点统计

## 🔑 API Key 配置

高德地图 Key 已配置为：`0608392786ffb31c53339f731739345c`

如需修改，编辑 `index.html` 第 11 行：
```html
<script src="https://webapi.amap.com/maps?v=2.0&key=0608392786ffb31c53339f731739345c"></script>
```

## 📱 应用演示

打开后会看到：
- 📍 位置权限申请
- 🗺️ 北京五道口地图（中心锁定用户）
- 👤 23 个在线用户头像气泡
- 💬 点击头像打开用户卡片
- 🎫 破冰券购买与聊天
- 🌙 深夜自动隐藏（22:00-10:00）
- 📱 底部导航（地图、消息、我的）

## 📄 文件说明

| 文件 | 大小 | 功能 |
|------|------|------|
| index.html | ~20 KB | HTML 结构，所有 UI 组件 |
| style.css | ~8 KB | Tailwind 定制样式 |
| app.js | ~25 KB | 核心应用逻辑（1000+ 行） |
| i18n.json | <1 KB | 中英双语文案 |

## 🎨 主要特性

- 💖 主色 #FF0055（激情红）
- 🛡️ 女性头像金色边框
- ❤️ 心跳脉冲加载动画
- 🎯 所有按钮 12px 圆角 + 阴影悬停
- 🌙 深色模式自动切换
- 📡 Mock WebSocket 聊天
- 🎫 破冰券机制降低骚扰

## 🆘 常见问题

**Q: 地图为什么不显示？**
- A: 检查网络连接，确保 API Key 有效

**Q: 位置为什么显示失败？**
- A: 检查浏览器位置权限设置

**Q: 聊天消息为什么没有？**
- A: 点击头像后先 Say Hi，消耗破冰券打开聊天窗口

## 📊 下一步开发

- [ ] 真实 WebSocket 后端
- [ ] 真实支付接入
- [ ] 用户认证系统
- [ ] 数据库存储
- [ ] 移动端优化
- [ ] PWA 离线支持

## 📜 许可证

MIT License

---

**祝你使用愉快！** 🚀
