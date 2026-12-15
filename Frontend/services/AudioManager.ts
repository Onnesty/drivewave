import { useAudioPlayer, useAudioPlayerStatus, setAudioModeAsync } from 'expo-audio';
import { File } from 'expo-file-system';
import { useState, useEffect } from 'react';
import { logError, logEvent } from './AppLogger';
import { type AudioStatus } from 'expo-audio';

export interface MusicPlayerContextStruct {
  Track : File | null,
  Status : AudioStatus, 
  StopTrack : () => void, 
  PlayTrack : (MusicFile: File) => void, 
  TogglePlayback : () => void, 
  SeekBy : (Seconds: number) => Promise<void>
  
}

export function useMusicPlayer() {

    useEffect(() => {
      logEvent('audio.configure');
      setAudioModeAsync({
        shouldPlayInBackground: true,
        playsInSilentMode: true,
        interruptionMode: 'doNotMix',

      }).catch((error) => {
        logError('audio.configure.failed', error);
      })
    }, [])

    // TODO: Switch to useAudioPlaylist with the current track and one upcoming pick.
    // Enable showNextTrack for lock-screen and notification controls. On each track
    // change, update the previous track's points and queue the next least-played track.
    // Use playlist.next() in the app and remove the existing didJustFinish autoplay handler.
    const Player = useAudioPlayer(null);
    const Status = useAudioPlayerStatus(Player);
    const [Track, SetTrack] = useState<File | null>(null);

    const PlayTrack = (MusicFile : File) => {
        logEvent('playback.playTrack');
        Player.replace({uri : MusicFile.uri});

        SetTrack(MusicFile);

        Player.setActiveForLockScreen(true, {
          title: MusicFile.name.replace(/\s*\([^()]*\)/g, "").replace(/\.mp3$/i, '')
        })

        Player.play();

    }

    const TogglePlayback = () => {
      if (!Track) return;

      if (Player.playing) {
        logEvent('playback.pause');
        Player.pause();
      } else if (
        Status.error ||
        (Status.duration > 0 && Status.currentTime >= Status.duration)
      ) {
        PlayTrack(Track);
      } else {
        logEvent('playback.resume');
        Player.play();
      }
    }

    const StopTrack = () => {
      logEvent('playback.stop');
      Player.pause();
      SetTrack(null);
      Player.clearLockScreenControls()

    }

    const SeekBy = async (Seconds: number) => {
      const Duration = Player.duration;
      if (!Track || !Number.isFinite(Duration) || Duration <= 0) return;

      const Target = Math.max(0, Math.min(Duration, Player.currentTime + Seconds));
      logEvent('playback.seek', { offsetSeconds: Seconds, targetSeconds: Target });

      try {
          await Player.seekTo(Target);
      } catch (Error) {
          logError('playback.seek.failed', Error);
      }
};

  return { Track, Status, StopTrack, PlayTrack, TogglePlayback, SeekBy };
}
