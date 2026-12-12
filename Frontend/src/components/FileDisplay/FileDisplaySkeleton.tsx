import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { Colors } from '@theme/Theme';
import { Styles } from './FileDisplayStyles';

const fileNameWidths = ['64%', '47%', '76%', '55%', '69%', '51%', '73%', '59%', '67%', '44%'] as const;

export default function FileDisplaySkeleton() {
  const opacity = useSharedValue(1);
  const fadeStyle = useAnimatedStyle(() => ({ opacity: opacity.get() }));

  useEffect(() => {
    opacity.set(withRepeat(
      withTiming(0.45, { duration: 800, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    ));
    return () => cancelAnimation(opacity);
  }, [opacity]);

  return (
    <Animated.View
      accessible
      accessibilityLabel="Loading music folder"
      accessibilityRole="progressbar"
      accessibilityState={{ busy: true }}
      style={[Styles.List, SkeletonStyles.List, fadeStyle]}
    >
      <View style={Styles.SearchContainer}>
        <View style={[Styles.SearchImage, SkeletonStyles.Block]} />
        <View style={[Styles.SearchInput, SkeletonStyles.SearchField]}>
          <View style={[SkeletonStyles.Line, SkeletonStyles.SearchLine]} />
        </View>
      </View>

      <View style={Styles.FolderPathBar}>
        <View style={[Styles.FolderPathIcon, SkeletonStyles.Block]} />
        <View style={[SkeletonStyles.Line, SkeletonStyles.FolderPathLine]} />
      </View>

      <View style={Styles.RandomPlayContainer}>
        <View style={[Styles.RandomPlayImage, SkeletonStyles.Block]} />
        <View style={[SkeletonStyles.Line, SkeletonStyles.RandomPlayLine]} />
      </View>

      <View style={SkeletonStyles.Rows}>
        {fileNameWidths.map((width) => (
          <View key={width} style={Styles.MusicFileContainer}>
            <View style={Styles.MusicFile}>
              <View style={[Styles.FolderImage, SkeletonStyles.Block]} />
              <View style={[SkeletonStyles.Line, { width }]} />
            </View>
            <View style={[Styles.DeleteImage, SkeletonStyles.Block]} />
          </View>
        ))}
      </View>
    </Animated.View>
  );
}

const SkeletonStyles = StyleSheet.create({
  List: {
    flex: 1,
    overflow: 'hidden',
  },
  SearchField: {
    minHeight: 46,
    justifyContent: 'center',
    backgroundColor: Colors.drawerBackground,
  },
  Block: {
    borderRadius: 6,
    backgroundColor: Colors.drawerActiveBackground,
  },
  Line: {
    flexShrink: 1,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.drawerActiveBackground,
  },
  SearchLine: {
    width: '55%',
  },
  FolderPathLine: {
    width: '36%',
    height: 8,
  },
  RandomPlayLine: {
    width: 80,
  },
  Rows: {
    gap: Styles.ItemSeparator.height,
  },
});
