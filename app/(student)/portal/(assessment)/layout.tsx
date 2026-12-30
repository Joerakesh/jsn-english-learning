import React from "react";

export default function CBTLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    // Notice there is NO <Navbar /> or <Footer /> here.
    // This ensures a full-screen, distraction-free environment for the test.
    return (
        <div className="workspace assessment-workspace bg-[#faf9f6] min-h-screen selection:bg-blue-500/30">
            {children}
        </div>
    );
}