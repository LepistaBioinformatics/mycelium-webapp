import Card from "@/components/ui/Card";
import LoadMore from "@/components/ui/LoadMore";
import Skeleton from "@/components/ui/Skeleton";
import Typography from "@/components/ui/Typography";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeadCell,
  TableRow,
} from "@/components/ui/DataTable";
import {
  browserLabel,
  channelLabel,
  formatLoginDate,
  locationLabel,
  osLabel,
  toLocaleTag,
} from "@/functions/login-activity-labels";
import useLoadMore from "@/hooks/use-load-more";
import useProfile from "@/hooks/use-profile";
import { components } from "@/services/openapi/mycelium-schema";
import { loginActivityList } from "@/services/rpc/beginners";
import { useTranslation } from "react-i18next";

type LoginActivityEntry = components["schemas"]["LoginActivityEntry"];

const PREFIX = "screens.Dashboard.Profile.RecentActivitySection";
const PAGE_SIZE = 10;

const NEW_DEVICE_BADGE_CLASS =
  "inline-block rounded-lg px-1.5 py-0.5 text-xs font-mono uppercase border border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-900/20 whitespace-nowrap";

interface RowProps {
  entry: LoginActivityEntry;
  locale: string | undefined;
}

function ActivityRow({ entry, locale }: RowProps) {
  const { t } = useTranslation();
  const location = locationLabel(entry.location, locale);

  return (
    <TableRow>
      <TableCell className="font-medium text-zinc-900 dark:text-white whitespace-nowrap">
        <div className="flex items-center gap-2">
          {formatLoginDate(entry.createdAt, locale)}
          {entry.isNewDevice && (
            <span className={NEW_DEVICE_BADGE_CLASS}>
              {t(`${PREFIX}.newDevice`)}
            </span>
          )}
        </div>
      </TableCell>
      <TableCell className="text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
        {t(`${PREFIX}.device`, {
          browser: browserLabel(entry.browser, t),
          os: osLabel(entry.os, t),
        })}
      </TableCell>
      <TableCell className="text-zinc-500 dark:text-zinc-400 whitespace-nowrap font-mono">
        {entry.ip ?? "—"}
      </TableCell>
      <TableCell className="text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
        {location ?? "—"}
      </TableCell>
      <TableCell className="text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
        {channelLabel(entry.channel, t)}
      </TableCell>
    </TableRow>
  );
}

/** The authenticated user's own recent logins, newest first */
export default function RecentActivitySection() {
  const { t, i18n } = useTranslation();
  const { getAccessTokenSilently } = useProfile();
  const locale = toLocaleTag(i18n.language);

  const activity = useLoadMore<LoginActivityEntry>({
    baseKey: ["rpc", "beginners.loginActivity.list"],
    pageSize: PAGE_SIZE,
    fetchPage: (skip, pageSize) =>
      loginActivityList(
        { page: Math.floor(skip / pageSize) + 1, pageSize },
        getAccessTokenSilently
      ),
  });

  const isEmpty =
    !activity.isLoading && !activity.error && activity.records.length === 0;

  return (
    <Card padding="sm" width="alwaysFull" height="adaptive">
      <Card.Header>
        <Typography as="h5" decoration="faded">
          {t(`${PREFIX}.title`)}
        </Typography>
      </Card.Header>

      <Card.Body width="full">
        <div className="flex flex-col gap-3 w-full">
          <span className="text-sm text-muted-foreground">
            {t(`${PREFIX}.description`)}
          </span>

          {activity.isLoading && <Skeleton.Table rows={3} cols={5} />}

          {activity.error && (
            <Typography decoration="smooth" as="p">
              <span className="text-red-600 dark:text-red-400">
                {t(`${PREFIX}.loadError`)}
              </span>
            </Typography>
          )}

          {isEmpty && (
            <div className="py-8 flex flex-col items-center gap-2 text-center">
              <Typography decoration="smooth">
                {t(`${PREFIX}.empty`)}
              </Typography>
            </div>
          )}

          {activity.records.length > 0 && (
            <>
              <div className="overflow-x-auto scrollbar w-full">
                <Table>
                  <TableHead>
                    <TableHeadCell>{t(`${PREFIX}.columns.date`)}</TableHeadCell>
                    <TableHeadCell>
                      {t(`${PREFIX}.columns.device`)}
                    </TableHeadCell>
                    <TableHeadCell>{t(`${PREFIX}.columns.ip`)}</TableHeadCell>
                    <TableHeadCell>
                      {t(`${PREFIX}.columns.location`)}
                    </TableHeadCell>
                    <TableHeadCell>
                      {t(`${PREFIX}.columns.channel`)}
                    </TableHeadCell>
                  </TableHead>
                  <TableBody className="divide-y divide-zinc-200 dark:divide-zinc-700">
                    {activity.records.map((entry, index) => (
                      <ActivityRow
                        key={`${entry.createdAt}-${index}`}
                        entry={entry}
                        locale={locale}
                      />
                    ))}
                  </TableBody>
                </Table>
              </div>
              <LoadMore
                loaded={activity.records.length}
                total={activity.count}
                hasMore={activity.hasMore}
                isLoadingMore={activity.isLoadingMore}
                onLoadMore={activity.loadMore}
              />
            </>
          )}
        </div>
      </Card.Body>
    </Card>
  );
}
