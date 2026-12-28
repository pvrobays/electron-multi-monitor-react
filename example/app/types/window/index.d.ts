interface Window {
    electronMultiMonitor?: IElectronMultiMonitor;
    app?: unknown;
}

interface IElectronMultiMonitor {
    readonly mainWindow: Window;
    readonly otherMonitors: IOtherMonitor[];
    readonly numberOfMonitors: number;
    onReady?: (electronMultiMonitor: IElectronMultiMonitor) => void;
}

interface IOtherMonitor {
    readonly htmlRoot: HTMLElement;
    readonly window: Window;
}