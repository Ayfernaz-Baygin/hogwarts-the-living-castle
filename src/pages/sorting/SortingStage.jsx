import SortingHatCharacter from './SortingHatCharacter'

const CANDLES = [
  [11, 44, 0.2], [19, 24, 0.7], [26, 53, 1.1], [33, 18, 0.5],
  [67, 18, 0.6], [74, 53, 1.2], [81, 24, 0.8], [89, 44, 0.3],
]

const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  '--spark-x': `${10 + ((i * 37) % 81)}%`,
  '--spark-y': `${16 + ((i * 29) % 70)}%`,
  '--spark-drift': `${(i % 2 ? 1 : -1) * (18 + (i * 7) % 58)}px`,
  '--spark-rise': `-${38 + (i * 13) % 88}px`,
  '--spark-delay': `${(i % 7) * 0.085}s`,
}))

const PARTICLE_ART = {
  gryffindor: <path d="M5 0c2 5 5 6 4 9C8 13 1 13 1 8c0-3 4-5 4-8Z" fill="currentColor" />,
  slytherin: <path d="M7 1C2-1 0 4 4 6c5 2 7 4 3 5-2 1-5 0-6-2" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />,
  ravenclaw: <path d="M1 11 3 4 11 0 8 8 1 11Zm0 0 7-7M3 8l4-1M4 6l1-2" fill="none" stroke="currentColor" strokeWidth="1.15" />,
  hufflepuff: <circle cx="6" cy="6" r="3.4" fill="currentColor" />,
}

export function SortingParticles({ house }) {
  return (
    <span className="sorting-particles" aria-hidden="true">
      {PARTICLES.map((style, i) => (
        <svg key={i} viewBox="0 0 12 12" style={style}>
          {(i % 3 !== 0 && PARTICLE_ART[house]) || <path d="M6 0l1.4 4.6L12 6 7.4 7.4 6 12 4.6 7.4 0 6l4.6-1.4Z" fill="currentColor" />}
        </svg>
      ))}
    </span>
  )
}

function SortingStage({ phase, expression, reaction, house, cue }) {
  return (
    <figure className="sorting-stage" data-phase={phase} data-expression={expression} data-house={house?.id}>
      <div className="sorting-stage__scene">
        <div className="sorting-stage__arches" aria-hidden="true">
          <i /><i /><i /><i /><i />
        </div>
        <div className="sorting-stage__candles" aria-hidden="true">
          {CANDLES.map(([x, y, delay]) => (
            <i key={x} style={{ left: `${x}%`, top: `${y}%`, '--candle-delay': `${delay}s` }} />
          ))}
        </div>
        <div className="sorting-stage__light" />
        <div className="sorting-stage__stand" />
        <div className="sorting-stage__character">
          <div className="sorting-stage__pose" key={reaction}>
            <SortingHatCharacter />
          </div>
        </div>
        {(phase === 'thinking' || phase === 'result') && <SortingParticles house={house?.id} />}
      </div>
      {cue && <figcaption key={cue} className="sorting-stage__cue">{cue}</figcaption>}
    </figure>
  )
}

export default SortingStage
