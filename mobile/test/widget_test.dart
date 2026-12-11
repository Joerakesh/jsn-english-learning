import 'package:flutter_test/flutter_test.dart';
import 'package:jsn_english_app/main.dart';

void main() {
  testWidgets('JsnEnglishApp renders', (WidgetTester tester) async {
    await tester.pumpWidget(const JsnEnglishApp());
    expect(find.text('JSN English Learning'), findsOneWidget);
  });
}
