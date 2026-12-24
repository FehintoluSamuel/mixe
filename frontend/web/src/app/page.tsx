import LandingPage from "@/components/landing-page";
import { LandingExperience } from "@/components/landing-loading";

export default function Home() {
  return (
    <LandingExperience>
      <LandingPage />
    </LandingExperience>
  );
}
