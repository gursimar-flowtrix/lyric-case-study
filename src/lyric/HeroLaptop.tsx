/* Mockup 1 (Figma pPV6RlOnbIKeIiU2nTQKH7, 13:2311): the laptop photo, with
   the live lyric.tech hero playing on its screen (its cubes light up in turn). */

const img = (n: string) => `./img/lyric/${n}`

export default function HeroLaptop() {
  return (
    <figure className="ly-shot wide ly-laptop">
      <img className="ly-laptop-bg" src={img('hero-laptop.webp')} alt="Lyric homepage on a laptop: The Platform Supply Chains Decide On" decoding="async" />
      <div className="ly-laptop-screen">
        <video src={img('hero-screen.mp4')} poster={img('hero-screen.webp')} autoPlay muted loop playsInline aria-hidden />
      </div>
    </figure>
  )
}
