'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { shopOf, useGame } from '@/lib/game/store'
import { AD_BONUS_GOLD, SHOP_ITEMS, SHOP_TABS, type ShopItem, type ShopKind } from '@/lib/game/data/shop'
import { sfx } from '@/lib/game/audio'
import { GButton, Modal, Segmented } from '../ui'
import { Scene } from '../design/scene'
import { Check, Coins, Gift, Lock, PlayCircle, ShieldCheck, Sparkles, Star } from 'lucide-react'
import { cn } from '@/lib/utils'

export function ShopScreen() {
  const game = useGame((s) => s.game)!
  const buy = useGame((s) => s.buyShopItem)
  const claimAdBonus = useGame((s) => s.claimAdBonus)
  const showToast = useGame((s) => s.showToast)
  const shop = shopOf(game)
  const [tab, setTab] = useState<ShopKind | 'all'>('all')
  const [confirm, setConfirm] = useState<ShopItem | null>(null)
  const [adRunning, setAdRunning] = useState(false)

  const items = SHOP_ITEMS.filter((i) => (tab === 'all' ? i.featured || i.kind === 'bike' || i.kind === 'engine' : i.kind === tab))
  const bonusReady = shop.lastBonusMonth !== game.year * 12 + game.month

  const purchase = (item: ShopItem) => {
    const err = buy(item.id)
    if (err) {
      sfx.error()
      showToast(err)
      return
    }
    sfx.purchase()
    showToast(item.payload.type === 'gold' ? `+${item.payload.amount} gold added` : `${item.name} unlocked`)
    setConfirm(null)
  }

  const watchAd = () => {
    if (!bonusReady) {
      sfx.error()
      showToast('Bonus already claimed this month.')
      return
    }
    if (shop.adsFree) {
      const err = claimAdBonus()
      if (!err) sfx.cash()
      return
    }
    setAdRunning(true)
    window.setTimeout(() => {
      setAdRunning(false)
      const err = claimAdBonus()
      if (!err) {
        sfx.cash()
        showToast(`+${AD_BONUS_GOLD} gold and a cash bonus`)
      }
    }, 3000)
  }

  return (
    <Scene kind="office" dim={0.5} className="-m-4 flex min-h-full flex-col sm:-m-5">
      <div className="flex flex-col gap-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col">
            <span className="text-[11px] uppercase tracking-widest text-foreground/60">Company store</span>
            <h2 className="font-display text-3xl uppercase tracking-wide">Shop</h2>
          </div>
          <div className="flex items-center gap-2">
            <div className="gold-fill flex h-11 items-center gap-2 rounded-md px-3 text-[#3a2a00]">
              <Coins className="size-5" />
              <span className="font-heading text-lg font-bold tabular-nums">{shop.gold}</span>
              <span className="text-[11px] font-bold uppercase">gold</span>
            </div>
            <GButton variant={shop.adsFree ? 'light' : 'cta'} size="md" disabled={adRunning || !bonusReady} onClick={watchAd} className="h-11">
              {adRunning ? <Sparkles className="size-4 animate-spin" /> : shop.adsFree ? <Gift className="size-4" /> : <PlayCircle className="size-4" />}
              {adRunning ? 'Ad playing…' : shop.adsFree ? 'Daily bonus' : `Watch ad · +${AD_BONUS_GOLD} gold`}
            </GButton>
          </div>
        </div>

        {!shop.adsFree && (
          <div className="flex items-center justify-between gap-3 rounded-md border border-gold/50 bg-gradient-to-r from-[#3a2a00]/80 to-[#1a1500]/60 px-4 py-2 text-[12px]">
            <span className="flex items-center gap-2 text-gold">
              <PlayCircle className="size-4" /> Advertisement · Sponsored by Hondo Motors, Yamiha and Royale Enfield
            </span>
            <button type="button" onClick={() => { sfx.tap(); setTab('premium') }} className="font-bold uppercase tracking-wide text-foreground/90 underline-offset-2 hover:underline">
              Remove ads
            </button>
          </div>
        )}

        <Segmented options={SHOP_TABS.map((t) => ({ id: t.id, label: t.label }))} value={tab} onChange={setTab} />

        <motion.ul key={tab} initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.04 } } }} className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => {
            const owned = item.once && shop.owned.includes(item.id)
            const affordable = !item.gold || shop.gold >= item.gold
            return (
              <motion.li key={item.id} variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } }} className={cn('panel-dark relative flex flex-col overflow-hidden rounded-xl', owned && 'opacity-80')}>
                {item.featured && !owned && (
                  <span className="gold-fill absolute top-3 -left-8 z-10 flex -rotate-45 items-center gap-1 px-8 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#3a2a00]">
                    <Star className="size-3" /> Featured
                  </span>
                )}
                <div className={cn('flex h-36 items-center justify-center bg-gradient-to-b from-white/10 to-transparent p-3', item.kind === 'bike' && 'h-44')}>
                  <img src={item.image} alt="" className={cn('max-h-full max-w-[85%] object-contain drop-shadow-[0_14px_18px_rgba(0,0,0,0.55)]', item.kind === 'premium' && 'rounded-2xl')} />
                </div>
                <div className="flex flex-1 flex-col gap-1.5 p-4 pt-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-cta">{item.tagline}</span>
                  <span className="font-heading text-lg font-bold leading-tight">{item.name}</span>
                  <p className="text-[12px] leading-relaxed text-foreground/75 text-pretty">{item.description}</p>
                  <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                    {owned ? (
                      <span className="flex items-center gap-1.5 text-[13px] font-bold text-accent">
                        <Check className="size-4" /> Owned
                      </span>
                    ) : item.usd ? (
                      <GButton variant="cta" size="sm" onClick={() => setConfirm(item)} className="w-full">
                        <ShieldCheck className="size-4" /> {item.usd}
                      </GButton>
                    ) : (
                      <GButton variant={affordable ? 'light' : 'dark'} size="sm" onClick={() => (affordable ? setConfirm(item) : (sfx.error(), showToast(`Need ${item.gold} gold — watch an ad or buy a gold pack.`)))} className="w-full">
                        {affordable ? <Coins className="size-4" /> : <Lock className="size-4" />} {item.gold} gold
                      </GButton>
                    )}
                  </div>
                </div>
              </motion.li>
            )
          })}
        </motion.ul>
      </div>

      <Modal open={!!confirm} onClose={() => setConfirm(null)} title={confirm?.name}>
        {confirm && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <img src={confirm.image} alt="" className="h-24 w-32 shrink-0 object-contain drop-shadow-lg" />
              <p className="text-sm leading-relaxed text-foreground/85">{confirm.description}</p>
            </div>
            {confirm.usd ? (
              <p className="rounded-md border border-gold/40 bg-gold/10 p-3 text-[12px] leading-relaxed text-foreground/85">
                This is a demo store: no payment is taken and nothing is charged. Confirming simply grants the item.
              </p>
            ) : (
              <p className="text-[12px] text-foreground/70">
                You have <span className="font-bold text-gold">{shop.gold} gold</span>. After this purchase: {shop.gold - (confirm.gold ?? 0)} gold.
              </p>
            )}
            <div className="flex gap-2">
              <GButton variant="dark" onClick={() => setConfirm(null)} className="flex-1">
                Cancel
              </GButton>
              <GButton variant="cta" onClick={() => purchase(confirm)} className="flex-1">
                <Check className="size-4" /> {confirm.usd ? `Buy ${confirm.usd}` : `Choose · ${confirm.gold} gold`}
              </GButton>
            </div>
          </div>
        )}
      </Modal>

      <AnimatePresence>
        {adRunning && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[70] flex flex-col items-center justify-center gap-4 bg-black/85 p-6 text-center">
            <img src="/bikes/sport.webp" alt="" className="w-full max-w-md animate-float object-contain drop-shadow-2xl" />
            <span className="font-display text-3xl uppercase">Hondo Motors</span>
            <span className="max-w-sm text-sm text-foreground/70">The power of dreams, slightly misspelled. Your bonus arrives when the ad ends.</span>
            <motion.span className="h-1.5 w-64 overflow-hidden rounded-full bg-white/20">
              <motion.span className="block h-full bg-gold" initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 3, ease: 'linear' }} />
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>
    </Scene>
  )
}
