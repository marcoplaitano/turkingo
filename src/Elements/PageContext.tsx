import { createContext, useContext, useState } from "react";
import type { Page } from "../globals";


interface PageContextType {
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
}

const PageContext = createContext<PageContextType | undefined>(undefined);

export function PageProvider({ children }: { children: React.ReactNode }) {
  const [currentPage, setCurrentPage] = useState<Page>('Exercise');

  return (
    <PageContext.Provider value={{ currentPage, setCurrentPage }}>
      {children}
    </PageContext.Provider>
  );
}

export function usePage() {
  const context = useContext(PageContext);

  if (!context) {
    throw new Error('usePage must be used within PageProvider');
  }

  return context;
}
