import 'dart:convert';
import 'package:http/http.dart' as http;
import 'auth_service.dart';

class ApiService {
  static const String _baseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'https://www.jsnenglishlearning.com/api',
  );

  static Future<List<dynamic>> fetchTests() async {
    final url = Uri.parse('$_baseUrl/tests');
    final cookie = await AuthService.getCookie();

    final response = await http.get(
      url,
      headers: {
        'Content-Type': 'application/json',
        if (cookie != null) 'cookie': cookie,
      },
    );

    if (response.statusCode == 200) {
      return json.decode(response.body);
    } else {
      throw Exception('Failed to load tests. Status: ${response.statusCode}');
    }
  }

  static Future<Map<String, dynamic>> fetchTestById(String testId) async {
    final url = Uri.parse('$_baseUrl/tests/$testId');
    final cookie = await AuthService.getCookie();

    final response = await http.get(
      url,
      headers: {
        'Content-Type': 'application/json',
        if (cookie != null) 'cookie': cookie,
      },
    );

    if (response.statusCode == 200) {
      return json.decode(response.body);
    } else {
      throw Exception('Failed to load test details.');
    }
  }

  // ✅ NEW HELPER: Fetch the current user ID to send with the test submission
  static Future<String?> _getCurrentUserId() async {
    final url = Uri.parse('$_baseUrl/auth/me');
    final cookie = await AuthService.getCookie();

    final response = await http.get(
      url,
      headers: {
        'Content-Type': 'application/json',
        if (cookie != null) 'cookie': cookie,
      },
    );

    if (response.statusCode == 200) {
      final data = json.decode(response.body);
      return data['user']['id']; // Matches your Next.js auth/me response
    }
    return null;
  }

  // ✅ UPDATED: Now fetches userId and expects a 201 status code
  static Future<Map<String, dynamic>> submitTest(
    String testId,
    Map<String, int> answers,
  ) async {
    // 1. Get the user ID
    final userId = await _getCurrentUserId();
    if (userId == null) {
      throw Exception('Could not verify user identity. Please log in again.');
    }

    // 2. Submit the test
    final url = Uri.parse('$_baseUrl/tests/submit');
    final cookie = await AuthService.getCookie();

    final response = await http.post(
      url,
      headers: {
        'Content-Type': 'application/json',
        if (cookie != null) 'cookie': cookie,
      },
      // ✅ Added userId to the body!
      body: jsonEncode({
        'testId': testId,
        'userId': userId,
        'answers': answers,
      }),
    );

    // ✅ Changed to check for 201 OR 200 (Next.js returns 201)
    if (response.statusCode == 201 || response.statusCode == 200) {
      return json.decode(response.body);
    } else {
      throw Exception(
        'Failed to submit test. Server returned: ${response.statusCode}',
      );
    }
  }

  static Future<Map<String, dynamic>> fetchTestResult(String resultId) async {
    final url = Uri.parse('$_baseUrl/tests/results/$resultId');
    final cookie = await AuthService.getCookie();

    final response = await http.get(
      url,
      headers: {
        'Content-Type': 'application/json',
        if (cookie != null) 'cookie': cookie,
      },
    );

    if (response.statusCode == 200) {
      return json.decode(response.body);
    } else {
      throw Exception('Failed to load test result.');
    }
  }
}
