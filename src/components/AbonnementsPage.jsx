import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MIcon } from './MaterialIcon.jsx'
import { currentUser } from '../data/userData.js'
import { PROFILE_BADGES } from '../data/profileBadges.js'
import { useAbonnementsModel } from '../models/AbonnementsModel.js'
import { presentPaywall } from '../models/SettingModel.js'
import { theme } from '../theme.js'

const FEATURES = [
  'Acces à tous les jeux',
  'Telechargements',
  'Accès aux cloud gaming',
  'Liste des smartphone compatible',
  'Applications mobile premium',
  'Publicites',
  'Accès au salon de disccusion',
  'Laisser des commentaire',
  'Notifications sondage',
  'Notifications événement',
  'Modification du profile (nom, photo)',
  'Echanger avec キKiddoシ',
  'Bonus cadeaux Exclusifs !',
]

const PLANS = [
  {
    level: 0, role: 'Noob', label: 'NOOB', levelLabel: 'Niveau 0', price: 'Gratuit',
    colors: ['#DC2626', '#F55C5C'], dot: '#DC2626', button: 'Gratuit (niveau de base)',
    features: [1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    downloadLabel: 'Telechargements 3/Jours', adsLabel: 'Publicites massive',
  },
  {
    level: 1, role: 'Pro', label: 'PRO', levelLabel: 'Niveau 1', price: '750 XOF',
    colors: ['#16A34A', '#1DDA63'], dot: '#16A34A', button: 'Level-UP',
    features: [1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 0, 0],
    downloadLabel: 'Telechargements 6/Jours', adsLabel: 'Publicites massive',
  },
  {
    level: 2, role: 'Elite', label: 'ELITE', levelLabel: 'Niveau 2', price: '1500 XOF',
    colors: ['#6608AD', '#9000FF'], dot: '#6608AD', button: 'Level-UP',
    features: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0],
    downloadLabel: 'Telechargements 12/Jours', adsLabel: 'Publicites moderée',
  },
  {
    level: 3, role: 'Maître', label: 'MAITRE', levelLabel: '', price: '3000 XOF',
    colors: ['#AD7408', '#FFBB00'], dot: '#AD7408', button: 'Level-UP', best: true,
    features: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 'gift'],
    downloadLabel: 'Telechargements illimité/Jours', adsLabel: 'Publicites supprimer',
  },
]

const ALREADY_COLORS = { 1: '#16A34A', 2: '#6608AD', 3: '#AD7408', 4: '#0C6DB6', 5: '#EE8B60' }
const ALREADY_MESSAGES = { 1: 'Tu es déjà au niveau 1', 2: 'Tu es déjà au niveau 2', 3: 'Tu es déjà au niveau 3', 4: 'Tu es déjà au niveau 4', 5: 'tu es un admis !' }

