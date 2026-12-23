import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import App, { router } from "./app/App";
import { InitialContent, type PublishedSnapshot } from "./cms/cmsContent";
import { ServiceDetail } from "./app/publicRouteModules";
import { routePath } from "./app/routing/publicPath";
import "./styles/index.css";

function Site({ initial }: { initial: PublishedSnapshot | null }) {
  const [data, setData] = useState(initial);
  // An abridged initial snapshot must never substitute for a later navigation.
  useEffect(() => { setData(null); }, []);
  return <InitialContent.Provider value={data}><App /></InitialContent.Provider>;
}

async function start() {
  const root = document.getElementById("root")!;
  const script = document.getElementById("public-snapshot");
  let initial = null;
  if (script) {
    try { initial = JSON.parse(script.textContent ?? ""); } catch { /* The CMS reader can recover. */ }
    script.remove();
    // Leave the usable server document in place while the current page bundle loads.
    if (!router.state.initialized) await new Promise<void>(resolve => {
      const unsubscribe = router.subscribe(state => {
        if (state.initialized) { unsubscribe(); resolve(); }
      });
    });
    if (routePath(location.pathname).startsWith("/services/")) await ServiceDetail.preload().catch(() => {});
    delete root.dataset.prerendered;
  }
  createRoot(root).render(<Site initial={initial} />);
}

void start();

