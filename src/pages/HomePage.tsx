import { useMemo } from 'react'
import { motion } from 'framer-motion'
import PageWrapper from '@/components/PageWrapper'
import FeatureCard from '@/components/FeatureCard'
import { Camera, Package, PersonStanding, Puzzle } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import type { LucideIcon } from 'lucide-react'

interface FeatureConfig {
  title: string
  subtitle: string
  description: string
  icon: LucideIcon
  color: string
  bgColor: string
  path: string
  rotate: number
  delay: number
  moduleKey: 'scanner' | 'packing' | 'parkour' | 'identity'
}

const defaultFeatures: FeatureConfig[] = [
  {
    title: '街区扫描仪',
    subtitle: 'STREET SCANNER',
    description: '用手机拍摄城中村的招牌、涂鸦、小广告、方言标语，系统自动生成"街头艺术档案"和故事解读。',
    icon: Camera,
    color: 'bg-neon-orange',
    bgColor: 'bg-neon-orange/15',
    path: '/scanner',
    rotate: -3,
    delay: 0.2,
    moduleKey: 'scanner',
  },
  {
    title: '搬家打包游戏',
    subtitle: 'PACKING GAME',
    description: '将频繁搬家的经历转化为整理记忆物品的策略游戏，每件物品触发一段家庭往事。',
    icon: Package,
    color: 'bg-electric-teal',
    bgColor: 'bg-electric-teal/15',
    path: '/packing',
    rotate: 2,
    delay: 0.3,
    moduleKey: 'packing',
  },
  {
    title: '城市边缘跑酷',
    subtitle: 'ALLEY PARKOUR',
    description: '以真实的城中村巷道为地图，操控角色在屋顶、窄巷、菜市场间穿梭，收集"城市碎片"。',
    icon: PersonStanding,
    color: 'bg-neon-pink',
    bgColor: 'bg-neon-pink/15',
    path: '/parkour',
    rotate: -1,
    delay: 0.4,
    moduleKey: 'parkour',
  },
  {
    title: '身份拼图',
    subtitle: 'IDENTITY PUZZLE',
    description: '通过选择不同的成长经历碎片，生成个人"流动少年身份卡"，发现你我之间的群体共性。',
    icon: Puzzle,
    color: 'bg-alley-green text-white',
    bgColor: 'bg-alley-green/15',
    path: '/identity',
    rotate: 3,
    delay: 0.5,
    moduleKey: 'identity',
  },
]

const defaultShowcaseItems = [
  { type: '档案', title: '阿明理发店', emoji: '💈', rotate: -4, color: 'bg-neon-orange' },
  { type: '身份卡', title: '阿杰的卡', emoji: '🪪', rotate: 2, color: 'bg-electric-teal' },
  { type: '成就', title: '收集达人', emoji: '🏆', rotate: -2, color: 'bg-neon-pink' },
  { type: '故事', title: '屋顶星空', emoji: '🌟', rotate: 4, color: 'bg-alley-green text-white' },
  { type: '档案', title: '巷口涂鸦', emoji: '🎨', rotate: -3, color: 'bg-wall-cream' },
  { type: '时间线', title: '搬家史', emoji: '📦', rotate: 1, color: 'bg-electric-teal' },
]

interface ShowcaseItem {
  type: string
  title: string
  emoji: string
  rotate: number
  color: string
  path?: string
  onClick?: () => void
}

const moduleColorMap: Record<string, string> = {
  scanner: 'bg-neon-orange',
  packing: 'bg-electric-teal',
  parkour: 'bg-neon-pink',
  identity: 'bg-alley-green text-white',
}

const rotatePool = [-4, -3, -2, -1, 0, 1, 2, 3, 4]

