const { Plugin, PluginSettingTab, Modal, TFolder, Notice, Setting, getLanguage } = require('obsidian');

// Only these local vector paths and validated six-digit colors enter the stylesheet.
const zh = (getLanguage?.() || document.documentElement.lang || navigator.language).toLowerCase().startsWith('zh');
const text = (chinese, english) => zh ? chinese : english;
const icons = {
  folder: ["資料夾","M2 6Q2 4 4 4H10L13 7H20Q22 7 22 9V18Q22 20 20 20H4Q2 20 2 18Z"],
  grid: ["元件","M3 4h7v6H3zM14 4h7v6h-7zM3 14h7v6H3zM14 14h7v6h-7z"],
  sparkle: ["星光","M10 4Q11 12 18 13Q11 14 10 22Q9 14 2 13Q9 12 10 4ZM19 2v6m-3 -3h6"],
  message: ["對話","M4 4h16q2 0 2 2v10q0 2 -2 2H9l-5 4v-4q-2 0 -2 -2V6q0 -2 2 -2ZM7 9h10M7 13h6"],
  calendar: ["行事曆","M4 5h16q1 0 1 2v12q0 2 -2 2H5q-2 0 -2 -2V7q0 -2 1 -2ZM3 10h18M8 3v4m8 -4v4M8 15l3 3 5 -5"],
  dice: ["骰子","M6 3h12q3 0 3 3v12q0 3 -3 3H6q-3 0 -3 -3V6q0 -3 3 -3ZM8 8h.6M15.4 8h.6M12 12h.5M8 16h.6M15.4 16h.6"],
  pin: ["地點","M20 10Q20 15 12 22Q4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 0 -6 0a3 3 0 1 0 6 0"],
  code: ["程式碼","M7 7l-5 5 5 5m10 -10 5 5 -5 5M14 4l-4 16"],
  people: ["社群","M2 20v-2q0 -4 7 -4t7 4v2M13 7a4 4 0 1 1 -8 0a4 4 0 1 1 8 0M17 4q5 3 0 6m1 4q4 1 4 5"],
  cap: ["學習","M2 9l10 -5 10 5 -10 5ZM6 12v5q6 5 12 0v-5M22 9v7"],
  book: ["書籍","M12 6Q8 3 2 5v14q6 -2 10 1 4 -3 10 -1V5Q16 3 12 6ZM12 6v14"],
  person: ["個人","M16 7a4 4 0 1 1 -8 0a4 4 0 1 1 8 0M4 21q0 -7 8 -7t8 7Z"],
  box: ["方塊","M12 2l9 5v10l-9 5 -9 -5V7ZM3 7l9 5 9 -5M12 12v10"],
  layers: ["圖層","M12 2l10 6 -10 5L2 8Zm-10 11 10 5 10 -5M2 17l10 5 10 -5"],
  clip: ["附件","M20 12l-8 8a6 6 0 0 1 -8 -8l9 -9a4 4 0 0 1 6 6l-9 9a2 2 0 0 1 -3 -3l8 -8"],
  layout: ["版面","M4 3h16v18H4zM4 9h16M10 9v12"],
  star: ["收藏","M12 2l3 6.5 7 .9 -5.2 5 .9 7 -5.7 -3.2 -5.9 3.2 1 -7L2 9.4l7 -.9Z"],
  heart: ["愛心","M12 21L4 13C-3 5 6 -1 12 6C18 -1 27 5 20 13Z"],
  check: ["任務","M21 11v7q0 3 -3 3H6q-3 0 -3 -3V6q0 -3 3 -3h9M8 11l4 4 10 -11"],
  moon: ["月亮","M21 14A9.5 9.5 0 0 1 10 3a9.5 9.5 0 1 0 11 11Z"],
  image: ["圖片","M5 3h14q2 0 2 2v14q0 2 -2 2H5q-2 0 -2 -2V5q0 -2 2 -2ZM3 17l6 -6 4 4 3 -3 5 5M16 7h.5"],
  music: ["音樂","M9 18V6l12 -3v12M9 18a3 3 0 1 1 -6 0a3 3 0 1 1 6 0M21 15a3 3 0 1 1 -6 0a3 3 0 1 1 6 0"],
  pen: ["寫作","M3 21l1 -5L17 3q1 -1 2 0l2 2q1 1 0 2L8 20ZM14 6l4 4"],
  case: ["工作","M3 7h18v13H3zM9 7V4h6v3M3 12q9 3 18 0M12 12v3"]
};

