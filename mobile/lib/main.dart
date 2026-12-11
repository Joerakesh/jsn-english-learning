import 'package:flutter/material.dart';
import 'screens/splash_screen.dart';

void main() {
  runApp(const JsnEnglishApp());
}

class JsnBrand {
  static const Color navy = Color(0xFF0F213B);
  static const Color navyLight = Color(0xFF172E4E);
  static const Color ivory = Color(0xFFFAF9F6);
  static const Color amber = Color(0xFFD97706);
  static const Color amberDark = Color(0xFFB45309);
  static const Color slate = Color(0xFF475569);
  static const Color border = Color(0xFFE2E8F0);
}

class JsnEnglishApp extends StatelessWidget {
  const JsnEnglishApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'JSN English Learning',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        primaryColor: JsnBrand.navy,
        scaffoldBackgroundColor: JsnBrand.ivory,
        colorScheme: ColorScheme.fromSeed(
          seedColor: JsnBrand.navy,
          primary: JsnBrand.navy,
          secondary: JsnBrand.amber,
          surface: Colors.white,
        ),
        appBarTheme: const AppBarTheme(
          backgroundColor: JsnBrand.navy,
          foregroundColor: Colors.white,
          elevation: 0,
          centerTitle: false,
        ),
        elevatedButtonTheme: ElevatedButtonThemeData(
          style: ElevatedButton.styleFrom(
            backgroundColor: JsnBrand.navy,
            foregroundColor: Colors.white,
            elevation: 0,
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(10),
            ),
            padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
            textStyle: const TextStyle(
              fontWeight: FontWeight.w600,
              fontSize: 14,
            ),
          ),
        ),
        useMaterial3: true,
      ),
      home: const SplashScreen(),
    );
  }
}
