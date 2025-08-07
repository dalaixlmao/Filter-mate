import { configureStore } from "@reduxjs/toolkit";
import counterReducer from "./slice";
import searchPresetsReducer from "./searchPresets";
import websocketReducer from "./websocketSlice";

export const makeStore = () => {
  return configureStore({
    reducer: {
      counter: counterReducer,
      searchPresets: searchPresetsReducer,
      websocket: websocketReducer
    },
  });
};

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
