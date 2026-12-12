import { Suspense, useEffect, useLayoutEffect, useRef } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import AdConsentBanner from "./ads/AdConsentBanner";
import SignInModal from "./auth/SignInModal";
import AppFooter from "./components/AppFooter";
import BottomNav from "./components/BottomNav";
import SideRail from "./components/SideRail";
import Toast from "./components/Toast";
import { hasCompletedOnboarding } from "./lib/onboarding";
import { hasAppChrome } from "./navigation/appNavigation";
import { useGame } from "./state/GameProvider";

export default function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const welcomeChecked = useRef(false);
  const scrollContainer = useRef<HTMLElement>(null);
  const { progress, loading, toast, signInOpen, setSignInOpen } = useGame();
  const showChrome = hasAppChrome(location.pathname);
  const wide = location.pathname === "/";

  useEffect(() => {
    if (welcomeChecked.current || loading || location.pathname !== "/") return;
    welcomeChecked.current = true;
    const hasProgress = progress.xp || progress.completedLessonIds.length || Object.keys(progress.review).length;
    if (!hasProgress && !hasCompletedOnboarding()) navigate("/welcome", { replace: true });
  }, [loading, location.pathname, navigate, progress]);

  useLayoutEffect(() => {
    if (scrollContainer.current) scrollContainer.current.scrollTop = 0;
  }, [location.key]);

  return (
    <div className="min-h-screen bg-paper md:grid md:place-items-start">
      <Toast message={toast} />
      <SignInModal open={signInOpen} onClose={() => setSignInOpen(false)} />
      <AdConsentBanner />
      <div className={`mx-auto flex h-[100dvh] max-w-md flex-col bg-paper md:my-6 md:h-[calc(100dvh-3rem)] md:w-full md:max-w-2xl md:overflow-hidden md:rounded-[30px] md:border md:border-line md:shadow-soft ${
        showChrome ? "lg:m-0 lg:h-[100dvh] lg:max-w-none lg:flex-row lg:rounded-none lg:border-0 lg:shadow-none" : "lg:max-w-3xl"
      }`}>
        {!loading && showChrome && <SideRail />}
        <main ref={scrollContainer} className={`no-scrollbar flex-1 overflow-y-auto ${showChrome && !wide ? "lg:px-[max(0px,calc((100%-48rem)/2))]" : ""}`}>
          {loading ? (
            <div className="px-5 pt-4">
              <div className="h-3 w-32 animate-pulse rounded-full bg-surface2" />
            </div>
          ) : (
            <Suspense fallback={<div className="p-5"><div className="h-96 animate-pulse rounded-[24px] bg-surface2" /></div>}>
              <Outlet />
            </Suspense>
          )}
          {!loading && showChrome && <AppFooter />}
        </main>
        {!loading && showChrome && <BottomNav />}
      </div>
    </div>
  );
}
