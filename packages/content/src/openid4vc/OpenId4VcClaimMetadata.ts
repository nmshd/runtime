export interface OpenId4VcClaimMetadata {
    path: (string | number | null)[];
    mandatory?: boolean;
    display?: { name?: string; locale?: string; [key: string]: unknown }[];
    [key: string]: unknown;
}
