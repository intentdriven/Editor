import { productName } from "../src-tauri/tauri.conf.json";

export const APP_NAME = productName;
/** What the sidebar says beside the name, so nobody mistakes this for finished. */
export const RELEASE_STAGE = "Experimental";
export const QUIT_LABEL = `Quit ${APP_NAME}`;

/** Vite serves the editing template in development and emits it in releases. */
export function appWindowTitle(html: string): string {
  return html.replace("<title>Editor</title>", `<title>${APP_NAME}</title>`);
}
