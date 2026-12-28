import { createContext, useContext } from 'react';

export const CurtainContext = createContext({
  navigateWithCurtain: () => {},
  isTransitioning: false,
});

export const useCurtainNavigate = () => useContext(CurtainContext);
