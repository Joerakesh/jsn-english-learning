import 'package:flutter/material.dart';
import '../main.dart';
import '../services/auth_service.dart';

class RegisterScreen extends StatefulWidget {
  const RegisterScreen({super.key});

  @override
  State<RegisterScreen> createState() => _RegisterScreenState();
}

class _RegisterScreenState extends State<RegisterScreen> {
  final _nameController = TextEditingController();
  final _emailController = TextEditingController();
  final _phoneController = TextEditingController();
  final _passwordController = TextEditingController();

  final Map<String, String> _courseOptions = const {
    'UG_TRB': 'UG TRB English',
    'PG_TRB': 'PG TRB English',
    'NET_SET': 'UGC-NET / TNSET English',
  };

  final Set<String> _selectedCourses = {'UG_TRB'};
  bool _isLoading = false;
  String _errorMessage = '';

  @override
  void dispose() {
    _nameController.dispose();
    _emailController.dispose();
    _phoneController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  Future<void> _handleRegister() async {
    final name = _nameController.text.trim();
    final email = _emailController.text.trim();
    final phone = _phoneController.text.trim();
    final password = _passwordController.text;

    if (name.isEmpty || email.isEmpty || password.isEmpty) {
      setState(() => _errorMessage = 'Please fill in all required fields.');
      return;
    }
    if (password.length < 6) {
      setState(
        () => _errorMessage = 'Password must be at least 6 characters.',
      );
      return;
    }
    if (_selectedCourses.isEmpty) {
      setState(
        () => _errorMessage = 'Please select at least one course.',
      );
      return;
    }

    setState(() {
      _isLoading = true;
      _errorMessage = '';
    });

    final error = await AuthService.register(
      name: name,
      email: email,
      phone: phone.isEmpty ? null : phone,
      password: password,
      requestedCourses: _selectedCourses.toList(),
    );

    if (!mounted) return;
    setState(() => _isLoading = false);

    if (error == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          backgroundColor: JsnBrand.navy,
          content: Text(
            'Registration submitted! Sign in after admin approval.',
          ),
        ),
      );
      Navigator.of(context).pop(email);
    } else {
      setState(() => _errorMessage = error);
    }
  }

  InputDecoration _inputDecoration(String hint, IconData icon) {
    return InputDecoration(
      hintText: hint,
      hintStyle: const TextStyle(color: Color(0xFF94A3B8), fontSize: 14),
      prefixIcon: Icon(icon, size: 19, color: JsnBrand.slate),
      filled: true,
      fillColor: JsnBrand.ivory,
      contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(10),
        borderSide: const BorderSide(color: JsnBrand.border),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(10),
        borderSide: const BorderSide(color: JsnBrand.border),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(10),
        borderSide: const BorderSide(color: JsnBrand.navy, width: 1.5),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: JsnBrand.ivory,
      appBar: AppBar(
        backgroundColor: JsnBrand.ivory,
        foregroundColor: JsnBrand.navy,
        elevation: 0,
        title: const Text(
          'Student Registration',
          style: TextStyle(
            fontSize: 17,
            fontWeight: FontWeight.w800,
            color: JsnBrand.navy,
          ),
        ),
      ),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(20),
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 440),
              child: Container(
                padding: const EdgeInsets.all(22),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: JsnBrand.border),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    const Text(
                      'Create Student Account',
                      style: TextStyle(
                        fontSize: 20,
                        fontWeight: FontWeight.w700,
                        color: JsnBrand.navy,
                      ),
                    ),
                    const SizedBox(height: 4),
                    const Text(
                      'Select your course(s). Admin approval activates your access.',
                      style: TextStyle(fontSize: 13, color: JsnBrand.slate),
                    ),
                    const SizedBox(height: 20),
                    TextField(
                      controller: _nameController,
                      decoration: _inputDecoration(
                        'Full Name',
                        Icons.person_outline_rounded,
                      ),
                    ),
                    const SizedBox(height: 14),
                    TextField(
                      controller: _emailController,
                      keyboardType: TextInputType.emailAddress,
                      decoration: _inputDecoration(
                        'Email Address',
                        Icons.mail_outline_rounded,
                      ),
                    ),
                    const SizedBox(height: 14),
                    TextField(
                      controller: _phoneController,
                      keyboardType: TextInputType.phone,
                      decoration: _inputDecoration(
                        'Phone / WhatsApp (Optional)',
                        Icons.phone_outlined,
                      ),
                    ),
                    const SizedBox(height: 14),
                    TextField(
                      controller: _passwordController,
                      obscureText: true,
                      decoration: _inputDecoration(
                        'Password (min. 6 characters)',
                        Icons.lock_outline_rounded,
                      ),
                    ),
                    const SizedBox(height: 18),
                    const Text(
                      'Course(s) Registering For',
                      style: TextStyle(
                        fontSize: 13,
                        fontWeight: FontWeight.w600,
                        color: JsnBrand.navy,
                      ),
                    ),
                    const SizedBox(height: 8),
                    ..._courseOptions.entries.map((entry) {
                      final checked = _selectedCourses.contains(entry.key);
                      return Padding(
                        padding: const EdgeInsets.only(bottom: 8),
                        child: InkWell(
                          onTap: () {
                            setState(() {
                              if (checked) {
                                _selectedCourses.remove(entry.key);
                              } else {
                                _selectedCourses.add(entry.key);
                              }
                            });
                          },
                          borderRadius: BorderRadius.circular(10),
                          child: Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 12,
                              vertical: 10,
                            ),
                            decoration: BoxDecoration(
                              color: checked
                                  ? JsnBrand.navy.withValues(alpha: 0.05)
                                  : JsnBrand.ivory,
                              borderRadius: BorderRadius.circular(10),
                              border: Border.all(
                                color: checked
                                    ? JsnBrand.navy
                                    : JsnBrand.border,
                              ),
                            ),
                            child: Row(
                              children: [
                                Checkbox(
                                  value: checked,
                                  activeColor: JsnBrand.navy,
                                  onChanged: (val) {
                                    setState(() {
                                      if (val == true) {
                                        _selectedCourses.add(entry.key);
                                      } else {
                                        _selectedCourses.remove(entry.key);
                                      }
                                    });
                                  },
                                ),
                                Expanded(
                                  child: Text(
                                    entry.value,
                                    style: TextStyle(
                                      fontSize: 14,
                                      fontWeight: FontWeight.w500,
                                      color: checked
                                          ? JsnBrand.navy
                                          : JsnBrand.slate,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                      );
                    }),
                    if (_errorMessage.isNotEmpty) ...[
                      const SizedBox(height: 8),
                      Container(
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          color: const Color(0xFFFEF2F2),
                          borderRadius: BorderRadius.circular(8),
                          border: Border.all(color: const Color(0xFFFECACA)),
                        ),
                        child: Text(
                          _errorMessage,
                          style: const TextStyle(
                            color: Color(0xFFB91C1C),
                            fontSize: 12,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                      ),
                    ],
                    const SizedBox(height: 16),
                    ElevatedButton(
                      onPressed: _isLoading ? null : _handleRegister,
                      child: _isLoading
                          ? const SizedBox(
                              height: 18,
                              width: 18,
                              child: CircularProgressIndicator(
                                strokeWidth: 2,
                                color: Colors.white,
                              ),
                            )
                          : const Text('Submit Registration'),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
