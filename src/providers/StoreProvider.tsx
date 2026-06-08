import { useBaseStore } from "@/hooks/store.hook";
import { type ReactNode, useEffect, useState } from "react";

interface StoreProviderProps {
  children: ReactNode;
  loadingComponent?: ReactNode;
}

export function StoreProvider({ children, loadingComponent }: StoreProviderProps) {
  const [isHydrated, setIsHydrated] = useState(false);

  useBaseStore();

  useEffect(() => {
    const unsubHydrate = useBaseStore.persist.onHydrate(() => setIsHydrated(false));
    const unsubFinishHydration = useBaseStore.persist.onFinishHydration(() => setIsHydrated(true));

    setIsHydrated(useBaseStore.persist.hasHydrated());

    return () => {
      unsubHydrate();
      unsubFinishHydration();
    };
  }, []);

  if (!isHydrated) {
    return loadingComponent || null;
  }

  return children;
}
