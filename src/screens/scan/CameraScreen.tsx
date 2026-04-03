import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, Pressable, Image, Alert } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import type { RouteProp } from '@react-navigation/native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { GroupStackParamList } from '@/navigation/types';
import { colors, spacing } from '@/styles';
import { Button } from 'react-native-paper';

type Nav = NativeStackNavigationProp<GroupStackParamList, 'Camera'>;
type Route = RouteProp<GroupStackParamList, 'Camera'>;

export default function CameraScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { groupId } = route.params;
  const [permission, requestPermission] = useCameraPermissions();
  const [photo, setPhoto] = useState<string | null>(null);
  const cameraRef = useRef<CameraView>(null);

  if (!permission) return <View style={styles.container} />;

  if (!permission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.permissionText}>Camera permission is needed to scan bills</Text>
        <Button
          mode="contained"
          onPress={requestPermission}
          buttonColor={colors.primary}
          accessibilityLabel="Grant camera permission"
        >
          Grant Permission
        </Button>
        <Button
          mode="text"
          onPress={() => navigation.goBack()}
          textColor={colors.textSecondary}
          accessibilityLabel="Go back"
        >
          Go Back
        </Button>
      </View>
    );
  }

  const handleCapture = async () => {
    if (!cameraRef.current) return;
    try {
      const result = await cameraRef.current.takePictureAsync({ quality: 0.8 });
      if (result) setPhoto(result.uri);
    } catch {
      Alert.alert('Error', 'Failed to capture photo.');
    }
  };

  if (photo) {
    return (
      <View style={styles.container}>
        <Image source={{ uri: photo }} style={styles.preview} />
        <View style={styles.previewActions}>
          <Button
            mode="outlined"
            onPress={() => setPhoto(null)}
            textColor={colors.textInverse}
            style={styles.retakeButton}
          >
            Retake
          </Button>
          <Button
            mode="contained"
            onPress={() => navigation.navigate('ScanResult', { groupId })}
            buttonColor={colors.primary}
            style={styles.useButton}
          >
            Use Photo
          </Button>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView ref={cameraRef} style={styles.camera} facing="back">
        {/* Guide overlay */}
        <View style={styles.overlay}>
          <Pressable style={styles.backButton} onPress={() => navigation.goBack()}>
            <Text style={styles.backText}>✕</Text>
          </Pressable>

          <View style={styles.guide}>
            <Text style={styles.guideText}>Align your bill within the frame</Text>
          </View>

          <Pressable style={styles.captureButton} onPress={handleCapture}>
            <View style={styles.captureInner} />
          </Pressable>
        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  camera: { flex: 1 },
  overlay: { flex: 1, justifyContent: 'space-between', padding: spacing.lg, paddingTop: 60 },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: { fontSize: 20, color: '#fff', fontWeight: '600' },
  guide: {
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
    borderRadius: 12,
    height: 300,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guideText: { color: 'rgba(255,255,255,0.7)', fontSize: 16 },
  captureButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 4,
    borderColor: '#fff',
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureInner: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#fff' },
  preview: { flex: 1, resizeMode: 'contain' },
  previewActions: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    backgroundColor: '#000',
  },
  retakeButton: { flex: 1, borderColor: 'rgba(255,255,255,0.5)', borderRadius: 12 },
  useButton: { flex: 1, borderRadius: 12 },
  permissionContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    gap: spacing.md,
    padding: spacing.lg,
  },
  permissionText: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
});
