import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  AudioModule,
  RecordingPresets,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { useEffect, useState } from 'react';
import AudioPlayer from '../components/AudioPlayer';
import CustomButton from '../components/CustomButton';
import * as FileSystem from 'expo-file-system';
export default function App() {
  const audioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);

  const [audioFileUri, setAudioFileUri] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [transcription, setTranscription] = useState('');

  const [playbackPosition, setPlaybackPosition] = useState(0);


  const handleStartRecording = async () => {
    await audioRecorder.prepareToRecordAsync();
    await audioRecorder.record();

    setIsRecording(true);
    setAudioFileUri('');
    setTranscription('');
  };

  const handleStopRecording = async () => {
    await audioRecorder.stop();

    if (audioRecorder.uri) {
      setAudioFileUri(audioRecorder.uri);
    }

    setIsRecording(false);
    console.log('audioRecorder: ', audioRecorder.uri);
  };

  useEffect(() => {
    (async () => {
      const status = await AudioModule.requestRecordingPermissionsAsync();
      if (!status.granted) {
        Alert.alert('Permission to access microphone was denied');
      }
    })();
  }, []);

  const handleConvert = async () => {
    if (!audioFileUri) {
      Alert.alert('No audio file to convert');
      return;
    }

    const base64Audio = await FileSystem.readAsStringAsync(audioFileUri, { // file system
      encoding: FileSystem.EncodingType.Base64,
    });

    const response = await fetch('/api/stt', {
      method: 'POST',
      body: JSON.stringify({ base64Audio }),
    });

    const data = await response.json();
    console.log('data: ', data);
    setTranscription(data.transcription);
  };

  console.log('audioRecorder.uri: ', audioFileUri);

  return (
    <View style={styles.container}>
      {isRecording ? (
        <Pressable
          onPress={handleStopRecording}
          style={{
            width: 50,
            aspectRatio: 1,
            borderRadius: 100,
            backgroundColor: 'crimson',
            position: 'absolute',
            bottom: 10,
            right: 10,
          }}
        />
      ) : (
        <Pressable
          onPress={handleStartRecording}
          style={{
            width: 50,
            aspectRatio: 1,
            borderRadius: 100,
            backgroundColor: 'gainsboro',
            position: 'absolute',
            bottom: 10,
            right: 10,
          }}
        />
      )}

      {audioFileUri && (
        <View>
          <AudioPlayer
            uri={audioFileUri}
            onPlaybackPositionChange={setPlaybackPosition}
          />
          <CustomButton title='Convert to text' onPress={handleConvert} />
        </View>
      )}

      {transcription && (
        <View>
          <Text style={{ fontSize: 20, fontWeight: '600', lineHeight: 30 }}>
            {transcription.words.map((word, index) => (
              <Text
                key={index}
                style={{
                  backgroundColor:
                    playbackPosition > word.start && playbackPosition < word.end // Highlighting the current word playing
                      ? 'pink'
                      : 'transparent',
                }}
              >
                {word.text}
              </Text>
            ))}
          </Text>
        </View>
      )}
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
});