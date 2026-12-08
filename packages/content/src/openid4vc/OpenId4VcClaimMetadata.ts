export interface OpenId4VcClaimMetadata {
    path: (string | number | null)[];
    mandatory?: boolean;
    display?: { name?: string; locale?: string; [key: string]: unknown }[];
    [key: string]: unknown;
}

export const OPENID4VC_CLAIMS_METADATA_MAX_SERIALIZED_LENGTH = 1048576;

export function validateOpenId4VcClaimsMetadata(value: unknown): string | undefined {
    if (!Array.isArray(value)) return "must be an array";

    const serialized = JSON.stringify(value);
    if (serialized.length > OPENID4VC_CLAIMS_METADATA_MAX_SERIALIZED_LENGTH) {
        return `stringified value must not be longer than ${OPENID4VC_CLAIMS_METADATA_MAX_SERIALIZED_LENGTH} characters`;
    }

    return undefined;
}
