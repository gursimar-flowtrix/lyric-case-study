import { motion } from 'framer-motion'

/* Testimonial card (Figma 3:12827), rebuilt as live text with the founder's
   name filled in and his portrait from lyric.tech on the right. */

const base = import.meta.env.BASE_URL
export default function Testimonial() {
  return (
    <motion.figure className="ly-tm"
      initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
      <div className="ly-tm-l">
        <img className="ly-tm-logo" src={`${base}img/lyric/lyric-logo-dark.png`} alt="Lyric" />
        <blockquote>“We had a fantastic experience working with the Flowtrix team to create a private web-app for our exclusive members’ community of top tech entrepreneurs.”</blockquote>
        <div className="ly-tm-stats">
          <div><span>Faster response cycle</span><b>2X</b></div>
          <div><span>Active user</span><b>32%</b></div>
        </div>
        <hr />
        <div className="ly-tm-who"><b>Ganesh Ramakrishna</b><span>Founder &amp; CEO, Lyric</span></div>
      </div>
      <div className="ly-tm-r">
        <img src={`${base}img/lyric/ganesh.png`} alt="Ganesh Ramakrishna, Founder & CEO of Lyric" loading="lazy" />
      </div>
    </motion.figure>
  )
}
