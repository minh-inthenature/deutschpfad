import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';

interface StackEntry {
  id: string;
  handler: () => void;
}

interface BackNavigationContextValue {
  register: (id: string, handler: () => void) => void;
  unregister: (id: string) => void;
}

const BackNavigationContext = createContext<BackNavigationContextValue | null>(null);

const BackNavigationActiveContext = createContext(true);

export function useBackNavigationScope() {
  return useContext(BackNavigationActiveContext);
}

export function BackNavigationScope({ active, children }: {
  active: boolean;
  children: React.ReactNode;
}) {
  const parentActive = useContext(BackNavigationActiveContext);
  return (
    <BackNavigationActiveContext.Provider value={parentActive && active}>
      {children}
    </BackNavigationActiveContext.Provider>
  );
}

interface BackNavigationProviderProps {
  activeTab: string;
  onGoHome: () => void;
  children: React.ReactNode;
}

export const BackNavigationProvider: React.FC<BackNavigationProviderProps> = ({
  activeTab,
  onGoHome,
  children,
}) => {
  const stackRef = useRef<StackEntry[]>([]);
  const activeTabRef = useRef(activeTab);
  const onGoHomeRef = useRef(onGoHome);
  const lastExitAttemptRef = useRef(0);
  const exitToastTimerRef = useRef<number | null>(null);
  const hasHistoryTrapRef = useRef(false);
  const [showExitToast, setShowExitToast] = useState(false);

  activeTabRef.current = activeTab;
  onGoHomeRef.current = onGoHome;

  const syncWebHistoryTrap = useCallback(() => {
    if (Capacitor.isNativePlatform()) return;
    const needsTrap = stackRef.current.length > 0 || activeTabRef.current !== 'home';
    if (needsTrap && !hasHistoryTrapRef.current) {
      try {
        window.history.pushState({ dpBackTrap: true }, '');
        hasHistoryTrapRef.current = true;
      } catch {
        // Ignore restricted history environments
      }
    }
  }, []);

  useEffect(() => {
    syncWebHistoryTrap();
  }, [activeTab, syncWebHistoryTrap]);

  const register = useCallback(
    (id: string, handler: () => void) => {
      const existingIdx = stackRef.current.findIndex((entry) => entry.id === id);
      if (existingIdx !== -1) {
        stackRef.current[existingIdx] = { id, handler };
      } else {
        stackRef.current.push({ id, handler });
      }
      syncWebHistoryTrap();
    },
    [syncWebHistoryTrap],
  );

  const unregister = useCallback((id: string) => {
    stackRef.current = stackRef.current.filter((entry) => entry.id !== id);
  }, []);

  const triggerBack = useCallback(() => {
    // 1. Pop and invoke only the topmost LIFO handler
    if (stackRef.current.length > 0) {
      const top = stackRef.current.pop();
      if (top) {
        top.handler();
      }
      window.setTimeout(() => {
        syncWebHistoryTrap();
      }, 0);
      return;
    }

    // 2. If stack is empty and not on Home tab, return to Home
    if (activeTabRef.current !== 'home') {
      onGoHomeRef.current();
      return;
    }

    // 3. On Home with empty stack: require double back within 2 seconds to exit
    const now = Date.now();
    if (now - lastExitAttemptRef.current < 2000) {
      if (exitToastTimerRef.current !== null) {
        window.clearTimeout(exitToastTimerRef.current);
        exitToastTimerRef.current = null;
      }
      setShowExitToast(false);
      lastExitAttemptRef.current = 0;
      if (Capacitor.isNativePlatform()) {
        void CapApp.exitApp();
      }
      return;
    }

    lastExitAttemptRef.current = now;
    setShowExitToast(true);
    if (exitToastTimerRef.current !== null) {
      window.clearTimeout(exitToastTimerRef.current);
    }
    exitToastTimerRef.current = window.setTimeout(() => {
      exitToastTimerRef.current = null;
      setShowExitToast(false);
    }, 2000);
  }, [syncWebHistoryTrap]);

  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      const handlePromise = CapApp.addListener('backButton', () => {
        triggerBack();
      });
      return () => {
        void handlePromise.then((handle) => handle.remove());
      };
    }

    const onPopState = () => {
      hasHistoryTrapRef.current = false;
      triggerBack();
    };
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
    };
  }, [triggerBack]);

  useEffect(() => {
    return () => {
      if (exitToastTimerRef.current !== null) {
        window.clearTimeout(exitToastTimerRef.current);
      }
    };
  }, []);

  const value = useMemo(() => ({ register, unregister }), [register, unregister]);
  return (
    <BackNavigationContext.Provider value={value}>
      {children}
      {showExitToast && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed right-0 bottom-20 left-0 z-[100] flex justify-center px-4"
        >
          <div className="rounded-full bg-slate-950/90 px-4 py-2 text-xs font-bold text-white shadow-lg backdrop-blur-xs">
            Swipe back again to exit
          </div>
        </div>
      )}
    </BackNavigationContext.Provider>
  );
};

/**
 * Registers a LIFO back handler while `isActive` is true.
 * Automatically removes the handler when `isActive` becomes false or on unmount.
 */
export function useBackHandler(isActive: boolean, onBack: () => void): void {
  const ctx = useContext(BackNavigationContext);
  const scopeActive = useBackNavigationScope();
  const id = useId();
  const onBackRef = useRef(onBack);
  onBackRef.current = onBack;

  useEffect(() => {
    if (!ctx || !isActive || !scopeActive) return;
    ctx.register(id, () => onBackRef.current());
    return () => {
      ctx.unregister(id);
    };
  }, [ctx, isActive, scopeActive, id]);
}
