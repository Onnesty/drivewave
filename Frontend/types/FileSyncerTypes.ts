export type SyncStatus =
  | "Synced"
  | "PendingUpload"
  | "PendingDownload"
  | "PendingDeleteLocal"
  | "PendingDeleteDrive"
  | "Conflict";

export interface SyncProfile {
  ID: string;
  Name: string;
  DriveID?: string;
  LocalURI?: string;
  LocalExists: boolean;
  DriveExists: boolean;
  LocalModifiedTime?: number;
  DriveModifiedTime?: string;
  LastSyncedHash?: string;
  Status: SyncStatus;
}

export interface SyncProfileMap {
  LastPageToken?: string;
  Data: Record<string, SyncProfile[]>;
}
