import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "./store";

export interface User {
  id: string;
  username: string;
  isActive: boolean;
  lastActive: string;
  avatar?: string;
}

export interface WebSocketState {
  isConnected: boolean;
  users: User[];
  connectionError: string | null;
  lastUpdate: string | null;
  roomId: string | null;
}

const initialState: WebSocketState = {
  isConnected: false,
  users: [],
  connectionError: null,
  lastUpdate: null,
  roomId: null
};

const websocketSlice = createSlice({
  name: "websocket",
  initialState,
  reducers: {
    connectionEstablished(state, action: PayloadAction<string>) {
      state.isConnected = true;
      state.connectionError = null;
      state.roomId = action.payload;
    },
    connectionLost(state) {
      state.isConnected = false;
    },
    connectionError(state, action: PayloadAction<string>) {
      state.connectionError = action.payload;
      state.isConnected = false;
    },
    updateUsers(state, action: PayloadAction<User[]>) {
      state.users = action.payload;
    },
    userJoined(state, action: PayloadAction<User>) {
      if (!state.users.some(user => user.id === action.payload.id)) {
        state.users.push(action.payload);
      }
    },
    userLeft(state, action: PayloadAction<string>) {
      state.users = state.users.filter(user => user.id !== action.payload);
    },
    userActivity(state, action: PayloadAction<{ id: string, isActive: boolean }>) {
      const { id, isActive } = action.payload;
      const user = state.users.find(u => u.id === id);
      if (user) {
        user.isActive = isActive;
        user.lastActive = new Date().toISOString();
      }
    },
    syncReceived(state) {
      state.lastUpdate = new Date().toISOString();
    },
    leaveRoom(state) {
      state.roomId = null;
      state.users = [];
    }
  }
});

export const {
  connectionEstablished,
  connectionLost,
  connectionError,
  updateUsers,
  userJoined,
  userLeft,
  userActivity,
  syncReceived,
  leaveRoom
} = websocketSlice.actions;

export const selectIsConnected = (state: RootState) => state.websocket.isConnected;
export const selectActiveUsers = (state: RootState) => 
  state.websocket.users.filter(user => user.isActive);
export const selectRoomId = (state: RootState) => state.websocket.roomId;

export default websocketSlice.reducer;