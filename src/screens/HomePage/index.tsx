import { useEffect } from "react";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import {
  FaArrowCircleDown,
  FaBookOpen,
  FaGithub,
  FaLinkedin,
} from "react-icons/fa";
import { MdErrorOutline } from "react-icons/md";

import Typography from "@/components/ui/Typography";
import AppHeader from "@/components/ui/AppHeader";

import useProfile from "@/hooks/use-profile";
import { useAppConfig } from "@/hooks/use-app-config";
import useHostedLogin from "@/hooks/use-hosted-login";
import { withBasePath } from "@/functions/with-base-path";
import CtaButton from "@/components/ui/CtaButton";
import { LogIn } from "lucide-react";
import NetworkBackdrop from "./NetworkBackdrop";
import FlowDiagram from "./FlowDiagram";

export default function HomePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { isAuthenticated, isLoadingUser, logout } = useProfile();
  const { appConfig } = useAppConfig();
  const { isHostedLogin, isUnavailable, isRedirecting, signIn } =
    useHostedLogin();

  useEffect(() => {
    if (!isLoadingUser && isAuthenticated) {
      navigate("/dashboard");
    }
  }, [isLoadingUser, isAuthenticated, navigate]);

  const tHome = "screens.HomePage";

  if (isLoadingUser) return null;

  return (
    <div className="bg-background min-h-screen flex flex-col">

      <NetworkBackdrop />

      <AppHeader discrete logout={logout} />

      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section className="relative flex flex-1 items-center justify-center min-h-[calc(100vh-4rem)]">

        {/* Auth panel */}
        <div className="relative z-10 w-full max-w-md px-4 flex flex-col gap-6">

          {/* Brand */}
          <div className="flex flex-col gap-2 text-center">
            <Typography as="h1" decoration="bold" center>
              {appConfig?.domainName ?? t(`${tHome}.hero.name`)}
            </Typography>
            <Typography as="p" decoration="smooth" center>
              {t(`${tHome}.hero.tagline`)}
            </Typography>
          </div>

          <div className="flex flex-col items-center">
            {isHostedLogin && (
              <CtaButton
                variant="link"
                icon={LogIn}
                onClick={signIn}
                loading={isRedirecting}
                className="bg-card/70 shadow-card backdrop-blur-sm hover:shadow-raised dark:bg-card/60"
              >
                {isRedirecting
                  ? t("screens.HostedLogin.redirecting")
                  : t("screens.HostedLogin.signIn")}
              </CtaButton>
            )}

            {isUnavailable && (
              <Typography as="p" decoration="smooth" center>
                {t("screens.HostedLogin.unavailable")}
              </Typography>
            )}
          </div>
        </div>
      </section>

      {/* ── Scroll hint ───────────────────────────────────────────────────── */}
      <div className="flex justify-center py-6">
        <FaArrowCircleDown className="text-xl animate-bounce text-muted-foreground/60" />
      </div>

      <FlowDiagram />

      {/* ── Footer ────────────────────────────────────────────────────────── */}
      <footer className="relative z-10 bg-card px-6 py-12 border-t border-border">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row justify-between gap-8">
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-3">
              <img
                src={withBasePath("logo-icon-square.png")}
                alt="MAG"
                className="hidden dark:block w-7 h-7 object-contain"
              />
              <img
                src={withBasePath("logo-blackwhite.png")}
                alt="MAG"
                className="block dark:hidden w-7 h-7 object-contain opacity-80"
              />
              <Typography as="p" decoration="smooth">
                {appConfig?.domainName ?? t(`${tHome}.hero.name`)}
              </Typography>
            </div>
            <div className="flex flex-col gap-2.5">
              <FooterLink href="https://www.linkedin.com/showcase/mycelium-api-gateway-mag/" icon={<FaLinkedin />}>
                MAG on LinkedIn
              </FooterLink>
              <FooterLink href="https://github.com/LepistaBioinformatics/mycelium" icon={<FaGithub />}>
                MAG on GitHub
              </FooterLink>
              <FooterLink href="https://github.com/LepistaBioinformatics/mycelium-webapp" icon={<FaGithub />}>
                MyWAPP on GitHub
              </FooterLink>
              <FooterLink href="https://lepistabioinformatics.github.io/mycelium/" icon={<FaBookOpen />}>
                Documentation
              </FooterLink>
              <Link
                to="/error-codes"
                className="flex gap-2 items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <MdErrorOutline />
                {t("screens.PublicErrorCodes.footerLink")}
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-end">
            <Typography as="p" decoration="smooth">
              {appConfig?.domainName ?? t(`${tHome}.hero.name`)} &copy;{" "}
              {new Date().getFullYear()}
            </Typography>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ── FooterLink ───────────────────────────────────────────────────────────────

interface FooterLinkProps {
  href: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}

function FooterLink({ href, icon, children }: FooterLinkProps) {
  return (
    <Link
      to={href}
      target="_blank"
      className="flex gap-2 items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
    >
      {icon}
      {children}
    </Link>
  );
}
