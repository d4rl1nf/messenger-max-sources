import {
  nativeImage as g,
  dialog as j,
  app as s,
  session as V,
  desktopCapturer as K,
  ipcMain as P,
  shell as q,
  Notification as Q,
  screen as X,
  BrowserWindow as Y,
  nativeTheme as Z,
  Tray as ee,
  Menu as te,
} from "electron";
import {
  is as L,
  electronApp as oe,
  optimizer as ne,
} from "@electron-toolkit/utils";
import * as d from "path";
import { join as se } from "path";
import { existsSync as B, createWriteStream as ie, unlink as N } from "fs";
import { get as ae } from "https";
import re from "electron-updater";
import $ from "electron-store";
import ce from "node:module";
const Pe = import.meta.filename,
  y = import.meta.dirname,
  Ue = ce.createRequire(import.meta.url),
  le = se(y, "../../resources/icon.png"),
  U = new $({
    name: "globalStore",
    clearInvalidConfig: !0,
  }),
  n = {
    has(t) {
      return U.has(t);
    },
    set(t, o) {
      U.set(t, o);
    },
    get(t) {
      return U.get(t);
    },
    delete(t) {
      return U.delete(t);
    },
  },
  W = new $(),
  { autoUpdater: l } = re;
let e,
  S,
  z = !1;
const de = g.createFromPath(
    d.resolve(y, "..", "..", "resources", "trayIconUnreadLightTemplate.png"),
  ),
  ue = g.createFromPath(
    d.resolve(y, "..", "..", "resources", "trayIconUnreadLightTemplate@2x.png"),
  ),
  F = g.createEmpty();
F.addRepresentation({
  scaleFactor: 1,
  buffer: de.toPNG(),
});
F.addRepresentation({
  scaleFactor: 2,
  buffer: ue.toPNG(),
});
const me = g.createFromPath(
    d.resolve(y, "..", "..", "resources", "trayIconLightTemplate.png"),
  ),
  fe = g.createFromPath(
    d.resolve(y, "..", "..", "resources", "trayIconLightTemplate@2x.png"),
  ),
  I = g.createEmpty();
I.addRepresentation({
  scaleFactor: 1,
  buffer: me.toPNG(),
});
I.addRepresentation({
  scaleFactor: 2,
  buffer: fe.toPNG(),
});
function J() {
  let t = {},
    o = !1,
    i = !1;
  try {
    ((t = n.has("window-bounds") ? JSON.parse(n.get("window-bounds")) : {}),
      (o = n.has("is-full-screen-mode") && n.get("is-full-screen-mode")),
      (i = n.has("is-maximized") && n.get("is-maximized")));
  } catch {}
  const f = X.getPrimaryDisplay(),
    { width: b, height: x } = f.workAreaSize;
  ((e = new Y({
    width: Math.min(b, 1280),
    height: Math.min(x, 1024),
    minHeight: 600,
    minWidth: 500,
    backgroundColor: Z.shouldUseDarkColors ? "#25262d" : "#ffffff",
    ...t,
    ...(process.platform === "linux" ? { icon: le } : {}),
    fullscreen: o,
    fullscreenable: !0,
    show: !1,
    autoHideMenuBar: !0,
    webPreferences: {
      sandbox: !1,
      preload: d.join(y, "../preload/index.mjs"),
    },
  })),
    n.get("is-maximized") && e.maximize(),
    e.on("ready-to-show", () => {
      e.show();
    }),
    e.on("show", () => {
      setTimeout(() => {
        e.focus();
      }, 200);
    }),
    e.webContents.setWindowOpenHandler((u) => {
      const a = u.url;
      try {
        new URL(a).protocol === "https:"
          ? q.openExternal(a)
          : console.warn(`Blocked unsafe URL: ${a}`);
      } catch {
        console.warn(`Invalid URL: ${a}`);
      }
      return { action: "deny" };
    }),
    s.on("open-url", (u, a) => {
      (u.preventDefault(), e.focus());
      try {
        M(a);
      } catch {}
    }),
    e.loadURL("https://web.max.ru", {
      extraHeaders: `pragma: no-cache
`,
    }),
    e.on("close", (u) => {
      (e.isFullScreen() ||
        n.set("window-bounds", JSON.stringify(e.getBounds())),
        z || (u.preventDefault(), e.hide()));
    }),
    i && e.maximize(),
    e.on("resized", () => {
      e.isFullScreen() || n.set("window-bounds", JSON.stringify(e.getBounds()));
    }),
    e.on("moved", () => {
      n.set("window-bounds", JSON.stringify(e.getBounds()));
    }),
    e.on("maximize", () => {
      (n.set("is-maximized", !0),
        n.set("window-bounds", JSON.stringify(e.getBounds())));
    }),
    e.on("unmaximize", () => {
      (n.set("is-maximized", !1),
        n.set("window-bounds", JSON.stringify(e.getBounds())));
    }),
    e.on("enter-full-screen", () => {
      n.set("is-full-screen-mode", !0);
    }),
    e.on("leave-full-screen", () => {
      n.set("is-full-screen-mode", !1);
    }),
    e.webContents.on("page-title-updated", (u, a) => {
      const r = a.match(/\d+/),
        p = r ? parseInt(r[0], 10) : 0;
      (s.dock?.setBadge(p ? p.toString() : ""), S.setImage(p ? F : I));
    }));
}
function pe() {
  S = new ee(I);
  const t = te.buildFromTemplate([
    {
      label: "Показать",
      click: () => {
        e.show();
      },
    },
    {
      label: "Выход",
      click: () => {
        ((z = !0), s.quit());
      },
    },
  ]);
  (S.setToolTip("MAX"),
    S.setContextMenu(t),
    S.on("click", () => {
      e.isVisible() || e.show();
    }));
}
function w(t) {
  L.dev &&
    new Q({
      title: t,
    }).show();
}
L.dev &&
  (l.on("checking-for-update", () => {
    w("Проверяем обновления...");
  }),
  l.on("update-available", () => {
    w("Доступно обновление");
  }),
  l.on("update-not-available", () => {
    w("Нет новых обновлений.");
  }),
  l.on("error", (t) => {
    w(("" + t).slice(0, 150));
  }),
  l.on("download-progress", (t) => {
    let o = "Download speed: " + t.bytesPerSecond;
    ((o = o + " - Downloaded " + t.percent + "%"),
      (o = o + " (" + t.transferred + "/" + t.total + ")"),
      w(o));
  }));