const DEFAULT = { icon: 'folder', fg: '#73b8ff', bg: null };
const presets = ['#83bdff','#baafff','#77dedc','#ffc687','#ff9eb1','#6fdbbf','#f1b2db','#9ab1d0'];
const hex = value => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);
const topLevel = path => typeof path === 'string' && !!path && !path.includes('/');
const valid = item => item && topLevel(item.path) && typeof item.icon === 'string'
  && Object.hasOwn(icons, item.icon) && hex(item.fg) && (item.bg === null || hex(item.bg));

function image(icon, color) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[icon][1]}"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
function paint(el, item) {
  el.style.backgroundImage = image(item.icon, item.fg);
  el.style.backgroundColor = item.bg || `color-mix(in srgb, ${item.fg} 13%, transparent)`;
}
function rule(item) {
  return `body .nav-files-container .nav-folder-title[data-path="${CSS.escape(item.path)}"] {
    --lsi-color: ${item.fg};
    --f-symbol: var(--lsi-symbol);
    --isle-folder-bg: var(--lsi-bg);
    --lsi-symbol: ${image(item.icon, item.fg)};
    --lsi-bg: ${item.bg || 'color-mix(in srgb, var(--lsi-color) 13%, transparent)'};
  }
  body .nav-files-container .nav-folder-title[data-path="${CSS.escape(item.path)}"]::before {
    content: "";
    align-self: center;
    flex: 0 0 26px;
    height: 26px;
    margin-inline-end: 9px;
    pointer-events: none;
    border-radius: 8px;
    background: var(--lsi-symbol) center / 16px no-repeat var(--lsi-bg);
  }`;
}

class Picker extends Modal {
  constructor(plugin, folder, refresh) {
    super(plugin.app);
    this.plugin = plugin;
    this.folder = folder;
    this.refresh = refresh;
  }
  onOpen() {
    const { contentEl: root, folder, plugin } = this;
    this.modalEl.addClass('ls-picker');
    this.setTitle(text('資料夾圖示與底色','Folder icon and background'));
    const light = root.ownerDocument.body.classList.contains('theme-light');
    const item = { ...(plugin.items.get(folder.path) || (light ? {...DEFAULT,fg:'#2467b0'} : DEFAULT)) };
    const preview = root.createDiv({ cls: 'ls-preview' });
    const badge = preview.createSpan({ cls: 'ls-badge' });
    preview.createSpan({ text: folder.name });
    const grid = root.createDiv({ cls: 'ls-grid', attr: { 'aria-label': text('圖示','Icon') } });
    const buttons = new Map();
    for (const [key, [name]] of Object.entries(icons)) {
      const button = grid.createEl('button', { attr: { type:'button', title:text(name,key), 'aria-label':text(name,key) } });
      button.onclick = () => { item.icon = key; update(); };
      buttons.set(key, button);
    }
    const palette = root.createDiv({ cls: 'ls-palette' });
    for (const fg of (light ? ['#2467b0','#7246b7','#087c84','#a45b10','#bb3b60','#137452','#993c86','#486481'] : presets)) {
      const swatch = palette.createEl('button', { attr: { type:'button', 'aria-label':fg, title:fg } });
      swatch.style.backgroundColor = fg;
      swatch.onclick = () => { item.fg = fg; update(); };
    }
    let ink, fill, auto;
    new Setting(root).setName(text('圖示顏色','Icon color')).addColorPicker(p => {
      ink = p;
      p.onChange(value => { if (hex(value)) { item.fg = value; update(); } });
    });
    new Setting(root).setName(text('自動底色','Automatic background')).setDesc(text('依圖示顏色搭配淡色背景，關閉後可自行選色。','Match the background to the icon. Turn off to choose a color.'))
      .addToggle(t => {
        auto = t;
        t.onChange(enabled => { item.bg = enabled ? null : fill.getValue(); update(); });
      });
    const background = new Setting(root).setName(text('自訂底色','Background color')).addColorPicker(p => {
      fill = p;
      p.setValue(item.bg || '#203956').onChange(value => {
        if (hex(value)) { item.bg = value; update(); }
      });
    });
    function update() {
      paint(badge, item);
      for (const [key, button] of buttons) {
        button.setAttribute('aria-pressed', String(item.icon === key));
        button.style.backgroundImage = image(key, key === item.icon ? item.fg : (light ? '#435979' : '#a8c7e8'));
      }
      ink.setValue(item.fg);
      auto.setValue(item.bg === null);
      background.settingEl.hidden = item.bg === null;
    }
    update();
    const footer = root.createDiv({ cls:'ls-footer' });
    const add = (label, cb) => {
      const el = footer.createEl('button', {text:label});
      el.onclick = cb;
      return el;
    };
    const save = async reset => {
      const path = folder.path;
      if (!topLevel(path) || this.app.vault.getAbstractFileByPath(path) !== folder) {
        new Notice(text('資料夾已移動或移除，請重新選擇。','Folder moved or removed. Choose another folder.'));
        return;
      }
      if (!reset && !valid({...item,path})) return;
      try {
        await plugin.change(map => reset ? map.delete(path) : map.set(path, {...item, path}));
        this.refresh?.();
        this.close();
      } catch { new Notice(text('無法儲存設定，請檢查筆記庫寫入權限。','Could not save settings. Check vault permissions.')); }
    };
    add(text('還原預設','Reset'), () => save(true));
    add(text('取消','Cancel'), () => this.close());
    add(text('儲存','Save'), () => save(false)).addClass('mod-cta');
  }
  onClose() { this.contentEl.empty(); }
}

