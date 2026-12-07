import { useEffect, useState } from 'react';

/** True on narrow screens, where floating panels would cover the map legend. */
export const useCompactViewport = () => {
  const [isCompact, setIsCompact] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(max-width: 600px)');
    const update = () => setIsCompact(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  return isCompact;
};
