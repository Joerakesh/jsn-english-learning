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
    {'code': 'ALL', 'label': 'All Tests'},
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
        final hay = '${t['title'] ?? ''} ${t['subject'] ?? ''}'.toLowerCase();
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
        SnackBar(
          behavior: SnackBarBehavior.floating,
          backgroundColor: JsnBrand.navy,
          content: Text(msg),
        ),
      );
      await _loadData();
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          behavior: SnackBarBehavior.floating,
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
    final filtered = _filteredTests;

    return Scaffold(
      backgroundColor: JsnBrand.ivory,
      body: RefreshIndicator(
        color: JsnBrand.navy,
        backgroundColor: Colors.white,
        onRefresh: _loadData,
        child: CustomScrollView(
          physics: const AlwaysScrollableScrollPhysics(
            parent: BouncingScrollPhysics(),
          ),
          slivers: [
            // --- OLD-STYLE LIGHT SLIVER APP BAR ---
            SliverAppBar(
              backgroundColor: JsnBrand.ivory,
              scrolledUnderElevation: 0,
              expandedHeight: 68,
              floating: true,
              pinned: true,
              flexibleSpace: FlexibleSpaceBar(
                titlePadding: const EdgeInsets.only(left: 20, bottom: 14),
                title: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    ClipRRect(
                      borderRadius: BorderRadius.circular(7),
                      child: Container(
                        width: 24,
                        height: 24,
                        color: JsnBrand.navy,
                        child: Image.asset(
                          'assets/app_icon.png',
                          fit: BoxFit.cover,
                          errorBuilder: (_, _, _) => const Icon(
                            Icons.menu_book_rounded,
                            size: 15,
                            color: JsnBrand.amber,
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(width: 9),
                    const Text(
                      'JSN English Learning',
                      style: TextStyle(
                        color: JsnBrand.navy,
                        fontSize: 16,
                        fontWeight: FontWeight.w800,
                        letterSpacing: -0.3,
                      ),
                    ),
                  ],
                ),
              ),
              actions: [
                Padding(
                  padding: const EdgeInsets.only(right: 14),
                  child: IconButton(
                    tooltip: 'Sign Out',
                    onPressed: _handleLogout,
                    icon: Container(
                      width: 36,
                      height: 36,
                      decoration: BoxDecoration(
                        color: Colors.white,
                        shape: BoxShape.circle,
                        border: Border.all(color: JsnBrand.border),
                      ),
                      child: const Icon(
                        Icons.logout_rounded,
                        size: 17,
                        color: JsnBrand.navy,
                      ),
                    ),
                  ),
                ),
              ],
            ),

            if (_isLoading)
              const SliverFillRemaining(
                child: Center(
                  child: CircularProgressIndicator(color: JsnBrand.navy),
                ),
              )
            else if (_errorMessage.isNotEmpty)
              SliverFillRemaining(
                child: Padding(
                  padding: const EdgeInsets.all(28),
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Container(
                        padding: const EdgeInsets.all(18),
                        decoration: BoxDecoration(
                          color: Colors.white,
                          shape: BoxShape.circle,
                          border: Border.all(color: JsnBrand.border),
                        ),
                        child: const Icon(
                          Icons.wifi_off_rounded,
                          size: 36,
                          color: JsnBrand.slate,
                        ),
                      ),
                      const SizedBox(height: 16),
                      Text(
                        _errorMessage,
                        textAlign: TextAlign.center,
                        style: const TextStyle(
                          color: JsnBrand.slate,
                          fontSize: 14,
                        ),
                      ),
                      const SizedBox(height: 18),
                      ElevatedButton(
                        onPressed: _loadData,
                        child: const Text('Retry Connection'),
                      ),
                    ],
                  ),
                ),
              )
            else ...[
              SliverPadding(
                padding: const EdgeInsets.fromLTRB(20, 6, 20, 14),
                sliver: SliverToBoxAdapter(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      if (_user != null) ...[
                        _buildStudentHero(),
                        const SizedBox(height: 18),
                      ],
                      _buildCourseSegmentBar(),
                      const SizedBox(height: 14),
                      if (_hasTabAccess) _buildSearchAndUnits(),
                    ],
                  ),
                ),
              ),
              if (!_hasTabAccess)
                SliverPadding(
                  padding: const EdgeInsets.symmetric(horizontal: 20),
                  sliver: SliverToBoxAdapter(child: _buildLockedCard()),
                )
              else if (filtered.isEmpty)
                SliverPadding(
                  padding: const EdgeInsets.symmetric(horizontal: 20),
                  sliver: SliverToBoxAdapter(
                    child: Container(
                      padding: const EdgeInsets.all(36),
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(16),
                        border: Border.all(color: JsnBrand.border),
                      ),
                      child: const Column(
                        children: [
                          Icon(
                            Icons.assignment_outlined,
                            size: 36,
                            color: JsnBrand.slate,
                          ),
                          SizedBox(height: 10),
                          Text(
                            'No tests match your current filter.',
                            textAlign: TextAlign.center,
                            style: TextStyle(
                              color: JsnBrand.slate,
                              fontWeight: FontWeight.w500,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                )
              else
                SliverPadding(
                  padding: const EdgeInsets.fromLTRB(20, 0, 20, 32),
                  sliver: SliverList(
                    delegate: SliverChildBuilderDelegate(
                      (context, index) {
                        final test = filtered[index] as Map<String, dynamic>;
                        return _AnimatedTestCard(
                          key: ValueKey(test['_id'] ?? index),
                          index: index,
                          test: test,
                          onTap: () {
                            HapticFeedback.selectionClick();
                            Navigator.of(context).push(
                              MaterialPageRoute(
                                builder: (context) =>
                                    TestDetailsScreen(test: test),
                              ),
                            );
                          },
                        );
                      },
                      childCount: filtered.length,
                    ),
                  ),
                ),
            ],
          ],
        ),
      ),
    );
  }

  Widget _buildStudentHero() {
    final name = (_user?['name'] ?? 'Scholar').toString();
    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 0, end: 1),
      duration: const Duration(milliseconds: 420),
      curve: Curves.easeOutCubic,
      builder: (context, value, child) => Opacity(
        opacity: value,
        child: Transform.translate(
          offset: Offset(0, (1 - value) * 10),
          child: child,
        ),
      ),
      child: Container(
        padding: const EdgeInsets.all(18),
        decoration: BoxDecoration(
          gradient: const LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: [JsnBrand.navy, JsnBrand.navyLight],
          ),
          borderRadius: BorderRadius.circular(18),
          boxShadow: [
            BoxShadow(
              color: JsnBrand.navy.withValues(alpha: 0.14),
              blurRadius: 18,
              offset: const Offset(0, 8),
            ),
          ],
        ),
        child: Row(
          children: [
            Container(
              width: 46,
              height: 46,
              decoration: BoxDecoration(
                color: JsnBrand.amber,
                borderRadius: BorderRadius.circular(13),
              ),
              alignment: Alignment.center,
              child: Text(
                name.isNotEmpty ? name[0].toUpperCase() : 'S',
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 18,
                  fontWeight: FontWeight.w800,
                ),
              ),
            ),
            const SizedBox(width: 14),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Welcome back, $name',
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 16,
                      fontWeight: FontWeight.w700,
                      letterSpacing: -0.2,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Row(
                    children: [
                      Icon(
                        _hasAnyAccess
                            ? Icons.verified_rounded
                            : Icons.hourglass_top_rounded,
                        size: 14,
                        color: const Color(0xFFFCD34D),
                      ),
                      const SizedBox(width: 5),
                      Expanded(
                        child: Text(
                          _hasAnyAccess
                              ? _activeCourses
                                  .join(' · ')
                                  .replaceAll('_', ' ')
                              : 'Awaiting Admin Approval',
                          style: const TextStyle(
                            color: Color(0xFFFCD34D),
                            fontSize: 12,
                            fontWeight: FontWeight.w600,
                          ),
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildCourseSegmentBar() {
    return SizedBox(
      height: 42,
      child: ListView.separated(
        scrollDirection: Axis.horizontal,
        itemCount: _courseTabs.length,
        separatorBuilder: (_, _) => const SizedBox(width: 8),
        itemBuilder: (context, index) {
          final tab = _courseTabs[index];
          final code = tab['code']!;
          final selected = _selectedCourse == code;
          return GestureDetector(
            onTap: () {
              HapticFeedback.selectionClick();
              setState(() {
                _selectedCourse = code;
                _selectedUnit = 0;
              });
            },
            child: AnimatedContainer(
              duration: const Duration(milliseconds: 220),
              curve: Curves.easeOutCubic,
              padding: const EdgeInsets.symmetric(horizontal: 16),
              decoration: BoxDecoration(
                color: selected ? JsnBrand.navy : Colors.white,
                borderRadius: BorderRadius.circular(11),
                border: Border.all(
                  color: selected ? JsnBrand.navy : JsnBrand.border,
                ),
                boxShadow: selected
                    ? [
                        BoxShadow(
                          color: JsnBrand.navy.withValues(alpha: 0.14),
                          blurRadius: 10,
                          offset: const Offset(0, 4),
                        ),
                      ]
                    : null,
              ),
              alignment: Alignment.center,
              child: Text(
                tab['label']!,
                style: TextStyle(
                  color: selected ? Colors.white : JsnBrand.navy,
                  fontSize: 13,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ),
          );
        },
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
              size: 19,
              color: JsnBrand.slate,
            ),
            filled: true,
            fillColor: Colors.white,
            contentPadding: const EdgeInsets.symmetric(vertical: 12),
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide: const BorderSide(color: JsnBrand.border),
            ),
            enabledBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide: const BorderSide(color: JsnBrand.border),
            ),
            focusedBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(12),
              borderSide: const BorderSide(color: JsnBrand.navy, width: 1.4),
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
              return GestureDetector(
                onTap: () {
                  HapticFeedback.selectionClick();
                  setState(() => _selectedUnit = idx);
                },
                child: AnimatedContainer(
                  duration: const Duration(milliseconds: 200),
                  curve: Curves.easeOutCubic,
                  padding: const EdgeInsets.symmetric(horizontal: 12),
                  decoration: BoxDecoration(
                    color: selected ? JsnBrand.amberDark : Colors.white,
                    borderRadius: BorderRadius.circular(8),
                    border: Border.all(
                      color: selected ? JsnBrand.amberDark : JsnBrand.border,
                    ),
                  ),
                  alignment: Alignment.center,
                  child: Text(
                    idx == 0 ? 'All Units' : 'Unit $idx',
                    style: TextStyle(
                      color: selected ? Colors.white : JsnBrand.slate,
                      fontSize: 12,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ),
              );
            },
          ),
        ),
      ],
    );
  }

  Widget _buildLockedCard() {
    final pending =
        _selectedCourse != 'ALL' && _isCoursePending(_selectedCourse);
    final label = _courseTabs.firstWhere(
      (c) => c['code'] == _selectedCourse,
    )['label']!;

    return AnimatedSwitcher(
      duration: const Duration(milliseconds: 260),
      child: Container(
        key: ValueKey(_selectedCourse),
        padding: const EdgeInsets.all(24),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: JsnBrand.border),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Container(
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: const Color(0xFFFEF3C7),
                borderRadius: BorderRadius.circular(10),
              ),
              child: const Icon(
                Icons.lock_outline_rounded,
                color: JsnBrand.amberDark,
                size: 22,
              ),
            ),
            const SizedBox(height: 14),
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
              style: const TextStyle(
                fontSize: 13,
                color: JsnBrand.slate,
                height: 1.5,
              ),
            ),
            if (_selectedCourse != 'ALL' && !pending) ...[
              const SizedBox(height: 16),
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
      ),
    );
  }
}

class _AnimatedTestCard extends StatelessWidget {
  final int index;
  final Map<String, dynamic> test;
  final VoidCallback onTap;

  const _AnimatedTestCard({
    super.key,
    required this.index,
    required this.test,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final unit = test['unitNumber'];
    final delayMs = (index * 45).clamp(0, 270);

    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 0, end: 1),
      duration: Duration(milliseconds: 340 + delayMs),
      curve: Curves.easeOutCubic,
      builder: (context, value, child) => Opacity(
        opacity: value,
        child: Transform.translate(
          offset: Offset(0, (1 - value) * 14),
          child: child,
        ),
      ),
      child: Container(
        margin: const EdgeInsets.only(bottom: 12),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: JsnBrand.border),
          boxShadow: [
            BoxShadow(
              color: JsnBrand.navy.withValues(alpha: 0.03),
              blurRadius: 12,
              offset: const Offset(0, 4),
            ),
          ],
        ),
        child: Material(
          color: Colors.transparent,
          borderRadius: BorderRadius.circular(16),
          child: InkWell(
            borderRadius: BorderRadius.circular(16),
            onTap: onTap,
            child: Padding(
              padding: const EdgeInsets.all(18),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 9,
                          vertical: 4,
                        ),
                        decoration: BoxDecoration(
                          color: JsnBrand.navy,
                          borderRadius: BorderRadius.circular(7),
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
                            horizontal: 9,
                            vertical: 4,
                          ),
                          decoration: BoxDecoration(
                            color: const Color(0xFFFEF3C7),
                            borderRadius: BorderRadius.circular(7),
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
                      Container(
                        width: 28,
                        height: 28,
                        decoration: BoxDecoration(
                          color: JsnBrand.ivory,
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: const Icon(
                          Icons.arrow_forward_rounded,
                          size: 15,
                          color: JsnBrand.navy,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  Text(
                    test['title']?.toString() ?? 'Online Test',
                    style: const TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.w700,
                      color: JsnBrand.navy,
                      height: 1.3,
                    ),
                  ),
                  const SizedBox(height: 10),
                  Row(
                    children: [
                      const Icon(
                        Icons.book_outlined,
                        size: 14,
                        color: JsnBrand.amberDark,
                      ),
                      const SizedBox(width: 5),
                      Expanded(
                        child: Text(
                          test['subject']?.toString() ?? '',
                          style: const TextStyle(
                            fontSize: 12,
                            color: JsnBrand.slate,
                            fontWeight: FontWeight.w500,
                          ),
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  Row(
                    children: [
                      _MetaPill(
                        icon: Icons.schedule_rounded,
                        label: '${test['durationInMinutes'] ?? 30} Mins',
                      ),
                      const SizedBox(width: 10),
                      _MetaPill(
                        icon: Icons.check_circle_outline_rounded,
                        label: '${test['totalQuestions'] ?? 0} Questions',
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _MetaPill extends StatelessWidget {
  final IconData icon;
  final String label;

  const _MetaPill({required this.icon, required this.label});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      decoration: BoxDecoration(
        color: JsnBrand.ivory,
        borderRadius: BorderRadius.circular(6),
        border: Border.all(color: JsnBrand.border),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, size: 13, color: JsnBrand.slate),
          const SizedBox(width: 4),
          Text(
            label,
            style: const TextStyle(
              fontSize: 11,
              color: JsnBrand.slate,
              fontWeight: FontWeight.w600,
            ),
          ),
        ],
      ),
    );
  }
}
