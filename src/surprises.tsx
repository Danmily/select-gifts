import { useState } from 'react'
import { ArrowUpRight, ChevronDown, Download, Heart } from 'lucide-react'
import { Dialog, photo } from './common'
import { amount, estimate, gifts } from './catalog'
import { asText, type Favorite } from './list'

type Plan = {
  title: string
  tag: string
  cover: number
  ids: number[]
  steps: string[]
  read?: [string, string]
}
const plans: Plan[] = [
  {
    title: '让花替你先到',
    tag: '异地恋 · 提前 2 天',
    cover: 65,
    ids: [65, 113],
    steps: [
      '确认对方会在家的时间，约同城花店送一束向日葵。先寄一封写着「等花到了再拆」的信。',
      '请花店在卡片上写一句你们的暗号，签收后再打视频，一起读信。',
      '如果花材缺货，事先约定保留暖黄色。信还在路上，就先发一段亲口读的语音。',
    ],
    read: ['花礼网 · 向日葵配色', 'https://www.hua.com/product/9012830.html'],
  },
  {
    title: '给异地搭档留一个存档',
    tag: 'Steam · 留出一个晚上',
    cover: 256,
    ids: [256, 114],
    steps: [
      '把开局时间、想吃的夜宵和一句暗号写成三张心愿卡，提前寄出或用照片发送。',
      '确认双方的电脑配置和游戏库。选一位持有完整版的玩家，另一位按官方指引使用好友通行证。',
      '一起打过第一关就停下来拍张截图，把这次存档留到下一场约会。',
    ],
    read: ['Steam · 双人成行', 'https://store.steampowered.com/app/1426210/?l=schinese'],
  },
  {
    title: '把客厅变成生日赛道',
    tag: 'Switch · 好友聚会',
    cover: 272,
    ids: [272, 175],
    steps: [
      '提前核对主机型号、游戏和手柄数量。已经有游戏就直接开局，省下卡带费用。',
      '用零食分出几个赛段，让寿星先选最想跑的赛道。新手可以先体验一局。',
      '除冠军外再颁一个最佳逆转奖。把大家的赛后合照发给没能到场的朋友。',
    ],
    read: ['任天堂 · 马力欧赛车 8 豪华版', 'https://ec.nintendo.com/HK/zh/titles/70010000009373'],
  },
  {
    title: '朋友们的生日电台',
    tag: '异地好友 · 提前 1 天',
    cover: 139,
    ids: [],
    steps: [
      '让三位朋友各录 20 秒，讲一件只有寿星会记得的小事，别先报名字。',
      '征得同意后，在私人聊天里依次发出录音，让寿星猜声音。猜中一个就揭晓一张旧照片。',
      '把最后一段留给自己，讲明年想陪对方做的第一件事。',
    ],
  },
  {
    title: '把家变成回忆展',
    tag: '家人 · 提前 1 周',
    cover: 96,
    ids: [96, 115],
    steps: [
      '请家人各挑一张最有故事的老照片，按年代做一本小相册。',
      '把餐桌布置成展台，在每页照片旁边留白，只写一条线索。',
      '吃饭时轮流当讲解员，把寿星补充的细节写进空白处。',
    ],
    read: [
      'Good Housekeeping · 生日派对布置',
      'https://www.goodhousekeeping.com/holidays/gift-ideas/a74222895/how-to-plan-a-birthday-party-with-ease/',
    ],
  },
  {
    title: '把第二次约会藏进陶杯里',
    tag: '伴侣 · 留出半天',
    cover: 80,
    ids: [80, 114],
    steps: [
      '约一个包含烧制的双人陶艺场次，分别捏一只给对方用的杯子。',
      '交换作品前各画一个暗号，拍下烧制前的样子。',
      '把取件后的约会做成刮刮卡。若工期未定，先留一张可改日期的邀请。',
    ],
    read: ['人民网 · 年轻人的体验消费', 'https://ent.people.com.cn/n1/2025/1126/c1012-40611654.html'],
  },
  {
    title: '把聊天表情带出屏幕',
    tag: '同学好友 · 一个晚上',
    cover: 119,
    ids: [119, 127],
    steps: [
      '选一个你们常用的表情，缩成十几格宽的简单图样。',
      '照图拼出两枚像素小章，让成人完成熨烫。',
      '把一枚贴在贺卡背面，另一枚留给自己。见面把它们拼在一起合影。',
    ],
    read: ['澎湃号 · 拼豆手作', 'https://www.thepaper.cn/newsDetail_forward_33290640'],
  },
  {
    title: '替 TA 把周日空出来',
    tag: '父母伴侣 · 当天可做',
    cover: 149,
    ids: [],
    steps: [
      '提前问清明天什么事最想有人帮忙，把买菜、做饭或收拾厨房中的一件完整接手。',
      '用家里已有的食材准备早餐，附一张手写的「今天不用赶时间」。',
      '把这段时间真正留给对方，连收尾和洗碗也一起完成。',
    ],
    read: ['澎湃号 · 理解收礼人的期待', 'https://www.thepaper.cn/newsDetail_forward_34335489'],
  },
  {
    title: '给毛孩子开个人展',
    tag: '养宠好友 · 提前 2 周',
    cover: 103,
    ids: [103, 99],
    steps: [
      '选一张光线好的宠物正脸照，给绣师标出不能漏的小花纹。',
      '挑几张搞怪照片做成冰箱贴，每张写一个展品名。',
      '聚会时请主人给展览开幕，最后再揭晓刺绣主角。',
    ],
    read: [
      '西藏自治区文旅厅 · 宠物文创',
      'https://wlt.xizang.gov.cn/xccx/lysp/202611/t20261124_570384.html',
    ],
  },
  {
    title: '一把不会重样的扇子',
    tag: '国风爱好者 · 提前预约',
    cover: 86,
    ids: [86, 241],
    steps: [
      '从一起看过的展览里选件藏品，把它的冰箱贴当作出门提示。',
      '预订一人份漆扇体验，提前告诉店家想借用藏品的主色。',
      '等扇子晾干后拍一张对照照。如果你也参加，记得多预订一个名额。',
    ],
    read: [
      '新华网 · 文创与非遗体验',
      'https://cq.news.cn/20240617/aece7aaf37ad401daf7442620a55ff28/c.html',
    ],
  },
  {
    title: '一晚上的小小天文学家',
    tag: '亲子 · 提前查排片',
    cover: 91,
    ids: [91, 113],
    steps: [
      '请孩子画出想找的星星，把画装进写好日期的信封。',
      '出发前确认展厅开放时间和陪同票，现场让孩子带路找答案。',
      '回家后请孩子给你上一堂五分钟星空课，把新发现写在画后面。',
    ],
    read: ['北京天文馆 · 参观指南', 'https://www.bjp.org.cn/cgzn/pwxx/index.shtml'],
  },
  {
    title: '工位上的迷你花市',
    tag: '同事同学 · 当天可做',
    cover: 78,
    ids: [78, 159],
    steps: [
      '先确认对方喜欢收花，准备一小束散花和一只桌面花瓶。',
      '每位同事挑一枝，写一句谢谢对方帮过自己的具体小事。',
      '午休时悄悄递给寿星，请对方自己搭配。喜欢低调就只送花和卡片。',
    ],
    read: ['36氪 · 鲜花消费观察', 'https://www.36kr.com/p/1716546377347590'],
  },
  {
    title: '三条线索的城市寻宝',
    tag: '朋友或伴侣 · 当天可做',
    cover: 114,
    ids: [],
    steps: [
      '用手机拍三个局部特写，分别来自常去的街角、长椅和散步终点。',
      '约定路线长度，按先后顺序发图，每找到一处就说一段和这里有关的回忆。',
      '终点用同一角度再拍张合照，约好明年回来复刻。雨天可改用旧照片在线猜地点。',
    ],
  },
  {
    title: '会动的生日倒计时',
    tag: '拼搭爱好者 · 提前 3 天',
    cover: 247,
    ids: [247, 113],
    steps: [
      '挑一份能活动的木质模型，先看说明书，把拼装分成三段。',
      '给每一段写一封信，信里藏着下一次见面的线索。',
      '生日当天一起装最后一枚齿轮，用手机录下它第一次运转的时刻。',
    ],
    read: ['人民网 · 成年人的拼搭乐趣', 'https://ent.people.com.cn/n1/2025/1126/c1012-40611654.html'],
  },
  {
    title: '把农场搬到阳台',
    tag: '种田玩家 · 提前 3 天',
    cover: 257,
    ids: [257, 320],
    steps: [
      '先问阳台每天能晒多久太阳，挑一种适合当地季节的香草苗。',
      '把第一株苗和一张写好农场名的纸卡一起送到，再把游戏加入 Steam 购物车核对能否赠送。',
      '一起种下香草，隔周用同一角度拍张照片，和游戏里的农场合个影。',
    ],
    read: ['Steam · 星露谷物语', 'https://store.steampowered.com/app/413150/?l=schinese'],
  },
  {
    title: '周末车尾箱小餐厅',
    tag: '自驾好友 · 提前 1 天',
    cover: 310,
    ids: [310, 214],
    steps: [
      '选允许停车和野餐的地点，提前查天气，留一处能避雨的备选。',
      '把野餐垫、家里备好的点心和一张手写菜单放进收纳箱。',
      '到达后请寿星翻开菜单，最后一页写上下一次想一起去的地方。',
    ],
  },
]
export function buildPlan(plan: Plan, saved: Favorite[]) {
  const items = plan.ids.map((id) => {
    const g = gifts.find((x) => x.id === id)!
    const index = saved.find((x) => x.id === id)?.index ?? 0
    return { g, offer: g.offers[index] }
  })
  const total = amount(items.reduce((n, x) => n + x.offer.price, 0))
  return { ...plan, items, total }
}
export const surprises = plans
export function Surprises({
  free,
  close,
  saved,
  add,
}: {
  free: boolean
  close: () => void
  saved: Favorite[]
  add: (ids: number[]) => void
}) {
  const [filter, change] = useState(free ? 1 : 0)
  const [active, open] = useState('')
  const list = plans
    .map((p) => buildPlan(p, saved))
    .filter((p) => [true, +p.total === 0, +p.total > 0 && +p.total <= 100, +p.total > 100][filter])
  function download(plan: ReturnType<typeof buildPlan>) {
    const content = [
      plan.title,
      plan.tag,
      ...plan.steps.map((s, i) => i + 1 + '. ' + s),
      '预估合计 ¥' + plan.total,
      plan.items.length ? asText(plan.items) : '用身边已有的物品完成。',
      plan.read?.join(' '),
    ].join('\n\n')
    const a = document.createElement('a')
    a.download = plan.title + '.txt'
    a.href = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }))
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  return (
    <Dialog cls="ideas" close={close} title="惊喜方案">
      <div className="modal-pad">
        <h2>惊喜方案</h2>
        <p>选一个场景，看看要准备什么、什么时候送。组合按已收藏款或首款估算，交通和运费另计。</p>
        <div className="pills">
          {['全部', '不花钱', '1–100 元', '100 元以上'].map((t, i) => (
            <button
              key={t}
              aria-pressed={filter === i}
              className={filter === i ? 'selected' : ''}
              onClick={() => {
                change(i)
                open('')
              }}
            >
              {t}
            </button>
          ))}
        </div>
        {list.map((p) => (
          <section className="idea" key={p.title}>
            <button
              className="idea-head"
              onClick={() => open(active === p.title ? '' : p.title)}
              aria-expanded={active === p.title}
            >
              <img alt="" src={photo(p.cover)} />
              <span>
                <strong>{p.title}</strong>
                <small>{p.tag}</small>
              </span>
              <b>{p.items.length ? '约 ¥' + p.total : '¥0'}</b>
              <ChevronDown size={16} />
            </button>
            {active === p.title && (
              <div className="steps">
                <ol>
                  {p.steps.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ol>
                {p.items.map(({ g, offer }) => (
                  <p key={g.id}>
                    {g.title} · {offer.name}{' '}
                    <b>
                      {estimate(g)} ¥{offer.price}
                    </b>
                  </p>
                ))}
                {p.read && (
                  <a target="_blank" rel="noreferrer" href={p.read[1]}>
                    {p.read[0]}
                    <ArrowUpRight size={14} />
                  </a>
                )}
                <div className="actions">
                  <button className="outline" onClick={() => download(p)}>
                    <Download size={16} />
                    下载步骤
                  </button>
                  {p.items.length > 0 && (
                    <button className="primary" onClick={() => add(p.ids)}>
                      <Heart size={16} />
                      组合加入清单
                    </button>
                  )}
                </div>
              </div>
            )}
          </section>
        ))}
      </div>
    </Dialog>
  )
}
