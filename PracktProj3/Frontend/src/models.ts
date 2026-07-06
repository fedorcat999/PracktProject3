export interface IUser {
    id: string;
    username: string;
}

export interface IRoom {
    id: string;
    name: string;
    createdAt: string; 
}

export interface IMediaMessage {
    id: string;
    text: string;
    mediaUrl?: string;
    timestamp: string;
    username: string;
    roomId: string;
}