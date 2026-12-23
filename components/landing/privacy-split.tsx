const LOCAL_FEATURES = [
  "Local core, memory, and automation modules on your own hardware.",
  "Frigate NVR, ONVIF cameras, and Jablotron JA-100 over your local network.",
  "Ollama as an optional local model path.",
] as const;

const OPTIONAL_FEATURES = [
  "Cloud providers send a request off your network only when you configure one.",
  "MCP tools connect external capabilities only when you enable them.",
  "Sensitive actions stay blocked until you explicitly approve them.",
] as const;

export function PrivacySplit() {
  return (
    <section
      id="local-first"
      className="scroll-mt-20 border-b border-hx-border bg-hx-bg"
    >
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="max-w-2xl">
          <p className="font-mono text-xs text-hx-muted">Local-first</p>
          <h2 className="mt-2 font-display text-2xl leading-tight font-semibold text-hx-ink sm:text-[32px]">
            What stays on your network
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-hx-muted">
            Conversation, memory, and automations run beside your own hardware.
            Cloud providers and connected tools stay off until you enable them.
          </p>
        </div>

        <div className="mt-8 grid gap-8 md:grid-cols-2">
          <div className="border-t border-hx-border pt-4">
            <h3 className="font-display text-base font-medium text-hx-ink">
              Runs locally
            </h3>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-hx-muted">
              {LOCAL_FEATURES.map((item) => (
                <li key={item} className="flex gap-3">
                  <span
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-hx-border-hover"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-hx-border pt-4">
            <h3 className="font-display text-base font-medium text-hx-ink">
              Only when you choose
            </h3>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-hx-muted">
              {OPTIONAL_FEATURES.map((item) => (
                <li key={item} className="flex gap-3">
                  <span
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-hx-border-hover"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="mt-8 text-xs leading-relaxed text-hx-muted">
          The website itself does not connect to your devices or call a model.
        </p>
      </div>
    </section>
  );
}
