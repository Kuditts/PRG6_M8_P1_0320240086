import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Modal,
  Pressable,
  ActivityIndicator,
  StyleSheet,
  Alert,
} from "react-native";
import MapView, { Marker } from "react-native-maps";
import * as Location from "expo-location";
import axios from "axios";

const BASE_URL = "http://10.1.16.185:9000/api/presensi";

export default function LocationScreen() {
  const [loading, setLoading]                   = useState(true);
  const [mapVisible, setMapVisible]             = useState(false);
  const [location, setLocation]                 = useState(null);
  const [region, setRegion]                     = useState(null);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [mapStatus, setMapStatus]               = useState("Belum dicek");

  // ================================================
  // GPS: Minta izin & ambil lokasi saat pertama buka
  // ================================================
  useEffect(() => {
    (async () => {
      // Meminta Perizinan Lokasi
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        Alert.alert("Izin Ditolak", "Aplikasi butuh akses lokasi untuk absensi.");
        setLoading(false);
        return;
      }

      // Mengambil Lokasi Saat Ini
      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      // Menyiapkan Region untuk Map
      const initial = {
        latitude:      loc.coords.latitude,
        longitude:     loc.coords.longitude,
        latitudeDelta:  0.01,
        longitudeDelta: 0.01,
      };

      // Set State Lokasi, Region, dan Marker Awal pada Peta
      setLocation(loc);
      setRegion(initial);
      setSelectedLocation(initial);
      setLoading(false);
    })();
  }, []);

  // ================================================
  // Validasi lokasi ke API Backend
  // ================================================
  const handleMapStatusChange = async () => {
    if (!selectedLocation) return;

    try {
      const lat = selectedLocation.latitude;
      const lng = selectedLocation.longitude;

      const res = await axios.post(`${BASE_URL}/locate`, { lat, lng });

      setMapStatus(res.data);
    } catch (err) {
      console.log("API ERROR:", err.message);
      Alert.alert("Error", "Gagal terhubung ke server.\nPastikan backend jalan & IP sudah benar.");
    }
  };

  // ================================================
  // Tarik peta kembali ke posisi GPS pengguna
  // ================================================
  const goToMyLocation = () => {
    if (!location) return;

    const newRegion = {
      latitude:      location.coords.latitude,
      longitude:     location.coords.longitude,
      latitudeDelta:  0.01,
      longitudeDelta: 0.01,
    };

    setRegion(newRegion);
    setSelectedLocation(newRegion);
  };

  // ================================================
  // Simpan koordinat marker yang dipilih di peta
  // ================================================
  const handleMapPress = (e) => {
    setSelectedLocation(e.nativeEvent.coordinate);
  };

  // ================================================
  // Loading screen saat GPS belum siap
  // ================================================
  if (loading || !region) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#111" />
        <Text style={styles.muted}>Mengambil lokasi GPS...</Text>
      </View>
    );
  }

  // ================================================
  // Render utama
  // ================================================
  return (
    <View style={styles.container}>

      {/* =========== HOME CARD =========== */}
      <View style={styles.card}>
        <Text style={styles.label}>📍 Your Location</Text>

        <Text style={styles.value}>
          Lat: {selectedLocation?.latitude?.toFixed(6)}
        </Text>

        <Text style={styles.value}>
          Lng: {selectedLocation?.longitude?.toFixed(6)}
        </Text>

        {/* Tombol buka peta untuk pilih lokasi */}
        <Pressable
          style={styles.primaryButton}
          onPress={() => setMapVisible(true)}
        >
          <Text style={styles.primaryText}>Choose Location</Text>
        </Pressable>

        {/* Tombol validasi lokasi ke backend */}
        <Pressable
          style={styles.primaryButton}
          onPress={handleMapStatusChange}
        >
          <Text style={styles.primaryText}>Check My Location</Text>
        </Pressable>

        {/* Status hasil validasi */}
        <Text style={[
          styles.statusText,
          mapStatus === "IN AREA"  && styles.statusIn,
          mapStatus === "OUT AREA" && styles.statusOut,
        ]}>
          Status Area : {mapStatus}
        </Text>
      </View>

      {/* =========== MAP MODAL =========== */}
      <Modal visible={mapVisible} animationType="slide">
        <View style={{ flex: 1 }}>

          {/* Peta interaktif */}
          <MapView
            style={{ flex: 1 }}
            region={region}
            onPress={handleMapPress}
          >
            {selectedLocation && (
              <Marker coordinate={selectedLocation} />
            )}
          </MapView>

          {/* Floating buttons pojok kanan bawah */}
          <View style={styles.floating}>

            {/* Tombol kembali ke lokasi GPS */}
            <Pressable onPress={goToMyLocation} style={styles.circleBtn}>
              <Text style={styles.icon}>📍</Text>
            </Pressable>

            {/* Tombol konfirmasi pilih lokasi */}
            <Pressable
              onPress={() => setMapVisible(false)}
              style={[styles.circleBtn, styles.confirm]}
            >
              <Text style={styles.icon}>✓</Text>
            </Pressable>

          </View>
        </View>
      </Modal>

    </View>
  );
}

// ================================================
// Styling
// ================================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F8FA",
    justifyContent: "center",
    alignItems: "center",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  card: {
    width: "85%",
    padding: 20,
    borderRadius: 16,
    backgroundColor: "white",
    alignItems: "center",
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    gap: 6,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  value: {
    fontSize: 13,
    color: "#555",
  },
  muted: {
    color: "#888",
    fontSize: 14,
  },
  primaryButton: {
    marginTop: 10,
    backgroundColor: "#111",
    paddingVertical: 10,
    paddingHorizontal: 28,
    borderRadius: 12,
    width: "100%",
    alignItems: "center",
  },
  primaryText: {
    color: "white",
    fontWeight: "600",
    fontSize: 14,
  },
  statusText: {
    marginTop: 8,
    fontSize: 13,
    fontWeight: "600",
    color: "#888",
  },
  statusIn: {
    color: "#16a34a",   // hijau = IN AREA
  },
  statusOut: {
    color: "#dc2626",   // merah = OUT AREA
  },
  floating: {
    position: "absolute",
    right: 16,
    bottom: 32,
    gap: 12,
  },
  circleBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center",
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  confirm: {
    backgroundColor: "#22C55E",
  },
  icon: {
    fontSize: 20,
  },
});
