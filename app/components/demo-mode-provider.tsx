"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

const DEMO_MODE_KEY = "fellas-demo-mode";
const DEMO_FOLLOWS_KEY = "fellas-demo-followed-creators";
const creatorSlugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

type DemoModeContextValue = {
  isDemoMode: boolean;
  isHydrated: boolean;
  followedCreatorSlugs: string[];
  storageError: string | null;
  isFollowing: (creatorSlug: string) => boolean;
  toggleFollow: (creatorSlug: string) => void;
  enterDemoMode: () => void;
  exitDemoMode: () => void;
};

const DemoModeContext = createContext<DemoModeContextValue | null>(null);

function parseFollowedCreators(value: string | null) {
  if (!value) return [];

  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return [
      ...new Set(
        parsed.filter(
          (slug): slug is string =>
            typeof slug === "string" && creatorSlugPattern.test(slug),
        ),
      ),
    ];
  } catch {
    return [];
  }
}

export function DemoModeProvider({ children }: { children: ReactNode }) {
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);
  const [followedCreatorSlugs, setFollowedCreatorSlugs] = useState<string[]>(
    [],
  );
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    const hydrationTimer = window.setTimeout(() => {
      try {
        setIsDemoMode(localStorage.getItem(DEMO_MODE_KEY) === "true");
        setFollowedCreatorSlugs(
          parseFollowedCreators(localStorage.getItem(DEMO_FOLLOWS_KEY)),
        );
      } catch {
        setStorageError("Demo preferences could not be read from this browser.");
      } finally {
        setIsHydrated(true);
      }
    }, 0);

    function syncStorage(event: StorageEvent) {
      if (event.key === null || event.key === DEMO_MODE_KEY) {
        setIsDemoMode(event.newValue === "true");
      }
      if (event.key === null || event.key === DEMO_FOLLOWS_KEY) {
        setFollowedCreatorSlugs(parseFollowedCreators(event.newValue));
      }
    }

    window.addEventListener("storage", syncStorage);
    return () => {
      window.clearTimeout(hydrationTimer);
      window.removeEventListener("storage", syncStorage);
    };
  }, []);

  const enterDemoMode = useCallback(() => {
    setIsDemoMode(true);
    try {
      localStorage.setItem(DEMO_MODE_KEY, "true");
      setStorageError(null);
    } catch {
      setStorageError("Demo Mode could not be saved in this browser.");
    }
  }, []);

  const exitDemoMode = useCallback(() => {
    setIsDemoMode(false);
    try {
      localStorage.removeItem(DEMO_MODE_KEY);
      setStorageError(null);
    } catch {
      setStorageError("Demo Mode could not be cleared from this browser.");
    }
  }, []);

  const toggleFollow = useCallback(
    (creatorSlug: string) => {
      if (!creatorSlugPattern.test(creatorSlug)) {
        throw new Error("A valid creator profile is required to follow.");
      }
      if (!isHydrated || !isDemoMode) return;

      const next = followedCreatorSlugs.includes(creatorSlug)
        ? followedCreatorSlugs.filter((slug) => slug !== creatorSlug)
        : [...followedCreatorSlugs, creatorSlug];
      setFollowedCreatorSlugs(next);

      try {
        localStorage.setItem(DEMO_FOLLOWS_KEY, JSON.stringify(next));
        setStorageError(null);
      } catch {
        setStorageError("Your demo follows could not be saved in this browser.");
      }
    },
    [followedCreatorSlugs, isDemoMode, isHydrated],
  );

  const isFollowing = useCallback(
    (creatorSlug: string) => followedCreatorSlugs.includes(creatorSlug),
    [followedCreatorSlugs],
  );

  const value = useMemo(
    () => ({
      isDemoMode,
      isHydrated,
      followedCreatorSlugs,
      storageError,
      isFollowing,
      toggleFollow,
      enterDemoMode,
      exitDemoMode,
    }),
    [
      enterDemoMode,
      exitDemoMode,
      followedCreatorSlugs,
      isDemoMode,
      isFollowing,
      isHydrated,
      storageError,
      toggleFollow,
    ],
  );

  return (
    <DemoModeContext.Provider value={value}>
      {children}
    </DemoModeContext.Provider>
  );
}

export function useDemoMode() {
  const context = useContext(DemoModeContext);
  if (!context) {
    throw new Error("useDemoMode must be used within DemoModeProvider.");
  }
  return context;
}
