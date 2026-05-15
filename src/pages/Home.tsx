import heroShot from '../assets/hero-shot.png'

type Score = {
  id: number
  guest: string
  guestCity: string
  guestScore: number
  home: string
  homeCity: string
  homeScore: number
}

const scores: Score[] = [
  { id: 1, guest: 'Warriors', guestCity: 'Golden State', guestScore: 100, home: 'Lakers', homeCity: 'Los Angeles', homeScore: 101 },
  { id: 2, guest: 'Celtics', guestCity: 'Boston', guestScore: 118, home: 'Knicks', homeCity: 'New York', homeScore: 112 },
  { id: 3, guest: 'Mavericks', guestCity: 'Dallas', guestScore: 96, home: 'Suns', homeCity: 'Phoenix', homeScore: 103 },
  { id: 4, guest: 'Nuggets', guestCity: 'Denver', guestScore: 109, home: 'Heat', homeCity: 'Miami', homeScore: 105 },
  { id: 5, guest: 'Bucks', guestCity: 'Milwaukee', guestScore: 114, home: 'Clippers', homeCity: 'LA', homeScore: 116 },
]

function Home() {
  return (
    <main className="min-h-295 bg-court-black pt-[100px]">
      <section className="mx-auto max-w-[1532px]">
        <Hero />
        <ScoreCarousel />
      </section>
    </main>
  )
}

function Hero() {
  return (
    <section className="relative overflow-hidden rounded-b-[48px] bg-linear-to-r from-court-panelSoft via-court-panel to-court-panelSoft lg:rounded-[48px]">
      <div className="grid min-h-[500px] grid-cols-1 lg:grid-cols-[36%_64%]">
        <div className="relative z-10 flex flex-col justify-center px-7 py-10 sm:px-10 lg:px-7">
          <h1 className="max-w-[550px] font-display text-[clamp(3.05rem,4.7vw,4.55rem)] font-bold leading-[1.1] text-white">
            Kevin Durant buries the Bucks!
          </h1>
          <p className="mt-6 max-w-[460px] text-[clamp(1.2rem,2vw,1.8rem)] leading-tight text-zinc-400">
            Kevin Durant hits a game-winning three.
          </p>
          <div className="mt-7 flex flex-wrap gap-7">
            <button className="rounded-[10px] bg-court-orange px-7 py-4 text-[clamp(1.35rem,2.2vw,2rem)] font-medium text-white transition hover:bg-orange-400" type="button">
              Details
            </button>
            <button className="rounded-[10px] bg-court-blue px-7 py-4 text-[clamp(1.35rem,2.2vw,2rem)] font-medium text-white transition hover:bg-blue-800" type="button">
              Join Discussion
            </button>
          </div>
        </div>

        <div className="relative min-h-[320px] overflow-hidden rounded-t-[42px] lg:min-h-full lg:rounded-l-[20px] lg:rounded-r-[42px]">
          <img className="h-full w-full object-cover" src={heroShot} />
          <div className="pointer-events-none absolute inset-0 bg-black/10" />
        </div>
      </div>
    </section>
  )
}

function ScoreCarousel() {
  return (
    <section className="mt-24 overflow-hidden pb-16" id="scores">
      <div className="scrollbar-none flex snap-x gap-[88px] overflow-x-auto px-2 pb-6 sm:px-8 md:px-12 lg:px-2">
        {scores.map((score) => (
          <ScoreCard key={score.id} score={score} />
        ))}
      </div>
    </section>
  )
}

function ScoreCard({ score }: { score: Score }) {
  return (
    <article className="min-h-[268px] min-w-[336px] snap-start rounded-[48px] bg-gradient-to-br from-court-panelSoft to-court-panel px-14 py-6 text-white">
      <h2 className="mb-5 text-[36px] font-light leading-none">Final</h2>
      <TeamLine city={score.guestCity} color="bg-court-green" name={score.guest} score={score.guestScore} />
      <TeamLine city={score.homeCity} color="bg-court-magenta" name={score.home} score={score.homeScore} />
    </article>
  )
}

export interface TeamInfo {
  city: string;
  color: string;
  name: string;
  score: number;
}

function TeamLine({city, color, name, score}: TeamInfo) {
  return (
    <div className="grid grid-cols-[72px_1fr_auto] items-center gap-5 py-2">
      <div className={`h-[72px] w-[72px] rounded-full ${color}`} />
      <div className="min-w-0 leading-tight">
        <p className="truncate text-[10px] text-zinc-400">{city}</p>
        <p className="truncate text-[22px] text-white">{name}</p>
      </div>
      <p className="text-[28px] font-light">{score}</p>
    </div>
  )
}

export default Home
