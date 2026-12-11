import 'package:flutter/material.dart';
import 'screens/splash_screen.dart';

void main() {
  runApp(const JsnEnglishApp());
}

class JsnEnglishApp extends StatelessWidget {
  const JsnEnglishApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'JSN English Learning',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        // Premium Navy Blue Brand Color
        primaryColor: const Color(0xFF0F172A),
        scaffoldBackgroundColor: const Color(0xFFF8FAFC),
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFF0F172A),
          primary: const Color(0xFF0F172A),
          secondary: const Color(0xFFC6A664), // Gold
        ),
        fontFamily: 'Roboto', // We can change this to a custom font later
        useMaterial3: true,
      ),
      home: const SplashScreen(),
    );
  }
}
