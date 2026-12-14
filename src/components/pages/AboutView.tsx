import { BatteryFull, Cpu, ExternalLink, Gamepad, Keyboard, Laptop, MemoryStick, Moon, Server, Smartphone, Thermometer, Watch, Wind, Zap } from 'pixelarticons/react';
import PageTitle from '../PageTitle';
import styles from './AboutView.module.css';

const ENTITY_IDS = [
    'sensor.lin_xiao_huai_de_iphone_14_pro_battery_level',
    'sensor.lin_xiao_huai_de_iphone_14_pro_battery_state',
    'binary_sensor.lin_xiao_huai_de_iphone_14_pro_focus',
    'sensor.lin_xiao_huai_de_macbook_pro_internal_battery_level',
    'sensor.lin_xiao_huai_de_macbook_pro_internal_battery_state',
    'binary_sensor.lin_xiao_huai_de_macbook_pro_focus',
    'sensor.shu_mei_pai_5_feng_shan_zhuan_su',
    'sensor.shu_mei_pai_5_nei_cun_zhan_yong',
    'sensor.shu_mei_pai_5_cpu_wen_du',
] as const;

const DEVICES = [
    { name: 'MacBook Pro 14"', note: 'M2 Pro', category: '笔记本', icon: Laptop, c: 'var(--green)', sensors: ['mac-battery', 'mac-charging', 'mac-focus'] },
    { name: 'iPhone 17', category: '手机', icon: Smartphone, c: 'var(--blue)', sensors: ['iphone-battery', 'iphone-charging', 'iphone-focus'] },
    { name: 'Apple Watch', note: 'Series 9', category: '手表', icon: Watch, c: 'var(--purple)' },
    { name: 'NanoPi R2C', note: '> 正在办理退役手续 <', category: '开发板', icon: Server, c: 'var(--orange)' },
    { name: 'Raspberry Pi 5', category: '开发板', icon: Cpu, c: 'var(--pink)', sensors: ['pi-fan', 'pi-memory', 'pi-temperature'] },
    { name: 'Xbox Series S', note: 'Robot White', category: '游戏主机', icon: Gamepad, c: 'var(--yellow)' },
    { name: 'Nuphy', note: 'Air60', category: '键盘', icon: Keyboard, c: 'var(--blue)' },
];

const SENSOR_KEYS = [
    'iphone-battery',
    'iphone-charging',
    'iphone-focus',
    'mac-battery',
    'mac-charging',
    'mac-focus',
    'pi-fan',
    'pi-memory',
    'pi-temperature',
] as const;

type SensorKey = (typeof SENSOR_KEYS)[number];

const NUMERIC_SENSORS: Partial<Record<SensorKey, { label: string; icon: typeof BatteryFull }>> = {
    'iphone-battery': { label: '电量', icon: BatteryFull },
    'mac-battery': { label: '电量', icon: BatteryFull },
    'pi-fan': { label: '风扇', icon: Wind },
    'pi-memory': { label: '内存', icon: MemoryStick },
    'pi-temperature': { label: '温度', icon: Thermometer },
};

/* 技术栈（沿用旧站条目与仓库链接） */
const STACK = [
    { lang: 'Java', frame: 'Spring Boot', repo: 'Fructose-Blog', url: 'https://github.com/Stapxs/Fructose-Blog' },
    { lang: 'TypeScript', frame: 'Vue', repo: 'Stapxs-QQ-Lite-2.0', url: 'https://github.com/Stapxs/Stapxs-QQ-Lite-2.0' },
    { lang: 'C#', frame: 'WPF', repo: 'SS-Tool-Box', url: 'https://github.com/Stapxs/SS-Tool-Box' },
    { lang: 'TypeScript', frame: 'Three.js', repo: 'Dancing-Line', url: 'https://github.com/SSF-Team/Dancing-Line' },
];

