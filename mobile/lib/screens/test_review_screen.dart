import 'package:flutter/material.dart';
import 'package:jsn_english_app/screens/home_screen.dart';
import '../services/api_service.dart';

class TestReviewScreen extends StatefulWidget {
  final String resultId;

  const TestReviewScreen({super.key, required this.resultId});

  @override
  State<TestReviewScreen> createState() => _TestReviewScreenState();
}

class _TestReviewScreenState extends State<TestReviewScreen> {
  bool _isLoading = true;
  String _errorMessage = "";
  Map<String, dynamic>? _resultData;

  @override
  void initState() {
    super.initState();
    _fetchReviewData();
  }

  Future<void> _fetchReviewData() async {
    try {
      final data = await ApiService.fetchTestResult(widget.resultId);
      setState(() {
        _resultData = data;
        _isLoading = false;
      });
    } catch (e) {
      setState(() {
        _errorMessage = "Failed to load review mode.";
        _isLoading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    const Color primaryColor = Color(0xFF0F172A);

    if (_isLoading) {
      return Scaffold(
        backgroundColor: const Color(0xFFF8FAFC),
        body: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              CircularProgressIndicator(color: Colors.blue.shade600),
              const SizedBox(height: 16),
              const Text(
                "LOADING REVIEW MODE...",
                style: TextStyle(
                  color: Colors.grey,
                  fontSize: 10,
                  fontWeight: FontWeight.w900,
                  letterSpacing: 2.0,
                ),
              ),
            ],
          ),
        ),
      );
    }

    if (_errorMessage.isNotEmpty || _resultData == null) {
      return Scaffold(
        appBar: AppBar(
          backgroundColor: Colors.white,
          iconTheme: const IconThemeData(color: primaryColor),
          elevation: 0,
        ),
        body: Center(
          child: Text(_errorMessage, style: const TextStyle(color: Colors.red)),
        ),
      );
    }

    final test = _resultData!['test'];
    final List userAnswers = _resultData!['answers'];
    final List questions = test['questions'];

    return Scaffold(
      backgroundColor: const Color(0xFFF8FAFC),
      appBar: AppBar(
        backgroundColor: Colors.white,
        elevation: 1,
        iconTheme: const IconThemeData(color: primaryColor),
        // ✅ Add this leading property to override the default back button
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () {
            // This pushes the HomeScreen and removes all previous screens from the stack!
            Navigator.of(context).pushAndRemoveUntil(
              MaterialPageRoute(builder: (context) => const HomeScreen()),
              (Route<dynamic> route) => false,
            );
          },
        ),
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Review Mode',
              style: TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.w900,
                color: primaryColor,
              ),
            ),
            Text(
              test['title'] ?? '',
              style: const TextStyle(
                fontSize: 10,
                color: Colors.grey,
                fontWeight: FontWeight.bold,
                letterSpacing: 1.0,
              ),
            ),
          ],
        ),
      ),
      body: ListView.builder(
        padding: const EdgeInsets.all(16),
        itemCount: questions.length,
        itemBuilder: (context, index) {
          final q = questions[index];
          // Find the user's answer for this specific question
          final userAnswerRecord = userAnswers.firstWhere(
            (a) => a['questionId'] == q['_id'],
            orElse: () => null,
          );

          final bool isSkipped =
              userAnswerRecord == null ||
              userAnswerRecord['selectedOption'] == null;
          final bool isCorrect = userAnswerRecord != null
              ? userAnswerRecord['isCorrect']
              : false;

          return Container(
            margin: const EdgeInsets.only(bottom: 24),
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(24),
              border: Border.all(
                color: isCorrect
                    ? Colors.green.shade100
                    : (isSkipped ? Colors.grey.shade200 : Colors.red.shade100),
                width: 2,
              ),
              boxShadow: [
                BoxShadow(
                  color: Colors.black.withOpacity(0.02),
                  blurRadius: 10,
                  offset: const Offset(0, 5),
                ),
              ],
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Header Row (Number + Status Badge)
                Row(
                  children: [
                    Container(
                      width: 32,
                      height: 32,
                      alignment: Alignment.center,
                      decoration: BoxDecoration(
                        color: primaryColor,
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: Text(
                        '${index + 1}',
                        style: const TextStyle(
                          color: Colors.white,
                          fontWeight: FontWeight.w900,
                        ),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 10,
                        vertical: 6,
                      ),
                      decoration: BoxDecoration(
                        color: isCorrect
                            ? Colors.green.shade50
                            : (isSkipped
                                  ? Colors.grey.shade100
                                  : Colors.red.shade50),
                        borderRadius: BorderRadius.circular(8),
                        border: Border.all(
                          color: isCorrect
                              ? Colors.green.shade200
                              : (isSkipped
                                    ? Colors.grey.shade300
                                    : Colors.red.shade200),
                        ),
                      ),
                      child: Row(
                        children: [
                          Icon(
                            isCorrect
                                ? Icons.check_circle
                                : (isSkipped
                                      ? Icons.remove_circle
                                      : Icons.cancel),
                            size: 14,
                            color: isCorrect
                                ? Colors.green.shade600
                                : (isSkipped
                                      ? Colors.grey.shade600
                                      : Colors.red.shade600),
                          ),
                          const SizedBox(width: 6),
                          Text(
                            isCorrect
                                ? 'CORRECT'
                                : (isSkipped ? 'SKIPPED' : 'INCORRECT'),
                            style: TextStyle(
                              fontSize: 10,
                              fontWeight: FontWeight.w900,
                              letterSpacing: 1.0,
                              color: isCorrect
                                  ? Colors.green.shade700
                                  : (isSkipped
                                        ? Colors.grey.shade700
                                        : Colors.red.shade700),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 24),

                // Question Text
                Text(
                  q['questionText'] ?? '',
                  style: const TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.bold,
                    color: primaryColor,
                    height: 1.4,
                  ),
                ),
                const SizedBox(height: 24),

                // Options List
                ...List.generate(q['options'].length, (optIdx) {
                  final String optText = q['options'][optIdx];
                  final bool isActualCorrectAnswer =
                      optIdx == q['correctAnswer'];
                  final bool isUserSelectedAnswer =
                      userAnswerRecord != null &&
                      optIdx == userAnswerRecord['selectedOption'];

                  Color bgColor = Colors.grey.shade50;
                  Color borderColor = Colors.grey.shade200;
                  Color textColor = Colors.grey.shade700;
                  IconData? icon;
                  Color? iconColor;

                  if (isActualCorrectAnswer) {
                    bgColor = Colors.green.shade50;
                    borderColor = Colors.green.shade500;
                    textColor = Colors.green.shade900;
                    icon = Icons.check_circle;
                    iconColor = Colors.green.shade600;
                  } else if (isUserSelectedAnswer && !isActualCorrectAnswer) {
                    bgColor = Colors.red.shade50;
                    borderColor = Colors.red.shade400;
                    textColor = Colors.red.shade900;
                    icon = Icons.cancel;
                    iconColor = Colors.red.shade500;
                  }

                  return Container(
                    margin: const EdgeInsets.only(bottom: 12),
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: bgColor,
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(
                        color: borderColor,
                        width: isActualCorrectAnswer || isUserSelectedAnswer
                            ? 2
                            : 1,
                      ),
                    ),
                    child: Row(
                      children: [
                        Expanded(
                          child: Text(
                            optText,
                            style: TextStyle(
                              fontSize: 14,
                              fontWeight: FontWeight.w600,
                              color: textColor,
                              // Strikethrough if the user picked the wrong answer
                              decoration:
                                  (isUserSelectedAnswer &&
                                      !isActualCorrectAnswer)
                                  ? TextDecoration.lineThrough
                                  : TextDecoration.none,
                            ),
                          ),
                        ),
                        if (icon != null) ...[
                          const SizedBox(width: 12),
                          Icon(icon, color: iconColor, size: 24),
                        ],
                      ],
                    ),
                  );
                }),
              ],
            ),
          );
        },
      ),
    );
  }
}
