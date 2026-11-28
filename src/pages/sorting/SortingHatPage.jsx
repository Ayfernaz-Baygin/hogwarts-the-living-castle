import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { QUESTIONS, EMPTY_SCORES, getWinningHouse, describeHouse } from '../../data/sortingHat'
import { findHouseById, houses } from '../../data/houses'
import PageTransition from '../../components/layout/PageTransition'
import SectionHeading from '../../components/ui/SectionHeading'
import Button from '../../components/ui/Button'
import { houseCrestImage } from '../../data/housePortraits'
import SortingStage, { SortingParticles } from './SortingStage'
import './sorting-ceremony.css'

const ease = [0.22, 1, 0.36, 1]
const LETTERS = ['A', 'B', 'C', 'D']
const INTRO_MS = 5200
const THINKING_MS = 4100
const QUESTION_CUES = [
  ['curious', 'Where do your feet take you when no one is watching?'],
  ['stern', 'What do you hope to leave behind?'],
  ['thoughtful', 'A friend in trouble can tell me a great deal about you.'],
  ['skeptical', 'The forest has a way of testing first impressions.'],
  ['alert', 'What are you most eager to learn?'],
  ['knowing', 'Marks on parchment only tell half the story.'],
  ['gentle', 'One last whisper. Your preference matters.'],
]
const RESULT_TRAITS = {
  gryffindor: 'Courage · Bravery · Determination',
  slytherin: 'Ambition · Cunning · Leadership · Resourcefulness',
  ravenclaw: 'Intelligence · Wisdom · Love of Learning · Wit',
  hufflepuff: 'Hard Work · Loyalty · Patience · Fairness',
}

// Yeni soru / sonuç ekranı açılınca başlığa odaklan → klavye ve ekran okuyucu kullanıcıları
// yeni içeriğin başından devam eder. Bileşen dışında tanımlı → yalnızca ilk eklenişte çalışır.
// Başlık ekranda görünmüyorsa (ör. mobilde) tarayıcı onu görünür alana kaydırır; scroll-mt-28 navbar'ın altında kalmasını önler.
const focusOnMount = (element) => element?.focus()

