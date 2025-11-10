"use client";

import { Provider } from "react-redux";
import { store, persistor } from "./store";
import { PersistGate } from "redux-persist/integration/react";
import { Toaster } from "react-hot-toast";
import { SessionProvider } from "next-auth/react";

const AppProviders = ({ children }) => {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <SessionProvider>
          {children}
          <Toaster
            position="top-right"
            reverseOrder={false}
            toastOptions={{
              duration: 3000,
              style: {
                background: "#ffff",
                color: "#000000",
                fontWeight: "300",
                borderRadius: "8px",
                marginTop: "20px",
              },
            }}
          />
        </SessionProvider>
      </PersistGate>
    </Provider>
  );
};

export default AppProviders;
