import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../main.dart';
import '../services/api_service.dart';
import '../services/auth_service.dart';
import 'login_screen.dart';
import 'test_details_screen.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  Map<String, dynamic>? _user;
  List<dynamic> _tests = [];
  bool _isLoading = true;
  bool _requestBusy = false;
  String _errorMessage = '';
  String _selectedCourse = 'ALL';
  int _selectedUnit = 0;
  String _searchQuery = '';

  static const List<Map<String, String>> _courseTabs = [
    {'code': 'ALL', 'label': 'All Online Tests'},
    {'code': 'UG_TRB', 'label': 'UG TRB'},
    {'code': 'PG_TRB', 'label': 'PG TRB'},
    {'code': 'NET_SET', 'label': 'NET / SET'},
  ];

  @override
  void initState() {
    super.initState();
    _loadData();
  }

  Future<void> _loadData() async {
    setState(() {
      _isLoading = true;
      _errorMessage = '';
    });

    try {
      final results = await Future.wait([
        AuthService.fetchMe(),
        ApiService.fetchTests(),
      ]);

      if (!mounted) return;
      setState(() {
        _user = results[0] as Map<String, dynamic>?;
        _tests = results[1] as List<dynamic>;
        _isLoading = false;
      });
    } catch (_) {
      if (!mounted) return;
      setState(() {
        _errorMessage =
            'Unable to connect to the server. Please check your connection.';
        _isLoading = false;
      });
    }
  }

  List<String> get _activeCourses {
    if (_user == null) return [];
    if (_user!['role'] == 'admin') return ['UG_TRB', 'PG_TRB', 'NET_SET'];
    final list = (_user!['courseAccess'] as List<dynamic>?) ?? [];
    return list
        .where((e) => e['status'] == 'active')
        .map((e) => e['course'].toString())
        .toList();
  }

  bool get _hasAnyAccess =>
      _user?['role'] == 'admin' || _activeCourses.isNotEmpty;

  bool get _hasTabAccess => _selectedCourse == 'ALL'
      ? _hasAnyAccess
      : _activeCourses.contains(_selectedCourse);

  bool _isCoursePending(String courseCode) {
    final reqs = (_user?['courseAccessRequests'] as List<dynamic>?) ?? [];
    return reqs.any(
      (r) => r['course'] == courseCode && r['status'] == 'pending',
    );
  }

  List<String> _getTestCourses(Map<String, dynamic> test) {
    final codes = test['courseCodes'];
    if (codes is List && codes.isNotEmpty) {
      return codes.map((e) => e.toString()).toList();
    }
    if (test['courseCode'] != null) {
      return [test['courseCode'].toString()];
    }
    final examType = test['examType']?.toString() ?? '';
    if (examType == 'UG TRB') return ['UG_TRB'];
    if (examType == 'PG TRB') return ['PG_TRB'];
    if (examType == 'NET' || examType == 'SET') return ['NET_SET'];
    return [];
  }

  List<dynamic> get _filteredTests {
    return _tests.where((raw) {
      final t = raw as Map<String, dynamic>;
      if (_selectedCourse != 'ALL') {
        final codes = _getTestCourses(t);
        if (!codes.contains(_selectedCourse) && !codes.contains('ALL')) {
          return false;
        }
      }
      if (_selectedUnit != 0 && t['unitNumber'] != _selectedUnit) {
        return false;
      }
      if (_searchQuery.isNotEmpty) {
        final hay =
            '${t['title'] ?? ''} ${t['subject'] ?? ''}'.toLowerCase();
        if (!hay.contains(_searchQuery.toLowerCase())) return false;
      }
      return true;
    }).toList();
  }

  Future<void> _requestCourse(String courseCode) async {
    setState(() => _requestBusy = true);
    try {
      final msg = await ApiService.requestCourseAccess(courseCode);
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(backgroundColor: JsnBrand.navy, content: Text(msg)),
      );
      await _loadData();
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          backgroundColor: const Color(0xFFB91C1C),
          content: Text(e.toString().replaceFirst('Exception: ', '')),
        ),
      );
    } finally {
      if (mounted) setState(() => _requestBusy = false);
    }
  }

  Future<void> _handleLogout() async {
    HapticFeedback.lightImpact();
    await AuthService.logout();
    if (!mounted) return;
    Navigator.of(context).pushReplacement(
      MaterialPageRoute(builder: (context) => const LoginScreen()),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: JsnBrand.ivory,
      appBar: AppBar(
        titleSpacing: 16,
        title: Row(
          children: [
            Container(
              width: 30,
              height: 30,
              decoration: BoxDecoration(
                color: JsnBrand.amber,
                borderRadius: BorderRadius.circular(8),
              ),
              child: const Icon(
                Icons.menu_book_rounded,
                size: 18,
                color: Colors.white,
              ),
            ),
            const SizedBox(width: 10),
            const Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'JSN English Learning',
                  style: TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w700,
                    color: Colors.white,
                  ),
                ),
                Text(
                  'Online Test Series',
                  style: TextStyle(fontSize: 11, color: Color(0xFFFCD34D)),
                ),
              ],
            ),
          ],
        ),
        actions: [
          IconButton(
            onPressed: _handleLogout,
            tooltip: 'Sign Out',
            icon: const Icon(Icons.logout_rounded, size: 20),
          ),
        ],
      ),
      body: RefreshIndicator(
        color: JsnBrand.navy,
        onRefresh: _loadData,
        child: _isLoading
            ? const Center(
                child: CircularProgressIndicator(color: JsnBrand.navy),
              )
            : _errorMessage.isNotEmpty
                ? ListView(
                    padding: const EdgeInsets.all(24),
                    children: [
                      const SizedBox(height: 60),
                      const Icon(
                        Icons.wifi_off_rounded,
                        size: 48,
                        color: JsnBrand.slate,
                      ),
                      const SizedBox(height: 12),
                      Text(
                        _errorMessage,
                        textAlign: TextAlign.center,
                        style: const TextStyle(color: JsnBrand.slate),
                      ),
                      const SizedBox(height: 16),
                      ElevatedButton(
                        onPressed: _loadData,
                        child: const Text('Retry'),
                      ),
                    ],
                  )
                : ListView(
                    padding: const EdgeInsets.all(16),
                    children: [
                      if (_user != null) _buildStudentBanner(),
                      const SizedBox(height: 14),
                      _buildCourseTabs(),
                      const SizedBox(height: 12),
                      if (!_hasTabAccess)
                        _buildLockedCard()
                      else ...[
                        _buildSearchAndUnits(),
                        const SizedBox(height: 14),
                        if (_filteredTests.isEmpty)
                          Container(
                            padding: const EdgeInsets.all(32),
                            decoration: BoxDecoration(
                              color: Colors.white,
                              borderRadius: BorderRadius.circular(12),
                              border: Border.all(color: JsnBrand.border),
                            ),
                            child: const Text(
                              'No tests available for this selection yet.',
                              textAlign: TextAlign.center,
                              style: TextStyle(color: JsnBrand.slate),
                            ),
                          )
                        else
                          ..._filteredTests.map(
                            (test) => _buildTestCard(
                              test as Map<String, dynamic>,
                            ),
                          ),
                      ],
                    ],
                  ),
      ),
    );
  }

  Widget _buildStudentBanner() {
    final name = _user?['name'] ?? 'Student';
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: JsnBrand.navy,
        borderRadius: BorderRadius.circular(14),
      ),
      child: Row(
        children: [
          CircleAvatar(
            radius: 22,
            backgroundColor: JsnBrand.amber,
            child: Text(
              name.toString().isNotEmpty
                  ? name.toString()[0].toUpperCase()
                  : 'S',
              style: const TextStyle(
                color: Colors.white,
                fontWeight: FontWeight.w700,
              ),
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Welcome, $name',
                  style: const TextStyle(
                    color: Colors.white,
                    fontSize: 15,
                    fontWeight: FontWeight.w700,
                  ),
                ),
                const SizedBox(height: 2),
                Text(
                  _hasAnyAccess
                      ? 'Active Courses: ${_activeCourses.join(', ').replaceAll('_', ' ')}'
                      : 'Account status: Pending Admin Approval',
                  style: TextStyle(
                    color: _hasAnyAccess
                        ? const Color(0xFFFCD34D)
                        : const Color(0xFFFDE68A),
                    fontSize: 12,
                    fontWeight: FontWeight.w500,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildCourseTabs() {
    return SizedBox(
      height: 40,
      child: ListView.separated(
        scrollDirection: Axis.horizontal,
        itemCount: _courseTabs.length,
        separatorBuilder: (_, _) => const SizedBox(width: 8),
        itemBuilder: (context, index) {
          final tab = _courseTabs[index];
          final code = tab['code']!;
          final selected = _selectedCourse == code;
          return ChoiceChip(
            label: Text(tab['label']!),
            selected: selected,
            selectedColor: JsnBrand.navy,
            backgroundColor: Colors.white,
            labelStyle: TextStyle(
              color: selected ? Colors.white : JsnBrand.navy,
              fontWeight: FontWeight.w600,
              fontSize: 12,
            ),
            side: BorderSide(
              color: selected ? JsnBrand.navy : JsnBrand.border,
            ),
            onSelected: (_) {
              setState(() {
                _selectedCourse = code;
                _selectedUnit = 0;
              });
            },
          );
        },
      ),
    );
  }

  Widget _buildLockedCard() {
    final pending =
        _selectedCourse != 'ALL' && _isCoursePending(_selectedCourse);
    final label = _courseTabs.firstWhere(
      (c) => c['code'] == _selectedCourse,
    )['label']!;

    return Container(
      padding: const EdgeInsets.all(22),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: JsnBrand.border),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Icon(Icons.lock_outline_rounded, color: JsnBrand.amberDark),
          const SizedBox(height: 10),
          Text(
            label,
            style: const TextStyle(
              fontSize: 18,
              fontWeight: FontWeight.w700,
              color: JsnBrand.navy,
            ),
          ),
          const SizedBox(height: 6),
          Text(
            _selectedCourse == 'ALL'
                ? 'Your registration is awaiting admin approval. Once approved for any course, your tests will appear here.'
                : pending
                    ? 'Your request for this course is pending admin approval.'
                    : 'You do not currently have access to this course. Request access for admin approval.',
            style: const TextStyle(fontSize: 13, color: JsnBrand.slate),
          ),
          if (_selectedCourse != 'ALL' && !pending) ...[
            const SizedBox(height: 14),
            ElevatedButton(
              onPressed:
                  _requestBusy ? null : () => _requestCourse(_selectedCourse),
              child: Text(
                _requestBusy ? 'Submitting...' : 'Request Course Access',
              ),
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildSearchAndUnits() {
    return Column(
      children: [
        TextField(
          onChanged: (v) => setState(() => _searchQuery = v),
          decoration: InputDecoration(
            hintText: 'Search tests by title or subject...',
            hintStyle: const TextStyle(fontSize: 13, color: JsnBrand.slate),
            prefixIcon: const Icon(
              Icons.search_rounded,
              size: 18,
              color: JsnBrand.slate,
            ),
            filled: true,
            fillColor: Colors.white,
            contentPadding: const EdgeInsets.symmetric(vertical: 10),
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(10),
              borderSide: const BorderSide(color: JsnBrand.border),
            ),
            enabledBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(10),
              borderSide: const BorderSide(color: JsnBrand.border),
            ),
          ),
        ),
        const SizedBox(height: 10),
        SizedBox(
          height: 34,
          child: ListView.separated(
            scrollDirection: Axis.horizontal,
            itemCount: 11,
            separatorBuilder: (_, _) => const SizedBox(width: 6),
            itemBuilder: (context, idx) {
              final selected = _selectedUnit == idx;
              return ChoiceChip(
                label: Text(idx == 0 ? 'All Units' : 'Unit $idx'),
                selected: selected,
                selectedColor: JsnBrand.amberDark,
                backgroundColor: Colors.white,
                labelStyle: TextStyle(
                  color: selected ? Colors.white : JsnBrand.slate,
                  fontSize: 11,
                  fontWeight: FontWeight.w600,
                ),
                side: BorderSide(
                  color: selected ? JsnBrand.amberDark : JsnBrand.border,
                ),
                onSelected: (_) => setState(() => _selectedUnit = idx),
              );
            },
          ),
        ),
      ],
    );
  }

  Widget _buildTestCard(Map<String, dynamic> test) {
    final unit = test['unitNumber'];
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: JsnBrand.border),
      ),
      child: InkWell(
        borderRadius: BorderRadius.circular(12),
        onTap: () {
          Navigator.of(context).push(
            MaterialPageRoute(
              builder: (context) => TestDetailsScreen(test: test),
            ),
          );
        },
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 8,
                      vertical: 4,
                    ),
                    decoration: BoxDecoration(
                      color: JsnBrand.navy,
                      borderRadius: BorderRadius.circular(6),
                    ),
                    child: Text(
                      test['examType']?.toString() ?? 'TRB',
                      style: const TextStyle(
                        color: Colors.white,
                        fontSize: 11,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                  if (unit != null) ...[
                    const SizedBox(width: 6),
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 8,
                        vertical: 4,
                      ),
                      decoration: BoxDecoration(
                        color: const Color(0xFFFEF3C7),
                        borderRadius: BorderRadius.circular(6),
                      ),
                      child: Text(
                        'Unit $unit',
                        style: const TextStyle(
                          color: JsnBrand.amberDark,
                          fontSize: 11,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ),
                  ],
                  const Spacer(),
                  const Icon(
                    Icons.arrow_forward_ios_rounded,
                    size: 14,
                    color: JsnBrand.slate,
                  ),
                ],
              ),
              const SizedBox(height: 10),
              Text(
                test['title']?.toString() ?? 'Online Test',
                style: const TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.w700,
                  color: JsnBrand.navy,
                ),
              ),
              const SizedBox(height: 6),
              Text(
                '${test['subject'] ?? ''} · ${test['durationInMinutes'] ?? 30} Mins · ${test['totalQuestions'] ?? 0} Questions',
                style: const TextStyle(fontSize: 12, color: JsnBrand.slate),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
