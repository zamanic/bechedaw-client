import type { Metadata } from "next";

import ProfilePage from "@/app/dashboard/profile/page";

export const metadata: Metadata = {
  title: "Seller profile",
  robots: { index: false, follow: false },
};

/** Assignment 10 §Dashboard 2.G — `/dashboard/seller/profile`. */
export default ProfilePage;
