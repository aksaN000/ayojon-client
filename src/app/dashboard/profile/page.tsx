import type { Metadata } from "next";
import ProfileView from "@/components/dashboard/ProfileView";
import { PageTitle } from "@/components/dashboard/ui";

export const metadata: Metadata = { title: "My profile" };

export default function ProfilePage() {
  return (
    <div className="space-y-8">
      <PageTitle title="My Profile" description="Your details, photo and contact information." />
      <ProfileView />
    </div>
  );
}
