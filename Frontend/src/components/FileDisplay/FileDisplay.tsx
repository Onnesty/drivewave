import { Directory, File } from 'expo-file-system';
import { FlatList, Image, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Colors } from '@theme/Theme';
import { Styles } from './FileDisplayStyles';
import { useState } from 'react';

import { FilterMusicName } from '@services/NameFilter';


interface FileDisplayProps {
  Entries: (Directory | File)[];
  FolderPath: readonly string[];
  SearchQuery: string;
  OnSearchChange: (query: string) => void;
  OnEntrySelect: (entry: Directory | File) => void;
  OnDelete : (FileObj : File) => void;
  OnRandomPlay : () => void;
}

export default function FileDisplay({
  Entries: Entries,
  FolderPath: FolderPath,
  SearchQuery: SearchQuery,
  OnSearchChange,
  OnEntrySelect,
  OnDelete,
  OnRandomPlay,
}: FileDisplayProps) {
  

  const FolderPathLabel = FolderPath
    .map((URI) => {
      const Folder = new Directory(URI);
      return ((Folder.name || Folder.uri).replace(/^primary:/i, ""))

    })
    .filter(Boolean)
    .join(" / ") || "Storage"

  
  const Query = SearchQuery.trim().toLowerCase();
  const VisibleEntries = Query
    ? Entries.filter((Entry) => Entry.name.toLowerCase().includes(Query))
    : Entries;

  const ShowPlayRandom = VisibleEntries.some((Entry) => Entry instanceof File);

  return (
    <FlatList
      data={VisibleEntries}
      numColumns={1}
      keyExtractor={(Item) => Item.uri}
      style={Styles.List}
      ItemSeparatorComponent={() => <View style={Styles.ItemSeparator} />}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <View>
          <View style={Styles.SearchContainer}>
            <Image source={require("@assets/Images/Search.png")} style={Styles.SearchImage} tintColor={Colors.text} />
            <TextInput
              style={Styles.SearchInput}
              value={SearchQuery}
              onChangeText={OnSearchChange}
              placeholder="Search this folder"
              placeholderTextColor={Colors.muted}
              accessibilityLabel="Search this folder"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>
          <View style={Styles.FolderPathBar}>
            <Image
              accessible={false}
              source={require("@assets/Images/MusicFolder.png")}
              style={Styles.FolderPathIcon}
              tintColor={Colors.accent}
            />
            <ScrollView
              style={Styles.FolderPathScroll}
              horizontal
              alwaysBounceHorizontal={false}
              keyboardShouldPersistTaps="handled"
            >
              <Text style={Styles.FolderPathText} accessibilityLabel={`Folder path: ${FolderPathLabel}`}>
                {FolderPathLabel}
              </Text>
            </ScrollView>
          </View>
          <TouchableOpacity style = {[Styles.RandomPlayContainer, {display : (ShowPlayRandom ? "flex" : "none")}]}
          onPress = {OnRandomPlay}
          >
            <Image style = {Styles.RandomPlayImage} source = {require("@assets/Images/Random.png")} tintColor={Colors.accent}></Image>
            <Text style = {Styles.RandomPlayText}> Play Random </Text>      
          </TouchableOpacity>
        </View>
      }
      ListEmptyComponent={
        Query ? <Text style={Styles.EmptyText}>No matching files or folders</Text> : undefined
      }
      renderItem={({ item: Item }) => (
        <View style={Styles.MusicFileContainer}>
          <TouchableOpacity onPress={() => OnEntrySelect(Item)} style={Styles.MusicFile}>
            <Image
              source={Item instanceof Directory
                ? require("@assets/Images/MusicFolder.png")
                : require("@assets/Images/MusicFile.png")}
              style={Styles.FolderImage}
            />
            <Text style={Styles.FolderText} numberOfLines={2} ellipsizeMode="tail">
              {Item instanceof File ? FilterMusicName(Item.name) : Item.name}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[Styles.DeleteContainer, { display: Item instanceof Directory ? "none" : "flex" }]}
            accessibilityRole="button"
            accessibilityLabel={`Delete ${Item.name}`}
            onPress={() => { if (Item instanceof File) OnDelete(Item); }}
          >
            <Image
              source={require("@assets/Images/Delete.png")}
              style={Styles.DeleteImage}
              tintColor={Colors.muted}
            />
          </TouchableOpacity>
        </View>
      )}
    />
  );
}
