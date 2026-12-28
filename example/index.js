const path = require('path');
const { pathToFileURL } = require('url');
const { app, BrowserWindow, ipcMain } = require('electron');

const numberOfWindowsToOpen = 2;

let mainWindow = null;
let otherWindows = [];

ipcMain.on('multi-monitor:get-count', (event) => {
    event.returnValue = numberOfWindowsToOpen;
});

function destroyAllMonitors() {
    for (const win of otherWindows) {
        if (!win.isDestroyed()) {
            win.destroy();
        }
    }
    otherWindows = [];

    if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.destroy();
    }
    mainWindow = null;
}

async function onReady() {
    console.log("app ready");

    destroyAllMonitors();

    const preloadPath = path.join(__dirname, 'preload.js');

    mainWindow = new BrowserWindow({
        x: 0,
        y: 0,
        width: 1280,
        height: 1024,
        minWidth: 600,
        minHeight: 600,
        resizable: true,
        movable: true,
        backgroundColor: '#FFFFFF',
        title: 'Multi Monitor #0',
        webPreferences: {
            contextIsolation: false,
            nodeIntegration: false,
            preload: preloadPath,
        },
    });

    mainWindow.webContents.setWindowOpenHandler(({ frameName }) => {
        if (!frameName.startsWith('MM-other')) {
            return { action: 'allow' };
        }

        return {
            action: 'allow',
            overrideBrowserWindowOptions: {
                x: 1280,
                y: 0,
                width: 1280,
                height: 1024,
                minWidth: 600,
                minHeight: 600,
                backgroundColor: '#FFFFFF',
                webPreferences: {
                    contextIsolation: false,
                    nodeIntegration: false,
                    preload: preloadPath,
                },
            },
        };
    });

    mainWindow.webContents.on('did-create-window', (childWindow, { frameName }) => {
        if (!frameName.startsWith('MM-other')) {
            return;
        }

        otherWindows.push(childWindow);
        const monitorIndex = otherWindows.length;
        childWindow.setSize(1280, 1024);
        childWindow.setPosition(1280 * monitorIndex, 0);

        let domLoaded = false;
        childWindow.webContents.on('dom-ready', () => {
            domLoaded = true;
        });

        childWindow.webContents.on('will-navigate', (e, navUrl) => {
            if (!mainWindow || mainWindow.isDestroyed()) return;
            if (mainWindow.webContents.getURL() === navUrl && !domLoaded) return;
            console.info('Other window received url navigation which it will send to the main window:', navUrl);
            e.preventDefault();
            domLoaded = false;
            mainWindow.loadURL(navUrl);
        });

        childWindow.on('closed', () => {
            otherWindows = otherWindows.filter((w) => w !== childWindow);
        });
    });

    mainWindow.on('closed', () => {
        mainWindow = null;
        for (const win of otherWindows) {
            if (!win.isDestroyed()) {
                win.close();
            }
        }
        otherWindows = [];
    });

    const url = pathToFileURL(path.join(__dirname, 'app', 'index.html')).href;
    await mainWindow.loadURL(url);
    console.log("Monitor windows are opened & loaded!");
}

app.whenReady().then(onReady);

app.on('window-all-closed', function() {
    if (process.platform !== 'darwin') {
        app.quit();
    }

    mainWindow = null;
    otherWindows = [];
});

app.on('activate', function() {
    if (mainWindow === null) {
        onReady();
    }
});