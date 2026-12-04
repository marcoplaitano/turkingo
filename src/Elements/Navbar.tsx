import '../style/Navbar.css'

import { usePage } from '../context/PageContext';

import Title from './Title';

interface PropsNavbar {
  streakNum: number | null;
  streakFrozen: boolean | null;
}

export default function Navbar({ streakNum, streakFrozen }: PropsNavbar) {
  const { currentPage, setCurrentPage } = usePage();

  const navItems = ["Exercise", "Data", "About", "Settings"] as const;

  return (
    <header>
      <Title streakNum={streakNum} streakFrozen={streakFrozen} />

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
