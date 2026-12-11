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
      throw Exception('Failed to load tests (${response.statusCode})');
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
      final body = json.decode(response.body);
      throw Exception(body['message'] ?? 'Failed to load test details.');
    }
  }

  static Future<String?> _getCurrentUserId() async {
    final user = await AuthService.fetchMe();
    return user?['id']?.toString();
  }

  static Future<Map<String, dynamic>> submitTest(
    String testId,
    Map<String, int> answers,
  ) async {
    final userId = await _getCurrentUserId();
    if (userId == null) {
      throw Exception('Could not verify user identity. Please log in again.');
    }

    final url = Uri.parse('$_baseUrl/tests/submit');
    final cookie = await AuthService.getCookie();

    final response = await http.post(
      url,
      headers: {
        'Content-Type': 'application/json',
        if (cookie != null) 'cookie': cookie,
      },
      body: jsonEncode({
        'testId': testId,
        'userId': userId,
        'answers': answers,
      }),
    );

    if (response.statusCode == 201 || response.statusCode == 200) {
      return json.decode(response.body);
    } else {
      final body = json.decode(response.body);
      throw Exception(
        body['message'] ??
            'Failed to submit test (${response.statusCode})',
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

  static Future<String> requestCourseAccess(String course) async {
    final url = Uri.parse('$_baseUrl/course-access');
    final cookie = await AuthService.getCookie();

    final response = await http.post(
      url,
      headers: {
        'Content-Type': 'application/json',
        if (cookie != null) 'cookie': cookie,
      },
      body: jsonEncode({'course': course}),
    );

    final body = json.decode(response.body);
    if (response.statusCode == 201 || response.statusCode == 200) {
      return body['message'] ?? 'Course access request submitted.';
    } else {
      throw Exception(body['message'] ?? 'Could not submit request.');
    }
  }
}
