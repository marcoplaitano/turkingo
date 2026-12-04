import '../style/PageAbout.css'

import { MAX_STREAK_FREEZES } from "../globals";

interface PropsPageAbout {
  username: string;
  streakNum: number | null;
  numFreezes: number | null;
}

export default function PageAbout({ username, streakNum, numFreezes }: PropsPageAbout) {
  return (
    <>
      <main>
        <article id="article-about">
          {username && <p>Hi, {username}!</p>}
          <p>
            Complete at least one lesson per day to increase your streak.<br />
            For every lesson with 70% or more accuracy, you earn a streak freeze.
          </p>
          {streakNum !== null && numFreezes !== null &&
            <p>
              Right now, your streak is 🔥{streakNum} and you have {numFreezes}/{MAX_STREAK_FREEZES} freezes left.
            </p>
          }

          <hr />
          <h2>Author</h2>
          <p>Marco Plaitano</p>

        </article>
      </main >
    </>
  );
}
