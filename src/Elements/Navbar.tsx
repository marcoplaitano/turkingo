import '../style/Navbar.css'

import { usePage } from '../context/PageContext';

import Title from './Title';

interface PropsNavbar {
  titleStreakNum: number | null;
  titleStreakFrozen: boolean | null;
}

export default function Navbar({ titleStreakNum, titleStreakFrozen }: PropsNavbar) {
  const { currentPage, setCurrentPage } = usePage();

  const navItems = ["Exercise", "Data", "About"] as const;

  return (
    <header>
      <Title titleStreakNum={titleStreakNum} titleStreakFrozen={titleStreakFrozen} />

      <nav>
        {navItems.map((item) => (
          <button
            key={item}
            onClick={() => setCurrentPage(item)}
            className={`navbar-item${currentPage === item ? ' navbar-curr-page' : ''}`}
          >
            {item}
          </button>
        ))}
      </nav>
    </header>
  );
}
