"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";

type NewsPhotoContextValue = {
  activePhoto: number;
  setActivePhoto: (index1Based: number) => void;
};

const NewsPhotoContext = createContext<NewsPhotoContextValue>({
  activePhoto: 1,
  setActivePhoto: () => {},
});

export function NewsPhotoProvider({
  initialPhoto = 1,
  children,
}: {
  initialPhoto?: number;
  children: ReactNode;
}) {
  const [activePhoto, setActivePhotoState] = useState<number>(
    initialPhoto >= 1 ? initialPhoto : 1
  );

  const setActivePhoto = useCallback((nextIndex: number) => {
    const safe = nextIndex >= 1 ? nextIndex : 1;
    setActivePhotoState(safe);
    if (typeof window !== "undefined") {
      try {
        const url = new URL(window.location.href);
        if (safe > 1) url.searchParams.set("foto", String(safe));
        else url.searchParams.delete("foto");
        const nextUrl = `${url.pathname}${url.search}${url.hash}`;
        window.history.replaceState(null, "", nextUrl);
      } catch {
        // noop
      }
    }
  }, []);

  return (
    <NewsPhotoContext.Provider value={{ activePhoto, setActivePhoto }}>
      {children}
    </NewsPhotoContext.Provider>
  );
}

export function useNewsActivePhoto() {
  return useContext(NewsPhotoContext);
}
