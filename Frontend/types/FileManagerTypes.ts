export interface FileSystemContent {
  URI: string;
  Points: number;
}

export type FileSystemMapStruct = Record<string, FileSystemContent[]>;
