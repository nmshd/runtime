import { TokenContentVerifiablePresentation, VerifiableCredential, VerifiableCredentialJSON } from "../../src";

test.each(["dc+sd-jwt", "mso_mdoc", "jwt_vc_json"])("preserves %s credentials and display information in JSON", (format) => {
    const credential: VerifiableCredentialJSON = {
        "@type": "VerifiableCredential",
        type: format,
        value: "encoded-credential",
        displayInformation: [{ name: "Test credential", locale: "de", logo: { uri: "https://issuer.example/logo.png" } }],
        displayInformationCachedImages: [{ "@type": "DisplayInformationCachedImages", locale: "de", logo: "cached-logo" }]
    };
    const decoded: VerifiableCredentialJSON = JSON.parse(JSON.stringify(credential));

    expect(decoded).toStrictEqual(credential);

    const content = VerifiableCredential.from(decoded);
    const restored = VerifiableCredential.from(JSON.parse(JSON.stringify(content)));

    expect(restored.toJSON()).toStrictEqual(content.toJSON());
    expect(restored.type).toBe(format);
    expect(restored.toJSON().displayInformation).toStrictEqual(credential.displayInformation);
    expect(restored.displayInformation?.[0].name).toBe("Test credential");
    expect(restored.displayInformation?.[0].logo).toStrictEqual({ uri: "https://issuer.example/logo.png" });

    const token = TokenContentVerifiablePresentation.from({ type: format, value: "presentation", displayInformation: restored.displayInformation });
    const restoredToken = TokenContentVerifiablePresentation.from(JSON.parse(JSON.stringify(token)));

    expect(restoredToken.displayInformation?.[0].name).toBe("Test credential");
    expect(restoredToken.toJSON().displayInformation).toStrictEqual(credential.displayInformation);
});

describe("claimsMetadata", () => {
    const claimsMetadata = [
        { path: ["given_name"], mandatory: true, display: [{ name: "Given name", locale: "en-US" }] },
        { path: ["address", "street_address"], display: [{ name: "Straße", locale: "de-DE" }] },
        { path: ["nationalities", null] },
        { path: ["degrees", 0, "type"], mandatory: false },
        { path: ["org.iso.18013.5.1", "family_name"], display: [{ name: "Family name" }], customMember: "family_name" }
    ];

    test("round-trips claimsMetadata on a VerifiableCredential", () => {
        const content = VerifiableCredential.from({ type: "dc+sd-jwt", value: "encoded-credential", claimsMetadata });
        const restored = VerifiableCredential.from(JSON.parse(JSON.stringify(content)));

        expect(restored.claimsMetadata).toStrictEqual(claimsMetadata);
        expect(restored.toJSON().claimsMetadata).toStrictEqual(claimsMetadata);
    });

    test("round-trips claimsMetadata on a TokenContentVerifiablePresentation", () => {
        const token = TokenContentVerifiablePresentation.from({ type: "dc+sd-jwt", value: "presentation", claimsMetadata });
        const restored = TokenContentVerifiablePresentation.from(JSON.parse(JSON.stringify(token)));

        expect(restored.claimsMetadata).toStrictEqual(claimsMetadata);
        expect(restored.toJSON().claimsMetadata).toStrictEqual(claimsMetadata);
    });

    test("deserializes JSON without claimsMetadata", () => {
        const credential = VerifiableCredential.from({ "@type": "VerifiableCredential", type: "dc+sd-jwt", value: "encoded-credential" } as VerifiableCredentialJSON);
        const token = TokenContentVerifiablePresentation.from({ type: "dc+sd-jwt", value: "presentation" });

        expect(credential.claimsMetadata).toBeUndefined();
        expect(credential.toJSON().claimsMetadata).toBeUndefined();
        expect(token.claimsMetadata).toBeUndefined();
        expect(token.toJSON().claimsMetadata).toBeUndefined();
    });
});
