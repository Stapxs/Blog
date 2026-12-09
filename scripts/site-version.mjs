import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

/** 仓库根目录（astro.config.mjs 所在目录） */
const ROOT = fileURLToPath(new URL("..", import.meta.url));

/** 版本文件（构建 / dev 启动时重新生成；已 gitignore，不要提交） */
export const VERSION_FILE = fileURLToPath(
	new URL("../public/version.json", import.meta.url),
);

/**
 * 计算站点版本号，供「站点更新自动刷新」比对：
 * - 有 git 时：HEAD 短哈希；工作区不干净时附加工作区内容哈希后缀
 *   （对 status + diff 求哈希，而非时间戳 —— 保证同一工作区状态在不同
 *   进程间算出同一版本号，不会互相打架；内容变了版本才会变）
 * - 无 git 环境时退化为时间戳
 * @returns {string}
 */
export function computeSiteVersion() {
	try {
		const git = (/** @type {string[]} */ ...args) =>
			execFileSync("git", args, {
				encoding: "utf8",
				stdio: ["ignore", "pipe", "ignore"],
				cwd: ROOT,
			}).trim();
		const rev = git("rev-parse", "--short", "HEAD");
		const status = git("status", "--porcelain");
		if (!status) return rev;
		const diff = git("diff", "HEAD");
		const dirty = createHash("sha1")
			.update(`${status}\0${diff}`)
			.digest("hex")
			.slice(0, 8);
		return `${rev}-${dirty}`;
	} catch {
		return Date.now().toString(36);
	}
}

/**
 * 把版本号写入 public/version.json（与页面 meta 里的版本同源同值）。
 * 内容没变就不动文件，避免 dev 期的无谓触发。
 * @param {string} version
 */
export function writeVersionFile(version) {
	const content = `${JSON.stringify({ version })}\n`;
	try {
		if (readFileSync(VERSION_FILE, "utf8") === content) return;
	} catch {
		/* 首次生成，文件还不存在 */
	}
	writeFileSync(VERSION_FILE, content);
}
