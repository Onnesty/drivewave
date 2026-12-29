import type { AudioStatus } from "expo-audio";
import type { File } from "expo-file-system";
export interface MusicPlayerContextStruct {
  Track: File | null;
  Status: AudioStatus;
  StopTrack: () => void;
  PlayTrack: (MusicFile: File) => void;
  TogglePlayback: () => void;
  SeekBy: (Seconds: number) => Promise<void>;
}
