import 'dart:async';
import 'package:flutter/material.dart';
import '../services/api_service.dart';
import 'test_result_screen.dart';

class ActiveTestScreen extends StatefulWidget {
  final String testId;

  const ActiveTestScreen({super.key, required this.testId});

  @override
  State<ActiveTestScreen> createState() => _ActiveTestScreenState();
}

class _ActiveTestScreenState extends State<ActiveTestScreen> {
  // Brand Colors
  final Color primaryColor = const Color(0xFF0F172A);
  final Color accentColor = const Color(0xFFF97316); // Orange
  final Color successColor = const Color(0xFF10B981); // Emerald

  Map<String, dynamic>? _testData;
  List<dynamic> _questions = [];

  // State
  bool _isLoading = true;
  bool _isSubmitting = false;
  String _errorMessage = "";
  int _currentIndex = 0;

  // Maps Question ID -> Original Option Index
  final Map<String, int> _answers = {};

  // Controllers
  final PageController _pageController = PageController();
  final ScrollController _paletteScrollController = ScrollController();

  // Timer
  int _timeLeft = 0;
  Timer? _timer;

  @override
  void initState() {
    super.initState();
    _fetchAndInitializeTest();
  }

  @override
  void dispose() {
    _timer?.cancel();
    _pageController.dispose();
    _paletteScrollController.dispose();
    super.dispose();
  }

  Future<void> _fetchAndInitializeTest() async {
    try {
      final data = await ApiService.fetchTestById(widget.testId);

      // Process questions: Shuffle options but keep original index
      List<dynamic> rawQuestions = data['questions'] ?? [];
      List<dynamic> processedQuestions = [];

      for (var q in rawQuestions) {
        List<dynamic> rawOptions = q['options'] ?? [];
        List<Map<String, dynamic>> optionsWithIndex = [];

        for (int i = 0; i < rawOptions.length; i++) {
          optionsWithIndex.add({'text': rawOptions[i], 'originalIndex': i});
        }

        // Shuffle the options array for this question
        optionsWithIndex.shuffle();

        processedQuestions.add({...q, 'shuffledOptions': optionsWithIndex});
      }

      setState(() {
        _testData = data;
        _questions = processedQuestions;
        _timeLeft = (data['durationInMinutes'] ?? 0) * 60;
        _isLoading = false;
      });

      _startTimer();
    } catch (e) {
      setState(() {
        _errorMessage = "Failed to load test. Please check your connection.";
        _isLoading = false;
      });
    }
  }

  void _startTimer() {
    _timer = Timer.periodic(const Duration(seconds: 1), (timer) {
      if (_timeLeft > 0) {
        setState(() => _timeLeft--);
      } else {
        _timer?.cancel();
        _submitTest(isAutoSubmit: true);
      }
    });
  }

  String _formatTime(int seconds) {
    int m = seconds ~/ 60;
    int s = seconds % 60;
    return '${m.toString().padLeft(2, '0')}:${s.toString().padLeft(2, '0')}';
  }

