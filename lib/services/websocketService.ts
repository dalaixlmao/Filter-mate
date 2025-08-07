import { io, Socket } from 'socket.io-client';
import { AppDispatch } from '@/store/store';
import { 
  connectionEstablished, 
  connectionLost,
  connectionError,
  updateUsers,
  userJoined,
  userLeft,
  userActivity,
  syncReceived,
  User
} from '@/store/websocketSlice';
import { setColorFilter, setShapeFilter, setSizeFilter, setPlanetText } from '@/store/slice';
import { Attributes } from '@/lib/types';

class WebSocketService {
  private socket: Socket | null = null;
  private dispatch: AppDispatch | null = null;
  private roomId: string | null = null;
  private userId: string | null = null;
  private username: string | null = null;

  initialize(dispatch: AppDispatch) {
    this.dispatch = dispatch;
  }

  connect(roomId: string, username: string) {
    if (!this.dispatch) {
      console.error('WebSocketService not initialized with dispatch');
      return;
    }

    // Generate a unique user ID
    this.userId = `user_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    this.username = username;
    this.roomId = roomId;

    // Connect to the WebSocket server
    try {
      this.socket = io(process.env.NEXT_PUBLIC_WEBSOCKET_URL || 'https://api-planets.vercel.app', {
        query: {
          roomId,
          userId: this.userId,
          username
        }
      });

      this.setupEventListeners();
      this.dispatch(connectionEstablished(roomId));
    } catch (error) {
      this.dispatch(connectionError('Failed to connect to real-time server'));
      console.error('WebSocket connection error:', error);
    }
  }

  private setupEventListeners() {
    if (!this.socket || !this.dispatch) return;

    // Connection events
    this.socket.on('connect', () => {
      this.dispatch!(connectionEstablished(this.roomId!));
    });

    this.socket.on('disconnect', () => {
      this.dispatch!(connectionLost());
    });

    this.socket.on('connect_error', (error) => {
      this.dispatch!(connectionError(`Connection error: ${error.message}`));
    });

    // User presence events
    this.socket.on('users', (users: User[]) => {
      this.dispatch!(updateUsers(users));
    });

    this.socket.on('user_joined', (user: User) => {
      this.dispatch!(userJoined(user));
    });

    this.socket.on('user_left', (userId: string) => {
      this.dispatch!(userLeft(userId));
    });

    this.socket.on('user_activity', (data: { userId: string, isActive: boolean }) => {
      this.dispatch!(userActivity({ id: data.userId, isActive: data.isActive }));
    });

    // Filter sync events
    this.socket.on('filter_update', (data: {
      userId: string,
      filters: {
        colorFilter?: Attributes[],
        shapeFilter?: Attributes[],
        sizeFilter?: Attributes[],
        planetText?: string
      }
    }) => {
      // Don't apply our own updates
      if (data.userId === this.userId) return;

      const { filters } = data;
      
      // Apply remote filter updates to local state
      if (filters.colorFilter !== undefined) {
        this.dispatch!(setColorFilter(filters.colorFilter));
      }
      
      if (filters.shapeFilter !== undefined) {
        this.dispatch!(setShapeFilter(filters.shapeFilter));
      }
      
      if (filters.sizeFilter !== undefined) {
        this.dispatch!(setSizeFilter(filters.sizeFilter));
      }
      
      if (filters.planetText !== undefined) {
        this.dispatch!(setPlanetText(filters.planetText));
      }

      this.dispatch!(syncReceived());
    });
  }

  // Emit filter changes to collaborators
  syncFilters(filters: {
    colorFilter?: Attributes[],
    shapeFilter?: Attributes[],
    sizeFilter?: Attributes[],
    planetText?: string
  }) {
    if (!this.socket || !this.userId) return;

    this.socket.emit('filter_update', {
      userId: this.userId,
      filters
    });
  }

  // User started/stopped interacting with filters
  updateActivity(isActive: boolean) {
    if (!this.socket || !this.userId) return;

    this.socket.emit('user_activity', {
      userId: this.userId,
      isActive
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    
    this.roomId = null;
    this.userId = null;
  }
}

// Singleton instance
const websocketService = new WebSocketService();
export default websocketService;