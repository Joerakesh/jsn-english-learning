import Link from "next/link";
import { BookOpen } from "lucide-react";
export default function Brand() {
  return <Link href="/" className="brand" aria-label="JSN English Learning home"><span className="brand-mark"><BookOpen size={21} strokeWidth={1.6}/></span><span className="brand-text">JSN English<small>Learning</small></span></Link>;
}
