import { GATEWAY_URL } from "../support/gateway";

const TOTAL = 25;

const tenant = (index: number) => ({
  id: `00000000-0000-4000-8000-${String(index).padStart(12, "0")}`,
  name: `Tenant ${String(index).padStart(2, "0")}`,
  description: `Description ${index}`,
  owners: [],
  created: "2026-11-01T10:00:00-03:00",
});

/** Whether the element has more content than it shows. */
const overflows = (el: HTMLElement) => el.scrollHeight > el.clientHeight + 1;

describe("List scrolling", () => {
  beforeEach(() => {
    cy.viewport(1280, 720);

    cy.fixture("profile.json").then((profile) => {
      cy.fixture("account.json").then((account) => {
        cy.stubGateway({
          "beginners.profile.get": { ...profile, isStaff: true, isManager: true },
          "beginners.accounts.get": account,
        });
      });
    });

    cy.intercept("POST", `${GATEWAY_URL}/_adm/rpc`, (req) => {
      if (req.body.method !== "managers.tenants.list") return;

      const skip = Number(req.body.params.skip ?? 0);
      const size = Number(req.body.params.pageSize);
      const records = Array.from(
        { length: Math.max(0, Math.min(size, TOTAL - skip)) },
        (_, offset) => tenant(skip + offset + 1)
      );

      req.reply({
        jsonrpc: "2.0",
        id: req.body.id,
        result: { count: TOTAL, skip, size, records },
      });
    });
  });

  it("scrolls the list, not the page", () => {
    cy.visitSignedIn("/dashboard/tenants");
    cy.contains("Showing 20 of 25").should("exist");

    // Neither the document nor the dashboard shell has anything to scroll
    cy.document().then((doc) => {
      expect(overflows(doc.documentElement), "document").to.equal(false);
    });
    cy.get("#Dashboard").then(($shell) => {
      expect(overflows($shell[0]), "dashboard shell").to.equal(false);
    });
    cy.get("#PageBody").then(($page) => {
      expect(overflows($page[0]), "page body").to.equal(false);
      expect(overflows($page.parent()[0]), "main column").to.equal(false);
    });

    // The list region is the one that scrolls
    cy.get("#PaginatedContent")
      .parents()
      .filter((_, el) => overflows(el))
      .should("have.length", 1)
      .first()
      .as("scroller");

    cy.get("@scroller").scrollTo("bottom");

    // The end of the list is reachable while the header stays in place
    cy.contains("button", "Load more").should("be.visible");
    cy.get("#PageBodyBreadcrumbItem").should("be.visible");
    cy.get('input[type="search"], input[type="text"]')
      .first()
      .should("be.visible");
  });
});
