import { GATEWAY_URL } from "../support/gateway";

describe("Landing page", () => {
  it("starts the hosted login with PKCE", () => {
    cy.stubGateway();
    cy.intercept("GET", `${GATEWAY_URL}/app-config`, {
      statusCode: 200,
      body: { hostedLoginClientId: "webapp" },
    });
    cy.intercept("GET", `${GATEWAY_URL}/_adm/hosted-login/authorize*`, {
      statusCode: 200,
      body: "",
    }).as("authorize");

    cy.visit("/");
    cy.contains("button", "Continue to the portal").click();

    cy.wait("@authorize").then(({ request }) => {
      const params = new URL(request.url).searchParams;
      expect(params.get("response_type")).to.eq("code");
      expect(params.get("client_id")).to.eq("webapp");
      expect(params.get("code_challenge_method")).to.eq("S256");
      expect(params.get("redirect_uri")).to.match(/\/callback$/);
    });
  });

  it("says sign-in is unavailable without a hosted login client", () => {
    cy.stubGateway();

    cy.visit("/");

    cy.contains("Sign-in is not configured").should("be.visible");
    cy.contains("button", "Continue to the portal").should("not.exist");
  });
});
