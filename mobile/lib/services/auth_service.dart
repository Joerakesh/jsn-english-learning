import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

class AuthService {
  static const String _baseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'https://www.jsnenglishlearning.com/api',
  );
  static const String _loginUrl = '$_baseUrl/auth/login';
  static const String _registerUrl = '$_baseUrl/auth/register';
  static const String _meUrl = '$_baseUrl/auth/me';
  static const String _logoutUrl = '$_baseUrl/auth/logout';
  static const String _cookieKey = 'auth_cookie';

  static Future<bool> isLoggedIn() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.containsKey(_cookieKey);
  }

  static Future<String?> getCookie() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_cookieKey);
  }

  static Future<String?> login(String email, String password) async {
    try {
      final response = await http.post(
        Uri.parse(_loginUrl),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({'email': email, 'password': password}),
      );

      if (response.statusCode == 200) {
        String? rawCookie = response.headers['set-cookie'];
        if (rawCookie != null) {
          int index = rawCookie.indexOf(';');
          String cookie =
              (index == -1) ? rawCookie : rawCookie.substring(0, index);

          final prefs = await SharedPreferences.getInstance();
          await prefs.setString(_cookieKey, cookie);
          return null;
        }
        return "Login succeeded, but no session token was received.";
      } else {
        final body = jsonDecode(response.body);
        return body['message'] ?? "Invalid credentials. Please try again.";
      }
    } catch (_) {
      return "Connection error. Please check your internet.";
    }
  }

  static Future<String?> register({
    required String name,
    required String email,
    String? phone,
    required String password,
    required List<String> requestedCourses,
  }) async {
    try {
      final response = await http.post(
        Uri.parse(_registerUrl),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'name': name,
          'email': email,
          if (phone != null && phone.isNotEmpty) 'phone': phone,
          'password': password,
          'requestedCourses': requestedCourses,
        }),
      );

      if (response.statusCode == 201 || response.statusCode == 200) {
        return null;
      } else {
        final body = jsonDecode(response.body);
        return body['message'] ?? "Registration failed. Please try again.";
      }
    } catch (_) {
      return "Connection error. Please check your internet.";
    }
  }

  static Future<Map<String, dynamic>?> fetchMe() async {
    try {
      final cookie = await getCookie();
      if (cookie == null) return null;

      final response = await http.get(
        Uri.parse(_meUrl),
        headers: {
          'Content-Type': 'application/json',
          'cookie': cookie,
        },
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        if (data['success'] == true && data['user'] != null) {
          return Map<String, dynamic>.from(data['user']);
        }
      }
      return null;
    } catch (_) {
      return null;
    }
  }

  static Future<void> logout() async {
    try {
      final cookie = await getCookie();
      if (cookie != null) {
        await http.post(
          Uri.parse(_logoutUrl),
          headers: {'cookie': cookie},
        );
      }
    } catch (_) {
      // Ignore network errors during logout
    } finally {
      final prefs = await SharedPreferences.getInstance();
      await prefs.remove(_cookieKey);
    }
  }
}
