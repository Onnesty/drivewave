import { Image, Text, TouchableOpacity, View } from 'react-native';
import type { AudioStatus } from 'expo-audio';
import { Colors } from '@theme/Theme';
import { Styles } from './TrackPlayerStyles';
import { FilterMusicName } from '@services/NameFilter';

interface TrackPlayerProps {
  trackName: string;
  status: Pick<AudioStatus, 'duration' | 'currentTime' | 'error' | 'playing'>;
  onStop: () => void;
  onTogglePlayback: () => void;
  onSeek: (seconds: number) => void;
  onNextTrack: () => void;
}

function FormatPlaybackTime(Seconds: number) {
  const WholeSeconds = Math.floor(Seconds);
  const Minutes = Math.floor(WholeSeconds / 60);
  return `${Minutes}:${String(WholeSeconds % 60).padStart(2, '0')}`;
}

export default function TrackPlayer({
  trackName: TrackName,
  status: Status,
  onStop: StopTrack,
  onTogglePlayback: TogglePlayback,
  onSeek: SeekBy,
  onNextTrack: PlayNextTrack,
}: TrackPlayerProps) {
  const Duration = Number.isFinite(Status.duration) && Status.duration > 0 ? Status.duration : 0;
  const Elapsed = Number.isFinite(Status.currentTime)
    ? Math.min(Duration, Math.max(0, Status.currentTime))
    : 0;
  const Progress = Duration > 0 ? (Elapsed / Duration) * 100 : 0;

  return (
    <View style={Styles.MusicPlayerContainer}>
      <View style={Styles.MusicPlayerHeader}>
        <TouchableOpacity
          style={Styles.PlayerExitButton}
          accessibilityRole="button"
          accessibilityLabel="Stop playback"
          onPress={StopTrack}
        >
          <Text style={Styles.PlayerExitIcon} accessible={false}>×</Text>
        </TouchableOpacity>
        <Text style={Styles.MusicPlayerTitle} numberOfLines={1}>
          {FilterMusicName(TrackName)}
        </Text>
      </View>
      {Status.error ? (
        <Text style={Styles.MusicPlayerText}>Could not play this file.</Text>
      ) : (
        <View style={Styles.MusicProgress}>
          <View
            style={Styles.MusicProgressTrack}
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel="Playback progress"
            accessibilityValue={{ min: 0, max: 100, now: Math.round(Progress) }}
          >
            <View style={[Styles.MusicProgressFill, { width: `${Progress}%` }]} />
          </View>
          <View style={Styles.MusicProgressTimes}>
            <Text style={Styles.MusicPlayerText}>{FormatPlaybackTime(Elapsed)}</Text>
            <Text style={Styles.MusicPlayerText}>
              {Duration > 0 ? FormatPlaybackTime(Duration) : '--:--'}
            </Text>
          </View>
        </View>
      )}


      <View style={Styles.ControlContainer}>
        <View style={Styles.PlayerSeekControls}>
          <TouchableOpacity
            style={Styles.PlayerControlButton}
            accessibilityRole="button"
            accessibilityLabel="Back 10 seconds"
            onPress={() => SeekBy(-10)}
          >
            <Image
              tintColor={Colors.drawerInactiveText}
              style={Styles.PlayerControlImage}
              source={require("@assets/Images/SkipBackward.png")}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[Styles.PlayerControlButton, Styles.PlayerPrimaryControl]}
            accessibilityRole="button"
            accessibilityLabel={Status.playing ? "Pause" : "Play"}
            onPress={TogglePlayback}
          >
            <Image
              tintColor={Colors.accent}
              style={Styles.PlayerControlImage}
              source={Status.playing ? require("@assets/Images/Pause.png") : require("@assets/Images/Play.png")}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={Styles.PlayerControlButton}
            accessibilityRole="button"
            accessibilityLabel="Forward 10 seconds"
            onPress={() => SeekBy(10)}
          >
            <Image
              tintColor={Colors.drawerInactiveText}
              style={Styles.PlayerControlImage}
              source={require("@assets/Images/SkipForward.png")}
            />
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          style={[Styles.PlayerControlButton, Styles.PlayerNextControl]}
          accessibilityRole="button"
          accessibilityLabel="Next track"
          onPress={PlayNextTrack}
        >
          <Image
            tintColor={Colors.drawerInactiveText}
            style={Styles.PlayerControlImage}
            source={require("@assets/Images/Next.png")}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}
