import type { Metadata } from "next";

import ProfilePage from "@/app/dashboard/profile/page";

export const metadata: Metadata = {
  title: "Profile settings",
  robots: { index: false, follow: false },
};

/** Assignment 10 §Dashboard 1.G — `/dashboard/user/profile`. */
export default ProfilePage;