// =========================================================
// Sayfa: /sorting-hat
// =========================================================
function SortingHatPage() {
  // ---------- Durum (state) ----------
  const [hasStarted, setHasStarted] = useState(false)                           // giriş ekranı mı, test mi?
  const [currentIndex, setCurrentIndex] = useState(0)                           // kaçıncı sorudayız? (0'dan başlar)
  const [answers, setAnswers] = useState(() => QUESTIONS.map(() => null))       // her sorunun cevabı (ev id'si) ya da null
  const [scores, setScores] = useState(EMPTY_SCORES)                            // her evin puanı
  const [isComplete, setIsComplete] = useState(false)                           // test bitti mi?
  const [introPlaying, setIntroPlaying] = useState(true)
  const [isThinking, setIsThinking] = useState(false)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (!isThinking) return undefined
    const timer = window.setTimeout(() => {
      setIsThinking(false)
      setIsComplete(true)
    }, THINKING_MS)
    return () => window.clearTimeout(timer)
  }, [isThinking])

  const question = QUESTIONS[currentIndex]
  const selected = answers[currentIndex] // bu soruda seçilmiş cevap (geri gelince korunur)
  const isLastQuestion = currentIndex === QUESTIONS.length - 1
  const [expression, questionCue] = QUESTION_CUES[currentIndex]
  const house = isComplete ? findHouseById(getWinningHouse(scores, answers)) : null
  const opening = !hasStarted && introPlaying && !reducedMotion
  const phase = house ? 'result' : isThinking ? 'thinking' : hasStarted ? 'quiz' : opening ? 'intro' : 'welcome'
  const cue = phase === 'quiz' ? questionCue : phase === 'thinking' ? 'Well now… there is more than one path before you.' : null

  // ---------- Cevap seçme ----------
  // Yeni seçilen eve +1. Bu soruda daha önce başka bir cevap seçilmişse o evden -1
  // (kullanıcı geri dönüp fikrini değiştirdiğinde puan iki kez sayılmasın).
  const handleSelect = (house) => {
    const previous = answers[currentIndex]
    if (previous === house) return

    setScores((current) => {
      const next = { ...current, [house]: current[house] + 1 }
      if (previous) next[previous] = next[previous] - 1
      return next
    })
    setAnswers((current) => current.map((answer, index) => (index === currentIndex ? house : answer)))
  }

  const handleNext = () => {
    if (!isLastQuestion) {
      setCurrentIndex(currentIndex + 1)
    } else if (reducedMotion) {
      setIsComplete(true)
    } else {
      setIsThinking(true)
    }
  }

  const handleBack = () => setCurrentIndex(currentIndex - 1)

  // Her şeyi başa al ve doğrudan 1. soruyla başla
  const handleRestart = () => {
    setCurrentIndex(0)
    setAnswers(QUESTIONS.map(() => null))
    setScores(EMPTY_SCORES)
    setIsThinking(false)
    setIsComplete(false)
    setHasStarted(true)
  }

  return (
    <PageTransition>
      <section className="sorting-page mx-auto max-w-3xl px-4 pb-24 pt-8 sm:px-6 sm:pt-12">
        <SectionHeading as="h1" eyebrow="The Great Hall" title="The Sorting Hat">
          Seven questions to discover where you belong.
        </SectionHeading>

        <SortingStage
          phase={phase}
          expression={phase === 'quiz' ? expression : undefined}
          reaction={phase === 'quiz' ? `${currentIndex}-${selected}` : phase === 'welcome' ? 'intro' : phase}
          house={house}
          cue={cue}
        />

        {!hasStarted && <Intro playing={opening} setPlaying={setIntroPlaying} onStart={() => setHasStarted(true)} />}

        {phase === 'quiz' && (
          <div>
            <Progress current={currentIndex + 1} total={QUESTIONS.length} />

            <motion.div
              key={currentIndex}
              initial={reducedMotion ? false : { opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.35, ease }}
              className="sorting-question-card palette-nox mt-6 rounded-2xl bg-linear-to-b from-parchment to-[#d8c6a2] p-5 text-ink shadow-[0_24px_50px_-20px_rgb(0_0_0_/_0.9)] sm:p-8"
            >
              <p className="font-display text-xs uppercase tracking-[0.3em] text-burgundy">
                Question {currentIndex + 1}
              </p>
              <h2
                id="sorting-question"
                ref={focusOnMount}
                tabIndex={-1}
                className="mt-3 scroll-mt-28 text-2xl leading-snug text-ink outline-none sm:text-3xl"
              >
                {question.question}
              </h2>

              {/* Dört cevap: gerçek <button> → Tab ile gezilir, Enter/Boşluk ile seçilir */}
              <div role="group" aria-labelledby="sorting-question" className="mt-6 grid gap-3">
                {question.answers.map((answer, index) => {
                  const isSelected = selected === answer.house
                  return (
                    <button
                      key={answer.house}
                      type="button"
                      onClick={() => handleSelect(answer.house)}
                      aria-pressed={isSelected}
                      className={`sorting-answer flex items-start gap-4 rounded-xl border px-4 py-3.5 text-left text-lg leading-snug transition-colors duration-200 focus-visible:outline-burgundy sm:px-5 ${
                        isSelected
                          ? 'border-burgundy bg-burgundy/10 shadow-[inset_0_0_0_1px_var(--color-burgundy)]'
                          : 'border-umber/30 bg-white/25 hover:border-burgundy/50 hover:bg-white/45'
                      }`}
                    >
                      {isSelected && !reducedMotion && (
                        <span className="sorting-answer__magic" aria-hidden="true"><SortingParticles /></span>
                      )}
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-display text-xs ${
                          isSelected ? 'border-burgundy bg-burgundy text-parchment' : 'border-umber/50 text-umber'
                        }`}
                      >
                        {isSelected ? '✓' : LETTERS[index]}
                      </span>
                      <span>{answer.text}</span>
                    </button>
                  )
                })}
              </div>
            </motion.div>

            {/* Geri / İleri */}
            <div className="mt-8 flex items-center justify-between gap-4">
              {currentIndex > 0 ? (
                <Button variant="ghost" onClick={handleBack}>
                  ← Back
                </Button>
              ) : (
                <span />
              )}
              <Button onClick={handleNext} disabled={!selected} className="disabled:pointer-events-none disabled:opacity-40">
                {isLastQuestion ? 'Reveal My House' : 'Next →'}
              </Button>
            </div>
            {!selected && <p className="mt-3 text-right text-sm italic text-mist">Choose an answer to continue.</p>}
          </div>
        )}

        {isThinking && (
          <div className="sorting-thinking">
            <h2 ref={focusOnMount} tabIndex={-1} className="text-xl outline-none">The Hat is considering your answers</h2>
            <button type="button" className="sorting-intro__skip mt-2" onClick={() => {
              setIsThinking(false)
              setIsComplete(true)
            }}>Skip to result</button>
          </div>
        )}
        {house && <Result house={house} scores={scores} onRestart={handleRestart} />}
      </section>
    </PageTransition>
  )
}

// =========================================================
// Giriş ekranı
// =========================================================
function Intro({ playing, setPlaying, onStart }) {
  const start = useRef(null)
  const skip = useRef(null)

  useEffect(() => {
    if (!playing) return undefined
    const timer = window.setTimeout(() => {
      if (document.activeElement === skip.current) start.current?.focus()
      setPlaying(false)
    }, INTRO_MS)
    return () => window.clearTimeout(timer)
  }, [playing, setPlaying])

  return (
    <div className="sorting-intro" data-playing={playing}>
      <div className="sorting-intro__lore">
        <p>“I once belonged to Godric Gryffindor. All four founders enchanted me, and I carry a little of each of their minds.”</p>
        <p>“I sing at the Sorting, but now I’m listening. Your thoughts, character, talents and choices all have a say.”</p>
        <p>“Shall we begin? Seven questions, and you can change your answers as you go.”</p>
      </div>
      <div className="sorting-intro__actions">
        <Button ref={start} onClick={onStart}>Start Quiz</Button>
        <button
          ref={skip}

          type="button"
          className="sorting-intro__skip"

          hidden={!playing}
          onClick={() => {
            start.current?.focus()
            setPlaying(false)
          }}
        >Skip intro</button>
      </div>
    </div>
  )
}

// =========================================================
// İlerleme göstergesi: "Question 3 of 7" + çubuk
// =========================================================
function Progress({ current, total }) {
  return (
    <div>
      <div className="flex items-center justify-between font-display text-xs uppercase tracking-[0.25em] text-mist">
        <span>
          Question <span className="text-gold-light">{current}</span> of {total}
        </span>
        <span aria-hidden="true">{Math.round((current / total) * 100)}%</span>
      </div>
      <div
        role="progressbar"
        aria-label="Quiz progress"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={current}
        aria-valuetext={`Question ${current} of ${total}`}
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-walnut/70"
      >
        <div
          className="h-full rounded-full bg-linear-to-r from-gold to-gold-light transition-[width] duration-500"
          style={{ width: `${(current / total) * 100}%` }}
        />
      </div>
    </div>
  )
}

// =========================================================
// Sonuç ekranı — ev bilgileri houses.js'ten gelir
// =========================================================
function Result({ house, scores, onRestart }) {
  const reducedMotion = useReducedMotion()
  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease }}
      data-house={house.id}
      className="sorting-result palette-nox rounded-2xl px-5 py-9 text-center sm:px-12"
    >
      <div className="relative">
        <p className="font-display text-xs uppercase tracking-[0.35em] text-parchment/70">The Sorting Hat has spoken</p>

        <h2
          ref={focusOnMount}
          tabIndex={-1}
          className="mt-2 font-display text-3xl font-bold uppercase tracking-[0.08em] outline-none sm:text-5xl"
          style={{ color: house.colors.highlight }}
        >
          {house.name}!
        </h2>
        <div className="sorting-result__crest mt-2">
          {!reducedMotion && <SortingParticles house={house.id} />}
          {/* evin gerçek arması (şeffaf görsel, oranı korunur) */}
          <img
            src={houseCrestImage(house.id)}
            alt={`${house.name} crest`}
            width="640"
            height="715"
          />
        </div>

        <p className="mt-3 text-xl italic text-parchment/85">{RESULT_TRAITS[house.id]}</p>
        <p className="mx-auto mt-5 max-w-lg leading-relaxed text-parchment/80">{describeHouse(house)}</p>

        {/* Ev renkleri */}
        <div className="mt-6 inline-flex items-center gap-3 rounded-full border border-gold/25 bg-coal/70 px-4 py-2">
          <span aria-hidden="true" className="flex">
            <span className="h-5 w-5 rounded-full ring-2 ring-ink" style={{ background: house.colors.primary }} />
            <span className="-ml-1.5 h-5 w-5 rounded-full ring-2 ring-ink" style={{ background: house.colors.accent }} />
          </span>
          <span className="font-display text-[0.6rem] uppercase tracking-[0.25em] text-gold/70">Colours</span>
          <span className="text-parchment">{house.colorNames}</span>
        </div>

        {/* Puan tablosu: puanlama şeffaf olsun */}
        <dl className="mx-auto mt-8 grid max-w-md grid-cols-2 gap-2 sm:grid-cols-4">
          {houses.map((h) => (
            <div
              key={h.id}
              className={`rounded-lg border px-3 py-2 ${h.id === house.id ? 'border-gold/60 bg-gold/10' : 'border-gold/15'}`}
            >
              <dt className="font-display text-[0.6rem] uppercase tracking-[0.2em] text-mist">{h.name}</dt>
              <dd className="text-xl text-parchment">{scores[h.id]}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Button to={`/houses/${house.id}`}>Explore {house.name}</Button>
          <Button variant="ghost" onClick={onRestart}>
            Restart Quiz
          </Button>
        </div>
      </div>
    </motion.div>
  )
}

export default SortingHatPage
