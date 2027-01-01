# 拼音小课堂

面向儿童的拼音学习应用：认一认、拼一拼、声调和闯关练习。

## 开发

在仓库根目录执行：

```sh
npm run dev:pinyin
npm run build:pinyin
```

## 开发者开关：解锁全部关卡

内部开关，不显示在界面上。在浏览器控制台执行：

```js
__pinyinUnlockAll();
```

- 立即生效，无需刷新
- `__pinyinUnlockAll(false)` 关闭
- 状态持久化在 `localStorage` 的 `pinyin.settings.v2`（`unlockAll`）

## 验证

埋点、指标口径与儿童可用性测试方法见 [VALIDATION.md](./VALIDATION.md)。

## 第三方资源

- 音频来源说明见 [scripts/pinyin-fallbacks/NOTICE.txt](./scripts/pinyin-fallbacks/NOTICE.txt)。
- 「写一写」描红使用 Andika 字体（SIL Open Font License 1.1）的子集，重命名为 `Pinyin Trace`；许可文本见 [src/assets/Andika-OFL.txt](./src/assets/Andika-OFL.txt)。
