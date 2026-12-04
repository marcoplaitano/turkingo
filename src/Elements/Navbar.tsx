import '../style/Navbar.css'

import { usePage } from '../context/PageContext';

import Title from './Title';

interface PropsNavbar {
  streakTitle: number;
}

export default function Navbar({ streakTitle }: PropsNavbar) {
  const { currentPage, setCurrentPage } = usePage();

  const navItems = ["Exercise", "Data", "About"] as const;

  return (
    <header>
      <Title streakTitle={streakTitle} />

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