/* 站点历史：从旧站「维护入职」一文搬运（倒序 → 自上而下新到旧；一天一条） */
const HISTORY: Array<{ year: string; date: string; text: string }> = [
    { year: '2026', date: '2026.11.06', text: '站点更换为 Astro 纯静态页面' },
    { year: '2022', date: '2022.12.31', text: '更换了自己写的新主题 😋' },
    { year: '2021', date: '2021.04.09', text: '全站更换域名为 stapxs.cn' },
    { year: '2021', date: '2021.01.13', text: '在顶栏上加了个 RSS 订阅链接复制' },
    { year: '2021', date: '2021.01.12', text: '换了个更成熟的主题' },
    { year: '2020', date: '2020.08.12', text: '将全站图片进行了一次压缩，让加载速度快了近 50%！' },
    { year: '2020', date: '2020.04.14', text: '写了 HTTP 强制跳转 HTTPS 的 URL 重写规则，保证访问的安全性' },
    { year: '2020', date: '2020.03.27', text: '网站迁移至 HTTPS 443 端口，出现严重的迁移问题' },
    { year: '2020', date: '2020.03.25', text: '站点建立，基于 Typecho，暂时依附于同学的域名下' },
];

const HISTORY_GROUPS = [...new Set(HISTORY.map((entry) => entry.year))].map((year) => ({
    year,
    entries: HISTORY.filter((entry) => entry.year === year),
}));

const AVATAR =
    'https://weavatar.com/avatar/75c55a45cadac8669a1c5e4943cda5ce?s=192&d=identicon';

