// 构建缓存清理脚本：删除各构建期预取 / 预渲染产生的本地产物缓存
//
// 覆盖的缓存：
//   1. 链接卡片 —— plugins/link-cards 的预取结果（默认目标）：
//      - .cache/link-cards.json  远程元数据（GitHub 仓库 / B 站视频）缓存
//      - public/link-cards/      构建期下载的卡片图片（按来源 URL 哈希命名）
//   2. Markdown 渲染 —— 按内容摘要缓存的渲染结果：
//      - .astro/data-store.json              （dev）
//      - node_modules/.astro/data-store.json （build）
//      更改任何影响 Markdown 渲染的东西（如 plugins/ 下的构建期插件）后
//      必须清掉它，否则未变更的 .md 会继续使用旧 HTML。

import { existsSync } from 'node:fs';
import { readdir, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));

/** 项目根目录（脚本位于 scripts/ 下）。 */
const ROOT = path.resolve(SCRIPT_DIR, '..');

/** 格式化字节数为可读文本。 */
function fmtSize(bytes) {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
	return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/** 递归统计目录内文件数与总大小。 */
async function measure(dir) {
	let count = 0;
	let bytes = 0;
	const walk = async (d) => {
		for (const entry of await readdir(d, { withFileTypes: true })) {
			const p = path.join(d, entry.name);
			if (entry.isDirectory()) await walk(p);
			else {
				count += 1;
				bytes += (await stat(p)).size;
			}
		}
	};
	await walk(dir);
	return { count, bytes };
}

/** 删除单个文件（相对 ROOT），返回其大小；不存在返回 null。 */
async function removeFile(rel) {
	const file = path.join(ROOT, rel);
	if (!existsSync(file)) return null;
	const size = (await stat(file)).size;
	await rm(file, { force: true });
	return size;
}

/** 删除整个目录（相对 ROOT），返回统计信息；不存在返回 null。 */
async function removeDir(rel) {
	const dir = path.join(ROOT, rel);
	if (!existsSync(dir)) return null;
	const info = await measure(dir);
	await rm(dir, { recursive: true, force: true });
	return info;
}

/** 各缓存目标：clean() 内逐项输出删除结果。 */
const TARGETS = {
	'link-cards': {
		label: '链接卡片缓存',
		async clean() {
			const json = await removeFile('.cache/link-cards.json');
			const images = await removeDir('public/link-cards');
			if (json != null) console.log(`  已删除 .cache/link-cards.json（${fmtSize(json)}）`);
			if (images) console.log(`  已删除 public/link-cards/（${images.count} 张图片，${fmtSize(images.bytes)}）`);
			if (json == null && !images) console.log('  没有可清理的缓存');
		},
	},
	markdown: {
		label: 'Markdown 渲染缓存',
		async clean() {
			let hit = false;
			for (const rel of ['.astro/data-store.json', 'node_modules/.astro/data-store.json']) {
				const size = await removeFile(rel);
				if (size != null) {
					hit = true;
					console.log(`  已删除 ${rel}（${fmtSize(size)}）`);
				}
			}
			if (!hit) console.log('  没有可清理的缓存');
		},
	},
};

function printHelp() {
	console.log(`用法：node scripts/clean-cache.mjs [选项]

清理构建期缓存（均为 gitignore 的产物，删除后下次 dev / build 自动重建）：
  链接卡片   .cache/link-cards.json、public/link-cards/
  Markdown   .astro/data-store.json、node_modules/.astro/data-store.json

选项：
  （无参数）        仅清理链接卡片缓存（默认）
  -l, --link-cards  仅清理链接卡片缓存
  -m, --markdown    仅清理 Markdown 渲染缓存
  -a, --all         清理全部
  -h, --help        显示本帮助`);
}

const argv = process.argv.slice(2);
const wants = (short, long) => argv.some((a) => a === short || a === long);

const KNOWN = new Set(['-a', '--all', '-l', '--link-cards', '-m', '--markdown', '-h', '--help']);
const unknown = argv.filter((a) => !KNOWN.has(a));
if (unknown.length > 0) {
	console.error(`未知参数：${unknown.join(' ')}（--help 查看用法）`);
	process.exit(1);
}
if (wants('-h', '--help')) {
	printHelp();
	process.exit(0);
}

// --all 全选；否则取显式指定的目标，一个都没给则默认清理链接卡片。
const selected = wants('-a', '--all')
	? Object.keys(TARGETS)
	: [wants('-l', '--link-cards') && 'link-cards', wants('-m', '--markdown') && 'markdown'].filter(Boolean);
if (selected.length === 0) selected.push('link-cards');

for (const key of selected) {
	console.log(`清理 ${TARGETS[key].label}：`);
	await TARGETS[key].clean();
}
console.log('完成。');
