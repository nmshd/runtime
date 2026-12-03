// Metadata of a single credential claim as published by the issuer in `credential_metadata.claims` (OpenID4VCI 1.0, Appendix B.2).
// `path` is a claims path pointer: strings select object keys, non-negative integers select array elements and null selects all
// array elements. For mdoc credentials the path is `[namespace, elementIdentifier]`.
export interface OpenId4VcClaimMetadata {
    path: (string | number | null)[];
    mandatory?: boolean;
    display?: { name?: string; locale?: string; [key: string]: unknown }[];
    [key: string]: unknown;
}
