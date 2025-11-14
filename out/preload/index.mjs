import { ipcRenderer as i, contextBridge as d } from "electron";
import { electronAPI as s } from "@electron-toolkit/preload";
const p = {};
if (process.contextIsolated)
  try {
    let r = function(n, o, e) {
      return `${n}_${o}_${e}`;
    };
    const l = /* @__PURE__ */ new Map();
    i.on(
      "download-progress",
      (n, { fileId: o, messageId: e, chatId: t, downloadedSize: c, totalSize: a }) => {
        l.get(r(o, e, t))?.onProgress({ downloadedSize: c, totalSize: a });
      }
    ), d.exposeInMainWorld("electron", {
      downloadFile: ({ url: n, fileId: o, messageId: e, chatId: t, fileName: c }, a) => (l.set(r(o, e, t), { onProgress: a }), i.invoke("download-file", { url: n, fileName: c, fileId: o, messageId: e, chatId: t }).finally(() => l.delete(r(o, e, t)))),
      downloadCancel: ({ fileId: n, messageId: o, chatId: e }) => {
        i.send("download-cancel", { fileId: n, messageId: o, chatId: e }), l.delete(r(n, o, e));
      },
      notifyClick: () => {
        i.invoke("notify-click");
      }
    }), d.exposeInMainWorld("api", p);
  } catch (r) {
    console.error(r);
  }
else
  window.electron = s, window.api = p;
