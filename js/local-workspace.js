/* Pagecraft Local Workspace
 * Stores user-created projects/templates as ordinary files through the File System Access API.
 * IndexedDB contains directory handles only; project data lives in the selected folder.
 */
(() => {
  'use strict';

  const DB_NAME = 'pagecraft-local-workspace-handles-v1';
  const DB_STORE = 'handles';
  const HANDLE_KEY = 'primary';
  const WORKSPACE_FOLDER = 'Pagecraft Workspace';
  const MANIFEST_FILE = '.pagecraft-workspace.json';
  const MANIFEST_ID = 'pagecraft-local-workspace';
  const RECOVERY_PREFIX = 'pagecraft-local-workspace-recovery:';
  let workspaceId = null;
  const FILES = {
    'pagecraft-studio-projects-v1': 'Projects/page-projects.json',
    'mise-guided-projects-v1': 'Projects/express-projects.json',
    'pagecraft-studio-templates-v1': 'Templates/page-templates.json',
    'pagecraft-studio-item-templates-v1': 'Templates/item-templates.json',
    'mise-guided-templates-v1': 'Templates/express-templates.json',
    'pagecraft-studio-blog-drafts-v1': 'Projects/blog-drafts.json'
  };

  const memory = new Map();
  let workspaceHandle = null;
  let parentHandle = null;
  let queue = Promise.resolve();
  let lastError = null;
  let status = { kind: 'unsupported', message: 'Browser storage is currently in use.' };
  let migrated = false;

  const api = {
    supports,
    handles: key => Object.prototype.hasOwnProperty.call(FILES, key),
    getItem,
    setItem,
    removeItem,
    flush,
    init,
    openDialog,
    getStatus: () => ({ ...status, workspaceName: workspaceHandle?.name || '', parentName: parentHandle?.name || '' }),
    getLocationLabel
  };
  window.PagecraftLocalWorkspace = api;

  function supports() {
    return !!(window.isSecureContext && 'showDirectoryPicker' in window && 'indexedDB' in window);
  }

  function emitStatus(kind, message) {
    status = { kind, message };
    document.dispatchEvent(new CustomEvent('pagecraft-workspace-status', { detail: api.getStatus() }));
    updateWorkspaceUI();
  }

  function getLocationLabel() {
    if (workspaceHandle) return workspaceHandle.name || WORKSPACE_FOLDER;
    return 'Browser storage';
  }

  function openDB() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(DB_STORE)) db.createObjectStore(DB_STORE);
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('Could not open the local workspace handle database.'));
    });
  }

  async function saveHandles() {
    const db = await openDB();
    try {
      await new Promise((resolve, reject) => {
        const tx = db.transaction(DB_STORE, 'readwrite');
        tx.objectStore(DB_STORE).put({ parentHandle, workspaceHandle }, HANDLE_KEY);
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error || new Error('Could not remember the workspace folder.'));
        tx.onabort = () => reject(tx.error || new Error('Workspace handle save was cancelled.'));
      });
    } finally { db.close(); }
  }

  async function loadHandles() {
    const db = await openDB();
    try {
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(DB_STORE, 'readonly');
        const request = tx.objectStore(DB_STORE).get(HANDLE_KEY);
        request.onsuccess = () => resolve(request.result || null);
        request.onerror = () => reject(request.error || new Error('Could not retrieve the saved workspace location.'));
      });
    } finally { db.close(); }
  }

  async function permission(handle, request = false) {
    if (!handle) return 'denied';
    const options = { mode: 'readwrite' };
    let result = await handle.queryPermission(options);
    if (result !== 'granted' && request) result = await handle.requestPermission(options);
    return result;
  }

  async function readText(dir, filename) {
    const file = await dir.getFileHandle(filename, { create: false });
    const blob = await file.getFile();
    return await blob.text();
  }

  async function fileForPath(root, path, create = true) {
    const parts = path.split('/').filter(Boolean);
    const filename = parts.pop();
    let dir = root;
    for (const part of parts) dir = await dir.getDirectoryHandle(part, { create });
    return await dir.getFileHandle(filename, { create });
  }

  async function readPath(root, path) {
    const file = await fileForPath(root, path, false);
    return await (await file.getFile()).text();
  }

  async function writePath(root, path, contents) {
    const file = await fileForPath(root, path, true);
    const writable = await file.createWritable();
    try {
      await writable.write(contents);
      await writable.close();
    } catch (error) {
      try { await writable.abort(); } catch (_) {}
      throw error;
    }
  }

  function createWorkspaceId() {
    return window.crypto?.randomUUID?.() || `pc-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
  }

  async function readManifest(dir) {
    return JSON.parse(await readText(dir, MANIFEST_FILE));
  }

  async function writeManifest(dir, createdAt = Date.now()) {
    const manifest = { id: MANIFEST_ID, workspaceId: createWorkspaceId(), version: 1, name: WORKSPACE_FOLDER, createdAt, updatedAt: Date.now() };
    await writePath(dir, MANIFEST_FILE, JSON.stringify(manifest, null, 2));
  }

  async function validateWorkspace(dir) {
    try {
      const manifest = await readManifest(dir);
      return manifest?.id === MANIFEST_ID && Number(manifest.version) >= 1 && typeof manifest.workspaceId === 'string' && manifest.workspaceId.length > 5;
    } catch (_) { return false; }
  }

  async function loadWorkspaceFiles({ migrateLegacy = true } = {}) {
    if (!workspaceHandle) return;
    memory.clear();
    for (const [key, path] of Object.entries(FILES)) {
      let content = null;
      const recoveryKey = RECOVERY_PREFIX + workspaceId + ':' + key;
      let recoveryValue = null;
      try { recoveryValue = localStorage.getItem(recoveryKey); } catch (_) {}

      // A recovery copy is written only after a failed disk write, so it is newer than the
      // last confirmed file and must be replayed before loading that older file.
      if (recoveryValue !== null) {
        validateLibraryJSON(recoveryValue, path);
        await writePath(workspaceHandle, path, recoveryValue);
        content = recoveryValue;
        try { localStorage.removeItem(recoveryKey); localStorage.removeItem(key); } catch (_) {}
      } else {
        try {
          content = await readPath(workspaceHandle, path);
          validateLibraryJSON(content, path);
        } catch (error) {
          if (error?.name !== 'NotFoundError') throw error;
          content = null;
        }
        if (content === null && migrateLegacy) {
          let oldValue = null;
          try { oldValue = localStorage.getItem(key); } catch (_) {}
          if (oldValue !== null && oldValue !== '') {
            validateLibraryJSON(oldValue, path);
            await writePath(workspaceHandle, path, oldValue);
            content = oldValue;
            try { localStorage.removeItem(key); } catch (_) {}
          }
        }
      }
      if (content !== null) memory.set(key, content);
    }
    migrated = true;
  }

  function validateLibraryJSON(content, path) {
    let parsed;
    try { parsed = JSON.parse(content); }
    catch (_) { throw new Error(`The local library file “${path}” is not valid JSON. Pagecraft left it untouched.`); }
    if (!Array.isArray(parsed)) throw new Error(`The local library file “${path}” has an unexpected format. Pagecraft left it untouched.`);
    return parsed;
  }
  async function finishConnect(dir, parent = null, { migrateLegacy = true } = {}) {
    const previousWorkspace = workspaceHandle;
    const previousParent = parentHandle;
    const previousWorkspaceId = workspaceId;
    const previousMemory = new Map(memory);
    workspaceHandle = dir;
    parentHandle = parent;
    try {
      await dir.getDirectoryHandle('Projects', { create: true });
      await dir.getDirectoryHandle('Templates', { create: true });
      const manifest = await readManifest(dir);
      if (manifest?.id !== MANIFEST_ID || !manifest.workspaceId) throw new Error('The selected folder is not a valid Pagecraft workspace.');
      workspaceId = manifest.workspaceId;
      await loadWorkspaceFiles({ migrateLegacy });
      await saveHandles();
      lastError = null;
      emitStatus('connected', `Local files are connected: ${dir.name || WORKSPACE_FOLDER}`);
    } catch (error) {
      workspaceHandle = previousWorkspace;
      parentHandle = previousParent;
      workspaceId = previousWorkspaceId;
      memory.clear();
      for (const [key, value] of previousMemory.entries()) memory.set(key, value);
      throw error;
    }
  }

  async function createWorkspaceIn(parent) {
    const permissionState = await permission(parent, true);
    if (permissionState !== 'granted') throw new Error('Pagecraft needs permission to create files in the selected folder.');
    let dir;
    try {
      dir = await parent.getDirectoryHandle(WORKSPACE_FOLDER, { create: true });
    } catch (error) { throw new Error(`Could not create ${WORKSPACE_FOLDER}: ${error.message}`); }

    const alreadyValid = await validateWorkspace(dir);
    if (!alreadyValid) {
      // Never adopt or overwrite an unrelated folder with the same name.
      let entries = 0;
      try { for await (const _entry of dir.values()) { entries++; break; } } catch (_) {}
      if (entries) throw new Error(`A folder named “${WORKSPACE_FOLDER}” already exists but is not a Pagecraft workspace. Choose another location or locate the existing workspace.`);
      await writeManifest(dir);
    }
    await finishConnect(dir, parent, { migrateLegacy: true });
  }

  async function chooseNewParent() {
    if ((status.kind === 'permission' || status.kind === 'missing') && memory.size === 0) {
      const proceed = window.confirm ? window.confirm('Pagecraft has not loaded the previous workspace. Choosing a new destination will not copy projects from a folder that is currently inaccessible. To recover them, use “Locate moved workspace” or reconnect the saved folder first. Continue to a separate destination?') : false;
      if (!proceed) return;
    }
    const oldMemory = new Map(memory);
    const hadConnectedWorkspace = !!workspaceHandle;
    const parent = await window.showDirectoryPicker({ mode: 'readwrite', startIn: 'downloads' });
    const allowed = await permission(parent, true);
    if (allowed !== 'granted') throw new Error('Pagecraft needs permission to create files in the selected folder.');
    const dir = await parent.getDirectoryHandle(WORKSPACE_FOLDER, { create: true });
    if (await validateWorkspace(dir)) {
      await finishConnect(dir, parent, { migrateLegacy: true });
    } else {
      let hasEntries = false;
      try { for await (const _entry of dir.values()) { hasEntries = true; break; } } catch (_) {}
      if (hasEntries) throw new Error(`A folder named “${WORKSPACE_FOLDER}” already exists but is not a Pagecraft workspace. Choose another parent folder or locate the moved workspace.`);
      await writeManifest(dir);
      if (hadConnectedWorkspace) {
        for (const [key, value] of oldMemory.entries()) {
          if (FILES[key]) await writePath(dir, FILES[key], value);
        }
      }
      await finishConnect(dir, parent, { migrateLegacy: true });
    }
    closeDialog();
  }

  async function locateMovedWorkspace() {
    const dir = await window.showDirectoryPicker({ mode: 'readwrite', startIn: 'downloads' });
    const allowed = await permission(dir, true);
    if (allowed !== 'granted') throw new Error('Permission was not granted for the selected folder.');
    if (!await validateWorkspace(dir)) throw new Error('That folder does not contain a Pagecraft workspace manifest. Select the Pagecraft Workspace folder itself.');
    await finishConnect(dir, parentHandle, { migrateLegacy: true });
    closeDialog();
  }

  async function createAtRememberedParent() {
    if (!parentHandle) throw new Error('The original destination is no longer available. Choose a new location instead.');
    const oldMemory = new Map(memory);
    const allowed = await permission(parentHandle, true);
    if (allowed !== 'granted') throw new Error('Pagecraft could not access the original destination. Choose another location.');
    const dir = await parentHandle.getDirectoryHandle(WORKSPACE_FOLDER, { create: true });
    if (!await validateWorkspace(dir)) {
      let hasEntries = false;
      try { for await (const _entry of dir.values()) { hasEntries = true; break; } } catch (_) {}
      if (hasEntries) throw new Error(`The folder “${WORKSPACE_FOLDER}” exists but is not recognised as a Pagecraft workspace. Choose another location or locate the moved workspace.`);
      await writeManifest(dir);
      for (const [key, value] of oldMemory.entries()) if (FILES[key]) await writePath(dir, FILES[key], value);
    }
    await finishConnect(dir, parentHandle, { migrateLegacy: true });
    closeDialog();
  }

  function getItem(key) {
    if (!api.handles(key)) return localStorage.getItem(key);
    if (workspaceHandle && memory.has(key)) return memory.get(key);
    if (workspaceHandle) return null;
    return localStorage.getItem(key);
  }

  function setItem(key, value) {
    if (!api.handles(key) || !workspaceHandle) return localStorage.setItem(key, value);
    const text = String(value);
    const targetHandle = workspaceHandle;
    const targetWorkspaceId = workspaceId;
    memory.set(key, text);
    lastError = null;
    emitStatus('saving', 'Saving project libraries to local files…');
    queue = queue.catch(() => {}).then(() => writePath(targetHandle, FILES[key], text)).then(() => {
      if (workspaceHandle === targetHandle) {
        lastError = null;
        emitStatus('connected', `Local files are connected: ${workspaceHandle?.name || WORKSPACE_FOLDER}`);
      }
    }).catch(error => {
      // A queued write can finish after the user has deliberately switched workspaces.
      // Keep its failure scoped to the old workspace instead of marking the new one broken.
      if (workspaceHandle !== targetHandle) return;
      lastError = error;
      try { localStorage.setItem(RECOVERY_PREFIX + targetWorkspaceId + ':' + key, text); } catch (_) {}
      emitStatus('error', `Local file save failed. A recovery copy was kept for this workspace: ${error.message}`);
      throw error;
    });
    // Prevent an unhandled rejection while keeping flush() able to report it.
    queue.catch(() => {});
    return undefined;
  }

  function removeItem(key) {
    memory.delete(key);
    if (!api.handles(key) || !workspaceHandle) return localStorage.removeItem(key);
    const targetHandle = workspaceHandle;
    const targetWorkspaceId = workspaceId;
    queue = queue.catch(() => {}).then(async () => {
      await writePath(targetHandle, FILES[key], '[]');
      if (workspaceHandle === targetHandle) emitStatus('connected', `Local files are connected: ${workspaceHandle?.name || WORKSPACE_FOLDER}`);
    }).catch(error => {
      if (workspaceHandle !== targetHandle) return;
      lastError = error;
      // Preserve the deletion if the write failed, so deleted projects do not reappear on reload.
      try { localStorage.setItem(RECOVERY_PREFIX + targetWorkspaceId + ':' + key, '[]'); } catch (_) {}
      emitStatus('error', `Could not update local files. The change was retained for this workspace: ${error.message}`);
      throw error;
    });
    queue.catch(() => {});
  }

  async function flush() {
    await queue;
    if (lastError) throw lastError;
    return true;
  }

  async function init() {
    if (!supports()) {
      emitStatus('unsupported', 'This browser cannot write directly to local folders. Browser storage remains available.');
      installWorkspaceUI();
      return;
    }
    installWorkspaceUI();
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') void flush().catch(() => {}); });
    window.addEventListener('pagehide', () => { void flush().catch(() => {}); });
    try {
      const savedHandles = await loadHandles();
      if (!savedHandles?.workspaceHandle) {
        emitStatus('unconfigured', 'Saved projects are currently kept in browser storage. Choose a local folder to switch to files.');
        return;
      }
      parentHandle = savedHandles.parentHandle || null;
      workspaceHandle = savedHandles.workspaceHandle;
      const allowed = await permission(workspaceHandle, false);
      if (allowed !== 'granted') {
        // Do not let a stale in-memory snapshot be copied into a replacement workspace.
        memory.clear();
        workspaceId = null;
        emitStatus('permission', 'Pagecraft needs permission to reconnect to your local workspace. Your files have not been replaced.');
        return;
      }
      if (!await validateWorkspace(workspaceHandle)) {
        workspaceHandle = null;
        workspaceId = null;
        memory.clear();
        emitStatus('missing', 'The saved workspace could not be reached. Locate the moved folder to recover its projects. Creating a separate workspace will not retrieve files from the moved folder.');
        return;
      }
      const manifest = await readManifest(workspaceHandle);
      workspaceId = manifest.workspaceId;
      await loadWorkspaceFiles({ migrateLegacy: true });
      emitStatus('connected', `Local files are connected: ${workspaceHandle.name || WORKSPACE_FOLDER}`);
    } catch (error) {
      workspaceHandle = null;
      workspaceId = null;
      memory.clear();
      emitStatus('error', `Could not open the saved local workspace: ${error.message}`);
    }
  }

  let dialog = null;
  function installWorkspaceUI() {
    if (document.getElementById('pcLocalWorkspaceBtn')) return;
    const topActions = document.querySelector('.top-actions');
    if (topActions) {
      const button = document.createElement('button');
      button.id = 'pcLocalWorkspaceBtn';
      button.className = 'tool-btn pc-local-workspace-button';
      button.type = 'button';
      button.textContent = 'Local files';
      button.title = 'Local project workspace settings';
      button.addEventListener('click', openDialog);
      const saveButton = document.getElementById('saveBtn');
      topActions.insertBefore(button, saveButton || null);
    }
    const welcomeHome = document.getElementById('welcomeHomePanel');
    if (welcomeHome) {
      const card = document.createElement('section');
      card.className = 'pc-local-workspace-card';
      card.innerHTML = `<div class="pc-local-workspace-card-copy"><span class="welcome-kicker">PROJECT STORAGE</span><strong id="pcLocalWorkspaceWelcomeStatus">Browser storage is active</strong><small id="pcLocalWorkspaceWelcomeDetail">Connect a folder in Downloads to keep projects and templates as ordinary files.</small></div><button type="button" id="pcLocalWorkspaceWelcomeAction">Set up local files</button>`;
      const choiceGrid = welcomeHome.querySelector('.welcome-choice-grid');
      welcomeHome.insertBefore(card, choiceGrid || null);
      card.querySelector('button').addEventListener('click', openDialog);
    }
    dialog = document.createElement('div');
    dialog.id = 'pcLocalWorkspaceDialog';
    dialog.className = 'pc-local-workspace-overlay';
    dialog.hidden = true;
    dialog.innerHTML = `<section class="pc-local-workspace-dialog" role="dialog" aria-modal="true" aria-labelledby="pcLocalWorkspaceTitle"><button class="pc-local-workspace-close" type="button" aria-label="Close">×</button><span class="welcome-kicker">PAGECRAFT FILE SYSTEM</span><h2 id="pcLocalWorkspaceTitle">Local project workspace</h2><p class="pc-local-workspace-description">Pagecraft keeps projects, templates and drafts as files in a folder you choose. It remembers a handle to that folder; Chrome may ask you to grant access again in a later session.</p><div class="pc-local-workspace-status" id="pcLocalWorkspaceDialogStatus"></div><div class="pc-local-workspace-actions" id="pcLocalWorkspaceActions"></div><p class="pc-local-workspace-footnote">Recommended location: choose <strong>Downloads</strong>. Pagecraft will create and manage a <strong>Pagecraft Workspace</strong> folder inside it. If you move that folder, you can reconnect it here.</p></section>`;
    document.body.append(dialog);
    dialog.querySelector('.pc-local-workspace-close').addEventListener('click', closeDialog);
    dialog.addEventListener('click', event => { if (event.target === dialog) closeDialog(); });
    dialog.addEventListener('click', event => {
      const action = event.target.closest('[data-pc-fs-action]');
      if (!action) return;
      runAction(action.dataset.pcFsAction, action);
    });
    document.addEventListener('keydown', event => { if (event.key === 'Escape' && dialog && !dialog.hidden) closeDialog(); });
    updateWorkspaceUI();
  }

  function openDialog() {
    if (!dialog) installWorkspaceUI();
    if (!dialog) return;
    renderDialog();
    dialog.hidden = false;
    dialog.querySelector('.pc-local-workspace-close')?.focus();
  }

  function closeDialog() { if (dialog) dialog.hidden = true; }

  function renderDialog() {
    const current = api.getStatus();
    const statusNode = dialog.querySelector('#pcLocalWorkspaceDialogStatus');
    const actions = dialog.querySelector('#pcLocalWorkspaceActions');
    statusNode.textContent = current.message;
    statusNode.dataset.kind = current.kind;
    actions.innerHTML = '';
    const add = (label, action, primary = false) => {
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.pcFsAction = action; b.textContent = label;
      if (primary) b.className = 'pc-local-workspace-primary';
      actions.append(b);
    };
    if (current.kind === 'unsupported') {
      add('Continue with browser storage', 'close', true);
    } else if (current.kind === 'connected' || current.kind === 'saving') {
      add('Choose another location', 'choose-parent', true);
      add('Close', 'close');
    } else if (current.kind === 'missing') {
      add('Locate moved workspace', 'locate-workspace', true);
      if (parentHandle) add('Create a separate workspace in the original location', 'create-original');
      add('Choose another destination', 'choose-parent');
    } else if (current.kind === 'permission') {
      add('Reconnect saved folder', 'reconnect', true);
      add('Locate moved workspace', 'locate-workspace');
      add('Choose another destination', 'choose-parent');
    } else if (current.kind === 'error') {
      if (workspaceHandle) add('Reconnect current folder', 'reconnect', true);
      add('Choose another destination', 'choose-parent', !workspaceHandle);
      add('Locate existing workspace', 'locate-workspace');
    } else {
      add('Choose Downloads or another folder', 'choose-parent', true);
      add('Close', 'close');
    }
  }

  async function runAction(action, button) {
    button.disabled = true;
    const oldText = button.textContent;
    button.textContent = 'Working…';
    try {
      if (action === 'choose-parent') await chooseNewParent();
      else if (action === 'locate-workspace') await locateMovedWorkspace();
      else if (action === 'create-original') await createAtRememberedParent();
      else if (action === 'reconnect') {
        if (!workspaceHandle) throw new Error('The saved folder handle is missing. Locate the workspace or choose a new destination.');
        const allowed = await permission(workspaceHandle, true);
        if (allowed !== 'granted') throw new Error('Permission was not granted. Choose another destination if the folder is no longer available.');
        if (!await validateWorkspace(workspaceHandle)) throw new Error('The saved folder could not be recognised as a Pagecraft workspace.');
        await finishConnect(workspaceHandle, parentHandle, { migrateLegacy: true });
        closeDialog();
      } else closeDialog();
    } catch (error) {
      emitStatus(status.kind === 'connected' ? 'error' : status.kind, error?.name === 'AbortError' ? 'Folder selection was cancelled.' : error.message || 'The local workspace action failed.');
      renderDialog();
    } finally {
      if (button.isConnected) { button.disabled = false; button.textContent = oldText; }
    }
  }

  function updateWorkspaceUI() {
    const current = api.getStatus();
    const button = document.getElementById('pcLocalWorkspaceBtn');
    if (button) {
      button.textContent = current.kind === 'connected' || current.kind === 'saving' ? 'Local files ✓' : current.kind === 'permission' || current.kind === 'missing' || current.kind === 'error' ? 'Reconnect files' : 'Local files';
      button.title = current.message;
    }
    const welcomeStatus = document.getElementById('pcLocalWorkspaceWelcomeStatus');
    const welcomeDetail = document.getElementById('pcLocalWorkspaceWelcomeDetail');
    const welcomeAction = document.getElementById('pcLocalWorkspaceWelcomeAction');
    if (welcomeStatus) welcomeStatus.textContent = current.kind === 'connected' ? `Local workspace connected · ${current.workspaceName}` : current.kind === 'saving' ? 'Saving local files…' : current.kind === 'missing' ? 'Workspace needs to be located' : current.kind === 'permission' ? 'Workspace permission needed' : current.kind === 'error' ? 'Local workspace needs attention' : 'Browser storage is active';
    if (welcomeDetail) welcomeDetail.textContent = current.message;
    if (welcomeAction) welcomeAction.textContent = current.kind === 'connected' ? 'Manage location' : current.kind === 'missing' || current.kind === 'permission' || current.kind === 'error' ? 'Recover local files' : 'Set up local files';
    if (dialog && !dialog.hidden) renderDialog();
  }

})();
