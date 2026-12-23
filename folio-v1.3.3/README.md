# Folio 1.3.3

在左侧读英文 PDF，在右侧逐段核对中文译文。对照论文里的图表和公式时，可以同步滚动两边的页面，再把想法写在对应的段落旁。

演示使用随软件附带的示例 PDF 第一页，以及本机的 qwen4-35b-a3b 服务。Qwen4 权重需要另行部署。当前公开的 Ubuntu 包仅适用于 amd64。

[操作实录与安装步骤](https://simi-ck.github.io/project.html?id=folio)

## 安装包

- Ubuntu amd64 · 22.04 或更新版本 · folio-zh_1.3.3_amd64.deb
- macOS Apple 芯片 · 14 或更新版本 · Folio-1.3.3-macOS-arm64.dmg

## 如何下载

在[详情页](https://simi-ck.github.io/project.html?id=folio#download)选择对应平台，网页会依次读取分卷，校验通过后保存为原始安装包。

也可以在此目录下载同一个安装包的 001、002、003 三个分卷和 SHA256SUMS，放入空文件夹。在该文件夹中按平台选择一组命令。

### Ubuntu

```sh
cat folio-zh_1.3.3_amd64.deb.001 folio-zh_1.3.3_amd64.deb.002 folio-zh_1.3.3_amd64.deb.003 > folio-zh_1.3.3_amd64.deb
grep -F "  folio-zh_1.3.3_amd64.deb" SHA256SUMS | sha256sum -c -
```

### macOS

```sh
cat Folio-1.3.3-macOS-arm64.dmg.001 Folio-1.3.3-macOS-arm64.dmg.002 Folio-1.3.3-macOS-arm64.dmg.003 > Folio-1.3.3-macOS-arm64.dmg
grep -F "  Folio-1.3.3-macOS-arm64.dmg" SHA256SUMS | shasum -a 256 -c -
```

核对结果为 OK 后再安装。PARTS.sha256 列出了每个分卷的校验值。