export default function HomePage() {
  const archives = useAppStore((state) => state.archives)
  const movingRecords = useAppStore((state) => state.movingRecords)
  const cityStories = useAppStore((state) => state.cityStories)
  const identityCards = useAppStore((state) => state.identityCards)

  const moduleActivity = useMemo(() => {
    const unlockedStories = cityStories.filter((s) => s.unlocked).length
    return {
      scanner: archives.length,
      packing: movingRecords.length,
      parkour: unlockedStories,
      identity: identityCards.length,
    }
  }, [archives.length, movingRecords.length, cityStories, identityCards.length])

  const hasAnyData = useMemo(() => {
    return Object.values(moduleActivity).some((v) => v > 0)
  }, [moduleActivity])

  const completionPercent = useMemo(() => {
    const moduleWeights = [
      Math.min(moduleActivity.scanner / 3, 1),
      Math.min(moduleActivity.packing / 2, 1),
      Math.min(moduleActivity.parkour / 3, 1),
      Math.min(moduleActivity.identity / 2, 1),
    ]
    const total = moduleWeights.reduce((a, b) => a + b, 0)
    return Math.round((total / 4) * 100)
  }, [moduleActivity])

  const sortedFeatures = useMemo(() => {
    const activityValues = Object.values(moduleActivity)
    const hasActivity = activityValues.some((v) => v > 0)
    if (!hasActivity) return defaultFeatures

    const sorted = [...defaultFeatures].sort((a, b) => {
      const diff = moduleActivity[b.moduleKey] - moduleActivity[a.moduleKey]
      if (diff !== 0) return diff
      return defaultFeatures.indexOf(a) - defaultFeatures.indexOf(b)
    })
    return sorted.map((f, i) => ({
      ...f,
      delay: 0.2 + i * 0.1,
    }))
  }, [moduleActivity])

  const showcaseItems = useMemo<ShowcaseItem[]>(() => {
    if (!hasAnyData) return defaultShowcaseItems

    const items: ShowcaseItem[] = []
    let rotateIdx = 0
    const nextRotate = () => rotatePool[rotateIdx++ % rotatePool.length]

    for (const archive of archives.slice(0, 3)) {
      const emoji =
        archive.category === '招牌'
          ? '💈'
          : archive.category === '涂鸦'
            ? '🎨'
            : archive.category === '小广告'
              ? '📋'
              : archive.category === '方言标语'
                ? '🗣️'
                : '📷'
      items.push({
        type: '档案',
        title: archive.title.length > 8 ? archive.title.slice(0, 8) + '…' : archive.title,
        emoji,
        rotate: nextRotate(),
        color: moduleColorMap.scanner,
        path: '/scanner/archive',
      })
    }

    for (const record of movingRecords.slice(0, 2)) {
      items.push({
        type: '搬家记录',
        title: record.moveDate,
        emoji: '📦',
        rotate: nextRotate(),
        color: moduleColorMap.packing,
        path: '/packing/timeline',
      })
    }

    const unlockedStoryList = cityStories.filter((s) => s.unlocked).slice(0, 2)
    for (const story of unlockedStoryList) {
      items.push({
        type: '故事',
        title: story.title.length > 8 ? story.title.slice(0, 8) + '…' : story.title,
        emoji: '📖',
        rotate: nextRotate(),
        color: moduleColorMap.parkour,
        path: '/parkour/stories',
      })
    }

    for (const card of identityCards.slice(0, 2)) {
      items.push({
        type: '身份卡',
        title: card.nickname.length > 8 ? card.nickname.slice(0, 8) + '…' : card.nickname,
        emoji: '🪪',
        rotate: nextRotate(),
        color: moduleColorMap.identity,
        path: '/identity/community',
      })
    }

    if (moduleActivity.parkour > 0) {
      items.push({
        type: '成就',
        title: `解锁 ${moduleActivity.parkour} 个故事`,
        emoji: '🏆',
        rotate: nextRotate(),
        color: 'bg-neon-pink',
      })
    }
    if (moduleActivity.scanner >= 3) {
      items.push({
        type: '成就',
        title: '档案达人',
        emoji: '📚',
        rotate: nextRotate(),
        color: 'bg-neon-orange',
      })
    }
    if (moduleActivity.packing >= 2) {
      items.push({
        type: '成就',
        title: '搬家老手',
        emoji: '🚚',
        rotate: nextRotate(),
        color: 'bg-electric-teal',
      })
    }

    const finalItems = items.slice(0, 6)
    if (finalItems.length < 6) {
      const defaultFill = defaultShowcaseItems.slice(0, 6 - finalItems.length).map((item, i) => ({
        ...item,
        rotate: rotatePool[(rotateIdx + i) % rotatePool.length],
      }))
      return [...finalItems, ...defaultFill]
    }
    return finalItems
  }, [hasAnyData, archives, movingRecords, cityStories, identityCards, moduleActivity])

  const heroContent = useMemo(() => {
    if (!hasAnyData) {
      return {
        badge: '✨ 献给在城市边缘长大的你',
        badgeColor: 'bg-neon-pink',
        subtitle: '在这里，每一块招牌都有故事，每一次搬家都是成长，\n每一条小巷都是属于你的专属记忆。',
        ctaText: '🚀 开始探索',
      }
    }

    if (completionPercent === 0) {
      return {
        badge: '👋 欢迎回来，流动少年',
        badgeColor: 'bg-electric-teal',
        subtitle: '看起来你还没有开始记录，\n选一个感兴趣的模块，写下你的第一段记忆吧！',
        ctaText: '🎯 开始第一段记录',
      }
    }

    if (completionPercent < 30) {
      return {
        badge: `🌱 探索进度 ${completionPercent}%`,
        badgeColor: 'bg-neon-orange',
        subtitle: '你的记忆花园正在萌芽，\n继续探索，让更多城中村故事被看见～',
        ctaText: '🌿 继续探索',
      }
    }

    if (completionPercent < 60) {
      return {
        badge: `🌿 探索进度 ${completionPercent}%`,
        badgeColor: 'bg-alley-green text-white',
        subtitle: '你已经记录了不少珍贵的片段，\n继续完善，拼出属于你的完整少年记忆地图！',
        ctaText: '🗺️ 完善记忆地图',
      }
    }

    if (completionPercent < 100) {
      return {
        badge: `🌟 探索进度 ${completionPercent}%`,
        badgeColor: 'bg-neon-pink',
        subtitle: '你已经是资深的街头博物馆策展人啦！\n尝试探索还没深入的模块，发现更多惊喜～',
        ctaText: '✨ 解锁剩余内容',
      }
    }

    return {
      badge: '🏆 探索完成度 100%',
      badgeColor: 'bg-neon-orange',
      subtitle: '了不起！你已经完整探索了所有模块，\n你的故事，就是城中村少年最生动的注脚。',
      ctaText: '🎊 回顾我的记忆',
    }
  }, [hasAnyData, completionPercent])

  const unusedModules = useMemo(() => {
    return defaultFeatures.filter((f) => moduleActivity[f.moduleKey] === 0).map((f) => f.title)
  }, [moduleActivity])

  const heroTip = useMemo(() => {
    if (!hasAnyData || unusedModules.length === 0 || unusedModules.length === 4) return null
    if (unusedModules.length === 1) {
      return `还没玩过「${unusedModules[0]}」，去试试看吧～`
    }
    if (unusedModules.length <= 3) {
      const names = unusedModules.slice(0, 2).join('、') + (unusedModules.length > 2 ? ' 等' : '')
      return `还有「${names}」等模块等待你的探索`
    }
    return null
  }, [hasAnyData, unusedModules])

  return (
    <PageWrapper>
      <section className="relative py-12 md:py-20 mb-16">
        <div className="absolute inset-0 overflow-hidden">
          <motion.div
            className="absolute -top-10 -left-10 text-8xl md:text-9xl opacity-10"
            animate={{ rotate: [0, 10, 0] }}
            transition={{ repeat: Infinity, duration: 20 }}
          >
            🏘️
          </motion.div>
          <motion.div
            className="absolute top-20 right-0 text-6xl md:text-8xl opacity-10"
            animate={{ rotate: [0, -8, 0] }}
            transition={{ repeat: Infinity, duration: 15, delay: 2 }}
          >
            🎨
          </motion.div>
          <motion.div
            className="absolute bottom-0 left-1/3 text-7xl md:text-8xl opacity-10"
            animate={{ rotate: [0, 6, 0] }}
            transition={{ repeat: Infinity, duration: 18, delay: 4 }}
          >
            ⚽
          </motion.div>
          <motion.div
            className="absolute bottom-10 right-10 text-5xl md:text-7xl opacity-10"
            animate={{ rotate: [0, -12, 0] }}
            transition={{ repeat: Infinity, duration: 22, delay: 1 }}
          >
            📦
          </motion.div>
        </div>

        <div className="relative z-10 text-center">
          <motion.div
            className="inline-block mb-6"
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: -3 }}
            transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
          >
            <span
              className={`inline-block px-5 py-2 ${heroContent.badgeColor} border-3 border-ink-black text-ink-black font-bold`}
              style={{ boxShadow: '4px 4px 0 #1A1A1A' }}
            >
              {heroContent.badge}
            </span>
          </motion.div>

          <motion.h1
            className="handwritten text-5xl md:text-7xl lg:text-8xl text-ink-black mb-6 leading-tight"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            <span className="inline-block text-neon-orange">城中村</span>
            <span className="inline-block mx-2">少年</span>
            <br className="md:hidden" />
            <span className="inline-block text-alley-green">街头</span>
            <span className="inline-block text-neon-pink">博物馆</span>
          </motion.h1>

          <motion.p
            className="text-lg md:text-xl text-ink-black/70 max-w-2xl mx-auto mb-4 leading-relaxed"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            {heroContent.subtitle.split('\n').map((line, i) => (
              <span key={i}>
                {line}
                {i < heroContent.subtitle.split('\n').length - 1 && (
                  <>
                    <br className="hidden md:block" />
                  </>
                )}
              </span>
            ))}
          </motion.p>

          {heroTip && (
            <motion.p
              className="text-sm text-neon-orange max-w-2xl mx-auto mb-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.55 }}
            >
              💡 {heroTip}
            </motion.p>
          )}

          <motion.div
            className="flex flex-wrap justify-center gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
          >
            <motion.a
              href="#features"
              className="sticker-btn bg-neon-orange text-white"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {heroContent.ctaText}
            </motion.a>
          </motion.div>
        </div>
      </section>

      <section id="features" className="mb-20">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          <h2 className="handwritten text-4xl md:text-5xl text-ink-black mb-3">
            四大主题体验
          </h2>
          <p className="text-ink-black/60">
            {hasAnyData
              ? '根据你的使用习惯，最常玩的模块排在前面'
              : '选择一个感兴趣的入口，开始你的街头博物馆之旅'}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10">
          {sortedFeatures.map((feature) => {
            const { moduleKey, ...cardProps } = feature
            return <FeatureCard key={feature.path} {...cardProps} />
          })}
        </div>
      </section>

      <section className="mb-16">
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          <h2 className="handwritten text-4xl md:text-5xl text-ink-black mb-3">
            {hasAnyData ? '我的创作墙' : '创作展示墙'}
          </h2>
          <p className="text-ink-black/60">
            {hasAnyData ? '这里展示着你留下的每一段珍贵记忆' : '看看其他少年们在这里留下了什么'}
          </p>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-6">
          {showcaseItems.map((item, index) => (
            <motion.a
              key={`${item.type}-${item.title}-${index}`}
              href={item.path || '#'}
              onClick={(e) => {
                if (!item.path) e.preventDefault()
              }}
            >
              <motion.div
                className={`relative ${item.color} sticker-border p-4 text-center cursor-pointer group`}
                style={{ transform: `rotate(${item.rotate}deg)` }}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, type: 'spring' }}
                whileHover={{
                  rotate: 0,
                  scale: 1.05,
                  zIndex: 10,
                  boxShadow: '6px 6px 0 #1A1A1A',
                }}
              >
                <motion.div
                  className="text-4xl md:text-5xl mb-2"
                  animate={{ y: [0, -4, 0] }}
                  transition={{ repeat: Infinity, duration: 2 + index * 0.3 }}
                >
                  {item.emoji}
                </motion.div>
                <p className="text-xs font-bold text-ink-black/60 mb-1">{item.type}</p>
                <p className="handwritten text-lg text-ink-black">{item.title}</p>
              </motion.div>
            </motion.a>
          ))}
        </div>
      </section>

      <section className="mb-8">
        <motion.div
          className="relative bg-alley-green sticker-border p-8 md:p-12 text-center overflow-hidden"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ type: 'spring' }}
        >
          <motion.div
            className="absolute top-4 left-4 text-5xl opacity-30"
            animate={{ rotate: [0, 10, 0] }}
            transition={{ repeat: Infinity, duration: 8 }}
          >
            💫
          </motion.div>
          <motion.div
            className="absolute bottom-4 right-4 text-5xl opacity-30"
            animate={{ rotate: [0, -10, 0] }}
            transition={{ repeat: Infinity, duration: 10, delay: 1 }}
          >
            🌟
          </motion.div>

          <h3 className="handwritten text-3xl md:text-5xl text-white mb-4">
            {hasAnyData ? '继续书写你的故事' : '你的故事，值得被看见'}
          </h3>
          <p className="text-white/80 text-lg md:text-xl max-w-2xl mx-auto">
            {hasAnyData
              ? `你已经记录了 ${moduleActivity.scanner + moduleActivity.packing + moduleActivity.parkour + moduleActivity.identity} 段记忆，
            每一段都弥足珍贵。继续探索，让你的街头博物馆更加丰富！`
              : `在城中村长大，不是一种标签，而是一份独一无二的经历。
            你的每一段记忆，都是这座城市最生动的注脚。`}
          </p>
        </motion.div>
      </section>
    </PageWrapper>
  )
}