l.on("update-downloaded", () => {
  j.showMessageBox({
    type: "info",
    buttons: ["Обновить", "Позже"],
    title: "Обновление приложения",
    message: "Обновление приложения",
    detail:
      "Новая версия была загружена. Перезапустите приложение, чтобы применить обновления.",
  }).then((t) => {
    (n.set("lastUpdateCheckTime", Date.now()),
      t.response === 0 &&
        (n.set("lastUpdateCheckTime", Date.now()),
        (z = !0),
        setImmediate(() => {
          l.quitAndInstall();
        })));
  });
});
s.setAsDefaultProtocolClient("max");
s.whenReady().then(() => {
  (oe.setAppUserModelId("ru.oneme.electron"),
    V.defaultSession.setDisplayMediaRequestHandler(
      (t, o) => {
        K.getSources({ types: ["screen"] }).then((i) => {
          o({ video: i[0], audio: "loopback" });
        });
      },
      { useSystemPicker: !0 },
    ),
    s.on("browser-window-created", (t, o) => {
      ne.watchWindowShortcuts(o);
    }),
    J(),
    pe(),
    l.checkForUpdates(),
    n.set("lastUpdateCheckTime", Date.now()));
  try {
    const t = process.argv.find((o) => o.startsWith("max://"));
    t && M(t);
  } catch {}
  (setInterval(
    () => {
      Date.now() - (n.get("lastUpdateCheckTime") || 0) >= 24 * 60 * 60 * 1e3 &&
        l.checkForUpdates();
    },
    60 * 60 * 1e3,
  ),
    P.handle(
      "download-file",
      async (
        t,
        { url: o, fileId: i, messageId: f, chatId: b, fileName: x },
      ) => {
        function u(r, p, k) {
          return `${r}_${p}_${k}`;
        }
        const a = u(i, f, b);
        return new Promise((r, p) => {
          let k = !1;
          const T = s.getPath("downloads"),
            A = d.join(T, x),
            v = W.get(a),
            E = B(v);
          if (v && E) {
            (q.showItemInFolder(v), r({ success: !0, filePath: v }));
            return;
          }
          let D = 0,
            h = A;
          for (; B(h); ) {
            const c = d.extname(x),
              m = d.basename(x, c);
            ((h = d.join(T, `${m} (${D})${c}`)), D++);
          }
          const _ = ie(h),
            O = ae(o, (c) => {
              const m = parseInt(c.headers["content-length"] || "", 10);
              let C = 0;
              (c.on("data", (H) => {
                if (k) return;
                C += H.length;
                const G = Math.round((C / m) * 100);
                e.webContents.send("download-progress", {
                  fileId: i,
                  messageId: f,
                  chatId: b,
                  progress: G,
                  downloadedSize: C,
                  totalSize: m,
                });
              }),
                c.pipe(_),
                _.on("finish", () => {
                  (W.set(a, h),
                    P.removeListener("download-cancel", R),
                    _.close(),
                    r({ success: !0, filePath: h }));
                }));
            }).on("error", (c) => {
              (N(h, () => {}), p(c));
            });
          function R(c, m) {
            m.fileId === i &&
              m.messageId === f &&
              m.chatId === b &&
              ((k = !0), O.destroy(), N(h, () => {}));
          }
          P.on("download-cancel", R);
        });
      },
    ),
    P.handle("notify-click", async () => {
      (!e.isVisible() && e.show(),
        e.isMinimized() && e.restore(),
        e.show(),
        e.focus());
    }));
});
const he = s.requestSingleInstanceLock();
he || s.quit();
s.on("second-instance", (t, o) => {
  if (e && (e.isMinimized() && e.restore(), e.show(), e.focus(), o))
    try {
      const i = o.find((f) => f.startsWith("max://"));
      i && M(i);
    } catch {}
});
s.on("window-all-closed", () => {
  process.platform !== "darwin" && s.quit();
});
s.on("before-quit", () => {
  z = !0;
});
s.on("activate", () => {
  e
    ? (w("activate"),
      !e.isVisible() && e.show(),
      e.isMinimized() && e.restore(),
      e.focus())
    : J();
});
function M(t) {
  const o = new URL(t),
    i = JSON.stringify(decodeURIComponent(o.pathname));
  e.webContents.executeJavaScript(`
      (() => {
        let a = document.createElement('a');
        a.setAttribute('href', ${i})
        document.body.appendChild(a);
        a.click();
      })()
  `);
}
