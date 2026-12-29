import type { Directory, File } from "expo-file-system";
import type { AudioStatus } from "expo-audio";
export interface FileDisplayProps {
  Entries: (Directory | File)[];
  FolderPath: readonly string[];
  SearchQuery: string;
  OnSearchChange: (query: string) => void;
  OnEntrySelect: (entry: Directory | File) => void;
  OnDelete: (FileObj: File) => void;
  OnRandomPlay: () => void;
}

export interface TrackPlayerProps {
  trackName: string;
  status: Pick<AudioStatus, "duration" | "currentTime" | "error" | "playing">;
  onStop: () => void;
  onTogglePlayback: () => void;
  onSeek: (seconds: number) => void;
  onNextTrack: () => void;
}