class IconSettings extends PluginSettingTab {
  constructor(app, plugin) { super(app,plugin); this.plugin = plugin; }
  display() {
    const root = this.containerEl;
    root.empty();
    root.createEl('p',{text:text('選擇最上層資料夾，或在檔案瀏覽器中對它按右鍵。未設定的資料夾會沿用佈景外觀。','Choose a top-level folder or right-click it in the file explorer. Unassigned folders keep their theme appearance.')});
    const folders = this.app.vault.getRoot().children.filter(f => f instanceof TFolder)
      .sort((a,b)=>a.name.localeCompare(b.name,'zh-Hant',{numeric:true}));
    if (!folders.length) root.createEl('p',{text:text('請先建立一個頂層資料夾。','Create a top-level folder first.')});
    for (const folder of folders) {
      const row = new Setting(root).setName(folder.name);
      row.addButton(b => b.setButtonText(text('選擇圖示與底色','Choose icon and background'))
        .onClick(()=>new Picker(this.plugin,folder,()=>this.display()).open()));
      const badge = row.settingEl.createSpan({cls:'ls-badge'});
      row.settingEl.prepend(badge);
      const selected = this.plugin.items.get(folder.path);
      if (selected) paint(badge, selected);
      else badge.setText('—');
    }
  }
}

module.exports = class SailIcons extends Plugin {
  async onload() {
    const data = await this.loadData();
    this.items = new Map();
    for (const row of Array.isArray(data?.folders) ? data.folders : []) {
      if (valid(row)) this.items.set(row.path, {path:row.path,icon:row.icon,fg:row.fg,bg:row.bg});
    }
    this.pending = Promise.resolve();
    this.sheets = new Map();
    this.install(document);
    this.app.workspace.iterateAllLeaves(leaf => this.install(leaf.view.containerEl.ownerDocument));
    this.registerEvent(this.app.workspace.on('window-open', (_,win) => this.install(win.document)));
    this.registerEvent(this.app.workspace.on('window-close', (_,win) => {
      this.sheets.get(win.document)?.remove();
      this.sheets.delete(win.document);
    }));
    this.addSettingTab(new IconSettings(this.app,this));
    this.registerEvent(this.app.workspace.on('file-menu', (menu,folder) => {
      if (folder instanceof TFolder && topLevel(folder.path)) {
        menu.addItem(i => i.setTitle(text('選擇圖示與底色','Choose icon and background')).setIcon('palette')
          .onClick(() => new Picker(this,folder).open()));
      }
    }));
    const move = (from,to) => {
      if (!topLevel(from)) return;
      this.change(map => {
        const entry = map.get(from);
        if (!entry) return false;
        map.delete(from);
        if (topLevel(to)) map.set(to,{...entry,path:to});
      }).catch(()=>new Notice(text('無法更新資料夾圖示設定。','Could not update folder icons.')));
    };
    this.registerEvent(this.app.vault.on('rename',(f,old) => {
      if (f instanceof TFolder) move(old,f.path);
    }));
    this.registerEvent(this.app.vault.on('delete',f => {
      if (f instanceof TFolder) move(f.path,null);
    }));
  }
  install(doc) {
    if (this.sheets.has(doc)) return;
    const style = doc.createElement('style');
    doc.head.appendChild(style);
    this.sheets.set(doc,style);
    this.render();
  }
  render() {
    const css = Array.from(this.items.values(),rule).join('\n');
    for (const style of this.sheets.values()) style.textContent = css;
  }
  change(fn) {
    const run = this.pending.then(async () => {
      const next = new Map(this.items);
      if (fn(next) === false) return;
      await this.saveData({folders:[...next.values()]});
      this.items = next;
      this.render();
    });
    this.pending = run.catch(()=>{});
    return run;
  }
  onunload() {
    for (const sheet of this.sheets.values()) sheet.remove();
    this.sheets.clear();
  }
};
