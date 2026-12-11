import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

class AuthService {
  static const String _baseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'https://www.jsnenglishlearning.com/api',
  );
  static const String _apiUrl = '$_baseUrl/auth/login';
  static const String _cookieKey = 'auth_cookie';

  // Check if user is already logged in
  static Future<bool> isLoggedIn() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.containsKey(_cookieKey);
  }

  // Get the saved cookie
  static Future<String?> getCookie() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_cookieKey);
  }

  // Handle Login
  static Future<String?> login(String email, String password) async {
    try {
      final response = await http.post(
        Uri.parse(_apiUrl),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({'email': email, 'password': password}),
      );

      if (response.statusCode == 200) {
        String? rawCookie = response.headers['set-cookie'];
        if (rawCookie != null) {
          int index = rawCookie.indexOf(';');
          String cookie = (index == -1)
              ? rawCookie
              : rawCookie.substring(0, index);

          final prefs = await SharedPreferences.getInstance();
          await prefs.setString(_cookieKey, cookie);
          return null; // Null means success (no error message)
        }
        return "Login succeeded, but no token received.";
      } else {
        final body = jsonDecode(response.body);
        return body['message'] ?? "Invalid credentials. Please try again.";
      }
    } catch (e) {
      return "Connection error. Check your internet.";
    }
  }

  // Handle Logout
  static Future<void> logout() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_cookieKey);
  }
}
