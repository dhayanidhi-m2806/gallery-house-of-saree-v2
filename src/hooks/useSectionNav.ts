import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

/** Scrolls to a section on the home page, navigating there first when needed. */
export function useSectionNav() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  return useCallback(
    (id: string) => {
      if (pathname === '/') document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      else navigate('/', { state: { scrollTo: id } });
    },
    [pathname, navigate],
  );
}
