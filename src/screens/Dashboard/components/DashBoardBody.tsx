import AuthorizedOr, { AuthorizedOrProps } from "@/components/ui/AuthorizedOr";
import PageBody from "@/components/ui/PageBody";
import SearchBar, { SearchProps } from "@/components/ui/SearchBar";
import { projectVariants } from "@/constants/shared-component-styles";
import ControlPanelBreadcrumbItem from "./ControlPanelBreadcrumbItem";

interface Props extends BaseProps, SearchProps, AuthorizedOrProps {
  padding?: keyof typeof projectVariants.padding;
  [key: string]: any;
}

export default function DashBoardBody({
  children,
  breadcrumb,
  padding = "md",
  term,
  onSubmit,
  placeholder,
  commandPalette,
  authorized,
  isLoading,
}: Props) {
  return (
    <PageBody padding={padding} width="full" fill>
      {breadcrumb && (
        <PageBody.Breadcrumb>
          <ControlPanelBreadcrumbItem />
          {breadcrumb}
        </PageBody.Breadcrumb>
      )}

      <PageBody.Content flex="col" gap={1} fill container={false}>
        <SearchBar
          term={term}
          onSubmit={onSubmit}
          placeholder={placeholder}
          commandPalette={commandPalette}
        />

        {/* The only scrolling region of the page: breadcrumb and search stay
            in place while the list scrolls. */}
        <div className="flex-1 min-h-0 flex flex-col gap-1 overflow-y-auto scrollbar">
          <AuthorizedOr authorized={authorized} isLoading={isLoading}>
            {children}
          </AuthorizedOr>
        </div>
      </PageBody.Content>
    </PageBody>
  );
}
