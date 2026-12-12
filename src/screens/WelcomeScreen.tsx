import Icon from "../components/Icon";
import { BRAND } from "../config/brand";
import { completeOnboarding } from "../lib/onboarding";

// Cold open — a no-login first session. The primary action enters the app home.
import { useNavigate } from "react-router-dom";

export default function WelcomeScreen() {
  const navigate = useNavigate();

  function enterApp() {
    completeOnboarding();
    navigate("/arcade?mode=progressive&start=1", { replace: true });
  }

  return (
    <main className="grid min-h-screen place-items-center bg-paper p-8">
      <section className="flex w-full max-w-sm animate-pop-in flex-col items-center gap-6 text-center">
        <div className="relative grid h-[164px] w-[164px] place-items-center overflow-hidden rounded-full bg-primary shadow-card-lg">
          <span className="wl-dots absolute inset-0" />
          <Icon name="globe" size={92} className="relative text-onPrimary opacity-95" strokeWidth={1.4} />
        </div>

        <div>
          <h1 className="font-display text-[44px] font-semibold leading-none text-ink">{BRAND.name}</h1>
          <p className="mt-2 text-sm font-bold uppercase tracking-[0.06em] text-accentDeep">
            Learn every flag. Remember them.
          </p>
        </div>

        <p className="text-balance text-[19px] font-medium leading-snug text-ink">
          Four focused stages introduce 50 flags at a time, while smart repetition brings mistakes back until they stick.
        </p>

        <button
          onClick={enterApp}
          className="btn-primary w-full"
        >
          <Icon name="flag" size={20} /> Start learning flags
        </button>
        <p className="text-[15px] font-medium text-muted">no sign-up · short focused rounds</p>
        <button onClick={() => navigate("/daily")} className="btn-ghost">
          Try today&apos;s challenge
        </button>
      </section>
    </main>
  );
}
