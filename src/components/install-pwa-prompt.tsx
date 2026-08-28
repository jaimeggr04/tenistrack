"use client";

import { useEffect, useState } from "react";
import { Download, Share, X } from "lucide-react";

const DISMISS_KEY = "tenistrack-install-dismissed";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function isStandalone(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    // iOS Safari's own flag for "launched from home screen"
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function isIos(): boolean {
  return /iphone|ipad|ipod/i.test(window.navigator.userAgent);
}

export function InstallPwaPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showIosHint, setShowIosHint] = useState(false);
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    if (isStandalone() || localStorage.getItem(DISMISS_KEY) === "1") return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- depends on window.matchMedia/localStorage, unknowable during SSR
    setDismissed(false);

    if (isIos()) {
      setShowIosHint(true);
      return;
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  function dismiss() {
    localStorage.setItem(DISMISS_KEY, "1");
    setDismissed(true);
  }

  async function install() {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") dismiss();
    setDeferredPrompt(null);
  }

  if (dismissed || (!deferredPrompt && !showIosHint)) return null;

  return (
    <div className="mx-auto flex w-full max-w-5xl items-center gap-3 px-4 py-2.5 text-sm">
      <div className="flex flex-1 items-center gap-3 rounded-xl border border-border-line bg-surface px-3.5 py-2.5">
        {showIosHint ? (
          <>
            <Share size={16} className="shrink-0 text-clay" />
            <p className="flex-1 text-text-muted">
              Instala TenisTrack: toca <span className="font-medium text-foreground">Compartir</span> y luego{" "}
              <span className="font-medium text-foreground">Añadir a pantalla de inicio</span>.
            </p>
          </>
        ) : (
          <>
            <Download size={16} className="shrink-0 text-clay" />
            <p className="flex-1 text-text-muted">Instala TenisTrack para abrirla como una app.</p>
            <button
              type="button"
              onClick={() => void install()}
              className="shrink-0 rounded-full bg-clay px-3 py-1.5 text-xs font-semibold text-chalk"
            >
              Instalar
            </button>
          </>
        )}
        <button
          type="button"
          onClick={dismiss}
          aria-label="Descartar"
          className="shrink-0 text-text-muted hover:text-foreground"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
