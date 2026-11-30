import PageBreadcrumb from "@/components/common/page-breadcrumb";
import PersonalInformationSection from "@/components/main/profile/personal-information";
import SecuritySection from "@/components/main/profile/security/index";
import { Metadata } from "next";
import { requireSession } from "@/lib/session";
import { getRoleLabel } from "@/lib/roles";

export const instant = false;

export const metadata: Metadata = {
  title: "Perfil",
  description: "Gerencie seus dados pessoais e as configurações de segurança da conta.",
};

export default async function Profile() {
  const user = await requireSession();
  const [firstName = "", ...lastNameParts] = user.name.trim().split(/\s+/);
  const profileData = {
    avatarUrl: "",
    fullName: user.name,
    role: getRoleLabel(user.roles),
    location: "",
    firstName,
    lastName: lastNameParts.join(" "),
    email: user.email,
    phone: "",
    bio: "",
    socialLinks: { facebook: "", x: "", linkedin: "", instagram: "" },
  };
  return (
    <div>
      <PageBreadcrumb pageTitle="Perfil" homeLabel="Início" />
      <div className="rounded-2xl border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/3">
        <h3 className="mb-5 text-lg font-semibold text-gray-800 lg:mb-7 dark:text-white/90">
          Perfil
        </h3>
        <div className="space-y-6">
          <PersonalInformationSection data={profileData} roleLabel={getRoleLabel(user.roles)} />
          <SecuritySection />
        </div>
      </div>
    </div>
  );
}
