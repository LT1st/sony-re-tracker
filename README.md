# 索尼 Alpha 逆向进度追踪

静态 GitHub Pages 站点：按机身汇总 **A7R II / A7R III / A7R IIIA** 的公开逆向进度，以及 2026 年 11–12 月（UTC+8）GitHub 新闻。

- 仓库：<https://github.com/LT1st/sony-re-tracker>
- 页面：<https://lt1st.github.io/sony-re-tracker/>
- 数据：[`data/tracker.json`](data/tracker.json)

本仓库 **不是** `sony-2nd-camlab` 的子目录，也不拷贝任何 GPL 源码。这里只做链接、日期、能力边界和变砖提示。

## 进度条怎么读

每条能力只使用四种状态，没有「基本破解完成」这种说法：

| 状态 | 含义 |
| --- | --- |
| `available` | 公开仓库写明机身/固件，并有真机验证 |
| `simulated` | QEMU 等仿真，没进相机 |
| `unverified` | 有论文/蓝图或否定性结论，没有端到端好用交付 |
| `brick-risk` | 已有公开变砖事故。**不算功能** |

条的分母包含未验证项和变砖项。绿色占比低是故意的。

其他 Alpha 机身若没有独立真机证据，**不画进度条**。

## 好用短名单（种子）

**A7R II（ILCE-7RM2，FW 4.01）**

- [sony-lut-camera](https://github.com/EnglandLobster/sony-lut-camera) — 42MP 机内 3D LUT
- [A7R2-Film-Camera](https://github.com/Yonitska/A7R2-Film-Camera) — 专用移植
- [recipe-lab-sony-pmca v1.17.0](https://github.com/voxivoid/recipe-lab-sony-pmca) — 硬件 Picture Profile
- [film-drawer](https://github.com/almostdarkstudio/film-drawer) — 胶卷模式
- [a7r2-native-looks](https://github.com/Hank0503oUo/a7r2-native-looks) — 原生矩阵表
- [OM-Kamera](https://github.com/rony-x2/OM-Kamera) — 通用替代相机 App（有保留意见）

**A7R III / IIIA**

- [a7r3-ram-extension-menu](https://github.com/Kevin2651486613/a7r3-ram-extension-menu)
- [A7R3A-expanded-menu](https://github.com/1219864497a-tech/A7R3A-expanded-menu)
- [a7r3-toolkit](https://github.com/YN-error/a7r3-toolkit)

**安全（不是功能）**

- [sony-cxd90014-swd-recovery](https://github.com/PrintStructor/sony-cxd90014-swd-recovery)
- 红线：A7R II 的 PMCA 应用 **禁止 XML 启动图标**，否则 `ScalarALauncher` 会热启动循环（[PMCA-RE #760](https://github.com/ma1co/Sony-PMCA-RE/issues/760)）。

## 本地预览

```bash
python3 -m http.server 4173 --bind 127.0.0.1
# 打开 http://127.0.0.1:4173/
```

不需要 Node 构建。改进度或新闻时只编辑 `data/tracker.json`。

## 启用 GitHub Pages

仓库默认从 `main` 分支根目录发布。若网页还是 404，按下面做一次（仓库管理员）：

1. 打开 <https://github.com/LT1st/sony-re-tracker/settings/pages>
2. **Build and deployment → Source** 选 `Deploy from a branch`
3. Branch 选 `main`，文件夹选 `/ (root)`
4. Save。大约一两分钟后：<https://lt1st.github.io/sony-re-tracker/>

命令行等价（需要 `pages` 写权限）：

```bash
gh api -X POST repos/LT1st/sony-re-tracker/pages \
  -f build_type=legacy \
  -f 'source[branch]=main' \
  -f 'source[path]=/'
```

若 Source 改成 GitHub Actions，可用仓库内 [`.github/workflows/pages.yml`](.github/workflows/pages.yml)。两种方式不要混用。

自定义域名不是必须项。用户站点应是 `lt1st.github.io/sony-re-tracker/`，仓库 Settings 里的 Pages URL 以 GitHub 显示为准。

## 许可

本站自己的 HTML/CSS/JS 与 JSON 使用 MIT。被链接的上游项目各有许可证（大量 GPL-3.0）；引用它们不等于再许可。
