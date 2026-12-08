/* eslint-disable @typescript-eslint/naming-convention -- Standard OpenID4VC and DCQL field names. */
export interface OpenId4VcDisplayInformation {
    name?: string;
    locale?: string;
    lang?: string;
    description?: string;
    logo?: string | { uri?: string; alt_text?: string };
    backgroundImage?: string | { uri?: string };
    background_image?: string | { uri?: string };
    background_color?: string;
    text_color?: string;
    [key: string]: unknown;
}

export const OPENID4VC_DISPLAY_INFORMATION_MAX_SERIALIZED_LENGTH = 10485760;

export function validateOpenId4VcDisplayInformation(value: unknown): string | undefined {
    if (!Array.isArray(value)) return "must be an array";

    const serialized = JSON.stringify(value);
    if (serialized.length > OPENID4VC_DISPLAY_INFORMATION_MAX_SERIALIZED_LENGTH) {
        return `stringified value must not be longer than ${OPENID4VC_DISPLAY_INFORMATION_MAX_SERIALIZED_LENGTH} characters`;
    }

    return undefined;
}
