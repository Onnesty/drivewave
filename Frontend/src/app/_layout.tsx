import {
  Drawer,
  DrawerContentScrollView,
  DrawerItemList,
  DrawerToggleButton,
  type DrawerNavigationOptions,
} from 'expo-router/drawer';
import { usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Colors, Fonts } from '@theme/Theme';
import { logError, logEvent } from '@services/AppLogger';
  
import { 
  useEffect,
  createContext,
} from 'react';

import { useFonts } from 'expo-font';
import { Outfit_800ExtraBold } from '@expo-google-fonts/outfit/800ExtraBold';
import { Onest_800ExtraBold } from '@expo-google-fonts/onest/800ExtraBold';

import { Image, Text, View, type ImageSourcePropType } from 'react-native';

import { LogBox } from 'react-native';
import { useMusicPlayer } from '@services/AudioManager';
import type { MusicPlayerContextStruct } from '@app-types/AudioManagerTypes';


// Hides all yellow warnings and red error banners on the device screen for Expo Go
LogBox.ignoreAllLogs(true);

void SplashScreen.preventAutoHideAsync();

const drawerLogo = require('@assets/Images/Logo.png');



function screenOptionsWithIcon(title: string, icon: ImageSourcePropType): DrawerNavigationOptions {
  return {
    title,
    headerLeft: ({ tintColor }) => (
      <DrawerToggleButton imageSource={icon} tintColor={tintColor} />
    ),
    drawerIcon: ({ color, size }) => (
      <Image source={icon} style={{ width: size, height: size, tintColor: color }} />
    ),
    
  };
}

export const MusicPlayerContext = createContext<MusicPlayerContextStruct | undefined>(undefined);

export default function RootLayout() {
  const pathname = usePathname();

  const [fontsLoaded, fontError] = useFonts({
    [Fonts.title]: Outfit_800ExtraBold,
    [Fonts.text]: Onest_800ExtraBold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) SplashScreen.hide();
    if (fontError) {
      logError('startup.fonts.failed', fontError);
      throw fontError;
    }
    if (fontsLoaded) logEvent('startup.fontsLoaded');
  }, [fontsLoaded, fontError]);

  useEffect(() => {
    logEvent('navigation.screenChanged', { pathname });
  }, [pathname]);

  
  const MusicPlayer = useMusicPlayer();

  


  if (!fontsLoaded) return null;


  
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="light" />

      <MusicPlayerContext.Provider value={MusicPlayer}>
        <Drawer
        drawerContent={(props) => (
          <DrawerContentScrollView {...props}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 10,
                paddingHorizontal: 20,
                paddingVertical: 16,
              }}
            >
              <Image
                accessible={false}
                source={drawerLogo}
                style={{ width: 40, height: 30, tintColor: Colors.accent, objectFit: 'contain'}}
              />
              <Text
                accessibilityRole="header"
                style={{ color: Colors.text, fontSize: 22, flexShrink: 1, fontFamily: Fonts.title }}
              >
                DriveWave
              </Text>
            </View>
            <DrawerItemList {...props} />
          </DrawerContentScrollView>
        )}
        screenOptions={{
          headerStyle: { backgroundColor: Colors.background },
          headerLeftContainerStyle: { paddingStart: 12 },
          headerRightContainerStyle: { paddingEnd: 12 },
          headerShadowVisible: false,
          headerTintColor: Colors.accent,
          headerTitleStyle: { color: Colors.text, fontSize: 20, fontFamily: Fonts.text},
          sceneStyle: { backgroundColor: Colors.background },
          drawerLabelStyle: { color: Colors.text, fontSize: 14, fontFamily: Fonts.text },
          drawerStyle: { backgroundColor: Colors.drawerBackground },
          drawerActiveBackgroundColor: Colors.drawerActiveBackground,
          drawerActiveTintColor: Colors.accent,
          drawerInactiveTintColor: Colors.drawerInactiveText,
          drawerItemStyle: { borderRadius: 12 },
          drawerType: "front",
          overlayColor: Colors.drawerOverlay,
          swipeEdgeWidth: 100,
          swipeMinDistance: 90,
        }}
      >
        <Drawer.Screen
          name="app"
          options={screenOptionsWithIcon('Music', require('@assets/Images/Music.png'))}
        
        />
        <Drawer.Screen
          name="drivepage"
          options={screenOptionsWithIcon('Google Drive', require('@assets/Images/Drive.png'))}
        />
        <Drawer.Screen
          name="settings"
          options={screenOptionsWithIcon('Settings', require('@assets/Images/Settings.png'))}
        />
        <Drawer.Screen name="index" options={{ drawerItemStyle: { display: 'none' } }} />


      </Drawer>
      </MusicPlayerContext.Provider>
      
    </GestureHandlerRootView>
  );
}
