import { Home } from 'pixelarticons/react';
import styles from './NotFoundView.module.css';

/* 404 页（bare）：整页终端报错。背景铺满 body（见 :global(body.err)），
 * 内容垂直水平居中，仅一个「cd ~」逃生命令。请求路径由 404.astro 的
 * 页面脚本回显到 [data-404-path]，静态兜底 ./??? */
export default function NotFoundView() {
	return (
		<main className={styles.main} data-boot="main">
			<div className={styles.stage} data-boot="rest">
				<p className={styles.big404} aria-hidden="true">
					404
				</p>
				<p className={styles.err}>
					bash: cd:{' '}
					<span className={styles.path} data-404-path>
						./???
					</span>
					：没有那个文件或目录
					<span className={styles.cursor} aria-hidden="true">
						▌
					</span>
				</p>
				<a className={styles.action} href="/">
					<Home width={16} height={16} aria-hidden="true" />
					<span>
						<span className={styles.prompt}>$</span> cd ~
					</span>
					<span className={styles.desc}>回到首页</span>
				</a>
			</div>
		</main>
	);
}