export default function AboutView() {
    return (
        <main data-boot="main">
            <PageTitle>About</PageTitle>
            <div data-boot="cmd">
                <span className="cmd-prompt">&gt;</span>{' '}
                <span className="cmd-name">whoami</span>
            </div>

            <div data-boot="rest">
                {/* ===== 身份卡 ===== */}
                <div className={styles.card}>
                    <img
                        className={styles.avatar}
                        src={AVATAR}
                        alt="Stapxs 的头像"
                        loading="lazy"
                        decoding="async"
                    />
                    <div className={styles.profile}>
                        <span className={styles.name}>Stapxs</span>
                        <span className={styles.sign}>啊吧啊吧，这是 SS！</span>
                    </div>
                    <div className={styles.contacts}>
                        <div className={styles.mailRow}>
                            <span className="cmd-flag">mail</span>
                            <a href="mailto:1007028430.stapx@gmail.com">
                                1007028430.stapx@gmail.com
                            </a>
                        </div>
                        <div className={styles.mailRow}>
                            <span className="cmd-flag">gpg</span>
                            <a href="https://keys.openpgp.org/search?q=1A3579B5CF41188C">
                                1A35 79B5 CF41 188C
                            </a>
                        </div>
                    </div>
                    <div className={styles.socialRow}>
                        <a href="https://o3o.ca/@stapxs">[mastodon]</a>
                        <a href="https://twitter.com/Stapx_Happy">[twitter]</a>
                        <a href="https://space.bilibili.com/12659126">[bilibili]</a>
                        <a href="https://github.com/Stapxs">[github]</a>
                    </div>
                </div>

                {/* ===== 小槐在做什么 ===== */}
                <div className={styles.cmdline}>
                    <span className="cmd-prompt">&gt;</span>{' '}
                    <span className="cmd-name">wall</span>{' '}
                    <span className={styles.comment}># 小槐在做什么</span>
                </div>
                <div className={styles.hello} id="about-hello">
                    <span className={styles.refresh} id="about-refresh" title="每 30s 自动刷新">30s</span>
                    <div className={styles.activityRow}>
                        <Laptop width={20} height={20} aria-hidden="true" />
                        <span className={styles.activityLabel}>当前应用</span>
                        <div className={styles.activityContent}>
                            <span data-app-text>正在获取中……</span>
                            <span className={styles.activityTime} data-app-time />
                        </div>
                    </div>
                    <div className={`${styles.activityRow} ${styles.heroRow}`} data-steam-row>
                        <span className={styles.heroBackdrop} data-steam-backdrop aria-hidden="true" />
                        <Gamepad width={20} height={20} aria-hidden="true" />
                        <span className={styles.activityLabel}>Steam</span>
                        <div className={styles.activityContent}>
                            <span data-steam-text>正在获取中……</span>
                        </div>
                    </div>
                    <div className={`${styles.activityRow} ${styles.heroRow}`} data-xbox-row>
                        <span className={styles.heroBackdrop} data-xbox-backdrop aria-hidden="true" />
                        <Gamepad width={20} height={20} aria-hidden="true" />
                        <span className={styles.activityLabel}>Xbox</span>
                        <div className={styles.activityContent}>
                            <span data-xbox-text>正在获取中……</span>
                        </div>
                    </div>
                </div>

                {/* ===== 现有设备 ===== */}
                <div className={styles.cmdline}>
                    <span className="cmd-prompt">&gt;</span>{' '}
                    <span className="cmd-name">ls</span>{' '}
                    <span className="cmd-dir">~/devices</span>
                </div>
                <ul className={styles.devices} aria-label="现有设备">
                    {DEVICES.map((d) => (
                        <li
                            key={d.name}
                            className={styles.device}
                            style={{ '--device-color': d.c } as React.CSSProperties}
                        >
                            <div className={styles.deviceHeader}>
                                <span className={styles.deviceIcon} aria-hidden="true">
                                    <d.icon width={28} height={28} />
                                </span>
                                <span className={styles.deviceCategory}>{d.category}</span>
                            </div>
                            <span className={styles.deviceName}>{d.name}</span>
                            {d.note && <span className={styles.note}>{d.note}</span>}
                            {d.sensors && (
                                <div className={styles.deviceReadings}>
                                    {d.sensors.map((key) => {
                                        const sensorKey = key as SensorKey;
                                        const numeric = NUMERIC_SENSORS[sensorKey];
                                        const Icon = numeric?.icon ?? (key.endsWith('focus') ? Moon : Zap);
                                        const label = numeric?.label ?? (key.endsWith('focus') ? '免打扰' : '充电中');
                                        return (
                                            <span
                                                key={key}
                                                className={styles.deviceReading}
                                                data-device-entity={ENTITY_IDS[SENSOR_KEYS.indexOf(sensorKey)]}
                                                data-device-kind={numeric ? 'number' : key.endsWith('focus') ? 'focus' : 'charging'}
                                                data-device-label={label}
                                                data-status={numeric ? 'loading' : undefined}
                                                hidden={!numeric}
                                                title={`${label}：${numeric ? '正在获取' : '未启用'}`}
                                                aria-label={`${label}：${numeric ? '正在获取' : '未启用'}`}
                                            >
                                                <Icon width={16} height={16} aria-hidden="true" />
                                                {numeric && <span data-device-value>…</span>}
                                            </span>
                                        );
                                    })}
                                </div>
                            )}
                        </li>
                    ))}
                </ul>

                {/* ===== 技术栈 ===== */}
                <div className={styles.cmdline}>
                    <span className="cmd-prompt">&gt;</span>{' '}
                    <span className="cmd-name">cat</span>{' '}
                    <span className="cmd-dir">~/tech-stack</span>
                </div>
                <ul className={styles.stack} aria-label="技术栈与项目">
                    {STACK.map((s) => (
                        <li key={s.repo}>
                            <a className={styles.stackCard} href={s.url}>
                                <span className={styles.stackTech}>
                                    <span className="cmd-name">{s.lang}</span>
                                    <span className={styles.stackFramework}>{s.frame}</span>
                                </span>
                                <span className={styles.stackProject}>
                                    <span>{s.repo}</span>
                                    <ExternalLink width={16} height={16} aria-hidden="true" />
                                </span>
                            </a>
                        </li>
                    ))}
                </ul>

                {/* ===== 分隔线 ===== */}
                <hr />
                {/* ===== 关于本站 ===== */}
                <div className={styles.cmdline}>
                    <span className="cmd-prompt">&gt;</span>{' '}
                    <span className="cmd-name">cat</span>{' '}
                    <span className="cmd-dir">~/about-site.txt</span>
                </div>
                <div className={styles.textfile}>
                    （这里还没有什么好写的）
                </div>

                {/* ===== 站点历史 ===== */}
                <div className={styles.cmdline}>
                    <span className="cmd-prompt">&gt;</span>{' '}
                    <span className="cmd-name">tree</span>{' '}
                    <span className="cmd-dir">~/site-history</span>
                </div>
                <ul className={styles.history} aria-label="站点历史">
                    {HISTORY_GROUPS.map((group) => (
                        <li key={group.year} className={styles.historyGroup}>
                            <span className={styles.historyYearLabel}>{group.year}</span>
                            <ul className={styles.historyEntries}>
                                {group.entries.map((entry) => (
                                    <li key={entry.date} className={styles.historyRow}>
                                        <time className={styles.historyDateLabel} dateTime={entry.date.replaceAll('.', '-')}>
                                            {entry.date}
                                        </time>
                                        <span className={styles.historyText}>{entry.text}</span>
                                    </li>
                                ))}
                            </ul>
                        </li>
                    ))}
                    <li className={styles.historyEnd}>EOF</li>
                </ul>

            </div>
        </main>
    );
}
