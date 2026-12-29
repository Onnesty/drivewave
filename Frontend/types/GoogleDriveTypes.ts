export interface DriveDataStruct {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime: string;
}

export interface DriveFolderData {
  ID: string;
  Name: string;
  Type: "Folder" | "Music";
}

export interface DriveChange {
  fileId: string;
  removed: boolean;
  file?: {
    id: string;
    name: string;
    mimeType: string;
    parents?: string[];
    modifiedTime?: string;
    trashed?: boolean;
  };
}

export interface DriveChangesResponse {
  changes: DriveChange[];
  nextPageToken?: string;
  newStartPageToken?: string;
}
