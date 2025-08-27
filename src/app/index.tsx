import { StyleSheet, Text, View, TextInput, Pressable } from 'react-native';
import { useState } from 'react';
import * as FileSystem from 'expo-file-system';
import { Buffer } from 'buffer';
import AudioPlayer from '../components/AudioPlayer';
import CustomButton from '../components/CustomButton';

export default function App() {
  const [text, setText] = useState('');

  const [audiFileUri, setAudioFileUri] = useState('');

  const handleConvert = async () => {
    console.log(text);

    const response = await fetch('/api/tts', {
      method: 'POST',
      body: JSON.stringify({
        text,
      }),
    });

    if (!response.ok) {
      console.log('Failed to fetch audio');
      throw new Error('Failed to fetch audio');
    }

    try {
      const arrayBuffer = await response.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);

      const fileUri =
        FileSystem.documentDirectory + new Date().toISOString() + '.mp3';

      await FileSystem.writeAsStringAsync(
        fileUri,
        Buffer.from(uint8Array).toString('base64'),
        { encoding: FileSystem.EncodingType.Base64 }
      );

      setAudioFileUri(fileUri);
    } catch (error) {
      console.log('Failed to saved the generated audio file.', error);
    }

    setText('');
  };

  return (
    <View style={styles.container}>
      <TextInput
        value={text}
        onChangeText={setText}
        placeholder='Enter text'
        style={styles.input}
        multiline
      />

      <CustomButton title='Convert to audio' onPress={handleConvert} />

      {audiFileUri && <AudioPlayer uri={audiFileUri} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 10,
    gap: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: 'gainsboro',
    padding: 10,
    borderRadius: 10,
    minHeight: 150,
  },
});