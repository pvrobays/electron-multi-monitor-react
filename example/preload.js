const { ipcRenderer } = require('electron');

if (!window.opener) {
    const numberOfMonitors = ipcRenderer.sendSync('multi-monitor:get-count');
    const numberOfOthersToOpen = Math.max(0, numberOfMonitors - 1);
    let hasFiredReady = false;

    const electronMultiMonitor = {
        mainWindow: window,
        numberOfMonitors,
        otherMonitors: [],
        onReady: undefined,
        registerOtherMonitor(otherWindow) {
            if (!this.otherMonitors.some((monitor) => monitor.window === otherWindow)) {
                this.otherMonitors.push({
                    window: otherWindow,
                    get htmlRoot() {
                        return otherWindow.document.body;
                    },
                });
            }

            if (!hasFiredReady && this.otherMonitors.length >= numberOfOthersToOpen && typeof this.onReady === 'function') {
                hasFiredReady = true;
                this.onReady(this);
            }

            return this.mainWindow;
        },
    };

    window.electronMultiMonitor = electronMultiMonitor;

    const { href } = window.location;
    for (let i = 0; i < numberOfOthersToOpen; i++) {
        window.open(href, `MM-other-${i}`);
    }
} else {
    const register = () => {
        const { electronMultiMonitor } = window.opener;
        if (!electronMultiMonitor) {
            throw new Error("This should be an 'other monitor' but the window.opener has no 'electronMultiMonitor' object! Can't connect the multiple monitors!");
        }
        window.mainWindow = electronMultiMonitor.registerOtherMonitor(window);
    };

    if (document.readyState === 'loading') {
        window.addEventListener('DOMContentLoaded', register, { once: true });
    } else {
        register();
    }
}