export default function AbonnementsPage({ onBack, onShowSnack }) {
  const model = useAbonnementsModel()
  const [expandedPlans, setExpandedPlans] = useState(() => new Set([currentUser.subcriptionLevel ?? 0]))

  const togglePlanFeatures = (level) => {
    setExpandedPlans((previous) => {
      const next = new Set(previous)
      if (next.has(level)) next.delete(level)
      else next.add(level)
      return next
    })
  }

  const activatePlan = async (plan) => {
    const level = currentUser.subcriptionLevel ?? 0
    if (plan.level === 0) {
      if (level > 0) onShowSnack(t(ALREADY_MESSAGES[level] || ''), ALREADY_COLORS[level] || 'transparent', 3000)
      else onShowSnack(t('Tu es déjà noob'), '#DC2626', 3000)
      return
    }
    if (level >= plan.level) {
      onShowSnack(t(ALREADY_MESSAGES[level] || ''), ALREADY_COLORS[level] || 'transparent', plan.level === 3 ? 4000 : 3000)
      return
    }

    const offered = await presentPaywall({
      offeringId: plan.level === 1 ? 'default' : plan.level === 2 ? 'default2' : 'default3',
      requiredEntitlementId: `lv${plan.level}`,
    })
    const setter = plan.level === 1 ? model.setNiveau1 : plan.level === 2 ? model.setNiveau2 : model.setNiveau3
    setter(offered)
    if (!offered) {
      onShowSnack(t('Échec de montée en niveau {n}', { n: plan.level }), theme.colors.error, 3000)
      return
    }

    // Aperçu local : simule la mise à jour Firebase déclenchée par RevenueCat.
    currentUser.subscriptionRole = plan.role
    currentUser.subcriptionLevel = plan.level
    currentUser.isEligibleForGlobalRank = true
    if (plan.level === 3) currentUser.subscriptionAds = true
    setExpandedPlans(new Set([plan.level]))
    onShowSnack(t('Montée en niveau {n} réussie !', { n: plan.level }), theme.colors.success, 3000)
  }

  return (
    <section className="absolute inset-0 z-[48] flex flex-col" style={{ background: theme.colors.primaryBackground }}>
      <header className="z-10 shrink-0 flex items-center px-4" style={{ height: 70, background: theme.colors.primary, boxShadow: '0 2px 4px rgba(0,0,0,.25)' }}>
        <motion.button whileTap={{ scale: 0.9 }} onClick={onBack} aria-label={t('Retour')} className="flex items-center justify-center" style={{ width: 40, height: 40, borderRadius: 8, background: theme.colors.primaryBackground, marginRight: 10 }}>
          <MIcon name="arrow_back" variant="rounded" size={25} color={theme.colors.primaryText} />
        </motion.button>
      </header>

      <div className="flex-1 overflow-y-auto no-scrollbar" style={{ background: `linear-gradient(to bottom, ${theme.colors.primary} 0%, ${theme.colors.primaryBackground} 100%)` }}>
        <div className="flex flex-col items-center p-3">
          <div className="flex h-[100px] w-[100px] items-center justify-center rounded-[19px] p-[5px]" style={{ background: 'rgba(255,255,255,.8)' }}>
            <img src="/assets/images/Lv-UP_STORE.png" alt="Lv-UP STORE" className="h-full w-full rounded-[14px] object-cover" />
          </div>
          <h1 className="mt-3 text-[28px] font-bold" style={{ color: theme.colors.primaryText, fontFamily: theme.fonts.plusJakartaSans }}>{t('Abonnements')}</h1>
          <p className="px-4 pt-1 pb-3 text-center text-[14px] font-medium" style={{ color: theme.colors.secondaryText, fontFamily: theme.fonts.plusJakartaSans }}>{t('Choisir le niveau que tu veux atteindre')}</p>

          <div className="flex w-full flex-col gap-3">
            {PLANS.map((plan) => {
              const isCurrentPlan = (currentUser.subcriptionLevel ?? 0) === plan.level
              const featuresExpanded = expandedPlans.has(plan.level)
              const featuresId = `plan-features-${plan.level}`
              return (
              <div key={plan.level}>
                <article className="w-full rounded-xl border p-3" style={{ background: `linear-gradient(110deg, ${plan.colors[0]}, ${plan.colors[1]})`, borderColor: isCurrentPlan ? '#20AE54' : theme.colors.primaryText, borderWidth: isCurrentPlan ? 2 : 1 }}>
                  <div className="flex flex-col gap-[3px]">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-[5px]">
                        <img src={PROFILE_BADGES[plan.level]} alt={`Badge ${plan.role}`} className={`shrink-0 rounded-full object-contain ${plan.best ? 'h-[38px] w-[38px]' : 'h-[30px] w-[30px]'}`} />
                        <span className="text-[20px] font-bold text-white" style={{ fontFamily: theme.fonts.montserrat }}>{t(plan.label)}</span>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        {plan.best ? (
                          <div className="flex h-[30px] w-[100px] items-center justify-center gap-1 rounded-xl bg-white/25 text-white"><MIcon name="star" size={20} color="#FFBB00" /><span className="text-[16px] font-semibold">{t('Meilleur')}</span></div>
                        ) : (
                          <div className="flex h-[30px] w-[100px] items-center justify-center rounded-xl bg-white/25 text-[16px] font-semibold text-white">{t(plan.levelLabel)}</div>
                        )}
                        {isCurrentPlan && <MIcon name="check_circle" size={24} color="#FFFFFF" style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,.35))' }} />}
                      </div>
                    </div>

                    <div className="flex items-baseline gap-1 py-[5px]">
                      <span className="text-[26px] font-bold text-white">{plan.level === 0 ? t(plan.price) : plan.price}</span>
                      <span className="text-[16px] text-white/80">{t('/mois')}</span>
                    </div>

                    <button type="button" aria-expanded={featuresExpanded} aria-controls={featuresId} onClick={() => togglePlanFeatures(plan.level)} className="flex min-h-9 w-full items-center justify-between rounded-lg border border-white/25 bg-white/15 px-2 text-left text-[14px] font-semibold text-white">
                      <span>{featuresExpanded ? t('Masquer les accès') : t('Voir les accès et avantages')}</span>
                      <MIcon name={featuresExpanded ? 'expand_less' : 'expand_more'} size={22} color="#FFFFFF" />
                    </button>

                    <AnimatePresence initial={false}>
                      {featuresExpanded && (
                        <motion.div id={featuresId} key={featuresId} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: 'easeInOut' }} className="overflow-hidden">
                          <div className="flex flex-col gap-[3px] pt-1">
                            {FEATURES
                              .map((feature, featureIndex) => ({ feature, featureIndex, available: plan.features[featureIndex] }))
                              .sort((a, b) => {
                                const order = (value) => value === 1 ? 0 : value === 'gift' ? 2 : 1
                                return order(a.available) - order(b.available)
                              })
                              .map(({ feature, featureIndex, available }) => {
                                const label = t(featureIndex === 1 ? plan.downloadLabel : featureIndex === 5 ? plan.adsLabel : feature)
                                if (available === 'gift') {
                                  return <div key={feature} className="flex min-h-6 items-center gap-[3px] text-[16px] text-white"><span className="flex h-5 w-5 shrink-0 items-center justify-center"><MIcon name="card_giftcard" size={20} color="#FF0000" /></span><span>{t(feature)}</span></div>
                                }
                                return (
                                  <div key={feature} className="flex min-h-6 items-center gap-[3px]">
                                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px]" style={{ background: available ? '#20AE54' : '#A42727' }}>
                                      <MIcon name={available ? 'check' : 'close'} size={20} color="#FFFFFF" />
                                    </span>
                                    <span className="text-[16px] leading-tight text-white">{label}</span>
                                  </div>
                                )
                              })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="pt-[10px]">
                      <motion.button whileTap={{ scale: 0.98 }} onClick={() => activatePlan(plan)} className="h-10 w-full rounded-lg px-4 text-[14px] font-semibold tracking-[1px] text-white" style={{ background: theme.colors.tertiary }}>
                        {t(plan.button)}
                      </motion.button>
                    </div>
                  </div>
                </article>
              </div>
              )
            })}

            <div className="my-3 h-[2px] w-full" style={{ background: theme.colors.alternate }} />
            <article className="w-full rounded-xl border p-3" style={{ background: 'linear-gradient(110deg, #0C6DB6, #0090FF)', borderColor: theme.colors.primaryText }}>
              <div className="flex items-center gap-[5px]">
                <img src={PROFILE_BADGES[4]} alt="Badge Idole" className="h-[30px] w-[30px] rounded-full object-contain" />
                <h2 className="text-[20px] font-bold text-white" style={{ fontFamily: theme.fonts.montserrat }}>{t('PROGRAMMES CRÉATEUR')}</h2>
              </div>
              <p className="py-[5px] text-[26px] font-bold text-white">{t("S'incrire")}</p>
              <p className="text-[16px] text-white">{t('vous aller recevoire une notification des que cette fonctionnalité sera disponible !')}</p>
              <motion.button whileTap={{ scale: 0.98 }} onClick={() => onShowSnack(t('Le programme Créateur (Idole) est en cours de développement. Vous recevrez une notification dès son lancement officiel.'), theme.colors.info, 4000)} className="mt-[10px] h-10 w-full rounded-lg px-4 text-[14px] font-semibold tracking-[1px] text-white" style={{ background: theme.colors.tertiary }}>{t('Bientot disponible')}</motion.button>
            </article>
          </div>
        </div>
      </div>
    </section>
  )
}