  Future<void> _submitTest({bool isAutoSubmit = false}) async {
    if (!isAutoSubmit) {
      bool? confirm = await showDialog(
        context: context,
        builder: (context) => AlertDialog(
          title: const Text("Submit Test?"),
          content: const Text("Are you sure you want to submit your exam?"),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(16),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context, false),
              child: const Text("Cancel"),
            ),
            ElevatedButton(
              onPressed: () => Navigator.pop(context, true),
              style: ElevatedButton.styleFrom(
                backgroundColor: accentColor,
                foregroundColor: Colors.white,
              ),
              child: const Text("Submit"),
            ),
          ],
        ),
      );
      if (confirm != true) return;
    }

    _timer?.cancel();
    setState(() => _isSubmitting = true);

    try {
      final result = await ApiService.submitTest(widget.testId, _answers);
      if (mounted) {
        Navigator.pushReplacement(
          context,
          MaterialPageRoute(
            builder: (context) => TestResultScreen(
              resultId: result['resultId'],
              score: result['score'],
              totalMarks: result['totalMarks'],
            ),
          ),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Failed to submit. Check connection.')),
        );
        setState(() => _isSubmitting = false);
        _startTimer(); // Restart timer if failed
      }
    }
  }

  void _onPageChanged(int index) {
    setState(() => _currentIndex = index);

    // Auto-scroll the bottom palette to keep active number visible
    double offset = index * 50.0; // Approx width of an item + padding
    if (_paletteScrollController.hasClients) {
      _paletteScrollController.animateTo(
        offset,
        duration: const Duration(milliseconds: 300),
        curve: Curves.easeInOut,
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return Scaffold(
        backgroundColor: Colors.white,
        body: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              CircularProgressIndicator(color: accentColor),
              const SizedBox(height: 16),
              const Text(
                "Loading Exam Engine...",
                style: TextStyle(
                  color: Colors.grey,
                  fontWeight: FontWeight.bold,
                  letterSpacing: 1.5,
                ),
              ),
            ],
          ),
        ),
      );
    }

    if (_errorMessage.isNotEmpty || _questions.isEmpty) {
      return Scaffold(
        appBar: AppBar(
          backgroundColor: Colors.white,
          elevation: 0,
          iconTheme: IconThemeData(color: primaryColor),
        ),
        body: Center(
          child: Text(_errorMessage, style: const TextStyle(color: Colors.red)),
        ),
      );
    }

    bool isTimeLow = _timeLeft < 300; // Less than 5 mins
    final currentQuestion = _questions[_currentIndex];

    return Scaffold(
      backgroundColor: const Color(0xFFF8FAFC),
      body: SafeArea(
        child: Column(
          children: [
            // --- CUSTOM HEADER ---
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
              decoration: BoxDecoration(
                color: Colors.white,
                border: Border(bottom: BorderSide(color: Colors.grey.shade200)),
              ),
              child: Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          _testData!['title'] ?? 'Mock Exam',
                          style: TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.w900,
                            color: primaryColor,
                          ),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                        ),
                        Text(
                          '${_testData!['examType']} • ${_testData!['subject']}'
                              .toUpperCase(),
                          style: TextStyle(
                            fontSize: 10,
                            fontWeight: FontWeight.bold,
                            color: accentColor,
                            letterSpacing: 1.5,
                          ),
                        ),
                      ],
                    ),
                  ),
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 12,
                      vertical: 6,
                    ),
                    decoration: BoxDecoration(
                      color: isTimeLow
                          ? Colors.red.shade50
                          : Colors.grey.shade50,
                      borderRadius: BorderRadius.circular(8),
                      border: Border.all(
                        color: isTimeLow
                            ? Colors.red.shade200
                            : Colors.grey.shade200,
                      ),
                    ),
                    child: Row(
                      children: [
                        Icon(
                          Icons.timer_outlined,
                          size: 16,
                          color: isTimeLow
                              ? Colors.red.shade700
                              : Colors.grey.shade700,
                        ),
                        const SizedBox(width: 6),
                        Text(
                          _formatTime(_timeLeft),
                          style: TextStyle(
                            fontSize: 14,
                            fontFamily: 'Courier',
                            fontWeight: FontWeight.bold,
                            color: isTimeLow
                                ? Colors.red.shade700
                                : Colors.grey.shade700,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),

            // --- SCROLLABLE QUESTIONS AREA ---
            Expanded(
              child: PageView.builder(
                controller: _pageController,
                onPageChanged: _onPageChanged,
                itemCount: _questions.length,
                physics: const BouncingScrollPhysics(),
                itemBuilder: (context, index) {
                  final question = _questions[index];
                  final List<Map<String, dynamic>> options =
                      question['shuffledOptions'];
                  final String qId = question['_id'];

                  return SingleChildScrollView(
                    padding: const EdgeInsets.all(20),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        // Question Header Badge & Text
                        Row(
                          crossAxisAlignment: CrossAxisAlignment.start,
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
                                  fontWeight: FontWeight.bold,
                                ),
                              ),
                            ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: Text(
                                question['questionText'] ?? '',
                                style: TextStyle(
                                  fontSize: 18,
                                  fontWeight: FontWeight.bold,
                                  color: primaryColor,
                                  height: 1.4,
                                ),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 32),

                        // Options
                        ...options.map((opt) {
                          bool isSelected =
                              _answers[qId] == opt['originalIndex'];
                          return GestureDetector(
                            onTap: () {
                              setState(() {
                                _answers[qId] = opt['originalIndex'];
                              });
                            },
                            child: AnimatedContainer(
                              duration: const Duration(milliseconds: 200),
                              margin: const EdgeInsets.only(bottom: 12),
                              padding: const EdgeInsets.all(16),
                              decoration: BoxDecoration(
                                color: isSelected
                                    ? accentColor.withOpacity(0.05)
                                    : Colors.white,
                                borderRadius: BorderRadius.circular(16),
                                border: Border.all(
                                  color: isSelected
                                      ? accentColor
                                      : Colors.grey.shade300,
                                  width: isSelected ? 2 : 1,
                                ),
                              ),
                              child: Row(
                                children: [
                                  // Radio Circle
                                  Container(
                                    width: 22,
                                    height: 22,
                                    decoration: BoxDecoration(
                                      shape: BoxShape.circle,
                                      border: Border.all(
                                        color: isSelected
                                            ? accentColor
                                            : Colors.grey.shade400,
                                        width: isSelected ? 6 : 2,
                                      ),
                                    ),
                                  ),
                                  const SizedBox(width: 16),
                                  Expanded(
                                    child: Text(
                                      opt['text'],
                                      style: TextStyle(
                                        fontSize: 15,
                                        color: isSelected
                                            ? primaryColor
                                            : Colors.grey.shade800,
                                        fontWeight: isSelected
                                            ? FontWeight.w600
                                            : FontWeight.normal,
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          );
                        }),
                      ],
                    ),
                  );
                },
              ),
            ),

            // --- BOTTOM NAVIGATION STRIP ---
            Container(
              decoration: BoxDecoration(
                color: Colors.white,
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withOpacity(0.05),
                    blurRadius: 10,
                    offset: const Offset(0, -5),
                  ),
                ],
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  // 1. Horizontal Scrollable Question Palette
                  Container(
                    height: 60,
                    padding: const EdgeInsets.symmetric(horizontal: 16),
                    decoration: BoxDecoration(
                      border: Border(
                        bottom: BorderSide(color: Colors.grey.shade200),
                      ),
                    ),
                    child: ListView.builder(
                      controller: _paletteScrollController,
                      scrollDirection: Axis.horizontal,
                      itemCount: _questions.length,
                      itemBuilder: (context, idx) {
                        bool isCurrent = _currentIndex == idx;
                        bool isAnswered = _answers.containsKey(
                          _questions[idx]['_id'],
                        );

                        return GestureDetector(
                          onTap: () {
                            _pageController.animateToPage(
                              idx,
                              duration: const Duration(milliseconds: 300),
                              curve: Curves.easeInOut,
                            );
                          },
                          child: Container(
                            width: 40,
                            margin: const EdgeInsets.only(
                              right: 8,
                              top: 10,
                              bottom: 10,
                            ),
                            alignment: Alignment.center,
                            decoration: BoxDecoration(
                              color: isCurrent
                                  ? primaryColor
                                  : (isAnswered
                                        ? successColor.withOpacity(0.1)
                                        : Colors.white),
                              borderRadius: BorderRadius.circular(10),
                              border: Border.all(
                                color: isCurrent
                                    ? primaryColor
                                    : (isAnswered
                                          ? successColor
                                          : Colors.grey.shade300),
                                width: isCurrent ? 0 : 1.5,
                              ),
                            ),
                            child: Text(
                              '${idx + 1}',
                              style: TextStyle(
                                fontWeight: FontWeight.bold,
                                color: isCurrent
                                    ? Colors.white
                                    : (isAnswered
                                          ? successColor
                                          : Colors.grey.shade600),
                              ),
                            ),
                          ),
                        );
                      },
                    ),
                  ),

                  // 2. Prev / Next / Submit Buttons
                  Padding(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 16,
                      vertical: 12,
                    ),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        TextButton.icon(
                          onPressed: _currentIndex > 0
                              ? () => _pageController.previousPage(
                                  duration: const Duration(milliseconds: 300),
                                  curve: Curves.easeInOut,
                                )
                              : null,
                          icon: const Icon(Icons.chevron_left),
                          label: const Text(
                            "Prev",
                            style: TextStyle(fontWeight: FontWeight.bold),
                          ),
                          style: TextButton.styleFrom(
                            foregroundColor: Colors.grey.shade700,
                          ),
                        ),

                        _currentIndex == _questions.length - 1
                            ? ElevatedButton.icon(
                                onPressed: _isSubmitting
                                    ? null
                                    : () => _submitTest(),
                                icon: _isSubmitting
                                    ? const SizedBox(
                                        width: 16,
                                        height: 16,
                                        child: CircularProgressIndicator(
                                          color: Colors.white,
                                          strokeWidth: 2,
                                        ),
                                      )
                                    : const Icon(
                                        Icons.check_circle_outline,
                                        size: 18,
                                      ),
                                label: Text(
                                  _isSubmitting ? "Grading..." : "Submit",
                                  style: const TextStyle(
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                                style: ElevatedButton.styleFrom(
                                  backgroundColor: successColor,
                                  foregroundColor: Colors.white,
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 24,
                                    vertical: 12,
                                  ),
                                  shape: RoundedRectangleBorder(
                                    borderRadius: BorderRadius.circular(12),
                                  ),
                                  elevation: 0,
                                ),
                              )
                            : ElevatedButton(
                                onPressed: () => _pageController.nextPage(
                                  duration: const Duration(milliseconds: 300),
                                  curve: Curves.easeInOut,
                                ),
                                style: ElevatedButton.styleFrom(
                                  backgroundColor: primaryColor,
                                  foregroundColor: Colors.white,
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 24,
                                    vertical: 12,
                                  ),
                                  shape: RoundedRectangleBorder(
                                    borderRadius: BorderRadius.circular(12),
                                  ),
                                  elevation: 0,
                                ),
                                child: const Row(
                                  children: [
                                    Text(
                                      "Next",
                                      style: TextStyle(
                                        fontWeight: FontWeight.bold,
                                      ),
                                    ),
                                    SizedBox(width: 4),
                                    Icon(Icons.chevron_right, size: 18),
                                  ],
                                ),
                              ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
