import { components } from "@/services/openapi/mycelium-schema";
import { rpcCall } from "./client";

type TenantMetaKey = components["schemas"]["TenantMetaKey"];

// ---------------------------------------------------------------------------
// Accounts
// ---------------------------------------------------------------------------

export interface AccountsCreateManagementAccountParams {
  tenantId: string;
}

export function accountsCreateManagementAccount(
  params: AccountsCreateManagementAccountParams,
  getToken: () => Promise<string>
): Promise<void> {
  return rpcCall<AccountsCreateManagementAccountParams, void>(
    "tenantOwner.accounts.createManagementAccount",
    params,
    getToken
  );
}

// ---------------------------------------------------------------------------
// Meta
// ---------------------------------------------------------------------------

export interface MetaCreateParams {
  tenantId: string;
  key: TenantMetaKey;
  value: string;
}

export function metaCreate(
  params: MetaCreateParams,
  getToken: () => Promise<string>
): Promise<void> {
  return rpcCall<MetaCreateParams, void>(
    "tenantOwner.meta.create",
    params,
    getToken
  );
}

/**
 * Save several meta keys of one namespace, skipping empty values. Returns how
 * many keys failed.
 *
 * One request at a time: the gateway rewrites the whole meta object on each
 * call, so parallel calls overwrite each other and only one key survives.
 */
export async function metaCreateAll(
  tenantId: string,
  entries: [TenantMetaKey, string][],
  getToken: () => Promise<string>
): Promise<number> {
  let failed = 0;

  for (const [key, value] of entries) {
    if (value === "") continue;

    try {
      await metaCreate({ tenantId, key, value }, getToken);
    } catch {
      failed += 1;
    }
  }

  return failed;
}

// ---------------------------------------------------------------------------
// Owner
// ---------------------------------------------------------------------------

export interface OwnerGuestParams {
  tenantId: string;
  email: string;
}

export function ownerGuest(
  params: OwnerGuestParams,
  getToken: () => Promise<string>
): Promise<void> {
  return rpcCall<OwnerGuestParams, void>(
    "tenantOwner.owner.guest",
    params,
    getToken
  );
}

export interface OwnerRevokeParams {
  tenantId: string;
  email: string;
}

export function ownerRevoke(
  params: OwnerRevokeParams,
  getToken: () => Promise<string>
): Promise<void> {
  return rpcCall<OwnerRevokeParams, void>(
    "tenantOwner.owner.revoke",
    params,
    getToken
  );
}

export interface TelegramSetConfigParams {
  tenantId: string;
  botToken: string;
  webhookSecret: string;
}

/** Stores the namespace's Telegram bot credentials (encrypted by the gateway) */
export function telegramSetConfig(
  params: TelegramSetConfigParams,
  getToken: () => Promise<string>
): Promise<null> {
  return rpcCall<TelegramSetConfigParams, null>(
    "tenantOwner.telegram.setConfig",
    params,
    getToken
  );
}
