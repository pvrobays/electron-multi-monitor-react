import * as React from "react";
import { IPicturesStore } from "./stores/PicturesStore";

export interface IApp {
    stores: IAppStores;
}

export class App implements IApp {
    
    constructor(
        public readonly stores: IAppStores
    ) {
        
    }
    
    
}

export interface IAppStores {
    picturesStore: IPicturesStore;
}

export const AppStoresContext = React.createContext<IAppStores | null>(null);

export function injectFromApp<TInjectedProps extends object>(
    mapStoresToProps: (stores: IAppStores) => TInjectedProps
) {
    return function <TProps extends Partial<TInjectedProps>>(
        Component: React.ComponentType<TProps>
    ): React.FC<Omit<TProps, keyof TInjectedProps>> {
        const InjectedComponent: React.FC<Omit<TProps, keyof TInjectedProps>> = (props) => {
            const stores = React.useContext(AppStoresContext);
            if (!stores) {
                throw new Error("AppStoresContext is not provided.");
            }
            const injectedProps = mapStoresToProps(stores);
            return React.createElement(Component, { ...props, ...injectedProps } as unknown as TProps);
        };
        InjectedComponent.displayName = `injectFromApp(${Component.displayName || Component.name || "Component"})`;
        return InjectedComponent;
    };
}