import * as React from "react";
import { Monitors } from "../../dist";
import { AppStoresContext, IApp } from "./App";
import { MonitorComponent } from "./components/MonitorComponent";

export interface IAppComponentProps {
    app: IApp;
}

export class AppComponent extends React.Component<IAppComponentProps> {

    render() {
        const { app } = this.props;
        //If you want, here you can write code that should only happen on the main window.

        //Once you're done, call the <Monitors /> component which will render the UI for all the monitors
        return <AppStoresContext.Provider value={ app.stores }>
            <Monitors monitorRenderer={
                (props) => <MonitorComponent {...props} />
            } />
        </AppStoresContext.Provider>;
    }
}