import { configure } from "mobx";
import * as React from "react";
import { createRoot } from "react-dom/client";
import { isThisTheMainWindow } from "../../dist";
import { AppComponent } from "./AppComponent";
import { AppFactory } from "./AppFactory";

(() => {
    if (!isThisTheMainWindow()) {
        console.warn("We're not the Main window, so we won't execute any code to avoid errors.");
        return; // Only the main window should execute this code
    }
    
    //mobx configuration - mobx = simple state management library. If you don't know it yet, look it up; it's awesome! https://github.com/mobxjs/mobx
    configure({
        enforceActions: "observed",
    });

    const appFactory = new AppFactory();
    const app = appFactory.create();

    window.app = app;

    let hasRendered = false;
    const renderApp = () => {
        if (hasRendered) {
            return;
        }
        hasRendered = true;
        const rootElement = document.getElementById("root") ?? document.body;
        const root = createRoot(rootElement);
        root.render(<AppComponent app={ app } />);
    };

    const { electronMultiMonitor } = window;
    if (!electronMultiMonitor) {
        return;
    }

    if (electronMultiMonitor.otherMonitors.length >= electronMultiMonitor.numberOfMonitors - 1) {
        renderApp();
    } else {
        electronMultiMonitor.onReady = renderApp;
    }
})();