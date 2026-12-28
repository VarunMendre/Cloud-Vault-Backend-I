import { getSignedUrl } from "@aws-sdk/cloudfront-signer";

const getCloudFrontConfig = () => {
  const configuredPrivateKey = process.env.CLOUDFRONT_PRIVATE_KEY?.trim();
  const keyPairId = process.env.CLOUDFRONT_KEY_PAIR_ID;
  const rawDomain = process.env.CLOUDFRONT_DOMAIN;

  if (!configuredPrivateKey || !keyPairId || !rawDomain) {
    throw new Error(
      "CLOUDFRONT_PRIVATE_KEY, CLOUDFRONT_KEY_PAIR_ID, and CLOUDFRONT_DOMAIN must be configured"
    );
  }

  const privateKey = configuredPrivateKey.includes("-----BEGIN")
    ? configuredPrivateKey.replace(/\\n/g, "\n")
    : Buffer.from(configuredPrivateKey, "base64").toString("utf8");

  if (
    !privateKey.includes("-----BEGIN PRIVATE KEY-----") &&
    !privateKey.includes("-----BEGIN RSA PRIVATE KEY-----")
  ) {
    throw new Error(
      "CLOUDFRONT_PRIVATE_KEY must be a PEM private key or a base64-encoded PEM private key"
    );
  }

  return {
    privateKey,
    keyPairId,
    distributionName: rawDomain.startsWith("http")
      ? rawDomain
      : `https://${rawDomain}`,
  };
};

export const createCloudFrontSignedGetUrl = ({ key, filename, download = false, expiresInMinutes = 60 }) => {
  const { privateKey, keyPairId, distributionName } = getCloudFrontConfig();
  const disposition = download ? "attachment" : "inline";
  const url = `${distributionName}/${key}?response-content-disposition=${encodeURIComponent(`${disposition};filename="${filename || 'file'}"`)}`;
  
  const expiryDate = new Date(Date.now() + 1000 * 60 * expiresInMinutes).toISOString();

  const signedUrl = getSignedUrl({
    url,
    keyPairId,
    dateLessThan: expiryDate,
    privateKey,
  });

  return signedUrl;
};

// openssl genrsa -out private_key.pem 2048
// openssl rsa -in private_key.pem -pubout -out public_key.pem
