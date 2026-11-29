import { Link } from "react-router";
import { useTranslation } from "react-i18next";

import PageBody from "@/components/ui/PageBody";
import AppHeader from "@/components/ui/AppHeader";
import Typography from "@/components/ui/Typography";

import useHostedLogin from "@/hooks/use-hosted-login";
import CtaButton from "@/components/ui/CtaButton";
import { LogIn } from "lucide-react";

export default function LoginPage() {
  const { t } = useTranslation();
  const { isHostedLogin, isUnavailable, isRedirecting, signIn } =
    useHostedLogin();

  return (
    <PageBody justify="center" flex className="h-[95vh]">
      <AppHeader discrete logout={() => undefined} />

      <PageBody.Content gap={3} padding="none">
        <div className="flex flex-col items-center justify-center w-full min-h-[85vh] px-4">
          <div className="flex flex-col items-center gap-6 w-full max-w-sm mx-auto">
            <Typography as="h2" center>
              {t("screens.LoginPage.title")}
            </Typography>

            {isHostedLogin && (
              <CtaButton
                variant="link"
                icon={LogIn}
                onClick={signIn}
                loading={isRedirecting}
              >
                {isRedirecting
                  ? t("screens.HostedLogin.redirecting")
                  : t("screens.HostedLogin.signIn")}
              </CtaButton>
            )}

            {isUnavailable && (
              <Typography decoration="smooth" center>
                {t("screens.HostedLogin.unavailable")}
              </Typography>
            )}
          </div>

          <Link
            to="/error-codes"
            className="mt-6 text-sm text-muted-foreground hover:text-foreground hover:underline underline-offset-4"
          >
            {t("screens.PublicErrorCodes.loginLink")}
          </Link>
        </div>
      </PageBody.Content>
    </PageBody>
  );
}
