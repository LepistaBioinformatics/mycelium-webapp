import Button from "@/components/ui/Button";
import Skeleton from "@/components/ui/Skeleton";
import Card from "@/components/ui/Card";
import Typography from "@/components/ui/Typography";
import useProfile from "@/hooks/use-profile";
import { components } from "@/services/openapi/mycelium-schema";
import {
  accountsGet,
  accountsUpdateName,
  metaCreate,
  metaUpdate,
} from "@/services/rpc/beginners";
import { setNotification } from "@/states/notification.state";
import { useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useDispatch } from "react-redux";
import useSWR from "swr";
import { fieldStyles } from "@/components/ui/field-styles";
import PhoneInput from "@/components/ui/PhoneInput";
import { Select } from "@/components/ui/Input";
import { countryOptions, maskPhone, phoneCountry } from "@/functions/phone";

type Account = components["schemas"]["Account"];

interface ContactInfoFormValues {
  fullName: string;
  country: string;
  phoneNumber: string;
  address: string;
  jobTitle: string;
}

const META_FIELD_KEYS: Record<
  Exclude<keyof ContactInfoFormValues, "fullName">,
  string
> = {
  // The gateway has no dedicated keys for these two; `custom:` is its escape
  // hatch for meta it does not model.
  country: "custom:country",
  phoneNumber: "phone_number",
  address: "custom:address",
  jobTitle: "job_title",
};

const BASE = "screens.Dashboard.Profile.ContactInfoSection";

const INPUT = fieldStyles();
const LABEL =
  "text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wide";

export default function ContactInfoSection() {
  const { t, i18n } = useTranslation();
  const dispatch = useDispatch();
  const { getAccessTokenSilently } = useProfile();
  const [isSaving, setIsSaving] = useState(false);

  const { data: account, mutate } = useSWR<Account | null>(
    "rpc:beginners.accounts.get",
    () => accountsGet(getAccessTokenSilently),
    { revalidateOnFocus: false, revalidateOnReconnect: false }
  );

  const meta = (account?.meta ?? {}) as Record<string, string>;

  const { register, control, handleSubmit, reset, watch, getValues, setValue } =
    useForm<ContactInfoFormValues>({
      defaultValues: {
        fullName: "",
        country: "",
        phoneNumber: "",
        address: "",
        jobTitle: "",
      },
    });

  const country = watch("country");
  const countries = useMemo(
    () => countryOptions(i18n.language),
    [i18n.language]
  );

  // `account` arrives asynchronously from SWR after mount, so the RHF
  // lazy-initializer can't seed these defaults — reset() once data lands.
  useEffect(() => {
    if (!account) return;
    reset({
      fullName: account.name ?? "",
      country: meta[META_FIELD_KEYS.country] ?? "",
      phoneNumber: meta[META_FIELD_KEYS.phoneNumber] ?? "",
      address: meta[META_FIELD_KEYS.address] ?? "",
      jobTitle: meta[META_FIELD_KEYS.jobTitle] ?? "",
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [account]);

  const onSubmit = async (values: ContactInfoFormValues) => {
    if (!account?.id) return;

    setIsSaving(true);

    // One at a time: each call rewrites the whole meta object, so parallel
    // calls would overwrite each other.
    const metaResults: PromiseSettledResult<unknown>[] = [];

    for (const field of Object.keys(
      META_FIELD_KEYS
    ) as (keyof typeof META_FIELD_KEYS)[]) {
      const key = META_FIELD_KEYS[field];
      const value = values[field];

      if (value === "" || value === (meta[key] ?? "")) continue;

      metaResults.push(
        ...(await Promise.allSettled([
          key in meta
            ? metaUpdate({ key, value }, getAccessTokenSilently)
            : metaCreate({ key, value }, getAccessTokenSilently),
        ]))
      );
    }

    const nameResult =
      values.fullName !== "" && values.fullName !== account.name
        ? await Promise.allSettled([
            accountsUpdateName(
              { accountId: account.id, name: values.fullName },
              getAccessTokenSilently
            ),
          ])
        : [];

    setIsSaving(false);

    const failed = [...metaResults, ...nameResult].filter(
      (r) => r.status === "rejected"
    );

    if (failed.length > 0) {
      dispatch(
        setNotification({
          type: "error",
          notification: t(`${BASE}.error`),
        })
      );
      return;
    }

    reset(values);
    mutate();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
      <Card padding="sm" height="adaptive" group scroll={false}>
        <Card.Header>
          <div className="flex flex-col gap-2">
            <Typography as="h5">{t(`${BASE}.title`)}</Typography>
            <Typography as="span" decoration="smooth" width="sm">
              {t(`${BASE}.description`)}
            </Typography>
          </div>
        </Card.Header>

        <Card.Body>
          {/* Inputs stay mounted (react-hook-form) but hidden until the
              account arrives, so nothing typed is overwritten by reset() */}
          {account === undefined && <Skeleton.Fields count={5} columns={2} />}

          <div
            className={`grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 ${
              account === undefined ? "hidden" : ""
            }`}
          >
            <div className="flex flex-col gap-1 sm:col-span-2">
              <label className={LABEL}>{t(`${BASE}.fullName.title`)}</label>
              <input
                {...register("fullName")}
                className={INPUT}
                placeholder={t(`${BASE}.fullName.placeholder`)}
                type="text"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className={LABEL} htmlFor="contact-country">
                {t(`${BASE}.country.title`)}
              </label>
              <Select
                id="contact-country"
                autoComplete="country"
                {...register("country", {
                  // A number already typed follows the newly chosen country
                  onChange: (event) =>
                    setValue(
                      "phoneNumber",
                      maskPhone(
                        getValues("phoneNumber"),
                        phoneCountry(event.target.value, i18n.language)
                      ),
                      { shouldDirty: true }
                    ),
                })}
              >
                <option value="">{t(`${BASE}.country.placeholder`)}</option>
                {countries.map(({ code, name }) => (
                  <option key={code} value={code}>
                    {name}
                  </option>
                ))}
              </Select>
            </div>

            <div className="flex flex-col gap-1">
              <label className={LABEL}>{t(`${BASE}.phoneNumber.title`)}</label>
              <Controller
                name="phoneNumber"
                control={control}
                render={({ field }) => (
                  <PhoneInput
                    name={field.name}
                    country={country}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                  />
                )}
              />
            </div>

            <div className="flex flex-col gap-1 sm:col-span-2">
              <label className={LABEL}>{t(`${BASE}.address.title`)}</label>
              <input
                {...register("address")}
                className={INPUT}
                placeholder={t(`${BASE}.address.placeholder`)}
                autoComplete="street-address"
                type="text"
              />
            </div>

            <div className="flex flex-col gap-1 sm:col-span-2">
              <label className={LABEL}>{t(`${BASE}.jobTitle.title`)}</label>
              <input
                {...register("jobTitle")}
                className={INPUT}
                placeholder={t(`${BASE}.jobTitle.placeholder`)}
                type="text"
              />
            </div>

          </div>
        </Card.Body>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" disabled={isSaving || !account?.id}>
          {isSaving ? t(`${BASE}.saving`) : t(`${BASE}.save`)}
        </Button>
      </div>
    </form>
  );
}
