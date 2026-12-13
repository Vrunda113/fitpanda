import Image from "next/image";
import CastleRun from "@/components/CastleRun";

const BACKED = [
  "Padel", "Castle Run", "Kabaddi", "Football", "Box Cricket", "Pickleball",
  "Marathon", "Volleyball", "Basketball", "Corporate Games", "Badminton",
];

export default function Home() {
  return (
    <>
      <header className="nav" id="top">
        <a href="#top" aria-label="FitPanda home">
          <Image src="/brand/lockup.png" alt="FitPanda" width={640} height={150} preload />
        </a>
        <nav aria-label="Main">
          <a href="#run">Castle Run</a>
          <a href="#games">Games we back</a>
        </nav>
        <a className="btn sm" href="#join">Get sponsored</a>
      </header>
      <main>
        <CastleRun />
        <section className="games" id="games">
          <h2>Every game we back</h2>
          <p>Racquets, rackets, mud and mayhem. If it gets people moving and a crowd cheering, there is a good chance the panda is already on the shirt.</p>
          <ul>{BACKED.map((g) => <li key={g}>{g}</li>)}</ul>
        </section>
        <section className="join" id="join">
          <Image src="/brand/badge.png" alt="" width={220} height={220} />
          <div>
            <h2>Got a game? Let&rsquo;s back it.</h2>
            <p>Tell us about your tournament, league or one-off event. If it gets people off the sofa and onto the field, we want our panda on it.</p>
          </div>
        </section>
      </main>
      <footer>
        <Image src="/brand/lockup.png" alt="FitPanda" width={640} height={150} />
        <span>Design preview, sample copy.</span>
        <a href="#top">Back to top</a>
      </footer>
    </>
  );
}
