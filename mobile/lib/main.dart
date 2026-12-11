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
  static const Color slate = Color(0xFF64748B);
  static const Color border = Color(0xFFE2E8F0);
}

class _SmoothPageTransitionsBuilder extends PageTransitionsBuilder {
  const _SmoothPageTransitionsBuilder();

  @override
  Widget buildTransitions<T>(
    PageRoute<T> route,
    BuildContext context,
    Animation<double> animation,
    Animation<double> secondaryAnimation,
    Widget child,
  ) {
    final curved = CurvedAnimation(
      parent: animation,
      curve: Curves.easeOutCubic,
      reverseCurve: Curves.easeInCubic,
    );
    return FadeTransition(
      opacity: curved,
      child: SlideTransition(
        position: Tween<Offset>(
          begin: const Offset(0, 0.03),
          end: Offset.zero,
        ).animate(curved),
        child: child,
      ),
    );
  }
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
        pageTransitionsTheme: const PageTransitionsTheme(
          builders: {
            TargetPlatform.android: _SmoothPageTransitionsBuilder(),
            TargetPlatform.iOS: _SmoothPageTransitionsBuilder(),
            TargetPlatform.windows: _SmoothPageTransitionsBuilder(),
            TargetPlatform.macOS: _SmoothPageTransitionsBuilder(),
            TargetPlatform.linux: _SmoothPageTransitionsBuilder(),
          },
        ),
        appBarTheme: const AppBarTheme(
          backgroundColor: JsnBrand.ivory,
          foregroundColor: JsnBrand.navy,
          elevation: 0,
          scrolledUnderElevation: 0,
          centerTitle: false,
        ),
        elevatedButtonTheme: ElevatedButtonThemeData(
          style: ElevatedButton.styleFrom(
            backgroundColor: JsnBrand.navy,
            foregroundColor: Colors.white,
            elevation: 0,
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(12),
            ),
            padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 15),
            textStyle: const TextStyle(
              fontWeight: FontWeight.w600,
              fontSize: 14,
              letterSpacing: 0.2,
            ),
          ),
        ),
        useMaterial3: true,
      ),
      home: const SplashScreen(),
    );
  }
}
